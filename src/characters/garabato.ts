import { curve, defineDrawing, ellipse, face, faceAt, mix, poly, sketch, type Point, type Pose } from '../public';

// Garabato: a cat drawn with one marker line that never leaves the paper. It starts at the tip of the tail, runs along the
// floor, goes up the chest, around the head with its two ears, down the back, and ends rolled up as the thigh.
// The tail is the actor: the same points become a tangle, handwriting, a sound wave or a heart.

const { sin, cos, abs, min, max, floor, PI } = Math;
const TAU = PI * 2, FLOOR = 90, TAIL = 38;
const clamp = (v: number, lo = 0, hi = 1) => max(lo, min(hi, v));
const ease = (v: number) => { const k = clamp(v); return k * k * (3 - 2 * k); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type Numbers = Readonly<Record<string, number>>;

/** The parts of the body everything hangs from, for this individual in this pose. */
function frame(p: Numbers, t: Numbers) {
  const loaf = t.stance === 1 ? 1 : 0, stand = t.stance === 2 ? 1 : 0, un = p.undone!, big = t.head!;
  const hw = 23.5 * big, hh = 17 * big * (1 - 0.12 * un);
  const back = lerp(64 + t.belly! + loaf * 5, 41 + hw * 1.02, un), front = lerp(26 - loaf * 7, 41 - hw * 1.05, un);
  const sit = lerp(43 + loaf * 14 - stand * 5, FLOOR - hh + 2, un) - p.tall! * 9 + p.low! * (10 - 5 * loaf) + p.nod! * 4;
  return { loaf, stand, un, hw, hh, back, front, hx: 41 + p.lean! * 6 + p.turn! * 5, hy: min(sit, FLOOR - hh + 2), lift: stand * (1 - un) * 15 };
}
type Frame = ReturnType<typeof frame>;

/** The body, from the root of the tail to the end of the line. Ear tips are written twice: that makes a corner. */
function body(f: Frame, p: Numbers, t: Numbers): Point[] {
  const { hx, hy, hw, hh, back, front, un, lift } = f, chest = hy + hh * 0.85, side = (k: number) => lerp(chest, FLOOR, k);
  const on = (deg: number, k = 1): Point => [hx + cos((deg * PI) / 180) * hw * k, hy - sin((deg * PI) / 180) * hh * k];
  const ear = (way: number): Point => {
    const long = t.ear! * 11 * (1 + 0.5 * p.ears!), flat = clamp(p.flat!) * (1 - un);
    return [hx + way * lerp(lerp(hw * 0.84, hw * 1.34, flat), hw * 1.5, un) + p.point! * 5, hy - lerp(lerp(hh * 0.86 + long, hh * 0.16, flat), hh * -0.12, un)];
  };
  const L = ear(-1), R = ear(1), down = max(un, clamp(p.flat!)), l = on(112 + 27 * down, lerp(0.96, 1, down)), r = on(68 - 27 * down, lerp(0.96, 1, down)), tuft = (t.fluff! * 3.4 + p.puff! * 3) * (1 - un) * (1 - 0.5 * f.loaf), foot = FLOOR - lift;
  // Undone, the sides are only the short way from the floor to the cheeks
  const fall = (way: number, k: number, x: number, y: number): Point => [lerp(x, hx + way * hw * (0.88 + 0.1 * k), un), lerp(y, FLOOR - 8 * k, un)];
  const end = (x: number, y: number, k: number): Point => [lerp(back + x, lerp(back - 8, front - 13, k), un), lerp(FLOOR + y * (1 - 0.25 * f.loaf) - lift * k * 0.7, FLOOR + 0.3 - 4 * k ** 4, un)];
  return [
    [back - 8, FLOOR + 0.4], [back - 17, FLOOR], [back - 20.5, foot - 3 * (1 - un)], [front + 17, foot - 3 * (1 - un)], [front + 13, FLOOR], [front + 5, FLOOR + 0.4],
    fall(-1, 0, front - 1.5, FLOOR - 3), fall(-1, 0.2, front + 1.6, side(0.7)), fall(-1, 0.4, front + 3 - tuft, side(0.52)), fall(-1, 0.6, front + 4 + tuft * 0.3, side(0.36)), fall(-1, 0.8, front + 4 - tuft, side(0.18)),
    on(224 - 28 * un, 1.01), on(197 - 12 * un, 1.03), on(162 + 8 * down), L, L, l, l, on(101 + 14 * down, 0.95 + 0.04 * down), on(79 - 14 * down, 0.95 + 0.04 * down), r, r, R, R, on(18 - 8 * down), on(-17 + 12 * un, 1.03), on(-44 + 28 * un, 1.01),
    fall(1, 0.7, lerp(hx + hw * 0.7, back, 0.5), side(0.27)), fall(1, 0.4, back - 0.5, side(0.62)), fall(1, 0.1, back - 1, FLOOR - 5),
    end(-8, 0, 0), end(-19, -1.5, 0.25), end(-23.5, -9, 0.5), end(-18, -17, 0.75), end(-9, -17.5, 1),
  ];
}

const heart = (k: number): Point => { const v = k * TAU + PI; return [16 * sin(v) ** 3, -13 * cos(v) + 5 * cos(2 * v) + 2 * cos(3 * v) + cos(4 * v)]; };

/** The tail from its root (0) to the tip (1), as a mix of the drawings it can become. */
function tail(f: Frame, p: Numbers, t: Numbers, time: number): Point[] {
  const x0 = f.back - 2, long = t.tail!, wag = p.wag!, n = TAIL - 1, step = ((80 - 8 * f.loaf) * long) / n, out: Point[] = [];
  // A wave to somebody goes first, then what it is doing. Being alert or asleep only takes what is left
  const hi = clamp(p.hi!), [tangle, write, wave, love, limp] = [p.tangle!, p.write!, p.wave!, p.heart!, p.undone!].map((v) => clamp(v) * (1 - hi)) as [number, number, number, number, number];
  const free = clamp(1 - hi - tangle - write - wave - love - limp), flag = hi + free * clamp(p.flag!), wrap = free * clamp(p.wrap!) * (1 - clamp(p.flag!)), rest = clamp(1 - tangle - write - wave - love - limp - flag - wrap);
  // At rest it is a big S with a rolled tip. Made by walking and turning, so it bends like a rope
  let rx = x0, ry = FLOOR, fx = x0, fy = FLOOR;
  for (let i = 0; i <= n; i++) {
    const s = i / n; let x = rest * rx, y = rest * ry;
    const add = (k: number, X: number, Y: number) => { x += k * X; y += k * Y; };
    const a = 1.95 * ease((s - 0.05) * 2.6) - 1.05 * ease((s - 0.38) * 2.6) - (t.hook! * 4 - (t.hook! < 0 ? 0.3 : 0)) * ease((s - 0.68) * 2.6) - (wag + 0.25) * 0.5 * s; rx += cos(a) * step; ry -= sin(a) * step;
    if (tangle) {
      const u = clamp((s - 0.3) / 0.7), w = -u * TAU * p.wind!, k = ease((s - 0.2) / 0.12), r = 17 - 9 * u;
      add(tangle, lerp(x0 + 35 * sin(min(1, s * 3.2) * PI * 0.5), 82 + cos(w) * r + 3 * sin(w * 0.4), k), lerp(FLOOR - 76 * (s / 0.3) ** 2, 12 + sin(w) * r * 0.92 + 3 * sin(w * 0.3), k));
    }
    if (write) { const u = s * p.pen!, w = u * TAU * 3, k = ease(u * 5); add(write, x0 + 1 + 9 * min(1, u * 8) + u * 36 - sin(w) * 7 * k, FLOOR - (1 - cos(w)) * 11 * k); }
    if (wave) add(wave, x0 + 20 * (1 - Math.exp(-s * 7)) + sin(s * TAU * 2.2 - time * 11) * (4.5 + 8 * p.loud!) * ease(s * 1.7) * (1.15 - s * 0.5), FLOOR - 74 * s ** 1.25);
    if (love) { const q = min(1, s / 0.24), [X, Y] = heart(clamp((s - 0.24) / 0.76)), size = 1.12 + 0.05 * sin(time * 3); add(love, q < 1 ? lerp(x0, 90, sin(q * PI / 2)) : 90 + X * size, q < 1 ? lerp(FLOOR, 29 + 17 * size, q ** 1.9) : 29 + Y * size); }
    if (limp) { const w = s * TAU * 1.7, k = ease((s - 0.1) * 3); add(limp, x0 + s * 42 - sin(w) * 8 * k, FLOOR + 0.5 - (1 - cos(w)) * 6 * k); }
    if (flag) { add(flag, fx, fy); const b = 0.1 + 1.5 * ease(s * 3.2) - (wag * 0.42 + 0.28) * 1.7 * ease((s - 0.25) * 1.3); fx += cos(b) * step * 1.18; fy -= sin(b) * step * 1.18; }
    if (wrap) { const w = s * PI * 1.12; add(wrap, lerp(f.front - 7, x0, 0.5) + cos(w) * (x0 - f.front + 7) * 0.5 + 14 * sin(min(1, s * 2.4) * PI), FLOOR + 12 * sin(w) ** (w < PI ? 0.8 : 1) - 8 * ease((s - 0.9) * 10)); }
    if (p.puff! > 0.02) { const z = [0, 1, 0, -1][i % 4]! * p.puff! * 4 * min(1, s * 4); x += z; y -= z * 0.3; }
    // Near the edge of the sheet the line bends instead of leaving
    const edge = 98 - p.x! * 50 + 14 * love, over = max(0, x - edge); out.push([over ? edge + 11 * (1 - Math.exp(-over / 11)) : x, y]);
  }
  return out;
}

const paper = { light: '#fbf7ef', dark: '#16130f' };
const colour = (name: string, a: string, b: string, c: string, ink: string, accent: string, light = paper.light, dark = paper.dark) => ({ name, a, b, c, ink, accent, glow: a, surface: { light, dark } });

export default defineDrawing({
  id: 'garabato',
  name: 'Garabato',
  material: 'one marker line',
  // a: the patch of colour, b: collar and nose, c: the paper around the line, ink: the marker
  palettes: [
    colour('coral', '#ff9a7b', '#1f7a8c', '#fff6ea', '#1d1b2e', '#c2482a', '#fff4ee', '#1c110d'),
    colour('mustard', '#f7c23c', '#d8432f', '#fff8e3', '#232026', '#8f6700', '#fff9e8', '#1a150a'),
    colour('mint', '#86d9b4', '#e8553f', '#f3fff6', '#123a3a', '#1c7a57', '#eefaf4', '#0c1814'),
    colour('sky', '#8fc8f2', '#f2683c', '#f4faff', '#1b2a63', '#2563a8', '#eff7fd', '#0c141c'),
    colour('rose', '#f7a8c4', '#c22f4e', '#fff3f7', '#5a1233', '#b03464', '#fdf1f5', '#1b0f14'),
    colour('lilac', '#c0aef5', '#ef7d3b', '#f8f5ff', '#2f1c66', '#6a4fc4', '#f5f2fe', '#130f1e'),
    colour('cobalt', '#dfe6f7', '#f0b429', '#ffffff', '#2546d8', '#2546d8', '#f1f4fd', '#0d1120'),
    colour('vermilion', '#ffe0cf', '#2b6cb0', '#fffaf5', '#d8331f', '#c22a18', '#fff5ef', '#1c0f0c'),
    colour('moss', '#c3d06b', '#b8442c', '#fbfde9', '#2b3a1a', '#66751c', '#f8faeb', '#13160a'),
    colour('oat', '#e6cfae', '#3f7d6a', '#fffaf0', '#4a2a18', '#8a5a34', '#fbf5ea', '#19130d'),
  ],
  traits: {
    stance: { choices: [0, 0, 1, 2], labels: { 0: 'sitting', 1: 'loaf', 2: 'on four legs' } },
    ear: { range: [0.75, 1.45] },
    tail: { range: [0.8, 1.14] },
    hook: { choices: [1, 0.55, -0.15], labels: { 1: 'rolled tip', 0.55: 'hook', '-0.15': 'straight tip' } },
    head: { range: [0.9, 1.1] },
    belly: { range: [-3, 5] },
    marker: { range: [3.6, 5.2] },
    fluff: { choices: [0, 0, 1], labels: { 0: 'smooth', 1: 'fluffy chest' } },
    whiskers: { choices: [0, 1] },
    coat: { choices: [0, 1, 2], labels: { 0: 'plain', 1: 'stripes', 2: 'eye patch' } },
    collar: { choices: [0, 0, 1], labels: { 0: 'none', 1: 'collar' } },
  },
  presets: {
    original: { palette: 'coral', traits: { stance: 0, ear: 1.05, tail: 1.08, hook: 1, head: 1, belly: 1, marker: 4.3, fluff: 0, whiskers: 1, coat: 0, collar: 0 } },
    pan: { palette: 'mustard', traits: { stance: 1, ear: 0.85, tail: 0.95, hook: 0.55, head: 1.08, belly: 5, marker: 4.8, fluff: 0, whiskers: 0, coat: 1, collar: 0 } },
    zancos: { palette: 'cobalt', traits: { stance: 2, ear: 1.4, tail: 1.12, hook: -0.15, head: 0.92, belly: -1, marker: 3.7, fluff: 0, whiskers: 0, coat: 0, collar: 1 } },
    greta: { palette: 'lilac', traits: { stance: 0, ear: 0.9, tail: 1.12, hook: 0.55, head: 1.02, belly: 3, marker: 4.2, fluff: 1, whiskers: 1, coat: 2, collar: 0 } },
    tigre: { palette: 'mint', traits: { stance: 2, ear: 1, tail: 1, hook: 1, head: 1.05, belly: 3, marker: 4.6, fluff: 0, whiskers: 1, coat: 1, collar: 1 } },
    rotulador: { palette: 'vermilion', traits: { stance: 0, ear: 1.25, tail: 0.95, hook: 1, head: 0.95, belly: -2, marker: 5.2, fluff: 0, whiskers: 0, coat: 0, collar: 0 } },
  },

  // tangle, write, wave, heart, flag, hi, wrap: what the tail becomes. wind, pen, loud, wag: how that moves.
  params: { tangle: 0, write: 0, wave: 0, heart: 0, flag: 0, hi: 0, wrap: 0, undone: 0, wind: 3, pen: 1, loud: 0, wag: 0, ears: 0, point: 0, flat: 0, tall: 0, low: 0, lean: 0, puff: 0 },
  activities: {
    idle: (_t, { time, energy }) => ({ wag: sin(time * 1.5) * energy, low: sin(time * 1.9) * 0.05, squash: 0 }),
    listening: (_t, { time }) => ({ ears: 1, point: 0.6 + 0.2 * sin(time * 2), tall: 0.3, lean: 0.4, wrap: 1, wag: 0, squash: 0 }),
    thinking: (_t, { time }) => ({ tangle: 1, wind: 2.3 + sin(time * 0.9) * 0.9, low: 0.6, lookX: 0.7, lookY: 0.8, lean: 0.3, tilt: -0.04 + sin(time * 0.9) * 0.03 }),
    speaking: (_t, { time, voice }) => ({ wave: 1, mouth: 0.15 + voice * 0.85, loud: voice, tall: 0.15 + voice * 0.25, lean: sin(time * 2.4) * 0.3, tilt: sin(time * 2.4) * 0.03, squash: 0 }),
    working: (t) => { const k = (t % 2.1) / 2.1; return { write: 1, pen: 0.12 + 0.88 * (k < 0.86 ? k / 0.86 : 1 - ease((k - 0.86) / 0.14)), x: -0.26, low: 0.35, lookX: 0.85, lookY: -0.75, lean: 0.8, squash: 0, open: 0.85 }; },
    waiting: (t): Pose => { const k = (t % 1.5) / 1.5, go = k < 0.72 ? sin((k / 0.72) * PI) : 0; return { flag: 1, tall: 1, wag: sin((k / 0.72) * TAU * 2) * go, ears: 0.35, wide: 0.5, y: 0.07 * go, squash: -0.2 * go }; },
    done: (t) => ({ heart: 1, tall: 0.25, lean: -0.1, squash: t < 0.55 ? -0.4 * sin((t / 0.55) * PI) : Math.exp(-(t - 0.55) * 6) * 0.6 }),
    failed: (_t, { time }) => ({ undone: 1, squash: 0, y: 0, tilt: 0, lookY: -0.2, low: sin(time * 1.1) * 0.04 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ wag: sin(time * 5) * 0.4, tall: 0.15 }),
    curious: () => ({ ears: 0.4, point: 0.9, lean: 0.8, tilt: 0.08 }),
    worried: () => ({ flat: 0.75, low: 0.35 }),
    surprised: () => ({ puff: 1, flag: 1, wag: 0.7, ears: 0.4, tall: 0.55 }),
    sleepy: (_t, { time }) => ({ wrap: 1, low: 1.1 + sin(time) * 0.08, flat: 0.25, squash: 0 }),
  },
  gestures: {
    nod: { seconds: 0.8, pose: (k) => ({ nod: sin(k * PI * 4) * 0.8 * (1 - k), low: abs(sin(k * PI * 2)) * 0.25 * (1 - k) }) },
    wave: { seconds: 1.4, pose: (k) => { const go = sin(k * PI) ** 0.6; return { hi: go, wag: (0.25 + sin(k * TAU * 3) * 0.85) * go, tall: 0.3 * go }; } },
    celebrate: { seconds: 1.5, pose: (k) => ({ y: abs(sin(k * PI * 3)) * 0.25 * (1 - k), joy: sin(k * PI) > 0.2 ? 1 : 0, hi: ease(sin(k * PI) * 1.4), wag: (0.25 + sin(k * TAU * 3) * 0.85) * sin(k * PI), tall: 0.4 * sin(k * PI), ears: 0.3 * sin(k * PI) }) },
  },
  transition: { seconds: 0.55 },
  poster: { waiting: 0.19, working: 1.6 },

  draw({ p, t, c, gaze, time, tiny }) {
    const f = frame(p, t), { hx, hy, hw, hh } = f, wide = tiny ? 6.8 : t.marker!, seed = t.ear!;
    const trunk = body(f, p, t), rope = tail(f, p, t, time);
    const line = sketch([...rope.reverse(), ...trunk], { wobble: tiny ? 0 : 0.4, time, seed });
    const middle = hx - 1 + gaze.x * 1.2, height = hy + 3.5 - gaze.y * 1.6, [x, y] = faceAt({ p, gaze }, middle, height);
    const stroke = (q: readonly Point[], k = 0.75) => ({ d: curve(q), stroke: c.ink, width: wide * k });
    const whiskers = t.whiskers! > 0 && !tiny && [-1, 1].map((w) => [-1.6, 2.6].map((k) => poly([[x + w * 17, y + 5 + k], [x + w * 29, y + 4 + k * 2]], false)).join('')).join('');
    const love = p.heart! * (1 - p.undone!);
    return { move: [-4, 0], in: [
      // The paper around the line: it is what shows a dark marker on a dark page
      whiskers && { d: whiskers, stroke: c.c, width: 5 }, { d: line, stroke: c.c, width: wide + (tiny ? 7 : 4) },
      // The colour, printed a little out of place
      { move: [3, 2.2], in: { d: curve(trunk.slice(0, 31), true), fill: c.a } },
      love > 0.6 && { d: curve(Array.from({ length: 16 }, (_, i) => { const [a, b] = heart(i / 16); return [92 + a * 1.03, 31.5 + b * 1.03] as const; }), true), fill: c.a, alpha: (love - 0.6) * 2.5 },
      t.collar! > 0 && !tiny && f.un < 0.9 && { alpha: 1 - f.un, d: curve([[hx - hw * 0.7, hy + hh * 0.86], [hx, hy + hh * 1.25], [hx + hw * 0.72, hy + hh * 0.86]]), stroke: c.b, width: 4.5 },
      t.coat === 2 && { d: ellipse(x + 10.5, y - 0.5, 7.5, 8.5), fill: mix(c.a, c.ink, 0.35) },
      t.coat === 1 && [-6, 0, 6].map((k) => stroke([[hx + k, hy - hh * 0.9], [hx + k * 0.8, hy - hh * (k ? 0.62 : 0.5)]])),
      t.coat === 1 && !tiny && !f.loaf && f.un < 0.5 && [0.42, 0.6, 0.78].map((k) => stroke([[f.back + 1, lerp(hy + hh, FLOOR, k) - 5], [f.back - 7, lerp(hy + hh, FLOOR, k) - 6]])),
      whiskers && { d: whiskers, stroke: c.ink, width: 1.8 },
      { d: line, stroke: c.ink, width: wide },
      face({ p, gaze }, { x: middle, y: height, gap: tiny ? 10 : 10.5, size: tiny ? 5 : 3.5, color: c.ink, mouth: false }),
      !tiny && { d: ellipse(x, y + 5.5, 2.1, 1.5), fill: c.b },
      p.mouth! > 0.08 && { d: ellipse(x, y + 10, 2.4, 0.6 + 2.8 * p.mouth!), fill: c.ink },
    ] };
  },
});
