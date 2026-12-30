// Tucán: a toucan of cut paper. Every piece is rigid: it slides, turns around a pin or overlaps, and never bends.
import { circle, curve, cut, defineDrawing, mix, poly, toHex, toRgb, type Drawn, type Group, type Point, type Shape } from '../public';

const { sin, cos, max, min, abs, atan2, acos, hypot, PI } = Math;
const TAU = PI * 2, DEG = 180 / PI;
const clamp = (v: number, a = 0, b = 1) => min(b, max(a, v));
const ease = (k: number) => { const v = clamp(k); return v * v * (3 - 2 * v); };
/** 0 → 1 → 0 between `a` and `b`, quick at both ends. */
const during = (t: number, a: number, b: number, edge = 0.3) => ease((t - a) / edge) * ease((b - t) / edge);
const lash = ([x, y]: Point, a: number, b: number) => `M${x - 5} ${y + a}Q${x} ${y + a + b} ${x + 5} ${y + a}`;
type Traits = Readonly<Record<string, number>>;

// The skeleton: where it stands, the pin of the neck and, from there, the pin of the beak
const FEET: Point = [42, 92], NECK: Point = [42, 38], HINGE: Point = [51, 39], SHOULDER: Point = [33, 52];
const tipOf = (t: Traits): Point => [HINGE[0] + t.beak! - 1.5, HINGE[1] + 0.5 + t.hook! * 11];

/** Lean and turn of the head, in degrees, that put the tip of the beak on a point: two sticks and two pins. */
function reach(t: Traits, x: number, y: number): { tilt: number; head: number } {
  const tip = tipOf(t), v = [tip[0] - NECK[0], tip[1] - NECK[1]] as const, u = [NECK[0] - FEET[0], NECK[1] - FEET[1]] as const;
  const a = hypot(...u), b = hypot(...v), dx = x - FEET[0], dy = y - FEET[1], d = clamp(hypot(dx, dy), abs(a - b) + 0.5, a + b - 0.5);
  const neck = atan2(dy, dx) - acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), tilt = neck - atan2(u[1], u[0]);
  const all = atan2(y - FEET[1] - a * sin(neck), x - FEET[0] - a * cos(neck)) - atan2(v[1], v[0]);
  return { tilt, head: (all - tilt) * DEG };
}

// Working: three scraps, one after another, make a little house. Then it goes away behind the bird and starts again.
const STEP = 1.35, LOOP = STEP * 3 + 1.5, HEAP: Point = [65, 87], HOUSE = 85;
const top = (i: number) => 92 - 10 * (i + 1) + 1.5;
function build(t: Traits, s: number) {
  const i = Math.floor(s / STEP), k = (s - i * STEP) / STEP;
  if (i > 2) { const q = s - 3 * STEP, r = reach(t, 90 - 5 * ease(q / 0.4), 40 + ease((q - 1) / 0.5) * 12); return { tilt: r.tilt - 0.05, head: r.head, gape: 6 * during(q, 0.35, 0.9, 0.15), lookY: -0.4 }; }
  const high: Point = [80, 50], go = (a: Point, b: Point, q: number): Point => { const e = ease(q); return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e]; };
  const put: Point = [HOUSE, top(i)], p = k < 0.36 ? go(high, HEAP, k / 0.32) : k < 0.62 ? go(HEAP, high, (k - 0.38) / 0.24) : k < 0.88 ? go(high, put, (k - 0.62) / 0.2) : go(put, high, (k - 0.88) / 0.12);
  return { ...reach(t, ...p), gape: 13 * during(k, 0.12, 0.38, 0.12) + 12 * during(k, 0.84, 1, 0.05), lookY: k < 0.62 ? -0.9 : -0.5 };
}

// ---- the pieces of one individual. Cut once: they never change shape
function scissors(t: Traits) {
  const w = 14 + t.round! * 11, L = t.beak!, D = t.deep!, h = t.hook! * 11, [x, y] = HINGE;
  const upper: Point[] = [[x - 7, y - D * 0.56], [x + L * 0.14, y - D * 0.76], [x + L * 0.45, y - D * 0.74 + h * 0.1], [x + L * 0.76, y - D * 0.48 + h * 0.4], [x + L * 0.96, y - D * 0.06 + h * 0.85], [x + L, y + 2 + h], [x + L * 0.94, y + 1.6 + h * 0.95], [x + L * 0.75, y + h * 0.42], [x + L * 0.4, y + 0.4], [x - 7, y + 1]];
  const lower: Point[] = [[x - 7, y - 1.5], [x + L * 0.4, y - 0.8], [x + L * 0.74, y - 0.4 + h * 0.4], [x + L * 0.9, y + 0.6 + h * 0.85], [x + L * 0.7, y + D * 0.2 + h * 0.5], [x + L * 0.35, y + D * 0.36 + h * 0.15], [x + L * 0.05, y + D * 0.4], [x - 7, y + D * 0.3]];
  const [sx, sy] = SHOULDER, long = 30 + t.round! * 3;
  const wing = [
    [[sx - 5, sy - 5], [sx + 6, sy - 6], [sx + 11, sy + 5], [sx + 7, sy + long * 0.62], [sx - 3, sy + long], [sx - 9, sy + long * 0.6], [sx - 9, sy + 6]],
    [[sx - 4, sy - 6], [sx + 7, sy - 5], [sx + 11, sy + 8], [sx + 10, sy + 19], [sx + 5, sy + 18], [sx + 4, sy + 26], [sx - 1, sy + 24], [sx - 4, sy + long], [sx - 8, sy + 20], [sx - 9, sy + 5]],
    [[sx + 1, sy - 7], [sx + 9, sy + 1], [sx + 12, sy + 12], [sx + 9, sy + 23], [sx, sy + long - 2], [sx + 1, sy + 18], [sx - 3, sy + 8], [sx - 6, sy - 2]],
  ][t.wing! - 1] as unknown as Point[];
  const tail = [
    [[[31, 70], [37, 78], [21, 97], [10, 92]]],
    [[[30, 70], [35, 76], [12, 99], [6, 93]], [[32, 74], [38, 80], [27, 101], [18, 100]]],
    [[[30, 68], [34, 74], [6, 88], [4, 81]], [[31, 71], [36, 77], [10, 97], [5, 92]], [[33, 74], [38, 80], [22, 101], [14, 98]]],
  ][t.tail! - 1] as unknown as Point[][];
  const print = [
    [0, 1, 2, 3, 4, 5, 6, 7].flatMap((j) => [0, 1, 2, 3, 4].map((i) => circle(38 + i * 5.4 + (j % 2) * 2.7, 47 + j * 4.7, 1.15))).join(''),
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map((j) => poly([[34, 43 + j * 5], [70, 39 + j * 5], [70, 41 + j * 5], [34, 45.2 + j * 5]])).join(''),
    [[47, 52], [56, 58], [47, 65], [56, 71], [48, 78]].map(([a, b], i) => curve([[a! - 3, b! + 3], [a! - 1.5, b! - 2], [a! + 3.4, b! - 3.6], [a! + 1.6, b! + 1.8]], true)).join(''),
  ][t.print! - 1]!;
  return {
    body: cut([[38, 36], [51, 40], [42 + w, 60], [39 + w, 77], [44, 88], [29, 86], [43 - w * 1.1, 68], [27, 48]], { seed: 1, rough: 0.55 }),
    bib: cut([[44, 40], [54, 42], [40 + w, 60], [36 + w, 76], [45, 84], [39, 72], [42, 56]], { seed: 2, rough: 0.55 }), print,
    head: cut([[42, 19], [53, 24], [58, 35], [53, 47], [42, 52], [31, 47], [26, 36], [31, 24]], { seed: 3, rough: 0.5 }),
    patch: cut([[45, 21.5], [53.5, 26], [54.5, 35], [47, 40.5], [38.5, 36.5], [37, 27.5]], { seed: 4, rough: 0.5 }),
    upper: cut(upper, { seed: 5, rough: 0.35 }), lower: cut(lower, { seed: 6, rough: 0.35 }),
    ridge: cut([[x - 9, y - D * 0.9], [x + L * 0.5, y - D * 1.02], [x + L * 0.9, y - D * 0.6 + h * 0.4], [x + L * 0.7, y - D * 0.4 + h * 0.3], [x + L * 0.35, y - D * 0.5], [x - 9, y - D * 0.34]], { seed: 7, rough: 0.4 }),
    end: cut([[x + L * 0.8, y - D], [x + L + 8, y - D], [x + L + 8, y + D], [x + L * 0.72, y + D], [x + L * 0.82, y - 1 + h * 0.3]], { seed: 8, round: false, rough: 0.6 }),
    tongue: poly([[x - 4, y - 1.5], [x + L * 0.45, y - 1.6 + h * 0.1], [x + L * 0.6, y + h * 0.2], [x + L * 0.42, y + 1.6 + h * 0.1], [x - 4, y + 2.4]]),
    wing: cut(wing, { seed: 9, rough: 0.5 }),
    slots: [0.28, 0.48, 0.68].map((q, i) => curve([[sx - 3.5, sy + long * q + 2], [sx + 0.5, sy + long * q - 2.6], [sx + 6 - i * 1.4, sy + long * q - 3], [sx + 2, sy + long * q + 1.8]], true)).join(''),
    feather: cut([[sx - 3, sy - 3], [sx + 4, sy - 3], [sx + 7, sy + long * 0.55], [sx + 1, sy + long * 1.22], [sx - 6, sy + long * 0.6]], { seed: 10, rough: 0.4 }),
    tail: tail.map((q, i) => cut(q, { seed: 20 + i, round: false, rough: 0.5 })),
  };
}
const cutOnce = new WeakMap<Traits, ReturnType<typeof scissors>>();
const piecesOf = (t: Traits) => { let s = cutOnce.get(t); if (!s) cutOnce.set(t, (s = scissors(t))); return s; };

const FOOT = cut([[38, 82], [41.4, 82], [41.6, 88.6], [50, 91], [49, 92.8], [43.6, 92], [45, 94], [40.6, 92.8], [34.6, 93.6], [35, 91.6], [38.6, 89]], { seed: 30, round: false, rough: 0.25 });
// Crests are cut pointing up from their pin
const CREST: Point = [36, 26];
const CRESTS = [
  [cut([[34, 28], [32, 17], [32.6, 8], [36.6, 1], [39.6, 9], [39.6, 18], [38, 28]], { seed: 31, rough: 0.3 })],
  [0, 1, 2].map((i) => cut([[34.4, 27], [33, 15], [35.6, 7 + abs(i - 1) * 2], [38.6, 15], [37.6, 27]], { seed: 32 + i, rough: 0.3 })),
  [cut([[31, 28], [26, 13], [31, 17], [33, 7], [37, 14], [42, 5], [42, 15], [48, 12], [42, 28]], { seed: 36, round: false, rough: 0.3 })],
];
const SUN = cut(Array.from({ length: 18 }, (_, i): Point => { const a = (i / 18) * TAU, r = i % 2 ? 21 : 33; return [cos(a) * r, sin(a) * r]; }), { seed: 40, round: false, rough: 0.6 });
const RAYS = Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * TAU, at = (r: number, q: number): Point => [cos(a + q) * r, sin(a + q) * r]; return poly([at(28, 0), at(21, 0.09), at(15, 0), at(21, -0.09)]); }).join('');
const SCRAPS = [cut([[-7.5, 0], [7.5, 0], [7.5, 10], [-7.5, 10]], { seed: 41, round: false, rough: 0.35 }), cut([[-6, 0], [6.4, 0], [6.4, 10], [-6, 10]], { seed: 42, round: false, rough: 0.35 }), cut([[0, -1], [9, 10], [-9, 10]], { seed: 43, round: false, rough: 0.35 })];
const half = (k: number): Point[] => [[0, 1], [5 * k, 4], [9.5 * k, 13], [6 * k, 21], [0, 23.5], [-6 * k, 21], [-9.5 * k, 13], [-5 * k, 4]];
const FRUIT = cut(half(1), { seed: 44, rough: 0.35 }), FLESH = cut(half(0.72).map(([x, y]) => [x, 13 + (y - 13) * 0.76] as const), { seed: 46, rough: 0.3 });
const SEEDS = [[0, 9.5], [-1.9, 13], [1.8, 12.6], [-0.4, 16.2], [2, 16]].map(([x, y]) => circle(x!, y!, 1.05)).join('');
const LEAF = cut([[0, 2], [6, -5], [14, -6], [9, 1]], { seed: 45, rough: 0.3 });

export default defineDrawing({
  id: 'tucan',
  name: 'Tucán',
  material: 'cut paper',

  // a: body, b: beak, c: pale paper, ink: pupil and tip. `accent` and `glow` are two more papers: wing, and eye patch
  palettes: [
    { name: 'indigo', a: '#2f4a96', b: '#f4592f', c: '#fdf1dc', ink: '#161a33', accent: '#0f8a86', glow: '#fbbf3a', surface: { light: '#fbf3e4', dark: '#12162a' } },
    { name: 'guava', a: '#e2506a', b: '#f7a823', c: '#fff1de', ink: '#33121f', accent: '#1f6f63', glow: '#ffd9cf', surface: { light: '#fff1ee', dark: '#240f16' } },
    { name: 'jungle', a: '#1f7d58', b: '#f9693a', c: '#fdf2d3', ink: '#10281f', accent: '#27468f', glow: '#f9c846', surface: { light: '#eff7ec', dark: '#0d1f18' } },
    { name: 'papaya', a: '#f07a3a', b: '#2a55a0', c: '#fff0d6', ink: '#2c160f', accent: '#b72f45', glow: '#ffd769', surface: { light: '#fff3e6', dark: '#24140c' } },
    { name: 'sky', a: '#4597d8', b: '#f8c22c', c: '#fff6e4', ink: '#132540', accent: '#d8432f', glow: '#ffdcc4', surface: { light: '#edf6fd', dark: '#0e1b2b' } },
    { name: 'coal', a: '#47434f', b: '#fb5a36', c: '#fbf0dc', ink: '#1c1a22', accent: '#24887c', glow: '#ffc640', surface: { light: '#f5f2ee', dark: '#17161b' } },
    { name: 'mustard', a: '#e2a51f', b: '#d43f33', c: '#fff4da', ink: '#2b1f0d', accent: '#20597f', glow: '#fbe3ab', surface: { light: '#fdf6e3', dark: '#211a0b' } },
    { name: 'plum', a: '#83407f', b: '#fb8f35', c: '#fdefdf', ink: '#2a1229', accent: '#17807c', glow: '#fdd05a', surface: { light: '#f9f0f6', dark: '#1e1020' } },
    { name: 'mint', a: '#69c0a3', b: '#ea4b5c', c: '#fff5e2', ink: '#14302b', accent: '#2d4d92', glow: '#ffd766', surface: { light: '#eef8f3', dark: '#10201c' } },
    { name: 'rose', a: '#f2a3b6', b: '#cf3540', c: '#fff6e8', ink: '#351521', accent: '#256e97', glow: '#ffcd58', surface: { light: '#fff2f4', dark: '#23131a' } },
  ],
  traits: {
    beak: { range: [36, 52] },
    deep: { range: [20, 32] },
    hook: { range: [0, 1] },
    round: { range: [0, 1] },
    crest: { choices: [2, 1, 3], labels: { 1: 'leaf', 2: 'three feathers', 3: 'crown' } },
    tail: { choices: [2, 1, 3], labels: { 1: 'wedge', 2: 'fork', 3: 'fan' } },
    wing: { choices: [1, 2, 3], labels: { 1: 'leaf', 2: 'steps', 3: 'moon' } },
    print: { choices: [1, 2, 3], labels: { 1: 'dots', 2: 'stripes', 3: 'leaves' } },
  },
  presets: {
    original: { palette: 'indigo', traits: { beak: 47, deep: 28, hook: 0.55, round: 0.5, crest: 2, tail: 2, wing: 1, print: 1 } },
    sailor: { palette: 'sky', traits: { beak: 43, deep: 25, hook: 0.2, round: 0.9, crest: 1, tail: 1, wing: 2, print: 2 } },
    gardener: { palette: 'jungle', traits: { beak: 51, deep: 24, hook: 1, round: 0.2, crest: 1, tail: 3, wing: 1, print: 3 } },
    monarch: { palette: 'plum', traits: { beak: 46, deep: 31, hook: 0.7, round: 1, crest: 3, tail: 3, wing: 3, print: 1 } },
    baker: { palette: 'rose', traits: { beak: 40, deep: 30, hook: 0.3, round: 1, crest: 2, tail: 1, wing: 3, print: 2 } },
    night: { palette: 'coal', traits: { beak: 51, deep: 27, hook: 0.8, round: 0, crest: 3, tail: 2, wing: 2, print: 3 } },
  },

  /** `head`, `gape`, `wing`, `far` and `rudder` are degrees. The rest are presence, 0..1. `clock` is where the work goes, once around per house. */
  params: { head: 0, gape: 0, wing: 0, far: 0, rudder: 0, crest: 0, fan: 0, sun: 0, spin: 0, work: 0, clock: 0, prize: 0, heap: 0 },
  angles: ['clock', 'spin'],
  feet: false,
  transition: { seconds: 0.55 },
  poster: { idle: 1, speaking: 0.66, working: 2.32, waiting: 0.27, done: 2, failed: 3 },
  activities: {
    // Papers that settle. Every few seconds it looks somewhere else with one sure turn
    idle: (_t, { time, energy }) => { const s = time % 7.5, up = during(s, 3.4, 5.2, 0.35); return { head: (sin(time * 1.1) * 1.6 - up * 13) * energy, wing: sin(time * 1.1 - 0.8) * 2.5 * energy + during(s, 6, 6.6, 0.18) * 14, rudder: sin(time * 1.1 - 1.4) * 3, crest: 0.12 + up * 0.35, tilt: sin(time * 0.8) * 0.012 }; },
    listening: (_t, { time }) => ({ tilt: 0.17 + sin(time * 2) * 0.015, head: 13 + sin(time * 2 - 0.6) * 2.5, crest: 1 + sin(time * 4) * 0.06, wing: -8, rudder: 16, wide: 0.5 }),
    thinking: (t, { time }) => ({ tilt: -0.07 + sin(time * 0.9) * 0.03, head: -54 + sin(time * 0.9) * 9, sun: 1, spin: t * 0.7, wing: 6, rudder: -8, crest: 0, lookX: 0.4, lookY: 0.8 }),
    speaking: (_t, { time, voice }) => ({ gape: 3 + voice * 34, head: -5 - voice * 7 + sin(time * 2.4) * 4, wing: 10 + sin(time * 2.4) * 9 + voice * 8, crest: 0.2 + voice * 0.3, tilt: sin(time * 1.2) * 0.03, mouth: 0 }),
    working: (t, { traits }) => ({ ...build(traits, t % LOOP), work: 1, clock: (t / LOOP) * TAU, open: 1, rudder: sin(t * (TAU / STEP)) * 9, wing: 7 }),
    // Up with everything open; the beak claps shut on landing, and once more
    waiting: (t) => { const s = t % 1.05, k = s / 0.5, up = k < 1 ? sin(k * PI) : 0, clap = max(up, during(s, 0.56, 0.86, 0.1) * 0.7); return { y: up * 0.24, gape: 50 * clap, head: -9 - 7 * up, wing: 72 + 48 * up, far: 62 + 38 * up, crest: 0.3 + up * 0.7, rudder: up * 18, tilt: -0.03, wide: 0.7 }; },
    done: (t) => { const k = clamp(t / 0.55), air = t < 0.55 ? sin(k * PI) : 0, sway = sin(t * 1.5); return { joy: 1, y: air * 0.24, fan: ease((t - 0.2) / 0.5), wing: 122 + sway * 4, far: 100 + sway * 4, head: -20 + sway * 2, prize: 1, crest: 0.8, rudder: 10, tilt: -0.04 }; },
    failed: (t) => ({ heap: 1, dim: 1, crest: 0, tilt: 0, lookY: 0, lookX: 0, worry: 1, wing: sin(t * 0.9) * 1.5 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, crest: 0.6, wing: 22 + sin(time * 5) * 12, head: -6, tilt: 0 }),
    curious: () => ({ head: 17, crest: 0.8, tilt: 0.1, wide: 0.4 }),
    worried: () => ({ worry: 1, crest: -0.35, head: 10, wing: -14, rudder: -18, tilt: -0.07 }),
    surprised: () => ({ wide: 1, gape: 30, crest: 1, head: -9, wing: 30, far: 24, tilt: -0.07, mouth: 0 }),
    sleepy: (_t, { time }) => ({ rest: 1, head: 25 + sin(time) * 2, crest: -0.2, rudder: -8, tilt: 0.03 }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => ({ head: sin(k * TAU * 2) * 15 * (1 - k), nod: 0 }) },
    wave: { seconds: 1.4, pose: (k) => ({ wing: sin(k * PI) * (112 + sin(k * TAU * 3) * 26), head: -sin(k * PI) * 7, tilt: 0 }) },
    celebrate: { seconds: 1.5, pose: (k) => ({ fan: sin(k * PI), wing: 118 * sin(k * PI), far: 96 * sin(k * PI), gape: abs(sin(k * PI * 3)) * 30 * (1 - k), crest: sin(k * PI) }) },
  },

  draw({ p, t, c, gaze, look, tiny }) {
    const s = piecesOf(t), dim = p.dim!, work = p.work!, lean = p.tilt! * DEG, still = 1 - work;
    // When it fails the papers look left in the sun: paler, still in colour
    const sunned = (hex: string) => { if (!dim) return hex; const [r, g, b] = toRgb(hex), l = r * 0.3 + g * 0.59 + b * 0.11; return mix(mix(hex, toHex([l, l, l]), dim * 0.35), '#efe6d6', dim * 0.42); };
    const { a, b, c: light, accent, glow } = look.palette, A = sunned(a), B = sunned(b), C = sunned(light), D = sunned(accent), E = sunned(glow), INK = c.ink;
    const [red, green, blue] = toRgb(a), TIP = red * 0.3 + green * 0.59 + blue * 0.11 > 0.45 ? mix(D, INK, 0.35) : mix(A, INK, 0.4);

    // The pale edge is on the lower right of every paper, so it is turned back by `deg`, the angle the piece has on the page
    const lamp = (deg: number, x: number, y: number): Point => { const a = -deg / DEG; return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; };
    // Big pieces also show the pale edge of the cut, which keeps dark papers visible on black
    const paper = (d: string, fill: string, deg = lean, high = 1): Drawn => {
      if (tiny) return { d, fill };
      const far = [0.9 * high, 1.5 * high] as const;
      if (high < 1) return { d, fill, shadow: [far[0], far[1], 0.27] };
      return [{ d, fill: mix(fill, '#fffaf0', 0.5), shadow: [far[0], far[1], 0.27] }, { move: lamp(deg, 0.34, 0.42), in: { d, fill } }];
    };
    const flat = (d: string, fill: string): Shape => ({ d, fill });
    /** When the pins come loose every piece falls to its own place, not all at once. */
    const fall = (x: number, y: number, turn: number, around: Point, wait: number): Group & { deg: number } => { const k = ease(p.heap! * 1.45 - wait), drop = k * k; return { move: [x * k, y * drop], turn: turn * k, around, deg: turn * k, in: null }; };

    // Head
    const slide = p.turn! * still, neck = p.head! + p.nod! * 22 * still, hf = fall(20, 41, 14, NECK, 0.2), hd = lean + neck + hf.deg, gape = clamp(p.gape!, 0, 60);
    const tip = tipOf(t), up = -gape * 0.56, down = gape * 0.44, uf = fall(-46, 27, -14, HINGE, 0), lf = fall(-2, 7, -12, HINGE, 0.1);
    const crest = clamp(p.crest!, -0.4, 1.3), tuft = CRESTS[t.crest! - 1]!, many = tuft.length, back = [40, 62, 24][t.crest! - 1]!;
    const wide = 1 + p.wide! * 0.22, joy = p.joy! > 0.5, shut = p.rest! > 0.5, eye: Point = [45.6, 31], big = tiny ? 1.35 : 1, lid = clamp(1 - p.open!) * 11 + p.worry! * 3.4;
    const seen: Point = [eye[0] + (gaze.x * 2 + 0.3) * (tiny ? 0.6 : 1), eye[1] - gaze.y * 1.9];
    const beak = (part: 'upper' | 'lower', turn: number, f: ReturnType<typeof fall>): Drawn => {
      const deg = hd + turn + f.deg;
      return { move: [f.move![0] + slide * 9, f.move![1]], turn: turn + f.deg, around: HINGE, in: part === 'lower' ? paper(s.lower, mix(B, INK, 0.2), deg) : [paper(s.upper, B, deg), { clip: s.upper, in: [flat(s.ridge, E), flat(s.end, TIP)] }] };
    };
    const held: Drawn = p.prize! > 0.52 && { move: tip, turn: -hd, scale: ease((p.prize! - 0.5) / 0.5), in: [paper(LEAF, D, 0), paper(FRUIT, mix(B, INK, 0.08), 0), flat(FLESH, E), !tiny && flat(SEEDS, INK)] };

    // Work: which scrap is where
    const clock = (((p.clock! % TAU) + TAU) % TAU) / TAU * LOOP, now = Math.floor(clock / STEP), k = (clock - now * STEP) / STEP;
    const colors = [B, E, D], away = max(1 - ease((work - 0.45) / 0.5), ease((clock - LOOP + 0.55) / 0.5));
    const part = (i: number): Drawn => [paper(SCRAPS[i]!, colors[i]!, 0), !tiny && i < 2 && flat(i ? circle(0.2, 5, 1.9) : 'M-2 4.2L2 4L2.2 10L-2 10Z', INK)];
    const scrap = (i: number): Drawn => {
      const x = i < now || (i === now && k >= 0.88) ? HOUSE : HEAP[0] + (i - 1) * 2.5, y = x === HOUSE ? top(i) - 1.5 : 83.2;
      return { move: [x + (44 - x) * away, y + (66 - y) * away], turn: x === HOUSE ? 0 : (i - 1) * 14, around: [0, 6], in: part(i) };
    };
    const holding = now < 3 && k > 0.34 && k < 0.88, loose = work > 0.45 && [2, 1, 0].filter((i) => !(holding && i === now)).map(scrap);
    const carried: Drawn = work > 0.5 && holding && { move: tip, turn: -hd, scale: ease((work - 0.5) / 0.4), in: { move: [0, -1.5], in: part(now) } };

    const head: Drawn = {
      move: [hf.move![0] + slide * 7, hf.move![1]], turn: neck + hf.deg, around: NECK, in: [
        tuft.map((d, i) => { const f = -back * (1 - crest) + (many > 1 ? (i - 1) * (10 + 20 * clamp(crest)) : 0) + 4; return { turn: f, around: CREST, in: paper(d, [E, B, D][many > 1 ? i : t.crest === 1 ? 1 : 2]!, hd + f, 0.7) }; }),
        beak('lower', down, lf), gape > 4 && !p.heap! && { move: [slide * 9, 0], turn: down * 0.35, around: HINGE, in: flat(s.tongue, mix(B, C, 0.62)) }, held, carried, beak('upper', up, uf),
        paper(s.head, A, hd), paper(s.patch, E, hd, 0.6),
        joy ? { d: lash(eye, 2, -6.4), stroke: INK, width: 2.5 * big }
          : shut ? { d: lash(eye, -1, 5.4), stroke: INK, width: 2.2 * big }
            : { scale: wide * big, around: eye, in: [flat(circle(eye[0], eye[1], 5.4), C), flat(circle(seen[0], seen[1], 3.5), INK), !tiny && flat(circle(seen[0] + 1.1, seen[1] - 1.2, 0.95), C), lid > 0.3 && { clip: circle(eye[0], eye[1], 5.7), in: { turn: p.worry! * -20, around: eye, in: flat(poly([[34, 14], [58, 14], [58, 25.2 + lid], [34, 25.2 + lid]]), mix(E, INK, 0.22)) } }] },
      ],
    };

    // Wings: one paper at rest, four when the fan opens
    const fan = clamp(p.fan!), fanned = (from: number, step: number): Drawn => fan > 0.02 && [B, E, C].map((fill, i) => { const f = from + step * fan * (i + 1); return { turn: f, around: SHOULDER, in: paper(s.feather, fill, lean + f) }; });
    const wf = fall(4, 26, -62, SHOULDER, 0.35), nearTurn = p.wing! + wf.deg, far = max(0, p.far!), bf = fall(2, 15, -76, [42, 63], 0.1), tf = fall(6, 1, -12, [32, 76], 0.3);
    const foot = (x: number, fill: string, f: ReturnType<typeof fall>): Drawn => ({ move: [x + f.move![0], f.move![1]], turn: f.deg, around: [40, 90], in: paper(FOOT, fill, f.deg, 0.5) });
    const pin = (x: number, y: number, dx: number, dy: number): Drawn => { const q = ease(p.heap! * 1.45); return { move: [x + dx * q, y + dy * q * q], in: paper(circle(0, 0, 1.7), E, lean, 0.5) }; };
    const bird: Drawn = {
      move: [p.x! * 50, -p.y! * 50], in: [{ turn: lean, around: FEET, in: [
        p.sun! > 0.02 && { move: [35, 62 + (31 - 62) * ease(p.sun!)], turn: p.spin! * DEG, in: [paper(SUN, D, lean + p.spin! * DEG), !tiny && flat(RAYS, E)] },
        far > 3 && { move: [13, 0], in: [fanned(-far, 25), { turn: -far, around: SHOULDER, in: paper(s.wing, mix(D, INK, 0.25), lean - far) }] },
        { move: tf.move, turn: tf.deg + p.rudder!, around: [34, 76], in: s.tail.map((d, i) => paper(d, [D, B, E][i]!, lean + tf.deg + p.rudder!)) },
        ] },
        foot(0, mix(B, INK, 0.2), fall(-14, 0, -8, FEET, 0.3)), foot(9, B, fall(30, 0, 12, FEET, 0.4)),
        { turn: lean, around: FEET, in: [
        { move: bf.move, turn: bf.deg, around: bf.around, in: [paper(s.body, A, lean + bf.deg), paper(s.bib, C, lean + bf.deg, 0.4), !tiny && { clip: s.bib, in: flat(s.print, mix(D, C, 0.25)) }] },
        { move: wf.move, in: [fanned(nearTurn, -28), { turn: nearTurn, around: SHOULDER, in: [paper(s.wing, D, lean + nearTurn), !tiny && flat(s.slots, mix(D, C, 0.72))] }] },
        head,
        !tiny && pin(SHOULDER[0] + 2, SHOULDER[1], 50, 41),
        ] },
      ],
    };
    return [loose, bird];
  },
});
