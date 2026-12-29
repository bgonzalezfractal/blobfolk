import { registerLazy } from './define';

export * from './public';
export { characterIds, getCharacter, loadCharacter, registerLazy, type CharacterSource } from './define';
export { createLook, type LookOptions } from './look';
export { ACTIVITY_LABELS, mount, type CharacterHandle, type CharacterOptions, type Gaze } from './mount';
export { describe, renderStill, type StillOptions } from './still';
export { BLEED } from './glsl';
export { Actor } from './actor';
export { engine } from './engine';

// The built-in names. Each one is downloaded only when somebody uses it.
registerLazy('ronda', () => import('./characters/ronda'));
registerLazy('gota', () => import('./characters/gota'));
registerLazy('chispa', () => import('./characters/chispa'));
registerLazy('tilde', () => import('./characters/tilde'));
registerLazy('pila', () => import('./characters/pila'));
