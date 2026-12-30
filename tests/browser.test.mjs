// In a real Chrome, against dist/: `npm run build` first. Each test is something that once failed, or that lists depend on.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import { build } from 'esbuild';
import { chromium } from 'playwright';

let server, browser, page, url;
before(async () => {
  const react = (await build({ stdin: { contents: "export * as React from 'react';export {createRoot,hydrateRoot} from 'react-dom/client';export {flushSync} from 'react-dom';export {renderToString} from 'react-dom/server';export * from './dist/react.js';export {engine} from './dist/index.js'", resolveDir: process.cwd() }, bundle: true, write: false, format: 'esm', define: { 'process.env.NODE_ENV': '"development"' }, splitting: false })).outputFiles[0].text;
  server = createServer((q, r) => { const p = q.url.split('?')[0]; if (p === '/') return r.setHeader('content-type', 'text/html').end('<!doctype html><style>body{margin:0}</style><body>'); if (p === '/react-test.js') return r.setHeader('content-type', 'text/javascript').end(react); const f = `dist${p}`; if (!existsSync(f)) return r.writeHead(404).end(); r.setHeader('content-type', 'text/javascript').end(readFileSync(f)); }).listen(0);
  await new Promise((ok) => server.once('listening', ok));
  url = `http://localhost:${server.address().port}/`;
  browser = await chromium.launch({ channel: 'chrome', args: [...(process.platform === 'darwin' ? ['--use-angle=metal'] : ['--enable-unsafe-swiftshader']), '--ignore-gpu-blocklist'] });
});
after(async () => { await browser?.close(); server?.close(); });

async function fresh(o = {}) {
  await page?.context().close();
  page = await (await browser.newContext({ viewport: { width: 900, height: 700 }, ...o })).newPage();
  await page.goto(url);
  await page.evaluate(async (software) => {
    const B = (window.B = await import('/index.js')); B.engine.software = software;
    window.box = (id, options, parent = document.body) => { const e = document.createElement('div'); e.id = id; e.style.cssText = 'width:80px;height:80px'; parent.append(e); return (window[id] = B.mount(e, options)); };
    window.wait = (ms) => new Promise((r) => setTimeout(r, ms));
    window.until = async (f, ms = 15000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > ms) throw new Error(`Never happened: ${f}`); await wait(30); } };
    window.canvas = (id) => document.querySelector(`#${id} canvas`);
    window.drawn = (id) => { const c = canvas(id); if (!c?.width || c.style.opacity !== '1') return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 100) n++; return n; };
    window.still = (id) => { const s = document.querySelector(`#${id} [data-blobfolk-still]`); return getComputedStyle(s).visibility === 'visible' ? s.innerHTML : ''; };
  }, process.platform !== 'darwin');
}
const run = (f, a) => page.evaluate(f, a);

test('hover: nothing but a still at rest, moves under the pointer, and goes back', async () => {
  await fresh();
  await run(async () => { await B.prepare('gota'); box('a', { is: 'gota', seed: 'ana', motion: 'hover' }); await until(() => still('a').includes('<svg')); });
  assert.equal(await run(() => document.querySelectorAll('canvas').length), 0);
  await page.hover('#a'); await run(() => until(() => drawn('a') > 500));
  await page.mouse.move(600, 600); await run(() => until(() => !canvas('a') && still('a').includes('<svg')));
  assert.equal(await run(() => B.engine.stats.drawn >= 0 && document.querySelectorAll('canvas').length), 0);
});
test('hover: a row that now belongs to somebody else shows them at once', async () => {
  await fresh();
  const [before, seed, state, other] = await run(async () => {
    await Promise.all([B.loadCharacter('gota'), B.loadCharacter('ronda')]); box('a', { is: 'gota', seed: 'ana', motion: 'hover' }); await until(() => still('a'));
    const out = [still('a')]; for (const p of [{ seed: 'bob' }, { activity: 'failed' }, { is: 'ronda' }]) { a.update(p); await wait(50); out.push(still('a')); } return out;
  });
  assert.equal(new Set([before, seed, state, other]).size, 4);
  assert.ok(![before, seed, state, other].includes(''));
});
test('the whole row, the keyboard and the app can make it move', async () => {
  await fresh();
  await run(async () => { await B.prepare('cometa'); document.body.innerHTML = '<div class="row" style="padding:10px"><button>Reply</button><div id="in"></div></div>'; box('a', { is: 'cometa', motion: 'hover', trigger: '.row' }, document.querySelector('#in')); await until(() => still('a')); });
  await page.hover('button'); await run(() => until(() => drawn('a') > 50));
  await page.mouse.move(600, 600); await run(() => until(() => !canvas('a')));
  await page.keyboard.press('Tab'); await run(() => until(() => drawn('a') > 50));
  await run(() => document.activeElement.blur()); await run(() => until(() => !canvas('a')));
  await run(async () => { a.update({ active: true }); await until(() => drawn('a') > 50); a.update({ active: false }); await until(() => !canvas('a')); });
});
test('something that appears under a resting pointer moves', async () => {
  await fresh(); await page.mouse.move(40, 40);
  await run(async () => { await B.prepare('gota'); box('a', { is: 'gota', motion: 'hover' }); await until(() => drawn('a') > 500); });
});
test('a lost graphics context: the still comes back, then movement', async () => {
  await fresh();
  await run(async () => {
    box('a', { is: 'gota' }); await until(() => drawn('a') > 500);
    B.engine.loseContext(); await until(() => still('a').includes('<svg'));
    box('b', { is: 'gota' }); await until(() => drawn('a') > 500 && drawn('b') > 500);
  });
});
test('without a graphics card it stays a still, and nothing keeps working', async () => {
  await fresh();
  const [svg, frames] = await run(async () => {
    const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...x) { return kind === 'webgl2' ? null : real.call(this, kind, ...x); };
    box('a', { is: 'gota' }); box('b', { is: 'gota', motion: 'hover', active: true }); await wait(400);
    let n = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { n++; return raf(f); }; await wait(500); return [still('a') && still('b'), n];
  });
  assert.match(svg, /<svg/); assert.equal(frames, 0);
});
test('flat drawings move without a graphics card, and the still is the same picture', async () => {
  await fresh();
  const [moves, same] = await run(async () => {
    const real = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (kind, ...x) { return kind === 'webgl2' ? null : real.call(this, kind, ...x); };
    const d = await B.loadCharacter('garabato'); box('a', { is: 'garabato', size: 80 }); await until(() => drawn('a') > 300);
    const shot = () => canvas('a').toDataURL(), one = shot(); await wait(500); const moves = shot() !== one;
    // The moment of the still, drawn both ways at 104 pixels
    const look = B.createLook(d), c = { ...look.palette, ink: look.palette.ink }, actor = new B.Actor(d, look), live = document.createElement('canvas'), g = real.call(live, '2d');
    actor.activity = 'done'; B.engine.render([{ def: d, look, colors: c, frame: actor.poster(), pixels: 130, target: g }]);
    const img = new Image(); img.src = `data:image/svg+xml,${encodeURIComponent(B.renderStill(d, { activity: 'done', size: 100 }).replace('viewBox="0 0 100 100" width="100" height="100"', 'viewBox="-15 -15 130 130" width="130" height="130"'))}`; await img.decode();
    const flat = document.createElement('canvas'); flat.width = flat.height = 130; const f = real.call(flat, '2d'); f.drawImage(img, 0, 0);
    const x = g.getImageData(0, 0, 130, 130).data, y = f.getImageData(0, 0, 130, 130).data; let off = 0; for (let i = 3; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) > 90) off++; return [moves, off];
  });
  assert.ok(moves); assert.ok(same < 60, `${same} pixels differ`);
});
test('a shader that does not compile stops trying', async () => {
  await fresh();
  const [svg, frames] = await run(async () => {
    const g = await B.loadCharacter('gota'); B.defineCharacter({ ...g, id: 'bad', shader: 'vec4 character(vec2 uv){return nope;}' });
    box('a', { is: 'bad' }); await until(() => B.engine.failed(B.getCharacter('bad'))); await wait(200);
    let n = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { n++; return raf(f); }; await wait(500); return [still('a'), n];
  });
  assert.match(svg, /<svg/); assert.equal(frames, 0);
});
test('two with the same look do not share ids', async () => {
  await fresh();
  const both = await run(async () => { await B.loadCharacter('gota'); box('a', { is: 'gota', motion: 'hover' }); box('b', { is: 'gota', motion: 'hover' }); await until(() => still('a') && still('b')); const ids = (x) => [...document.querySelectorAll(`#${x} [id]`)].map((e) => e.id); return [ids('a'), ids('b')]; });
  assert.ok(both[0].length > 0); assert.ok(!both[0].some((i) => both[1].includes(i)));
});
test('a list lays the page out once, and draws at a steady pace', async () => {
  await fresh();
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const layouts = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'LayoutCount').value;
  await run(() => B.loadCharacter('hiedra')); const start = await layouts();
  await run(async () => { for (let i = 0; i < 100; i++) box(`x${i}`, { is: 'hiedra', seed: `u${i}`, motion: 'hover' }); });
  assert.ok((await layouts()) - start < 20);
  assert.ok(await run(async () => { await wait(0); return document.querySelectorAll('svg').length < 60; }));
  await run(() => until(() => document.querySelectorAll('svg').length === 100));
  assert.equal(await run(async () => { for (let i = 0; i < 100; i++) window[`x${i}`].destroy(); await wait(200); return document.querySelectorAll('svg,canvas,[data-blobfolk-still]').length; }), 0);
});
test('less motion: no movement, on hover either', async () => {
  await fresh({ reducedMotion: 'reduce' });
  await run(async () => { await B.loadCharacter('gota'); box('a', { is: 'gota', motion: 'hover' }); await until(() => still('a')); });
  await page.hover('#a'); await run(() => wait(500)); assert.equal(await run(() => !!canvas('a')), false);
});
test('snapshot() makes a picture, and a missing picture becomes the drawing', async () => {
  await fresh();
  const [type, size, first, second] = await run(async () => {
    const blob = await B.snapshot('trenza', { seed: 'ana', size: 80 }), src = URL.createObjectURL(blob);
    box('a', { is: 'trenza', seed: 'ana', motion: 'hover', picture: src }); box('b', { is: 'trenza', seed: 'ana', motion: 'hover', picture: '/none.webp' }); await until(() => still('b').includes('<svg')); return [blob.type, blob.size, still('a'), still('b')];
  });
  assert.equal(type, 'image/webp'); assert.ok(size > 500); assert.match(first, /<img/); assert.match(second, /<svg/);
});
test('names: coloured, move on hover, end where they began', async () => {
  await fresh();
  await run(() => { document.body.innerHTML = '<p class="row"><b id="n">Ana</b></p>'; window.n1 = B.mountName(document.querySelector('#n'), { seed: 'ana', trigger: '.row' }); });
  const going = () => run(() => document.querySelector('#n').getAnimations().filter((a) => a.playState === 'running').length);
  assert.equal(await going(), 0); await page.hover('.row'); assert.equal(await going(), 1);
  await page.mouse.move(600, 600); await run(() => until(() => !document.querySelector('#n').getAnimations().length));
});
test('React: border and name, server first, StrictMode, reused rows', async () => {
  await fresh(); const errors = []; page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await run(async () => {
    const R = await import('/react-test.js'), { createElement: h, StrictMode } = R.React; R.engine.software = B.engine.software; await import('/borders/hiedra.js');
    document.body.innerHTML = '<div id="root"></div>'; const root = document.querySelector('#root');
    window.App = ({ who }) => h(StrictMode, null, h('div', { className: 'row' }, h(R.Border, { is: 'hiedra', seed: who, size: 40, trigger: '.row' }, h('i')), h(R.Name, { seed: who, trigger: '.row' }, who)));
    root.innerHTML = R.renderToString(h(App, { who: 'ana' })); window.app = R.hydrateRoot(root, h(App, { who: 'ana' })); window.h = h;
    await until(() => root.querySelector('svg')); window.was = root.querySelector('[data-blobfolk-still]').innerHTML;
  });
  await page.hover('.row'); await run(() => until(() => document.querySelector('#root canvas')?.style.opacity === '1'));
  await page.mouse.move(600, 600); await run(() => until(() => !document.querySelector('#root canvas')));
  assert.ok(await run(async () => { app.render(h(App, { who: 'bob' })); await wait(200); const now = document.querySelector('#root [data-blobfolk-still]').innerHTML; return now.includes('<svg') && now !== was; }));
  await run(async () => { app.unmount(); await wait(50); });
  assert.deepEqual(errors, []);
});
