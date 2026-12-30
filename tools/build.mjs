// Builds dist/: the library (split by character), the types, the preview bundle and samples.html
import { execSync } from 'node:child_process';
import { readdirSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';
import { page } from '../bin/page.mjs';

process.chdir(new URL('..', import.meta.url).pathname);
const characters = ['characters', 'borders'].flatMap((d) => readdirSync(`src/${d}`).map((f) => `src/${d}/${f}`));
const lib = await build({ entryPoints: ['src/index.ts', 'src/react.ts', 'src/element.ts', 'src/agents.ts', ...characters], outdir: 'dist', outbase: 'src', bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: true, external: ['react'], metafile: true, chunkNames: 'chunks/[hash]' });
await build({ entryPoints: ['preview/app.ts'], outfile: 'dist/preview.js', bundle: true, format: 'esm', target: 'es2022', minify: true });
if (!process.argv.includes('--fast')) execSync('npx tsc -p .', { stdio: 'inherit' });
writeFileSync('dist/samples.html', await page([], { title: 'Blobfolk' }));

// What a person downloads for each entry: the file and everything it imports without waiting.
const size = (entry) => { const seen = new Set(), walk = (f) => { if (seen.has(f)) return; seen.add(f); for (const i of lib.metafile.outputs[f]?.imports ?? []) if (i.kind === 'import-statement' && !i.external) walk(i.path); }; walk(entry); return [...seen].reduce((s, f) => s + gzipSync(execSync(`cat ${f}`)).length, 0); };
for (const e of ['index', 'react', 'element', 'agents']) console.log(e.padEnd(10), `${(size(`dist/${e}.js`) / 1024).toFixed(1)} KB gzipped`);
const core = size('dist/index.js');
for (const c of characters) { const n = c.split('/').pop().replace('.ts', ''); const both = size(c.replace('src/', 'dist/').replace('.ts', '.js')); console.log(n.padEnd(10), `${(both / 1024).toFixed(1)} KB gzipped with its shared code`); }
