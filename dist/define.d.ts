import { type CharacterDefinition } from './types';
export type CharacterSource = CharacterDefinition | string;
type Loader = () => Promise<unknown>;
/**
 * Checks a character and makes it available by name: after this runs, `is="its-id"` works everywhere.
 * All built-in characters go through here too.
 */
export declare function defineCharacter<const D extends CharacterDefinition>(def: D): D;
/** Makes a character available by name without downloading it until it is used. */
export declare function registerLazy(id: string, load: Loader, kind?: 'character' | 'border'): void;
/** The definition, if it is already here. */
export declare function getCharacter(source: CharacterSource): CharacterDefinition | undefined;
export declare function loadCharacter(source: CharacterSource): Promise<CharacterDefinition>;
/** Every name that `is` accepts right now. */
export declare const characterIds: () => string[];
/** The ones that go around a picture. */
export declare const borderIds: () => string[];
export {};
