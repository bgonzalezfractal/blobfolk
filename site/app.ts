// Wakes up the pages. Without it they still show every character, drawn as SVG by tools/site.mjs.
import { loadCharacter, mount, renderStill, type Activity, type CharacterHandle, type CharacterOptions, type Feeling, type Gesture } from '../src/index';
import '../src/element';

const all = <T extends HTMLElement>(q: string, from: ParentNode = document) => [...from.querySelectorAll<T>(q)];
const one = <T extends HTMLElement>(q: string, from: ParentNode = document) => from.querySelector<T>(q);
const handles = new WeakMap<Element, CharacterHandle>();
const NAMES = ['invoices', 'night-watch', 'translator', 'librarian', 'recipes', 'archivist', 'mentor', 'proofreader', 'budget', 'tutor', 'curator', 'lighthouse', 'bakery', 'harbour'];

const anyName = () => `${NAMES[Math.floor(Math.random() * NAMES.length)]}-${Math.floor(Math.random() * 90 + 10)}`;

/** Every `.c` is one character, described by its data attributes. */
function wake(el: HTMLElement): CharacterHandle {
  const { is, seed, preset, activity, feeling, motion } = el.dataset;
  el.replaceChildren();
  const handle = mount(el, { is: is!, seed: seed || undefined, preset, activity: activity as Activity, feeling: feeling as Feeling, ...(motion === 'hover' ? { motion, trigger: 'figure' } : {}) });
  handles.set(el, handle);
  return handle;
}
const press = (group: Element | null | undefined, on: Element | null) => group?.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === on)));

function stage(root: HTMLElement) {
  const el = one('.actor .c', root)!, actor = handles.get(el)!, code = one('[data-snippet]', root), sizes = one('.sizes', root), input = one<HTMLInputElement>('[data-seed-input]', root);
  const now = { is: el.dataset.is!, seed: '', preset: '', activity: 'idle', feeling: 'neutral', tab: 'React' };
  const snippet = () => {
    const at: [string, string | number][] = ([['preset', now.preset], ['seed', now.seed], ['activity', now.activity], ['feeling', now.feeling]] as [string, string][]).filter(([, v]) => v && v !== 'neutral'), q = JSON.stringify;
    if (now.tab === 'React') return `import { Character } from 'blobfolk/react'\n\n<Character\n  is="${now.is}"\n${at.map(([k, v]) => (/["\\]/.test(String(v)) ? `  ${k}={${q(v)}}` : `  ${k}="${v}"`)).join('\n')}\n  size={96}\n/>`;
    if (now.tab === 'HTML') return `<script type="module">import 'blobfolk/element'</script>\n\n<blob-folk\n  character="${now.is}"\n${at.map(([k, v]) => `  ${k}="${String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`).join('\n')}\n  size="96"\n></blob-folk>`;
    if (now.tab === 'JavaScript') return `import { mount } from 'blobfolk'\n\nconst agent = mount(element, {\n  is: '${now.is}',\n${at.map(([k, v]) => `  ${k}: ${q(v)},`).join('\n')}\n  size: 96,\n})`;
    return `import { renderStill } from 'blobfolk'\nimport 'blobfolk/${now.is}'\n\nconst svg = renderStill('${now.is}', {\n${at.map(([k, v]) => `  ${k}: ${q(v)},`).join('\n')}\n  size: 32,\n})`;
  };
  const sync = () => {
    const look = { is: now.is, seed: now.seed || undefined, preset: now.preset || undefined, activity: now.activity as Activity, feeling: now.feeling as Feeling } satisfies CharacterOptions;
    actor.update(look);
    if (code) code.textContent = snippet();
    if (sizes) void loadCharacter(now.is).then((d) => sizes.querySelectorAll<HTMLElement>('[data-size]').forEach((s) => { s.innerHTML = renderStill(d, { ...look, size: Number(s.dataset.size) }); }));
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-set],button[data-gesture],button[data-random]');
    if (!b) return;
    if (b.dataset.gesture) { actor.gesture(b.dataset.gesture as Gesture); return; }
    if (b.hasAttribute('data-random')) { now.seed = anyName(); now.preset = ''; if (input) input.value = now.seed; press(one('[data-presets]', root), null); sync(); return; }
    const key = b.dataset.set as keyof typeof now, again = key === 'preset' && now.preset === b.dataset.v;
    now[key] = again ? '' : b.dataset.v!;
    press(b.parentElement, again ? null : b);
    if (key === 'preset') { now.seed = ''; if (input) input.value = ''; }
    if (key === 'is') { root.style.setProperty('--l', b.dataset.l!); root.style.setProperty('--d', b.dataset.d!); }
    sync();
    if (key === 'is') actor.gesture('wave');
  });
  input?.addEventListener('input', () => { now.seed = input.value; now.preset = ''; press(one('[data-presets]', root), null); sync(); });
  sync();
}

all('.c').forEach(wake);
all('[data-stage]').forEach(stage);

// One name for everybody (home), one activity for everybody (gallery)
const name = one<HTMLInputElement>('#name');
const rename = () => all('.names .c').forEach((el) => handles.get(el)!.update({ seed: name!.value || undefined }));
name?.addEventListener('input', rename);
one('#surprise')?.addEventListener('click', () => { name!.value = anyName(); rename(); });
all('[data-everyone]').forEach((b) => b.addEventListener('click', () => { press(b.parentElement, b); all('.grid .c').forEach((el) => handles.get(el)!.update({ activity: b.dataset.everyone as Activity })); }));
all('.card').forEach((card) => { const c = one('.c', card); if (c) card.addEventListener('pointerenter', () => handles.get(c)!.gesture('wave')); });
all('[data-play]').forEach((b) => b.addEventListener('click', () => (one('#player') as unknown as { gesture(n: Gesture): void }).gesture(b.dataset.play as Gesture)));

all('.code').forEach((box) => {
  const b = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Copy' });
  b.addEventListener('click', () => navigator.clipboard.writeText(one('code', box)!.textContent!.trimEnd()).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select it'; }).then(() => setTimeout(() => { b.textContent = 'Copy'; }, 1600)));
  box.append(b);
});
const theme = one('.theme')!, root = document.documentElement;
const label = () => { theme.textContent = root.dataset.theme === 'dark' ? 'Light' : 'Dark'; };
theme.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private window */ } label(); });
theme.hidden = false; label();
const crowd = one('#community');
if (crowd) void import('./community').then((m) => m.community(crowd));
