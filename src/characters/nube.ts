import { defineCharacter, mix, type Activity, type Feeling, type Pose, type PoseContext } from '../public';

// Nube: living weather. A small cloud of real vapour, marched through, lit by its own sun.
// It moves like air: it drifts, swells lobe by lobe and is always a bit late. The weather does the acting.

type Lobe = readonly [x: number, y: number, z: number, r: number];
interface Shape { name: string; lobes: readonly Lobe[]; top: number; sun: readonly [number, number]; kite: readonly [number, number] }
/** The silhouettes, shared by the shader and the still. The sun of each sits on its shoulder, on the lit side. */
const SHAPES: readonly Shape[] = [
  { name: 'heaped', top: 0.66, sun: [-0.62, 0.44], kite: [0.7, 0.72], lobes: [[0, -0.1, 0.12, 0.4], [-0.5, -0.14, 0.02, 0.29], [0.52, -0.17, 0, 0.25], [-0.33, 0.17, 0, 0.3], [0.37, 0.1, 0, 0.27], [0.02, 0.35, -0.02, 0.31], [-0.8, -0.25, 0, 0.16], [0.8, -0.27, 0, 0.14]] },
  { name: 'long', top: 0.34, sun: [-0.5, 0.26], kite: [0.62, 0.68], lobes: [[0.02, -0.12, 0.1, 0.32], [-0.36, -0.12, 0.04, 0.28], [0.41, -0.16, 0.04, 0.25], [-0.16, 0.07, -0.04, 0.25], [0.21, 0.02, -0.06, 0.24], [-0.65, -0.21, 0, 0.19], [0.68, -0.26, 0, 0.15], [-0.86, -0.3, 0, 0.1]] },
  { name: 'anvil', top: 0.68, sun: [-0.6, 0.12], kite: [0.78, 0.12], lobes: [[0, -0.12, 0.08, 0.39], [-0.29, -0.22, 0, 0.24], [0.3, -0.23, 0, 0.22], [0.02, 0.18, 0, 0.29], [0, 0.46, 0, 0.27], [-0.38, 0.5, 0, 0.21], [0.4, 0.5, 0, 0.21], [0.71, 0.57, 0, 0.13]] },
  { name: 'puff', top: 0.64, sun: [-0.62, 0.5], kite: [0.74, 0.68], lobes: [[0, 0, 0.06, 0.45], [-0.45, -0.14, 0, 0.26], [0.45, -0.15, 0, 0.25], [-0.4, 0.2, 0, 0.25], [0.41, 0.19, 0, 0.24], [0.01, 0.42, 0, 0.27], [-0.2, -0.24, 0.05, 0.27], [0.2, -0.24, 0.05, 0.27]] },
  { name: 'curl', top: 0.86, sun: [-0.62, 0.3], kite: [0.78, 0.56], lobes: [[0, -0.12, 0.1, 0.38], [-0.46, -0.18, 0, 0.26], [0.47, -0.17, 0, 0.26], [0.2, 0.12, 0, 0.29], [0.41, 0.36, 0, 0.19], [0.34, 0.6, 0, 0.165], [0.1, 0.73, 0, 0.14], [-0.09, 0.6, 0, 0.115]] },
  { name: 'two tiers', top: 0.72, sun: [-0.58, 0.36], kite: [0.72, 0.56], lobes: [[0, -0.12, 0.1, 0.4], [-0.47, -0.18, 0, 0.27], [0.48, -0.19, 0, 0.26], [-0.24, 0.0, 0, 0.27], [0.25, -0.01, 0, 0.26], [-0.2, 0.43, 0, 0.17], [0.2, 0.42, 0, 0.16], [0.01, 0.51, 0, 0.21]] },
];
const BASE = -0.4;
const f = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

const shader = `
const vec4 SH[${SHAPES.length * 8}]=vec4[](${SHAPES.flatMap((s) => s.lobes.map((l) => `vec4(${l.map(f).join(',')})`)).join(',')});
const float TOP[${SHAPES.length}]=float[](${SHAPES.map((s) => f(s.top)).join(',')});
vec4 LB[17];int N;float GR=0.,T0,T1;vec3 RO,RD;vec2 FACE;float PX,SD;
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 ink(vec3 c,float a){return vec4(c*a,a);}
// 3D noise kept in a flat texture: x = big billows, y = small ones
vec2 vapour(vec3 p){p=fract(p)*vec3(62.,62.,64.);float z=floor(p.z);vec2 q=(vec2(mod(z,8.),floor(z/8.))*64.+1.+p.xy)/512.;vec4 t=textureLod(uTex,q,0.);return mix(t.rb,t.ga,p.z-z);}
// a direction or an offset, from the stage to the cloud's own space
vec3 lin(vec3 v){v/=p_size;v.xy*=bfRot(p_tilt);v.y/=1.-p_squash*.24;v.xz/=1.+p_squash*.13;v.x-=v.y*p_lag;v.xz*=bfRot(p_turn);v.yz*=bfRot(-p_nod*.7);return v;}
vec3 toBody(vec3 p){return lin(p-vec3(p_x,p_y,0)-vec3(0,-.1,0))+vec3(0,-.1,0);}
// only lobes close to this ray are kept, so the sky around costs nothing
void add(vec3 c,float r){if(r<.012)return;vec3 o=c-RO;float a=dot(o,RD),h=(r+.24)*(r+.24)-dot(o,o)+a*a;if(h>0.){h=sqrt(h);T0=min(T0,a-h);T1=max(T1,a+h);LB[N]=vec4(c,r);N++;}}
float smooth0(vec3 p){float d=9.,y=p.y;p+=vec3(.034*sin(y*8.+uSeed)+.022*sin(p.z*11.+y*3.),.03*sin(p.x*7.+1.3),0.);for(int i=0;i<N;i++){float e=length(p-LB[i].xyz)-LB[i].w;GR=mix(GR,LB[i].w,clamp(.5+.5*(d-e)/.14,0.,1.));d=bfMin(d,e,.085);}
 return -bfMin(-d,y-(${f(BASE)})+.02*sin(p.x*7.+uTime*.4),.13);}
float lee(vec3 p){return smoothstep(.05,.85,dot(p.xy-vec2(0,-.05),vec2(.93*SD,-.3)))*(1.-smoothstep(.1,.0,length(p.xy-FACE)-.3));}
float map(vec3 p){float d=smooth0(p);if(d>.16)return d-.1;
 vec3 w=p*vec3(.86,.92,.86)+vec3(uSeed,.0,.0)+vec3(-uTime*.012*SD,-uTime*.018,uTime*.01);vec2 v=vapour(w);
 if(p_churn>.01)v=mix(v,vapour(w*1.15+vec3(.3,-uTime*.16,.4)),p_churn*.75);
 float calm=1.-.72*exp(-dot((p.xy-FACE)*vec2(1.6,2.6),(p.xy-FACE)*vec2(1.6,2.6))*3.)*step(0.,p.z);
 float l=lee(p);return d-t_puff*calm*smoothstep(-.1,.26,GR)*mix(1.,.45,smoothstep(.01,.045,PX))*(.2*(v.x-.45)+.055*(v.y-.5)*(1.+3.*l))+.06*l;}
void build(){N=0;T0=99.;T1=0.;int s=int(t_shape)*8;float bil=.05+.05*p_churn;
 for(int i=0;i<8;i++){vec4 l=SH[s+i];l.x*=t_wide*SD;float k=float(i),br=sin(uTime*(.62+.11*k)+k*2.4)*bil+p_churn*.07*sin(uTime*3.4+k*1.9);
  float small=smoothstep(.4,.2,l.w);l.w*=1.+br+(t_lobe-1.)*small+p_swell*.22*(.5+.5*sin(k*1.7));l.y=mix(l.y,min(l.y,-.2+l.y*.22),p_flat);l.w*=1.-.22*p_flat*small;
  l.x+=.03*sin(uTime*.45+k*1.3)*small;l.x*=1.+.12*p_wind*small;l.x+=SD*p_wind*.12*(l.y+.3);add(l.xyz,l.w);}
 if(p_ear>.01){float e=p_ear*(1.+.07*sin(uTime*4.));add(vec3(-SD*.46,.28,.16),.26*e);add(vec3(-SD*.58,.46,.28),.25*e);}
 if(p_wisp>.01){float a=p_wispA,w=p_wisp;vec2 o=vec2(-SD*(t_shape==2.?.34:.53)*t_wide,-.08);for(int i=0;i<4;i++){float k=float(i);o+=vec2(-SD*cos(a),sin(a))*.12*w;add(vec3(o,.12),(.165-.02*k)*w);a+=p_wispB;}}
 // a wisp trails, thins out and is made again
 for(int i=0;i<2;i++){float h=fract(uTime*.055+.5*float(i)),e=sin(h*PI);add(vec3(SD*((t_shape==2.?.36:t_shape<1.5?.66:.52)+.27*h)*t_wide,-.31+.1*h*h+.02*sin(uTime+float(i)*3.),-.05),.105*e*(1.-p_flat));}
}
vec4 eyes(vec2 q,float cover){
 vec4 o=vec4(0);float big=1.+.95*smoothstep(.014,.05,PX),e0=9.;vec2 look=vec2(uGaze.x*.095,uGaze.y*.075);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 g=q-vec2(s*t_gap*(1.+.2*(big-1.)),0.)-look;float joy=max(p_joy,s>0.?p_wink:0.),rest=p_rest*(1.-joy),full=(1.-joy)*(1.-rest);
  // blush
  vec2 b=(g-vec2(s*.085,-.1)+look*.4)/vec2(.085,.05);float bl=exp(-dot(b,b)*1.4)*t_blush*(1.-p_dim)*(1.+.4*p_joy);o=over(o,ink(mix(vec3(1.,.42,.5),cC,.12),bl*.45));
  vec2 r=t_eye==1.?vec2(.05,.05):t_eye==2.?vec2(.036,.075):t_eye==3.?vec2(.075,.08):vec2(.052,.068);r*=t_eyeSize*big*(1.+.3*p_wide);r.x*=1.+.1*p_wide;
  vec2 h=g*bfRot(-s*p_worry*.35);float e=bfEllipse(h,r);
  float lid=r.y*(2.05*p_open-1.)-p_focus*r.y*.24;e=max(e,g.y-lid-s*g.x*(p_focus*.03-p_worry*.45));e=max(e,-g.y-r.y*mix(1.2,.8,p_focus));
  e=mix(e,length(vec2(max(abs(g.x)-r.x*.85,0.),g.y+r.y*.3+g.x*g.x*2.))-.012*big,smoothstep(.3,.08,p_open));
  float ar=.058*t_eyeSize*big,th=.0165*big;e=mix(e,bfArc(g+vec2(0,ar*.6),ar,1.)-th,joy);e=mix(e,bfArc(g-vec2(0,ar*.5),ar,-1.)-th,rest);
  if(p_worry>.05){vec2 w=g-vec2(s*.0,r.y+.045*big);w.y+=s*w.x*p_worry*.5;e=min(e,length(vec2(max(abs(w.x)-.036*big,0.),w.y))-.0115*big*p_worry);}
  e0=min(e0,e);float a=1.-smoothstep(-PX,PX,e);vec2 u=h/r;vec3 k=cInk+cC*.22*smoothstep(-.1,-.95,u.y)*full*step(dot(cInk,vec3(1.)),1.5);
  if(t_eye!=2.){float gl=1.-smoothstep(.26-.12*p_focus,.26-.12*p_focus+PX*2.5/r.x,length(u-vec2(-.28,.36-.34*p_focus)-look*1.5));k=mix(k,vec3(1.),gl*full*(1.-.8*smoothstep(.018,.035,PX)));if(t_eye==3.)k=mix(k,vec3(1.),full*.8*(1.-smoothstep(.13,.13+PX*2.5/r.x,length(u-vec2(.34,-.3)-look))));}
  o=over(ink(k,a),o);}
 vec2 g=q-look*.9-vec2(0,-.095*max(1.,.8*big));float sm=clamp(p_smile,-1.,1.)*(1.-smoothstep(.0,.1,p_mouth)),e=9.;
 if(sm>.02)e=bfArc(g-vec2(0,.035),.043*sqrt(big),-1.)-.0125*sm*big;if(sm<-.02)e=bfArc(g+vec2(0,.05),.043*sqrt(big),1.)+.0125*sm*big;
 if(p_mouth>.03)e=min(e,bfEllipse(g-vec2(0,-.008),vec2(.022+.02*p_mouth,.01+.045*p_mouth)*big));
 float a=1.-smoothstep(-PX,PX,e);o=over(ink(mix(cInk,vec3(.95,.4,.45),smoothstep(.2,.8,p_mouth)*smoothstep(-.005,-.035,g.y)*.7),a),o);
 return o*cover;}
// ---- weather, drawn on the sky plane
float KIND;
vec4 orb(vec2 w){float r=p_orb;if(r<.01)return vec4(0);vec2 g=w-vec2(p_ox,p_oy);float l=length(g);if(l>r*2.6)return vec4(0);vec4 o=vec4(0);
 if(KIND==1.){float h=l/r;vec3 hot=mix(cC,vec3(1.,.98,.86),.62),k=mix(hot,cC*vec3(1.,.86,.72),smoothstep(-.75,.9,dot(g/r,normalize(vec2(SD*.5,-.8)))));
  float cor=exp(-max(l-r,0.)/r*4.2)*.5;o=ink(mix(cC,vec3(1.,.72,.3),.3),cor*smoothstep(2.4,1.2,h));
  if(p_rays>.01){float a=atan(g.y,g.x)+uTime*.25,c=PI/5.;a=mod(a,c)-c*.5;vec2 q=l*vec2(cos(a),sin(a));float ln=r*(1.62+.1*sin(uTime*2.));float e=bfSegment(q,vec2(r*1.36,0),vec2(mix(r*1.36,ln,p_rays),0))-r*.085*p_rays;o=over(ink(mix(cC,vec3(1.,.7,.2),.25),bfAA(e)),o);}
  o=over(ink(k,bfAA(l-r)),o);}
 else if(KIND==2.){vec2 q=vec2(g.x*SD,g.y)*bfRot(-.45);float e=max(l-r,-(length(q-vec2(r*.52,r*.16))-r*.82));float s=vapour(vec3(g/r*.16+.3,.2)).x;vec3 k=mix(cC*vec3(1.,.95,.8),vec3(1.,.98,.9),.2)*(.9+.14*s);k=mix(k,cC*.86,smoothstep(.3,-.9,dot(g/r,vec2(-.6,.75))));
  o=over(ink(k,bfAA(e)),ink(cC,.06*exp(-max(e,0.)/r*3.6)*smoothstep(2.4,1.2,l/r)));}
 else{vec2 q=g*bfRot(.12*sin(uTime*.9));float a=atan(q.x,q.y);a=abs(mod(a+PI*.2,PI*.4)-PI*.2);vec2 u=l*vec2(sin(a),cos(a)),T=vec2(0,r*1.08),V=r*.56*vec2(sin(PI*.2),cos(PI*.2)),n=normalize(vec2(T.y-V.y,V.x));float e=dot(u-T,n)-r*.09;vec3 k=mix(cC,vec3(1.,.98,.88),.5*smoothstep(.9,-.9,dot(q/r,vec2(.4*SD,-.8)))+.12);k*=1.-.1*smoothstep(.0,.6,a);
  o=over(ink(k,bfAA(e-r*.04)),ink(cC,.22*exp(-max(e,0.)/r*4.)*smoothstep(2.4,1.2,l/r)));}
 return o;}
vec3 bands(float k){k=clamp(k,0.,1.)*5.;vec3 c=mix(vec3(.99,.40,.45),vec3(1.,.66,.30),smoothstep(.3,.9,k));c=mix(c,vec3(1.,.86,.36),smoothstep(1.2,1.8,k));c=mix(c,vec3(.42,.84,.55),smoothstep(2.2,2.8,k));c=mix(c,vec3(.35,.68,.98),smoothstep(3.2,3.8,k));return mix(c,vec3(.66,.52,.95),smoothstep(4.2,4.8,k));}
vec4 bow(vec2 w){if(p_bow<.01)return vec4(0);float f=p_bowFull;vec2 c=mix(vec2(p_x+SD*.52*t_wide,p_y-.2),vec2(0,-.42),f);float R=mix(.42,1.13,f),W=mix(.15,.21,f);vec2 g=w-c;float l=length(g);if(abs(l-R+W*.5)>W)return vec4(0);
 float a=atan(g.y,-g.x*SD+1e-4)/PI;if(a<-.5)a+=2.;float grow=p_bow*1.12;float k=(R-l)/W;
 float al=smoothstep(-.02,.1,k)*smoothstep(1.02,.9,k)*smoothstep(grow,grow-.1,a)*smoothstep(-.03,.13,a);if(f<.99)al*=mix(smoothstep(1.02,.7,a),1.,f);else al*=smoothstep(1.03,.87,a);return ink(bands(k),al*.92);}
// fine slanted streaks that start inside the cloud
vec4 rain(vec2 w){if(p_rain+p_drip+p_snow<.01||w.y>p_y||w.y<-1.24)return vec4(0);vec4 o=vec4(0);float half0=.66*t_wide*p_size*(t_shape==2.?.66:t_shape==1.?1.15:1.);
 vec3 wet=mix(mix(cB,vec3(.2,.55,1.),.85),vec3(.55,.82,1.),.4);float down=w.y-(p_y-.3*p_size);
 if(p_rain>.01)for(int j=0;j<2;j++){float J=float(j),cw=.082-.014*J;vec2 q=w-vec2(p_x,0);q.x-=down*.2*SD*-1.;float i=floor(q.x/cw),h=bfHash(vec2(i,3.+J*7.)),h2=bfHash(vec2(i,9.+J*5.));float cx=(i+.5+(h-.5)*.5)*cw;if(abs(cx)>half0)continue;
  float per=.62+.2*h2,y=mod(q.y+uTime*(1.7+.5*h)+h*7.,per);float len=.15+.1*h2,th=max(.0115-.003*J,PX*.8);float e=abs(q.x-cx)-th*mix(1.,.35,clamp(y/len,0.,1.));
  float a=bfAA(e)*smoothstep(len,.0,y)*smoothstep(-PX*2.,PX*2.,y);a*=smoothstep(-1.2,-.92+.1*h,w.y)*step(h2,.35+p_rain*.7);o=over(o,ink(mix(wet,vec3(1.),.12),a*(.95-.3*J)*min(1.,p_rain*1.5)));}
 if(p_drip>.01)for(int j=0;j<3;j++){float J=float(j),t=uTime*.36+J*.37,h=fract(t),hs=bfHash(vec2(floor(t),J+2.));vec2 c=vec2(p_x+(J-1.)*.3*p_size+(hs-.5)*.16,p_y-.36*p_size-.75*h*h);vec2 q=w-c;float r=.034*smoothstep(0.,.15,h);q.x/=clamp(1.-q.y/(r*2.6+1e-4),.12,1.3);float e=length(q*vec2(1.,q.y>0.?.42:1.))-r;vec3 k=mix(wet,vec3(1.),.55*smoothstep(.6,.1,length(q-vec2(-r*.3,-r*.1))/max(r,1e-3)));o=over(o,ink(k,bfAA(e)*p_drip*smoothstep(-1.12,-.95,c.y)));}
 if(p_snow>.01){vec2 q=w-vec2(p_x,0);for(int j=0;j<2;j++){float J=float(j),cw=.21-.03*J;vec2 g=q;g.y+=uTime*(.13+.03*J);g.x+=.04*sin(w.y*5.+uTime*.8+J*2.);vec2 i=floor(g/cw);float h=bfHash(i+J*17.),h2=bfHash(i*1.7+4.);if(h>.14+.4*p_snow)continue;vec2 c=(i+.5+(vec2(h2,fract(h*7.))-.5)*.5)*cw;if(abs(c.x)>half0*1.12)continue;
  vec2 u=(g-c)*bfRot(uTime*.5*(h2-.5)+h2*6.);float r=(.027+.017*h2);float a=atan(u.y,u.x),l=length(u);a=abs(mod(a+PI/6.,PI/3.)-PI/6.);vec2 v=l*vec2(cos(a),sin(a));float e=bfSegment(v,vec2(0),vec2(r,0))-r*.13;e=min(e,bfSegment(v,vec2(r*.55,0),vec2(r*.86,r*.3))-r*.11);
  o=over(o,ink(mix(mix(cA,cB,.45),vec3(.62,.82,1.),.8),bfAA(e-max(0.,PX-.006))*p_snow*smoothstep(-1.12,-.9,w.y)));}}
 return o*smoothstep(p_y-.2*p_size,p_y-.36*p_size,w.y);}
float boltD(vec2 q){const vec2 V[7]=vec2[7](vec2(.16,1.),vec2(-.46,-.12),vec2(-.06,-.12),vec2(-.2,-1.),vec2(.48,.2),vec2(.1,.2),vec2(.44,1.));float d=9.,s=1.;for(int i=0;i<7;i++){vec2 a=V[i],b=V[(i+6)%7],e=b-a,w=q-a;vec2 c=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);d=min(d,dot(c,c));bvec3 k=bvec3(q.y>=a.y,q.y<b.y,e.x*w.y>e.y*w.x);if(all(k)||all(not(k)))s=-s;}return s*sqrt(d);}
vec4 bolt(vec2 w){if(p_bolt<.01)return vec4(0);float s=.2*p_bolt;vec2 c=vec2(p_x,p_boltY),q=(w-c)*bfRot(.08*sin(uTime*2.3));if(length(q)>.42)return vec4(0);
 float e=boltD(q/s)*s-.018*p_bolt;vec3 k=mix(cC,vec3(1.,.98,.8),.55*smoothstep(-.2,.9,q.y/s)+.25*smoothstep(.0,-.05,e));vec4 o=ink(cC*vec3(1.,.9,.7),.4*exp(-max(e,0.)*22.)*p_beat*smoothstep(.42,.25,length(q)));
 // short strokes of light at both sides, one beat after the other
 vec2 u=vec2(abs(q.x),q.y);for(int i=-1;i<=1;i++){float a=float(i)*.6;vec2 d=vec2(cos(a),sin(a));o=over(ink(cC*vec3(1.,.88,.62),bfAA(bfSegment(u,d*.24,d*(.24+.09*p_beat))-.0145)*smoothstep(.05,.35,p_beat)),o);}
 return over(ink(k,bfAA(e)),over(ink(cC*vec3(.92,.66,.38),bfAA(e-.012)),o));}
vec4 stars(vec2 w){if(p_stars<.01)return vec4(0);vec4 o=vec4(0);for(int i=0;i<3;i++){float k=float(i);vec2 c=i==0?vec2(.62,.62):i==1?vec2(.86,.3):vec2(.36,.86);c.x*=SD;vec2 g=abs(w-c-vec2(0,.015*sin(uTime*.7+k*2.)))/(.105-.022*k);float tw=.72+.28*sin(uTime*1.7+k*2.1);float e=(sqrt(g.x)+sqrt(g.y)-sqrt(p_stars*tw));float s=(.105-.022*k);o=over(o,ink(mix(cC,vec3(1.,.95,.75),.2),smoothstep(PX,-PX,e*s*.45)));}return o;}
vec4 flakes(vec2 w){if(p_burst<=.005||p_burst>=.995)return vec4(0);vec4 o=vec4(0);float k=p_burst;for(int i=0;i<16;i++){float f=float(i),h=bfHash(vec2(f,2.3)),h2=bfHash(vec2(f,7.1));float a=mix(.02,.98,(f+.5*h)/16.)*PI;float sp=.75+.5*h2;float out0=1.-exp(-k*3.6);vec2 c=vec2(cos(a)*1.12,sin(a)*1.02)*sp*out0*.95+vec2(0,.08-.7*k*k);c.x+=.05*sin(k*11.+f);vec2 g=(w-c)*bfRot(f+k*7.*(h-.5));float r=.075*(.65+.45*h)*sin(min(1.,k*1.1)*PI);if(length(g)>r*1.4)continue;
  float e;if(i%3==0){float l=length(g),b=atan(g.y,g.x);b=abs(mod(b+PI/6.,PI/3.)-PI/6.);vec2 v=l*vec2(cos(b),sin(b));e=min(bfSegment(v,vec2(0),vec2(r,0)),bfSegment(v,vec2(r*.55,0),vec2(r*.82,r*.3)))-r*.14;}else if(i%3==1)e=length(g)-r*.55;else e=bfBox2(g*vec2(1.,1.+abs(sin(k*16.+f))),vec2(r*.62,r*.36),r*.12);
  o=over(o,ink(i%3==0?mix(vec3(.5,.78,1.),cA,.3):bands(h2),bfAA(e)));}return o;}
vec4 kite(vec2 w){if(p_kite<.01)return vec4(0);vec2 k=vec2(p_kx+.03*sin(uTime*.8),p_ky+.03*sin(uTime*1.1+1.)),a=vec2(p_x+SD*.12,p_y+.1);vec4 o=vec4(0);if(length(w-k)>.8)return o;
 vec2 d=k-a;float t=clamp(dot(w-a,d)/dot(d,d),0.,1.);vec2 s=a+d*t+vec2(.05*SD,-.07)*4.*t*(1.-t);o=ink(mix(cInk,cB,.45),bfAA(length(w-s)-max(.006,PX*.6))*.85*p_kite);
 vec2 q=(w-k)*bfRot(SD*(.42+.1*sin(uTime*1.3)));q/=p_kite;float u=.0;for(int i=1;i<4;i++){float f=float(i);vec2 c=vec2(.03*sin(f*1.8-uTime*3.),-.19-.062*f);vec2 g=q-c;o=over(ink(i==2?cB:cC,bfAA(max(abs(g.y)-abs(g.x)*.7-.004,abs(g.x)-.032))),o);}
 float e=dot(vec2(abs(q.x),q.y>.04?(q.y-.04):-(q.y-.04)*.62),vec2(.76,.65))-.085;vec3 c=(q.x*(q.y-.04)>0.)?cC:cC.g<.7?vec3(1.,.93,.8):vec3(1.,.42,.42);c*=.94+.12*step(q.x*SD,0.);
 return over(ink(c,bfAA(e)),o);}
vec4 character(vec2 uv){
 PX=max(uPx,.0022);SD=t_side;FACE=vec2(0,-.15);KIND=t_comp==2.||t_comp==3.?t_comp:1.;
 vec3 w0=vec3(0,0,7.),wd=normalize(vec3(uv,-7.));RO=toBody(w0);RD=normalize(lin(wd));
 build();vec4 cl=vec4(0);
 vec3 night=vec3(.16,.2,.46),A=mix(cA,mix(cA,night,.62),p_night),B=mix(cB,mix(cB,night*.62,.7),p_night);
 A=mix(A,mix(A,vec3(1.,.9,.82),.16),p_warm);B=mix(B,mix(B,vec3(.96,.66,.62),.35),p_warm);
 A=mix(A,mix(B*1.04,vec3(.42,.5,.72),.35),p_storm*.62);A=mix(A,mix(A,B,.3),smoothstep(.01,.05,PX));B=mix(B,mix(B*.5,vec3(.17,.22,.42),.45),p_storm*.75);
 vec3 L=normalize(lin(vec3(-.55*SD,.8,.42))),H=mix(mix(A,vec3(1.),.62-.35*p_night-.3*p_storm),vec3(1.,.95,.84),p_warm*.7);
 vec3 O=toBody(vec3(p_ox,p_oy,p_oz*.75));float orbOn=smoothstep(0.,.12,p_orb);
 if(N>0){float t=T0,d=1.,end=T1,far=-1.,dif=0.;for(int i=0;i<28;i++){d=map(RO+RD*t);if(d<.003)break;t+=max(d*.8,.006);if(t>end)break;}
  if(t<end){float st=.026;vec4 acc=vec4(0);for(int i=0;i<14;i++){vec3 p=RO+RD*t;d=map(p);float le=lee(p),sf=max(mix(.022,.12,le),PX*1.2),de=clamp(-d/sf,0.,1.);
    if(de>.01){float a=1.-exp(-de*st*mix(46.,20.,le));
     dif=clamp(.5+.5*(map(p+L*.09)-d)/.09,0.,1.);if(far<0.||i%2==0)far=smoothstep(-.32,.2,smooth0(p+L*.36));
     float under=smoothstep(.05,-.42,p.y);float li=(dif*.66+.3)*mix(.42,1.,far)*(1.-.3*under)+.1*(1.-acc.a)*(1.-de);
     vec3 c=mix(B,A,smoothstep(.1,.7,li));c=mix(c,H,smoothstep(.62,1.02,li)*.85);c=mix(c,B*.86,.5*under*smoothstep(.6,.2,li));
     float od=length(p-O);vec3 gl=mix(cC,vec3(1.),.42);c=mix(c,gl*(.8+.3*dif),orbOn*(exp(-od*od*9.)*.8*(.3+.7*dif)+.12*exp(-od*od*1.6)));
     c=mix(c,vec3(1.,.87,.66),p_warm*.75*smoothstep(.35,.9,li)*smoothstep(.55,-.75,p.x*SD-p.y*.7));
     float fl=exp(-dot((p.xy-vec2(p_fx,.05))*vec2(1.5,1.9),(p.xy-vec2(p_fx,.05))*vec2(1.5,1.9))*2.2);c+=max(vec3(0.),1.-c*vec3(.96,.97,1.12))*vec3(1.,.95,.62)*min(1.,p_flash*fl*(1.5-.4*dif));
     acc+=(1.-acc.a)*vec4(c*a,a);}
    if(acc.a>.96)break;t+=st;st*=1.13;if(t>end)break;}
   if(acc.a>.93)acc/=acc.a;cl=acc;}}
 cl.rgb*=1.+.03*p_glow;
 float fz=.5,tf=(fz-RO.z)/RD.z;vec3 fp=RO+RD*tf;if(RD.z<-.2&&cl.a>.01){vec4 e=eyes(fp.xy-FACE,smoothstep(.2,.9,cl.a));cl=over(e,cl);}
 float g=dot(cl.rgb,vec3(.3,.59,.11));cl.rgb=mix(cl.rgb,g*vec3(.86,.9,.99)*(1.-.12*p_dim),p_dim*.8);
 vec4 o=vec4(0),ob=orb(uv);o=over(kite(uv),bow(uv));if(p_oz<=0.)o=over(ob,o);o=over(stars(uv),o);o=over(rain(uv),o);o=over(cl,o);if(p_oz>0.)o=over(ob,o);
 // breaths of vapour while it speaks
 if(p_puff>.01)for(int i=0;i<3;i++){float h=fract(uTime*.75+float(i)/3.),r=(.03+.115*h)*p_puff;vec2 c=vec2(p_x,p_y)+vec2(SD*(.03+.42*h),-.27-.62*h+.16*h*h)*p_size;vec2 q=uv-c;float n=vapour(vec3(q*1.6+h*.3,float(i)*.3)).x;float e=length(q)-r*(.72+.6*n);float lt=clamp(.55+dot(q/r,vec2(-SD*.4,.6)),0.,1.);o=over(ink(mix(mix(A,B,.55),H,lt),smoothstep(.012+.05*h,-.03*h-.004,e)*(1.-h)*smoothstep(.02,.3,h)*min(1.,p_puff*1.6)),o);}
 o=over(bolt(uv),o);o=over(flakes(uv),o);return vec4(min(o.rgb,vec3(o.a)),o.a);}
`;

/** Cauliflower noise in 3D, laid out as 64 slices of 64 x 64. Each texel also holds the next slice, so one read is enough. */
function vapourTile(size: number): Uint8Array {
  const P = 62, Z = 64, C = 4, pts: number[] = [], out = new Uint8Array(size * size * 4), v = new Float32Array(P * P * Z);
  let s = 90210;
  const rnd = () => ((s = (Math.imul(s, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  for (let i = 0; i < C * C * C * 3; i++) pts.push(0.1 + 0.8 * rnd());
  for (let z = 0, n = 0; z < Z; z++) for (let y = 0; y < P; y++) for (let x = 0; x < P; x++, n++) {
    const px = (x * C) / P, py = (y * C) / P, pz = (z * C) / Z, ix = Math.floor(px), iy = Math.floor(py), iz = Math.floor(pz);
    let best = 9;
    for (let c = -1; c < 2; c++) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
      const X = ix + a, Y = iy + b, W = iz + c, k = (((W & 3) * 4 + (Y & 3)) * 4 + (X & 3)) * 3;
      const dx = X + pts[k]! - px, dy = Y + pts[k + 1]! - py, dz = W + pts[k + 2]! - pz, d = dx * dx + dy * dy + dz * dz;
      if (d < best) best = d;
    }
    v[n] = Math.max(0, 1 - best);
  }
  const at = (x: number, y: number, z: number, m: number) => v[((((z * m) & 63) * P + ((y * m) % P)) * P) + ((x * m) % P)]!;
  for (let z = 0; z < Z; z++) for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) {
    const x = (i - 1 + P) % P, y = (j - 1 + P) % P, o = (((z >> 3) * 64 + j) * size + (z & 7) * 64 + i) * 4;
    for (let k = 0; k < 2; k++) {
      const w = (z + k) & 63;
      out[o + k] = 255 * (at(x, y, w, 1) * 0.68 + at(x, y, w, 2) * 0.32);
      out[o + 2 + k] = 255 * (at(x, y, w, 2) * 0.35 + at(x, y, w, 4) * 0.65);
    }
  }
  return out;
}

const { sin, cos, exp, abs, max, min, PI } = Math;
const smooth = (a: number, b: number, v: number) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const shapeOf = (t: Readonly<Record<string, number>>) => SHAPES[t.shape ?? 0] ?? SHAPES[0]!;
/** What this one carries when nothing happens: its companion and its weather. */
const own = ({ traits: t, time }: PoseContext): Pose => {
  const s = shapeOf(t), side = t.side ?? 1, c = t.comp ?? 0;
  return {
    orb: c >= 1 && c <= 3 ? [0, 0.19, 0.17, 0.17][c]! : 0, ox: s.sun[0] * 1.06 * side * (t.wide ?? 1), oy: s.sun[1] + 0.03 + 0.02 * sin(time * 0.7), oz: -0.3,
    kite: c === 4 ? 1 : 0, kx: s.kite[0] * side, ky: s.kite[1], snow: t.weather === 1 ? 0.7 : 0, bow: t.weather === 2 ? 1 : 0, bowFull: 0,
  };
};
const drift = (time: number, e: number): Pose => ({ x: sin(time * 0.43) * 0.035 * e, y: 0.02 + sin(time * 0.71) * 0.035 * e, lag: -cos(time * 0.43) * 0.05 * e, squash: sin(time * 0.71 + 0.9) * 0.1 * e, tilt: sin(time * 0.37 + 1) * 0.025 * e });
/** A push of air: rises fast, comes down slowly. */
const gust = (k: number) => (k <= 0 || k >= 1 ? 0 : sin(PI * k ** 0.6));

// ---- the still: the same lobes, flat
const n1 = (v: number) => String(Math.round(v * 10) / 10);
const RAINBOW = ['#fb6673', '#ffa84d', '#ffdb5c', '#6bd68c', '#59adfa', '#a885f2'];
function drawStill(k: { a: string; b: string; c: string; ink: string }, t: Readonly<Record<string, number>>, act: Activity, feeling: Feeling, tiny: boolean, uid: string): string {
  const s = shapeOf(t), side = t.side ?? 1, is = (v: Activity) => act === v, fail = is('failed'), work = is('working'), wait = is('waiting'), done = is('done'), think = is('thinking'), hear = is('listening'), sleepy = feeling === 'sleepy';
  const z = (fail ? 0.76 : wait ? 0.84 : done ? 0.7 : work ? 0.92 : think ? 0.9 : 1) * (tiny ? 55 : 48), cy = fail ? 62 : wait ? 63 : done ? 64 : work ? 42 : think ? 55 : 51, X = (x: number) => 50 + x * side * z * (t.wide ?? 1), Y = (y: number) => cy - y * z;
  const tone = (h: string, i: number) => { let o = h; if (work) o = mix(o, i ? mix(k.b, '#0c1430', 0.35) : k.b, 0.6); if (sleepy) o = mix(o, i ? '#1b2257' : '#5a68b8', 0.6); if (fail) o = mix(o, i ? '#6f7788' : '#b4bac6', 0.8); return o; };
  const A = tone(k.a, 0), B = tone(k.b, 1), H = feeling === 'happy' || done ? mix(A, '#ffe2ac', 0.8) : mix(A, '#ffffff', 0.4), C = k.c;
  const lobes: Lobe[] = s.lobes.filter(([, y, , r]) => !tiny || r > 0.17 || y > 0).map(([x, y, w, r], i) => [x, fail ? min(y, -0.2 + y * 0.22) : y, w, r * (fail && i > 2 ? 0.8 : 1) * (r < 0.3 ? (t.lobe ?? 1) : 1) * 1.04] as const);
  if (hear || feeling === 'curious') lobes.push([-0.56, 0.36, 0, 0.27]);
  // every lobe rests on the flat base
  const flat = lobes.map(([x, y, , r]) => [x, y - r < BASE + 0.12 ? BASE - 0.03 + r : y, r] as const), foot = flat.filter(([, y, r]) => y - r < BASE + 0.12), lx = min(...foot.map(([x]) => x)), rx = max(...foot.map(([x]) => x)), low = min(...foot.map(([, y]) => y));
  const xs = [X(lx), X(rx)], ring = (dx: number, dy: number) => flat.map(([x, y, r]) => { const R = Math.round(r * z * 10) / 10; return `M${n1(X(x) - R + dx)} ${n1(Y(y) + r * z - R + dy)}a${R} ${R} 0 0 1 ${n1(2 * R)} 0a${R} ${R} 0 0 1 ${n1(-2 * R)} 0Z`; }).join('') + `M${n1(min(...xs) + dx)} ${n1(Y(low) + dy)}H${n1(max(...xs) + dx)}V${n1(Y(BASE - 0.03) + dy)}H${n1(min(...xs) + dx)}Z`;
  const top = Y(Math.max(...flat.map(([, y, r]) => y + r))), base = Y(BASE - 0.03);
  let o = `<defs><linearGradient id="${uid}a" gradientUnits="userSpaceOnUse" x1="${50 - side * 8}" y1="${n1(top)}" x2="${50 + side * 8}" y2="${n1(base)}"><stop offset=".1" stop-color="${H}"/><stop offset=".55" stop-color="${A}"/><stop offset="1" stop-color="${mix(A, B, 0.85)}"/></linearGradient><linearGradient id="${uid}s" x1=".3" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="${mix(C, '#fffbe0', 0.5)}"/><stop offset="1" stop-color="${mix(C, '#ff9a2e', 0.35)}"/></linearGradient><linearGradient id="${uid}f" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><clipPath id="${uid}c"><path d="${ring(0, 0)}"/></clipPath></defs>`;
  const sun = (x: number, y: number, r: number, rays: boolean) => (rays ? `<path d="${[...Array(10).keys()].map((i) => { const q = (i * PI) / 5; return `M${n1(x + cos(q) * r * 1.4)} ${n1(y + sin(q) * r * 1.4)}L${n1(x + cos(q) * r * 1.75)} ${n1(y + sin(q) * r * 1.75)}`; }).join('')}" stroke="${mix(C, '#ff9a2e', 0.25)}" stroke-width="${n1(r * 0.2)}" stroke-linecap="round"/>` : '') + `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="url(#${uid}s)"/>`;
  const orb = (kind: number, x: number, y: number, r: number) => (kind === 2 ? `<path${side < 0 ? ` transform="translate(${n1(2 * x)} 0) scale(-1 1)"` : ''} d="M${n1(x + r * 0.35)} ${n1(y - r)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(r * 0.75)} ${n1(r * 1.25)}a${n1(r * 0.82)} ${n1(r * 0.82)} 0 0 1 ${n1(-r * 0.75)} ${n1(-r * 1.25)}Z" fill="url(#${uid}s)"/>` : kind === 3 ? `<path d="${[...Array(10).keys()].map((i) => { const q = (i * PI) / 5 - PI / 2, w = i % 2 ? r * 0.55 : r * 1.1; return `${i ? 'L' : 'M'}${n1(x + cos(q) * w)} ${n1(y + sin(q) * w)}`; }).join('')}Z" fill="url(#${uid}s)" stroke="${C}" stroke-width="${n1(r * 0.25)}" stroke-linejoin="round"/>` : sun(x, y, r, false));
  const arc = (x: number, y: number, R: number, w: number, from: number) => `<mask id="${uid}m" maskUnits="userSpaceOnUse" x="${n1(x - R)}" y="${n1(y - R)}" width="${2 * R}" height="${R}"><path d="M${n1(x - R)} ${n1(y - R)}h${2 * R}v${R}h${-2 * R}Z" fill="url(#${uid}f)"/></mask><g mask="url(#${uid}m)">` + RAINBOW.map((q, i) => { const r = R - (i + 0.5) * w; return `<path d="M${n1(x + side * r * cos(from))} ${n1(y - r * sin(from))}A${n1(r)} ${n1(r)} 0 0 ${side > 0 ? 1 : 0} ${n1(x + side * r)} ${n1(y)}" fill="none" stroke="${q}" stroke-width="${n1(w * 1.12)}"/>`; }).join('') + '</g>';
  const comp = t.comp ?? 0, calm = !(work || wait || fail || think || done || hear);
  // behind the cloud
  if (done) o += arc(50, 77, 48, tiny ? 2.8 : 2, PI) + sun(X(s.sun[0] * 1.02), Y(s.sun[1] + 0.02), tiny ? 11 : 9.5, !tiny);
  if (calm && t.weather === 2) o += arc(X(0.55), Y(-0.26), 21, tiny ? 1.6 : 1.3, PI * 0.7);
  if (calm && comp > 0 && comp < 4) o += orb(comp, X(s.sun[0] * 1.06), Y(s.sun[1] + 0.06), tiny ? 11 : 9);
  if (calm && comp === 4) { const x = X(s.kite[0]), y = Y(s.kite[1]) + 2, red = parseInt(C.slice(3, 5), 16) < 180 ? '#fff0d2' : '#ff6b6b'; o += `<path d="M${n1(X(0.15))} ${n1(Y(0.1))}Q${n1(X(s.kite[0] * 0.8))} ${n1(y + 14)} ${n1(x)} ${n1(y)}" fill="none" stroke="${mix(k.ink, k.b, 0.5)}" stroke-width=".7"/><g transform="translate(${n1(x)} ${n1(y)}) rotate(${side * 24}) scale(${tiny ? 1.4 : 1})"><path d="M0 -6.5L5 -1.5 0 7.5 -5 -1.5Z" fill="${C}"/><path d="M0 -6.5L5 -1.5H0ZM0 7.5L-5 -1.5H0Z" fill="${red}"/><path d="M-2 10l4 2v-2l-4 2zM-2 14l4 2v-2l-4 2z" fill="${red}"/></g>`; }
  if (think) o += orb(comp === 2 || comp === 3 ? comp : 1, 50 + side * 27, tiny ? 17 : 16, tiny ? 11 : 8);
  if (work) o += `<path d="${(tiny ? [-22, -4, 14] : [-27, -17, -7, 3, 13, 23, -21, -9, 6, 18]).map((x, i) => { const y = tiny ? 70 + (i % 2) * 6 : (i > 5 ? 84 : 67) + ((i * 7) % 5) * 1.6; return `M${50 + side * x} ${n1(y)}l${side * (tiny ? 3 : 1.8)} ${tiny ? 15 : 8.5}`; }).join('')}" stroke="${mix(k.b, '#4c9dff', 0.88)}" stroke-width="${tiny ? 5 : 1.9}" stroke-linecap="round"/>`;
  if ((calm || think) && t.weather === 1 && !tiny) o += `<path d="${[[-25, 80], [-9, 87], [6, 79], [22, 86], [-17, 93], [14, 94]].map(([x, y]) => [0, 1, 2].map((i) => { const q = (i * PI) / 3 + x!, R = 2.5; return `M${n1(50 + x! - R * cos(q))} ${n1(y! - R * sin(q))}L${n1(50 + x! + R * cos(q))} ${n1(y! + R * sin(q))}`; }).join('')).join('')}" stroke="${mix(k.b, '#a8d4ff', 0.5)}" stroke-width=".9" stroke-linecap="round"/>`;
  if (fail || feeling === 'worried') o += `<path d="M${50 - side * 17} ${n1(base + 3)}q4.4 6.5 0 8.6q-4.4 -2.1 0 -8.6Z" fill="${mix(k.b, '#4c9dff', 0.88)}" stroke="${mix(k.b, '#4c9dff', 0.88)}" stroke-width="${tiny ? 3 : 0.5}"/>` + (tiny ? '' : `<path d="M${50 + side * 12} ${n1(base + 13)}q3.4 5 0 6.6q-3.4 -1.6 0 -6.6Z" fill="${mix(k.b, '#4c9dff', 0.88)}" opacity=".7"/>`);
  if (sleepy) o += `<path d="${(tiny ? [[31, 18, 11]] : [[31, 20, 5.5], [42, 34, 3.8], [18, 8, 4]]).map(([x, y, r]) => `M${50 + side * x!} ${y! - r!}q0 ${r} ${r} ${r}q${-r!} 0 ${-r!} ${r}q0 ${-r!} ${-r!} ${-r!}q${r} 0 ${r} ${-r!}Z`).join('')}" fill="${C}"/>`;
  // the cloud: shade first, then the lit vapour moved towards the sun
  o += `<path d="${ring(0, 0)}" fill="${mix(A, B, 0.8)}"/><g clip-path="url(#${uid}c)"><path d="${ring(-side * 1.8, -3.4)}" fill="url(#${uid}a)"/>`;
  if (!tiny) for (const i of [3, 4, 5, 1, 8]) { const l = flat[i]; if (l && l[2] > 0.21) o += `<path d="M${n1(X(l[0]) + side * l[2] * z * 0.55)} ${n1(Y(l[1]) - l[2] * z * 0.62)}A${n1(l[2] * z * 0.83)} ${n1(l[2] * z * 0.83)} 0 0 ${side > 0 ? 0 : 1} ${n1(X(l[0]) - side * l[2] * z * 0.78)} ${n1(Y(l[1]) - l[2] * z * 0.28)}" fill="none" stroke="${mix(H, '#ffffff', 0.5)}" stroke-width="2" stroke-linecap="round" opacity=".75"/>`; }
  o += '</g>';
  if (wait) { const y = max(13, top - 13), q = tiny ? 1.35 : 1; o += `<path transform="translate(50 ${n1(y)}) scale(${q})" d="M2 -11L-6 1.5H-1L-3 11L6 -2.5H1.2L5.5 -11Z" fill="url(#${uid}s)" stroke="${mix(C, '#e08a1e', 0.5)}" stroke-width="1.3" stroke-linejoin="round"/>`; if (!tiny) o += `<path d="${[-1, 1].map((e) => [-0.6, 0, 0.6].map((v) => `M${n1(50 + e * 11 * cos(v))} ${n1(y + 11 * sin(v))}L${n1(50 + e * 15.5 * cos(v))} ${n1(y + 15.5 * sin(v))}`).join('')).join('')}" stroke="${mix(C, '#ff9a2e', 0.25)}" stroke-width="1.5" stroke-linecap="round"/>`; }
  // face
  const joy = done || feeling === 'happy', wide = feeling === 'surprised' || feeling === 'curious' || wait || hear, sad = fail || feeling === 'worried', big = (tiny ? 1.75 : 1.05) * (t.eyeSize ?? 1), g = (t.gap ?? 0.2) * z * (tiny ? 1.3 : 1), ey = Y(-0.13) + (tiny ? -1 : 0), dx = think ? side * 2.4 : 0, dy = think ? -2 : work ? 1 : 0;
  const line = (d: string, w: number) => `<path d="${d}" fill="none" stroke="${k.ink}" stroke-width="${n1(w)}" stroke-linecap="round"/>`;
  for (const e of [-1, 1]) {
    const x = 50 + e * g + dx, y = ey + dy;
    if (!tiny && !fail) o += `<ellipse cx="${n1(x + e * 3.6)}" cy="${n1(y + 5.2)}" rx="3.7" ry="2.1" fill="#ff6f86" opacity="${n1((t.blush ?? 0.8) * 0.45)}"/>`;
    if (joy || sleepy) { const w = 3 * big, u = sleepy && !joy ? 1 : -1; o += line(`M${n1(x - w)} ${n1(y - u * 0.8)}q${n1(w)} ${n1(u * w * 1.35)} ${n1(2 * w)} 0`, tiny ? 4.4 : 1.8); continue; }
    const kind = t.eye ?? 0, rx = [2.5, 2.4, 1.8, 3.4][kind]! * big * (wide ? 1.2 : 1), ry = [3.2, 2.4, 3.6, 3.6][kind]! * big * (wide ? 1.2 : 1) * (work ? 0.62 : 1);
    o += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${k.ink}"/>`;
    if (!tiny && kind !== 2) o += `<circle cx="${n1(x - rx * 0.25)}" cy="${n1(y - ry * 0.35)}" r="${n1(rx * 0.32)}" fill="#fff"/>`;
    if (sad && !tiny) o += line(`M${n1(x + e * 3)} ${n1(y - ry - 1.2)}L${n1(x - e * 1.4)} ${n1(y - ry - 3.2)}`, 1.1);
  }
  if (!tiny) { const x = 50 + dx, y = ey + dy + 4.6; o += act === 'speaking' || feeling === 'surprised' || wait ? `<ellipse cx="${n1(x)}" cy="${n1(y + 0.8)}" rx="1.7" ry="2.3" fill="${k.ink}"/>` : line(sad ? `M${n1(x - 1.9)} ${n1(y + 1.4)}q1.9 -2.2 3.8 0` : `M${n1(x - 1.9)} ${n1(y)}q1.9 ${work ? 0.6 : 2.4} 3.8 0`, 1.2); }
  if (act === 'speaking' && !tiny) o += [[7, 77, 3], [14, 85, 4.4], [24, 90, 5.6]].map(([x, y, r]) => `<circle cx="${50 + side * x!}" cy="${y}" r="${r}" fill="${mix(A, B, 0.3)}"/><circle cx="${n1(50 + side * (x! - r! * 0.15))}" cy="${n1(y! - r! * 0.2)}" r="${n1(r! * 0.8)}" fill="${H}"/>`).join('');
  return o;
}

export const nube = defineCharacter({
  id: 'nube',
  name: 'Nube',
  material: 'living weather',
  shader,
  texture: { size: 512, pixels: vapourTile },
  palettes: [
    { name: 'clear day', a: '#d3e9ff', b: '#6fa3ee', c: '#ffc93d', ink: '#1b2547', accent: '#2f6fd6', glow: '#a9d2ff', surface: { light: '#edf6ff', dark: '#0a1424' } },
    { name: 'sunrise', a: '#ffd5c6', b: '#ee86a4', c: '#ffc04a', ink: '#471c3a', accent: '#c9476f', glow: '#ffc2b5', surface: { light: '#fff3ee', dark: '#1f0d15' } },
    { name: 'golden hour', a: '#ffe0a0', b: '#ec8a62', c: '#ff7a45', ink: '#472012', accent: '#b9580f', glow: '#ffd08a', surface: { light: '#fff7e8', dark: '#1d1106' } },
    { name: 'storm', a: '#a3b2c9', b: '#46556f', c: '#ffd83b', ink: '#121726', accent: '#4a5c7d', glow: '#b9c7de', surface: { light: '#f0f3f8', dark: '#0e121b' } },
    { name: 'night', a: '#6f85dc', b: '#27327e', c: '#ffe08a', ink: '#fff6d6', accent: '#3a49ad', glow: '#8b9ef0', surface: { light: '#eff1ff', dark: '#080a1c' } },
    { name: 'lavender dusk', a: '#e0d2ff', b: '#8f79dc', c: '#ffbf6e', ink: '#2a1a52', accent: '#6d53c4', glow: '#cdb9ff', surface: { light: '#f6f1ff', dark: '#130d24' } },
    { name: 'mint morning', a: '#c6f3e2', b: '#4db8a8', c: '#ffcf4f', ink: '#0f3436', accent: '#12806f', glow: '#a4ecd6', surface: { light: '#edfbf6', dark: '#07191a' } },
    { name: 'cotton candy', a: '#ffcdea', b: '#8b9cf5', c: '#ffd75e', ink: '#33225c', accent: '#c14b9b', glow: '#ffbfe6', surface: { light: '#fff1fa', dark: '#1a0d1e' } },
    { name: 'red evening', a: '#ffb3a0', b: '#a3427e', c: '#ffd07a', ink: '#330e2e', accent: '#b13a5e', glow: '#ff9f90', surface: { light: '#fff0ed', dark: '#1c0a15' } },
    { name: 'sea fog', a: '#d5e6e8', b: '#7499a8', c: '#ff9d6e', ink: '#1a2e3a', accent: '#3f7386', glow: '#bcd8dd', surface: { light: '#f0f6f7', dark: '#0b161b' } },
  ],
  traits: {
    shape: { choices: [0, 1, 2, 3, 4, 5], labels: Object.fromEntries(SHAPES.map((s, i) => [i, s.name])) },
    side: { choices: [1, -1], labels: { 1: 'light from the left', [-1]: 'light from the right' } },
    wide: { range: [0.92, 1.06] },
    lobe: { range: [0.9, 1.14] },
    puff: { range: [0.7, 1.25] },
    comp: { choices: [0, 1, 2, 3, 4, 0], labels: { 0: 'alone', 1: 'tiny sun', 2: 'crescent moon', 3: 'star', 4: 'kite' } },
    weather: { choices: [0, 0, 1, 2], labels: { 0: 'calm', 1: 'light snow', 2: 'piece of rainbow' } },
    eye: { choices: [0, 1, 2, 3], labels: { 0: 'glossy', 1: 'beads', 2: 'tall', 3: 'big' } },
    eyeSize: { range: [0.95, 1.2] },
    gap: { range: [0.165, 0.235] },
    blush: { range: [0.5, 1] },
  },
  presets: {
    original: { palette: 'clear day', traits: { shape: 0, side: 1, wide: 1, lobe: 1, puff: 1, comp: 0, weather: 0, eye: 0, eyeSize: 1.08, gap: 0.2, blush: 0.8 } },
    'little moon': { palette: 'night', traits: { shape: 4, side: 1, wide: 0.98, lobe: 1, puff: 0.8, comp: 2, weather: 0, eye: 2, eyeSize: 1.05, gap: 0.19, blush: 0.5 } },
    thunderhead: { palette: 'storm', traits: { shape: 2, side: -1, wide: 1.02, lobe: 1.1, puff: 1.25, comp: 0, weather: 0, eye: 1, eyeSize: 1.1, gap: 0.18, blush: 0.5 } },
    candy: { palette: 'cotton candy', traits: { shape: 5, side: 1, wide: 0.98, lobe: 1.12, puff: 0.9, comp: 0, weather: 2, eye: 3, eyeSize: 1.05, gap: 0.22, blush: 1 } },
    breeze: { palette: 'mint morning', traits: { shape: 1, side: 1, wide: 1, lobe: 1, puff: 1, comp: 4, weather: 0, eye: 0, eyeSize: 1, gap: 0.23, blush: 0.7 } },
    'first snow': { palette: 'lavender dusk', traits: { shape: 3, side: 1, wide: 1, lobe: 1.05, puff: 1.1, comp: 0, weather: 1, eye: 1, eyeSize: 1.15, gap: 0.21, blush: 1 } },
    dawn: { palette: 'sunrise', traits: { shape: 0, side: -1, wide: 1.04, lobe: 0.95, puff: 1.2, comp: 1, weather: 0, eye: 2, eyeSize: 1.1, gap: 0.18, blush: 0.9 } },
  },
  params: {
    size: 1, lag: 0, wind: 0, swell: 0, churn: 0, flat: 0, ear: 0, wisp: 0, wispA: 0, wispB: 0, puff: 0, focus: 0, smile: 0.8,
    storm: 0, night: 0, warm: 0, flash: 0, fx: 0, orb: 0, ox: -0.5, oy: 0.4, oz: -0.3, rays: 0, rain: 0, drip: 0, snow: 0,
    bow: 0, bowFull: 0, bolt: 0, boltY: 0.9, beat: 0, stars: 0, burst: 0, kite: 0, kx: 0.6, ky: 0.6,
  },
  transition: { seconds: 0.9 },
  poster: { thinking: 3.6, working: 0.62, waiting: 0.62, done: 4, failed: 3, speaking: 0.7 },
  activities: {
    idle: (t, c) => ({ ...own(c), ...drift(c.time, c.energy) }),
    // Leans in and one lobe grows towards you. The rest of the air stops.
    listening: (t, c) => ({ ...own(c), tilt: -0.13 * (c.traits.side ?? 1), nod: 0.06, y: 0.0, size: 1.05, ear: 1, wide: 0.35, smile: 0.5, x: 0.05 * (c.traits.side ?? 1), kite: 0, orb: 0 }),
    // A small sun or moon goes around, in front and behind. It dims and lights with it.
    thinking: (t, c) => {
      const a = t * 1.25 + 0.5, s = shapeOf(c.traits), x = cos(a), z = sin(a);
      return { ...drift(c.time, 0.5), y: -0.06, size: 0.92, turn: x * 0.22 + 0.12 * sin(t * 0.5), orb: 0.15 + 0.02 * z, ox: x * 0.95, oy: min(0.72, s.top * 0.55 + 0.2) + z * -0.14, oz: z, storm: 0.28 - 0.2 * z, lookX: x * 0.85, lookY: 0.75, smile: 0.25, nod: -0.1, snow: c.traits.weather === 1 ? 0.5 : 0 };
    },
    speaking: (t, c) => ({ ...own(c), ...drift(c.time, 0.8), mouth: c.voice, puff: 0.45 + c.voice * 0.55, swell: c.voice * 0.45, squash: -c.voice * 0.12 + 0.03, tilt: sin(c.time * 1.9) * 0.04, smile: 0.5 }),
    // A small storm with a job to do.
    working: (t, c) => {
      const b = t * 1.15, k = b - Math.floor(b), n = Math.floor(b), hit = exp(-k * 9) + (k > 0.16 ? 0.7 * exp(-(k - 0.16) * 14) : 0);
      return { y: 0.16 + sin(t * 1.4) * 0.02, x: sin(t * 0.9) * 0.02, size: 0.95, churn: 1, storm: 1, rain: 1, flash: hit * 0.95, fx: [-0.35, 0.3, 0.02, 0.42, -0.15][n % 5]!, squash: 0.05 + sin(b * PI * 2) * 0.06, focus: 1, open: 0.86, lookX: sin(t * 1.3) * 0.4, lookY: -0.4, smile: 0.4, nod: 0.06 };
    },
    // Swells and rises again and again, with a bolt over its head.
    waiting: (t, c) => {
      const k = (t * 0.8) % 1, up = gust(k), top = shapeOf(c.traits).top, y = -0.26 + up * 0.17;
      return { size: 0.83, y, swell: up * 0.75, squash: -up * 0.3 + 0.05, bolt: 0.72 + 0.4 * up, boltY: min(1.0, y + top * 0.83 + 0.33), beat: up, flash: up * 0.28, wide: 0.45 + up * 0.2, lookY: 0.06, smile: 0.3, mouth: 0.18 + 0.2 * up, churn: 0.15, tilt: sin(t * 1.25) * 0.03 };
    },
    // The rain stops, the sun comes out and the rainbow stays.
    done: (t, c) => {
      const s = shapeOf(c.traits), side = c.traits.side ?? 1, open = smooth(0.25, 1.5, t), rise = gust((t - 0.2) / 1.5), sun = smooth(0.5, 1.6, t), d = drift(c.time, 0.7);
      return { ...d, size: 0.8, y: -0.22 + rise * 0.16 + d.y!, squash: -rise * 0.35 + d.squash!, swell: rise * 0.6, rain: 1 - smooth(0, 0.6, t), bow: open, bowFull: 1, joy: 1, smile: 1, warm: 0.55, glow: 0.7, orb: 0.21 * sun, ox: s.sun[0] * side * 0.92, oy: s.sun[1] * 0.8 - 0.24 + 0.14 * sun, oz: -0.3, rays: smooth(1.1, 1.9, t) };
    },
    // Shrinks into a low grey strip. A few slow drops.
    failed: (t, c) => ({ size: 0.74, y: -0.3 + sin(c.time * 0.5) * 0.015, flat: 1, squash: 0.35 + sin(c.time * 0.8) * 0.03, dim: 0.85, storm: 0.25, drip: 1, worry: 1, lookY: -0.4, smile: -0.8, open: 0.85, nod: 0.05 }),
  },
  feelings: {
    happy: (t, { time }) => ({ joy: 1, warm: 0.8, glow: 0.6, swell: 0.18 + 0.12 * sin(time * 2.4), squash: sin(time * 2.4) * 0.12, tilt: sin(time * 1.2) * 0.05, smile: 0.2 }),
    curious: (t, { time, traits }) => ({ tilt: -0.17 * (traits.side ?? 1), wide: 0.5, ear: 0.55, lookX: 0.3 + sin(time * 0.9) * 0.2, lookY: 0.25, smile: -0.4, squash: -0.12 }),
    worried: (t, { time }) => ({ worry: 1, size: -0.1, dim: 0.35, wind: 0.25, x: sin(time * 13) * 0.006, lookX: sin(time * 1.3) * 0.3, lookY: -0.15, smile: -1.5, drip: 0.6 }),
    surprised: (t) => ({ wide: 1, mouth: 0.6, smile: -0.8, swell: 0.75 + 0.5 * exp(-t * 3) * cos(t * 9), squash: -0.25 - 0.35 * exp(-t * 3) * cos(t * 9), y: 0.05, size: 0.03 }),
    sleepy: (t, { time }) => ({ rest: 1, night: 1, stars: 1, squash: 0.22 + sin(time * 0.8) * 0.14, y: -0.06, tilt: 0.04, smile: -0.4, rain: 0 }),
  },
  gestures: {
    nod: { seconds: 1.2, pose: (k) => { const e = sin(k * PI); return { nod: sin(k * PI * 4) * 0.42 * e, y: -sin(k * PI * 4) * 0.05 * e, squash: sin(k * PI * 4 - 0.7) * 0.3 * e, lookY: -sin(k * PI * 4) * 0.4 * e }; } },
    wave: { seconds: 2, pose: (k) => { const e = min(1, sin(k * PI) * 1.8); return { wisp: e, wispA: e * (0.5 + sin(k * PI * 7) * 0.4), wispB: e * (0.12 + sin(k * PI * 7 - 1.1) * 0.26), tilt: e * 0.05, joy: e, x: 0 }; } },
    celebrate: { seconds: 2.2, pose: (k) => { const e = sin(k * PI), j = gust(k * 1.15); return { y: j * 0.14, swell: j * 0.6, squash: -j * 0.35 + sin(k * PI * 5) * 0.12 * e, tilt: sin(k * PI * 4) * 0.12 * e, burst: k, size: -0.14 * e, joy: min(1, e * 2.5), warm: e * 0.7, glow: e }; } },
  },
  still({ colors: { a, b, c, ink }, traits: t, activity: act, feeling, tiny, uid }) { return drawStill({ a, b, c, ink }, t, act, feeling, tiny, uid); },
});
export default nube;
