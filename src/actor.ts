import { ACTIVITIES, CHANNELS, type Activity, type CharacterDefinition, type Feeling, type Gesture, type Look, type Pose, type PoseContext } from './types';

const UNIT = new Set(['open', 'joy', 'rest', 'worry', 'wide', 'wink', 'mouth', 'dim', 'glow']);
const smooth = (k: number) => k * k * k * (k * (k * 6 - 15) + 10);
const TAU = Math.PI * 2;
const wrap = (a: number) => a - TAU * Math.round(a / TAU);

export interface Frame { params: Float32Array; gazeX: number; gazeY: number; time: number }
export interface Goal { x: number; y: number }

/** Talking rhythm for when nobody measures the real voice. */
const babble = (t: number) => Math.max(0, Math.sin(t * 9.1) * 0.5 + Math.sin(t * 14.3 + 1) * 0.35 + 0.25) * (Math.sin(t * 1.7) > -0.75 ? 1 : 0.1);

export const paramNames = (def: CharacterDefinition) => [...Object.keys(CHANNELS), ...Object.keys(def.params)];

/** Turns states into numbers over time. Knows nothing about WebGL or the page. */
export class Actor {
  readonly names: string[];
  time: number;
  activity: Activity = 'idle';
  feeling: Feeling = 'neutral';
  /** 0..1, or null to improvise. */
  voice: number | null = null;
  readonly frame: Frame;
  private readonly rest: Float32Array;
  private readonly angle: boolean[];
  private readonly unit: boolean[];
  private readonly slot = new Map<string, number>();
  private base: Float32Array;
  private from: Float32Array;
  private extra: Float32Array;
  private extraFrom: Float32Array;
  private since = 0;
  private felt = 99;
  private acts: { name: Gesture; age: number }[] = [];
  private blinkIn: number;
  private blink = 9;
  private dart: Goal = { x: 0, y: 0 };
  private dartIn = 1;
  private eyes: Goal = { x: 0, y: 0 };
  private body: Goal = { x: 0, y: 0 };
  private rnd: number;

  constructor(readonly def: CharacterDefinition, readonly look: Look) {
    this.names = paramNames(def);
    this.names.forEach((n, i) => this.slot.set(n, i));
    this.rest = Float32Array.from(this.names, (n) => (CHANNELS as Record<string, number>)[n] ?? def.params[n]!);
    this.angle = this.names.map((n) => def.angles?.includes(n) ?? false);
    this.unit = this.names.map((n) => UNIT.has(n));
    this.time = look.phase;
    this.rnd = Math.floor(look.phase * 1e6) | 1;
    this.blinkIn = 1 + this.random() * 4;
    this.since = 99;
    this.base = this.rest.slice();
    this.from = this.rest.slice();
    this.extra = new Float32Array(this.names.length);
    this.extraFrom = this.extra.slice();
    this.frame = { params: this.rest.slice(), gazeX: 0, gazeY: 0, time: this.time };
  }

  private random() { this.rnd = (Math.imul(this.rnd, 1664525) + 1013904223) | 0; return (this.rnd >>> 0) / 4294967296; }

  set(activity: Activity, feeling: Feeling): void {
    if (activity !== this.activity) { this.from = this.base.slice(); this.since = 0; this.activity = activity; }
    if (feeling !== this.feeling) { this.extraFrom = this.extra.slice(); this.felt = 0; this.feeling = feeling; }
  }
  play(name: Gesture): void { this.acts = this.acts.filter((a) => a.name !== name); this.acts.push({ name, age: 0 }); }
  get busy(): boolean { return this.acts.length > 0; }

  private context(): PoseContext {
    const voice = this.activity === 'speaking' ? (this.voice ?? babble(this.time)) : 0;
    return { time: this.time, look: this.look, traits: this.look.traits, energy: this.look.energy, voice };
  }
  private write(out: Float32Array, pose: Pose, start: ArrayLike<number> | null) {
    for (let i = 0; i < out.length; i++) out[i] = start ? start[i]! : 0;
    for (const k in pose) { const i = this.slot.get(k), v = pose[k]; if (i !== undefined && v !== undefined) out[i] = v; }
  }

  /** Moves time forward. `goal` is where to look, -1..1 on each axis, or null to look around alone. */
  step(dt: number, goal: Goal | null): Frame {
    const d = dt * this.look.tempo, out = this.frame.params, n = out.length;
    this.time += d; this.since += d; this.felt += dt;
    const ctx = this.context(), tr = this.def.transition ?? { seconds: 0.6 }, ease = tr.ease ?? smooth;
    const target = new Float32Array(n);
    this.write(target, this.def.activities[this.activity](this.since, ctx), this.rest);
    const k = this.since >= tr.seconds ? 1 : ease(this.since / tr.seconds);
    for (let i = 0; i < n; i++) this.base[i] = this.angle[i] ? this.from[i]! + wrap(target[i]! - this.from[i]!) * k : this.from[i]! + (target[i]! - this.from[i]!) * k;
    if (k === 1) this.base.set(target);

    this.write(target, this.feeling === 'neutral' ? {} : this.def.feelings[this.feeling](this.felt, ctx), null);
    const f = this.felt >= 0.45 ? 1 : smooth(this.felt / 0.45);
    for (let i = 0; i < n; i++) { this.extra[i] = this.extraFrom[i]! + (target[i]! - this.extraFrom[i]!) * f; out[i] = this.base[i]! + this.extra[i]!; }

    this.acts = this.acts.filter((a) => {
      const g = this.def.gestures[a.name]; a.age += d;
      if (a.age >= g.seconds) return false;
      const p = g.pose(a.age / g.seconds, ctx);
      for (const key in p) { const i = this.slot.get(key); if (i !== undefined) out[i]! += p[key] ?? 0; }
      return true;
    });

    // Eyes first, body after. Alone, they dart around a little.
    if ((this.dartIn -= dt) < 0) { this.dartIn = 0.8 + this.random() * 2.6; const far = this.random() < 0.4 ? 0.55 : 0.12; this.dart = { x: (this.random() - 0.5) * 2 * far, y: (this.random() - 0.5) * far }; }
    const w = goal ?? this.dart, micro = goal ? 0.06 : 0;
    const e = 1 - Math.exp(-dt * 16), b = 1 - Math.exp(-dt * 4);
    this.eyes.x += (w.x + this.dart.x * micro - this.eyes.x) * e; this.eyes.y += (w.y + this.dart.y * micro - this.eyes.y) * e;
    this.body.x += (w.x - this.body.x) * b; this.body.y += (w.y - this.body.y) * b;
    const at = (c: string) => this.slot.get(c)!;
    this.frame.gazeX = Math.max(-1, Math.min(1, this.eyes.x + out[at('lookX')]!));
    this.frame.gazeY = Math.max(-1, Math.min(1, this.eyes.y + out[at('lookY')]!));
    out[at('turn')]! += this.body.x * 0.32;
    out[at('nod')]! -= this.body.y * 0.2;

    if ((this.blinkIn -= dt) < 0) { this.blink = 0; this.blinkIn = this.random() < 0.15 ? 0.3 : 2 + this.random() * 4; }
    this.blink += dt;
    const lid = this.blink < 0.07 ? 1 - this.blink / 0.07 : Math.min(1, (this.blink - 0.07) / 0.13);
    out[at('open')]! *= lid;
    this.clamp(out);
    this.frame.time = this.time;
    return this.frame;
  }

  /** One exact moment, without history: for stills, tests and reduced motion. */
  at(t: number, goal: Goal = { x: 0, y: 0 }, gesture?: { name: Gesture; k: number }): Frame {
    this.time = this.look.phase + t;
    const ctx = this.context(), out = this.frame.params, add = new Float32Array(out.length);
    this.write(out, this.def.activities[this.activity](t, ctx), this.rest);
    this.write(add, this.feeling === 'neutral' ? {} : this.def.feelings[this.feeling](Math.max(1, t), ctx), null);
    for (let i = 0; i < out.length; i++) out[i]! += add[i]!;
    if (gesture) { this.write(add, this.def.gestures[gesture.name].pose(gesture.k, ctx), null); for (let i = 0; i < out.length; i++) out[i]! += add[i]!; }
    this.frame.gazeX = Math.max(-1, Math.min(1, goal.x + out[this.slot.get('lookX')!]!));
    this.frame.gazeY = Math.max(-1, Math.min(1, goal.y + out[this.slot.get('lookY')!]!));
    out[this.slot.get('turn')!]! += goal.x * 0.32; out[this.slot.get('nod')!]! -= goal.y * 0.2;
    this.clamp(out);
    this.frame.time = this.time;
    return this.frame;
  }
  poster(): Frame { return this.at(this.def.poster?.[this.activity] ?? 1); }
  private clamp(out: Float32Array) { for (let i = 0; i < out.length; i++) if (this.unit[i]) out[i] = Math.max(0, Math.min(1, out[i]!)); }
}
export { ACTIVITIES };
