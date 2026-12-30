import { RESERVED } from './glsl';
import { ACTIVITIES, CHANNELS, FEELINGS, GESTURES, type CharacterDefinition } from './types';

export type CharacterSource = CharacterDefinition | string;
type Loader = () => Promise<unknown>;
const defined = new Map<string, CharacterDefinition>();
const loaders = new Map<string, Loader>(), lazyBorders = new Set<string>();

/**
 * Checks a character and makes it available by name: after this runs, `is="its-id"` works everywhere.
 * All built-in characters go through here too.
 */
export function defineCharacter<const D extends CharacterDefinition>(def: D): D {
  const fail = (why: string): never => { throw new Error(`blobfolk: character "${def.id}": ${why}`); };
  if (!/^[a-z][a-z0-9-]*$/.test(def.id)) fail('the id must be lowercase letters, digits and dashes');
  if (!def.paint && !/vec4\s+character\s*\(\s*vec2/.test(def.shader)) fail('the shader must define `vec4 character(vec2 uv)`');
  if (!def.palettes.length) fail('needs at least one palette');
  for (const p of def.palettes) for (const k of ['a', 'b', 'c', 'accent', 'glow'] as const) if (!/^#[0-9a-f]{6}$/i.test(p[k])) fail(`palette "${p.name}": ${k} must be #rrggbb`);
  for (const a of ACTIVITIES) if (!def.activities[a]) fail(`missing activity "${a}"`);
  for (const f of FEELINGS) if (f !== 'neutral' && !def.feelings[f]) fail(`missing feeling "${f}"`);
  for (const g of GESTURES) if (!def.gestures[g]) fail(`missing gesture "${g}"`);
  for (const n of [...Object.keys(def.params), ...Object.keys(def.traits)]) if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(n) || RESERVED.includes(n)) fail(`"${n}" is not a usable parameter name`);
  for (const n of Object.keys(def.params)) if (n in CHANNELS) fail(`"${n}" is already a shared channel; use it without declaring it`);
  // The middle of every range, so a pose that divides by a trait is tried with real values.
  const traits = Object.fromEntries(Object.entries(def.traits).map(([n, t]) => [n, 'range' in t ? (t.range[0] + t.range[1]) / 2 : t.choices[0]!]));
  const ctx = { time: 0, look: { character: def.id, seed: '', palette: def.palettes[0]!, traits, tempo: 1, energy: 1, phase: 0 }, traits, energy: 1, voice: 0 };
  const known = (where: string, pose: object) => { for (const [k, v] of Object.entries(pose)) { if (!(k in CHANNELS) && !(k in def.params)) fail(`${where} sets "${k}", which is not in params`); if (!Number.isFinite(v)) fail(`${where} gives "${k}" a value that is not a number`); } };
  for (const a of ACTIVITIES) known(a, def.activities[a](1, ctx));
  for (const f of FEELINGS) if (f !== 'neutral') known(f, def.feelings[f](1, ctx));
  for (const g of GESTURES) known(g, def.gestures[g].pose(0.5, ctx));
  defined.set(def.id, def);
  return def;
}

/** Makes a character available by name without downloading it until it is used. */
export function registerLazy(id: string, load: Loader, kind: 'character' | 'border' = 'character'): void { loaders.set(id, load); if (kind === 'border') lazyBorders.add(id); }

/** The definition, if it is already here. */
export function getCharacter(source: CharacterSource): CharacterDefinition | undefined {
  return typeof source === 'string' ? defined.get(source) : source;
}
export async function loadCharacter(source: CharacterSource): Promise<CharacterDefinition> {
  const ready = getCharacter(source);
  if (ready) return ready;
  await loaders.get(source as string)?.();
  const def = getCharacter(source);
  if (!def) throw new Error(`blobfolk: unknown character "${source}". Import its file, or use one of: ${[...characterIds(), ...borderIds()].join(', ')}`);
  return def;
}
/** Every name that `is` accepts right now. */
export const characterIds = (): string[] => ids().filter((id) => !isBorder(id));
/** The ones that go around a picture. */
export const borderIds = (): string[] => ids().filter(isBorder);
const ids = () => [...new Set([...loaders.keys(), ...defined.keys()])];
const isBorder = (id: string) => lazyBorders.has(id) || defined.get(id)?.kind === 'border';
