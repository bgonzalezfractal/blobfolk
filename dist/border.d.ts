import type { Activity, CharacterDefinition, Palette, PoseFn, Preset, StillInput, Trait } from './types';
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
/** Something that goes around a picture: a profile photo, a player, a product. It works everywhere a character does. */
export declare function defineBorder(def: BorderDefinition): CharacterDefinition;
/** For stills: the point at `turn` (0..1, as in `bfStrip`) and `out` from the edge, in the SVG's own units. */
export declare function onBorder(turn: number, out: number, corner?: number): [number, number];
