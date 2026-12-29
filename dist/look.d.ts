import type { CharacterDefinition, Look, Palette } from './types';
/** FNV-1a with a final scramble: close names give far results. */
export declare function hash(text: string): number;
export interface LookOptions {
    seed?: string;
    preset?: string;
    /** A palette name, or a whole palette. */
    palette?: string | Palette;
    traits?: Readonly<Record<string, number>>;
}
/** Decides everything about one individual. The same seed always gives the same look. */
export declare function createLook(def: CharacterDefinition, options?: LookOptions): Look;
