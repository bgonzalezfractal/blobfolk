// Everything a character file may use. The built-in characters import only from here.
export { defineCharacter } from './define';
export { defineBorder, onBorder, type BorderDefinition } from './border';
export { mix, rotateHue, toHex, toRgb } from './color';
export { ACTIVITIES, CHANNELS, FEELINGS, GESTURES } from './types';
export type { Activity, Channel, CharacterDefinition, Feeling, Gesture, Look, Palette, Pose, PoseContext, PoseFn, Preset, StillInput, Trait } from './types';
