import { type CharacterSource } from './define';
import { type LookOptions } from './look';
import type { Colors } from './engine';
import type { Activity, CharacterDefinition, Feeling, Look } from './types';
export interface StillOptions extends LookOptions {
    activity?: Activity;
    feeling?: Feeling;
    /** Pixels. Written as width and height. Leave it out to fill the container. */
    size?: number;
    colors?: Partial<Colors>;
    /** Text for screen readers. Without it the drawing is decorative. */
    label?: string;
}
export declare const lookColors: (look: Look, over?: Partial<Colors>) => Colors;
export declare function stillFrom(def: CharacterDefinition, look: Look, colors: Colors, o?: {
    activity?: Activity | undefined;
    feeling?: Feeling | undefined;
    size?: number | undefined;
    label?: string | undefined;
}): string;
/** The character as an SVG string: for servers, email, social cards, favicons and logos. */
export declare function renderStill(is: CharacterSource, options?: StillOptions): string;
/** Colours for the interface around a character. */
export declare function describe(is: CharacterSource, options?: LookOptions): {
    name: string;
    material: string;
    palette: string;
    colors: {
        a: string;
        b: string;
        c: string;
    };
    accent: string;
    glow: string;
    surface: {
        light: string;
        dark: string;
    };
    traits: Readonly<Record<string, number>>;
};
