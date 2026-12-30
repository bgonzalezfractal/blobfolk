import { paramNames } from './actor';
import type { Frame } from './actor';
import { toRgb } from './color';
import { BLEED, fragment, VERTEX } from './glsl';
import { createLook } from './look';
import type { CharacterDefinition, Look } from './types';

interface Program {
  program: WebGLProgram; shaders: WebGLShader[]; ready: boolean; failed: boolean;
  params: (WebGLUniformLocation | null)[]; traits: [string, WebGLUniformLocation | null][];
  at: Record<string, WebGLUniformLocation | null>; texture: WebGLTexture | null;
}
export interface Colors { a: string; b: string; c: string; ink: string }
export interface Job { def: CharacterDefinition; look: Look; colors: Colors; frame: Frame; pixels: number; target: CanvasRenderingContext2D; /** Shown at 24 CSS pixels or less. */ tiny?: boolean }

/** Something the engine asks for work on every tick. */
export interface Client {
  /** Longest side of the canvas in CSS pixels, without the bleed. */
  size: number;
  visible: boolean;
  /** Highest redraws per second it wants. */
  fps: number;
  last: number;
  tick(now: number, dt: number, quality: number): Job | null;
  drawn(): void;
}

const ATLAS = 2048;
/** Size of the shared canvas while nobody needs more. */
const SMALL = 256;
const LEVELS = [1, 0.8, 0.62, 0.48];

const quiet = () => new Promise<void>((r) => { if (typeof requestIdleCallback === 'function') requestIdleCallback(() => r(), { timeout: 1500 }); else setTimeout(r, 60); });

/**
 * One WebGL context for the whole page. Each tick packs every due character into one big canvas, then
 * copies each piece to its own small 2D canvas, so the browser limit on live contexts never matters.
 */
class Engine {
  private canvas: HTMLCanvasElement | null = null;
  private gl: WebGL2RenderingContext | null = null;
  private parallel: { COMPLETION_STATUS_KHR: number } | null = null;
  private programs = new Map<CharacterDefinition, Program>();
  private clients = new Set<Client>();
  private raf = 0;
  private unsupported = false;
  private level = 0;
  private gap = 16;
  private patience = 0;
  private trial: { before: number; frames: number } | null = null;
  private settledUntil = 0;
  /** Read-only numbers for the preview page and tests. */
  readonly stats = { contexts: 0, clients: 0, drawn: 0, pixels: 0, quality: 1, gap: 16 };

  /** Set to true to draw even without a graphics card. Very slow: for tests and pictures only. */
  software = false;
  /** Called when the graphics card drops the page. Everything already drawn is gone. */
  readonly onLost = new Set<() => void>();
  private losses: number[] = [];
  private retryAt = 0;
  private textures = new Map<CharacterDefinition, Uint8Array>();

  /** There is a context right now. */
  get available(): boolean { return this.start() !== null; }
  /** There is a context, or there will be one again after a loss. */
  get supported(): boolean { this.start(); return !this.unsupported; }
  /** This one can move here. Flat drawings always can. */
  can(def: CharacterDefinition): boolean { return !!def.paint || (this.supported && !this.failed(def)); }

  private start(): WebGL2RenderingContext | null {
    if (this.gl || this.unsupported) return this.gl;
    if (typeof document === 'undefined' || performance.now() < this.retryAt) return null;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SMALL;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !this.software });
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    if (!gl || (!this.software && info && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))))) {
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      // Just after a crash the browser may need more than one try.
      if (this.losses.length && this.losses.length < 5) { this.losses.push(performance.now()); this.retryAt = performance.now() + 1000 * this.losses.length; } else this.unsupported = true;
      return null;
    }
    canvas.addEventListener('webglcontextlost', () => this.drop(canvas));
    if (!this.listening) { this.listening = true; document.addEventListener('visibilitychange', () => { if (!document.hidden) this.wake(); }); }
    this.canvas = canvas; this.gl = gl; this.stats.contexts = 1;
    this.parallel = gl.getExtension('KHR_parallel_shader_compile');
    gl.enable(gl.SCISSOR_TEST); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 0);
    return gl;
  }
  private listening = false;
  /** A context restored after a crash draws, but copying from it gives nothing. So the next one is always new. */
  private drop(canvas: HTMLCanvasElement) {
    if (canvas !== this.canvas) return;
    const now = performance.now();
    this.canvas = this.gl = null; this.programs.clear(); this.prepared.clear(); this.stats.contexts = 0;
    this.losses = [...this.losses.filter((t) => now - t < 6e5), now];
    if (this.losses.length > 5) this.unsupported = true;
    this.retryAt = now + 400 * this.losses.length;
    this.onLost.forEach((f) => f());
    this.wake();
  }

  /** For tests: behaves as if the GPU had dropped the page. */
  loseContext(): void { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }

  private compile(def: CharacterDefinition): Program {
    const gl = this.gl!, shader = (type: number, text: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); return s; };
    const names = paramNames(def), traits = Object.keys(def.traits), program = gl.createProgram();
    const shaders = [shader(gl.VERTEX_SHADER, VERTEX), shader(gl.FRAGMENT_SHADER, fragment(def.shader, names, traits))];
    for (const s of shaders) gl.attachShader(program, s);
    gl.linkProgram(program);
    const p: Program = { program, shaders, ready: false, failed: false, params: [], traits: [], at: {}, texture: null };
    this.programs.set(def, p);
    return p;
  }
  private finish(def: CharacterDefinition, p: Program, wait: boolean): boolean {
    const gl = this.gl!;
    if (p.ready || p.failed) return p.ready;
    if (!wait && this.parallel && !gl.getProgramParameter(p.program, this.parallel.COMPLETION_STATUS_KHR)) return false;
    if (!gl.getProgramParameter(p.program, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return false;
      p.failed = true;
      console.error(`blobfolk: the shader of "${def.id}" does not compile\n${p.shaders.map((s) => gl.getShaderInfoLog(s)).join('\n')}${gl.getProgramInfoLog(p.program)}`);
      return false;
    }
    const u = (n: string) => gl.getUniformLocation(p.program, n);
    p.params = paramNames(def).map((n) => u(`p_${n}`));
    p.traits = Object.keys(def.traits).map((n) => [n, u(`t_${n}`)]);
    for (const n of ['uRect', 'uPx', 'uTime', 'uSeed', 'uGaze', 'uTex', 'cA', 'cB', 'cC', 'cInk']) p.at[n] = u(n);
    if (def.texture) {
      const { size } = def.texture;
      p.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, p.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.texture(def));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    p.ready = true;
    return true;
  }
  /** False while the shader compiles, or if it cannot. The still stays up meanwhile. */
  ready(def: CharacterDefinition, wait = false): boolean {
    if (def.paint) return true;
    if (!this.start()) return false;
    return this.finish(def, this.programs.get(def) ?? this.compile(def), wait);
  }

  /** Its shader does not compile: it will never be ready. */
  failed(def: CharacterDefinition): boolean { return this.programs.get(def)?.failed ?? false; }
  private texture(def: CharacterDefinition): Uint8Array {
    let t = this.textures.get(def);
    if (!t) this.textures.set(def, (t = def.texture!.pixels(def.texture!.size)));
    return t;
  }

  private prepared = new Map<CharacterDefinition, Promise<void>>();
  /** Does the slow first-time work while the page is quiet, so the first movement does not wait for it. */
  prepare(def: CharacterDefinition): Promise<void> {
    if (def.paint) return Promise.resolve();
    let p = this.prepared.get(def);
    if (!p) this.prepared.set(def, (p = this.warm(def)));
    return p;
  }
  private async warm(def: CharacterDefinition) {
    await quiet();
    if (def.texture) { this.texture(def); await quiet(); }
    for (let i = 0; i < 200 && this.supported && !this.failed(def); i++) {
      // The first drawing is what makes the driver finish, so do a very small one.
      if (this.ready(def)) { await quiet(); if (this.ready(def)) this.first(def); return; }
      await new Promise((r) => setTimeout(r, 50));
    }
  }
  private first(def: CharacterDefinition) {
    const look = createLook(def), frame = { params: new Float32Array(paramNames(def).length), gazeX: 0, gazeY: 0, time: 0 }, { a, b, c } = look.palette;
    this.paint({ def, look, colors: { a, b, c, ink: '#000000' }, frame, pixels: 16, target: null as never }, 0, 0);
    this.gl!.flush();
  }

  private paint(job: Job, x: number, y: number) {
    const gl = this.gl!, p = this.programs.get(job.def)!, s = job.pixels, at = p.at, { params, gazeX, gazeY, time } = job.frame;
    gl.useProgram(p.program);
    gl.viewport(x, y, s, s); gl.scissor(x, y, s, s);
    gl.uniform4f(at.uRect!, x, y, s, s); gl.uniform1f(at.uPx!, (2 * BLEED) / s);
    gl.uniform1f(at.uTime!, time); gl.uniform1f(at.uSeed!, job.look.phase); gl.uniform2f(at.uGaze!, gazeX, gazeY);
    gl.uniform3fv(at.cA!, toRgb(job.colors.a)); gl.uniform3fv(at.cB!, toRgb(job.colors.b)); gl.uniform3fv(at.cC!, toRgb(job.colors.c)); gl.uniform3fv(at.cInk!, toRgb(job.colors.ink));
    for (let i = 0; i < params.length; i++) if (p.params[i]) gl.uniform1f(p.params[i]!, params[i]!);
    for (const [n, l] of p.traits) if (l) gl.uniform1f(l, job.look.traits[n] ?? 0);
    if (p.texture) { gl.bindTexture(gl.TEXTURE_2D, p.texture); gl.uniform1i(at.uTex!, 0); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /** Draws jobs whose shaders are ready. Several share each pass. */
  render(all: Job[]): void {
    const jobs: Job[] = [];
    for (const j of all) if (j.def.paint) j.def.paint(j.target, j.frame, j.look, j.colors, j.pixels, j.tiny ?? false); else jobs.push(j);
    if (!jobs.length || !this.start()) return;
    const canvas = this.canvas!;
    const sorted = [...jobs].sort((a, b) => b.pixels - a.pixels);
    let batch: { job: Job; x: number; y: number }[] = [], x = 0, y = 0, row = 0, w = 0, h = 0;
    const flush = () => {
      if (!batch.length) return;
      if (canvas.width < w || canvas.height < h) { canvas.width = Math.max(canvas.width, w); canvas.height = Math.max(canvas.height, h); }
      for (const b of batch) this.paint(b.job, b.x, canvas.height - b.y - b.job.pixels);
      for (const { job, x: bx, y: by } of batch) {
        const c = job.target.canvas, s = job.pixels;
        if (c.width !== s || c.height !== s) c.width = c.height = s;
        job.target.globalCompositeOperation = 'copy';
        job.target.drawImage(canvas, bx, by, s, s, 0, 0, s, s);
      }
      batch = []; x = y = row = w = h = 0;
    };
    for (const job of sorted) {
      const s = job.pixels;
      if (x + s > ATLAS) { x = 0; y += row; row = 0; }
      if (y + s > ATLAS) flush();
      batch.push({ job, x, y });
      x += s; row = Math.max(row, s); w = Math.max(w, x); h = Math.max(h, y + row);
    }
    flush();
  }

  add(client: Client): void { this.clients.add(client); this.wake(); }
  remove(client: Client): void { this.clients.delete(client); }
  wake(): void { if (!this.raf && typeof requestAnimationFrame !== 'undefined') { if (this.trial) { this.trial = null; this.level--; } this.patience = 0; this.gap = 16; this.previous = 0; this.raf = requestAnimationFrame(this.loop); } }

  private previous = 0;
  private loop = (now: number) => {
    this.raf = 0;
    const active = [...this.clients].filter((c) => c.visible && c.fps > 0);
    this.stats.clients = this.clients.size;
    if (!active.length || document.hidden) {
      this.stats.drawn = 0;
      // After a crowd, one character should not carry a big canvas.
      if (this.canvas && this.canvas.width * this.canvas.height > 4 * SMALL * SMALL) this.canvas.width = this.canvas.height = SMALL;
      return;
    }
    this.raf = requestAnimationFrame(this.loop);
    if (this.previous) this.tune(now - this.previous);
    this.previous = now;
    // A page full of characters shares a budget: the ones waiting longest go first.
    let budget = 2.4e6 * LEVELS[this.level]!;
    const jobs: Job[] = [], done: Client[] = [];
    active.sort((a, b) => a.last - b.last);
    for (const c of active) {
      if (now - c.last < 1000 / c.fps - 4) continue;
      if (budget <= 0) break;
      const job = c.tick(now, Math.min(0.1, (now - (c.last || now - 16)) / 1000), LEVELS[this.level]!);
      if (!job) continue;
      c.last = now; budget -= job.pixels * job.pixels; jobs.push(job); done.push(c);
    }
    this.render(jobs);
    for (const c of done) c.drawn();
    this.stats.drawn = jobs.length;
    this.stats.pixels = jobs.reduce((s, j) => s + j.pixels ** 2, 0);
    this.stats.quality = LEVELS[this.level]!; this.stats.gap = this.gap;
  };

  /** Lowers the resolution when frames arrive late, and undoes it if that did not help. */
  private tune(gap: number) {
    if (gap > 250) return;
    this.gap += (gap - this.gap) * 0.06;
    if (performance.now() < this.settledUntil) return;
    if (this.trial) {
      if (++this.trial.frames < 60) return;
      if (this.gap > this.trial.before * 0.9) { this.level--; this.settledUntil = performance.now() + 18e4; }
      this.trial = null; this.patience = 0;
      return;
    }
    this.patience = this.gap > 23 ? this.patience + 1 : 0;
    if (this.patience > 45 && this.level < LEVELS.length - 1) { this.trial = { before: this.gap, frames: 0 }; this.level++; }
  }
}
export const engine = new Engine();
