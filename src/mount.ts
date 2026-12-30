import { Actor, type Goal } from './actor';
import { toHex } from './color';
import { getCharacter, loadCharacter, type CharacterSource } from './define';
import { engine, type Client, type Colors, type Job } from './engine';
import { BLEED } from './glsl';
import { createLook, type LookOptions } from './look';
import { watchHover, type Trigger } from './hover';
import { lookColors, pictureFrom, STAGE, stillFrom } from './still';
import type { Activity, CharacterDefinition, Feeling, Gesture, Look } from './types';

export type Gaze = 'pointer' | 'none' | Element | { x: number; y: number } | null;
export interface CharacterOptions extends LookOptions {
  is: CharacterSource;
  activity?: Activity;
  feeling?: Feeling;
  /** Pixels. Leave it out to fill the element. */
  size?: number;
  /** What it looks at. Default: the pointer. `{x, y}` go from -1 to 1. */
  gaze?: Gaze;
  /** Loudness from 0 to 1 while speaking, or a function that returns it. Without it, it improvises. */
  voice?: number | (() => number);
  /** Any CSS colour, `var(--x)` included. The CSS variables --blob-a, --blob-b, --blob-c and --blob-ink also work. */
  colors?: Partial<Colors>;
  /** `auto` moves unless the person asked for less motion. `still` never does. `hover` only under the pointer: the one for long lists. */
  motion?: 'auto' | 'still' | 'hover' | 'always';
  /** With `motion="hover"`, what has to be under the pointer: an element, or a selector for the closest parent, such as `.row`. Default: itself. */
  trigger?: Trigger;
  /** With `motion="hover"`, moves while true, whatever the pointer does. For someone who is speaking, or for touch screens. */
  active?: boolean;
  /** Address of a picture to show while it does not move, made with `snapshot()`. Default: its SVG drawing. */
  picture?: string;
  /** Text for screen readers. `true` writes the state. Without it the character is decorative. */
  label?: string | boolean;
}
export interface CharacterHandle {
  update(patch: Partial<CharacterOptions>): void;
  gesture(name: Gesture): void;
  readonly look: Look | null;
  destroy(): void;
}

export const ACTIVITY_LABELS: Record<Activity, string> = { idle: 'ready', listening: 'listening', thinking: 'thinking', speaking: 'speaking', working: 'working', waiting: 'waiting for you', done: 'finished', failed: 'something went wrong' };
export const labelFor = (label: string | boolean | undefined, activity: Activity = 'idle'): string | undefined => (label === true ? ACTIVITY_LABELS[activity] : label || undefined);

const pointer = { x: 0, y: 0, seen: false };
let shared = false, reduced: MediaQueryList | null = null;
const mounted = new Set<() => void>();
let names = 0;
function listen() {
  if (shared) return;
  shared = true;
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.seen = false; });
  reduced = matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change', () => mounted.forEach((f) => f()));
  // The page moved to a screen with another pixel density
  const dense = () => { matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener('change', () => { mounted.forEach((f) => f()); dense(); }, { once: true }); };
  dense();
}

// Reading the page after writing to it makes the browser lay it out again. With a list of 200 that is 200 times,
// so everything mounted together reads first and writes after.
interface Turn { read(): void; write(): void }
const turns = new Set<Turn>();
function plan(t: Turn) {
  if (!turns.size) queueMicrotask(() => { const all = [...turns]; turns.clear(); for (const x of all) x.read(); for (const x of all) x.write(); });
  turns.add(t);
}
interface Seen { visible(on: boolean): void; size(px: number): void }
const seen = new WeakMap<Element, Seen>();
let sight: IntersectionObserver | null = null, ruler: ResizeObserver | null = null;
function observe(el: Element, s: Seen) {
  sight ??= new IntersectionObserver((all) => { for (const e of all) seen.get(e.target)?.visible(e.isIntersecting); }, { rootMargin: '80px' });
  ruler ??= new ResizeObserver((all) => { for (const e of all) seen.get(e.target)?.size(e.contentRect.width); });
  seen.set(el, s); sight.observe(el); ruler.observe(el);
}
// In a list that flies by, hundreds of stills per second would be drawn for nobody. The first screen is drawn at once;
// after that they come at a steady pace, the newest first, and the ones that already left never are.
const PACE = 60, BURST = 48;
const waiting = new Set<() => void>();
let tokens = BURST, filled = 0, pacing = 0;
function paced(draw: () => void) { waiting.delete(draw); waiting.add(draw); if (!pacing) deal(); }
function deal() {
  const now = performance.now();
  pacing = 0; tokens = Math.min(BURST, tokens + ((now - filled) * PACE) / 1000); filled = now;
  for (const draw of [...waiting].reverse()) { if (tokens < 1) break; tokens--; waiting.delete(draw); draw(); }
  if (waiting.size) pacing = requestAnimationFrame(deal);
}
const FADE = 140;

let probe: CanvasRenderingContext2D | null = null;
/** Any CSS colour to #rrggbb, using the browser itself. */
function resolveColor(css: string, el: Element): string | undefined {
  const name = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(css.trim());
  const text = name ? getComputedStyle(el).getPropertyValue(name[1]!).trim() || name[2] || '' : css.trim();
  if (!text) return undefined;
  if (/^#[0-9a-f]{6}$/i.test(text)) return text;
  if (text.startsWith('var(')) return resolveColor(text, el);
  if (typeof CSS !== 'undefined' && !CSS.supports('color', text)) return undefined;
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  if (!probe) return undefined;
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = text; probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return toHex([r! / 255, g! / 255, b! / 255]);
}

/** Puts a living character inside an element. This is what the React component and the custom element use. */
export function mount(host: HTMLElement, initial: CharacterOptions): CharacterHandle {
  listen();
  let o: CharacterOptions = { ...initial }, def: CharacterDefinition | undefined, look: Look | null = null, actor: Actor | null = null, colors: Colors | null = null;
  let dead = false, hovered = false, lookKey = '', workTimer = 0, fadeTimer = 0, poseTimer = 0, shown: Activity = o.activity ?? 'idle', stillKey = '';
  let canvas: HTMLCanvasElement | null = null, target: CanvasRenderingContext2D | null = null, live = false, measured = false;
  let over: Partial<Colors> = {}, flat = true, loose = false, badPicture = '', hover: ReturnType<typeof watchHover> | null = null, hoverOf: Trigger | undefined;
  const name = `-${(names++).toString(36)}`;
  const own = !host.querySelector('[data-blobfolk-still]');
  const still = host.querySelector<HTMLElement>('[data-blobfolk-still]') ?? document.createElement('span');
  /** React draws its own still, except in hover mode: there it leaves it to us. */
  const mine = own || still.dataset.blobfolkStill === 'auto';
  if (own) { still.setAttribute('data-blobfolk-still', ''); still.style.cssText = 'display:block;width:100%;height:100%'; host.append(still); }

  const calm = () => o.motion === 'still' || (o.motion !== 'always' && !!reduced?.matches);
  /** With `hover`, nothing exists but the still until somebody comes. */
  const awake = () => o.motion !== 'hover' || (o.active ?? hovered) || !!actor?.busy;
  const goal = (now: DOMRect): Goal | null => {
    const g = o.gaze === undefined ? 'pointer' : o.gaze;
    if (g === 'none' || g === null) return null;
    let x: number, y: number;
    if (g === 'pointer') { if (!pointer.seen) return null; ({ x, y } = pointer); }
    else if ('getBoundingClientRect' in g) { if (!g.isConnected) return null; const r = g.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    else return g;
    const dx = x - (now.left + now.width / 2), dy = now.top + now.height / 2 - y, far = Math.hypot(dx, dy), k = 1 / (far + now.width * 0.9 + 40);
    return { x: dx * k, y: dy * k };
  };
  const pixels = (quality: number) => Math.max(16, Math.min(1400, Math.round((client.size * BLEED * Math.min(devicePixelRatio || 1, 2) * (client.size > 90 ? quality : 1)) / 2) * 2));
  const play = () => { if (!actor && def && look) { actor = new Actor(def, look); actor.set(shown, o.feeling ?? 'neutral'); } return actor; };

  const client: Client = {
    size: o.size ?? 0, visible: false, fps: 60, last: 0,
    tick(_now, dt, quality) {
      if (!def || !colors || !look || !target || client.size < 1 || !play()) return null;
      if (!engine.can(def)) { clear(); return null; }
      if (!engine.ready(def)) {
        // What is drawn may be somebody else by now
        if (live) { live = false; canvas!.style.opacity = '0'; still.style.visibility = ''; }
        return null;
      }
      const v = typeof o.voice === 'function' ? o.voice() : o.voice;
      actor!.voice = v ?? null;
      return { def, look, colors, frame: actor!.step(dt, goal(host.getBoundingClientRect())), pixels: pixels(quality), target, tiny: client.size <= 24 };
    },
    drawn() { if (!awake()) { if (!fadeTimer) refresh(); } else reveal(); },
  };

  const easel = () => {
    if (canvas) return;
    canvas = document.createElement('canvas'); target = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.cssText = `${STAGE};opacity:0${def?.pixels ? ';image-rendering:pixelated' : ''}`;
    host.append(canvas);
  };
  /** Back to the still alone. */
  const clear = () => {
    clearTimeout(fadeTimer); fadeTimer = 0; engine.remove(client); live = false; still.style.visibility = '';
    if (canvas) { canvas.remove(); canvas.width = canvas.height = 0; canvas = target = null; }
  };
  const reveal = () => {
    if (live || !canvas) return;
    live = true;
    if (o.motion !== 'hover') { canvas.style.opacity = '1'; still.style.visibility = 'hidden'; return; }
    canvas.style.transition = `opacity ${FADE}ms`; canvas.style.opacity = '1';
    fadeTimer = window.setTimeout(() => { fadeTimer = 0; if (live) still.style.visibility = 'hidden'; }, FADE);
  };
  /** The pointer left: melts into the still, then everything it needed to move goes away. */
  const settle = () => {
    if (!canvas || !live) { clear(); return; }
    clearTimeout(fadeTimer); live = false; still.style.visibility = ''; canvas.style.opacity = '0';
    fadeTimer = window.setTimeout(clear, FADE);
  };

  /** One frame without movement, for big characters when motion is not wanted. Small ones look the same as their still. */
  const pose = () => {
    clearTimeout(poseTimer);
    if (dead || !def || !look || !colors || client.size < 1 || !client.visible || !calm()) return;
    if (!engine.can(def)) return;
    if (!engine.ready(def)) { poseTimer = window.setTimeout(pose, 80); return; }
    easel();
    const a = new Actor(def, look); a.activity = shown; a.feeling = o.feeling ?? 'neutral';
    engine.render([{ def, look, colors, frame: a.poster(), pixels: pixels(1), target: target! }]);
    canvas!.style.opacity = '1'; still.style.visibility = 'hidden'; live = true;
  };
  const refresh = () => {
    if (dead || !def || !look || !colors) return;
    if (calm()) { engine.remove(client); if (client.size > 90 && !o.picture && !def.paint) pose(); else clear(); return; }
    if (!awake()) { settle(); return; }
    if (!engine.can(def)) { clear(); return; }
    if (!live && fadeTimer) { clearTimeout(fadeTimer); fadeTimer = 0; if (canvas) reveal(); }
    const top = client.size <= 48 ? 24 : client.size <= 120 ? 40 : 60;
    client.fps = Math.min(top, def.steps ?? 60);
    easel(); engine.add(client);
  };
  const lost = () => { clear(); poseTimer = window.setTimeout(refresh, 600); };

  const paint = () => {
    if (dead || !def || !look || !colors) return;
    const picture = o.picture && o.picture !== badPicture ? o.picture : '', key = [def.id, lookKey, shown, o.feeling, o.size, picture, JSON.stringify(colors)].join('|');
    if (key === stillKey) return;
    stillKey = key;
    still.innerHTML = picture ? pictureFrom(picture) : stillFrom(def, look, colors, { activity: shown, feeling: o.feeling, size: o.size, unique: name });
    dress();
  };
  const drawStill = () => {
    if (!mine) return;
    // Someone who changes is on screen already. Only newcomers wait their turn.
    if (o.motion === 'hover' && !stillKey) paced(paint); else paint();
  };
  // Written as an attribute, a strict security policy may ignore it.
  const dress = () => { const img = still.querySelector('img'); if (img) img.style.cssText = STAGE; return img; };
  const broken = () => { badPicture = o.picture ?? ''; if (mine) paint(); else if (def && look && colors) still.innerHTML = stillFrom(def, look, colors, { activity: shown, feeling: o.feeling, size: o.size, unique: name }); };
  still.addEventListener('error', broken, true);
  if (!own) { const img = dress(); if (img?.complete && !img.naturalWidth) setTimeout(broken); }

  const turn: Turn = {
    read() {
      if (dead) return;
      const css = getComputedStyle(host); over = {};
      flat = css.position === 'static'; loose = css.display === 'inline';
      for (const k of ['a', 'b', 'c', 'ink'] as const) { const raw = o.colors?.[k] ?? css.getPropertyValue(`--blob-${k}`), c = raw && resolveColor(raw, host); if (c) over[k] = c; }
      if (o.motion !== 'hover') { hover?.stop(); hover = null; hovered = false; }
      else if (!hover || hoverOf !== o.trigger) { hover?.stop(); hovered = false; hoverOf = o.trigger; hover = watchHover(host, o.trigger, (on) => { hovered = on; refresh(); engine.wake(); }); hover.look(); }
    },
    write() {
      if (dead) return;
      if (flat) host.style.position = 'relative';
      if (own) {
        if (loose) host.style.display = 'inline-block';
        if (o.size !== undefined) host.style.width = host.style.height = `${o.size}px`;
        const text = labelFor(o.label, shown);
        if (text) { host.setAttribute('role', 'img'); host.setAttribute('aria-label', text); host.removeAttribute('aria-hidden'); } else { host.removeAttribute('role'); host.removeAttribute('aria-label'); host.setAttribute('aria-hidden', 'true'); }
      }
      if (!def || !look) return;
      colors = lookColors(look, over);
      actor?.set(shown, o.feeling ?? 'neutral');
      drawStill(); refresh();
      if (o.motion === 'hover' && !calm() && engine.can(def)) void engine.prepare(def);
    },
  };
  const apply = () => {
    if (dead) return;
    if (def) {
      const key = JSON.stringify([def.id, o.seed, o.preset, o.palette, o.traits]);
      if (key !== lookKey || !look) { lookKey = key; look = createLook(def, o); const time = actor?.time; actor = null; if (time) play()!.time = time; }
    }
    plan(turn);
  };

  observe(host, {
    visible(on) { client.visible = on; if (on) { client.last = 0; engine.wake(); if (calm()) refresh(); } },
    size(px) { const was = client.size; client.size = px; if (!measured) { measured = true; if (!hovered) hover?.look(); } if (was !== px) refresh(); },
  });
  mounted.add(refresh); engine.onLost.add(lost);

  const find = () => {
    const want = o.is; def = getCharacter(want); look = null;
    if (!def) { clear(); loadCharacter(want).then((d) => { if (!dead && o.is === want) { def = d; apply(); } }, (e: unknown) => console.error(e)); }
    apply();
  };
  find();

  return {
    update(patch) {
      const before = o; o = { ...o, ...patch };
      const next = o.activity ?? 'idle';
      clearTimeout(workTimer);
      // A tool call shorter than this would only flicker.
      if (next === 'working' && shown !== 'working') workTimer = window.setTimeout(() => { shown = 'working'; apply(); }, 250);
      else shown = next;
      if (o.is !== before.is) find(); else apply();
      engine.wake();
    },
    gesture(name) { if (calm()) return; play()?.play(name); refresh(); engine.wake(); },
    get look() { return look; },
    destroy() {
      dead = true; waiting.delete(paint); clearTimeout(workTimer); clearTimeout(poseTimer); clear(); hover?.stop(); still.removeEventListener('error', broken, true);
      mounted.delete(refresh); engine.onLost.delete(lost); sight?.unobserve(host); ruler?.unobserve(host); if (own) still.remove();
    },
  };
}

/** Does the slow first-time work of these characters or borders while the page is quiet: download, compile, first drawing. */
export async function prepare(...is: CharacterSource[]): Promise<void> {
  await Promise.all(is.map(async (x) => { const d = await loadCharacter(x); if (engine.can(d)) await engine.prepare(d); }));
}

/**
 * A picture of one real frame, to keep on your server and pass as `picture`. It covers a little more than the box, like the live one.
 * Give `size` in real pixels: 96 looks sharp at 48.
 */
export async function snapshot(is: CharacterSource, o: LookOptions & { activity?: Activity; feeling?: Feeling; size?: number; colors?: Partial<Colors>; type?: string; quality?: number } = {}): Promise<Blob> {
  const def = await loadCharacter(is), look = createLook(def, o), canvas = document.createElement('canvas'), target = canvas.getContext('2d');
  if (!target || !engine.ready(def, true)) throw new Error('blobfolk: this browser cannot draw it. Use renderStill() instead');
  const a = new Actor(def, look); a.activity = o.activity ?? 'idle'; a.feeling = o.feeling ?? 'neutral';
  engine.render([{ def, look, colors: lookColors(look, o.colors), frame: a.poster(), pixels: Math.round((o.size ?? 96) * BLEED), target }]);
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('blobfolk: the browser could not make the picture'))), o.type ?? 'image/webp', o.quality ?? 0.85));
}
