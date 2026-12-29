// A small complete character to change into yours. Guide: node_modules/blobfolk/docs/new-character.md
// See it live while you edit: npx blobfolk preview mychar.ts
import { defineCharacter } from 'blobfolk';

const { sin, abs, max, exp, PI } = Math;

export default defineCharacter({
  id: 'mychar',
  name: 'MyChar',
  material: 'soft paper',

  // uv goes from -1 to 1 inside the box. Return premultiplied colour.
  // p_ are pose numbers, t_ are traits of this individual, cA cB cC cInk are its colours, uPx is one pixel.
  shader: `
float body(vec2 p){float d=bfEllipse(p-vec2(0,-.2),vec2(t_width,.58));
  float ear=min(bfSegment(p,vec2(-.3,.1),vec2(-.36-p_ears*.12,.62*t_ear)),bfSegment(p,vec2(.3,.1),vec2(.36+p_ears*.12,.62*t_ear)))-.13;
  return bfMin(d,ear,.16);}
vec4 character(vec2 uv){
  vec2 p=uv-vec2(p_x,p_y);p.y+=.78;p*=bfRot(p_tilt);p*=vec2(1.-p_squash*.15,1.+p_squash*.2);p.y-=.78;
  float d=body(p);
  vec3 col=mix(cB,cA,smoothstep(-.8,.5,p.y));
  col=mix(col,cC,bfAA(bfEllipse(p-vec2(p_turn*.2,-.42),vec2(.34,.27)))*.9);
  vec2 f=p-vec2(p_turn*.35+uGaze.x*.07,-.08-p_nod*.2+uGaze.y*.06);float e=9.;
  for(int i=-1;i<=1;i+=2){float s=float(i);vec2 g=f-vec2(s*.21,0);float r=.065*(1.+.4*p_wide);
    float v=bfBox2(g*bfRot(-s*p_worry*.5),vec2(r*.85,max(.014,r*1.35*p_open)),min(r*.85,max(.014,r*1.35*p_open)));
    v=mix(v,bfArc(g+vec2(0,.05),.075,1.)-.02,max(p_joy,i==1?p_wink:0.));v=mix(v,bfArc(g-vec2(0,.05),.075,-1.)-.02,p_rest);e=min(e,v);}
  if(p_mouth>.02)e=min(e,bfEllipse(f-vec2(0,-.19),vec2(.045,.01+.06*p_mouth)));
  col=mix(col,cInk,bfAA(e));col=mix(col,vec3(dot(col,vec3(.33))),p_dim*.7);
  vec4 c=vec4(col,1.)*bfAA(d);
  float dots=9.;for(int i=0;i<3;i++){float a=p_orbit+float(i)*2.094;dots=min(dots,length(uv-vec2(cos(a)*.95,-.1+sin(a)*.35))-.07*p_dots);}
  float call=length(uv-vec2(p_x,.98+p_y))-.1*p_call;
  float o=max(bfAA(dots)*step(.05,p_dots),bfAA(call)*step(.05,p_call));
  return mix(c,vec4(cB,1.),o);}
`,
  // Your own pose numbers and their resting value.
  params: { ears: 0, orbit: 0, dots: 0, call: 0 },
  angles: ['orbit'],

  // Eight or more palettes make neighbours easy to tell apart.
  palettes: [
    { name: 'clay', a: '#f2a083', b: '#c8553d', c: '#ffe3d1', ink: '#2b1512', accent: '#b0452f', glow: '#ffc0a8', surface: { light: '#fdf1ec', dark: '#1d100d' } },
    { name: 'pond', a: '#8fd3c8', b: '#2d7f86', c: '#e2fbf3', ink: '#0e2a2d', accent: '#24696f', glow: '#a8efe3', surface: { light: '#eef9f7', dark: '#0b1a1b' } },
    { name: 'plum', a: '#c9a2e8', b: '#7440a8', c: '#f7e8ff', ink: '#221033', accent: '#6a389b', glow: '#dcbcf5', surface: { light: '#f7f0fc', dark: '#170d20' } },
    { name: 'moss', a: '#b8d27a', b: '#5d8033', c: '#f6fadc', ink: '#1a2610', accent: '#4c6b28', glow: '#d5ea9c', surface: { light: '#f5f9ea', dark: '#12180a' } },
  ],
  // What changes from one individual to the next.
  traits: { width: { range: [0.46, 0.72] }, ear: { range: [0.7, 1.1] } },
  presets: { tall: { palette: 'plum', traits: { width: 0.46, ear: 1.1 } }, round: { palette: 'pond', traits: { width: 0.72, ear: 0.7 } } },

  // One function per state. `t` is the seconds since it began. Shared channels are listed in CHANNELS.
  activities: {
    idle: (_t, { time }) => ({ squash: sin(time * 1.8) * 0.12 }),
    listening: (_t, { time }) => ({ tilt: 0.14, ears: 0.6 + sin(time * 4) * 0.2, wide: 0.4 }),
    thinking: (_t, { time }) => ({ lookX: sin(time * 0.9) * 0.6, lookY: 0.8, tilt: sin(time * 0.9) * 0.08, ears: -0.4 }),
    speaking: (_t, { voice }) => ({ mouth: voice, squash: -voice * 0.3 }),
    working: (t) => ({ dots: 1, orbit: t * 4, lookY: -0.6, open: 0.6, squash: sin(t * 8) * 0.25 }),
    waiting: (t) => ({ call: 0.8 + 0.2 * sin(t * 6), y: abs(sin(t * 3.4)) * 0.12, wide: 0.6, ears: 0.8 }),
    done: (t) => ({ joy: 1, y: t < 0.6 ? sin((t / 0.6) * PI) * 0.25 : 0, squash: t > 0.6 ? exp(-(t - 0.6) * 5) * 0.8 : -0.4, ears: 1 }),
    failed: () => ({ dim: 1, worry: 1, squash: 1.3, ears: -1.4, lookY: -0.6 }),
  },
  // Added on top of the activity.
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, tilt: sin(time * 4) * 0.06 }),
    curious: () => ({ tilt: 0.16, wide: 0.5, lookX: 0.4 }),
    worried: () => ({ worry: 1, squash: 0.4, ears: -0.8 }),
    surprised: () => ({ wide: 1, mouth: 0.6, squash: -0.6, ears: 1 }),
    sleepy: (_t, { time }) => ({ rest: 1, squash: 0.5 + sin(time) * 0.2, ears: -1 }),
  },
  // `k` goes from 0 to 1. Return zeros at both ends.
  gestures: {
    nod: { seconds: 0.8, pose: (k) => ({ nod: sin(k * PI * 4) * 0.5 * (1 - k) }) },
    wave: { seconds: 1.2, pose: (k) => ({ ears: sin(k * PI * 6) * sin(k * PI) * 1.5, tilt: sin(k * PI) * 0.12 }) },
    celebrate: { seconds: 1.4, pose: (k) => ({ y: abs(sin(k * PI * 3)) * 0.3 * (1 - k), joy: max(0, sin(k * PI)) }) },
  },
  poster: { done: 2 },

  // The same creature as an SVG, 100 by 100. It has to work at 16 px.
  still({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny }) {
    const w = t.width! * 50, top = 50 - 33 * t.ear!, joy = activity === 'done' || feeling === 'happy', shut = feeling === 'sleepy', r = tiny ? 5.5 : 3.6;
    const ear = (s: number) => `<path d="M${50 + s * 15} 50L${50 + s * 18} ${top}" stroke="${a}" stroke-width="13" stroke-linecap="round"/>`;
    const eye = (x: number) => (joy || shut ? `<path d="M${x - 4} ${joy ? 56 : 53}q4 ${joy ? -6 : 6} 8 0" fill="none" stroke="${ink}" stroke-width="${tiny ? 4 : 2.4}" stroke-linecap="round"/>` : `<ellipse cx="${x}" cy="${activity === 'thinking' ? 50 : 54}" rx="${r * 0.8}" ry="${activity === 'working' ? r * 0.6 : r * 1.2}" fill="${ink}"/>`);
    const extra = activity === 'waiting' ? `<circle cx="50" cy="6" r="6" fill="${b}"/>` : activity === 'working' ? `<g fill="${b}"><circle cx="8" cy="50" r="4"/><circle cx="92" cy="60" r="4"/></g>` : '';
    return `<g${activity === 'failed' ? ' opacity=".55" transform="translate(0 22) scale(1 .76)"' : activity === 'listening' ? ' transform="rotate(9 50 88)"' : ''}>${ear(-1)}${ear(1)}<ellipse cx="50" cy="60" rx="${w}" ry="29" fill="${a}"/><ellipse cx="50" cy="71" rx="17" ry="13" fill="${c}"/>${eye(39.5)}${eye(60.5)}${activity === 'speaking' ? `<ellipse cx="50" cy="64" rx="3" ry="3.6" fill="${ink}"/>` : ''}</g>${extra}`;
  },
});
