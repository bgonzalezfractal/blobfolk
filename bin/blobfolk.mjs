#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, watch, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, dirname, resolve } from 'node:path';
import { page } from './page.mjs';

const [command, ...args] = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(`--${n}`); if (i < 0) return d; return args.splice(i, 2)[1]; };
const help = `blobfolk: living characters for AI agents

  blobfolk new <name>                         create <name>.ts from the template
  blobfolk preview [files...] [--port 4747]   live page that reloads when you save
  blobfolk export [files...] [--out file]     one HTML file you can open, send or host anywhere

Without files, preview and export show the built-in characters.`;

if (command === 'new') {
  const name = args[0];
  if (!/^[a-z][a-z0-9]*$/.test(name ?? '')) { console.error('Give it a name in lowercase letters, for example: blobfolk new ajolote'); process.exit(1); }
  const file = resolve(`${name}.ts`);
  if (existsSync(file)) { console.error(`${name}.ts already exists`); process.exit(1); }
  writeFileSync(file, readFileSync(new URL('../templates/character.ts', import.meta.url), 'utf8').replaceAll('mychar', name).replaceAll('MyChar', name[0].toUpperCase() + name.slice(1)));
  console.log(`Created ${name}.ts\nSee it live: npx blobfolk preview ${name}.ts`);
} else if (command === 'export') {
  const out = resolve(flag('out', 'characters.html'));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, await page(args, { title: args.length ? args.map((a) => basename(a).replace(/\.\w+$/, '')).join(', ') : 'Blobfolk' }));
  console.log(`Wrote ${out}`);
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
