import { defineBorder, mix, onBorder, type Palette } from '../public';

// Cords woven around the picture. When it moves, the weave travels.
const p = (name: string, a: string, b: string, c: string, light: string, dark: string): Palette => ({ name, a, b, c, ink: mix(b, '#000000', 0.45), accent: b, glow: a, surface: { light, dark } });

export const trenza = defineBorder({
  id: 'trenza',
  name: 'Trenza',
  material: 'woven cord',
  shader: `
vec4 border(vec2 uv){
  vec2 s=bfStrip(uv);float r=.056*t_thick,n=t_cords,amp=.062,mid=.105;
  float go=s.x*2.*PI*t_knots+uTime*1.1+p_spin;
  vec4 o=vec4(0);float top=-9.;vec3 col=vec3(0);float cover=0.;
  for(int i=0;i<3;i++){
    if(float(i)>=n)break;
    float ph=go+float(i)*2.*PI/n,y=sin(ph)*amp*(1.+.25*p_pulse),z=n<2.5?cos(ph):sin(2.*ph);
    float slope=cos(ph)*amp*t_knots/1.08,dy=(s.y-mid-y)/sqrt(1.+slope*slope);
    float a=1.-smoothstep(r-uPx,r+uPx,abs(dy));
    vec3 c=i==0?cA:i==1?cB:cC;
    // round cord: light from above, and its own twisted thread
    float k=clamp(dy/r,-1.,1.);vec2 dir=normalize(uv);float lit=k*dir.y;
    c*=.8+.32*lit+.12*sqrt(1.-k*k);
    c*=1.-.2*t_thread*smoothstep(.1,.9,sin(s.x*2.*PI*t_knots*9.+k*2.2));
    c*=.78+.22*smoothstep(-.8,.6,z);
    float edge=1.-smoothstep(r+.0,r+.028,abs(dy));
    if(z>top){col=mix(mix(col,cInk*.6,edge*.55*step(.01,cover)),c,a);cover=max(cover,a);if(a>.5)top=z;}
    else{float b=a*(1.-cover);col=mix(col,c,b/max(.001,cover+b));cover+=b;}
  }
  col+=p_glow*.12;
  o=vec4(col,1.)*cover;
  if(t_beads>.5){float m=t_beads*4.,c=(fract(s.x*m)-.5)*2.*PI*1.1/m;vec2 q=vec2(c,s.y-mid);float R=.082*(1.+.2*p_pulse),d=length(q)-R,a=bfAA(d);
    vec3 b=mix(cC,cInk,smoothstep(.2,1.1,length(q-vec2(0,.02))/R)*.45);b=mix(b,vec3(1),bfAA(length(q-vec2(-.02,.03))-.018)*.8);o=vec4(b,1.)*a+o*(1.-a);}
  return o;
}`,
  palettes: [
    p('fiesta', '#ff5a7a', '#2f6fe0', '#ffd23f', '#fff5f2', '#15101a'), p('marina', '#f4f1e8', '#1f3f77', '#d9483b', '#f1f4f9', '#0b111c'), p('mossy', '#9cc25a', '#3f6b3a', '#f0e2b8', '#f5f8ec', '#10150c'),
    p('licorice', '#4a4458', '#e8467c', '#f6f0ff', '#f8f1f6', '#141018'), p('clay', '#e08a5a', '#8c3f2a', '#f7e3cd', '#fcf3ec', '#1a0f0a'), p('frost', '#a8dcf5', '#4a7fb5', '#ffffff', '#eff7fc', '#0b141b'),
    p('royal', '#f0c04a', '#5a2f9c', '#f7efff', '#f8f4fc', '#130c1f'), p('sherbet', '#ffb38a', '#ff6f91', '#c8f0df', '#fff4f0', '#1c1013'), p('forest', '#2f8f6b', '#14463d', '#f2b84b', '#eef7f3', '#0a1512'),
  ],
  traits: {
    cords: { choices: [2, 3, 3], labels: { 2: 'two cords', 3: 'three cords' } }, knots: { choices: [6, 8, 10, 12] }, thick: { range: [0.8, 1.2] }, thread: { choices: [0, 1], labels: { 0: 'smooth cord', 1: 'twisted thread' } },
    beads: { choices: [0, 0, 1, 2], labels: { 0: 'no beads', 1: 'four beads', 2: 'eight beads' } },
  },
  presets: {
    original: { palette: 'fiesta', traits: { cords: 3, knots: 8, thick: 1, thread: 1, beads: 0 } }, sailor: { palette: 'marina', traits: { cords: 2, knots: 8, thick: 1.2, thread: 1, beads: 0 } },
    bracelet: { palette: 'sherbet', traits: { cords: 3, knots: 10, thick: 0.9, thread: 0, beads: 1 } }, crown: { palette: 'royal', traits: { cords: 3, knots: 12, thick: 0.9, thread: 0, beads: 2 } }, rope: { palette: 'clay', traits: { cords: 2, knots: 12, thick: 1.1, thread: 1, beads: 0 } },
  },
  still({ colors, traits: t, activity, tiny }) {
    const n = t.cords!, knots = t.knots!, w = 5 * t.thick!, cols = [colors.a, colors.b, colors.c], steps = knots * (tiny ? 6 : 10), phase = (x: number, i: number) => x * 2 * Math.PI * knots + (i * 2 * Math.PI) / n;
    const at = (x: number, i: number) => onBorder(x % 1, 0.105 + Math.sin(phase(x, i)) * 0.062, t.corner).join(' ');
    const path = (i: number, on: (x: number) => boolean) => { let d = '', open = false; for (let j = 0; j < steps; j++) { const x = j / steps, y = (j + 1) / steps; if (on((x + y) / 2)) { d += open ? `L${at(y, i)}` : `M${at(x, i)}L${at(y, i)}`; open = true; } else open = false; } return d; };
    const height = (x: number, i: number) => (n < 3 ? Math.cos(phase(x, i)) : Math.sin(2 * phase(x, i)));
    const cord = (d: string, i: number) => `<path d="${d}" stroke="${mix(cols[i]!, colors.ink, 0.6)}" stroke-width="${(w + 0.9).toFixed(1)}"/><path d="${d}" stroke="${cols[i]}" stroke-width="${w.toFixed(1)}"/>`;
    let out = '<g fill="none" stroke-linejoin="round">';
    for (let i = 0; i < n; i++) out += cord(path(i, () => true), i);
    for (let i = 0; i < n; i++) out += cord(path(i, (x) => height(x, i) > 0.15), i);
    out += '</g>';
    for (let i = 0; i < t.beads! * 4; i++) { const [x, y] = onBorder((i + 0.5) / (t.beads! * 4), 0.105, t.corner); out += `<circle cx="${x}" cy="${y}" r="4.1" fill="${colors.c}" stroke="${mix(colors.c, colors.ink, 0.45)}"/>`; }
    return activity === 'failed' ? `<g opacity=".45">${out}</g>` : out;
  },
});
export default trenza;
