import { defineBorder, mix, onBorder, type Palette } from '../public';

// A plant that grew around the picture. A breeze goes through its leaves.
const p = (name: string, a: string, b: string, c: string, light: string, dark: string): Palette => ({ name, a, b, c, ink: mix(b, '#000000', 0.35), accent: b, glow: a, surface: { light, dark } });

export const hiedra = defineBorder({
  id: 'hiedra',
  name: 'Hiedra',
  material: 'living leaves',
  shader: `
float leaf(vec2 q,float l,float w){q.x-=l*.5;q.y=abs(q.y);float x=clamp(q.x/l+.5,0.,1.);float h=w*sin(PI*pow(x,.72));return max(q.y-h,abs(q.x)-l*.5)*.75;}
float stem(float x){return .04+sin(x*2.*PI*t_weave)*.03;}
vec4 border(vec2 uv){
  vec2 s=bfStrip(uv);s.x=fract(s.x+p_spin/(2.*PI)*.25);
  float len=2.*PI*1.07,grow=t_grow;
  // where it is bare, everything gets thin and ends
  float whole=step(.99,grow),gap=max(whole,smoothstep(0.,.07,abs(fract(s.x-t_start+.5)-.5)-(1.-grow)*.5));
  vec4 o=vec4(0);
  float st=bfAA(abs(s.y-stem(s.x))-.022*gap)*step(.01,gap);
  o=vec4(mix(cB,cInk,.35),1.)*st;
  float n=t_leaves;
  for(int layer=0;layer<2;layer++)for(int i=-1;i<=1;i++){
    float c=floor(s.x*n)+float(i),h=bfHash(vec2(mod(c,n),float(layer)*7.+1.)),x0=(c+.5+(h-.5)*.35)/n;
    float g=max(whole,smoothstep(0.,.09,abs(fract(x0-t_start+.5)-.5)-(1.-grow)*.5));
    if(g<.05)continue;
    vec2 q=vec2((s.x-x0)*len,s.y-stem(x0));
    float up=layer==0?1.:-1.;
    float wind=sin(uTime*2.2-x0*2.*PI*2.+h*2.)*(.2+.35*p_pulse);
    float ang=up*(layer==0?1.05:.55)+wind+(h-.5)*.5;
    q=q*bfRot(-ang);
    float l=(layer==0?.185:.165)*(.8+.35*h)*g*(1.+.04*p_pulse),d=leaf(q,l,l*t_round);
    float a=bfAA(d);
    vec3 col=mix(cB,cA,clamp(.35+q.x/l*.5+h*.35,0.,1.));
    col*=.88+.24*step(0.,q.y);
    col=mix(col,mix(cA,vec3(1),.35),(1.-smoothstep(.004,.004+uPx*1.5,abs(q.y)))*.5);
    col+=p_glow*.15;
    o=vec4(col,1.)*a+o*(1.-a);
  }
  if(t_bloom>.5){
    float m=t_bloom+2.;
    for(int i=0;i<=1;i++){
      float c=floor(s.x*m)+float(i)-.0,x0=(c+.02)/m;float g=max(whole,smoothstep(.02,.1,abs(fract(x0-t_start+.5)-.5)-(1.-grow)*.5));
      if(g<.1)continue;
      vec2 q=vec2((s.x-x0)*len,s.y-stem(x0)-.01);float an=atan(q.y,q.x)+sin(uTime*1.3+c)*.25,r=.098*g*(1.+.25*p_pulse+.2*p_joy);
      float d=length(q)-r*(.72+.28*cos(an*5.));float a=bfAA(d);
      vec3 col=mix(cC,mix(cC,cInk,.18),smoothstep(r,0.,length(q))*.6);
      col=mix(col,mix(vec3(1.,.8,.3),cC,.15),bfAA(length(q)-r*.3));
      o=vec4(col,1.)*a+o*(1.-a);
    }
  }
  return o;
}`,
  palettes: [
    p('garden', '#8ed05a', '#2f7d3f', '#ff8fb0', '#f3f9ec', '#0f170d'), p('autumn', '#f2a93b', '#b5451f', '#fff0c9', '#fdf5e9', '#1b0f08'),
    p('eucalyptus', '#a9d6c3', '#4a8a80', '#fff6ea', '#eff7f4', '#0c1615'), p('sakura', '#ffc2d4', '#c25a83', '#ffffff', '#fff2f6', '#1d0e15'),
    p('midnight', '#7f8cf5', '#36389c', '#ffe08a', '#f2f3fe', '#0d0e20'), p('mint', '#7fe8c0', '#1f9478', '#ffd9f0', '#edfbf5', '#0a1713'),
    p('wine', '#d4577a', '#7a1f45', '#ffd9a8', '#fcf0f3', '#1a0a11'), p('desert', '#d9c27a', '#8a6f38', '#ff8a5c', '#faf6e9', '#16120a'), p('lagoon', '#5cc8e8', '#1f6f9c', '#fff2a8', '#edf8fc', '#0a151b'),
  ],
  traits: {
    leaves: { choices: [14, 18, 22] }, round: { range: [0.2, 0.42] }, grow: { choices: [1, 1, 0.8, 0.62], labels: { 1: 'all the way round', 0.8: 'almost closed', 0.62: 'half grown' } },
    start: { range: [0, 1] }, weave: { choices: [4, 6, 9] }, bloom: { choices: [0, 1, 3, 5], labels: { 0: 'only leaves', 1: 'a few flowers', 3: 'flowers', 5: 'in full bloom' } },
  },
  presets: {
    original: { palette: 'garden', traits: { leaves: 18, round: 0.3, grow: 1, start: 0, weave: 6, bloom: 3 } }, laurel: { palette: 'desert', traits: { leaves: 22, round: 0.22, grow: 0.8, start: 0.75, weave: 4, bloom: 0 } },
    spring: { palette: 'sakura', traits: { leaves: 14, round: 0.4, grow: 1, start: 0.2, weave: 6, bloom: 5 } }, fall: { palette: 'autumn', traits: { leaves: 18, round: 0.34, grow: 0.62, start: 0.5, weave: 4, bloom: 0 } }, night: { palette: 'midnight', traits: { leaves: 22, round: 0.28, grow: 1, start: 0, weave: 9, bloom: 1 } },
  },
  still({ colors: { a, b, c, ink }, traits: t, activity, tiny }) {
    const { corner, leaves, round, grow, start, weave, bloom } = t as Record<string, number>, n = tiny ? 11 : leaves!, y = (x: number) => 0.04 + Math.sin(x * 2 * Math.PI * weave!) * 0.03;
    const bare = (x: number) => grow! >= 1 ? 1 : Math.min(1, Math.max(0, (Math.abs((((x - start! + 0.5) % 1) + 1) % 1 - 0.5) - (1 - grow!) * 0.5) / 0.09)), at = (x: number, d: number) => onBorder(((x % 1) + 1) % 1, d, corner);
    const closed = grow! >= 1, len = closed ? 1.02 : grow!, from = start! + (1 - len) / 2 + 0.01, points = Array.from({ length: 73 }, (_, i) => at(from + ((len - 0.02) * i) / 72, y(from + ((len - 0.02) * i) / 72)).join(' '));
    let out = `<path d="M${points.join('L')}" fill="none" stroke="${mix(b, ink, 0.35)}" stroke-width="2.2" stroke-linecap="round"/>`;
    for (const up of [1, -1]) for (let i = 0; i < n; i++) {
      const x = (i + 0.5 + (((i * 7 + (up > 0 ? 0 : 3)) % 5) / 5 - 0.4) * 0.35) / n, g = bare(x); if (g < 0.1) continue;
      const l = (up > 0 ? 0.215 : 0.18) * (tiny ? 1.3 : 1) * (0.8 + ((i * 3) % 4) * 0.1) * g, [x0, y0] = at(x, y(x)), [x1, y1] = at(x + 0.02, y(x)), way = Math.atan2(y1 - y0, x1 - x0) * (180 / Math.PI), px = l * 50, w = px * round! * 1.75;
      out += `<path transform="translate(${x0} ${y0}) rotate(${(way + (up > 0 ? 60 : -32)).toFixed(0)})" d="M0 0Q${(px * 0.4).toFixed(1)} ${(-w).toFixed(1)} ${px.toFixed(1)} 0Q${(px * 0.4).toFixed(1)} ${w.toFixed(1)} 0 0" fill="${mix(b, a, 0.45 + ((i * 5) % 4) * 0.15)}"/>`;
    }
    if (bloom) for (let i = 0; i < bloom + 2; i++) { const x = (i + 0.02) / (bloom + 2); if (bare(x) < 0.5) continue; const [cx, cy] = at(x, y(x) + 0.01); out += `<g transform="translate(${cx} ${cy})" fill="${c}">${[0, 72, 144, 216, 288].map((r) => `<circle r="2.3" cx="2.6" transform="rotate(${r})"/>`).join('')}<circle r="1.6" fill="#ffcc4d"/></g>`; }
    return activity === 'failed' ? `<g opacity=".45">${out}</g>` : out;
  },
});
export default hiedra;
