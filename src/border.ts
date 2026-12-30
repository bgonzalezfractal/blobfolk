import { defineCharacter } from './define';
import type { Activity, CharacterDefinition, Feeling, Gesture, Palette, Pose, PoseFn, Preset, StillInput, Trait } from './types';

export interface BorderDefinition {
  id: string;
  name: string;
  /** One line: what it is made of. */
  material: string;
  author?: string;
  /**
   * GLSL with `vec4 border(vec2 uv)`, premultiplied. The picture fills -1..1 and the stage ends at ±1.3.
   * `bfStrip(uv)` turns the way around the picture into a straight strip: x goes once from 0 to 1, y is 0 at the
   * edge of the picture and grows outwards. Drawn that way, it fits round and square pictures alike.
   */
  shader: string;
  palettes: readonly Palette[];
  traits: Readonly<Record<string, Trait>>;
  presets?: Readonly<Record<string, Preset>>;
  /** Extra pose numbers. `spin` (turns, in radians) and `pulse` (0..1) are already there. */
  params?: Readonly<Record<string, number>>;
  /** Only the ones that should differ from the usual. */
  activities?: Partial<Record<Activity, PoseFn>>;
  /** Contents of an SVG, 100 by 100, where the picture goes from 0 to 100. `onBorder()` gives points around it. */
  still(input: StillInput): string;
}

const { sin, cos, exp, abs, max, min, hypot, PI } = Math;
const ACTS: Record<Activity, PoseFn> = {
  idle: () => ({}),
  listening: (_t, { time }) => ({ pulse: 0.35 + 0.15 * sin(time * 4) }),
  thinking: (t) => ({ spin: t * 0.9, pulse: 0.15 }),
  speaking: (_t, { voice }) => ({ pulse: voice, glow: voice * 0.5 }),
  working: (t) => ({ spin: t * 2.4, pulse: 0.3 }),
  waiting: (t) => ({ pulse: 0.5 + 0.5 * sin(t * 5), glow: 0.7 }),
  done: (t) => ({ pulse: exp(-t * 1.6), glow: 0.25 + exp(-t), joy: 1 }),
  failed: () => ({ dim: 1 }),
};
const FEELS: Record<Exclude<Feeling, 'neutral'>, PoseFn> = {
  happy: (_t, { time }) => ({ glow: 0.4, pulse: 0.3 + 0.2 * sin(time * 5) }), curious: () => ({ pulse: 0.3 }), worried: () => ({ dim: 0.45 }), surprised: () => ({ pulse: 0.9 }), sleepy: () => ({ dim: 0.35 }),
};
const once = (seconds: number, much: number): { seconds: number; pose: (k: number) => Pose } => ({ seconds, pose: (k) => ({ pulse: sin(k * PI) * much, glow: sin(k * PI) * much * 0.7 }) });
const MOVES: Record<Gesture, { seconds: number; pose: (k: number) => Pose }> = { nod: once(0.6, 0.5), wave: once(1, 0.8), celebrate: once(1.6, 1) };

/** Something that goes around a picture: a profile photo, a player, a product. It works everywhere a character does. */
export function defineBorder(def: BorderDefinition): CharacterDefinition {
  return defineCharacter({
    ...def, kind: 'border',
    shader: `vec2 bfStrip(vec2 p){return vec2(atan(p.y,p.x)/(2.*PI)+.5,bfBox2(p,vec2(1.),max(.02,t_corner)));}\n${def.shader}\nvec4 character(vec2 uv){if(bfStrip(uv).y<-.3)return vec4(0);vec4 c=border(uv);float g=dot(c.rgb,vec3(.3,.59,.11));return vec4(mix(c.rgb,vec3(g),p_dim*.85),c.a)*(1.-p_dim*.35);}`,
    traits: { corner: { choices: [1] }, ...def.traits },
    params: { spin: 0, pulse: 0, ...def.params }, angles: ['spin'],
    activities: { ...ACTS, ...def.activities }, feelings: FEELS, gestures: MOVES, poster: { speaking: 0.7 },
  }) as CharacterDefinition;
}

/** For stills: the point at `turn` (0..1, as in `bfStrip`) and `out` from the edge, in the SVG's own units. */
export function onBorder(turn: number, out: number, corner = 1): [number, number] {
  const a = (turn - 0.5) * 2 * PI, x = cos(a), y = sin(a), r = max(0.02, corner);
  const far = (k: number) => { const qx = abs(x * k) - 1 + r, qy = abs(y * k) - 1 + r; return hypot(max(qx, 0), max(qy, 0)) + min(max(qx, qy), 0) - r; };
  let lo = 0, hi = 3;
  for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (far(m) < out) lo = m; else hi = m; }
  return [+(50 + 50 * x * lo).toFixed(1), +(50 - 50 * y * lo).toFixed(1)];
}
