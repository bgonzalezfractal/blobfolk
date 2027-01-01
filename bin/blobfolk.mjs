#!/usr/bin/env node
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { page } from './page.mjs';

const [command, ...args] = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); if (i < 0) return d; return args.splice(i, 2)[1]; };
const help = `blobfolk: living characters for AI agents

  blobfolk new <name>                         create <name>.ts from the template, drawn with a shader
  blobfolk new <name> --2d                    the same, drawn with flat shapes. The easiest
  blobfolk new <name> --border                a border for pictures
  blobfolk preview [files...] [--port 4747]   live page that reloads when you save
  blobfolk check <file> [views...]            automatic checks and pictures of every state (needs Chrome or Edge)
  blobfolk picture <page.html> [--out file]   takes a picture of any local page, for example your sketches
  blobfolk export [files...] [--out file]     one HTML file you can open, send or host anywhere

Views for check: states states:live silhouette feelings gestures presets sizes gaze seeds:40 seeds:40:still
  motion:<activity or gesture>  change:<activity>:<activity>
  Options: --out folder  --bg "#ffffff,#0b1020"  --seed name  --cell 420

Without files, preview and export show the built-in characters.`;

if (command === 'new') {
  const name = args[0];
  if (!/^[a-z][a-z0-9]*$/.test(name ?? '')) { console.error('Give it a name in lowercase letters, for example: blobfolk new ajolote'); process.exit(1); }
  const file = resolve(`${name}.ts`);
  if (existsSync(file)) { console.error(`${name}.ts already exists`); process.exit(1); }
  writeFileSync(file, readFileSync(new URL(args.includes('--border') ? '../templates/border.ts' : args.includes('--2d') ? '../templates/drawing.ts' : '../templates/character.ts', import.meta.url), 'utf8').replaceAll('mychar', name).replaceAll('MyChar', name[0].toUpperCase() + name.slice(1)));
  console.log(`Created ${name}.ts\nSee it live: npx blobfolk preview ${name}.ts`);
} else if (command === 'export') {
  const out = resolve(flag('out', 'characters.html'));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, await page(args, { title: args.length ? args.map((a) => basename(a).replace(/\.\w+$/, '')).join(', ') : 'Blobfolk' }));
  console.log(`Wrote ${out}`);
} else if (command === 'check') {
  const out = resolve(flag('out', 'character-check')), bg = flag('bg', '#ffffff,#0b1020').split(','), seed = flag('seed'), cell = Number(flag('cell', 0)) || undefined, [file, ...views] = args;
  if (!file || !existsSync(file)) { console.error(file ? `${file} does not exist` : 'Which file? For example: blobfolk check ajolote.ts'); process.exit(1); }
  const { browser } = await import('./browser.mjs'), temp = mkdtempSync(join(tmpdir(), 'blobfolk-check-')), name = basename(file).replace(/\.\w+$/, '');
  let b, bad = false;
  try {
    writeFileSync(join(temp, 'page.html'), await page([file], { bare: true }));
    b = await browser();
    await b.open(pathToFileURL(join(temp, 'page.html')).href);
    await b.run('new Promise((ok,no)=>{const t=setInterval(()=>{if(window.failed){clearInterval(t);no(window.failed)}else if(window.def){clearInterval(t);ok()}},20)})');
    if (!views.length) {
      const r = await b.run('lib.audit(def)');
      for (const e of b.errors) console.log(e);
      for (const p of r.problems) console.log(`FIX    ${p}`);
      for (const w of r.warnings) console.log(`LOOK   ${w}`);
      for (const n of r.notes) console.log(`       ${n}`);
      console.log(r.problems.length ? `\n${r.problems.length} to fix` : `\nNothing broken${r.warnings.length ? `, ${r.warnings.length} to look at` : ''}`);
      bad = r.problems.length > 0;
      if (!/does not compile/.test(r.problems.join())) views.push('states', 'feelings', 'seeds:40', 'presets', 'sizes');
    }
    mkdirSync(out, { recursive: true });
    for (const v of views) { await b.run(`lib.sheet(def, ${JSON.stringify(v)}, ${JSON.stringify({ bg, seed, cell })})`); const f = join(out, `${name}-${v.replace(/:/g, '-')}.png`); writeFileSync(f, await b.picture()); console.log(f); }
  } catch (e) { for (const x of b?.errors ?? []) console.error(x); console.error(e.message); bad = true; }
  finally { await b?.close(); rmSync(temp, { recursive: true, force: true }); }
  process.exit(bad ? 1 : 0);
} else if (command === 'picture') {
  const out = resolve(flag('out', `${(args[0] ?? '').replace(/\.\w+$/, '')}.png`));
  if (!args[0] || !existsSync(args[0])) { console.error('Which page? For example: blobfolk picture character-directions.html'); process.exit(1); }
  const { browser } = await import('./browser.mjs'), b = await browser();
  try { await b.open(pathToFileURL(resolve(args[0])).href); await new Promise((r) => setTimeout(r, 1500)); writeFileSync(out, await b.picture()); console.log(out); } finally { await b.close(); }
} else if (command === 'preview') {
  const port = Number(flag('port', 4747)), open = new Set();
  for (const f of args) { if (!existsSync(f)) { console.error(`${f} does not exist`); process.exit(1); } let wait; watch(dirname(resolve(f)), () => { clearTimeout(wait); wait = setTimeout(() => open.forEach((r) => r.write('data: 1\n\n')), 80); }); }
  createServer(async (req, res) => {
    if (req.url === '/changes') { res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' }); res.write(':\n\n'); open.add(res); req.on('close', () => open.delete(res)); return; }
    if (req.url !== '/') { res.writeHead(404).end(); return; }
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    try { res.end(await page(args, { title: 'Blobfolk preview', reload: true })); }
    catch (e) { const text = String(e.message).replace(/[<&]/g, (c) => `&#${c.charCodeAt(0)};`); res.end(`<pre>${text}</pre><script>new EventSource('/changes').onmessage=()=>location.reload()</script>`); }
  }).listen(port, '127.0.0.1', () => console.log(`Preview: http://localhost:${port}`)).on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is busy. Use --port` : e.message); process.exit(1); });
} else { console.log(help); process.exit(command && command !== 'help' ? 1 : 0); }
