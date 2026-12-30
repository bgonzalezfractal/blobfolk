// A made-up community with 50,000 messages and 10,000 members. Only the rows on screen exist.
import { mount, mountName, prepare, type CharacterHandle, type NameHandle } from '../src/index';

const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Fran', 'Gabi', 'Hugo', 'Inés', 'Joel', 'Kira', 'Leo', 'Mara', 'Nico', 'Olga', 'Pau'], LAST = ['Vega', 'Luna', 'Ríos', 'Soto', 'Mar', 'Paz', 'Cruz', 'Roca', 'Sol', 'Prado', 'Nieve'];
const SAY = ['The new build works on my side.', 'Can someone look at this before lunch?', 'Thanks, that fixed it!', 'I like the second one more.', 'Who is coming on Saturday?', 'I moved the notes to the shared folder.', 'Good morning, everyone.', 'It was the cache. It is always the cache.', 'Let me try it and tell you.', 'That colour is perfect.', 'See you there.', 'I wrote the steps in the thread.'];
const BORDERS = ['hiedra', 'cometa', 'trenza'];
const person = (i: number) => ({ id: `member-${i}`, name: `${FIRST[i % 16]} ${LAST[(i * 7) % 11]}`, hue: (i * 47) % 360, border: BORDERS[(i * 5) % 3]! });
type Person = ReturnType<typeof person>;
const h = (tag: string, cls: string, ...kids: (Node | string)[]) => { const e = document.createElement(tag); e.className = cls; e.append(...kids); return e; };

export function community(root: HTMLElement) {
  const only = { border: '' }, rows = new Set<{ b: CharacterHandle; p: Person }>();
  function row(p: Person, text?: string) {
    const over = h('span', 'over'), photo = h('span', 'photo', p.name[0]!), name = h('span', 'name', p.name), el = h('div', 'row', h('span', 'face', photo, over), h('div', 'words', name, ...(text ? [h('p', '', text)] : [])));
    photo.style.background = `hsl(${p.hue} 42% 46%)`;
    return { el, start: () => {
      const b = mount(over, { is: only.border || p.border, seed: p.id, motion: 'hover', trigger: '.row', gaze: 'none', size: 40 }), n: NameHandle = mountName(name, { seed: p.id, trigger: '.row' }), item = { b, p };
      rows.add(item); return () => { rows.delete(item); b.destroy(); n.destroy(); };
    } };
  }
  function list(box: HTMLElement, count: number, height: number, make: (i: number) => ReturnType<typeof row>) {
    const inner = box.firstElementChild as HTMLElement, on = new Map<number, { el: HTMLElement; stop(): void }>();
    inner.style.height = `${count * height}px`;
    const draw = () => {
      const from = Math.max(0, Math.floor(box.scrollTop / height) - 4), to = Math.min(count, Math.ceil((box.scrollTop + box.clientHeight) / height) + 4);
      for (const [i, r] of on) if (i < from || i >= to) { r.stop(); r.el.remove(); on.delete(i); }
      for (let i = from; i < to; i++) if (!on.has(i)) { const { el, start } = make(i); el.style.top = `${i * height}px`; inner.append(el); on.set(i, { el, stop: start() }); }
    };
    box.addEventListener('scroll', draw, { passive: true }); new ResizeObserver(draw).observe(box);
  }
  void prepare(...BORDERS);
  list(root.querySelector('.messages')!, 50000, 72, (i) => row(person((i * 7919) % 9973), SAY[(i * 5 + (i >> 3)) % SAY.length]));
  list(root.querySelector('.members')!, 10000, 56, (i) => row(person(i)));

  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button[data-border],button[data-speak]');
    if (!b) return;
    if (b.dataset.speak !== undefined) {
      const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on));
      rows.forEach((r) => r.b.update({ active: on || undefined, activity: on ? 'speaking' : 'idle' })); return;
    }
    only.border = b.dataset.border!; b.parentElement!.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    rows.forEach((r) => r.b.update({ is: only.border || r.p.border }));
  });
}
