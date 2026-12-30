import { getCharacter, type CharacterSource } from './define';
import { createLook, hash, type LookOptions } from './look';
import type { Colors } from './engine';
import { BLEED } from './glsl';
import type { Activity, CharacterDefinition, Feeling, Look } from './types';

export interface StillOptions extends LookOptions {
  activity?: Activity; feeling?: Feeling;
  /** Pixels. Written as width and height. Leave it out to fill the container. */
  size?: number;
  colors?: Partial<Colors>;
  /** Text for screen readers. Without it the drawing is decorative. */
  label?: string;
}
export const lookColors = (look: Look, over?: Partial<Colors>): Colors => {
  const p = look.palette, out: Colors = { a: p.a, b: p.b, c: p.c, ink: p.ink ?? '#16151c' };
  for (const k of ['a', 'b', 'c', 'ink'] as const) if (over?.[k] && /^#[0-9a-f]{6}$/i.test(over[k])) out[k] = over[k];
  return out;
};
const escape = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export function stillFrom(def: CharacterDefinition, look: Look, colors: Colors, o: { activity?: Activity | undefined; feeling?: Feeling | undefined; size?: number | undefined; label?: string | undefined; unique?: string | undefined } = {}): string {
  const activity = o.activity ?? 'idle', feeling = o.feeling ?? 'neutral', tiny = o.size !== undefined && o.size <= 24;
  const uid = `bf${hash([def.id, look.seed, activity, feeling, tiny, ...Object.values(colors), ...Object.values(look.traits)].join('|')).toString(36)}${o.unique ?? ''}`;
  const size = o.size === undefined ? 'width="100%" height="100%"' : `width="${o.size}" height="${o.size}"`;
  const a11y = o.label ? `role="img" aria-label="${escape(o.label)}"` : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${size} overflow="visible" display="block" ${a11y}>${def.still({ look, colors, traits: look.traits, activity, feeling, tiny, uid })}</svg>`;
}

/** The picture covers the whole stage, like the live canvas. */
export const STAGE = `position:absolute;left:${(1 - BLEED) * 50}%;top:${(1 - BLEED) * 50}%;width:${BLEED * 100}%;height:${BLEED * 100}%;max-width:none;pointer-events:none`;
/** A picture the app made before with `snapshot()`. */
export const pictureFrom = (url: string) => `<img alt="" draggable="false" src="${escape(url)}" style="${STAGE}">`;

/** The character as an SVG string: for servers, email, social cards, favicons and logos. */
export function renderStill(is: CharacterSource, options: StillOptions = {}): string {
  const def = getCharacter(is);
  if (!def) throw new Error(`blobfolk: "${is}" is not loaded. Import its file first, for example: import 'blobfolk/${is}'`);
  const look = createLook(def, options);
  return stillFrom(def, look, lookColors(look, options.colors), options);
}

/** Colours for the interface around a character. */
export function describe(is: CharacterSource, options: LookOptions = {}) {
  const def = getCharacter(is);
  if (!def) throw new Error(`blobfolk: "${is}" is not loaded`);
  const look = createLook(def, options), { a, b, c, accent, glow, surface } = look.palette;
  return { name: def.name, material: def.material, palette: look.palette.name, colors: { a, b, c }, accent, glow, surface, traits: look.traits };
}
