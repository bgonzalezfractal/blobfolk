import './builtins';
import { mountName, type NameHandle, type NameOptions } from './name';
import { mount, type CharacterHandle, type CharacterOptions } from './mount';
import type { Activity, Feeling, Gesture } from './types';

const ATTRIBUTES = ['character', 'seed', 'preset', 'palette', 'activity', 'feeling', 'size', 'gaze', 'motion', 'label', 'voice', 'trigger', 'active', 'picture', 'corner'] as const;
const Base = (typeof HTMLElement === 'undefined' ? class {} : HTMLElement) as typeof HTMLElement;

/** `<blob-folk character="gota" seed="my-agent" activity="thinking" size="96"></blob-folk>` */
export class BlobFolk extends Base {
  static observedAttributes = ATTRIBUTES;
  private handle: CharacterHandle | null = null;
  private options(): CharacterOptions {
    const a = (n: string) => this.getAttribute(n) ?? undefined, gaze = a('gaze'), label = a('label'), num = (n: string) => (a(n) === undefined ? undefined : Number(a(n)));
    return {
      is: a('character') ?? 'gota', seed: a('seed'), preset: a('preset'), palette: a('palette'), activity: a('activity') as Activity | undefined, feeling: a('feeling') as Feeling | undefined,
      size: num('size'), voice: num('voice'), trigger: a('trigger'), active: a('active') === undefined ? undefined : a('active') !== 'false', picture: a('picture'), traits: a('corner') === undefined ? undefined : { corner: num('corner')! }, motion: a('motion') as CharacterOptions['motion'], label: label === '' ? true : label,
      gaze: gaze === undefined || gaze === 'pointer' || gaze === 'none' ? gaze : document.querySelector(gaze),
    };
  }
  connectedCallback() { if (!this.style.display) this.style.display = 'inline-block'; this.handle = mount(this, this.options()); }
  disconnectedCallback() { this.handle?.destroy(); this.handle = null; }
  attributeChangedCallback() { this.handle?.update(this.options()); }
  gesture(name: Gesture) { this.handle?.gesture(name); }
}
if (typeof customElements !== 'undefined' && !customElements.get('blob-folk')) customElements.define('blob-folk', BlobFolk);

/** `<blob-name seed="ana" trigger=".row">Ana</blob-name>` */
export class BlobName extends Base {
  static observedAttributes = ['seed', 'colors', 'effect', 'motion', 'trigger', 'active'];
  private handle: NameHandle | null = null;
  private options(): NameOptions {
    const a = (n: string) => this.getAttribute(n) ?? undefined;
    return { seed: a('seed') ?? this.textContent ?? '', colors: a('colors')?.split(/[\s,]+(?=#)/), effect: a('effect') as NameOptions['effect'], motion: a('motion') as NameOptions['motion'], trigger: a('trigger'), active: a('active') === undefined ? undefined : a('active') !== 'false' };
  }
  connectedCallback() { this.handle = mountName(this, this.options()); }
  disconnectedCallback() { this.handle?.destroy(); this.handle = null; }
  attributeChangedCallback() { this.handle?.update(this.options()); }
}
if (typeof customElements !== 'undefined' && !customElements.get('blob-name')) customElements.define('blob-name', BlobName);
