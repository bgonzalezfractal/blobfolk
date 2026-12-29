import './builtins';
import { mount, type CharacterHandle, type CharacterOptions } from './mount';
import type { Activity, Feeling, Gesture } from './types';

const ATTRIBUTES = ['character', 'seed', 'preset', 'palette', 'activity', 'feeling', 'size', 'gaze', 'motion', 'label', 'voice'] as const;
const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;

/** `<blob-folk character="gota" seed="my-agent" activity="thinking" size="96"></blob-folk>` */
export class BlobFolk extends Base {
  static observedAttributes = ATTRIBUTES;
  private handle: CharacterHandle | null = null;
  private options(): CharacterOptions {
    const a = (n: string) => this.getAttribute(n) ?? undefined, gaze = a('gaze'), label = a('label'), num = (n: string) => (a(n) === undefined ? undefined : Number(a(n)));
    return {
      is: a('character') ?? 'gota', seed: a('seed'), preset: a('preset'), palette: a('palette'), activity: a('activity') as Activity | undefined, feeling: a('feeling') as Feeling | undefined,
      size: num('size'), voice: num('voice'), motion: a('motion') as CharacterOptions['motion'], label: label === '' ? true : label,
      gaze: gaze === undefined || gaze === 'pointer' || gaze === 'none' ? gaze : document.querySelector(gaze),
    };
  }
  connectedCallback() { if (!this.style.display) this.style.display = 'inline-block'; this.handle = mount(this, this.options()); }
  disconnectedCallback() { this.handle?.destroy(); this.handle = null; }
  attributeChangedCallback() { this.handle?.update(this.options()); }
  gesture(name: Gesture) { this.handle?.gesture(name); }
}
if (typeof customElements !== 'undefined' && !customElements.get('blob-folk')) customElements.define('blob-folk', BlobFolk);
