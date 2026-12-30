import { watchHover, type Trigger } from './hover';
import { hash } from './look';

// One pair for every name on the page
let asks: { calm: MediaQueryList; plain: MediaQueryList } | null = null;
const media = () => (asks ??= { calm: matchMedia('(prefers-reduced-motion: reduce)'), plain: matchMedia('(forced-colors: active)') });

export interface NameOptions {
  /** The same seed gives the same colours and the same movement. */
  seed?: string;
  /** Two or more CSS colours, to match a border or a brand. */
  colors?: readonly string[];
  /** `flow`: the colours travel. `shine`: a light crosses it. Default: from the seed. */
  effect?: 'flow' | 'shine';
  /** Default `hover`. */
  motion?: 'hover' | 'auto' | 'still';
  trigger?: Trigger;
  active?: boolean;
}
export interface NameHandle { update(patch: Partial<NameOptions>): void; destroy(): void }

/** Leans every colour towards the colour of the text around it, so it can be read on light and on dark. */
const legible = (c: string) => `color-mix(in oklab, ${c} 68%, currentColor)`;
function plan(o: NameOptions) {
  const n = hash(`${o.seed ?? ''}\u0000name`), hue = n % 360, far = 40 + ((n >>> 9) % 90), effect = o.effect ?? ((n >>> 17) % 3 ? 'flow' : 'shine');
  const colors = o.colors?.length ? o.colors : [0, 1, 2].map((i) => `oklch(0.68 0.19 ${(hue + (far * i) / 2) % 360})`);
  const c = colors.map(legible), angle = 90 + ((n >>> 20) % 5) * 8 - 16;
  return {
    image: effect === 'flow' ? `linear-gradient(${angle}deg, ${[...c, c[0]].join(', ')})` : `linear-gradient(${angle + 15}deg, ${c[0]} 40%, color-mix(in oklab, ${colors[1 % colors.length]} 45%, white) 50%, ${c[0]} 60%)`,
    width: effect === 'flow' ? 200 : 300, seconds: (effect === 'flow' ? 2.4 : 1.8) + ((n >>> 24) % 8) / 10,
  };
}
/** The look at rest. Used by React on the server too. */
export function nameStyle(o: NameOptions): Record<string, string> {
  const p = plan(o);
  return { backgroundImage: p.image, backgroundSize: `${p.width}% 100%`, backgroundPosition: '0% 0', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' };
}

/** Colours a name, and moves it on hover. Plain CSS: no canvas, no WebGL. */
export function mountName(el: HTMLElement, initial: NameOptions = {}): NameHandle {
  let o = { ...initial }, moving: Animation | null = null, hover: ReturnType<typeof watchHover> | null = null, over = false, style = '';
  const { calm, plain } = media();
  const go = () => {
    const on = !calm.matches && o.motion !== 'still' && (o.motion === 'auto' || (o.active ?? over));
    if (on && (!moving || moving.playState === 'finished')) {
      const p = plan(o), step = (p.width / (p.width - 100)) * 100;
      moving = el.animate([{ backgroundPosition: `${step}% 0` }, { backgroundPosition: '0% 0' }], { duration: p.seconds * 1000, iterations: Infinity, easing: `steps(${Math.round(p.seconds * 30)})` });
    } else if (on) moving!.effect!.updateTiming({ iterations: Infinity });
    // Ends this round, so it stops where it began
    else if (moving?.playState === 'running') moving.effect!.updateTiming({ iterations: Math.floor(moving.effect!.getComputedTiming().currentIteration ?? 0) + 1 });
  };
  const draw = () => {
    const s = plain.matches ? {} : nameStyle(o), key = JSON.stringify(s);
    if (key !== style) { style = key; moving?.cancel(); moving = null; Object.assign(el.style, { backgroundImage: '', WebkitTextFillColor: '' }, s); }
    go();
  };
  const listen = () => { hover?.stop(); over = false; hover = o.motion === undefined || o.motion === 'hover' ? watchHover(el, o.trigger, (on) => { over = on; go(); }) : null; };
  listen(); draw(); calm.addEventListener('change', go); plain.addEventListener('change', draw);
  return {
    update(patch) { const was = o; o = { ...o, ...patch }; if (was.trigger !== o.trigger || was.motion !== o.motion) listen(); draw(); },
    destroy() { hover?.stop(); moving?.cancel(); calm.removeEventListener('change', go); plain.removeEventListener('change', draw); },
  };
}
