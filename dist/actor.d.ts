import { ACTIVITIES, type Activity, type CharacterDefinition, type Feeling, type Gesture, type Look } from './types';
export interface Frame {
    params: Float32Array;
    gazeX: number;
    gazeY: number;
    time: number;
}
export interface Goal {
    x: number;
    y: number;
}
export declare const paramNames: (def: CharacterDefinition) => string[];
/** Turns states into numbers over time. Knows nothing about WebGL or the page. */
export declare class Actor {
    readonly def: CharacterDefinition;
    readonly look: Look;
    readonly names: string[];
    time: number;
    activity: Activity;
    feeling: Feeling;
    /** 0..1, or null to improvise. */
    voice: number | null;
    readonly frame: Frame;
    private readonly rest;
    private readonly angle;
    private readonly unit;
    private readonly slot;
    private base;
    private from;
    private extra;
    private extraFrom;
    private since;
    private felt;
    private acts;
    private blinkIn;
    private blink;
    private dart;
    private dartIn;
    private eyes;
    private body;
    private rnd;
    constructor(def: CharacterDefinition, look: Look);
    private random;
    set(activity: Activity, feeling: Feeling): void;
    play(name: Gesture): void;
    get busy(): boolean;
    private context;
    private write;
    /** Moves time forward. `goal` is where to look, -1..1 on each axis, or null to look around alone. */
    step(dt: number, goal: Goal | null): Frame;
    /** One exact moment, without history: for stills, tests and reduced motion. */
    at(t: number, goal?: Goal, gesture?: {
        name: Gesture;
        k: number;
    }): Frame;
    poster(): Frame;
    private clamp;
}
export { ACTIVITIES };
