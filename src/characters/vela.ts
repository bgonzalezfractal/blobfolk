import { defineCharacter, mix, toHex, toRgb, type Activity, type Feeling, type Pose, type PoseContext, type PoseFn, type StillInput } from '../public';

// Vela: warm wax with a living flame. The wax is heavy: it leans, sinks and runs. The flame weighs nothing:
// it stands straight up whatever the body does, and it is the part that acts.
//
// The wax is solid and marched. The wick, the flame and the smoke are drawn flat at the point where the wick stands.

const shader = `
const float FL=-.74,DROPS=7.;
float rad;
float dropHash(float i){i=mod(i+14.,DROPS);return fract(sin(i*12.9+t_pour*37.)*43.7);}
// screen to wax: jump, lean, look down, squash, slump, turn
mat2 mTilt,mNod,mTurn;float sq,sw;
vec3 toWax(vec3 p){p-=vec3(p_x,FL+p_y,0);p.xy*=mTilt;p.yz*=mNod;p.y/=sq;p.x-=p_bend*p.y*p.y;p.xz/=sw;p.xz*=mTurn;return p;}
vec2 toScreen(vec3 p){p.xz=mTurn*p.xz;p.xz*=sw;p.x+=p_bend*p.y*p.y;p.y*=sq;p.yz=mNod*p.yz;p.xy=mTilt*p.xy;return p.xy+vec2(p_x,FL+p_y);}
float radius(float y){float k=clamp(y/t_tall,0.,1.);return rad*mix(1.,t_taper,k)*(t_cut>2.5?1.+.075*sin(k*t_tall*17.+1.2):1.);}
float rim(float a){return .035*sin(a*2.+t_pour*6.3)+.022*sin(a*3.-t_pour*11.);}
float dish(vec3 p){vec2 q=vec2(length(p.xz),p.y);float D=rad+.17;
 float d=min(bfSegment(q,vec2(0,.0),vec2(D-.08,.0)),bfSegment(q,vec2(D-.08,.0),vec2(D+.03,.085)))-.032;
 if(t_foot>1.5){vec2 h=p.xy-vec2(t_side*(D+.13),.075);d=min(d,length(vec2(length(h)-.105,p.z))-.034);}return d;}
float wax(vec3 p){float r=length(p.xz),a=atan(p.x,p.z),R=radius(p.y),y=p.y;
 if(t_cut>.5&&t_cut<2.5)R*=1.+(t_cut<1.5?.045*cos(a*10.):.095*cos(a*5.+y*5.5));
 float T=t_tall+rim(a)*smoothstep(.02,rad*.6,r);vec2 q=vec2(r-R,abs(y-T*.5)-T*.5)+.08;
 float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.08;
 // the bowl the flame has melted
 float bowl=length(vec2(r/(rad*t_taper*.8),(y-T-.03)/.13))-1.;d=-bfMin(-d,bowl*.11,.05);
 // foot: wax that ran down and set
 float f=t_foot>.5?.09:.17;d=bfMin(d,bfEllipsoid(p-vec3(0,.035,0),vec3(rad+f+.045*sin(a*3.+t_pour*20.)+.03*sin(a*5.+t_pour*9.),.075,rad+f+.045*sin(a*3.+t_pour*20.))),.2);
 if(d>.5)return d;
 // drips: one per slice around, short in front of the face
 float st=2.*PI/DROPS,b=a+t_pour*.9,i=floor(b/st+.5),c=i*st-t_pour*.9,h=dropHash(i),front=smoothstep(.35,1.1,abs(c));
 float len=t_tall*t_drips*mix(.12+.1*h,.25+.6*h,front);vec3 o=vec3(r*sin(a-c),y,r*cos(a-c)-radius(y)*.985);
 float e=T-.05,z=clamp(y,e-len,e);d=bfMin(d,length(vec3(o.x,y-z,o.z))-mix(.05,.066,(e-z)/len),.07);
 if(p_run>.01){float k=fract(uTime*(.42+.2*h)+h*7.);float yy=mix(e,.1,k*k);d=bfMin(d,length((o-vec3(0,yy,0))*vec3(1,.7,1))-.085*p_run*smoothstep(0.,.12,k)*smoothstep(1.,.85,k)*step(.25,front+h*.2),.07);}
 return d;}
float map(vec3 s){vec3 p=toWax(s);float d=wax(p);if(t_foot>.5)d=min(d,dish(p));return d;}
vec3 nor(vec3 p){vec2 k=vec2(1,-1);float e=max(.0022,uPx*.7);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float eyes(vec2 f,out float shine){float e=9.;shine=9.;for(int s=-1;s<=1;s+=2){float S=float(s);vec2 g=f-vec2(S*t_gap,0);float joy=max(p_joy,s==1?p_wink:0.);
 vec2 r=vec2(.046,t_eye<.5?.07:.047)*(1.+.28*p_wide);if(t_eye>.5)r*=1.12;float o=max(.013,r.y*p_open);vec2 h=g*bfRot(-S*p_worry*.55);
 float v=bfBox2(h,vec2(r.x*(1.-.12*p_worry),o),min(r.x,o));v=mix(v,bfArc(g+vec2(0,.05),.066,1.)-.018,joy);v=mix(v,bfArc(g-vec2(0,.045),.066,-1.)-.017,p_rest*(1.-joy));
 e=min(e,v);shine=min(shine,length(g-vec2(-.012,r.y*.42))-.015+(joy+p_rest)+max(0.,.7-p_open));}
 if(p_mouth>.02)e=min(e,bfEllipse(f-vec2(0,-.125),vec2(.028+.014*p_mouth,.008+.044*p_mouth)));return e;}
vec3 deep;
vec4 shade(vec3 s){vec3 n=nor(s),p=toWax(s),L=normalize(vec3(-.55,.62,.62));float w=wax(p);
 float nl=dot(n,L),wrap=clamp(nl*.5+.5,0.,1.),fr=pow(1.-clamp(n.z,0.,1.),2.2),ao=clamp(.35+.65*map(s+n*.11)/.11,0.,1.)*clamp(.5+.5*map(s+n*.04)/.04,0.,1.);
 float spec=pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),38.);
 if(t_foot>.5&&dish(p)<w){vec3 b=mix(cInk,mix(deep,cB,.45),.62);b=mix(b*.55,b*1.25+.08,smoothstep(.2,1.,wrap))*mix(.45,1.,ao);b+=spec*.5+fr*.16;b+=cC*.16*(1.-p_out)*max(0.,n.y);return vec4(mix(b,vec3(dot(b,vec3(.33))),p_dim*.5),1.);}
 float r=length(p.xz),a=atan(p.x,p.z),down=max(0.,t_tall-p.y),lit=(1.-p_out)*(1.+.35*p_glow+.05*sin(uTime*9.)*sin(uTime*5.3));
 vec3 c=mix(cB,cA,smoothstep(.12,.82,wrap));c=mix(c,cB*.92,fr*.62);c*=mix(.62,1.,ao);c=mix(c,cB,(1.-ao)*.5);
 if(t_cut>.5&&t_cut<2.5)c=mix(c,cB*.9,.42*smoothstep(-.1,-1.,t_cut<1.5?cos(a*10.):cos(a*5.+p.y*5.5))*smoothstep(.05,.2,p.y)*smoothstep(.02,.12,down));
 // light of the flame inside the wax: bright at the rim, redder as it goes down, gone at the feet
 vec3 hot=mix(cA,cC,.4)*1.05+.03,far=mix(cA,mix(cC,deep,.45),.5);
 // orange light in blue wax would turn grey, so there it adds up instead
 float cool=smoothstep(.05,.3,cA.b-cA.r);hot=mix(hot,1.-(1.-cA)*(1.-cC*vec3(.75,.6,.5)),cool);far=mix(far,1.-(1.-cA)*(1.-cC*vec3(.35,.2,.15)),cool);float g=exp(-down*(2.9-p_glow*1.1));
 c=mix(c,mix(far,hot,g),clamp(g*1.05*lit,0.,.88));c=mix(c,mix(cB,far,.6*lit),fr*.55);
 c+=spec*vec3(.34)*(1.-.5*p_dim)+.09*pow(max(0.,dot(n,normalize(vec3(.8,.2,.5)))),3.);
 // the liquid in the bowl
 float in1=smoothstep(rad*t_taper*.8,rad*t_taper*.68,r)*smoothstep(.22,.15,down)*step(.0,n.y);
 vec3 pool=mix(mix(cA,cB,.45),mix(cC,vec3(1),.45),lit*.8);pool+=lit*.3*exp(-r*r*40.);c=mix(c,pool,in1*.85);
 c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.,.98,.97),p_dim*.45);
 if(cos(a)>.0){float sh;float k=t_tall*t_face;vec2 f=vec2(a*rad,p.y-k)-vec2(uGaze.x*.055,uGaze.y*.075);float e=eyes(f,sh);
  float x=uPx*1.2;c=mix(c,cInk,1.-smoothstep(-x,x,e));c=mix(c,mix(cC,vec3(1),.75),(1.-smoothstep(-x,x,sh))*(1.-.7*p_out));}
 return vec4(clamp(c,0.,1.),1.);}
// one tongue of fire standing at the origin: distance, and height 0..1
vec2 tongue(vec2 p,float h,float w,float ang,float curl,float ph){
 p*=bfRot(ang);float l=length(p)/h;p*=bfRot(curl*l*l);float y=p.y/h,k=clamp(y,.002,.998);
 float t=uTime*(6.+4.*p_hot);p.x-=h*k*(k*p_lean+(.05*sin(k*4.2-t+ph)+.03*sin(k*7.-t*1.7+ph*2.))*p_flick);
 float W=w*2.75*sqrt(k)*pow(1.-k,1.12),s=w*2.75*(.5*pow(1.-k,1.12)/sqrt(k)-1.12*sqrt(k)*pow(1.-k,.12))/h;
 float d=(abs(p.x)-W)/sqrt(1.+min(s*s,9.));if(y>k)d=length(p-vec2(0,h));if(y<k)d=max(d,length(p));return vec2(d,y);}
vec4 fire(vec2 p,float size,float ph,float room){
 float h=.66*size*p_fh,w=.185*size*p_fw;if(h<.02||w<.01)return vec4(0);h=min(h,room*.86);
 vec2 a=vec2(9,0);if(p_mid>.02)a=tongue(p,h*p_mid,w*min(1.,p_mid*1.3),0.,p_curl,ph);
 if(p_side>.02)for(int i=-1;i<=1;i+=2){float s=float(i);vec2 b=tongue(p,h*p_side,w*.8*min(1.,p_side*1.3),s*p_fan,-s*p_lyre+p_curl,ph+s);a=vec2(bfMin(a.x,b.x,.07*size),mix(b.y,a.y,step(a.x,b.x)));}
 if(p_puff>.01){float k=p_puff,z=.42*sin(k*PI);vec2 b=tongue(p-vec2(p_lean*h*.8,mix(h*.8,room-h*z,k)),h*z+.01,w*z+.004,0.,0.,ph);a.x=bfMin(a.x,b.x,.09*(1.-k)+.001);}
 float d=a.x,soft=max(uPx*1.3,.011),al=1.-smoothstep(-soft,soft*.8,d);if(al<=0.)return vec4(0);
 float v=clamp(-d/w,0.,1.),y=a.y;
 // blue climbs from the wick, through white rather than grey
 float H=smoothstep(0.,1.,clamp(p_hot*2.-clamp(y,0.,1.),0.,1.)),pale=2.*H*(1.-H);vec3 C=mix(mix(cC,vec3(.25,.62,1.),H*.85),vec3(1),pale),D=mix(mix(deep,vec3(.05,.25,.95),H*.9),vec3(1.,.9,.85),pale);
 vec3 c=mix(D,C,smoothstep(-.12,.4,v));c=mix(c,mix(C,mix(vec3(1.,.97,.84),vec3(.88,.96,1.),smoothstep(.0,.5,C.b-C.r)),.8),smoothstep(.2,.95,v+.12*sin(y*3.))*smoothstep(1.,.55,y));
 // near the wick a flame is blue and almost clear
 float low=smoothstep(.2,.02,y);c=mix(c,mix(D,vec3(.25,.4,.95),.45),low*.6);
 return vec4(c,1.)*al*(1.-.25*low);}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
vec4 character(vec2 uv){
 rad=t_wide;deep=cC*cC*vec3(.98,.86,.9);sq=1.-p_squash*.2;sw=1.+p_squash*.11;
 mTilt=bfRot(p_tilt);mNod=bfRot(-.24-p_nod*.35);mTurn=bfRot(p_turn+uGaze.x*.22);
 vec4 c=vec4(0);
 // wax
 vec3 ro=vec3(uv,1.5);float t=0.,d,pd=9.,pt=0.,gd=9.,gt=0.,best=9.,bt=0.,px=uPx*1.4;bool hit=false;
 float reach=t_foot>1.5?rad+.48:rad+.36;vec2 b=uv-vec2(p_x,FL+p_y);
 if(length(b-vec2(clamp(b.x,-.02,.02),clamp(b.y,0.,t_tall*sq)))<reach+abs(p_bend)+abs(p_tilt)*t_tall){
 for(int i=0;i<80;i++){d=map(ro-vec3(0,0,t));if(d<.0015){hit=true;break;}
  if(d>pd&&pd<min(px,gd)){gd=pd;gt=pt;}if(d<best){best=d;bt=t;}pd=d;pt=t;t+=max(d*.86,px*.7);if(t>2.9)break;}
 if(!hit&&t<2.9){gd=best;gt=bt;}
 if(hit){t+=d;t+=map(ro-vec3(0,0,t));c=shade(ro-vec3(0,0,t));}
 // the edge of what the ray only brushed, over what is behind it
 if(gd<px)c=mix(c,shade(ro-vec3(0,0,gt)),1.-smoothstep(0.,px,gd));}
 // wick, fire, smoke
 vec4 f=vec4(0);float two=t_wicks>1.5?1.:0.,size=t_flame*(1.-.2*two)*(1.32-.4*t_tall);
 for(int i=0;i<2;i++){if(i==1&&two<.5)break;float s=two*(i==0?-1.:1.);
  vec2 w0=toScreen(vec3(s*rad*.47,t_tall-.06,0)),w1=toScreen(vec3(s*rad*.47+.03*(s==0.?1.:s)+p_out*.05,t_tall+.085,0)),wm=mix(w0,w1,.5)-vec2(.012,0);
  float wd=min(bfSegment(uv,w0,wm),bfSegment(uv,wm,w1))-.0165;
  vec4 wk=vec4(mix(vec3(.16,.1,.09),mix(vec3(.16,.1,.09),vec3(1.,.27,.08),.55+.45*p_out),smoothstep(.07,.0,length(uv-w1))),1.)*bfAA(wd);
  if(p_out>.02){float e=length(uv-w1),q=.75+.25*sin(uTime*2.3);wk=over(wk,vec4(1.,.25,.08,.4)*exp(-e*e*420.)*.8*q*p_out);
   vec2 m=uv-w1;float y=m.y/.85,k=clamp(y,0.,1.),x=m.x-(.075*sin(k*7.-uTime*1.5+s)+.05*sin(k*3.1-uTime*.8))*sqrt(k)*k*1.3-.01;
   float wi=mix(.012,.05,k);float a=smoothstep(wi+uPx,wi*.2,abs(x))*smoothstep(0.,.05,y)*smoothstep(1.,.25,y)*.62*smoothstep(.4,1.,p_out);wk=over(wk,vec4(vec3(.56,.57,.62),1.)*a);}
  vec2 o=uv-mix(w0,w1,.42);f=over(f,over(wk*(1.-.35*(1.-p_out)),fire(o,size*(1.-p_out),s*2.+uSeed,1.26-mix(w0.y,w1.y,.42))));
  // light in the air
  float far=length((o-vec2(0,.24*size*p_fh))*vec2(1.,.85));float air=(.16+.3*p_glow)*(1.-p_out)*pow(max(0.,1.-far/(.52+.1*p_glow)),2.);f=over(f,vec4(mix(cC,vec3(1.,.9,.7),.25)*air,air*.4));}
 return over(f,c);}
`;

const { sin, cos, exp, abs, max, min, PI } = Math;
const hop = (t: number, at: number, len: number) => (t < at || t > at + len ? 0 : sin(((t - at) / len) * PI));
const ease = (k: number) => { const c = max(0, min(1, k)); return c * c * (3 - 2 * c); };
/** Wax breathes slowly, and never in time with the flame. */
const heavy = ({ time, energy }: PoseContext): Pose => ({ squash: sin(time * 1.25) * 0.09 * energy, tilt: sin(time * 0.55) * 0.02 * energy });

const poster: Readonly<Record<Activity, number>> = { idle: 1, listening: 1, thinking: 2.1, speaking: 0.7, working: 1, waiting: 0.42, done: 3.2, failed: 3 };
const activities: Readonly<Record<Activity, PoseFn>> = {
  // The flame breathes and wanders; now and then a draught catches it.
  idle: (_t, c) => {
    const { time } = c, gust = max(0, sin(time * 0.37)) ** 16;
    return { ...heavy(c), fh: 1 + sin(time * 2.1) * 0.05 + sin(time * 0.9) * 0.05 - gust * 0.15, lean: sin(time * 0.7) * 0.09 + gust * 0.5, lookX: gust * 0.3 };
  },
  // The flame bends over like an ear and trembles with what it hears.
  listening: (_t, c) => ({ ...heavy(c), tilt: 0.13, wide: 0.35, lean: 0.25, curl: 0.95 + sin(c.time * 1.1) * 0.12, fh: 1.05, fw: 1.2, flick: 1.5, lookY: 0.05, turn: 0.12 }),
  // Two thoughts part, curl away from each other, and come together again.
  thinking: (t, { time }) => {
    const k = ease(0.5 - 0.62 * cos(t * 1.5)), s = sin(time * 0.75);
    return { mid: 1 - k, side: 0.82 + 0.28 * k, fan: 1.12 * k, lyre: 1.1 * k, curl: s * (0.12 + 0.6 * (1 - k)), fh: 1.12, flick: 0.4, lookX: s * 0.5, lookY: 0.9, tilt: s * 0.05, nod: -0.25, squash: sin(time * 1.1) * 0.06 };
  },
  // The height of the flame is the voice.
  speaking: (_t, { time, voice, energy }) => ({ mouth: voice, fh: 0.62 + voice * 0.95, fw: 1.12 - voice * 0.12, lean: sin(time * 2.1) * 0.15, tilt: sin(time * 1.4) * 0.04, squash: 0.1 - voice * 0.12 * energy, glow: voice * 0.4 }),
  // A blue jet, and the wax runs.
  working: (t, { time }) => ({ hot: 1, fh: 1.12 + sin(time * 23) * 0.05, fw: 0.56, flick: 0.45, lean: 0, run: 1, open: 0.74, lookY: -0.7, lookX: sin(t * 1.7) * 0.45, nod: 0.3, squash: 0.25 + sin(t * 3.4) * 0.12, tilt: sin(t * 1.7) * 0.035 }),
  // Leaps: gathers, stretches, lets a piece of flame go. Again and again.
  waiting: (t) => {
    const k = (t / 0.95) % 1, up = sin(ease(k / 0.75) * PI), low = exp(-(((k - 0.9) / 0.1) ** 2)) + exp(-(((k + 0.1) / 0.1) ** 2));
    return { wide: 0.6, lookY: 0.12, fh: 0.85 + up * 0.62 - low * 0.12, fw: 1 - up * 0.12 + low * 0.18, puff: k < 0.2 ? 0 : (k - 0.2) / 0.8, squash: -0.2 - up * 0.55 + low * 0.5, y: up * 0.05, nod: -0.1, glow: 0.35 + up * 0.35, tilt: sin(t * 1.65) * 0.05, flick: 0.6 };
  },
  // One bright burst, then three quiet tongues, like a flower.
  done: (t, { time }) => {
    const b = hop(t, 0.15, 0.75), r = ease((t - 0.5) / 0.7), j = hop(t, 0.25, 0.5), land = t > 0.75 ? exp(-(t - 0.75) * 4) * cos((t - 0.75) * 13) : 0;
    return { joy: 1, y: j * 0.16, squash: -j * 0.7 + land * 0.45 + sin(time * 1.25) * 0.06, fh: 1 + b * 0.6 + r * 0.02 + sin(time * 1.6) * 0.03, fw: 1 + b * 0.35, mid: 1, side: r * 0.8, fan: 0.68 * r, lyre: -0.35 * r, flick: 0.55, glow: 0.55 + b * 0.9, tilt: sin(time * 0.8) * 0.03 };
  },
  // Out. A red tip and a thread of smoke; the wax gives in a little.
  failed: (t, { time }) => ({ out: ease(t / 0.35), dim: 0.75, worry: 0.9, squash: 0.95 + sin(time * 0.9) * 0.05, bend: 0.13, lookY: -0.45, lookX: 0.1, open: 0.95, nod: 0.25 }),
};
const feelings: Readonly<Record<Exclude<Feeling, 'neutral'>, PoseFn>> = {
  happy: (_t, { time }) => ({ joy: 1, glow: 0.35, fh: 0.12, tilt: sin(time * 2.6) * 0.06, lean: sin(time * 2.6 - 0.9) * -0.35 }),
  curious: (_t, { time }) => ({ wide: 0.5, tilt: 0.13, turn: 0.25, lean: 0.4 + sin(time * 1.3) * 0.1, fh: 0.12, lookX: 0.4, lookY: 0.2 }),
  worried: (_t, { time }) => ({ worry: 1, fh: -0.38, fw: -0.12, flick: 1.6, squash: 0.35, x: sin(time * 19) * 0.006, lookX: sin(time * 1.8) * 0.3, lookY: -0.15, dim: 0.2 }),
  surprised: (t) => ({ wide: 1, mouth: 0.6, fh: 0.4 + 0.3 * exp(-t * 3) * cos(t * 15), fw: 0.1, squash: -0.75 - 0.3 * exp(-t * 4) * cos(t * 12), glow: 0.5 }),
  sleepy: (_t, { time }) => ({ rest: 1, fh: -0.45 + sin(time * 0.9) * 0.05, fw: -0.05, flick: -0.6, squash: 0.45 + sin(time * 0.9) * 0.15, tilt: 0.05, bend: 0.06, nod: 0.2 }),
};

// ---- the still -------------------------------------------------------------------------------------------
// The same poses and the same geometry as the shader, projected and drawn flat.
type V = [number, number];
const burn = (h: string) => { const [x, y, z] = toRgb(h); return toHex([x * x * 0.98, y * y * 0.86, z * z * 0.9]); };
const n1 = (v: number) => v.toFixed(1);
const closed = (p: V[]) => `M${p.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`;
/** A closed curve that passes between the points, so few of them are enough. */
const smooth = (p: V[]) => {
  const m = (i: number): V => { const a = p[i % p.length]!, b = p[(i + 1) % p.length]!; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const s = m(p.length - 1);
  return `M${n1(s[0])} ${n1(s[1])}${p.map((q, i) => { const e = m(i); return `Q${n1(q[0])} ${n1(q[1])} ${n1(e[0])} ${n1(e[1])}`; }).join('')}Z`;
};

function still({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: StillInput): string {
  const ctx: PoseContext = { time: 1, look, traits: t, energy: 1, voice: activity === 'speaking' ? 0.75 : 0 };
  const p: Record<string, number> = { open: 1, fh: 1, fw: 1, mid: 1, ...(activities[activity](poster[activity], ctx) as Record<string, number>) };
  if (feeling !== 'neutral') for (const [k, v] of Object.entries(feelings[feeling](1, ctx))) p[k] = (p[k] ?? 0) + v!;
  const g = (k: string) => p[k] ?? 0, tall = t.tall!, R = t.wide!, pour = t.pour!, cut = t.cut!, foot = t.foot!, out = g('out') > 0.5;
  const sq = 1 - g('squash') * 0.2, sw = 1 + g('squash') * 0.11, nod = 0.24 + g('nod') * 0.35, tilt = g('tilt'), turn = g('turn') + g('lookX') * 0.22;
  const at = (a0: number, r: number, y0: number): V => {
    const a1 = a0 + turn, x0 = sin(a1) * r * sw + g('bend') * y0 * y0, z = cos(a1) * r * sw, y1 = y0 * sq * cos(nod) - z * sin(nod);
    return [50 + 50 * (x0 * cos(tilt) + y1 * sin(tilt) + g('x')), 50 - 50 * (y1 * cos(tilt) - x0 * sin(tilt) - 0.74 + g('y'))];
  };
  const radius = (y: number) => { const k = max(0, min(1, y / tall)); return R * (1 + (t.taper! - 1) * k) * (cut === 3 ? 1 + 0.075 * sin(k * tall * 17 + 1.2) : 1); };
  const rim = (q: number) => tall + 0.035 * sin(q * 2 + pour * 6.3) + 0.022 * sin(q * 3 - pour * 11);
  const ring = (n: number, r: (q: number) => number, y: (q: number) => number) => Array.from({ length: n }, (_, i): V => { const q = (i / n) * 2 * PI; return at(q - turn, r(q - turn), y(q - turn)); });
  const D = mix(b, '#000000', 0.12), deep = burn(c), lit = !out;
  const gray = (h: string) => (g('dim') > 0.4 ? mix(h, '#b9b4ae', 0.45) : h), A = gray(a), B = gray(b), cool = ease((toRgb(a)[2] - toRgb(a)[0] - 0.05) * 4);
  const lift = (k: number) => { const u = toRgb(a), v = toRgb(c); return mix(mix(a, c, k), toHex([0, 1, 2].map((i) => 1 - (1 - u[i]!) * (1 - v[i]! * k * [2.2, 1.7, 1.4][i]!))), cool); }, hot = lit ? lift(0.3) : A, warm = lit ? lift(0.16) : A;
  let s = `<defs><linearGradient id="${uid}w" gradientUnits="userSpaceOnUse" x1="0" y1="${n1(at(0, 0, tall)[1])}" x2="0" y2="${n1(at(0, 0, 0)[1] + 6)}"><stop offset="0" stop-color="${hot}"/><stop offset=".45" stop-color="${warm}"/><stop offset="1" stop-color="${mix(A, B, 0.4)}"/></linearGradient><linearGradient id="${uid}s" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${B}" stop-opacity=".3"/><stop offset=".2" stop-color="${B}" stop-opacity="0"/><stop offset=".6" stop-color="${B}" stop-opacity="0"/><stop offset="1" stop-color="${B}" stop-opacity=".5"/></linearGradient></defs>`;
  const w = `url(#${uid}w)`;
  // what she stands on
  const ware = mix(ink, mix(deep, b, 0.45), 0.7);
  if (foot > 0) {
    const d = R + 0.2, e = at((PI / 2) * t.side! - turn, d + 0.11, 0.08), hull = [-1, 1].flatMap((k): V[] => { const q = (k * PI) / 2 - turn, u = at(q, d, 0.07), v = at(q, d - 0.09, -0.03); return k < 0 ? [u, v] : [v, u]; });
    if (foot > 1) s += `<circle cx="${n1(e[0])}" cy="${n1(e[1])}" r="5.3" fill="none" stroke="${mix(ware, '#000000', 0.12)}" stroke-width="3.6"/>`;
    s += `<g fill="${mix(ware, '#000000', 0.3)}"><path d="${closed(hull)}"/><path d="${smooth(ring(20, () => d - 0.09, () => -0.03))}"/></g><path d="${smooth(ring(20, () => d, () => 0.08))}" fill="${mix(ware, '#000000', 0.4)}" stroke="${ware}" stroke-width="3"/>`;
  }
  const f = foot > 0 ? 0.09 : 0.19, spread = (q: number) => R + f + 0.045 * sin(q * 3 + pour * 20);
  s += `<path d="${smooth(ring(24, spread, () => 0.0))}" fill="${D}"/><path d="${smooth(ring(24, spread, () => 0.045))}" fill="${mix(A, B, 0.45)}"/>`;
  // the wax, seen from the side
  const side = (k: number) => Array.from({ length: 13 }, (_, i): V => { const y = 0.03 + (i / 12) * (tall - 0.05), flare = foot > 0 ? 0.05 : 0.1; return at(k * PI / 2 - turn, radius(y) * (cut === 2 ? 1.02 + 0.07 * cos(k * PI * 2.5 + y * 5.5) : 1) + flare * exp(-y * 14), y); });
  const wall = smooth([...side(-1), ...side(1).reverse(), ...Array.from({ length: 7 }, (_, i): V => at(((3 - i) / 3) * (PI / 2) * 0.95 - turn, R + 0.06, 0.03))]), brim = ring(26, () => radius(tall) * 0.93, (q) => rim(q) - 0.02);
  s += `<path d="${wall}" fill="${w}"/><path d="${wall}" fill="url(#${uid}s)"/><path d="${smooth(brim)}" fill="${hot}"${tiny ? '' : ` stroke="${hot}" stroke-width="2.6"`}/>`;
  if (!tiny && (cut === 1 || cut === 2)) for (let i = -2; i <= 2; i++) s += `<path d="M${Array.from({ length: 7 }, (_, j) => { const y = 0.1 + (j / 6) * (tall - 0.2), q = cut === 1 ? (i + 0.5) * PI / 5 : (i * 2 * PI + PI - y * 5.5) / 5; return abs(q + turn) > 1.45 ? '' : at(q, radius(y), y).map(n1).join(' '); }).filter(Boolean).join('L')}" fill="none" stroke="${B}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".38"/>`;
  s += `<path d="${smooth(ring(20, () => radius(tall) * 0.76, (q) => rim(q) - 0.05))}" fill="${lit ? mix(cool > 0.5 ? mix(c, '#ffffff', 0.45) : mix(a, c, 0.5), b, 0.12) : mix(A, B, 0.55)}"/>`;
  if (!tiny) {
    const st = (2 * PI) / 7;
    for (let i = 0; i < 7; i++) {
      let q = i * st - pour * 0.9; if (q > PI) q -= 2 * PI;
      if (abs(q + turn) > 1.62) continue;
      const v = sin(i * 12.9 + pour * 37) * 43.7, h = v - Math.floor(v), k = ease((abs(q) - 0.35) / 0.75), len = tall * t.drips! * ((0.12 + 0.1 * h) * (1 - k) + (0.25 + 0.6 * h) * k), y = rim(q) - 0.05;
      const [x0, y0] = at(q, radius(tall) * 0.98, y), [x1, y1] = at(q, radius(y - len) * 0.98 + 0.01, y - len);
      if (abs(q + turn) < 1) s += `<path d="M${n1(x0 + 0.7)} ${n1(y0)}L${n1(x1 + 0.7)} ${n1(y1 + 0.7)}" stroke="${B}" stroke-width="6.2" stroke-linecap="round" opacity=".45"/>`;
      s += `<path d="M${n1(x0)} ${n1(y0)}L${n1(x1)} ${n1(y1)}" stroke="${w}" stroke-width="5.8" stroke-linecap="round"/>`;
    }
  }
  if (foot > 0) s += `<path d="M${Array.from({ length: 13 }, (_, i) => at(((i - 6) / 6) * (PI / 2) - turn, R + 0.2, 0.08).map(n1).join(' ')).join('L')}" fill="none" stroke="${mix(ware, '#ffffff', 0.12)}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
  // wick, fire or smoke
  const two = t.wicks === 2, size = t.flame! * (two ? 0.8 : 1) * (1.32 - 0.4 * tall) * (tiny ? 1.12 : 1);
  for (const k of two ? [-1, 1] : [0]) {
    const x = k * R * 0.47, w0 = at(PI / 2 - turn, x, tall - 0.06), w1 = at(PI / 2 - turn, x + 0.03 * (k || 1) + (out ? 0.05 : 0), tall + 0.085), o: V = [w0[0] + (w1[0] - w0[0]) * 0.42, w0[1] + (w1[1] - w0[1]) * 0.42];
    if (lit) {
      const H = min(0.66 * size * g('fh'), (1.26 - (1 - o[1] / 50)) * 0.86) * 50, W = 0.185 * size * g('fw') * 50, hotness = g('hot') * 0.88;
      const C = mix(c, '#409eff', hotness), E = mix(mix(deep, c, 0.25), '#0d40f2', hotness), chill = toRgb(C)[2] - toRgb(C)[0], core = mix(C, mix('#fff7d6', '#e0f5ff', ease(chill * 2)), 0.78);
      // z: 1 is the whole tongue, less is the light inside it, along the same curve
      const tongue = (z: number, h: number, wd: number, ang: number, curl: number): string => {
        const l: V[] = [], r: V[] = [], reach = 0.45 + 0.55 * z, N = curl ? 16 : 10;
        for (let i = 0; i <= N; i++) {
          const k = (i / N) ** 1.5, y = k * reach + (1 - z) * 0.05 * (1 - k), hw = i === N ? 0 : wd * z * 2.75 * Math.sqrt(k) * (1 - k) ** 1.12;
          const put = (q: number): V => { const L = Math.hypot(q, h * y) / h, m = ang + curl * L * L; return [o[0] + q * cos(m) + h * y * sin(m), o[1] - (h * y * cos(m) - q * sin(m))]; };
          l.push(put(h * y * y * g('lean') * 0.9 - hw)); if (i < N) r.unshift(put(h * y * y * g('lean') * 0.9 + hw));
        }
        return closed([...l, ...r]);
      };
      const tongues = (z: number, fill: string) => {
        let d = '';
        if (g('side') > 0.05) for (const q of [-1, 1]) d += tongue(z, H * g('side'), W * 0.8, q * g('fan'), -q * g('lyre') + g('curl'));
        if (g('mid') > 0.25) d += tongue(z, H * g('mid'), W, 0, g('curl'));
        return `<path d="${d}" fill="${fill}"/>`;
      };
      if (activity === 'waiting') { const y = o[1] - H * 1.06; s += `<path d="M${n1(o[0])} ${n1(y - 7)}q5 7 0 9q-5 -2 0 -9Z" fill="${C}"/>`; }
      s += tongues(1, E) + tongues(0.84, C) + (tiny ? '' : tongues(0.68, mix(C, core, 0.5))) + tongues(0.5, core);
    }
    s += `<path d="M${n1(w0[0])} ${n1(w0[1])}L${n1(w1[0])} ${n1(w1[1])}" stroke="#2b1a17" stroke-width="${tiny ? 2.6 : 1.8}" stroke-linecap="round" opacity="${lit ? 0.7 : 1}"/>`;
    if (out) s += `<path d="M${n1(w1[0])} ${n1(w1[1] - 2)}c-7 -9 7 -13 1 -22s1 -12 -1 -17" fill="none" stroke="#9093a0" stroke-width="${tiny ? 4.5 : 2.6}" stroke-linecap="round" opacity=".6"/><circle cx="${n1(w1[0])}" cy="${n1(w1[1])}" r="${tiny ? 4 : 2}" fill="#ff4a1c"/>`;
  }
  // the face
  const zoom = tiny ? 1.65 : 1, wide = 1 + 0.28 * g('wide'), ey = tall * t.face! + g('lookY') * 0.075;
  for (const e of [-1, 1]) {
    const [x, y] = at((e * t.gap! * (tiny ? 1.12 : 1) + g('lookX') * 0.055) / R, R * 0.98, ey), round = t.eye === 1, rx = 2.3 * (round ? 1.12 : 1) * wide * zoom, ry = max(0.9, (round ? 2.63 : 3.5) * wide * min(1, g('open')) * (tiny ? 1.35 : 1));
    if (g('joy') > 0.5 || g('rest') > 0.5) { const u = g('joy') > 0.5 ? 1 : -1; s += `<path d="M${n1(x - 2.9 * zoom)} ${n1(y + u * 1.2)}q${n1(2.9 * zoom)} ${n1(-u * 4 * zoom)} ${n1(5.8 * zoom)} 0" fill="none" stroke="${ink}" stroke-width="${tiny ? 3.6 : 1.8}" stroke-linecap="round"/>`; continue; }
    s += `<rect x="${n1(x - rx)}" y="${n1(y - ry)}" width="${n1(rx * 2)}" height="${n1(ry * 2)}" rx="${n1(min(rx, ry))}" fill="${ink}" transform="rotate(${n1(tilt * 57 - e * 31 * g('worry'))} ${n1(x)} ${n1(y)})"/>`;
    if (!tiny && g('open') > 0.7) s += `<circle cx="${n1(x - 0.6)}" cy="${n1(y - ry * 0.42)}" r=".8" fill="#fff" opacity="${lit ? 0.9 : 0.35}"/>`;
  }
  if (g('mouth') > 0.05 && !tiny) { const [x, y] = at((g('lookX') * 0.055) / R, R, ey - 0.125); s += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(1.4 + 0.7 * g('mouth'))}" ry="${n1(0.4 + 2.2 * g('mouth'))}" fill="${ink}"/>`; }
  // at 16 px every pixel counts
  return tiny && !g('puff') && !g('lyre') ? `<g transform="translate(50 94) scale(1.1) translate(-50 -94)">${s}</g>` : s;
}

export const vela = defineCharacter({
  id: 'vela',
  name: 'Vela',
  material: 'warm wax',
  shader,
  // a: wax in the light, b: wax in the shade, c: flame
  palettes: [
    { name: 'tallow', a: '#fff0d2', b: '#d9a066', c: '#ff9a1f', ink: '#3a1d12', accent: '#b4621a', glow: '#ffd08a', surface: { light: '#fff6e8', dark: '#1b120a' } },
    { name: 'beeswax', a: '#ffcf57', b: '#c9791a', c: '#ff7a1a', ink: '#3d1c08', accent: '#a55d08', glow: '#ffd674', surface: { light: '#fff7e0', dark: '#1b1306' } },
    { name: 'rose', a: '#ffb9c9', b: '#cb4f72', c: '#ff8b3d', ink: '#4a1220', accent: '#b83f55', glow: '#ffb7b0', surface: { light: '#fff0f1', dark: '#1e0c11' } },
    { name: 'sealing', a: '#f2604c', b: '#99182a', c: '#ffa02e', ink: '#2c060c', accent: '#b3202c', glow: '#ff9a7a', surface: { light: '#fff0ed', dark: '#1d0808' } },
    { name: 'sage', a: '#d4e6bd', b: '#7a9a62', c: '#ffa733', ink: '#1f2f18', accent: '#557a3c', glow: '#d8eaa8', surface: { light: '#f4f9ee', dark: '#10170c' } },
    { name: 'lavender', a: '#dccdfb', b: '#8a6ac6', c: '#ff7fb2', ink: '#28164a', accent: '#6f4bb5', glow: '#e5c8ff', surface: { light: '#f7f2ff', dark: '#140d20' } },
    { name: 'spirit', a: '#e3edf5', b: '#8ba3bd', c: '#2f9bff', ink: '#172a41', accent: '#2a6fb8', glow: '#a5d4ff', surface: { light: '#f1f6fb', dark: '#0b121b' } },
    { name: 'copper', a: '#c4f0e2', b: '#3f9b8b', c: '#19c46b', ink: '#0c332e', accent: '#1f8068', glow: '#9af0c4', surface: { light: '#edfaf5', dark: '#081814' } },
    { name: 'midnight', a: '#7c86cf', b: '#2f3578', c: '#ffb347', ink: '#0d1033', accent: '#4650a8', glow: '#ffd295', surface: { light: '#f1f2fc', dark: '#0b0c1c' } },
    { name: 'plum', a: '#c887b5', b: '#6d2f62', c: '#ff6a3a', ink: '#2a0b26', accent: '#8a3a7a', glow: '#ffae96', surface: { light: '#fbf0f8', dark: '#190a16' } },
    { name: 'lagoon', a: '#a6e4f0', b: '#2f8aa8', c: '#ffb52e', ink: '#08303f', accent: '#1f7592', glow: '#ffc79a', surface: { light: '#ecf9fc', dark: '#07161c' } },
  ],
  traits: {
    tall: { range: [0.62, 1.0] },
    wide: { range: [0.36, 0.52] },
    taper: { range: [0.82, 1.0] },
    cut: { choices: [0, 0, 1, 2, 3], labels: { 0: 'plain', 1: 'fluted', 2: 'twisted', 3: 'ribbed' } },
    wicks: { choices: [1, 1, 1, 2], labels: { 1: 'one wick', 2: 'two wicks' } },
    foot: { choices: [0, 0, 1, 2], labels: { 0: 'pool', 1: 'saucer', 2: 'saucer with a handle' } },
    side: { choices: [1, -1], labels: { 1: 'right', [-1]: 'left' } },
    drips: { range: [0.45, 1.1] },
    pour: { range: [0, 1] },
    flame: { range: [0.92, 1.12] },
    face: { range: [0.4, 0.5] },
    eye: { choices: [0, 1], labels: { 0: 'tall', 1: 'round' } },
    gap: { range: [0.135, 0.18] },
  },
  presets: {
    original: { palette: 'tallow', traits: { tall: 0.92, wide: 0.45, taper: 0.93, cut: 0, wicks: 1, foot: 0, side: 1, drips: 0.95, pour: 0.3, flame: 1.05, face: 0.44, eye: 0, gap: 0.155 } },
    bedside: { palette: 'spirit', traits: { tall: 0.8, wide: 0.4, taper: 0.92, cut: 0, wicks: 1, foot: 2, side: 1, drips: 0.8, pour: 0.7, flame: 1.05, face: 0.46, eye: 0, gap: 0.145 } },
    twins: { palette: 'rose', traits: { tall: 0.72, wide: 0.52, taper: 1, cut: 0, wicks: 2, foot: 0, side: 1, drips: 0.9, pour: 0.1, flame: 1.08, face: 0.45, eye: 1, gap: 0.17 } },
    birthday: { palette: 'lavender', traits: { tall: 1.0, wide: 0.36, taper: 0.9, cut: 2, wicks: 1, foot: 0, side: 1, drips: 0.5, pour: 0.5, flame: 0.95, face: 0.42, eye: 0, gap: 0.14 } },
    skep: { palette: 'beeswax', traits: { tall: 0.88, wide: 0.5, taper: 0.82, cut: 3, wicks: 1, foot: 1, side: 1, drips: 0.45, pour: 0.85, flame: 1, face: 0.42, eye: 1, gap: 0.165 } },
    seal: { palette: 'sealing', traits: { tall: 0.68, wide: 0.5, taper: 0.9, cut: 1, wicks: 1, foot: 0, side: -1, drips: 1.1, pour: 0.6, flame: 1.12, face: 0.45, eye: 0, gap: 0.165 } },
  },
  // fh, fw: height and width of the fire. mid, side: its middle and side tongues. fan, lyre, curl, lean: how they bend.
  // puff: a piece of flame that lets go. hot: blue. out: no fire. run: drips running. bend: the wax gives in.
  params: { fh: 1, fw: 1, mid: 1, side: 0, fan: 0, lyre: 0, curl: 0, lean: 0, flick: 1, puff: 0, hot: 0, out: 0, run: 0, bend: 0 },
  transition: { seconds: 0.6 },
  poster,
  activities,
  feelings,
  gestures: {
    nod: { seconds: 1, pose: (k) => { const e = (1 - k) * sin(k * PI * 4); return { nod: e * 0.9, squash: e * 0.35, lookY: -e * 0.4, fh: -e * 0.2 }; } },
    // Only the flame waves.
    wave: { seconds: 1.8, pose: (k) => { const e = sin(k * PI) ** 0.6; return { lean: e * sin(k * PI * 6) * 0.75, fh: e * 0.12, tilt: e * 0.07, joy: min(1, e * 1.4) }; } },
    celebrate: { seconds: 1.8, pose: (k) => { const e = sin(k * PI), j = abs(sin(k * PI * 3)) * e; return { y: j * 0.2, squash: -j * 0.6 + (e - j) * 0.4, fh: j * 0.45, side: e * 0.8, fan: e * (0.5 + j * 0.3), glow: e, flick: -0.6 * e, joy: min(1, e * 2) }; } },
  },
  still,
});
export default vela;
