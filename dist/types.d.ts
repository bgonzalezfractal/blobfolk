export declare const ACTIVITIES: readonly ['idle', 'listening', 'thinking', 'speaking', 'working', 'waiting', 'done', 'failed'];
export type Activity = (typeof ACTIVITIES)[number];
export declare const FEELINGS: readonly ['neutral', 'happy', 'curious', 'worried', 'surprised', 'sleepy'];
export type Feeling = (typeof FEELINGS)[number];
export declare const GESTURES: readonly ['nod', 'wave', 'celebrate'];
export type Gesture = (typeof GESTURES)[number];
/**
 * The rig every character shares. A pose changes any of these; the shader reads them as `p_<name>`.
 * Range is 0..1 unless noted.
 */
export declare const CHANNELS: {
    readonly open: 1;
    readonly joy: 0;
    readonly rest: 0;
    readonly worry: 0;
    readonly wide: 0;
    readonly wink: 0;
    readonly mouth: 0;
    readonly lookX: 0;
    readonly lookY: 0;
    readonly turn: 0;
    readonly nod: 0;
    readonly tilt: 0;
    readonly x: 0;
    readonly y: 0;
    readonly squash: 0;
    readonly glow: 0;
    readonly dim: 0;
};
export type Channel = keyof typeof CHANNELS;
export interface Palette {
    name: string;
    /** Main, shade and highlight colours, `#rrggbb`. */
    a: string;
    b: string;
    c: string;
    /** Eyes and lines. */
    ink?: string;
    /** For the interface around the character. */
    accent: string;
    glow: string;
    surface: {
        light: string;
        dark: string;
    };
}
/** A number picked in a range, or one of a list. `choices` may repeat a value to make it likelier. */
export type Trait = {
    range: readonly [min: number, max: number];
} | {
    choices: readonly number[];
    labels?: Readonly<Record<number, string>>;
};
export interface Preset {
    palette?: string;
    traits?: Readonly<Record<string, number>>;
}
export interface Look {
    character: string;
    seed: string;
    palette: Palette;
    /** Every declared trait, resolved to a number. The shader reads them as `t_<name>`. */
    traits: Readonly<Record<string, number>>;
    /** Temperament. `tempo` scales time, `energy` is the size of movements, `phase` keeps neighbours out of step. */
    tempo: number;
    energy: number;
    phase: number;
}
export interface PoseContext {
    /** Seconds since the character appeared, already scaled by its tempo. */
    time: number;
    look: Look;
    traits: Readonly<Record<string, number>>;
    energy: number;
    /** Loudness 0..1 while speaking. */
    voice: number;
}
export type Pose = Partial<Record<Channel, number>> & Record<string, number | undefined>;
/** `t` is the seconds since this activity or feeling began. Must be a pure function. */
export type PoseFn = (t: number, ctx: PoseContext) => Pose;
export interface StillInput {
    look: Look;
    colors: {
        a: string;
        b: string;
        c: string;
        ink: string;
    };
    traits: Readonly<Record<string, number>>;
    activity: Activity;
    feeling: Feeling;
    /** Drawn at 24 px or less: keep only what survives. */
    tiny: boolean;
    /** Prefix for gradient and clip ids, unique per look and state. */
    uid: string;
}
export interface CharacterDefinition {
    /** `border` goes around a picture. Made with defineBorder(). */
    kind?: 'character' | 'border';
    id: string;
    name: string;
    /** One line: what it is made of. */
    material: string;
    /** Who made it: a GitHub user name, shown in the gallery. */
    author?: string;
    /**
     * GLSL ES 3.00. Must define `vec4 character(vec2 uv)`: premultiplied colour for a point of the stage.
     * The box asked for by the app is -1..1; the stage goes a little beyond it (see BLEED) for jumps and sparks.
     */
    shader: string;
    /** Instead of a shader: draws one frame on a 2D canvas. Made by defineDrawing(). */
    paint?(target: CanvasRenderingContext2D, frame: {
        params: Float32Array;
        gazeX: number;
        gazeY: number;
        time: number;
    }, look: Look, colors: {
        a: string;
        b: string;
        c: string;
        ink: string;
    }, pixels: number, tiny: boolean): void;
    /** Pixel art: squares per side. The browser must not smooth it. */
    pixels?: number;
    /** Optional RGBA texture, generated once. Read it as `uTex`. */
    texture?: {
        size: number;
        pixels(size: number): Uint8Array;
    };
    palettes: readonly Palette[];
    traits: Readonly<Record<string, Trait>>;
    presets?: Readonly<Record<string, Preset>>;
    /** The character's own pose parameters and their rest value. The shader reads them as `p_<name>`. */
    params: Readonly<Record<string, number>>;
    /** Parameters that are angles in radians: they blend along the shortest way. */
    angles?: readonly string[];
    activities: Readonly<Record<Activity, PoseFn>>;
    /** Added on top of the activity. */
    feelings: Readonly<Record<Exclude<Feeling, 'neutral'>, PoseFn>>;
    /** Added on top of everything. `k` goes from 0 to 1. Return zeros at both ends. */
    gestures: Readonly<Record<Gesture, {
        seconds: number;
        pose: (k: number, ctx: PoseContext) => Pose;
    }>>;
    /** How it goes from one activity to the next. */
    transition?: {
        seconds: number;
        ease?: (k: number) => number;
    };
    /** Redraws per second for characters that move in steps, like print or pixels. */
    steps?: number;
    /** The moment of each activity that reads best when frozen. Seconds, default 1. */
    poster?: Partial<Record<Activity, number>>;
    /** Contents of an SVG with viewBox "0 0 100 100". No WebGL, no scripts. */
    still(input: StillInput): string;
}
