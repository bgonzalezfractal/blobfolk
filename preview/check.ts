// Contact sheets and automatic checks of one character. `blobfolk check` runs this in a real browser.
import { Actor, type Frame } from '../src/actor';
import { engine } from '../src/engine';
import { createLook } from '../src/look';
import { lookColors, stillFrom } from '../src/still';
import * as T from '../src/types';
import type { Activity, CharacterDefinition, Feeling, Gesture, Look } from '../src/types';

interface Shot { activity?: Activity; feeling?: Feeling; voice?: number; t?: number; goal?: { x: number; y: number }; gesture?: { name: Gesture; k: number } }
const WIDE = ['feelings', 'gestures', 'gaze', 'presets'], SMALL = ['motion', 'change'];

/** Draws one contact sheet into the page. */
export function sheet(def: CharacterDefinition, view: string, o: { bg?: string[]; seed?: string; cell?: number } = {}): void {
  document.body.innerHTML = '<div id="r" style="display:flex;flex-wrap:wrap;width:1320px"></div>';
  document.body.style.cssText = 'margin:0;font:12px system-ui;background:#fff';
  const r = document.getElementById('r')!, bgs = o.bg ?? ['#ffffff'], seed = o.seed, name = view.split(':')[0]!;
  const cell = o.cell ?? (WIDE.includes(name) ? 220 : SMALL.includes(name) ? 146 : name === 'seeds' ? 132 : 165);
  engine.software = true;
  if (!engine.ready(def, true)) throw new Error('The shader does not compile');
  const base = createLook(def, seed ? { seed } : {});
  const box = (text: string, bg: string, size: number) => { const d = document.createElement('div'); d.style.cssText = `width:${size}px;background:${bg};color:${bg === '#111' || bg.startsWith('#0') || bg.startsWith('#1') ? '#ddd' : '#333'};text-align:center;padding-bottom:4px`; const h = document.createElement('div'); h.style.cssText = `width:${size}px;height:${size}px;display:grid;place-items:center`; d.append(h, text); r.append(d); return h; };
  const draw = (h: HTMLElement, look: Look, frame: Frame, px: number, real = false) => { const c = document.createElement('canvas'); engine.render([{ def, look, colors: lookColors(look), frame, pixels: Math.round(real ? px * 2 : px * 1.3), tiny: real && px <= 24 * 1.3, target: c.getContext('2d')! }]); c.style.cssText = `width:${px}px;height:${px}px`; h.append(c); return c; };
  const shot = (text: string, bg: string, look: Look, o: Shot = {}, size = cell) => { const a = new Actor(def, look); a.activity = o.activity ?? 'idle'; a.feeling = o.feeling ?? 'neutral'; a.voice = o.voice ?? null; const f = o.t === undefined && !o.gesture ? (o.goal ? a.at(1, o.goal) : a.poster()) : a.at(o.t ?? 1, o.goal, o.gesture); draw(box(text, bg, size), look, f, size); };
  const still = (text: string, bg: string, look: Look, o: { activity?: Activity; feeling?: Feeling }, size: number, px: number) => { const h = box(text, bg, size); h.innerHTML = `<div style="width:${px}px;height:${px}px">${stillFrom(def, look, lookColors(look), { ...o, size: px })}</div>`; };
  const [kind, x = '', y = ''] = view.split(':'), first = bgs[0]!;
  if (kind === 'states') for (const bg of bgs) { for (const a of T.ACTIVITIES) shot(a, bg, base, { activity: a }); if (x !== 'live') for (const a of T.ACTIVITIES) still(`${a} (still)`, bg, base, { activity: a }, cell, cell * 0.77); }
  if (kind === 'feelings') for (const bg of bgs) { for (const f of T.FEELINGS) shot(f, bg, base, { feeling: f }); for (const f of T.FEELINGS) still(`${f} (still)`, bg, base, { feeling: f }, cell, cell * 0.77); }
  if (kind === 'gestures') for (const g of T.GESTURES) for (let i = 1; i < 7; i++) shot(`${g} ${i}/7`, first, base, { gesture: { name: g, k: i / 7 } });
  if (kind === 'presets') { shot('default', first, createLook(def)); for (const p of Object.keys(def.presets ?? {})) shot(p, first, createLook(def, { preset: p })); for (const p of Object.keys(def.presets ?? {})) { const l = createLook(def, { preset: p }); still(p, first, l, {}, cell, cell * 0.77); } }
  if (kind === 'seeds') for (let i = 0; i < (Number(x) || 40); i++) { const l = createLook(def, { seed: `agent-${i}` }), bg = bgs[i % bgs.length]!; y === 'still' ? still(l.seed, bg, l, {}, cell, cell * 0.77) : shot(`${l.seed} ${l.palette.name}`, bg, l); }
  if (kind === 'sizes') for (const bg of bgs) for (const px of [16, 24, 32, 48, 64, 96]) { still(`still ${px}`, bg, base, {}, 105, px); const a = new Actor(def, base); draw(box(`live ${px}`, bg, 105), base, a.poster(), px * 1.3, true); }
  if (kind === 'gaze') for (const [gx, gy] of [[-0.9, 0], [0.9, 0], [0, 0.9], [0, -0.9], [0.7, 0.7], [0, 0]] as const) shot(`look ${gx},${gy}`, first, base, { goal: { x: gx, y: gy } });
  if (kind === 'motion') for (let i = 0; i < 18; i++) (T.GESTURES as readonly string[]).includes(x) ? shot(`${i}/17`, first, base, { gesture: { name: x as Gesture, k: i / 17 } }) : shot(`${(i * 0.2).toFixed(1)} s`, first, base, { activity: x as Activity, t: i * 0.2 });
  if (kind === 'change') { const a = new Actor(def, base); a.set(x as Activity, 'neutral'); for (let i = 0; i < 120; i++) a.step(1 / 60, { x: 0, y: 0 }); a.set(y as Activity, 'neutral'); for (let i = 0; i < 18; i++) { const f = a.step(1 / 60, { x: 0, y: 0 }); draw(box(`${(i * 0.083).toFixed(2)} s`, first, cell), base, f, cell); for (let j = 0; j < 4; j++) a.step(1 / 60, { x: 0, y: 0 }); } }
  if (kind === 'silhouette') { for (const a of T.ACTIVITIES) shot(a, first, base, { activity: a }); for (let i = 0; i < 16; i++) shot(`agent-${i}`, first, createLook(def, { seed: `agent-${i}` })); for (const c of r.querySelectorAll('canvas')) c.style.filter = 'brightness(0)'; }
  if (!r.children.length) throw new Error(`There is no view "${view}"`);
}

export interface Report { problems: string[]; warnings: string[]; notes: string[] }

/** What a program can tell. Whether it is beautiful still needs eyes. */
export function audit(def: CharacterDefinition): Report {
  const out: Report = { problems: [], warnings: [], notes: [] }, canvas = document.createElement('canvas'), target = canvas.getContext('2d', { willReadFrequently: true })!;
  engine.software = true;
  if (!engine.ready(def, true)) { out.problems.push('The shader does not compile. The browser message is above'); return out; }
  const pixels = 104;
  const paint = (look: Look, frame: Frame) => { engine.render([{ def, look, colors: lookColors(look), frame, pixels, target }]); return target.getImageData(0, 0, pixels, pixels).data; };
  const pose = (look: Look, activity: Activity, feeling: Feeling, t?: number) => { const a = new Actor(def, look); a.activity = activity; a.feeling = feeling; return t === undefined ? a.poster() : a.at(t); };
  const differ = (a: Uint8ClampedArray, b: Uint8ClampedArray) => { let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) { if (a[i + 3]! + b[i + 3]! < 20) continue; n++; s += (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) + Math.abs(a[i + 3]! - b[i + 3]!)) / 4; } return n ? s / n : 0; };
  const some = (list: Set<string>) => [...list].slice(0, 8).join('; ') + (list.size > 8 ? `; and ${list.size - 8} more` : '');

  // Nothing cut by the edge of the stage, nothing empty, no broken numbers
  const cut = new Set<string>(), empty = new Set<string>(), broken = new Set<string>();
  const looks = [createLook(def), ...Object.keys(def.presets ?? {}).map((preset) => createLook(def, { preset })), ...Array.from({ length: 24 }, (_, i) => createLook(def, { seed: `agent-${i}` }))];
  const touches = (d: Uint8ClampedArray) => { const on = (x: number, y: number) => (d[(y * pixels + x) * 4 + 3]! > 60 ? 1 : 0), n = { left: 0, right: 0, top: 0, bottom: 0 }; for (let i = 0; i < pixels; i++) { n.left += on(0, i); n.right += on(pixels - 1, i); n.top += on(i, 0); n.bottom += on(i, pixels - 1); } return Object.entries(n).filter(([, v]) => v > 1).map(([k]) => k).join(' and '); };
  looks.slice(0, 12).forEach((look) => { for (const name of T.GESTURES) for (const k of [0.15, 0.3, 0.5, 0.7, 0.85]) { const side = touches(paint(look, new Actor(def, look).at(1, { x: 0, y: 0 }, { name, k }))); if (side) cut.add(`gesture ${name} (${look.seed}) at ${k}, ${side}`); } });
  looks.forEach((look, n) => {
    for (const activity of T.ACTIVITIES) for (const t of n < 8 ? [0.4, 1, 2.2, 4] : [1.3]) {
      const frame = pose(look, activity, 'neutral', t), where = `${activity} (${look.seed})`;
      if (!frame.params.every(Number.isFinite)) { broken.add(where); continue; }
      const d = paint(look, frame), side = touches(d); let area = 0;
      for (let y = 0; y < pixels; y++) for (let x = 0; x < pixels; x++) if (d[(y * pixels + x) * 4 + 3]! > 40) area++;
      if (side) cut.add(`${where} at ${t} s, ${side}`); if (area < pixels * pixels * 0.03) empty.add(where);
    }
  });
  for (let i = 0; i < 200; i++) { const look = createLook(def, { seed: `n${i}` }); for (const activity of T.ACTIVITIES) for (const feeling of T.FEELINGS) if (![0, 0.5, 30].every((t) => pose(look, activity, feeling, t).params.every(Number.isFinite))) broken.add(`${activity} + ${feeling} (n${i})`); }
  if (broken.size) out.problems.push(`A pose gives values that are not numbers: ${some(broken)}`);
  if (cut.size) out.problems.push(`Touches the edge of the stage and gets cut: ${some(cut)}`);
  if (empty.size) out.problems.push(`Almost nothing is drawn: ${some(empty)}`);

  // Every state looks like itself
  const base = createLook(def), frames = T.ACTIVITIES.map((a) => paint(base, pose(base, a, 'neutral')).slice());
  if (def.kind !== 'border') T.ACTIVITIES.forEach((a, i) => T.ACTIVITIES.forEach((b, j) => { if (j > i && differ(frames[i]!, frames[j]!) < 9) out.warnings.push(`"${a}" and "${b}" look almost the same`); }));
  const calm = frames[0]!; if (def.kind !== 'border') for (const f of T.FEELINGS) if (f !== 'neutral' && differ(calm, paint(base, pose(base, 'idle', f))) < 4) out.warnings.push(`"${f}" can hardly be told from neutral`);
  const early = paint(base, pose(base, 'idle', 'neutral', 1)).slice(); if (differ(early, paint(base, pose(base, 'idle', 'neutral', 2.4))) < 0.4) out.warnings.push('Idle does not move');

  // Seeds: more than a change of colour
  if (def.palettes.length < 8) out.warnings.push(`${def.palettes.length} palettes. With 8 or more, neighbours are easy to tell apart`);
  if (Object.keys(def.presets ?? {}).length < 5) out.warnings.push(`${Object.keys(def.presets ?? {}).length} presets. Aim for 5 or more`);
  const shape = (d: Uint8ClampedArray) => { const s = new Uint8Array(d.length / 4); for (let i = 0; i < s.length; i++) s[i] = d[i * 4 + 3]! > 90 ? 1 : 0; return s; };
  const shapes = looks.slice(-24).map((l) => shape(paint(l, pose(l, 'idle', 'neutral')))); let change = 0, pairs = 0;
  shapes.forEach((a, i) => { const b = shapes[i + 1]; if (!b) return; let on = 0, off = 0; a.forEach((v, k) => { if (v || b[k]) on++; if (v !== b[k]) off++; }); change += off / Math.max(1, on); pairs++; });
  if (change / pairs < 0.08) out.warnings.push('Seeds hardly change the silhouette: add a trait that does');
  out.notes.push(`Silhouette changes ${Math.round((change / pairs) * 100)}% between neighbours`);

  // Seen on white and on black
  const seen = (d: Uint8ClampedArray, bg: number) => { let s = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 128) { n++; s += Math.abs(0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]! - bg); } return n ? s / n : 0; };
  for (const p of def.palettes) { const l = createLook(def, { palette: p.name }), d = paint(l, pose(l, 'idle', 'neutral')); if (seen(d, 255) < 24) out.warnings.push(`Palette "${p.name}" gets lost on white`); if (seen(d, 12) < 24) out.warnings.push(`Palette "${p.name}" gets lost on black`); }

  // Stills
  for (const l of looks.slice(0, 12)) for (const activity of T.ACTIVITIES) for (const size of [16, 96]) {
    const svg = stillFrom(def, l, lookColors(l), { activity, size });
    if (/NaN|undefined/.test(svg)) { out.problems.push(`The still has broken numbers: ${activity} (${l.seed}) at ${size} px`); }
    if (/<script|\bon\w+=|(?:href|src)\s*=\s*["'](?!#)/i.test(svg)) out.problems.push('The still has scripts or loads something from outside');
    if (new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('parsererror')) out.problems.push(`The still is not valid SVG: ${activity} (${l.seed}) at ${size} px`);
  }
  const stills = new Set(T.ACTIVITIES.map((activity) => stillFrom(def, base, lookColors(base), { activity, size: 96 }).replace(/bf[0-9a-z]+/g, ''))); if (stills.size < 8 && def.kind !== 'border') out.warnings.push(`The still shows only ${stills.size} of the 8 activities`);
  out.problems = [...new Set(out.problems)];

  // Cost. Reading a pixel makes the GPU finish
  if (def.paint) {
    const big = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!, a = new Actor(def, base); a.activity = 'working';
    const time = (px: number) => { const run = (i: number) => engine.render([{ def, look: base, colors: lookColors(base), frame: a.at(1 + i * 0.02), pixels: px, target: big }]), done = () => big.getImageData(0, 0, 1, 1); for (let i = 0; i < 20; i++) run(i); const t = performance.now(); for (let i = 0; i < 200; i++) { run(i); done(); } return (performance.now() - t) / 200; };
    const small = time(104), large = time(1248); out.notes.push(`Processor: ${small.toFixed(2)} ms at 40 px, ${large.toFixed(1)} ms at 480 px and 2x. No graphics card needed`);
    if (small > 0.6) out.warnings.push('Slow to draw. Use fewer shapes: aim for under 0.4 ms at 40 px');
    return out;
  }
  const gl = (engine as unknown as { gl: WebGL2RenderingContext }).gl, one = new Uint8Array(4), big = document.createElement('canvas').getContext('2d')!;
  const cost = (activity: Activity) => { const a = new Actor(def, base); a.activity = activity; const run = (i: number) => { engine.render([{ def, look: base, colors: lookColors(base), frame: a.at(1 + i * 0.02), pixels: 1248, target: big }]); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); }; for (let i = 0; i < 8; i++) run(i); const t = performance.now(); for (let i = 0; i < 40; i++) run(i); return (performance.now() - t) / 40; };
  const gpu = gl.getExtension('WEBGL_debug_renderer_info'), renderer = gpu ? String(gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL)) : 'this computer';
  if (/swiftshader|llvmpipe|software/i.test(renderer)) { out.notes.push('Speed not measured: this computer draws without a GPU'); return out; }
  const best = (a: Activity) => Math.min(cost(a), cost(a), cost(a)), idle = best('idle'), working = best('working');
  out.notes.push(`GPU: ${idle.toFixed(1)} ms idle, ${working.toFixed(1)} ms working, at 480 px and 2x, on ${renderer}`);
  if (Math.max(idle, working) > 8) out.warnings.push('Slow to draw. Aim for about 5 ms on a fast laptop');
  return out;
}
