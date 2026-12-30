import { type CharacterSource } from './define';
import { type Colors } from './engine';
import { type LookOptions } from './look';
import { type Trigger } from './hover';
import type { Activity, Feeling, Gesture, Look } from './types';
export type Gaze = 'pointer' | 'none' | Element | {
    x: number;
    y: number;
} | null;
export interface CharacterOptions extends LookOptions {
    is: CharacterSource;
    activity?: Activity;
    feeling?: Feeling;
    /** Pixels. Leave it out to fill the element. */
    size?: number;
    /** What it looks at. Default: the pointer. `{x, y}` go from -1 to 1. */
    gaze?: Gaze;
    /** Loudness from 0 to 1 while speaking, or a function that returns it. Without it, it improvises. */
    voice?: number | (() => number);
    /** Any CSS colour, `var(--x)` included. The CSS variables --blob-a, --blob-b, --blob-c and --blob-ink also work. */
    colors?: Partial<Colors>;
    /** `auto` moves unless the person asked for less motion. `still` never does. `hover` only under the pointer: the one for long lists. */
    motion?: 'auto' | 'still' | 'hover' | 'always';
    /** With `motion="hover"`, what has to be under the pointer: an element, or a selector for the closest parent, such as `.row`. Default: itself. */
    trigger?: Trigger;
    /** With `motion="hover"`, moves while true, whatever the pointer does. For someone who is speaking, or for touch screens. */
    active?: boolean;
    /** Address of a picture to show while it does not move, made with `snapshot()`. Default: its SVG drawing. */
    picture?: string;
    /** Text for screen readers. `true` writes the state. Without it the character is decorative. */
    label?: string | boolean;
}
export interface CharacterHandle {
    update(patch: Partial<CharacterOptions>): void;
    gesture(name: Gesture): void;
    readonly look: Look | null;
    destroy(): void;
}
export declare const ACTIVITY_LABELS: Record<Activity, string>;
export declare const labelFor: (label: string | boolean | undefined, activity?: Activity) => string | undefined;
/** Puts a living character inside an element. This is what the React component and the custom element use. */
export declare function mount(host: HTMLElement, initial: CharacterOptions): CharacterHandle;
/** Does the slow first-time work of these characters or borders while the page is quiet: download, compile, first drawing. */
export declare function prepare(...is: CharacterSource[]): Promise<void>;
/**
 * A picture of one real frame, to keep on your server and pass as `picture`. It covers a little more than the box, like the live one.
 * Give `size` in real pixels: 96 looks sharp at 48.
 */
export declare function snapshot(is: CharacterSource, o?: LookOptions & {
    activity?: Activity;
    feeling?: Feeling;
    size?: number;
    colors?: Partial<Colors>;
    type?: string;
    quality?: number;
}): Promise<Blob>;
