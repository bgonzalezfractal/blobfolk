import { rotateHue } from './color';
import type { CharacterDefinition, Look, Palette } from './types';

/** FNV-1a with a final scramble: close names give far results. */
export function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
/** One number 0..1 per question, so adding a trait never changes the others. */
const pick = (seed: string, question: string) => hash(`${seed}\u0000${question}`) / 4294967296;

export interface LookOptions {
  seed?: string;
  preset?: string;
  /** A palette name, or a whole palette. */
  palette?: string | Palette;
  traits?: Readonly<Record<string, number>>;
}

/** Decides everything about one individual. The same seed always gives the same look. */
export function createLook(def: CharacterDefinition, options: LookOptions = {}): Look {
  const seed = options.seed ?? options.preset ?? def.id;
  const preset = options.preset ? def.presets?.[options.preset] : undefined;
  if (options.preset && !preset) throw new Error(`blobfolk: ${def.id} has no preset "${options.preset}". It has: ${Object.keys(def.presets ?? {}).join(', ')}`);
  const named = options.palette ?? preset?.palette;
  let palette: Palette;
  if (typeof named === 'object') palette = named;
  else if (named) {
    const found = def.palettes.find((p) => p.name === named);
    if (!found) throw new Error(`blobfolk: ${def.id} has no palette "${named}". It has: ${def.palettes.map((p) => p.name).join(', ')}`);
    palette = found;
  } else if (options.seed === undefined) palette = def.palettes[0]!;
  else {
    palette = def.palettes[Math.floor(pick(seed, 'palette') * def.palettes.length)]!;
    const shift = (pick(seed, 'hue') - 0.5) * 14;
    const r = (c: string) => rotateHue(c, shift);
    palette = { ...palette, a: r(palette.a), b: r(palette.b), c: r(palette.c), accent: r(palette.accent), glow: r(palette.glow) };
  }
  const traits: Record<string, number> = {};
  for (const [name, trait] of Object.entries(def.traits)) {
    const given = options.traits?.[name] ?? preset?.traits?.[name];
    const k = options.seed === undefined && options.preset === undefined ? null : pick(seed, name);
    if (given !== undefined) traits[name] = given;
    else if ('range' in trait) traits[name] = trait.range[0] + (trait.range[1] - trait.range[0]) * (k ?? 0.5);
    else traits[name] = k === null ? trait.choices[0]! : trait.choices[Math.floor(k * trait.choices.length)]!;
  }
  return { character: def.id, seed, palette, traits, tempo: 0.85 + pick(seed, 'tempo') * 0.35, energy: 0.8 + pick(seed, 'energy') * 0.4, phase: pick(seed, 'phase') * 100 };
}
