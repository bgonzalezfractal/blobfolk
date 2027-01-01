// A small complete flat character to change into yours. No shaders: you return shapes. Guide: node_modules/blobfolk/docs/new-drawing.md
// See it live while you edit: npx blobfolk preview mychar.ts
import { curve, defineDrawing, ellipse, face } from 'blobfolk';

export default defineDrawing({
  id: 'mychar',
  name: 'MyChar',
  material: 'flat colour',

  // a: main, b: shade, c: highlight, ink: eyes and lines. Eight or more make neighbours easy to tell apart.
  palettes: [
    { name: 'pear', a: '#b9d25a', b: '#7f9c2f', c: '#eef5b8', ink: '#26300f', accent: '#5f7a1d', glow: '#dcec94', surface: { light: '#f7faea', dark: '#13170a' } },
    { name: 'plum', a: '#9a6fc4', b: '#64408f', c: '#e3cdf5', ink: '#1f1230', accent: '#64408f', glow: '#cfaeef', surface: { light: '#f7f2fc', dark: '#150e1d' } },
    { name: 'peach', a: '#ffb08a', b: '#d9713f', c: '#ffe4d1', ink: '#3a1a0c', accent: '#b9531f', glow: '#ffd2b8', surface: { light: '#fff5ef', dark: '#1c100a' } },
  ],
  // What changes from one individual to the next. Each name picks its own numbers.
  traits: { wide: { range: [22, 32] }, leaf: { choices: [1, 2], labels: { 1: 'one leaf', 2: 'two leaves' } } },
  presets: { slim: { palette: 'pear', traits: { wide: 22, leaf: 1 } }, round: { palette: 'peach', traits: { wide: 32, leaf: 2 } } },

  // The eight states, blinking, jumping and squashing are already done. Here goes only what is special about yours:
  // the leaf does the acting. `t` is the seconds since the state began.
  params: { leaf: 0 },
  activities: {
    idle: (_t, { time }) => ({ leaf: Math.sin(time * 1.3) * 8 }),
    listening: () => ({ leaf: -30 }),
    thinking: (t) => ({ leaf: 55 + Math.sin(t * 1.5) * 25 }),
    working: (t) => ({ leaf: Math.sin(t * 14) * 35 }),
    waiting: (t) => ({ leaf: Math.sin(t * 9) * 45 }),
    done: () => ({ leaf: -35, tilt: 0.12 }),
    failed: () => ({ leaf: 95 }),
  },

  // Positions go from 0 to 100, y grows downwards. Later shapes are on top. The still image comes from here too.
  draw({ p, t, c, gaze }) {
    const w = t.wide!, leaf = (turn: number) => ({ turn, around: [50, 27] as const, in: { d: curve([[50, 27], [57, 15], [67, 13], [62, 23]], true), fill: c.b } });
    return [
      leaf(p.leaf!), t.leaf! > 1 && leaf(-95 - p.leaf!),
      { d: curve([[50, 25], [50 + w * 0.6, 38], [50 + w, 68], [50, 92], [50 - w, 68], [50 - w * 0.6, 38]], true), fill: c.a },
      { d: ellipse(50, 78, w * 0.6, 9), fill: c.c },
      face({ p, gaze }, { y: 60, gap: 9, color: c.ink }),
    ];
  },
});
