// Croa: a squat frog in true pixel art. Everything lands on one grid of whole squares: nothing is turned, scaled or half way.
// It is drawn into a small board of letters (one letter, one colour), outlined there, and handed to `sprite()` in one piece.
import { defineDrawing, fade, mix, sprite, type DrawInput, type Drawn } from '../public';

const { sin, cos, abs, max, min, floor, round, sqrt, PI } = Math;
const clamp = (v: number, a: number, b: number) => max(a, min(b, v));
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from), 0, 1);

// ---- the board. The box is 24 squares wide; three more fit on each side for leaps, tongue and flies.
const EDGE = 3, SIDE = 24 + EDGE * 2, FLOOR = 21, MID = 11.5;
type Board = string[];
const at = (x: number, y: number) => (x < -EDGE || y < -EDGE || x >= SIDE - EDGE || y >= SIDE - EDGE ? -1 : (y + EDGE) * SIDE + x + EDGE);
const get = (b: Board, x: number, y: number) => { const i = at(x, y); return i < 0 ? '.' : b[i]!; };
const put = (b: Board, x: number, y: number, k: string) => { const i = at(x, y); if (i >= 0) b[i] = k; };
const row = (b: Board, x0: number, x1: number, y: number, k: string) => { for (let x = x0; x <= x1; x++) put(b, x, y, k); };
/** Text to squares. `side` -1 mirrors it, and then `x` is its right end. */
const stamp = (b: Board, rows: readonly string[], x: number, y: number, side = 1) => rows.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] !== '.') put(b, x + i * side, y + j, line[i]!); });

// Drawn for the left; the right is its mirror
const THIGH = [['.haa.', 'haaab', 'aaabb'], ['.haa.', 'haaaa', 'aaaab', 'aaabb'], ['.haa.', 'haaab', 'haaab', 'aaaab', 'aaabb']];
const FOOT = 'hbhbhh', HAND = 'hbhbh';
/** What it wears on one eye. */
const HATS: Record<number, string[]> = {
  4: ['.uuuu.', '.uuuu.', '.rrrr.', 'uuuuuu'],
  5: ['y.yy.y', 'yyyyyy', 'yYYYYY'],
};
const BLOOM = [['..p..', '.ppp.'], ['.p.p.', 'pPpPp', '.ppp.'], ['..p.p..', 'p.pPp.p', 'pPpyPpp', '.pPyPp.', '..ppp..']];

/** One catch of the tongue takes this long. */
const BEAT = 1;

function frog({ p, t, gaze, time }: DrawInput): Board {
  const b: Board = new Array(SIDE * SIDE).fill('.');
  const w = round(t.wide!), top = t.top!, skin = t.skin!, legs = round(t.legs!);
  const flat = p.flat! > 0.5, dx = round(p.x! * 12), pad = p.pad! > 0.4 ? 1 : 0;
  const puff = round(clamp(p.throat!, 0, 1) * 6), long = round(p.long!), low = round(clamp(p.squash!, -1, 1.5) * 2);
  const base0 = FLOOR - pad, lift = min(floor(puff * 0.7), max(1, 8 - round(t.tall! + t.eyes!) - ([0, 2, 0, 3, 3, 2, 0, 0][t.top!] ?? 0))), nod = round(p.nod! * 3);
  // Height of the body, from the chin to the feet
  const body = flat ? (low < 0 ? 2 : 1) : long ? 3 + long : max(2, 5 + round(t.tall!) - low + lift);
  const crown = [0, 2, 0, 3, 3, 2, 0, 0][top]!, tallest = body + 11 + round(t.eyes!) + crown;
  const rise = clamp(round(p.y! * 12), 0, max(0, base0 + 3 - tallest)), base = base0 - rise;
  const chin = base - body + clamp(nod, -1, 2), lean = clamp(p.tilt! * 13, -3, 3), slope = (x: number) => round((lean * (x - MID)) / 10);
  const L = 12 - w + dx, R = 11 + w + dx, yaw = clamp(round(p.turn! * 4), -2, 2);

  // Legs and trunk
  const hip = w - 3;
  if (!flat) {
    for (let y = chin - 2; y <= base - max(1, long); y++) { const h = y >= base - long - 1 ? hip - 1 : hip; row(b, 12 - h + dx, 11 + h + dx, y, 'c'); put(b, 12 - h + dx, y, 'a'); put(b, 11 + h + dx, y, 'b'); }
    row(b, 13 - hip + dx, 10 + hip + dx, base - max(1, long), 's');
  }
  for (const side of [-1, 1]) {
    const out = side < 0 ? L : R, mirror = -side;
    if (flat) { stamp(b, ['.....haa', '...haaab', '.haaabb.', 'hbhbh...'], out + side * 5, base - 3, mirror); continue; }
    if (long > 0) { // hanging in the air
      const x = out - side * 1, y = base - long;
      stamp(b, ['haaa', 'aaab'], x + side, y - 1, mirror);
      for (let i = 1; i < long; i++) stamp(b, ['aab'], x + (i > 1 ? side : 0), y + i, mirror);
      stamp(b, ['hbhbh'], x + side * 3, base, mirror); continue;
    }
    const thigh = THIGH[clamp(legs - (low > 1 ? 1 : 0), 0, 2)]!;
    stamp(b, thigh, out + side, base - thigh.length, mirror); put(b, out - side * 4, base - 1, 'o'); put(b, out - side * 4, base - 2, 'b');
    stamp(b, [FOOT], out + side * 2, base, mirror);
  }
  // Arms: standing, or up in the air
  for (const side of [-1, 1]) {
    const out = side < 0 ? L : R, up = max(p.arms!, side > 0 ? p.hand! : 0), mirror = -side;
    if (flat) { stamp(b, [HAND], out - side * 2, base, mirror); continue; }
    if (up > 0.7) { const far = side > 0 ? round(p.sway!) : 0; stamp(b, ['.aa', '..aa', '..aa', '..ab'], out + side * 3, chin - 5, mirror); stamp(b, ['hh.hh', 'hhhhh', '.hhh.'], side > 0 ? min(25, out + 4 + far * 2) : out - 4, chin - 8 + far, mirror); }
    else if (up > 0.3) stamp(b, ['hh.h', 'hhhh', '.hhh', '..aa', '.aa.', '.aab'], out + side * 3, chin - 6, mirror);
    else if (!long) { const x = MID + dx + side * (hip - 2.5); for (let y = chin + 1; y < base; y++) { put(b, x, y, 'a'); put(b, x + side, y, 'a'); put(b, x - side, y, 's'); } stamp(b, [HAND.slice(0, 4)], x + side * 2, base, mirror); }
    else stamp(b, ['.a', 'aa', 'h.h'], 11.5 + dx + side * (hip + 0.5), chin, mirror);
  }

  // Head: skull, mouth, jaw. Leaning moves whole columns
  const mouth = chin - 2, roof = chin - 6;
  for (let x = L; x <= R; x++) {
    const d = slope(x), e = min(x - L, R - x), from = e === 0 ? 2 : e === 1 ? 1 : 0, to = e === 0 ? 3 : e === 1 ? 0 : -1;
    for (let y = roof + from; y < mouth; y++) put(b, x, y + d, y === roof + from && e > 1 && x < MID + dx + 3 ? 'h' : (y === mouth - 1 && e < 2) || x === R ? 'b' : 'a');
    for (let y = mouth; y <= chin - to - 1; y++) put(b, x, y + d, 'c');
    if (e > 2) put(b, x, chin + d, 's');
  }
  // Skin
  const mark = (x: number, y: number, k: string) => { const X = x + dx, Y = y + slope(X); if (get(b, X, Y) === 'a' || get(b, X, Y) === 'h') put(b, X, Y, k); };
  if (skin === 1) for (const [x, y] of [[9, 1], [10, 1], [9, 2], [14, 2], [15, 2], [12, 0], [13, 0]] as const) mark(x, roof + y, 'b');
  if (skin === 2) for (let y = 0; y < 3; y++) { mark(11, roof + y, 'c'); mark(12, roof + y, 'c'); }
  if (skin === 3) for (let x = L + 1; x < R; x++) for (let y = 0; y < 3; y++) mark(x - dx, roof + y, y ? 'b' : 'a');
  if ((skin === 1 || skin === 3) && !flat && !long) for (const side of [-1, 1]) { const x = side < 0 ? L : R; for (const [i, j] of skin === 1 ? [[0, 3], [-1, 3]] as const : [[1, 2], [0, 2], [-1, 2], [-2, 2]] as const) if (get(b, x + side * i, base - j) !== '.') put(b, x + side * i, base - j, 'b'); }
  // Mouth
  const smile = p.worry! > 0.5 || flat ? 1 : -1;
  for (let x = L + 1; x <= R - 1; x++) put(b, x, mouth + slope(x), 'o');
  for (const x of [L + 1, R - 1]) put(b, x, mouth + smile + slope(x), 'o');
  if (p.mouth! > 0.3 && !puff) { const o = p.mouth! > 0.6 ? 3 : 2; row(b, 12 - o + dx + yaw, 11 + o + dx + yaw, mouth, 'k'); row(b, 12 - o + dx + yaw, 11 + o + dx + yaw, mouth + 1, 'k'); row(b, 13 - o + dx + yaw, 10 + o + dx + yaw, mouth + 2, 'r'); }

  // Throat
  if (puff) {
    const h = puff + 2, half = min(w + 1, 4 + puff), y0 = mouth + 1;
    for (let j = 0; j < h; j++) {
      const v = 0.2 + (0.8 * (j + 0.5)) / h, s = max(2, round(half * sqrt(1 - (2 * v - 1) ** 2))), dark = max(1, floor((j / h) * 4));
      for (let x = 12 - s; x <= 11 + s; x++) put(b, x + dx, y0 + j, j === h - 1 || x > 11 + s - dark ? 'q' : x < 14 - s && j > 0 && j < h * 0.6 && puff > 1 ? 'R' : 'r');
    }
    if (puff > 2) { const x = 12 - round(half * 0.6) + dx; row(b, x, x + (puff > 4 ? 1 : 0), y0 + 1, 'w'); if (puff > 3) put(b, x - 1, y0 + 2, 'w'); }
  }

  if (flat) { stamp(b, ['rrr', 'rqr', 'rrr'], 13 + dx, mouth + 1); }

  // Eyes
  const stalk = round(t.eyes!), wide = p.wide! > 0.5 ? 1 : 0, sunk = flat ? 1 : p.rest! > 0.5 || p.worry! > 0.5 ? 1 : 0;
  for (const side of [-1, 1]) {
    const x0 = (side < 0 ? L + 1 : R - 6) + (yaw ? Math.sign(yaw) : 0) * (abs(yaw) > 1 ? 1 : 0), d = slope(x0 + 2.5), y0 = roof - 3 - stalk - wide + sunk + d + (flat && side > 0 ? 1 : 0), end = roof + 2 + d;
    for (let y = y0; y <= end; y++) for (let i = 0; i < 6; i++) { if ((y === y0) && (i === 0 || i === 5)) continue; const k = y === y0 ? (i < 4 ? 'h' : 'a') : i === 0 && y < y0 + 3 ? 'h' : i === 5 && y > y0 && y < y0 + 4 ? 'b' : 'a'; put(b, x0 + i, y, skin === 3 ? (k === 'h' ? 'a' : 'b') : k); }
    const happy = max(p.joy!, side > 0 ? p.wink! : 0) > 0.5, h = 4 + wide, y1 = y0 + 1;
    if (happy) { row(b, x0 + 2, x0 + 3, y1 + 1, 'k'); put(b, x0 + 1, y1 + 2, 'k'); put(b, x0 + 4, y1 + 2, 'k'); }
    else if (p.rest! > 0.5 || p.open! < 0.25) { row(b, x0 + 1, x0 + 4, y1 + 2, 'k'); if (p.rest! > 0.5) { put(b, x0 + 1, y1 + 2, 'a'); put(b, x0 + 4, y1 + 2, 'a'); put(b, x0 + 1, y1 + 1, 'k'); put(b, x0 + 4, y1 + 1, 'k'); row(b, x0 + 2, x0 + 3, y1 + 2, 'k'); } }
    else {
      const lid = round((1 - p.open!) * 3);
      for (let j = lid; j < h; j++) for (let i = 0; i < 4; i++) if (!((j === 0 || j === h - 1) && (i === 0 || i === 3) && (j === 0 || wide))) put(b, x0 + 1 + i, y1 + j, 'y');
      if (lid) row(b, x0 + 1, x0 + 4, y1 + lid - 1, 'b');
      const gx = clamp(round(gaze.x * 1.4), -1, 1), gy = clamp(round(-gaze.y * 1.4), p.worry! > 0.5 ? 0 : -1, 1), px = x0 + 2 + gx, py = y1 + 1 + min(wide, 1) + gy;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) if (py + j >= y1 + lid) put(b, px + i, py + j, 'k');
      if (py >= y1 + lid && !flat) put(b, px, py, 'w');
      if (p.worry! > 0.5) [2, 1].forEach((n, i) => { const x = side < 0 ? x0 + 1 + i : x0 + 4 - i; for (let j = 0; j < n; j++) put(b, x, y1 + j, j === n - 1 ? 'o' : 'a'); });
    }
    if (top === 1) stamp(b, ['c..', 'cc.', '.cs'], x0 + (side < 0 ? 0 : 5), y0 - 2, -side);
    if (side < 0 && (top === 4 || top === 5)) stamp(b, HATS[top]!, x0, y0 - HATS[top]!.length + 1);
  }
  const nx = round(MID - 0.5) + dx + yaw;
  put(b, nx - 1, roof + 2 + slope(nx), 'o'); put(b, nx + 2, roof + 2 + slope(nx), 'o');
  // Something of its own
  if (top === 2) for (const side of [-1, 1]) { const x = side < 0 ? L : R; stamp(b, ['j....', '.jj..', '..jjj', 'jjjjq', '..jjq', '.jqq.'], x + side * 3, roof - 1 + slope(x), -side); }
  if (top === 3) { const x = 12 + dx, d = slope(x), y = roof - 5 - stalk - wide + d; for (let j = y; j < roof + d; j++) put(b, x, j, 'g'); stamp(b, ['GG...GG', 'GGG.GGg', '.GG.Gg.'], x - 3, y - 2); }
  if (top === 6) { const y = slope(R); for (let j = roof - 6; j < mouth; j++) put(b, R + 2, j + y, j < roof - 4 ? 'y' : 'r'); row(b, R - 1, R + 2, mouth + y, 'r'); }
  if (top === 7) { const y = chin + 1; row(b, L + 1, R - 1, y, 'r'); row(b, L + 2, R - 2, y + 1, 'q'); const f = sin(time * 3) > 0 ? 0 : 1; stamp(b, ['rrr', 'rqr', 'r.r'], R - 1, y - f); }
  outline(b);
  const quarter = ((round(p.spin!) % 4) + 4) % 4;
  return quarter ? turned(b, quarter, base - 7) : b;
}

/** A dark line around everything, from the squares themselves. */
function outline(b: Board) {
  const solid = b.map((k) => k !== '.');
  for (let i = 0; i < b.length; i++) if (!solid[i]) { const x = i % SIDE; if ((x > 0 && solid[i - 1]) || (x < SIDE - 1 && solid[i + 1]) || solid[i - SIDE] || solid[i + SIDE]) b[i] = 'o'; }
}
/** Quarters of a turn: squares stay squares. */
function turned(b: Board, quarter: number, y0: number): Board {
  const out: Board = new Array(b.length).fill('.'), cy = y0 + 0.5;
  for (let y = -EDGE; y < SIDE - EDGE; y++) for (let x = -EDGE; x < SIDE - EDGE; x++) { const k = get(b, x, y); if (k === '.') continue; let X = x - MID, Y = y - cy; for (let i = 0; i < quarter; i++) [X, Y] = [-Y, X]; put(out, X + MID, Y + cy, k); }
  return out;
}

/** Things around the frog: leaf, flower, fly, tongue and its catch, dust. */
function around(b: Board, { p, t, time }: DrawInput) {
  const under = (x: number, y: number, k: string) => { if (get(b, x, y) === '.') put(b, x, y, k); };
  if (p.pad! > 0.1) {
    const k = p.pad!, line = (h: number, y: number, c: string) => { const s = round(h * k); for (let x = 12 - s; x <= 11 + s; x++) under(x, y, x === 12 - s || x === 11 + s ? 'O' : c); };
    line(12, FLOOR - 1, 'G'); line(14, FLOOR, 'G'); line(14, FLOOR + 1, 'g'); line(12, FLOOR + 2, 'O');
  }
  if (p.bloom! > 0.1) { const f = BLOOM[min(2, floor(p.bloom! * 3))]!; const x = 25 - f[0]!.length, y = FLOOR - f.length + 1; f.forEach((line, j) => [...line].forEach((k, i) => { if (k !== '.') put(b, x + i, y + j, k); })); }
  if (p.fly! > 0.9) { const x = round(p.flyX!), y = round(p.flyY!); put(b, x, y, 'f'); put(b, x + 1, y, 'f'); if (sin(time * 40) > 0) { put(b, x - 1, y - 1, 'F'); put(b, x + 2, y - 1, 'F'); } else { put(b, x - 1, y, 'F'); put(b, x + 2, y, 'F'); } }
  const dust = p.dust!;
  if (dust > 0.05 && dust < 0.95) for (const side of [-1, 1]) { const x = round(MID + side * (10.5 + dust * 4)), y = FLOOR - round(sin(dust * PI) * 2); under(x, y, 'd'); under(x + side, y + 1, 'd'); if (dust < 0.6) under(x - side, y - 1, 'd'); }
  if (p.work! > 0.98) {
    const n = floor(p.beat!), k = p.beat! - n, w = round(t.wide!);
    const bit = (m: number, j: number): [number, number, number] => { const side = m % 2 ? -1 : 1, y = 4 + ((m * 5) % 3) * 3; return [side, MID + side * 13.5, y - (1 - part(j, 0, 0.45)) * 9]; };
    const block = (x: number, y: number, m: number) => { const c = 'yRz'[((m % 3) + 3) % 3]!; for (let i = 0; i < 4; i++) put(b, floor(x) + (i & 1), floor(y) + (i >> 1), c); };
    if (k > 0.55) { const [, x, y] = bit(n + 1, k - 0.55); block(x, y, n + 1); }
    const [side, x, y] = bit(n, k + 0.45), dx = round(p.x! * 12), mx = MID + side * (w - 3.5) + dx, my = FLOOR - 7 - round(t.tall!) + round(p.squash! * 2);
    const out = k < 0.18 ? 0 : k < 0.36 ? part(k, 0.16, 0.34) : 1 - part(k, 0.42, 0.62);
    if (k < 0.66) { row(b, min(mx, mx - side * 2), max(mx, mx - side * 2), my, 'k'); row(b, min(mx, mx - side), max(mx, mx - side), my + 1, 'k'); }
    const ex = mx + (x - mx) * out, ey = my + (y - my) * out;
    if (out > 0) for (let X = mx, i = 0; side * (ex - X) >= 0; X += side, i++) { const Y = round(my + ((y - my) * i) / max(1, abs(x - mx))); put(b, X, Y, 'r'); put(b, X, Y + 1, 'q'); }
    if (out > 0 || k < 0.4) { if (k < 0.38) block(x, y, n); else block(ex, ey, n); }
  }
}

// ---- up to 24 px: the same frog with bigger squares, 16 to a side
const MINI = {
  head: ['..ooo....ooo..', '.ohaao..ohaao.', '.oaaaaooaaaao.', '.oaaaaaaaaaao.', '.oaaaaaaaaaao.', '.oooooooooooo.', '..occcccccco..'],
  sit: ['.oaaccccccaao.', 'oaaabccccbaaao', 'oooooooooooooo'],
  air: ['..oaccccccao..', '..oaaooooaao..', '.oaao....oaao.', '.oooo....oooo.'],
  flat: ['.oaaccrrccaao.', 'aaaaoorroaaaaa', 'ooooooooooooooo'],
  puff: ['.orrrrrrrrrro.', 'orwrrrrrrrrrqo', 'orrrrrrrrrrrqo', '.oqqqqqqqqqqo.'],
  worn: [[], ['c............c', 'cc..........cc'], ['j.............', 'jj...........j', '.j..........jj', 'jj..........j.'], ['...GG...GG....', '...GGG.GGG....', '......g.......', '......g.......', '......g.......'], ['.uuuu.........', '.rrrr.........', 'uuuuuu........'], ['.Y.Y.Y........', '.YYYYY........'], ['.............y', '.............r', '.............r', '.............r', '.............r', '...........rrr'], []] as string[][],
  wornAt: [0, -1, 2, -2, -2, -1, 0, 0],
};
function mini({ p, t, gaze }: DrawInput, colors: Record<string, string>): Drawn {
  const flat = p.flat! > 0.5, air = p.long! > 0.5, puff = p.throat! > 0.35 && !flat, pad = p.pad! > 0.5, work = p.work! > 0.98, x = work ? 0 : 1, top = t.top!;
  const under = flat ? MINI.flat : air ? MINI.air : MINI.sit, foot = 15 - (pad ? 1 : 0) - (air ? 1 : 0), head = flat ? MINI.head.filter((_, i) => i !== 4) : MINI.head, y = foot - under.length - head.length - (puff ? 2 : 0), draw = (rows: readonly string[], X: number, Y: number) => sprite(rows, colors, X, Y, { size: 16 });
  const gx = gaze.x > 0.35 ? 1 : gaze.x < -0.35 ? -1 : 0, up = gaze.y > 0.4 ? 0 : 1, shut = p.joy! > 0.5 ? ['kkk', 'k.k'] : p.rest! > 0.5 || flat || p.open! < 0.3 ? ['...', 'kkk'] : null;
  const eye = (X: number) => shut ? draw(shut, X, y + 2) : [draw(['yyy', 'yyy'], X, y + 2), draw(['wk', 'kk'], X + (gx > 0 || (!gx && X < 8) ? 1 : 0), y + 1 + up)];
  return [
    pad && draw(['OGGGGGGGGGGGGGGO', '.OOOOOOOOOOOOOO.'], 0, 14),
    draw(under, x, foot - under.length), draw(head, x, y), t.skin === 2 && draw(['cc', 'cc'], x + 6, y + 3), top === 7 && draw(['rrrrrrrrrr'], x + 2, y + 6),
    puff && draw(MINI.puff, x, y + 6), eye(x + 2), eye(x + 9), draw(MINI.worn[top] ?? [], x, y + (MINI.wornAt[top] ?? 0)),
    p.arms! > 0.5 && draw(['h............h', 'aa..........aa', '.a..........a.'], x, y + 2), p.hand! > 0.3 && draw(['h.h', 'hhh', '.a.'], x + 12, y + 2),
    p.bloom! > 0.6 && draw(['p.p.p', '.pPp.', '.pyp.'], 11, 12), p.fly! > 0.9 && draw(['F.F', '.f.'], round(p.flyX! * 0.66), 0),
    work && draw(['......zz', '.....rzz', '....rr..', '..rrr...', 'rrr.....'], x + 9, y + 1),
  ];
}

function draw(input: DrawInput): Drawn {
  const { c, p } = input, k = p.dim!, red = c.accent, eye = c.glow, f = (hex: string) => fade(hex, k);
  const colors: Record<string, string> = {
    a: c.a, b: c.b, c: c.c, k: c.ink, o: mix(c.b, c.ink, 0.62), h: mix(c.a, c.c, 0.45), s: mix(c.c, c.b, 0.28), w: '#ffffff', y: eye, Y: mix(eye, red, 0.4),
    r: red, j: mix(red, c.c, 0.25), R: mix(red, '#ffffff', 0.35), q: mix(red, c.ink, 0.35), u: mix(c.ink, c.b, 0.5), g: f('#3fa66b'), G: f('#7bd08a'), O: f('#1f5f4c'), p: f('#ffb3d1'), P: f('#f26fa4'), f: '#6b7088', F: '#a9b2cc', d: '#a3a9ba', z: f('#4f9df0'),
  };
  if (input.tiny) return mini(input, colors);
  const b = frog(input); around(b, input);
  const rows: string[] = []; for (let y = 0; y < SIDE; y++) rows.push(b.slice(y * SIDE, y * SIDE + SIDE).join(''));
  return sprite(rows, colors, -EDGE, -EDGE);
}

export default defineDrawing({
  id: 'croa',
  name: 'Croa',
  material: 'pixels',

  // accent: throat and tongue. glow: eyes
  palettes: [
    { name: 'moss', a: '#72b340', b: '#3b7a38', c: '#f4efb6', ink: '#16241c', accent: '#e2553b', glow: '#ffcb3d', surface: { light: '#f3f8e8', dark: '#111a10' } },
    { name: 'lagoon', a: '#2fb0a4', b: '#1c6f80', c: '#d9f6e0', ink: '#0c2230', accent: '#d9486b', glow: '#ffd866', surface: { light: '#eaf8f5', dark: '#0b191c' } },
    { name: 'plum', a: '#9468d0', b: '#5a409f', c: '#f2dffd', ink: '#1d1236', accent: '#dc4a86', glow: '#ffe066', surface: { light: '#f6f1fc', dark: '#150f20' } },
    { name: 'dart', a: '#3b7cf0', b: '#2447ab', c: '#d3e8ff', ink: '#0b1538', accent: '#e87817', glow: '#ffd84a', surface: { light: '#edf3ff', dark: '#0b1122' } },
    { name: 'tomato', a: '#ee6043', b: '#a8323e', c: '#ffe5bd', ink: '#30101a', accent: '#8a4bd1', glow: '#ffe27a', surface: { light: '#fff1ec', dark: '#1e0d0c' } },
    { name: 'honey', a: '#f3b92f', b: '#bd741d', c: '#fff5cc', ink: '#33190a', accent: '#d0432c', glow: '#aef0ff', surface: { light: '#fff8e4', dark: '#1b1407' } },
    { name: 'night', a: '#5b668c', b: '#363e63', c: '#d0d8ee', ink: '#0f1326', accent: '#ea5f35', glow: '#ffbd3a', surface: { light: '#eff1f7', dark: '#0e111b' } },
    { name: 'guava', a: '#f48fb2', b: '#bd5080', c: '#ffedf0', ink: '#3a1029', accent: '#7f58d6', glow: '#fff2a6', surface: { light: '#fff1f5', dark: '#1f0e17' } },
    { name: 'frost', a: '#b7d2dc', b: '#6d8fa5', c: '#ffffff', ink: '#172735', accent: '#3d7fdc', glow: '#ffd463', surface: { light: '#eff6f9', dark: '#0f171c' } },
    { name: 'clay', a: '#c57f4d', b: '#7e4736', c: '#f9e2bd', ink: '#2b140f', accent: '#1f8f7a', glow: '#dcf276', surface: { light: '#fbf3ea', dark: '#1a110c' } },
  ],
  traits: {
    wide: { range: [7.6, 10.2] }, // half of the head, in squares
    tall: { choices: [0, 0, 1, 2], labels: { 0: 'squat', 1: 'sitting up', 2: 'tall' } },
    eyes: { choices: [0, 1, 2], labels: { 0: 'low eyes', 1: 'high eyes', 2: 'eyes on stalks' } },
    legs: { choices: [0, 1, 2], labels: { 0: 'small legs', 1: 'strong legs', 2: 'high knees' } },
    top: { choices: [0, 1, 2, 3, 4, 5, 6, 7], labels: { 0: 'nothing', 1: 'horns', 2: 'crest', 3: 'sprout', 4: 'little hat', 5: 'crown', 6: 'snorkel', 7: 'scarf' } },
    skin: { choices: [0, 1, 2, 3], labels: { 0: 'plain', 1: 'spots', 2: 'stripe', 3: 'mask' } },
  },
  presets: {
    original: { palette: 'moss', traits: { wide: 9, tall: 0, eyes: 0, legs: 1, top: 0, skin: 1 } },
    prince: { palette: 'dart', traits: { wide: 9, tall: 1, eyes: 0, legs: 1, top: 5, skin: 0 } },
    diver: { palette: 'lagoon', traits: { wide: 9, tall: 0, eyes: 1, legs: 0, top: 6, skin: 2 } },
    gent: { palette: 'night', traits: { wide: 8, tall: 2, eyes: 0, legs: 0, top: 4, skin: 0 } },
    horned: { palette: 'clay', traits: { wide: 10, tall: 0, eyes: 0, legs: 1, top: 1, skin: 3 } },
    punk: { palette: 'guava', traits: { wide: 8, tall: 1, eyes: 1, legs: 2, top: 2, skin: 1 } },
    seedling: { palette: 'honey', traits: { wide: 8, tall: 0, eyes: 2, legs: 1, top: 3, skin: 2 } },
  },

  steps: 12,
  pixels: 24,
  poster: { working: 2.4, waiting: 0.48, speaking: 0.7, done: 2.4 },
  feet: false,
  params: { throat: 0, long: 0, flat: 0, arms: 0, hand: 0, sway: 0, spin: 0, pad: 0, bloom: 0, fly: 0, flyX: 12, flyY: 0, dust: 0, work: 0, beat: 0 },
  transition: { seconds: 0.25, ease: (k) => k },
  activities: {
    idle: (_t, { time }) => { const k = time % 4.2; return { squash: 0, throat: k < 1.6 ? max(0, sin((k / 1.6) * PI * 4 - 0.6)) * 0.3 : 0, tilt: 0, nod: k > 2.8 && k < 3.5 ? 0.35 : 0 }; },
    listening: (_t, { time }) => ({ squash: 0, tilt: 0.17 + (time % 2.6 < 0.4 ? 0.06 : 0), wide: 1, hand: 0.5, lookX: 0.2 }),
    thinking: (_t, { time }) => { const a = time * 0.8, x = cos(a) * 10, y = sin(a * 2) * 2; return { squash: 0, tilt: -x / 90, nod: -0.4, fly: 1, flyX: 11 + x, flyY: 1.5 + y, lookX: x / 8, lookY: 1, turn: x / 26 }; },
    speaking: (_t, { voice }) => ({ mouth: 0, squash: 0, tilt: 0, throat: 0.15 + voice * 0.95 }),
    working: (t) => { const m = floor(t / BEAT), k = t / BEAT - m, side = m % 2 ? -1 : 1, move = part(k, 0, 0.14), x = side * (move * 2 - 1); return { work: 1, beat: t / BEAT, x: (-x * 3) / 12, y: move > 0 && move < 1 ? 0.1 : 0, lookX: side, lookY: 0.7, open: 1, squash: k > 0.1 && k < 0.2 ? 1 : k > 0.66 && k < 0.8 ? 0.9 : 0.3, throat: k > 0.62 && k < 0.84 ? 0.2 : 0, turn: side * 0.3 }; },
    waiting: (t) => { const k = (t % 1.25) / 1.25, up = part(k, 0.2, 0.62), air = k > 0.2 && k < 0.62; return { y: air ? sin(up * PI) * 0.62 : 0, long: air ? (up < 0.7 ? 4 : 2) : 0, arms: air && up > 0.15 && up < 0.85 ? 1 : 0, squash: k < 0.2 ? 0.9 : k < 0.62 ? 0 : k < 0.75 ? 1.4 : 0, dust: k > 0.62 ? part(k, 0.62, 0.95) : 0, wide: 1, lookY: 0 }; },
    done: (t) => {
      const up = part(t, 0.2, 0.95), air = up > 0 && up < 1, rest = t > 1.2;
      return { joy: t > 0.95 ? 1 : 0, y: air ? sin(up * PI) * 0.66 : 0, spin: air ? floor(up * 4.99) % 4 : 0, squash: t < 0.2 ? 1 : air ? 0.6 : t < 1.15 ? 1.4 : 0, pad: t < 0.85 ? 0 : part(t, 0.8, 1), bloom: part(t, 1.2, 1.9), dust: part(t, 0.95, 1.4), throat: rest ? max(0, sin(t * 1.6)) * 0.35 : 0 };
    },
    failed: (t) => ({ dim: 1, squash: t % 4.5 > 3.2 ? -0.7 : 0, tilt: 0, flat: 1, worry: 0, open: 0.45, lookY: -0.8 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, mouth: 0.5, tilt: 0, squash: sin(time * 6) > 0 ? -0.5 : 0 }),
    curious: () => ({ tilt: -0.12, wide: 0.6, lookX: 0.8, squash: -0.5 }),
    worried: () => ({ worry: 1, squash: 0.6, lookY: 0 }),
    surprised: () => ({ wide: 1, squash: -1, mouth: 0.7 }),
    sleepy: (_t, { time }) => ({ rest: 1, nod: 0.5, squash: 0.5 + (sin(time * 1.2) > 0 ? 0.5 : 0) }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => ({ nod: (k * 2) % 1 > 0.2 && (k * 2) % 1 < 0.7 ? 0.75 : 0 }) },
    wave: { seconds: 1.4, pose: (k) => ({ hand: k > 0.05 && k < 0.95 ? (k < 0.12 || k > 0.88 ? 0.5 : 1) : 0, sway: k > 0.12 && k < 0.88 && sin(k * PI * 7) > 0 ? 1 : 0, tilt: k > 0.1 && k < 0.9 ? -0.08 : 0 }) },
    celebrate: { seconds: 1.5, pose: (k) => { const j = (k * 2) % 1, air = j > 0.15 && j < 0.75, up = part(j, 0.15, 0.75); return { y: air ? sin(up * PI) * 0.5 : 0, long: air ? 3 : 0, arms: air ? 1 : 0, joy: k > 0.05 && k < 0.95 ? 1 : 0, squash: k > 0.02 && k < 0.98 && !air ? 1 : 0 }; } },
  },
  draw,
});
