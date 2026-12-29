import { defineCharacter, mix, type Pose } from '../public';

// Gota: glowing glass. A drop that a smaller drop is joining.
// She moves like liquid: she stretches, splits and always comes back together.

const shader = `
vec3 dropP;float gScale;
// where the companions are: drop, second ear, three working drops
vec3 orb(float i){float a=p_spin+i*2.0944;return vec3(cos(a)*1.32,.12+sin(a*2.+i)*.12+sin(a)*.42,sin(a)*.75+.1);}
vec3 toBody(vec3 p){p.xy-=vec2(p_x,p_y);p.y+=1.15;p.xy*=bfRot(p_tilt);float s=p_squash*.22+p_melt*.42;p.y/=1.-s;p.xz/=1.+s*.55;p.y-=1.15;p.xz*=bfRot(p_turn);p.yz*=bfRot(-p_nod*.6);return p;}
float map(vec3 q){vec3 p=toBody(q);
 float w=.012*sin(p.x*5.+uTime*2.1)*sin(p.y*4.-uTime*1.7)+p_wob*.05*sin(p.y*7.-uTime*13.)*sin(p.x*3.+1.);
 vec3 r=vec3(t_plump,.9,.84);
 float d=bfEllipsoid(p-vec3(0,-.16,0),r);
 d=bfMin(d,bfEllipsoid(p-vec3(t_lean*.2,.42*t_tall,0.),vec3(.66*t_plump,.52*t_tall,.58)),.7);
 if(t_feet>.5){float f=.3*t_plump+.06;d=bfMin(d,length(p-vec3(-f,-.98+max(0.,p_step)*.2,.12))-.2,.28);d=bfMin(d,length(p-vec3(f,-.98+max(0.,-p_step)*.2,.12))-.2,.28);}
 else d=bfMin(d,bfEllipsoid(p-vec3(0,-.98,0),vec3(.5,.14,.45)),.3);
 if(p_handL>.01){float h=p_handL;d=bfMin(d,bfEllipsoid(p-vec3(-(.78+.36*h)*t_plump,mix(-.25,.28,p_upL),.15),vec3(.24,.16,.16)*h),.34);}
 if(p_handR>.01){float h=p_handR;d=bfMin(d,bfEllipsoid(p-vec3((.78+.36*h)*t_plump,mix(-.25,.28,p_upR),.15),vec3(.24,.16,.16)*h),.34);}
 if(t_kind==1.)d=bfMin(d,length(p-vec3(-t_side*.79,.86,.05))-.21*t_drop,.5*(1.-p_melt));
 if(t_kind==2.)d=bfMin(d,length(p-vec3(-t_side*1.12,-.62,-.1))-.2*t_drop,.6);
 if(p_split>.01)for(int i=0;i<3;i++)d=bfMin(d,length(q-vec3(p_x,p_y,0)-orb(float(i))*mix(.4,1.,p_split))-.2*p_split,.3);
 d=bfMin(d,length(q-dropP)-p_dr*t_drop,max(.02,p_dk));return d+w;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float softbox(vec3 d,vec3 c,vec2 s,float bl){vec3 u=normalize(cross(vec3(0,1,0),c)),v=cross(c,u);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/z)-s;return 1.-smoothstep(0.,bl,length(max(q,0.)));}
vec3 env(vec3 d){vec3 c=mix(vec3(.10,.12,.2),vec3(.75,.85,1.),smoothstep(-.6,1.,d.y))*.55;c+=vec3(2.1)*softbox(d,normalize(vec3(-.65,.75,.7)),vec2(.34,.2),.1);c+=vec3(.99,1.05,1.1)*softbox(d,normalize(vec3(.95,.25,.45)),vec2(.08,.5),.1);c+=cC*.9*softbox(d,normalize(vec3(.1,-.9,.5)),vec2(.7,.2),.5);return c;}
float eyes(vec2 f){float e=9.;for(int s=-1;s<=1;s+=2){float S=float(s);vec2 g=f-vec2(S*t_gap,0.);float joy=max(p_joy,s==1?p_wink:0.);
 vec2 h=g*bfRot(-S*p_worry*.45);vec2 r=t_eye>1.5?vec2(.085,.085):t_eye>.5?vec2(.07,.105):vec2(.054,.124);r*=t_eyeSize*(1.+.3*p_wide)*(1.-.18*p_worry);r.x*=1.+.35*p_wide;
 float v=bfBox2(h,vec2(r.x,max(.016,r.y*p_open)),min(r.x,max(.016,r.y*p_open)));
 v=mix(v,bfArc(g-vec2(0,-.05),.085*t_eyeSize,1.)-.03,joy);v=mix(v,bfArc(g-vec2(0,.05),.085*t_eyeSize,-1.)-.028,p_rest*(1.-joy));e=min(e,v);}
 if(p_mouth>.02)e=min(e,bfEllipse(f-vec2(0,-.23),vec2(.05+.025*p_mouth,.012+.075*p_mouth)));return e;}
vec4 shade(vec3 ro,vec3 rd,vec3 p){vec3 n=nor(p);float fr=pow(1.-max(0.,dot(n,-rd)),3.);
 vec3 rr=refract(rd,n,1./1.28);float th=.04;vec3 q=p+rr*.03;for(int i=0;i<22;i++){float m=-map(q);if(m<.006)break;q+=rr*max(m,.03);th+=max(m,.03);}
 vec3 n2=-nor(q);vec3 ou=refract(rr,n2,1.28);if(dot(ou,ou)<.1)ou=reflect(rr,n2);
 vec3 l=toBody(p);
 vec3 base=mix(cB,cA,smoothstep(-1.15,1.25,l.y+l.x*.25));
 if(t_inside==3.)base=mix(base,cC,.65*smoothstep(.1,.9,sin(l.y*4.5+sin(l.x*2.6+uTime*.5)*1.4+uTime*.3)));
 float toDrop=length(p.xy-dropP.xy),kin=0.;base=mix(base,cC,smoothstep(1.1,.1,toDrop)*.95);
 if(t_kind==1.)kin=smoothstep(.75,.08,length(l.xy-vec2(-t_side*.79,.86)));
 if(t_kind==2.)kin=smoothstep(.65,.08,length(l.xy-vec2(-t_side*1.12,-.62)));
 base=mix(base,cC,smoothstep(.9,0.,length(l.xy-vec2(-.6*t_side,-.95)))*.55);
 float inSmall=0.;if(p_split>.01)for(int i=0;i<3;i++)inSmall=max(inSmall,smoothstep(.45,.15,length(p-vec3(p_x,p_y,0)-orb(float(i))*mix(.4,1.,p_split))));kin=max(kin,inSmall*p_split);base=mix(base,cC,kin*.92);
 float core=exp(-1.1*dot(l.xy-vec2(.05,-.2),l.xy-vec2(.05,-.2)));float thn=smoothstep(.9,.1,th);
 vec3 col=base*(.46+.34*th+.38*thn)+base*core*(.4+.6*p_glow);col+=env(ou)*base*.55*exp(-th*.35);
 // what floats inside
 if(t_inside==1.){for(int i=0;i<5;i++){float f=float(i);vec2 c=vec2(sin(f*2.4+uSeed)*.48,mod(f*.37+uTime*.11+uSeed,1.35)-.85);float r=.05+.03*sin(f*5.+uSeed);float d=length(l.xy-c-n.xy*.1)-r;col+=vec3(.5)*smoothstep(.025,.0,abs(d))*step(-.9,c.y)+cC*.22*smoothstep(.0,-.05,d);}}
 if(t_inside==2.){vec2 c=l.xy-vec2(.0,-.5)-n.xy*.12;float a=atan(c.y,c.x)+uTime*.3;float d=length(c)-.17-.055*cos(a*5.);col=mix(col,mix(cC,vec3(1.),.35)*1.15,.75*smoothstep(.05,-.03,d));col+=cC*.35*exp(-max(d,0.)*7.);}
 vec3 irid=.5+.5*cos(6.283*(vec3(.0,.33,.67)+fr*1.3+n.y*.35));col=mix(col,col*.55+irid*.75,fr*.75);
 col+=cC*(.5+.5*p_beat)*max(smoothstep(.62,.05,toDrop),kin*.95);col+=env(reflect(rd,n))*(.07+.75*fr);col+=base*pow(max(0.,dot(n,normalize(vec3(-.4,-.8,.3)))),2.)*.3;
 col+=base*p_glow*.35;
 float e=9.;if(l.z>.2)e=eyes(l.xy-vec2(uGaze.x*.17,-.08+uGaze.y*.13)-vec2(0,p_wide*.03));
 col+=vec3(.14)*exp(-max(e,0.)*14.);
 col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.86,.9,1.)*.8,p_dim*.75);
 col=col/(1.+.18*dot(col,vec3(.33)));col=pow(clamp(col,0.,1.),vec3(.92));
 return vec4(mix(col,cInk,1.-smoothstep(-uPx,uPx*1.4,e)),1.);}
vec4 character(vec2 uv){
 vec3 ro=vec3(0,.05,7.6),rd=normalize(vec3(uv*.9,-4.7));
 vec3 anchor=vec3(p_x,p_y,0);dropP=anchor+vec3(p_dx*t_side,p_dy,p_dz);
 float t=5.4,d,best=9.,bt=t;bool hit=false;
 for(int i=0;i<72;i++){d=map(ro+rd*t);if(d<best){best=d;bt=t;}if(d<.002){hit=true;break;}t+=d*.88;if(t>10.)break;}
 float px=uPx*1.47;vec4 c=vec4(0);
 if(hit)c=shade(ro,rd,ro+rd*t);else if(best<px*1.5){c=shade(ro,rd,ro+rd*bt);c*=1.-smoothstep(0.,px*1.5,best);}
 // light in the air: a halo on the drop that calls, a glow when everything went well
 vec2 w=uv*1.47;float far=length(w-dropP.xy);
 float ring=fract(uTime*.8);float call=p_beat*(.5*exp(-far*far*7.)+.75*(1.-ring)*smoothstep(.05,.0,abs(far-.29-ring*.17)));
 float air=clamp(call,0.,1.)+p_glow*.3*exp(-pow(max(0.,length((w-anchor.xy)*vec2(1.,.95))-.95),2.)*7.);
 vec4 g=vec4(mix(cC,vec3(1.),.1)*air,air);return c+g*(1.-c.a);}
`;

const { sin, cos, exp, abs, max, min, PI } = Math;
/** A bounce that starts at 0, peaks and settles. */
const hop = (t: number, at: number, len: number) => (t < at || t > at + len ? 0 : sin(((t - at) / len) * PI));
const breath = (t: number, e: number): Pose => ({ squash: sin(t * 1.7) * 0.09 * e, y: 0 });

export const gota = defineCharacter({
  id: 'gota',
  name: 'Gota',
  material: 'glowing glass',
  shader,
  palettes: [
    { name: 'lagoon', a: '#5be7ff', b: '#1746ff', c: '#c6ff5e', ink: '#ffffff', accent: '#1d5cff', glow: '#7fe9ff', surface: { light: '#eef6ff', dark: '#08101f' } },
    { name: 'guava', a: '#ffb3e6', b: '#ff2f7d', c: '#fff04a', ink: '#ffffff', accent: '#e0246b', glow: '#ff9fd0', surface: { light: '#fff1f6', dark: '#1d0a13' } },
    { name: 'lime', a: '#a6ff8a', b: '#00b86b', c: '#f2ff4d', ink: '#ffffff', accent: '#008f54', glow: '#a8ffb0', surface: { light: '#effbf2', dark: '#07170f' } },
    { name: 'ember', a: '#ffc06a', b: '#ff4a1c', c: '#ff7df0', ink: '#ffffff', accent: '#d93a10', glow: '#ffb27a', surface: { light: '#fff4ec', dark: '#1c0d07' } },
    { name: 'violet', a: '#c5a8ff', b: '#5a1fe0', c: '#6ff5ff', ink: '#ffffff', accent: '#6a32e6', glow: '#c0a4ff', surface: { light: '#f5f0ff', dark: '#120a22' } },
    { name: 'mint', a: '#a8ffe9', b: '#0a93a8', c: '#ff9ecb', ink: '#ffffff', accent: '#067c8e', glow: '#9ff5e4', surface: { light: '#ecfaf9', dark: '#061719' } },
    { name: 'honey', a: '#ffe27a', b: '#f08a00', c: '#ff5e8a', ink: '#ffffff', accent: '#b86500', glow: '#ffdc82', surface: { light: '#fff8e6', dark: '#1b1204' } },
    { name: 'night', a: '#7d9bff', b: '#141a5e', c: '#ffcf5e', ink: '#ffffff', accent: '#3447c4', glow: '#8ea6ff', surface: { light: '#f0f2ff', dark: '#090b1f' } },
    { name: 'pearl', a: '#e6ecfb', b: '#7f95c6', c: '#ffb8a1', ink: '#26365f', accent: '#5a6fa3', glow: '#e4ecff', surface: { light: '#f5f7fb', dark: '#10141d' } },
    { name: 'cherry', a: '#ff9a9a', b: '#b00032', c: '#6be8ff', ink: '#ffffff', accent: '#b3123f', glow: '#ff9c9c', surface: { light: '#fff0f1', dark: '#1c070c' } },
  ],
  traits: {
    plump: { range: [0.86, 1.1] },
    tall: { range: [0.72, 1.28] },
    lean: { range: [-0.7, 0.7] },
    side: { choices: [1, -1], labels: { 1: 'right', [-1]: 'left' } },
    drop: { range: [0.8, 1.18] },
    kind: { choices: [0, 0, 1, 2], labels: { 0: 'one drop', 1: 'two ears', 2: 'tail drop' } },
    feet: { choices: [1, 1, 0], labels: { 0: 'puddle', 1: 'two feet' } },
    inside: { choices: [0, 1, 2, 3], labels: { 0: 'clear', 1: 'bubbles', 2: 'flower', 3: 'swirl' } },
    eye: { choices: [0, 1, 2], labels: { 0: 'tall', 1: 'oval', 2: 'round' } },
    eyeSize: { range: [0.92, 1.25] },
    gap: { range: [0.19, 0.31] },
  },
  presets: {
    original: { palette: 'lagoon', traits: { plump: 1, tall: 1, lean: 0, side: 1, drop: 1, kind: 0, feet: 1, inside: 0, eye: 0, eyeSize: 1, gap: 0.22 } },
    axolotl: { palette: 'guava', traits: { plump: 1.08, tall: 0.78, lean: 0, side: 1, drop: 1.1, kind: 1, feet: 1, inside: 0, eye: 2, eyeSize: 1.05, gap: 0.31 } },
    soda: { palette: 'lime', traits: { plump: 0.88, tall: 1.25, lean: 0.2, side: 1, drop: 0.85, kind: 0, feet: 0, inside: 1, eye: 1, eyeSize: 1.1, gap: 0.21 } },
    marble: { palette: 'night', traits: { plump: 1.05, tall: 0.8, lean: 0, side: -1, drop: 0.85, kind: 2, feet: 0, inside: 3, eye: 0, eyeSize: 1.1, gap: 0.24 } },
    lantern: { palette: 'honey', traits: { plump: 0.95, tall: 1.1, lean: -0.3, side: -1, drop: 1, kind: 0, feet: 1, inside: 2, eye: 1, eyeSize: 1, gap: 0.24 } },
  },
  params: { dx: 0.86, dy: 0.86, dz: 0.05, dr: 0.27, dk: 0.62, split: 0, spin: 0, handL: 0, handR: 0, upL: 0, upR: 0, step: 0, melt: 0, wob: 0, beat: 0 },
  angles: ['spin'],
  transition: { seconds: 0.7 },
  poster: { thinking: 1.1, working: 0.9, waiting: 1.35, done: 3.2, failed: 3, speaking: 0.7 },
  activities: {
    // The drop bobs at her side. Now and then it lets go and comes back.
    idle: (t, { time, energy }) => {
      const away = max(0, sin(time * 0.45)) ** 14;
      return { ...breath(time, energy), dx: 0.86 + away * 0.28 + sin(time * 1.1) * 0.03, dy: 0.86 + away * 0.3 + sin(time * 1.7 + 1) * 0.05, dk: 0.62 - away * 0.42, tilt: sin(time * 0.8) * 0.03 * energy };
    },
    // Leans in. The drop becomes an ear that swells.
    listening: (t, { time, energy }) => ({ ...breath(time, energy * 0.6), tilt: 0.16, nod: 0.05, wide: 0.35, dx: 1.0, dy: 0.72, dr: 0.33 + sin(time * 5) * 0.025, dk: 0.7, handR: 0.9, upR: 0.75, beat: 0.12 + 0.1 * sin(time * 5) }),
    // The drop leaves and circles slowly overhead while her eyes follow it.
    thinking: (t, { time, traits }) => {
      const a = t * 1.5 + 0.6, side = traits.side ?? 1;
      return { ...breath(time, 0.7), dx: cos(a) * 0.95, dy: 1.32 + sin(a * 2) * 0.09, dz: sin(a) * 0.6, dr: 0.23, dk: 0.18, lookX: cos(a) * 0.75 * side, lookY: 0.85, nod: -0.12, tilt: cos(a) * 0.07 * side };
    },
    // The surface ripples with the voice.
    speaking: (t, { time, voice, energy }) => ({ mouth: voice, wob: voice * 0.7, squash: -voice * 0.22 * energy + 0.04, tilt: sin(time * 2.3) * 0.06, dy: 0.86 + voice * 0.14, handL: 0.8, upL: 0.35 + sin(time * 3.1) * 0.3, handR: 0.55, upR: 0.2 + sin(time * 2.3 + 2) * 0.2 }),
    // Splits into drops that run around her. Eyes down on the job.
    working: (t, { time }) => ({ split: 1, spin: t * 4.2, dx: cos(t * 4.2 + PI) * 0.35, dy: 0.95 + abs(sin(t * 4.2)) * 0.18, dr: 0.2, dk: 0.3, lookX: sin(t * 4.2) * 0.35, lookY: -0.55, open: 0.62, squash: 0.1 + sin(t * 8.4) * 0.14, step: sin(t * 8.4), nod: 0.1 }),
    // Holds the drop up like a raised hand, looks at you and taps a foot.
    waiting: (t, { time }) => {
      const up = abs(sin(t * 2.6)) ** 0.7;
      return { dx: 0.02, dy: 1.24 + up * 0.13, dz: 0.2, dr: 0.27, dk: 0.12, beat: 0.75 + 0.25 * sin(t * 5.2), handL: 1, upL: 1, handR: 1, upR: 1, wide: 0.45, lookY: 0.05, tilt: sin(t * 1.3) * 0.1, step: max(0, sin(t * 7)) * 0.8, squash: -0.1 * up };
    },
    // Everything rejoins with a jump, then she glows.
    done: (t, { time }) => {
      const j = hop(t, 0.35, 0.55) + hop(t, 0.95, 0.35) * 0.35, land = exp(-max(0, t - 0.9) * 5) * (t > 0.9 ? 1 : 0);
      return { joy: 1, y: j * 0.55, squash: -j * 0.5 + land * 0.5 * cos((t - 0.9) * 16) + sin(time * 1.7) * 0.05, glow: 0.55 + 0.45 * exp(-max(0, t - 0.6) * 1.2), handL: 1, handR: 1, upL: 0.35 + 0.55 * exp(-max(0, t - 2) * 0.9) + sin(t * 6) * 0.15 * exp(-t * 0.4), upR: 0.35 + 0.55 * exp(-max(0, t - 2) * 0.9) - sin(t * 6) * 0.15 * exp(-t * 0.4), dx: 0.35, dy: 1.02, dr: 0.27, dk: 0.75 };
    },
    // Melts. The drop slides off and lies next to her.
    failed: (t, { time }) => ({ melt: 0.85 + sin(time * 1.2) * 0.04, dim: 0.8, worry: 1, lookY: -0.5, nod: 0.12, dx: 1.42, dy: -1.02 + 0.02 * sin(time), dz: 0.3, dr: 0.17, dk: 0.12, open: 0.8, tilt: -0.03 }),
  },
  feelings: {
    happy: (t, { time }) => ({ joy: 1, glow: 0.3, squash: sin(time * 5) * 0.06, tilt: sin(time * 2.5) * 0.07 }),
    curious: (t, { time }) => ({ tilt: 0.2, wide: 0.55, dy: 0.12, lookX: 0.25 + sin(time * 1.1) * 0.2, lookY: 0.2 }),
    worried: (t, { time }) => ({ worry: 1, squash: 0.22, nod: 0.08, x: sin(time * 21) * 0.008, dy: -0.12, lookX: sin(time * 1.9) * 0.3, lookY: -0.2, dim: 0.2 }),
    surprised: (t) => ({ wide: 1, mouth: 0.55, squash: -0.42 - 0.3 * exp(-t * 4) * cos(t * 14), dy: 0.28, dk: -0.36 }),
    sleepy: (t, { time }) => ({ rest: 1, squash: 0.2 + sin(time * 1.1) * 0.12, tilt: 0.1, nod: 0.1, dy: -0.14, dim: 0.15 }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => ({ nod: sin(k * PI * 4) * 0.4 * (1 - k), squash: sin(k * PI * 4) * 0.35 * (1 - k), lookY: -sin(k * PI * 4) * 0.4 * (1 - k) }) },
    wave: { seconds: 1.7, pose: (k) => { const e = sin(k * PI) ** 0.5; return { handL: e, upL: e * (0.9 + sin(k * PI * 8) * 0.45), tilt: e * 0.13, joy: min(1, e * 1.4) }; } },
    celebrate: { seconds: 1.8, pose: (k) => { const e = sin(k * PI), j = abs(sin(k * PI * 3)) * e; return { y: j * 0.34, squash: -j * 0.28 + (1 - abs(sin(k * PI * 3))) * 0.3 * e, split: e, spin: k * 9, glow: e * 0.8, joy: min(1, e * 2), handL: e, handR: e, upL: e, upR: e }; } },
  },
  still({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }) {
    const W = 31 * t.plump!, s = t.side!, fail = activity === 'failed', done = activity === 'done', wait = activity === 'waiting', work = activity === 'working', think = activity === 'thinking';
    const joy = done || feeling === 'happy', rest = feeling === 'sleepy', wide = feeling === 'surprised' || feeling === 'curious' || wait;
    const A = fail ? mix(a, '#8b93a5', 0.6) : a, B = fail ? mix(b, '#4c5365', 0.6) : b, C = fail ? mix(c, '#a7adba', 0.6) : c;
    const top = fail ? 56 : 24 - (t.tall! - 1) * 14, x = (v: number) => 50 + v;
    const body = `M50 ${top}C${x(W * 0.78)} ${top} ${x(W)} ${fail ? 66 : 46} ${x(W * (fail ? 1.2 : 1))} ${fail ? 74 : 60}C${x(W * (fail ? 1.25 : 1))} 74 ${x(W * 0.8)} 78 ${x(W * 0.72)} 84C${x(W * 0.6)} 91 ${x(W * 0.2)} 90 ${x(W * 0.14)} 84Q50 82 ${x(-W * 0.14)} 84C${x(-W * 0.2)} 90 ${x(-W * 0.6)} 91 ${x(-W * 0.72)} 84C${x(-W * 0.8)} 78 ${x(-W * (fail ? 1.25 : 1))} 74 ${x(-W * (fail ? 1.2 : 1))} ${fail ? 74 : 60}C${x(-W)} ${fail ? 66 : 46} ${x(-W * 0.78)} ${top} 50 ${top}Z`;
    const dot = (cx: number, cy: number, r: number, f = C) => `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r}" fill="${f}"/>`;
    const D = 8.4 * t.drop! * (tiny ? 1.25 : 1), joined = !(fail || think || wait);
    const [dx, dy] = fail ? [x(s * 44), 85] : think ? [x(s * 20), 8] : wait ? [50, 7] : [x(s * 26), 23];
    let out = `<defs><linearGradient id="${uid}a" gradientUnits="userSpaceOnUse" x1="56" y1="${top}" x2="44" y2="90"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient><radialGradient id="${uid}b" gradientUnits="userSpaceOnUse" cx="${dx}" cy="${dy}" r="34"><stop offset=".15" stop-color="${C}"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient></defs>`;
    if (done) out += `<circle cx="50" cy="54" r="46" fill="${C}" opacity=".28"/>`;
    if (joined) { const neck = `M${x(s * 4)} ${top}Q${x(s * 15)} ${top} ${(dx - s * D * 0.72).toFixed(1)} ${(dy - D * 0.69).toFixed(1)}L${(dx + s * D * 0.86).toFixed(1)} ${(dy + D * 0.5).toFixed(1)}Q${x(s * W * 0.86)} ${dy + 16} ${x(s * W * 0.97)} 52L50 60Z`; out += `<path d="${neck}" fill="url(#${uid}a)"/><path d="${neck}" fill="url(#${uid}b)"/>`; }
    if (t.kind === 1 && !fail) out += dot(x(-s * 24), 25, D * 0.8);
    if (t.kind === 2) out += dot(x(-s * (W + 3)), 76, D * 0.75);
    if (done || wait) out += `<path d="M${x(-W + 4)} 54L${x(-W - 8)} 44M${x(W - 4)} 54L${x(W + 8)} 44" stroke="${B}" stroke-width="10" stroke-linecap="round"/>`;
    out += `<path d="${body}" fill="url(#${uid}a)"/>`;
    if (joined) out += `<path d="${body}" fill="url(#${uid}b)"/>`;
    out += dot(dx, dy, D);
    if (wait && !tiny) out += `<circle cx="50" cy="7" r="${D + 5}" fill="none" stroke="${C}" stroke-width="2"/>`;
    if (work) out += dot(x(-W - 9), 40, 6) + dot(x(W + 9), 58, 6.5) + dot(x(-W - 4), 82, 5);
    if (!tiny && !fail) out += `<path d="M${x(-W * 0.5)} ${top + 13}l9 -4 -1 11 -11 2Z" fill="#fff" opacity=".5" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`;
    const g = 100 * t.gap! * 0.32 + (tiny ? 2 : 0), ey = (fail ? 73 : 55) - (think ? 4 : 0), k = t.eyeSize! * (tiny ? 1.5 : 1), w = tiny ? 5 : 2.4;
    for (const e of [-1, 1]) {
      const cx = x(e * g + (think ? s * 3 : 0));
      if (joy) out += `<path d="M${cx - 3.4 * k} ${ey + 1.5}q${3.4 * k} ${-5 * k} ${6.8 * k} 0" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/>`;
      else if (rest) out += `<path d="M${cx - 3.4 * k} ${ey}q${3.4 * k} ${4.5 * k} ${6.8 * k} 0" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/>`;
      else { const rx = (t.eye === 2 ? 2.8 : t.eye === 1 ? 2.4 : 1.9) * k * (wide ? 1.3 : 1), ry = (t.eye === 2 ? 2.8 : 4) * k * (work ? 0.6 : 1); out += `<rect x="${(cx - rx).toFixed(1)}" y="${(ey - ry).toFixed(1)}" width="${(rx * 2).toFixed(1)}" height="${(ry * 2).toFixed(1)}" rx="${rx.toFixed(1)}" fill="${ink}"${fail || feeling === 'worried' ? ` transform="rotate(${e * -24} ${cx.toFixed(1)} ${ey})"` : ''}/>`; }
    }
    if ((activity === 'speaking' || feeling === 'surprised') && !tiny) out += `<ellipse cx="50" cy="${ey + 8}" rx="2.4" ry="3" fill="${ink}"/>`;
    return activity === 'listening' ? `<g transform="rotate(9 50 88)">${out}</g>` : out;
  },
});
export default gota;
