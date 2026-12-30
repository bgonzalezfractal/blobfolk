import { Actor, paramNames, type Frame } from './actor';
import { mix, toRgb, toHex } from './color';
import { defineCharacter } from './define';
import type { Colors } from './engine';
import { BLEED } from './glsl';
import type { Activity, CharacterDefinition, Feeling, Gesture, Look, Palette, Pose, PoseContext, PoseFn, Preset, Trait } from './types';

/** One flat shape. Positions are those of an SVG 100 by 100, with y growing downwards. */
export interface Shape {
  /** An SVG path. `circle()`, `curve()`, `cut()` and the others write it for you. */
  d: string;
  fill?: string;
  stroke?: string;
  /** Of the stroke. Default 2. */
  width?: number;
  alpha?: number;
  /** A line around everything, stroke included: colour and width. A pale one shows a dark line on a dark page. */
  outline?: readonly [string, number];
  /** A flat shadow of itself, as if it were a piece of paper: right, down, darkness 0..1. It falls the same way however the piece turns. */
  shadow?: readonly [number, number, number];
}
/** Squares of a pixel drawing. Made by `sprite()`. */
export interface Cells { cells: readonly (readonly [x: number, y: number, wide: number])[]; fill: string }
/** Several things that move together. `turn` is in degrees, clockwise, and like `scale` it goes around the point `around`. */
export interface Group { in: Drawn; move?: readonly [number, number]; turn?: number; scale?: number | readonly [number, number]; around?: readonly [number, number]; alpha?: number; clip?: string }
/** Later things are drawn on top. Empty ones are skipped, so `p.arm > 0 && {...}` is fine. */
export type Drawn = Shape | Cells | Group | readonly Drawn[] | false | null | undefined | 0 | '';

export interface DrawInput {
  /** The pose now: shared channels (`joy`, `mouth`, `lookX`…) and your own `params`. */
  p: Readonly<Record<string, number>>;
  /** Traits of this individual. */
  t: Readonly<Record<string, number>>;
  /** Its colours, with `accent` and `glow` as two more. When it fails they fade by themselves. */
  c: Colors & { accent: string; glow: string };
  /** Where it looks, -1..1. `y` grows upwards. */
  gaze: { x: number; y: number };
  /** Seconds. Never jumps. */
  time: number;
  look: Look;
  /** Shown at 24 pixels or less: keep only what survives. */
  tiny: boolean;
}

export interface DrawingDefinition {
  id: string;
  name: string;
  /** One line: what it is made of. */
  material: string;
  author?: string;
  palettes: readonly Palette[];
  traits?: Readonly<Record<string, Trait>>;
  presets?: Readonly<Record<string, Preset>>;
  /** Your own pose numbers and their rest value. */
  params?: Readonly<Record<string, number>>;
  angles?: readonly string[];
  /** Every state already has a simple movement. What you return here is added to it, and wins. */
  activities?: Partial<Record<Activity, PoseFn>>;
  feelings?: Partial<Record<Exclude<Feeling, 'neutral'>, PoseFn>>;
  gestures?: Partial<Record<Gesture, { seconds: number; pose: (k: number, ctx: PoseContext) => Pose }>>;
  transition?: { seconds: number; ease?: (k: number) => number };
  /** Redraws per second, for drawings that move in steps. */
  steps?: number;
  poster?: Partial<Record<Activity, number>>;
  /** For pixel art made with `sprite()`: squares per side of the box, for example 24. It moves by whole squares, does not lean or squash, and stays sharp. */
  pixels?: number;
  /** Where it stands and what it squashes and leans around. Default [50, 92]. `false` leaves x, y, tilt and squash to you. */
  feet?: readonly [number, number] | false;
  /** The whole creature, now. Must depend only on its input. The live drawing and the still both come from here. */
  draw(input: DrawInput): Drawn;
}

const { sin, cos, abs, max, min, exp, floor, round, PI } = Math;
const n = (v: number) => round(v * 100) / 100;

// ---- shapes
export type Point = readonly [number, number];
export const circle = (x: number, y: number, r: number): string => ellipse(x, y, r, r);
export const ellipse = (x: number, y: number, rx: number, ry: number): string => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 1 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 1 ${n(-rx * 2)} 0Z`;
export function rect(x: number, y: number, w: number, h: number, r = 0): string {
  const k = max(0, min(r, w / 2, h / 2));
  return k ? `M${n(x + k)} ${n(y)}h${n(w - 2 * k)}a${n(k)} ${n(k)} 0 0 1 ${n(k)} ${n(k)}v${n(h - 2 * k)}a${n(k)} ${n(k)} 0 0 1 ${n(-k)} ${n(k)}h${n(2 * k - w)}a${n(k)} ${n(k)} 0 0 1 ${n(-k)} ${n(-k)}v${n(2 * k - h)}a${n(k)} ${n(k)} 0 0 1 ${n(k)} ${n(-k)}Z` : `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
}
/** Straight lines from point to point. */
export const poly = (points: readonly Point[], closed = true): string => (points.length ? `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}${closed ? 'Z' : ''}` : '');
/** One smooth line through every point, however far apart they are. Write a point twice to make a corner. */
export function curve(points: readonly Point[], closed = false): string {
  const len = points.length;
  if (len < 3) return poly(points, closed);
  const at = (i: number) => (closed ? points[(i + len) % len]! : points[max(0, min(len - 1, i))]!), far = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const bend = (i: number): Point => {
    const a = at(i - 1), b = at(i), c = at(i + 1), u = far(a, b), v = far(b, c);
    if (u < 0.01 || v < 0.01) { const l = max(u + v, 0.01); return [(c[0] - a[0]) / l, (c[1] - a[1]) / l]; }
    const side = (q: 0 | 1) => (((b[q] - a[q]) / u) * v + ((c[q] - b[q]) / v) * u) / (u + v);
    return [side(0), side(1)];
  };
  let d = `M${n(points[0]![0])} ${n(points[0]![1])}`, m = bend(0);
  for (let i = 0; i < (closed ? len : len - 1); i++) {
    const a = at(i), b = at(i + 1), l = far(a, b) / 3, k = bend(i + 1);
    if (l > 0.003) d += `C${n(a[0] + m[0] * l)} ${n(a[1] + m[1] * l)} ${n(b[0] - k[0] * l)} ${n(b[1] - k[1] * l)} ${n(b[0])} ${n(b[1])}`;
    m = k;
  }
  return closed ? `${d}Z` : d;
}
/** The same number for the same input, 0..1. */
export function chance(...of: number[]): number { let h = 2166136261; for (const v of of) { h = Math.imul(h ^ (floor(v * 1000) | 0), 16777619); h ^= h >>> 13; } h = Math.imul(h ^ (h >>> 16), 2246822507); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; }

/** Drawn by hand: `curve()` with a pulse. Pass `time` and it lives: four drawings that repeat, six per second. */
export function sketch(points: readonly Point[], o: { closed?: boolean; wobble?: number; seed?: number; time?: number } = {}): string {
  const w = o.wobble ?? 0.5, s = o.seed ?? 0, k = floor((o.time ?? 0) * 6) % 4, a = chance(k, s, 1) * PI * 2, b = chance(k, s, 2) * PI * 2, out: Point[] = [];
  // Slow bends along the line, never a tremble. A corner stays a corner
  points.forEach((q, i) => { const was = points[i - 1]; out.push(was && was[0] === q[0] && was[1] === q[1] ? out[i - 1]! : [q[0] + sin(i * 0.45 + a) * w, q[1] + cos(i * 0.38 + b) * w]); });
  return curve(out, o.closed);
}
/** Cut with scissors: many short straight cuts instead of a clean curve. It stays the same piece while it moves. */
export function cut(points: readonly Point[], o: { seed?: number; rough?: number; round?: boolean } = {}): string {
  const len = points.length, out: Point[] = [], rough = o.rough ?? 0.5, s = o.seed ?? 0, smooth = o.round !== false && len > 3;
  for (let i = 0; i < len; i++) {
    const a = points[(i + len - 1) % len]!, b = points[i]!, c = points[(i + 1) % len]!, e = points[(i + 2) % len]!, parts = smooth ? 3 : 2;
    for (let j = 0; j < parts; j++) {
      const k = j / parts, at = (q: 0 | 1) => (smooth ? 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * k * k * k) : b[q] + (c[q] - b[q]) * k), off = smooth || j ? rough : 0;
      out.push([at(0) + (chance(i, j, s, 3) - 0.5) * 2 * off, at(1) + (chance(i, j, s, 4) - 0.5) * 2 * off]);
    }
  }
  return poly(out);
}
/**
 * A pixel drawing written as text. Every letter is a colour of `colors`; a space or a dot is empty.
 * `x`, `y` is the square where its top left corner goes. Squares per side of the box: `size`, default 24.
 */
export function sprite(rows: readonly string[], colors: Readonly<Record<string, string>>, x = 0, y = 0, o: { size?: number; flip?: boolean } = {}): Group {
  const by = new Map<string, [number, number, number][]>(), X = round(x), Y = round(y);
  rows.forEach((line, j) => {
    const row = o.flip ? [...line].reverse().join('') : line;
    for (let i = 0; i < row.length; ) { const k = row[i]!; let w = 1; while (row[i + w] === k) w++; if (colors[k]) { if (!by.has(k)) by.set(k, []); by.get(k)!.push([X + i, Y + j, w]); } i += w; }
  });
  return { scale: 100 / (o.size ?? 24), in: [...by].map(([k, cells]) => ({ cells, fill: colors[k]! })) };
}
/** Puts one colour around a pixel drawing. It comes back one square bigger on each side. */
export function outline(rows: readonly string[], letter: string): string[] {
  const wide = max(...rows.map((r) => r.length)), at = (x: number, y: number) => { const k = rows[y]?.[x]; return k && k !== '.' && k !== ' ' ? k : ''; };
  return Array.from({ length: rows.length + 2 }, (_, j) => Array.from({ length: wide + 2 }, (_, i) => at(i - 1, j - 1) || (at(i - 2, j - 1) || at(i, j - 1) || at(i - 1, j - 2) || at(i - 1, j) ? letter : '.')).join(''));
}
/** The middle of the face now, for a nose, cheeks or glasses that must move with the eyes of `face()`. */
export const faceAt = ({ p, gaze }: Pick<DrawInput, 'p' | 'gaze'>, x = 50, y = 55): [number, number] => [x + gaze.x * 2.4 + p.turn! * 7, y - gaze.y * 2 + p.nod! * 5];
/** Two eyes, and a mouth when it speaks, that already know every feeling. `gap` is from the middle to each eye. */
export function face({ p, gaze }: Pick<DrawInput, 'p' | 'gaze'>, o: { x?: number; y?: number; gap?: number; size?: number; color: string; shine?: string; line?: number; mouth?: boolean }): Drawn {
  const [x, y] = faceAt({ p, gaze }, o.x, o.y), gap = o.gap ?? 10, s = (o.size ?? 3.6) * (1 + 0.3 * p.wide!), line = o.line ?? (o.size ?? 3.6) * 0.62;
  const eye = (side: number): Drawn => {
    const ex = x + gap * side, happy = max(p.joy!, side > 0 ? p.wink! : 0);
    if (happy > 0.5 || p.rest! > 0.5) { const up = happy > 0.5 ? -1 : 1; return { d: `M${n(ex - s * 1.1)} ${n(y - up * s * 0.35)}Q${n(ex)} ${n(y + up * s * 1.25)} ${n(ex + s * 1.1)} ${n(y - up * s * 0.35)}`, stroke: o.color, width: line }; }
    const open = max(0.14, p.open!);
    return { turn: -side * p.worry! * 24, around: [ex, y], in: [{ d: ellipse(ex, y, s * 0.82, s * 1.2 * open), fill: o.color }, o.shine && open > 0.5 && { d: circle(ex - s * 0.25, y - s * 0.45, s * 0.28), fill: o.shine }] };
  };
  const m = p.mouth!;
  return [eye(-1), eye(1), o.mouth !== false && m > 0.06 && { d: ellipse(x, y + s * 2.3, s * 0.75, s * (0.15 + 0.85 * m)), fill: o.color }];
}

// ---- the same list, to a canvas and to an SVG
const isGroup = (x: Shape | Cells | Group): x is Group => 'in' in x;
type Ctx = CanvasRenderingContext2D;
// Pieces that keep their shape are read once
const paths = new Map<string, Path2D>();
const pathOf = (d: string) => { let q = paths.get(d); if (!q) { if (paths.size > 800) paths.clear(); paths.set(d, (q = new Path2D(d))); } return q; };
function toCanvas(g: Ctx, x: Drawn): void {
  if (!x) return;
  if (Array.isArray(x)) { for (const y of x as readonly Drawn[]) toCanvas(g, y); return; }
  const s = x as Shape | Cells | Group;
  if (isGroup(s)) {
    g.save();
    if (s.alpha !== undefined) g.globalAlpha *= max(0, min(1, s.alpha));
    if (s.move) g.translate(s.move[0], s.move[1]);
    const [ax, ay] = s.around ?? [0, 0], [sx, sy] = typeof s.scale === 'object' ? s.scale : [s.scale ?? 1, s.scale ?? 1];
    if (s.turn || s.scale !== undefined) { g.translate(ax, ay); if (s.turn) g.rotate((s.turn * PI) / 180); g.scale(sx, sy); g.translate(-ax, -ay); }
    if (s.clip) g.clip(pathOf(s.clip));
    toCanvas(g, s.in); g.restore();
  } else if ('cells' in s) {
    // Every edge on a whole pixel: sharp, and no lines between squares
    const m = g.getTransform(); g.save(); g.resetTransform(); g.fillStyle = s.fill;
    for (const [cx, cy, w] of s.cells) { const l = round(m.a * cx + m.e), t = round(m.d * cy + m.f), r = round(m.a * (cx + w) + m.e), b = round(m.d * (cy + 1) + m.f); g.fillRect(min(l, r), min(t, b), abs(r - l), abs(b - t)); }
    g.restore();
  } else if (s.d) {
    const path = pathOf(s.d), alpha = g.globalAlpha, own = alpha * (s.alpha ?? 1);
    const go = (fill?: string, stroke?: string) => { if (fill && fill !== 'none') { g.fillStyle = fill; g.fill(path); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = s.width ?? 2; g.stroke(path); } };
    if (s.shadow) { const m = g.getTransform(), k = g.canvas.width / (100 * BLEED); g.save(); g.setTransform(m.a, m.b, m.c, m.d, m.e + s.shadow[0] * k, m.f + s.shadow[1] * k); g.globalAlpha = own * s.shadow[2]; go(s.fill && '#000', s.stroke && '#000'); g.restore(); }
    g.globalAlpha = own;
    if (s.outline) { g.strokeStyle = s.outline[0]; g.lineWidth = s.outline[1] * 2 + (s.stroke ? (s.width ?? 2) : 0); g.stroke(path); }
    go(s.fill, s.stroke); g.globalAlpha = alpha;
  }
}
const quote = (v: string) => v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
type Bend = readonly [number, number, number, number];
function toSvg(x: Drawn, id: { uid: string; n: number }, now: Bend = [1, 0, 0, 1]): string {
  if (!x) return '';
  if (Array.isArray(x)) return (x as readonly Drawn[]).map((y) => toSvg(y, id, now)).join('');
  const s = x as Shape | Cells | Group;
  if (isGroup(s)) {
    const [ax, ay] = s.around ?? [0, 0], scale = s.scale === undefined ? '' : typeof s.scale === 'object' ? `scale(${n(s.scale[0])} ${n(s.scale[1])})` : `scale(${+s.scale.toFixed(4)})`;
    const change = `${s.move ? `translate(${n(s.move[0])} ${n(s.move[1])})` : ''}${s.turn ? `rotate(${n(s.turn)} ${n(ax)} ${n(ay)})` : ''}${scale ? (ax || ay ? `translate(${n(ax)} ${n(ay)})${scale}translate(${n(-ax)} ${n(-ay)})` : scale) : ''}`;
    const w = ((s.turn ?? 0) * PI) / 180, [sx, sy] = typeof s.scale === 'object' ? s.scale : [s.scale ?? 1, s.scale ?? 1], [a, b, c, d] = now, [e, f, g, h] = [cos(w) * sx, sin(w) * sx, -sin(w) * sy, cos(w) * sy];
    const inner = toSvg(s.in, id, [a * e + c * f, b * e + d * f, a * g + c * h, b * g + d * h]); if (!inner) return '';
    const clip = s.clip ? `${id.uid}c${id.n++}` : '';
    return `<g${change ? ` transform="${change}"` : ''}${s.alpha !== undefined ? ` opacity="${n(max(0, min(1, s.alpha)))}"` : ''}>${clip ? `<clipPath id="${clip}"><path d="${quote(s.clip!)}"/></clipPath><g clip-path="url(#${clip})">${inner}</g>` : inner}</g>`;
  }
  if ('cells' in s) return `<path shape-rendering="crispEdges" fill="${quote(s.fill)}" d="${s.cells.map(([cx, cy, w]) => `M${cx} ${cy}h${w}v1h${-w}z`).join('')}"/>`;
  if (!s.d) return '';
  const path = (fill: string | undefined, stroke: string | undefined, alpha: number, move = '') => `<path d="${quote(s.d)}" fill="${quote(fill ?? 'none')}"${stroke ? ` stroke="${quote(stroke)}" stroke-width="${n(s.width ?? 2)}" stroke-linecap="round" stroke-linejoin="round"` : ''}${alpha < 1 ? ` opacity="${n(alpha)}"` : ''}${move}/>`;
  const alpha = s.alpha ?? 1; let under = '';
  if (s.shadow) {
    const [a, b, c, d] = now, all = a * d - b * c || 1, [X, Y] = s.shadow;
    under = path(s.fill && s.fill !== 'none' ? '#000' : undefined, s.stroke && '#000', alpha * s.shadow[2], ` transform="translate(${n((d * X - c * Y) / all)} ${n((a * Y - b * X) / all)})"`);
  }
  if (s.outline) under += `<path d="${quote(s.d)}" fill="none" stroke="${quote(s.outline[0])}" stroke-width="${n(s.outline[1] * 2 + (s.stroke ? (s.width ?? 2) : 0))}" stroke-linecap="round" stroke-linejoin="round"${alpha < 1 ? ` opacity="${n(alpha)}"` : ''}/>`;
  return under + path(s.fill, s.stroke, alpha);
}

// ---- movements everybody gets
const ACTS: Record<Activity, PoseFn> = {
  idle: (_t, { time, energy }) => ({ squash: sin(time * 1.9) * 0.16 * energy }),
  listening: (_t, { time }) => ({ tilt: 0.13 + sin(time * 2) * 0.02, wide: 0.45, squash: -0.15 }),
  thinking: (_t, { time }) => ({ lookX: sin(time * 0.9) * 0.6, lookY: 0.85, tilt: sin(time * 0.9) * 0.07 }),
  speaking: (_t, { time, voice }) => ({ mouth: voice, squash: -voice * 0.35, tilt: sin(time * 2.4) * 0.04 }),
  working: (t) => ({ lookY: -0.65, open: 0.7, squash: 0.15 + abs(sin(t * 6)) * 0.4 }),
  waiting: (t) => { const k = (t % 1.1) / 1.1, up = k < 0.45 ? sin((k / 0.45) * PI) : 0; return { y: up * 0.2, squash: k < 0.45 ? -0.35 * up : exp(-(k - 0.45) * 12) * 0.7, wide: 0.6 }; },
  done: (t) => ({ joy: 1, y: t < 0.55 ? sin((t / 0.55) * PI) * 0.26 : 0, squash: t < 0.55 ? -0.4 * sin((t / 0.55) * PI) : exp(-(t - 0.55) * 6) * 0.8 + sin(t * 1.6) * 0.1 }),
  failed: () => ({ dim: 1, worry: 1, squash: 1.1, lookY: -0.6, tilt: -0.05 }),
};
const FEELS: Record<Exclude<Feeling, 'neutral'>, PoseFn> = {
  happy: (_t, { time }) => ({ joy: 1, tilt: sin(time * 4) * 0.05 }), curious: () => ({ tilt: 0.14, wide: 0.4, lookX: 0.35 }), worried: () => ({ worry: 1, squash: 0.35 }), surprised: () => ({ wide: 1, squash: -0.6, mouth: 0.5 }), sleepy: (_t, { time }) => ({ rest: 1, squash: 0.4 + sin(time) * 0.15 }),
};
const MOVES: Record<Gesture, { seconds: number; pose: (k: number) => Pose }> = {
  nod: { seconds: 0.8, pose: (k) => ({ nod: sin(k * PI * 4) * 0.6 * (1 - k), squash: abs(sin(k * PI * 2)) * 0.3 * (1 - k) }) },
  wave: { seconds: 1.2, pose: (k) => ({ tilt: sin(k * PI * 6) * sin(k * PI) * 0.16 }) },
  celebrate: { seconds: 1.4, pose: (k) => ({ y: abs(sin(k * PI * 3)) * 0.26 * (1 - k), joy: sin(k * PI) > 0.2 ? 1 : 0 }) },
};
const over = <F extends (...a: never[]) => Pose>(base: F, mine?: F): F => (mine ? (((...a: Parameters<F>) => ({ ...base(...a), ...mine(...a) })) as unknown as F) : base);
/** A colour without life: 0 as it is, 1 nearly grey. What `draw` receives is already faded; this is for your own colours, with `p.dim`. */
export const fade = (hex: string, k: number): string => { if (k <= 0) return hex; const [r, g, b] = toRgb(hex), l = r * 0.3 + g * 0.59 + b * 0.11; return mix(hex, toHex([l, l, l]), k * 0.8); };

/**
 * A flat character, without shaders: you return shapes, and it gets the eight states, the feelings, the still, hover and the rest.
 * It is drawn with the 2D canvas, so it also moves on computers without a graphics card.
 */
export function defineDrawing(def: DrawingDefinition): CharacterDefinition {
  const { draw, feet = [50, 92], ...rest } = def;
  let names: string[] | null = null;
  const scene = (frame: Frame, look: Look, colors: Colors, tiny: boolean): Drawn => {
    names ??= paramNames(made);
    const p: Record<string, number> = {}; for (let i = 0; i < names.length; i++) p[names[i]!] = frame.params[i]!;
    const k = p.dim!, c = { a: fade(colors.a, k), b: fade(colors.b, k), c: fade(colors.c, k), ink: fade(colors.ink, k), accent: fade(look.palette.accent, k), glow: fade(look.palette.glow, k) };
    const body = draw({ p, t: look.traits, c, gaze: { x: frame.gazeX, y: frame.gazeY }, time: frame.time, look, tiny });
    if (rest.pixels && feet) { const one = 100 / rest.pixels; return { move: [round((p.x! * 50) / one) * one, -round((p.y! * 50) / one) * one], in: body }; }
    return feet ? { move: [p.x! * 50, -p.y! * 50], turn: (p.tilt! * 180) / PI, scale: [1 + 0.1 * p.squash!, 1 - 0.15 * p.squash!], around: feet, in: body } : body;
  };
  const made: CharacterDefinition = defineCharacter({
    ...rest, shader: '', ...(rest.pixels && !rest.steps ? { steps: 12 } : {}), traits: rest.traits ?? {}, params: rest.params ?? {},
    activities: Object.fromEntries(Object.entries(ACTS).map(([k, f]) => [k, over(f, rest.activities?.[k as Activity])])) as Record<Activity, PoseFn>,
    feelings: Object.fromEntries(Object.entries(FEELS).map(([k, f]) => [k, over(f, rest.feelings?.[k as keyof typeof FEELS])])) as typeof FEELS,
    gestures: { ...MOVES, ...rest.gestures }, poster: { speaking: 0.7, waiting: 0.25, done: 2, ...rest.poster },
    paint(target, frame, look, colors, pixels, tiny) {
      const c = target.canvas; if (c.width !== pixels || c.height !== pixels) c.width = c.height = pixels;
      const k = pixels / (100 * BLEED), edge = (pixels - 100 * k) / 2;
      target.setTransform(1, 0, 0, 1, 0, 0); target.globalCompositeOperation = 'source-over'; target.globalAlpha = 1; target.clearRect(0, 0, pixels, pixels);
      target.lineCap = target.lineJoin = 'round'; target.setTransform(k, 0, 0, k, edge, edge);
      toCanvas(target, scene(frame, look, colors, tiny)); target.setTransform(1, 0, 0, 1, 0, 0);
    },
    still({ look, colors, activity, feeling, tiny, uid }) { const a = new Actor(made, look); a.activity = activity; a.feeling = feeling; return toSvg(scene(a.poster(), look, colors, tiny), { uid, n: 0 }); },
  } as CharacterDefinition) as CharacterDefinition;
  return made;
}
