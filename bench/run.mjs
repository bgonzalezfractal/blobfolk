// Compares Blobfolk with other animation libraries, all drawing the same simple pear.
//   npm run build && npm run bench
import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { cpus, totalmem } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = dirname(fileURLToPath(import.meta.url)); process.chdir(here);
if (!existsSync('../dist/index.js')) { console.error('Run `npm run build` first'); process.exit(1); }
if (!existsSync('node_modules')) execSync('npm install --no-audit --no-fund', { stdio: 'inherit' });
const wasm = (pkg) => { const find = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? find(join(d, e.name)) : /\.wasm$/.test(e.name) && !/fallback|software|webgl|webgpu/.test(e.name) ? [join(d, e.name)] : [])); return readFileSync(find(`node_modules/${pkg}`)[0]); };
const CASES = {
  'blobfolk-flat': { name: 'Blobfolk, flat character' }, 'blobfolk-shader': { name: 'Blobfolk, shader character (Gota)' },
  'lottie-svg': { name: 'lottie-web, light build, SVG' }, dotlottie: { name: 'dotlottie-web', wasm: wasm('@lottiefiles/dotlottie-web') }, rive: { name: 'Rive, canvas-lite', wasm: wasm('@rive-app/canvas-lite'), only: 'size' },
};
const files = {}, zip = (b) => gzipSync(b, { level: 9 });
for (const [k, c] of Object.entries(CASES)) {
  // Blobfolk's other characters are separate files that nobody downloads here, so they stay out of the bundle.
  const apart = { name: 'apart', setup(b) { b.onResolve({ filter: /.*/ }, (a) => (k.startsWith('blobfolk') && a.kind === 'dynamic-import' ? { path: a.path, external: true } : null)); } };
  c.js = Buffer.from((await build({ absWorkingDir: here, entryPoints: [`./cases/${k}.mjs`], bundle: true, write: false, format: 'esm', platform: 'browser', target: 'es2022', minify: true, logLevel: 'error', plugins: [apart] })).outputFiles[0].contents);
  files[`/${k}.js`] = zip(c.js); if (c.wasm) files[`/${k}.wasm`] = zip(c.wasm);
  c.size = (files[`/${k}.js`].length + (c.wasm ? files[`/${k}.wasm`].length : 0)) / 1024;
}
const html = (k, n, moving) => `<!doctype html><link rel="icon" href="data:,"><style>body{margin:0}div{width:40px;height:40px;display:inline-block;margin:6px}</style><body>${'<div></div>'.repeat(n)}<script type="module">import*as C from'/${k}.js';const all=[...document.querySelectorAll('div')];all.forEach((e,i)=>C.make(e,${moving},i));const f=()=>{if(all.every(C.seen))requestAnimationFrame(()=>{window.first=performance.now()});else requestAnimationFrame(f)};f()</script>`;
const server = createServer((q, r) => {
  const u = new URL(q.url, 'http://x'); if (u.pathname === '/') { r.setHeader('content-type', 'text/html'); r.end(html(u.searchParams.get('k'), +u.searchParams.get('n'), u.searchParams.get('m') === '1')); return; }
  const f = files[u.pathname]; if (!f) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': /wasm$/.test(u.pathname) ? 'application/wasm' : 'text/javascript', 'content-encoding': 'gzip' }).end(f);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], spread = (a) => [Math.min(...a), mid(a), Math.max(...a)];
let version = '';
async function open(k, n, moving, slow) {
  const b = await chromium.launch({ channel: 'chrome', args: ['--ignore-gpu-blocklist', ...(process.platform === 'darwin' ? ['--use-angle=metal'] : [])] }); version = b.version();
  const page = await (await b.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 2 })).newPage(), cdp = await page.context().newCDPSession(page), all = await b.newBrowserCDPSession();
  page.on('pageerror', (e) => console.error(k, e.message));
  if (slow) { await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 60, downloadThroughput: 9e6 / 8, uploadThroughput: 1e6 }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); }
  await page.goto(`http://127.0.0.1:${server.address().port}/?k=${k}&n=${n}&m=${moving ? 1 : 0}`); await page.waitForFunction(() => window.first);
  const cpu = async (ms) => { const get = async () => (await all.send('SystemInfo.getProcessInfo')).processInfo.reduce((s, p) => s + p.cpuTime, 0), a = await get(), t = performance.now(); await page.waitForTimeout(ms); return ((await get()) - a) / ((performance.now() - t) / 1000) * 100; };
  return { page, cpu, close: () => b.close() };
}
const rounds = Number(process.env.ROUNDS ?? 5), run = Object.keys(CASES).filter((k) => CASES[k].only !== 'size'), got = Object.fromEntries(run.map((k) => [k, { first: [], rest: [], move: [] }]));
for (let i = 0; i < rounds; i++) for (const k of run) {
  let o = await open(k, 1, true, true); got[k].first.push(await o.page.evaluate(() => window.first)); await o.close();
  o = await open(k, 50, false); await o.page.waitForTimeout(2500); got[k].rest.push(await o.cpu(2000)); await o.close();
  o = await open(k, 50, true); await o.page.waitForTimeout(2000); got[k].move.push(await o.cpu(2500)); if (!i) await o.page.screenshot({ path: `shot-${k}.png`, clip: { x: 0, y: 0, width: 450, height: 120 } }); await o.close();
}
server.close();
const out = { date: new Date().toISOString().slice(0, 10), computer: `${cpus()[0].model}, ${Math.round(totalmem() / 2 ** 30)} GB`, chrome: version, rounds, cases: Object.fromEntries(Object.entries(CASES).map(([k, c]) => [k, { name: c.name, kb: +c.size.toFixed(1), ...(got[k] ? Object.fromEntries(Object.entries(got[k]).map(([m, v]) => [m, spread(v).map((x) => +x.toFixed(1))])) : {}) }])) };
writeFileSync('results.json', `${JSON.stringify(out, null, 2)}\n`);
const cell = (v) => (v ? `${v[1]} [${v[0]}-${v[2]}]` : '-').padEnd(22);
console.log(`${out.computer}, Chrome ${version}, ${rounds} rounds. Median [lowest-highest]\n`); console.log('', 'KB gzip'.padStart(41), '  first picture, ms     50 at rest, CPU %     50 moving, CPU %');
for (const c of Object.values(out.cases)) console.log(c.name.padEnd(34), String(c.kb).padStart(7), ' ', cell(c.first), cell(c.rest), cell(c.move));
