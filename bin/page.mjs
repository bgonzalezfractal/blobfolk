// Makes one self-contained HTML page that shows characters. It opens with a double click and can be hosted anywhere.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { dirname, extname, resolve } from 'node:path';

process.removeAllListeners('warning');
process.on('warning', (w) => { if (!/stripTypeScriptTypes/.test(w.message)) console.warn(w.message); });

const here = new URL('.', import.meta.url).pathname;
/** Characters inside the library import this. It is the same as importing the finished package. */
const own = resolve(here, '../src/public.ts');
const data = (js) => `data:text/javascript;base64,${Buffer.from(js).toString('base64')}`;

function locate(from, spec) {
  const base = resolve(dirname(from), spec);
  for (const f of [base, `${base}.ts`, `${base}.js`, `${base}.mjs`, base.replace(/\.js$/, '.ts'), `${base}/index.ts`, `${base}/index.js`]) if (existsSync(f) && statSync(f).isFile()) return f;
  throw new Error(`${from} imports "${spec}", which does not exist`);
}

/** `files` are character files. Each must have a default export made with defineCharacter(). */
export async function page(files, { title = 'Characters', reload = false, bare = false } = {}) {
  const imports = { blobfolk: data(readFileSync(resolve(here, '../dist/preview.js'), 'utf8')) }, ids = new Map();
  const add = (file) => {
    if (ids.has(file)) return ids.get(file);
    const id = `character/${ids.size}`;
    ids.set(file, id);
    let js = readFileSync(file, 'utf8');
    if (extname(file) === '.ts') js = stripTypeScriptTypes(js);
    js = js.replace(/(\bfrom\s*|\bimport\s*)(['"])(\.[^'"]+)\2/g, (_, a, q, spec) => { const at = locate(file, spec); return `${a}${q}${at === own ? 'blobfolk' : add(at)}${q}`; });
    imports[id] = data(js);
    return id;
  };
  const mine = files.map((f) => add(resolve(f)));
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title.replace(/[<&]/g, '')}</title>
<script type="importmap">${JSON.stringify({ imports })}</script><body><div id="app"></div>
<script type="module">const fail=(e)=>{document.getElementById('app').innerHTML='<pre style="padding:2rem;white-space:pre-wrap;font:15px ui-monospace,monospace"></pre>';document.querySelector('pre').textContent=String(e&&e.message||e)};
try{const lib=await import('blobfolk');const mine=await Promise.all(${JSON.stringify(mine)}.map((m)=>import(m)));${bare ? 'window.lib=lib;window.def=mine[0].default}catch(e){window.failed=e}' : 'lib.showcase(mine.map((m)=>m.default))}catch(e){fail(e)}'}
${reload ? "new EventSource('/changes').onmessage=()=>location.reload()" : ''}</script></body></html>`;
}
