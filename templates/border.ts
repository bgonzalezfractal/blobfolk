// A small complete border to change into yours. Guide: node_modules/blobfolk/docs/new-border.md
// See it live while you edit: npx blobfolk preview mychar.ts
import { defineBorder, onBorder } from 'blobfolk';

export default defineBorder({
  id: 'mychar',
  name: 'MyChar',
  material: 'glass beads',

  // The picture fills -1..1 and the stage ends at 1.3. s.x goes once around it, from 0 to 1. s.y is 0 at its edge and grows outwards.
  // p_pulse (0..1) and p_spin (radians) come from what the person is doing, t_ are traits, cA cB cC cInk are colours, uPx is one pixel.
  shader: `
vec4 border(vec2 uv){
  vec2 s=bfStrip(uv);float n=t_beads,c=fract(s.x+p_spin/(2.*PI)+uTime*.03)*n,id=floor(c);
  vec2 q=vec2((fract(c)-.5)*2.*PI*1.1/n,s.y-.1);
  float r=.07*(1.+.3*p_pulse*sin(uTime*6.+id)),line=bfAA(abs(s.y-.1)-.012),bead=bfAA(length(q)-r);
  vec3 col=mix(mod(id,2.)<.5?cA:cB,cC,bfAA(length(q-vec2(-.02,.025))-.018));
  vec4 o=vec4(cInk,1.)*line;
  return vec4(col+p_glow*.15,1.)*bead+o*(1.-bead);
}`,

  // Eight or more make neighbours easy to tell apart.
  palettes: [
    { name: 'sea', a: '#4fb8d8', b: '#2a5f9e', c: '#ffffff', ink: '#1a3550', accent: '#2a5f9e', glow: '#9fe0f0', surface: { light: '#eef7fb', dark: '#0b141c' } },
    { name: 'berry', a: '#e0507a', b: '#8a2f6b', c: '#fff0f5', ink: '#46183a', accent: '#a8325f', glow: '#ffa8c4', surface: { light: '#fdf1f5', dark: '#1b0c14' } },
  ],
  // Use whole numbers for anything that repeats, or it will not meet where the turn closes.
  traits: { beads: { choices: [12, 16, 20] } },
  presets: { few: { palette: 'sea', traits: { beads: 12 } } },

  // What people see at rest, so most of the time: keep it close to the shader. The picture goes from 0 to 100.
  still({ colors: { a, b, ink }, traits: t }) {
    const n = t.beads!, line = Array.from({ length: 48 }, (_, i) => onBorder(i / 48, 0.1, t.corner).join(' ')).join('L');
    return `<path d="M${line}Z" fill="none" stroke="${ink}" stroke-width="1.2"/>${Array.from({ length: n }, (_, i) => { const [x, y] = onBorder((i + 0.5) / n, 0.1, t.corner); return `<circle cx="${x}" cy="${y}" r="3.6" fill="${i % 2 ? b : a}"/>`; }).join('')}`;
  },
});
