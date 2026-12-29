import { getCharacter, loadCharacter, mount, renderStill, engine, createLook, ACTIVITIES, FEELINGS, GESTURES, type Activity, type CharacterDefinition, type CharacterHandle, type CharacterOptions, type Feeling } from '../src/index';
import css from './style';
import { THEMES } from './themes';
export * from '../src/index';
export { audit, sheet } from './check';

const BUILT_IN = ['ronda', 'gota', 'chispa', 'tilde', 'pila', 'nube', 'pliego'];
type Child = Node | string | null | undefined | false;
const h = (tag: string, props: Record<string, unknown> = {}, ...children: Child[]): HTMLElement => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v as EventListener);
    else if (k === 'style') e.style.cssText = v as string;
    else e.setAttribute(k, v === true ? '' : String(v));
  }
  e.append(...children.filter((c): c is Node | string => !!c));
  return e;
};
const says: Record<Activity, string> = { idle: 'idle', listening: 'listening', thinking: 'thinking', speaking: 'speaking', working: 'working', waiting: 'needs you', done: 'done', failed: 'failed' };
const names = ['ana-research', 'support-bot', 'garden-helper', 'invoices', 'night-watch', 'translator', 'code-review', 'librarian', 'scheduler', 'recipes', 'field-notes', 'archivist', 'mentor', 'data-cleaner', 'welcome-desk', 'cartographer', 'proofreader', 'weather', 'budget', 'moderator', 'tutor', 'dispatcher', 'curator', 'watchtower'];
const seat = (o: CharacterOptions, cls = ''): { el: HTMLElement; c: CharacterHandle } => { const el = h('div', { class: `seat ${cls}` }); const c = mount(el, o); return { el, c }; };

export async function showcase(given: (CharacterDefinition | undefined)[] = []): Promise<void> {
  const root = document.getElementById('app')!;
  document.head.append(h('style', {}, css));
  for (const d of given) if (!d?.id) throw new Error('A character file must have a default export made with defineCharacter()');
  if (!given.length) await Promise.all(BUILT_IN.map((id) => loadCharacter(id)));
  const defs = given.length ? (given as CharacterDefinition[]) : BUILT_IN.map((id) => getCharacter(id)!).filter(Boolean);
  const official = !given.length;

  // ---- the line-up: each one on its own ground
  let current = defs[0]!;
  const lineup = h('div', { class: 'lineup' }, ...defs.map((d) => {
    const p = d.palettes[0]!, { el, c } = seat({ is: d });
    const col = h('button', { class: 'ground', style: `--l:${p.surface.light};--d:${p.surface.dark};--accent:${p.accent}`, onclick: () => { choose(d); stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, onpointerenter: () => c.gesture('wave') },
      el, h('span', { class: 'who' }, h('strong', {}, d.name), h('span', {}, d.material)));
    return col;
  }));

  // ---- the stage: one character, every control
  const state: { seed: string; preset: string; activity: Activity; feeling: Feeling; size: number; tab: string } = { seed: '', preset: '', activity: 'idle', feeling: 'neutral', size: innerWidth < 820 ? 240 : 340, tab: 'React' };
  const actor = h('div', { class: 'actor' }), big = seat({ is: current, size: state.size });
  actor.append(big.el);
  const stills = h('div', { class: 'stills' }), code = h('code'), facts = h('p', { class: 'facts' });
  const group = <T extends string>(label: string, items: readonly T[], on: (v: T) => void, get: () => T | '', text: (v: T) => string = (v) => v) => {
    const box = h('div', { class: 'choices', role: 'group', 'aria-label': label });
    const draw = () => box.replaceChildren(...items.map((v) => h('button', { 'aria-pressed': String(get() === v), 'data-v': v, onclick: () => { on(v); sync(); } }, text(v))));
    return { el: h('div', { class: 'field' }, h('h3', {}, label), box), draw };
  };
  const who = group('Character', defs.map((d) => d.id), (id) => choose(defs.find((d) => d.id === id)!), () => current.id, (id) => defs.find((d) => d.id === id)!.name);
  const acts = group('Activity', ACTIVITIES, (v) => { state.activity = v; }, () => state.activity, (v) => says[v]);
  const feels = group('Feeling', FEELINGS, (v) => { state.feeling = v; }, () => state.feeling);
  const gest = group('Gesture', GESTURES, (v) => big.c.gesture(v), () => '');
  const input = h('input', { type: 'text', placeholder: 'Type any name', 'aria-label': 'Agent name', spellcheck: 'false', autocomplete: 'off', oninput: (e: Event) => { state.seed = (e.target as HTMLInputElement).value; state.preset = ''; sync(); } }) as HTMLInputElement;
  const presets = h('div', { class: 'choices' });
  const size = h('input', { type: 'range', min: '24', max: '420', value: String(state.size), 'aria-label': 'Size in pixels', oninput: (e: Event) => { state.size = Number((e.target as HTMLInputElement).value); sync(); } });
  const tabs = h('div', { class: 'choices' });
  const stage = h('section', { class: 'stage', id: 'stage' },
    h('div', { class: 'view' }, actor, stills),
    h('div', { class: 'panel' },
      defs.length > 1 && who.el, acts.el, feels.el, gest.el,
      h('div', { class: 'field' }, h('h3', {}, 'Name'), h('div', { class: 'row' }, input, h('button', { onclick: () => { state.seed = `${names[Math.floor(Math.random() * names.length)]}-${Math.floor(Math.random() * 90 + 10)}`; state.preset = ''; input.value = state.seed; sync(); } }, 'Surprise me')), facts),
      h('div', { class: 'field' }, h('h3', {}, 'Presets'), presets),
      h('div', { class: 'field' }, h('h3', {}, 'Size'), size),
      h('div', { class: 'field' }, h('div', { class: 'row between' }, h('h3', {}, 'Use it'), tabs), h('pre', {}, code))));
  const picked = (): { seed?: string; preset?: string } => ({ seed: state.seed || undefined, preset: state.preset || undefined });
  function snippet(): string {
    const id = current.id, attrs: [string, string | number][] = [];
    if (state.preset) attrs.push(['preset', state.preset]); if (state.seed) attrs.push(['seed', state.seed]);
    attrs.push(['activity', state.activity]); if (state.feeling !== 'neutral') attrs.push(['feeling', state.feeling]); attrs.push(['size', state.size]);
    const path = official ? `blobfolk/${id}` : `./${id}`;
    if (state.tab === 'React') return `import { Character } from 'blobfolk/react'\nimport '${path}'\n\n<Character\n  is="${id}"\n${attrs.map(([k, v]) => `  ${k}=${typeof v === 'number' ? `{${v}}` : JSON.stringify(v)}`).join('\n')}\n/>`;
    if (state.tab === 'HTML') return `<script type="module">\n  import 'blobfolk/element'\n  import '${path}'\n</script>\n\n<blob-folk\n  character="${id}"\n${attrs.map(([k, v]) => `  ${k}=${JSON.stringify(String(v))}`).join('\n')}\n></blob-folk>`;
    if (state.tab === 'JavaScript') return `import { mount } from 'blobfolk'\nimport '${path}'\n\nconst agent = mount(element, {\n  is: '${id}',\n${attrs.map(([k, v]) => `  ${k}: ${typeof v === 'number' ? v : `'${v}'`},`).join('\n')}\n})\n\nagent.update({ activity: 'done' })\nagent.gesture('celebrate')`;
    return `import { renderStill } from 'blobfolk'\nimport '${path}'\n\n// On the server, in an email, as a favicon\nconst svg = renderStill('${id}', {\n${attrs.filter(([k]) => k !== 'size').map(([k, v]) => `  ${k}: '${v}',`).join('\n')}\n  size: 32,\n})`;
  }
  function sync() {
    const look = createLook(current, picked()), p = look.palette;
    big.c.update({ is: current, ...picked(), activity: state.activity, feeling: state.feeling, size: state.size });
    stage.style.cssText = `--l:${p.surface.light};--d:${p.surface.dark};--accent:${p.accent}`;
    stills.replaceChildren(...[64, 32, 24, 16].map((s) => { const f = h('figure', {}); f.innerHTML = renderStill(current, { ...picked(), activity: state.activity, feeling: state.feeling, size: s }); f.append(h('figcaption', {}, `${s}`)); return f; }));
    facts.textContent = Object.entries(current.traits).filter(([, t]) => 'labels' in t && t.labels).map(([n, t]) => ('labels' in t ? t.labels?.[look.traits[n]!] : '')).concat(p.name).filter(Boolean).join(', ');
    code.textContent = snippet();
    [who, acts, feels, gest].forEach((g) => g.draw());
    presets.replaceChildren(...Object.keys(current.presets ?? {}).map((n) => h('button', { 'aria-pressed': String(state.preset === n), onclick: () => { state.preset = state.preset === n ? '' : n; state.seed = ''; input.value = ''; sync(); } }, n)));
    tabs.replaceChildren(...['React', 'HTML', 'JavaScript', 'Still image'].map((t) => h('button', { 'aria-pressed': String(state.tab === t), onclick: () => { state.tab = t; sync(); } }, t)));
  }
  function choose(d: CharacterDefinition) { current = d; state.preset = ''; sync(); }

  // ---- every activity side by side
  const matrix = h('div', { class: 'matrix' }, ...defs.map((d) => h('div', { class: 'strip', style: `--l:${d.palettes[0]!.surface.light};--d:${d.palettes[0]!.surface.dark}` }, ...ACTIVITIES.map((a) => h('figure', {}, seat({ is: d, activity: a }).el, h('figcaption', {}, says[a]))))));

  // ---- variations
  const families = h('div', { class: 'families' }, ...defs.map((d) => h('div', { class: 'family' },
    h('h3', {}, d.name),
    h('div', { class: 'crowd' },
      ...Object.keys(d.presets ?? {}).map((p) => h('figure', {}, seat({ is: d, preset: p }).el, h('figcaption', {}, h('b', {}, p)))),
      ...names.slice(0, 24 - Object.keys(d.presets ?? {}).length).map((n) => h('figure', {}, seat({ is: d, seed: n }).el, h('figcaption', {}, n)))))));

  // ---- one conversation, told in every theme at once
  const talk = conversation(defs, official);

  // ---- a hundred agents
  const hundred = h('div', { class: 'hundred' }), report = h('p', { class: 'facts', role: 'status' });
  for (let i = 0; i < 100; i++) hundred.append(seat({ is: defs[i % defs.length]!, seed: `agent ${i}`, activity: ACTIVITIES[(i * 7) % 8]! }).el);
  setInterval(() => { const s = engine.stats; report.textContent = s.drawn ? `${s.contexts} WebGL context for ${s.clients} characters on this page. ${Math.round(1000 / s.gap)} frames per second, quality ${Math.round(s.quality * 100)}%.` : `${s.contexts} WebGL context for ${s.clients} characters on this page.`; }, 500);

  const mode = h('button', { class: 'mode', onclick: () => { const dark = document.documentElement.dataset.mode !== 'dark'; document.documentElement.dataset.mode = dark ? 'dark' : 'light'; mode.textContent = dark ? 'Light' : 'Dark'; } }, 'Dark');
  if (matchMedia('(prefers-color-scheme: dark)').matches) mode.click(); else document.documentElement.dataset.mode = 'light';
  const part = (title: string, text: string, ...c: Child[]) => h('section', { class: 'part' }, h('h2', {}, title), text && h('p', { class: 'lead' }, text), ...c);
  root.replaceChildren(
    h('header', {}, h('h1', {}, official ? 'Blobfolk' : defs.map((d) => d.name).join(', ')), h('p', {}, official ? 'Living characters for AI agents, drawn in code.' : 'Your character, in every state.'), mode),
    lineup, stage,
    part('What each one is doing', 'Eight activities. You should know which is which without reading.', matrix),
    part('The same name is always the same one', 'The agent’s name decides colour, proportions, eyes and extras. Presets come first, in bold.', families),
    part(official ? 'In the five themes' : 'In a conversation', 'One conversation drives them all. Answer when it asks.', talk),
    part('A hundred agents', '', hundred, report),
  );
  sync();
}

const STEPS: { activity: Activity; feeling?: Feeling; text?: string; wait: number }[] = [
  { activity: 'listening', wait: 2600 }, { activity: 'thinking', feeling: 'curious', wait: 3600 }, { activity: 'working', wait: 4200 }, { activity: 'waiting', wait: 0 }, { activity: 'working', wait: 2800 }, { activity: 'speaking', wait: 3600 }, { activity: 'done', wait: 5200 }, { activity: 'idle', wait: 2400 },
];
const LINES: Record<Activity, string> = { idle: 'Ready when you are.', listening: 'Listening…', thinking: 'Looking at the calendar and the member list.', working: 'Preparing 42 invitations.', waiting: 'Send the invitation to 42 people?', speaking: 'Everyone has the date, the address and what to bring.', done: 'Sent. 42 invitations are on their way.', failed: 'The mail server did not answer. Nothing was sent.' };

function conversation(defs: CharacterDefinition[], official: boolean): HTMLElement {
  const cards = THEMES.slice(0, official ? 5 : 2).map((t) => {
    const d = (official && defs.find((x) => x.id === t.character)) || defs[0]!, name = h('b', {}, d.name), { el, c } = seat({ is: d, activity: 'idle' });
    const line = h('p', { class: 'line', 'aria-live': 'off' }), yes = h('button', { class: 'yes', onclick: () => go(4) }, 'Send'), no = h('button', { class: 'no', onclick: () => refuse() }, 'Not now'), ask = h('div', { class: 'ask' }, yes, no);
    return { c, line, ask, name, d, el: h('article', { class: `theme ${t.id}`, style: t.css }, h('span', { class: 'tag' }, t.name), h('p', { class: 'mine' }, 'Invite everyone to Saturday’s workshop'), h('div', { class: 'agent' }, el, h('div', { class: 'say' }, name, line, ask))) };
  });
  let timer = 0;
  const recast = () => cards.forEach((k) => { k.d = defs[(defs.indexOf(k.d) + 1) % defs.length]!; k.name.textContent = k.d.name; k.c.update({ is: k.d }); });
  const show = (a: Activity, f: Feeling = 'neutral') => cards.forEach((k) => { k.c.update({ activity: a, feeling: f }); k.line.textContent = LINES[a]; k.ask.hidden = a !== 'waiting'; });
  function go(i: number) { clearTimeout(timer); const s = STEPS[i % STEPS.length]!; show(s.activity, s.feeling); if (s.wait) timer = window.setTimeout(() => go(i + 1), s.wait); }
  function refuse() { clearTimeout(timer); show('idle'); cards.forEach((k) => { k.line.textContent = 'All right, I kept it as a draft.'; k.c.gesture('nod'); }); timer = window.setTimeout(() => go(0), 4000); }
  go(0);
  return h('div', {}, h('div', { class: 'themes' }, ...cards.map((k) => k.el)), h('div', { class: 'choices' }, h('button', { onclick: () => go(0) }, 'Start again'), official && h('button', { onclick: () => recast() }, 'Change who is where'), h('button', { onclick: () => { clearTimeout(timer); show('failed'); } }, 'Make it fail')));
}
