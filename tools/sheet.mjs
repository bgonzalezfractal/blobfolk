// Contact sheets of a character, to look at your own work.
//   node tools/sheet.mjs <character> <view> [--out file.png] [--bg "#fff,#111"] [--seed name] [--cell 220]
// Views: states, feelings, gestures, seeds, presets, sizes, motion:<activity>, motion:<gesture>, change:<from>:<to>, gaze, time
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [id, view = 'states', ...rest] = process.argv.slice(2);
const opt = (n, d) => { const i = rest.indexOf(`--${n}`); return i < 0 ? d : rest[i + 1]; };
const out = resolve(opt('out', `${root}/dist/sheets/${id}-${view.replace(/:/g, '-')}.png`));
mkdirSync(dirname(out), { recursive: true });
const js = (await build({
  stdin: { contents: `import {${id} as def} from './src/characters/${id}';import {Actor} from './src/actor';import {engine} from './src/engine';import {createLook} from './src/look';import {lookColors,stillFrom} from './src/still';import * as T from './src/types';window.B={def,Actor,engine,createLook,lookColors,stillFrom,T}`, resolveDir: root, loader: 'ts' },
  bundle: true, write: false, format: 'iife', target: 'es2022',
})).outputFiles[0].text;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1320, height: 600 } });
let bad = false;
page.on('console', (m) => { if (m.type() === 'error') { bad = true; console.log(m.text().slice(0, 1500)); } });
page.on('pageerror', (e) => { bad = true; console.log(String(e.stack).slice(0, 1500)); });
await page.setContent('<body style="margin:0;font:12px system-ui"><div id=r style="display:flex;flex-wrap:wrap"></div>');
await page.addScriptTag({ content: js });
const result = await page.evaluate(({ view, bgs, seed, cell }) => {
  const { def, Actor, engine, createLook, lookColors, stillFrom, T } = window.B, r = document.getElementById('r');
  if (!engine.ready(def, true)) return 'the shader did not compile';
  const base = createLook(def, seed ? { seed } : {});
  const box = (text, bg, size) => { const d = document.createElement('div'); d.style.cssText = `width:${size}px;background:${bg};color:${bg === '#111' || bg.startsWith('#0') || bg.startsWith('#1') ? '#ddd' : '#333'};text-align:center;padding-bottom:4px`; const h = document.createElement('div'); h.style.cssText = `width:${size}px;height:${size}px;display:grid;place-items:center`; d.append(h, text); r.append(d); return h; };
  const draw = (h, look, frame, px) => { const c = document.createElement('canvas'); engine.render([{ def, look, colors: lookColors(look), frame, pixels: Math.round(px * 1.3), target: c.getContext('2d') }]); c.style.cssText = `width:${px}px;height:${px}px`; h.append(c); return c; };
  const shot = (text, bg, look, o = {}, size = cell) => { const a = new Actor(def, look); a.activity = o.activity ?? 'idle'; a.feeling = o.feeling ?? 'neutral'; a.voice = o.voice ?? null; const f = o.t === undefined && !o.gesture ? (o.goal ? a.at(1, o.goal) : a.poster()) : a.at(o.t ?? 1, o.goal, o.gesture); draw(box(text, bg, size), look, f, size); };
  const still = (text, bg, look, o, size, px) => { const h = box(text, bg, size); h.innerHTML = `<div style="width:${px}px;height:${px}px">${stillFrom(def, look, lookColors(look), { ...o, size: px })}</div>`; };
  const [kind, x, y] = view.split(':');
  if (kind === 'states') for (const bg of bgs) { for (const a of T.ACTIVITIES) shot(a, bg, base, { activity: a }); for (const a of T.ACTIVITIES) still(`${a} (still)`, bg, base, { activity: a }, cell, cell * 0.77); }
  if (kind === 'feelings') for (const bg of bgs) { for (const f of T.FEELINGS) shot(f, bg, base, { feeling: f }); for (const f of T.FEELINGS) still(`${f} (still)`, bg, base, { feeling: f }, cell, cell * 0.77); }
  if (kind === 'gestures') for (const g of T.GESTURES) for (let i = 1; i < 7; i++) shot(`${g} ${i}/7`, bgs[0], base, { gesture: { name: g, k: i / 7 } });
  if (kind === 'presets') { shot('default', bgs[0], createLook(def)); for (const p of Object.keys(def.presets ?? {})) shot(p, bgs[0], createLook(def, { preset: p })); for (const p of Object.keys(def.presets ?? {})) { const l = createLook(def, { preset: p }); still(p, bgs[0], l, {}, cell, cell * 0.77); } }
  if (kind === 'seeds') for (let i = 0; i < (Number(x) || 40); i++) { const l = createLook(def, { seed: `agent-${i}` }), bg = bgs[i % bgs.length]; y === 'still' ? still(l.seed, bg, l, {}, cell, cell * 0.77) : shot(`${l.seed} ${l.palette.name}`, bg, l); }
  if (kind === 'sizes') for (const bg of bgs) for (const px of [16, 24, 32, 48, 64, 96]) { still(`still ${px}`, bg, base, {}, 105, px); const a = new Actor(def, base); draw(box(`live ${px}`, bg, 105), base, a.poster(), px * 1.3); }
  if (kind === 'gaze') for (const [gx, gy] of [[-0.9, 0], [0.9, 0], [0, 0.9], [0, -0.9], [0.7, 0.7], [0, 0]]) shot(`look ${gx},${gy}`, bgs[0], base, { goal: { x: gx, y: gy } });
  if (kind === 'motion') for (let i = 0; i < 18; i++) T.GESTURES.includes(x) ? shot(`${i}/17`, bgs[0], base, { gesture: { name: x, k: i / 17 } }) : shot(`${(i * 0.2).toFixed(1)} s`, bgs[0], base, { activity: x, t: i * 0.2 });
  if (kind === 'change') { const a = new Actor(def, base); a.set(x, 'neutral'); for (let i = 0; i < 120; i++) a.step(1 / 60, { x: 0, y: 0 }); a.set(y, 'neutral'); for (let i = 0; i < 18; i++) { const f = a.step(1 / 60, { x: 0, y: 0 }); draw(box(`${(i * 0.083).toFixed(2)} s`, bgs[0], cell), base, f, cell); for (let j = 0; j < 4; j++) a.step(1 / 60, { x: 0, y: 0 }); } }
  if (kind === 'time') {
    const gl = engine.gl, px = new Uint8Array(4), lines = [], c = document.createElement('canvas').getContext('2d');
    for (const size of [480, 240, 64]) for (const act of ['idle', 'working']) { const a = new Actor(def, base); a.activity = act; const n = 40, run = (i) => { engine.render([{ def, look: base, colors: lookColors(base), frame: a.at(1 + i * 0.02), pixels: Math.min(1400, Math.round(size * 2 * 1.3)), target: c }]); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; for (let i = 0; i < 8; i++) run(i); const t = performance.now(); for (let i = 0; i < n; i++) run(i); lines.push(`${size}px at 2x, ${act}: ${((performance.now() - t) / n).toFixed(2)} ms per frame`); }
    return lines.join('\n');
  }
  return null;
}, { view, bgs: opt('bg', '#ffffff').split(','), seed: opt('seed'), cell: Number(opt('cell', view.startsWith('feelings') || view.startsWith('gestures') || view.startsWith('gaze') || view.startsWith('presets') ? 220 : view.startsWith('motion') || view.startsWith('change') ? 146 : view.startsWith('seeds') ? 132 : 165)) });
if (result) console.log(result);
if (view !== 'time') { await page.screenshot({ path: out, fullPage: true }); console.log(out); }
await browser.close();
process.exit(bad || (result && view !== 'time') ? 1 : 0);
