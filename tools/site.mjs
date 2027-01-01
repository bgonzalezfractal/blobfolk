// Builds the website into _site/. Run `npm run build` first: the drawings come from dist/.
//   npm run site               build
//   npm run site -- --serve    build and open it at http://localhost:4748
// The gallery comes from src/characters and the guides from site/docs, docs/new-character.md and CONTRIBUTING.md.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { Marked } from 'marked';
import { roster } from './add.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = join(root, '_site');
process.chdir(root);
if (!existsSync('dist/index.js')) { console.error('Run `npm run build` first'); process.exit(1); }
const B = await import('../dist/index.js');
const defs = [];
for (const id of roster()) { try { defs.push(await B.loadCharacter(id)); } catch { console.error(`${id} is not in dist/. Run \`npm run build\` first`); process.exit(1); } }

const pkg = JSON.parse(readFileSync('package.json', 'utf8')), repo = /github\.com\/([^/]+\/[^/.]+)/.exec(pkg.repository.url)[1], [owner, project] = repo.split('/');
const github = `https://github.com/${repo}`, home = `https://${owner.toLowerCase()}.github.io/${project}/`;
// The version people can really install is the last tag, which may be older than package.json.
let tag = `v${pkg.version}`;
try { tag = execFileSync('git', ['ls-remote', '--tags', '--sort=-v:refname', 'origin', 'v*'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 15000 }).split('\n')[0].split('refs/tags/')[1] ?? tag; } catch { console.warn(`Could not ask GitHub for the last version. Using ${tag}`); }
const install = `npm install github:${repo}#${tag}`;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const field = (d) => { const { light, dark } = d.palettes[0].surface; return `--l:${esc(light)};--d:${esc(dark)}`; };
const borders = [];
for (const id of roster('borders')) borders.push(await B.loadCharacter(id));
const SAYS = { waiting: 'needs you' }, says = (a) => SAYS[a] ?? a;
const c = (d, o = {}) => `<span class="c" data-is="${d.id}"${Object.entries(o).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${B.renderStill(d, o)}</span>`;
const fig = (d, o, text) => `<figure>${c(d, o)}<figcaption>${esc(text)}</figcaption></figure>`;
const paint = (code) => esc(code).replace(/(&#34;(?:(?!&#34;|\n).)*&#34;|'[^'\n]*'|`[^`\n]*`)|((?:^|\s)(?:\/\/|#(?=\s)).*$)/gm, (m, s) => `<span class="${s ? 'st' : 'co'}">${m}</span>`);
const code = (text, attrs = '') => `<div class="code"><pre><code${attrs}>${paint(text)}</code></pre></div>`;
const chips = (key, items, on, text = (v) => v) => items.map((v) => `<button type="button" data-set="${key}" data-v="${esc(v)}" aria-pressed="${v === on}">${esc(text(v))}</button>`).join('');
const face = (d, o, letter, text) => `<figure><span class="face"><span class="photo" style="background:hsl(${(letter.charCodeAt(0) * 47) % 360} 42% 46%)">${letter}</span>${c(d, o)}</span><figcaption>${esc(text)}</figcaption></figure>`;
const author = (d) => (/^[\w-]+$/.test(d.author ?? '') ? d.author : '');

const DOCS = [
  ['docs/start.html', 'Start', 'site/docs/start.md'], ['docs/states.html', 'What it is doing', 'site/docs/states.md'], ['docs/looks.html', 'Looks', 'site/docs/looks.md'],
  ['docs/borders-and-names.html', 'Borders and names', 'site/docs/borders-and-names.md'], ['docs/stills.html', 'Still images', 'site/docs/stills.md'], ['docs/options.html', 'All options', 'site/docs/options.md'], ['docs/performance.html', 'Performance', 'docs/performance.md'], ['docs/flat.html', 'Make one with shapes', 'docs/new-drawing.md'], ['docs/make.html', 'Make one with a shader', 'docs/new-character.md'], ['docs/border.html', 'Make a border', 'docs/new-border.md'], ['docs/contribute.html', 'Add it to the library', 'CONTRIBUTING.md'],
];
const icon = B.renderStill('gota', { size: 24 });
function page(path, { title, description, body }) {
  const up = '../'.repeat(path.split('/').length - 1), on = (p, test = path === p) => (test ? ' aria-current="page"' : '');
  const full = title ? `${title} · Blobfolk` : 'Blobfolk: living characters for AI agents';
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), `<!doctype html><html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(full)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${home}${path === 'index.html' ? '' : path}">
<meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${home}characters.jpg"><meta name="twitter:card" content="summary_large_image">
<script>try{document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch{}</script>
<link rel="icon" href="${up}icon.svg" type="image/svg+xml"><link rel="stylesheet" href="${up}style.css"><script type="module" src="${up}app.js"></script></head><body>
<header class="top"><a class="logo" href="${up}index.html">${icon}Blobfolk</a><a href="${up}gallery.html"${on('', path === 'gallery.html' || path.startsWith('characters/'))}>Gallery</a><a href="${up}docs/start.html"${on('', path.startsWith('docs/') && !/make|flat|border\.|contribute/.test(path))}>Docs</a><a href="${up}docs/contribute.html"${on('', /make|flat|border\.|contribute/.test(path))}>Add yours</a><a href="${github}">GitHub</a><button type="button" class="theme" hidden>Dark</button></header>
<main>${body.replaceAll('{up}', up)}</main>
<footer><div class="wrap"><p>Blobfolk is open source, under the MIT license.</p><a href="${github}">Code</a><a href="${github}/issues">Report a problem</a><a href="${up}docs/contribute.html">Add your character</a></div></footer></body></html>`);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'fonts'), { recursive: true });
for (const f of ['gabarito', 'figtree']) { cpSync(`node_modules/@fontsource-variable/${f}/files/${f}-latin-wght-normal.woff2`, join(out, `fonts/${f}.woff2`)); cpSync(`node_modules/@fontsource-variable/${f}/LICENSE`, join(out, `fonts/${f}-license.txt`)); }
cpSync('site/style.css', join(out, 'style.css')); cpSync('docs/characters.jpg', join(out, 'characters.jpg'));
writeFileSync(join(out, 'icon.svg'), B.renderStill('gota', { size: 32 })); writeFileSync(join(out, '.nojekyll'), '');
await build({ entryPoints: ['site/app.ts'], outdir: out, bundle: true, splitting: true, format: 'esm', target: 'es2022', minify: true, chunkNames: 'chunks/[name]-[hash]' });

const NAMES = ['ana-research', 'support-bot', 'garden-helper', 'invoices', 'night-watch', 'translator', 'code-review', 'librarian', 'scheduler', 'recipes', 'field-notes', 'archivist', 'mentor', 'data-cleaner', 'welcome-desk', 'cartographer', 'proofreader', 'weather'];
// ---- home
const first = defs.find((d) => d.id === 'gota') ?? defs[0], NAME = 'garden-helper';
page('index.html', { description: 'Give your AI agent a living body, drawn in code. It shows when it is thinking, working, waiting for you or done.', body: `
<section class="stage" data-stage style="${field(first)}"><div class="wrap"><div class="hero">
<div class="say"><h1>Give your agent a body</h1><p class="lead">Living characters for AI agents, drawn in code. They breathe, look around and show what they are doing.</p>${code(install)}<a class="btn" href="docs/start.html">Start</a><p class="small">14 KB to download, character included. <a href="docs/performance.html">See how it compares</a></p></div>
<div class="act"><div class="actor">${c(first)}</div><div class="chips" role="group" aria-label="Activity">${chips('activity', B.ACTIVITIES, 'idle', says)}</div></div></div>
<div class="cast" role="group" aria-label="Character">${defs.map((d) => `<button type="button" data-set="is" data-v="${d.id}" data-l="${esc(d.palettes[0].surface.light)}" data-d="${esc(d.palettes[0].surface.dark)}" aria-pressed="${d === first}">${c(d)}${esc(d.name)}</button>`).join('')}</div></div></section>
<section class="wrap part"><h2>The same name is always the same one</h2><p class="lead">Type your agent’s name. It decides the colours, proportions, eyes and extras of each character.</p>
<div class="row" style="max-width:36rem"><input type="text" id="name" value="${NAME}" aria-label="Agent name" spellcheck="false" autocomplete="off"><button type="button" class="chip" id="surprise">Surprise me</button></div>
<div class="names">${defs.map((d) => `<a href="characters/${d.id}.html">${fig(d, { seed: NAME }, d.name)}</a>`).join('')}</div></section>
<section class="wrap part split"><div><h2>One component in React</h2>${code(`import { Character } from 'blobfolk/react'\n\n<Character\n  is="gota"\n  seed="garden-helper"\n  activity="thinking"\n  size={96}\n/>`)}<p>Your agent’s status can set the activity by itself. <a href="docs/states.html">Connect it</a>.</p></div>
<div><h2>One tag anywhere else</h2>${code(`<script type="module">import 'blobfolk/element'</script>\n\n<blob-folk\n  character="gota"\n  seed="garden-helper"\n  activity="thinking"\n  size="96"\n></blob-folk>`)}<p>There is also plain JavaScript, and SVG for servers and emails. <a href="docs/start.html">See all the ways</a>.</p></div></section>
<section class="wrap part split"><div><h2>Make your own</h2><p class="lead">A character is one file. Describe it with simple shapes, or type it as pixels, and it already moves.</p>${code('npx blobfolk new ajolote --2d\nnpx blobfolk preview ajolote.ts\nnpx blobfolk check ajolote.ts')}<p><a href="docs/flat.html">How to draw one</a></p></div>
<div><h2>Add it to the library</h2><p class="lead">Open a pull request with your file. Once it is merged, everybody can use it and the gallery shows it with your name.</p><a class="btn" href="docs/contribute.html">Add yours</a></div></section>` });

// ---- gallery
page('gallery.html', { title: 'Gallery', description: `All the Blobfolk characters: ${defs.map((d) => d.name).join(', ')}.`, body: `
<div class="wrap part" style="padding-top:2.5rem"><h1>Gallery</h1><p class="lead">Choose one to try its states, looks and code. Or see them all at once:</p>
<div class="chips" role="group" aria-label="Activity of every character">${B.ACTIVITIES.map((a) => `<button type="button" data-everyone="${a}" aria-pressed="${a === 'idle'}">${says(a)}</button>`).join('')}</div>
<div class="grid">${defs.map((d) => `<a class="card" href="characters/${d.id}.html" style="${field(d)}">${c(d)}<span><strong>${esc(d.name)}</strong><span>${esc(d.material)}${author(d) ? `, by ${author(d)}` : ''}</span></span></a>`).join('')}
<a class="card yours" href="docs/contribute.html"><span><strong>Yours</strong><span>Add your character with a pull request</span></span></a></div></div>
<section class="wrap part"><h2>Borders</h2><p class="lead">For any picture: profiles, players, products. Each name gives a different one. They move when the pointer is on them.</p>${borders.map((d) => `<h3>${esc(d.name)}, ${esc(d.material)}</h3><div class="faces">${NAMES.slice(0, 12).map((n) => face(d, { seed: n, motion: 'hover' }, n[0].toUpperCase(), n)).join('')}</div>`).join('')}<p><a href="community.html">See them in a list of 50,000</a>, or <a href="docs/borders-and-names.html">read how to use them</a>.</p></section>` });

page('community.html', { title: 'Community', description: 'A made-up community with 50,000 messages, where each member has their own border and name effect.', body: `
<div class="wrap part" id="community" style="padding-top:2.5rem"><h1>A big community</h1><p class="lead">50,000 made-up messages and 10,000 members, each with their own border and name. Put the pointer on someone, or scroll as fast as you can.</p>
<div class="chips"><span class="chips" role="group" aria-label="Border">${[['', 'mixed'], ...borders.map((d) => [d.id, d.name])].map(([v, t]) => `<button type="button" data-border="${v}" aria-pressed="${!v}">${esc(t)}</button>`).join('')}</span><button type="button" data-speak aria-pressed="false">Everybody speaks</button></div>
<div class="community"><div class="messages" tabindex="0" role="region" aria-label="Messages"><div></div></div><div class="members" tabindex="0" role="region" aria-label="Members"><div></div></div></div><p><a href="docs/borders-and-names.html">How to do this in your app</a></p></div>` });

// ---- one page for each character
defs.forEach((d, i) => {
  const presets = Object.keys(d.presets ?? {}), prev = defs[(i + defs.length - 1) % defs.length], next = defs[(i + 1) % defs.length];
  page(`characters/${d.id}.html`, { title: d.name, description: `${d.name}, a living character for AI agents. Material: ${d.material}. Try its activities, feelings and looks, and copy the code.`, body: `
<section class="stage" data-stage style="${field(d)}"><div class="wrap person"><div class="head"><h1>${esc(d.name)}</h1><p>${esc(d.material)}${author(d) ? `, by <a href="https://github.com/${author(d)}">${author(d)}</a>` : ''}</p></div>
<div class="two"><div class="act"><div class="actor">${c(d)}</div><div class="sizes">${[64, 32, 24, 16].map((s) => `<figure><span data-size="${s}">${B.renderStill(d, { size: s })}</span><figcaption>${s} px</figcaption></figure>`).join('')}</div></div>
<div class="panel"><div><h3>Activity</h3><div class="chips">${chips('activity', B.ACTIVITIES, 'idle', says)}</div></div><div><h3>Feeling</h3><div class="chips">${chips('feeling', B.FEELINGS, 'neutral')}</div></div>
<div><h3>Gesture</h3><div class="chips">${B.GESTURES.map((g) => `<button type="button" data-gesture="${g}">${g}</button>`).join('')}</div></div>
<div><h3><label for="seed">Name</label></h3><div class="row"><input type="text" id="seed" data-seed-input placeholder="Type any name" spellcheck="false" autocomplete="off"><button type="button" class="chip" data-random>Surprise me</button></div></div>
${presets.length ? `<div><h3>Preset</h3><div class="chips" data-presets>${chips('preset', presets, '')}</div></div>` : ''}
<div><h3>Code</h3><div class="chips" style="margin-bottom:.6rem">${chips('tab', ['React', 'HTML', 'JavaScript', 'Still image'], 'React')}</div>${code(`import { Character } from 'blobfolk/react'\n\n<Character is="${d.id}" size={96} />`, ' data-snippet')}</div></div></div></div></section>
<section class="wrap part"><h2>What it is doing</h2><div class="states" style="${field(d)}">${B.ACTIVITIES.map((a) => fig(d, { activity: a }, says(a))).join('')}</div></section>
${presets.length ? `<section class="wrap part"><h2>Presets</h2><div class="crowd">${presets.map((p) => fig(d, { preset: p }, p)).join('')}</div></section>` : ''}
<section class="wrap part"><h2>From a name</h2><div class="crowd">${NAMES.map((n) => fig(d, { seed: n }, n)).join('')}</div></section>
<section class="wrap part"><h2>Palettes</h2><div class="pals">${d.palettes.map((p) => `<span class="pal"><span style="display:flex">${[p.a, p.b, p.c].map((x) => `<i style="background:${esc(x)}"></i>`).join('')}</span>${esc(p.name)}</span>`).join('')}</div>
<p><a href="${github}/blob/main/src/characters/${d.id}.ts">Read how ${esc(d.name)} is made</a></p></section>
<nav class="wrap nextprev" aria-label="Other characters"><a href="${prev.id}.html">← ${esc(prev.name)}</a><a href="${next.id}.html">${esc(next.name)} →</a></nav>` });
});

// ---- guides
const list = (a) => a.map((x) => `\`${x}\``).join(', '), get = (id) => defs.find((d) => d.id === id) ?? defs[0];
const FILL = {
  borders: `<div class="faces">${borders.flatMap((d) => NAMES.slice(0, 4).map((n) => face(d, { seed: n, motion: 'hover' }, n[0].toUpperCase(), d.id))).join('')}</div>`,
  install, tag, repo, ids: list(defs.map((d) => d.id)), activityNames: list(B.ACTIVITIES), feelingNames: list(B.FEELINGS), preset: Object.keys(first.presets)[0],
  activities: `<div class="states" style="${field(first)}">${B.ACTIVITIES.map((a) => fig(first, { activity: a }, a)).join('')}</div>`,
  feelings: `<div class="states six" style="${field(get('nube'))}">${B.FEELINGS.map((f) => fig(get('nube'), { feeling: f }, f)).join('')}</div>`,
  seeds: `<div class="states" style="${field(get('nube'))}">${NAMES.slice(0, 8).map((n) => fig(get('nube'), { seed: n }, n)).join('')}</div>`,
  gestures: `<div class="demo col" style="${field(get('ronda'))}"><blob-folk id="player" character="ronda" size="150"></blob-folk><div class="chips">${B.GESTURES.map((g) => `<button type="button" data-play="${g}">${g}</button>`).join('')}</div></div>`,
  stills: `<div class="demo" style="${field(first)};align-items:end">${[96, 64, 32, 16].map((size) => B.renderStill(first, { seed: NAME, activity: 'done', size })).join('')}</div>`,
};
const where = Object.fromEntries(DOCS.map(([to, , from]) => [from, to]));
for (const [path, title, source] of DOCS) {
  const link = (href) => {
    if (/^(https?:|#|mailto:)/.test(href) || source.startsWith('site/')) return href;
    const file = join(dirname(source), href); // a link between files of the repository
    return where[file] ? where[file].slice(5) : `${github}/blob/main/${file}`;
  };
  const text = readFileSync(source, 'utf8').replace(/\{\{(\w+)\}\}/g, (all, k) => FILL[k] ?? all);
  const html = new Marked({ renderer: {
    code: ({ text: t }) => code(t),
    heading({ tokens, depth, text: t }) { return `<h${depth} id="${esc(t.toLowerCase().replace(/[^\w]+/g, '-').replace(/^-|-$/g, ''))}">${this.parser.parseInline(tokens)}</h${depth}>`; },
    link({ href, tokens }) { return `<a href="${esc(link(href))}">${this.parser.parseInline(tokens)}</a>`; },
  } }).parse(text).replaceAll('<table>', '<div class="tbl"><table>').replaceAll('</table>', '</table></div>');
  page(path, { title, description: /^(?!#)[A-Z].{30,}$/m.exec(text)?.[0].replace(/[`*]|\]\([^)]*\)|\[/g, '').slice(0, 200) ?? title, body: `<div class="wrap docs"><nav class="side" aria-label="Guides">${DOCS.map(([p, t]) => `<a href="${p.slice(5)}"${p === path ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><article class="text">${html}</article></div>` });
}
page('404.html', { title: 'Not found', description: 'This page does not exist.', body: `<div class="wrap part"><h1>Nobody lives here</h1><p class="lead">This page does not exist. <a href="${home}">Go to the start</a>.</p></div>` });
// GitHub shows 404.html at any depth, so its files need full addresses.
writeFileSync(join(out, '404.html'), readFileSync(join(out, '404.html'), 'utf8').replace(/(href|src)="(?!https?:|#)/g, `$1="${home}`));
console.log(`Wrote _site/ with ${defs.length} characters, install ${tag}`);

if (process.argv.includes('--serve')) {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };
  createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname, file = join(out, path.endsWith('/') ? `${path}index.html` : path);
    if (!file.startsWith(out) || !existsSync(file) || !extname(file)) { res.writeHead(404, { 'content-type': TYPES['.html'] }).end(readFileSync(join(out, '404.html'))); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(readFileSync(file));
  }).listen(4748, '127.0.0.1', () => console.log('http://localhost:4748'));
}
