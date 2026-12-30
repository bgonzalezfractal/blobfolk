import { registerLazy } from './define';

// The built-in names. Each one is downloaded only when somebody uses it.
// Written by `npm run add`.
registerLazy('ronda', () => import('./characters/ronda'));
registerLazy('gota', () => import('./characters/gota'));
registerLazy('chispa', () => import('./characters/chispa'));
registerLazy('tilde', () => import('./characters/tilde'));
registerLazy('pila', () => import('./characters/pila'));
registerLazy('nube', () => import('./characters/nube'));
registerLazy('pliego', () => import('./characters/pliego'));
registerLazy('vela', () => import('./characters/vela'));
registerLazy('caracol', () => import('./characters/caracol'));
registerLazy('muelle', () => import('./characters/muelle'));
registerLazy('cometa', () => import('./borders/cometa'), 'border');
registerLazy('hiedra', () => import('./borders/hiedra'), 'border');
registerLazy('trenza', () => import('./borders/trenza'), 'border');
