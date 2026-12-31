import { defineDrawing, ellipse, engine, mount } from '../../dist/index.js';
defineDrawing({
  id: 'pear', name: 'Pear', material: 'flat colour',
  palettes: [{ name: 'pear', a: '#b9d25a', b: '#7f9c2f', c: '#eef5b8', ink: '#26300f', accent: '#5f7a1d', glow: '#dcec94', surface: { light: '#f7faea', dark: '#13170a' } }],
  params: { leaf: 0 }, activities: { idle: (_t, { time }) => ({ squash: Math.sin(time * Math.PI) * 0.16, leaf: Math.sin(time * Math.PI) * 8 }) },
  draw: ({ p, c }) => [{ turn: p.leaf, around: [50, 28], in: { d: ellipse(60, 20, 10, 5), fill: c.b } }, { d: ellipse(50, 60, 28, 32), fill: c.a }, { d: ellipse(50, 78, 16, 9), fill: c.c }, { d: ellipse(41, 60, 3, 4.3 * p.open), fill: c.ink }, { d: ellipse(59, 60, 3, 4.3 * p.open), fill: c.ink }],
});
export const make = (el, moving) => { const h = mount(el, { is: 'pear', size: 40, gaze: 'none', motion: moving ? 'auto' : 'hover' }); return { stop: () => h.update({ motion: 'hover' }) }; };
export const seen = (el) => !!el.querySelector('svg');
export { engine };
