import { Actor, type Goal } from './actor';
import { toHex } from './color';
import { getCharacter, loadCharacter, type CharacterSource } from './define';
import { engine, type Client, type Colors, type Job } from './engine';
import { BLEED } from './glsl';
import { createLook, type LookOptions } from './look';
import { lookColors, stillFrom } from './still';
import type { Activity, CharacterDefinition, Feeling, Gesture, Look } from './types';

export type Gaze = 'pointer' | 'none' | Element | { x: number; y: number } | null;
export interface CharacterOptions extends LookOptions {
  is: CharacterSource;
  activity?: Activity;
  feeling?: Feeling;
  /** Pixels. Leave it out to fill the element. */
  size?: number;
  /** What it looks at. Default: the pointer. `{x, y}` go from -1 to 1. */
  gaze?: Gaze;
  /** Loudness from 0 to 1 while speaking, or a function that returns it. Without it, it improvises. */
  voice?: number | (() => number);
  /** Any CSS colour, `var(--x)` included. The CSS variables --blob-a, --blob-b, --blob-c and --blob-ink also work. */
  colors?: Partial<Colors>;
  /** `auto` moves unless the person asked for less motion. `still` never does. `hover` only under the pointer. */
  motion?: 'auto' | 'still' | 'hover' | 'always';
  /** Text for screen readers. `true` writes the state. Without it the character is decorative. */
  label?: string | boolean;
}
export interface CharacterHandle {
  update(patch: Partial<CharacterOptions>): void;
  gesture(name: Gesture): void;
  readonly look: Look | null;
  destroy(): void;
}

export const ACTIVITY_LABELS: Record<Activity, string> = { idle: 'ready', listening: 'listening', thinking: 'thinking', speaking: 'speaking', working: 'working', waiting: 'waiting for you', done: 'finished', failed: 'something went wrong' };
export const labelFor = (label: string | boolean | undefined, activity: Activity = 'idle'): string | undefined => (label === true ? ACTIVITY_LABELS[activity] : label || undefined);

const pointer = { x: 0, y: 0, seen: false };
let shared = false, reduced: MediaQueryList | null = null;
const mounted = new Set<() => void>();
function listen() {
  if (shared) return;
  shared = true;
  addEventListener('pointermove', (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.seen = true; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { pointer.seen = false; });
  reduced = matchMedia('(prefers-reduced-motion: reduce)');
  reduced.addEventListener('change', () => mounted.forEach((f) => f()));
}

let probe: CanvasRenderingContext2D | null = null;
/** Any CSS colour to #rrggbb, using the browser itself. */
function resolveColor(css: string, el: Element): string | undefined {
  const name = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/.exec(css.trim());
  const text = name ? getComputedStyle(el).getPropertyValue(name[1]!).trim() || name[2] || '' : css.trim();
  if (!text) return undefined;
  if (/^#[0-9a-f]{6}$/i.test(text)) return text;
  if (text.startsWith('var(')) return resolveColor(text, el);
  if (typeof CSS !== 'undefined' && !CSS.supports('color', text)) return undefined;
  probe ??= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  if (!probe) return undefined;
  probe.clearRect(0, 0, 1, 1); probe.fillStyle = text; probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return toHex([r! / 255, g! / 255, b! / 255]);
}

/** Puts a living character inside an element. This is what the React component and the custom element use. */
export function mount(host: HTMLElement, initial: CharacterOptions): CharacterHandle {
  listen();
  let o: CharacterOptions = { ...initial }, def: CharacterDefinition | undefined, look: Look | null = null, actor: Actor | null = null, colors: Colors | null = null;
  let dead = false, hovered = false, box: DOMRect | null = null, lookKey = '', workTimer = 0, shown: Activity = o.activity ?? 'idle', stillKey = '';
  const own = !host.querySelector('[data-blobfolk-still]');
  const still = host.querySelector<HTMLElement>('[data-blobfolk-still]') ?? document.createElement('span');
  if (own) { still.setAttribute('data-blobfolk-still', ''); still.style.cssText = 'display:block;width:100%;height:100%'; host.append(still); }
  const canvas = document.createElement('canvas'), target = canvas.getContext('2d');
  canvas.setAttribute('aria-hidden', 'true');
  const edge = `${((1 - BLEED) / 2) * 100}%`;
  canvas.style.cssText = `position:absolute;left:${edge};top:${edge};width:${BLEED * 100}%;height:${BLEED * 100}%;max-width:none;pointer-events:none;opacity:0`;
  if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
  if (own && getComputedStyle(host).display === 'inline') host.style.display = 'inline-block';
  host.append(canvas);

  const calm = () => o.motion === 'still' || (o.motion !== 'always' && !!reduced?.matches);
  const goal = (now: DOMRect): Goal | null => {
    const g = o.gaze === undefined ? 'pointer' : o.gaze;
    if (g === 'none' || g === null) return null;
    let x: number, y: number;
    if (g === 'pointer') { if (!pointer.seen) return null; ({ x, y } = pointer); }
    else if ('getBoundingClientRect' in g) { if (!g.isConnected) return null; const r = g.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    else return g;
    const dx = x - (now.left + now.width / 2), dy = now.top + now.height / 2 - y, far = Math.hypot(dx, dy), k = 1 / (far + now.width * 0.9 + 40);
    return { x: dx * k, y: dy * k };
  };
  const pixels = (quality: number) => Math.max(16, Math.min(1400, Math.round((client.size * BLEED * Math.min(devicePixelRatio || 1, 2) * (client.size > 90 ? quality : 1)) / 2) * 2));

  const client: Client = {
    size: 0, visible: false, fps: 60, last: 0,
    tick(_now, dt, quality) {
      if (!def || !actor || !colors || !look || !target || client.size < 1 || !engine.ready(def)) return null;
      box = host.getBoundingClientRect();
      const v = typeof o.voice === 'function' ? o.voice() : o.voice;
      actor.voice = v ?? null;
      return { def, look, colors, frame: actor.step(dt, goal(box)), pixels: pixels(quality), target };
    },
    drawn() { reveal(true); if (o.motion === 'hover' && !hovered && !actor?.busy) client.fps = 0; },
  };
  let live = false;
  const reveal = (on: boolean) => { if (on !== live) { live = on; canvas.style.opacity = on ? '1' : '0'; still.style.visibility = on ? 'hidden' : ''; } };

  /** One frame without movement. Used for reduced motion, when WebGL is there but motion is not wanted. */
  const pose = () => {
    if (!def || !look || !colors || !target || client.size < 1 || !client.visible) return;
    if (!engine.available) return;
    if (!engine.ready(def)) { setTimeout(() => { if (!dead) pose(); }, 60); return; }
    const a = new Actor(def, look); a.activity = shown; a.feeling = o.feeling ?? 'neutral';
    engine.render([{ def, look, colors, frame: a.poster(), pixels: pixels(1), target }]);
    reveal(true);
  };
  const refresh = () => {
    if (dead || !def || !look) return;
    if (calm()) { client.fps = 0; engine.remove(client); pose(); return; }
    const top = client.size <= 48 ? 24 : client.size <= 120 ? 40 : 60;
    client.fps = o.motion === 'hover' && !hovered && live ? 0 : Math.min(top, def.steps ?? 60);
    if (engine.available) engine.add(client);
  };
  const drawStill = () => {
    if (!own || !def || !look || !colors) return;
    const key = [def.id, lookKey, shown, o.feeling, o.size, JSON.stringify(colors)].join('|');
    if (key === stillKey) return;
    stillKey = key;
    still.innerHTML = stillFrom(def, look, colors, { activity: shown, feeling: o.feeling, size: o.size });
  };
  const apply = () => {
    if (dead) return;
    if (o.size !== undefined && own) { host.style.width = host.style.height = `${o.size}px`; }
    if (own) {
      const text = labelFor(o.label, shown);
      if (text) { host.setAttribute('role', 'img'); host.setAttribute('aria-label', text); host.removeAttribute('aria-hidden'); } else { host.removeAttribute('role'); host.removeAttribute('aria-label'); host.setAttribute('aria-hidden', 'true'); }
    }
    if (!def) return;
    const key = JSON.stringify([def.id, o.seed, o.preset, o.palette, o.traits]);
    if (key !== lookKey || !look) { lookKey = key; look = createLook(def, o); const time = actor?.time; actor = new Actor(def, look); actor.set(shown, o.feeling ?? 'neutral'); if (time) actor.time = time; }
    const css = getComputedStyle(host), over: Partial<Colors> = {};
    for (const k of ['a', 'b', 'c', 'ink'] as const) { const raw = o.colors?.[k] ?? css.getPropertyValue(`--blob-${k}`), c = raw && resolveColor(raw, host); if (c) over[k] = c; }
    colors = lookColors(look, over);
    actor!.set(shown, o.feeling ?? 'neutral');
    drawStill(); refresh();
  };

  const seen = new IntersectionObserver((e) => { client.visible = e[e.length - 1]!.isIntersecting; if (client.visible) { client.last = 0; engine.wake(); if (calm()) pose(); } }, { rootMargin: '80px' });
  const measured = new ResizeObserver(() => { const r = host.getBoundingClientRect(), was = client.size; client.size = host.clientWidth || r.width; if (was !== client.size) refresh(); });
  const enter = () => { hovered = true; if (o.motion === 'hover') { refresh(); engine.wake(); } }, leave = () => { hovered = false; };
  host.addEventListener('pointerenter', enter); host.addEventListener('pointerleave', leave);
  client.size = host.clientWidth; seen.observe(host); measured.observe(host); mounted.add(refresh);

  const find = () => {
    const want = o.is; def = getCharacter(want); look = null;
    if (def) apply();
    else { reveal(false); apply(); loadCharacter(want).then((d) => { if (!dead && o.is === want) { def = d; apply(); } }, (e: unknown) => console.error(e)); }
  };
  find();

  return {
    update(patch) {
      const before = o; o = { ...o, ...patch };
      const next = o.activity ?? 'idle';
      clearTimeout(workTimer);
      // A tool call shorter than this would only flicker.
      if (next === 'working' && shown !== 'working') workTimer = window.setTimeout(() => { shown = 'working'; apply(); }, 250);
      else shown = next;
      if (o.is !== before.is) find(); else apply();
      engine.wake();
    },
    gesture(name) { if (calm()) return; actor?.play(name); refresh(); if (actor?.busy && client.fps === 0) client.fps = 60; engine.wake(); },
    get look() { return look; },
    destroy() { dead = true; clearTimeout(workTimer); engine.remove(client); mounted.delete(refresh); seen.disconnect(); measured.disconnect(); host.removeEventListener('pointerenter', enter); host.removeEventListener('pointerleave', leave); canvas.remove(); still.style.visibility = ''; if (own) still.remove(); },
  };
}
