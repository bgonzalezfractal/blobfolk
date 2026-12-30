import { defineBorder, mix, onBorder, type Palette } from '../public';

// Lights that run around the picture and leave a trail. They slow down to a glow when nobody looks.
const p = (name: string, a: string, b: string, c: string, light: string, dark: string): Palette => ({ name, a, b, c, ink: c, accent: b, glow: a, surface: { light, dark } });

export const cometa = defineBorder({
  id: 'cometa',
  name: 'Cometa',
  material: 'trails of light',
  shader: `
vec4 border(vec2 uv){
  vec2 s=bfStrip(uv);float w=.075*t_width,mid=.1;
  float turn=s.x*t_way+p_spin/(2.*PI)-uTime*.16*t_way*t_way;
  float y=s.y-mid-sin(s.x*2.*PI*t_waves+uTime*1.5)*.025*step(.5,t_waves);
  float tube=1.-smoothstep(w*.35-uPx,w*.35+uPx,abs(y));
  vec4 o=vec4(cB,1.)*tube*.45;
  for(int i=0;i<4;i++){
    if(float(i)>=t_count)break;
    float f=fract(turn-float(i)/t_count),k=pow(f,t_count>2.5?2.2:3.2),r=w*(.35+.75*k)*(1.+p_pulse*.25);
    float d=abs(y)-r;
    // the round head, just before the trail starts again
    float ahead=(1.-f)*2.*PI*1.08;
    d=max(d,length(vec2(max(0.,r-ahead),y))-r);
    vec3 col=mix(cB,cA,smoothstep(0.,.7,f));col=mix(col,cC,smoothstep(.86,1.,f)*(1.-smoothstep(r*.3,r*.62,abs(y))));
    float a=bfAA(d)*smoothstep(0.,.25,f);
    o=vec4(col,1.)*a+o*(1.-a);
    float halo=exp(-max(d,0.)*16.)*k*(.28+.5*p_glow+.25*p_pulse)*smoothstep(.295,.2,s.y);
    o+=vec4(cA,1.)*halo*(1.-o.a);
  }
  if(t_sparks>.5){
    float n=26.,c=s.x*n,id=floor(c),h=bfHash(vec2(id,3.7)),life=fract(uTime*(.35+h*.4)+h*7.);
    vec2 q=vec2((fract(c)-.5)*(2.*PI*1.15/n),s.y-(.12+life*.15));
    float sp=bfAA(length(q)-.02*(1.-life))*step(.45,h);
    o=vec4(cC,1.)*sp+o*(1.-sp);
  }
  return o;
}`,
  palettes: [
    p('aurora', '#4ff0c0', '#5b5bf0', '#f2fff9', '#effaf7', '#0b1420'), p('ember', '#ff9a3d', '#e0303a', '#fff3c4', '#fff4ec', '#1c0d0a'),
    p('orchid', '#ff7ad9', '#7a3df0', '#ffeefb', '#fbf0fc', '#170c1f'), p('tide', '#4fc3ff', '#1c5bd8', '#e8fbff', '#eef7ff', '#08121f'),
    p('lime', '#c4f04a', '#2f9a5a', '#fbffe0', '#f5fbe9', '#0e170c'), p('gold', '#ffd25a', '#b5741a', '#fffbe6', '#fdf8ea', '#191206'),
    p('rose', '#ff8fa3', '#c8285f', '#fff0f0', '#fff1f3', '#1e0b12'), p('ice', '#b8e6ff', '#6f8fc4', '#ffffff', '#f1f6fb', '#0d131b'),
    p('candy', '#5ae0ff', '#f04fa0', '#fff7c2', '#f6f5fd', '#140f1e'),
  ],
  traits: {
    count: { choices: [1, 2, 2, 3, 4], labels: { 1: 'one comet', 2: 'two comets', 3: 'three comets', 4: 'four comets' } },
    way: { choices: [1, -1] }, width: { range: [0.8, 1.35] },
    waves: { choices: [0, 0, 5, 8], labels: { 0: 'smooth', 5: 'wavy', 8: 'rippled' } },
    sparks: { choices: [0, 1], labels: { 0: 'no sparks', 1: 'sparks' } },
  },
  presets: {
    original: { palette: 'aurora', traits: { count: 2, way: 1, width: 1, waves: 0, sparks: 1 } }, halley: { palette: 'gold', traits: { count: 1, way: 1, width: 1.35, waves: 0, sparks: 1 } },
    neon: { palette: 'candy', traits: { count: 4, way: -1, width: 0.9, waves: 0, sparks: 0 } }, storm: { palette: 'tide', traits: { count: 3, way: 1, width: 1.1, waves: 8, sparks: 1 } }, forge: { palette: 'ember', traits: { count: 2, way: -1, width: 1.3, waves: 5, sparks: 1 } },
  },
  still({ colors: { a, b, c }, traits: t, activity, tiny }) {
    const n = t.count!, way = t.way!, w = 3.75 * t.width!, wave = (x: number) => (t.waves! > 0 ? Math.sin(x * 2 * Math.PI * t.waves!) * 0.025 : 0), at = (x: number) => onBorder(((x % 1) + 1) % 1, 0.1 + wave(x), t.corner);
    const line = (from: number, to: number, steps: number) => Array.from({ length: steps + 1 }, (_, i) => at(from + ((to - from) * i) / steps).join(' ')).join('L');
    let out = `<path d="M${line(0, 1, t.waves! > 0 ? 80 : 48)}Z" fill="none" stroke="${b}" stroke-width="${w * 0.7}" opacity=".45"/>`;
    const parts = tiny ? 3 : 7, long = 0.75 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < parts; j++) {
      const k = (j + 1) / parts, from = (i / n) * way + 0.12 - way * long * (1 - j / parts), to = from + (way * long) / parts;
      out += `<path d="M${line(from, to, 5)}" fill="none" stroke="${mix(b, a, Math.min(1, k * 1.2))}" stroke-width="${(w * (0.7 + 1.5 * k ** 3)).toFixed(1)}" stroke-linecap="round"/>`;
      if (j === parts - 1) { const [x, y] = at(to); out += `<circle cx="${x}" cy="${y}" r="${(w * 0.75).toFixed(1)}" fill="${c}"/>`; }
    }
    return activity === 'failed' ? `<g opacity=".4">${out}</g>` : out;
  },
});
export default cometa;
