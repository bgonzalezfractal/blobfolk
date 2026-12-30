// Adds a character to the library and puts it in every list that names the characters.
//   npm run add ajolote                 start src/characters/ajolote.ts from the template
//   npm run add ../somewhere/ajolote.ts bring in a file you already have
//   npm run add ajolote -- --2d         the same, with flat shapes
//   npm run add aro -- --border         the same for a border: src/borders/aro.ts
//   npm run add                         only rewrite the lists, after renaming or deleting one
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), at = (f) => resolve(root, f);
const read = (f) => readFileSync(at(f), 'utf8');

/** Oldest first: the order in builtins.ts, then the new ones. */
export function roster(kind = 'characters') {
  const files = readdirSync(at(`src/${kind}`)).filter((f) => f.endsWith('.ts')).map((f) => f.slice(0, -3)).sort();
  const known = [...read('src/builtins.ts').matchAll(/registerLazy\('([^']+)'/g)].map((m) => m[1]).filter((id) => files.includes(id));
  return [...known, ...files.filter((f) => !known.includes(f))];
}

/** What the generated files should say. The tests compare this with what they do say. */
export function lists() {
  const ids = roster(), borders = roster('borders'), pkg = JSON.parse(read('package.json'));
  for (const [k, v] of Object.entries(pkg.exports)) if (/^\.\/dist\/(characters|borders)\//.test(v.default)) delete pkg.exports[k];
  for (const id of ids) pkg.exports[`./${id}`] = { types: `./dist/characters/${id}.d.ts`, default: `./dist/characters/${id}.js` };
  for (const id of borders) pkg.exports[`./${id}`] = { types: `./dist/borders/${id}.d.ts`, default: `./dist/borders/${id}.js` };
  return {
    'src/builtins.ts': `import { registerLazy } from './define';\n\n// The built-in names. Each one is downloaded only when somebody uses it.\n// Written by \`npm run add\`.\n${ids.map((id) => `registerLazy('${id}', () => import('./characters/${id}'));\n`).join('')}${borders.map((id) => `registerLazy('${id}', () => import('./borders/${id}'), 'border');\n`).join('')}`,
    'package.json': `${JSON.stringify(pkg, null, 2)}\n`,
  };
}

function add(what) {
  const stop = (why) => { console.error(why); process.exit(1); };
  const given = /\.ts$/.test(what), id = basename(what).replace(/\.ts$/, ''), text = given && existsSync(resolve(what)) ? readFileSync(resolve(what), 'utf8') : '';
  const border = process.argv.includes('--border') || /\bdefineBorder\(/.test(text), file = `src/${border ? 'borders' : 'characters'}/${id}.ts`;
  if (!/^[a-z][a-z0-9]*$/.test(id)) stop('Use a name in lowercase letters, for example: npm run add ajolote');
  if (['index', 'react', 'element', 'agents'].includes(id)) stop(`"${id}" is already a part of the library. Choose another name`);
  if (given && !existsSync(resolve(what))) stop(`${what} does not exist`);
  if ([...roster(), ...roster('borders')].includes(id)) stop(`There is already one called ${id}`);
  const code = given ? text : read(border ? 'templates/border.ts' : process.argv.includes('--2d') ? 'templates/drawing.ts' : 'templates/character.ts').replaceAll('mychar', id).replaceAll('MyChar', id[0].toUpperCase() + id.slice(1));
  // Inside the library a character imports from ../public, never from the finished package.
  writeFileSync(at(file), code.replace(/from (['"])blobfolk\1/g, "from '../public'"));
  console.log(`Created ${file}\n\nSee it live:   npm run build && node bin/blobfolk.mjs preview ${file}\nCheck it:      node bin/blobfolk.mjs check ${file}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv[2]) add(process.argv[2]);
  for (const [f, text] of Object.entries(lists())) writeFileSync(at(f), text);
}
