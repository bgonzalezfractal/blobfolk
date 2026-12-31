import '../../dist/characters/gota.js';
import { mount } from '../../dist/index.js';
export const make = (el, moving, i) => { mount(el, { is: 'gota', seed: `n${i}`, size: 40, gaze: 'none', motion: moving ? 'auto' : 'hover' }); };
export const seen = (el) => !!el.querySelector('svg');
