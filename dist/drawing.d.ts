import type { Colors } from './engine';
import type { Activity, CharacterDefinition, Feeling, Gesture, Look, Palette, Pose, PoseContext, PoseFn, Preset, Trait } from './types';
/** One flat shape. Positions are those of an SVG 100 by 100, with y growing downwards. */
export interface Shape {
    /** An SVG path. `circle()`, `curve()`, `cut()` and the others write it for you. */
    d: string;
    fill?: string;
    stroke?: string;
    /** Of the stroke. Default 2. */
    width?: number;
    alpha?: number;
    /** A line around everything, stroke included: colour and width. A pale one shows a dark line on a dark page. */
    outline?: readonly [string, number];
    /** A flat shadow of itself, as if it were a piece of paper: right, down, darkness 0..1. It falls the same way however the piece turns. */
    shadow?: readonly [number, number, number];
}
/** Squares of a pixel drawing. Made by `sprite()`. */
export interface Cells {
    cells: readonly (readonly [x: number, y: number, wide: number])[];
    fill: string;
}
/** Several things that move together. `turn` is in degrees, clockwise, and like `scale` it goes around the point `around`. */
export interface Group {
    in: Drawn;
    move?: readonly [number, number];
    turn?: number;
    scale?: number | readonly [number, number];
    around?: readonly [number, number];
    alpha?: number;
    clip?: string;
}
/** Later things are drawn on top. Empty ones are skipped, so `p.arm > 0 && {...}` is fine. */
export type Drawn = Shape | Cells | Group | readonly Drawn[] | false | null | undefined | 0 | '';
export interface DrawInput {
    /** The pose now: shared channels (`joy`, `mouth`, `lookX`…) and your own `params`. */
    p: Readonly<Record<string, number>>;
    /** Traits of this individual. */
    t: Readonly<Record<string, number>>;
    /** Its colours, with `accent` and `glow` as two more. When it fails they fade by themselves. */
    c: Colors & {
        accent: string;
        glow: string;
    };
    /** Where it looks, -1..1. `y` grows upwards. */
    gaze: {
        x: number;
        y: number;
    };
    /** Seconds. Never jumps. */
    time: number;
    look: Look;
    /** Shown at 24 pixels or less: keep only what survives. */
    tiny: boolean;
}
export interface DrawingDefinition {
    id: string;
    name: string;
    /** One line: what it is made of. */
    material: string;
    author?: string;
    palettes: readonly Palette[];
    traits?: Readonly<Record<string, Trait>>;
    presets?: Readonly<Record<string, Preset>>;
    /** Your own pose numbers and their rest value. */
    params?: Readonly<Record<string, number>>;
    angles?: readonly string[];
    /** Every state already has a simple movement. What you return here is added to it, and wins. */
    activities?: Partial<Record<Activity, PoseFn>>;
    feelings?: Partial<Record<Exclude<Feeling, 'neutral'>, PoseFn>>;
    gestures?: Partial<Record<Gesture, {
        seconds: number;
        pose: (k: number, ctx: PoseContext) => Pose;
    }>>;
    transition?: {
        seconds: number;
        ease?: (k: number) => number;
    };
    /** Redraws per second, for drawings that move in steps. */
    steps?: number;
    poster?: Partial<Record<Activity, number>>;
    /** For pixel art made with `sprite()`: squares per side of the box, for example 24. It moves by whole squares, does not lean or squash, and stays sharp. */
    pixels?: number;
    /** Where it stands and what it squashes and leans around. Default [50, 92]. `false` leaves x, y, tilt and squash to you. */
    feet?: readonly [number, number] | false;
    /** The whole creature, now. Must depend only on its input. The live drawing and the still both come from here. */
    draw(input: DrawInput): Drawn;
}
export type Point = readonly [number, number];
export declare const circle: (x: number, y: number, r: number) => string;
export declare const ellipse: (x: number, y: number, rx: number, ry: number) => string;
export declare function rect(x: number, y: number, w: number, h: number, r?: number): string;
/** Straight lines from point to point. */
export declare const poly: (points: readonly Point[], closed?: boolean) => string;
/** One smooth line through every point, however far apart they are. Write a point twice to make a corner. */
export declare function curve(points: readonly Point[], closed?: boolean): string;
/** The same number for the same input, 0..1. */
export declare function chance(...of: number[]): number;
/** Drawn by hand: `curve()` with a pulse. Pass `time` and it lives: four drawings that repeat, six per second. */
export declare function sketch(points: readonly Point[], o?: {
    closed?: boolean;
    wobble?: number;
    seed?: number;
    time?: number;
}): string;
/** Cut with scissors: many short straight cuts instead of a clean curve. It stays the same piece while it moves. */
export declare function cut(points: readonly Point[], o?: {
    seed?: number;
    rough?: number;
    round?: boolean;
}): string;
/**
 * A pixel drawing written as text. Every letter is a colour of `colors`; a space or a dot is empty.
 * `x`, `y` is the square where its top left corner goes. Squares per side of the box: `size`, default 24.
 */
export declare function sprite(rows: readonly string[], colors: Readonly<Record<string, string>>, x?: number, y?: number, o?: {
    size?: number;
    flip?: boolean;
}): Group;
/** Puts one colour around a pixel drawing. It comes back one square bigger on each side. */
export declare function outline(rows: readonly string[], letter: string): string[];
/** The middle of the face now, for a nose, cheeks or glasses that must move with the eyes of `face()`. */
export declare const faceAt: ({ p, gaze }: Pick<DrawInput, 'p' | 'gaze'>, x?: number, y?: number) => [number, number];
/** Two eyes, and a mouth when it speaks, that already know every feeling. `gap` is from the middle to each eye. */
export declare function face({ p, gaze }: Pick<DrawInput, 'p' | 'gaze'>, o: {
    x?: number;
    y?: number;
    gap?: number;
    size?: number;
    color: string;
    shine?: string;
    line?: number;
    mouth?: boolean;
}): Drawn;
/** A colour without life: 0 as it is, 1 nearly grey. What `draw` receives is already faded; this is for your own colours, with `p.dim`. */
export declare const fade: (hex: string, k: number) => string;
/**
 * A flat character, without shaders: you return shapes, and it gets the eight states, the feelings, the still, hover and the rest.
 * It is drawn with the 2D canvas, so it also moves on computers without a graphics card.
 */
export declare function defineDrawing(def: DrawingDefinition): CharacterDefinition;
