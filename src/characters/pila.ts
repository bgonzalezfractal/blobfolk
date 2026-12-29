import { defineCharacter, mix, type Pose, type PoseContext } from '../public';

// Pila: matte ceramic. Three precise pieces, stacked, with a hairline gap between them.
// She moves like a mechanism: nothing bends. Pieces turn, slide, lift, click and stop exactly.
//
// The layout lives in one place, `stack()`: it turns the seed into sizes and the pose into three rigid
// transforms. The shader only draws them, and the SVG still draws the same transforms flat.

const shader = `
struct Piece{vec3 c;mat3 R;float k,w,h,d,u,r,b;};
Piece B,M,T;vec3 ballC;float ballR,side1,eyeK;vec2 gz;
mat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float s=sin(a),c=cos(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,-s,0,s,c,0,0,0,1);}
// flat outlines: rectangle, trapezoid, disc with flat ends, dome, bowl, ring
float outline(vec2 p,float k,float w,float h,float u){
 if(k<.5){vec2 q=abs(p)-vec2(w,h);return length(max(q,0.))+min(max(q.x,q.y),0.);}
 p.x=abs(p.x);
 if(k<1.5){vec2 a=vec2(p.x-min(p.x,p.y<0.?w:u),abs(p.y)-h),e=vec2(u-w,2.*h),q=p-vec2(u,h);vec2 b=q+e*clamp(-dot(q,e)/dot(e,e),0.,1.);
  float s=(b.x<0.&&a.y<0.)?-1.:1.;return s*sqrt(min(dot(a,a),dot(b,b)));}
 if(k<2.5){p.y=abs(p.y);float x=sqrt(max(w*w-h*h,0.));if(p.y>h&&p.x>x&&p.x*h<p.y*x)return length(p-vec2(x,h));return max(length(p)-w,p.y-h);}
 if(k<4.5){if(k>3.5)p.y=-p.y;p.y+=h;float H=2.*h,R=(w*w+H*H)/(2.*H);vec2 q=vec2(p.x,p.y-H+R);
  if(p.y<0.)return p.x<w?-p.y:length(p-vec2(w,0));
  if(q.x*(R-H)>q.y*w)return length(p-vec2(w,0));return max(length(q)-R,-p.y);}
 return length(p-vec2(w,0));}
// the outline turned on a lathe, or cut from a slab
float solid(vec3 p,Piece a){if(a.k<9.5)return outline(vec2(length(p.xz),p.y),a.k,a.w,a.h,a.u)-a.r;
 vec2 w=vec2(outline(p.xy,a.k-10.,a.w,a.h,a.u),abs(p.z)-a.d);return min(max(w.x,w.y),0.)+length(max(w,0.))-a.r;}
float eyes(vec2 f){f-=gz;float e=9.;for(int i=-1;i<=1;i+=2){float S=float(i);vec2 g=f-vec2(S*p_eyeX,0.);float joy=max(p_joy,i==1?p_wink:0.);
 vec2 h=g*bfRot(S*p_worry*(t_eye==1.?-.5:.45));vec2 r=t_eye<.5?vec2(.068):t_eye<1.5?vec2(.04,.105):t_eye<2.5?vec2(.056):vec2(.085);
 r*=eyeK*(1.+.32*p_wide);float o=max(.014,r.y*p_open*(1.-.3*p_worry));float v=bfBox2(h,vec2(r.x,o),min(r.x,o));
 if(t_eye>2.5){vec2 q=h+vec2(0,.035*eyeK);q.y/=max(.2,p_open);v=max(length(q)-r.x,-q.y)*max(.2,p_open);}
 if(p_joy+p_wink>.01)v=mix(v,bfArc(g-vec2(0,-.055),.085*eyeK,1.)-.026*eyeK,joy);
 if(p_rest>.01)v=mix(v,bfArc(g-vec2(0,.05),.085*eyeK,-1.)-.022*eyeK,p_rest*(1.-joy));
 e=min(e,v);}
 if(p_mouth>.02)e=min(e,length(f-vec2(0,-.15*eyeK))-.045*eyeK*p_mouth);return e;}
const float DEEP=.075;
float extra(vec3 p){float d=9.;
 if(t_extra==1.){p.x*=t_side;d=length(vec2(length(p.xy-vec2(side1,0))-.15,p.z))-.046;}
 if(t_extra==2.){p.x=abs(p.x);vec2 q=vec2(length(p.yz)-.065,abs(p.x-side1-.05)-.03);d=min(max(q.x,q.y),0.)+length(max(q,0.))-.03;}
 return d;}
float middle(vec3 p){float d=solid(p,M);
 if(d<.05&&p.z>0.){float e=eyes(p.xy);if(e<.05){float a=min(-e,d+DEEP);float k=max(.018-abs(d-a),0.)/.018;d=max(d,a)+k*k*k*.003;}}
 if(t_extra>.5&&t_extra<2.5)d=min(d,extra(p));return d;}
float top(vec3 p){float d=solid(p,T);if(t_extra==3.)d=min(d,length(p-vec3(0,p_pegY,0))-.078);return d;}
float map(vec3 p){float d=9.;vec3 q;float l;
 q=p-M.c;l=length(q)-M.b;d=l>.08?l:middle(q*M.R);
 q=p-B.c;l=length(q)-B.b;if(l<d)d=min(d,l>.08?l:solid(q*B.R,B));
 q=p-T.c;l=length(q)-T.b;if(l<d)d=min(d,l>.08?l:top(q*T.R));
 if(ballR>.005)d=min(d,length(p-ballC)-ballR);
 return d;}
vec3 nor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// iron spots in the clay: one per cell, few of them big
float spots(vec3 p,float f){p=vec3(p.x*.8-p.y*.36-p.z*.48,p.y*.8-p.z*.6,p.x*.6+p.y*.48+p.z*.64);vec3 c=floor(p*f),h=h3(c+7.),q=fract(p*f)-.5-(h.zxy-.5)*.62;float r=.05+.2*h.x*h.x*h.x;return (1.-smoothstep(r-uPx*f,r+uPx*f,length(q)))*step(.45,h.y)*min(1.,r/(uPx*f));}
float line(float v,float w){return 1.-smoothstep(w-uPx,w+uPx,abs(v));}
vec3 L,V;
vec3 shade(vec3 p,vec3 rd){
 vec3 q,lp;float dm=length(p-M.c)-M.b>.05?9.:middle((p-M.c)*M.R),db=solid((p-B.c)*B.R,B),dt=top((p-T.c)*T.R),dl=ballR>.005?length(p-ballC)-ballR:9.;
 vec3 n=nor(p,max(.0012,uPx*.6));
 vec3 cT=t_order<.5?cC:cB,cBs=t_order<.5?cB:cC,alb;float hole=0.,id=0.;float m=min(min(dm,db),min(dt,dl));vec3 other;
 if(m==dl){alb=cC;lp=p-ballC;other=cC;}
 else if(m==dm){lp=(p-M.c)*M.R;id=1.;alb=cA;other=cBs;
  if(t_extra==2.&&abs(lp.x)>side1+.012&&extra(lp)<.004)alb=cC;
  else if(lp.z>0.){float raw=solid(lp,M),e=eyes(lp.xy);hole=smoothstep(.12,.5,-raw/DEEP)*(1.-smoothstep(-uPx,uPx,e-.004));}}
 else if(m==db){lp=(p-B.c)*B.R;id=2.;alb=cBs;other=cA;}
 else{lp=(p-T.c)*T.R;id=3.;alb=cT;other=cA;if(t_extra==3.&&length(lp-vec3(0,p_pegY,0))-.078<solid(lp,T))alb=t_order<.5?cB:cC;}
 float hh=id==1.?M.h+M.r:id==2.?B.h+B.r:T.h+T.r,groove=0.;
 if(id>0.){
  // the dip: a second glaze up to a clean line
  if(t_glaze==2.){float y=id==1.?-.52*hh:id==2.?.1*hh:-.35*hh;float s=lp.y+lp.x*.05-y;alb=mix(alb,id==1.?(t_order<.5?cC:cB):id==2.?mix(alb,vec3(1),.28):mix(alb,vec3(1),.3),bfAA(id==2.?-s:s));}
  if(t_glaze==3.){float y=abs(lp.y)-hh*(id==1.?.74:.42),y2=y-.045;if(id==3.){y=lp.y+hh*.55;y2=y-.05;}groove=max(line(y,.007),line(y2,.007));}
  // index marks, so a turning lathe piece can be seen turning
  if(id==2.&&lp.z>0.)alb=mix(alb,t_order<.5?cC:cA,bfAA(length(lp.xy)-.052));
  if(id==3.&&T.k<9.5&&abs(lp.y)<hh*1.1){groove=max(groove,line(lp.x,.009)*bfAA(abs(lp.y+hh*.55)-hh*.3)*step(0.,lp.z));}
 }
 float sp=spots(lp+id*3.1,21.)*.55+spots(lp+id*5.7,43.)*.4;if(t_glaze==1.)alb=mix(alb,lum(alb)>.3?alb*vec3(.42,.36,.32):alb+.28,sp*.8);
 alb*=.97+.06*bfNoise(lp.xy*9.+lp.z*7.+id*9.);alb=mix(alb,alb*.42,groove);
 alb=mix(alb,cInk,hole);
 alb=mix(alb,vec3(lum(alb))*.55+vec3(.33,.325,.32)*(1.-hole*.75),p_dim*.75);
 alb*=alb;
 float sh=1.,t=.012+.014*bfHash(gl_FragCoord.xy*.37);for(int i=0;i<12;i++){float d=map(p+n*.006+L*t);sh=min(sh,.5+.5*d/(.16*t+.004));if(sh<.02||t>1.1)break;t+=clamp(d,.022,.16);}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
 float ao=0.,w=1.;for(int i=1;i<=4;i++){float s=.022*float(i)*float(i);ao+=(s-map(p+n*s))*w/s;w*=.72;}ao=clamp(1.-ao*.42,0.,1.);
 float nl=dot(n,L),dif=smoothstep(-.18,1.05,nl);dif=mix(dif,max(nl,0.),.35)*sh*(1.+.2*dot(p.xy,vec2(-.5,.6)));
 vec3 up=vec3(0,1,0);float fr=pow(1.-max(0.,dot(n,-rd)),4.);
 vec3 lit=vec3(1.06,1.01,.945)*dif+vec3(.36,.385,.42)*(.6+.4*n.y)*ao+vec3(.2,.17,.15)*max(0.,-n.y)*ao+vec3(.2,.22,.27)*max(0.,dot(n,V))*ao;
 vec3 c=alb*lit*(1.+.1*p_glow);
 float gl=pow(max(0.,dot(n,normalize(L-rd))),18.)*sh;c+=(vec3(.045)*gl+vec3(.10,.11,.13)*fr*ao*(.4+.6*max(0.,n.y+.4)))*(1.-p_dim)*(1.-hole);
 c+=alb*hole*.7*smoothstep(.4,.8,lum(cInk));return sqrt(c);}
Piece piece(vec3 c,vec3 a,float k,float w,float h,float d,float u,float r,float b){return Piece(c,rz(a.z)*rx(a.y)*ry(a.x),k,w,h,d,u,r,b);}
float blob(vec2 g,vec3 c,vec2 r,float h){float up=max(0.,c.y-h-FLOOR);r+=.05+up*.25;float d=length((g-c.xz)/r);return (1.-smoothstep(.35,1.45,d))*exp(-up*3.5);}
// where the ray first meets the ball around a piece, so empty pixels cost nothing
float enter(vec3 ro,vec3 rd,vec3 c,float r){vec3 o=ro-c;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;return h<0.?99.:-b-sqrt(h);}
vec3 around(Piece a,float s,float up){float k=up*(1.-smoothstep(.8,1.05,abs(a.c.y-M.c.y)/(a.h+a.r+M.h+M.r)));return vec3(s*max(s*a.c.x,k*min(.7,1.1-a.w)),a.c.y,min(a.c.z,-k*(a.d+M.d*.7)));}
vec4 character(vec2 uv){
 B=piece(vec3(p_bX,p_bY,p_bZ),vec3(p_bYaw,0,p_bTilt),p_bK,p_bW,p_bH,p_bD,p_bU,p_bR,p_bB);
 M=piece(vec3(p_mX,p_mY,p_mZ),vec3(p_mYaw+uGaze.x*.16,p_mPitch,p_mTilt),p_mK,p_mW,p_mH,p_mD,p_mU,p_mR,p_mB);
 T=piece(vec3(p_tX,p_tY,p_tZ),vec3(p_tYaw,p_tPitch,p_tTilt),p_tK,p_tW,p_tH,p_tD,p_tU,p_tR,p_tB);
 // interrupted in the middle of a swap, base and top still go around the middle, never through it
 float up=smoothstep(.04,.2,B.c.y-FLOOR-B.h-B.r);if(up>0.){B.c=around(B,-t_side,up);T.c=around(T,t_side,up);}
 // a ceiling: however high the hat goes, it stays in the picture
 float st=abs(sin(p_tTilt)),sp=abs(sin(p_tPitch+p_nod*.4)),reach=T.h*(1.-.4*st)+T.r+st*T.w+(sp+.18)*(T.k>9.5?T.d+T.r:T.w)+(t_extra==3.?.16:0.)+sp*.25;
 T.c.y=bfMin(T.c.y,1.22-reach-abs(sin(p_tilt))*p_bW*.8-p_y,.08);
 side1=p_mSide;eyeK=p_eyeK;ballR=.115*smoothstep(0.,1.,p_pop);ballC=vec3(p_mX,p_ballY,.06);gz=vec2(uGaze.x*.085,uGaze.y*.085)*min(1.,M.h/.3);
 vec3 ro=vec3(0,0,6.4),rd=normalize(vec3(uv,-6.4));mat3 C=rx(.17);ro=ro*C;rd=rd*C;
 vec3 wo=ro,wd=rd;
 mat3 G=rz(p_tilt)*rx(p_nod*.4)*ry(p_turn);vec3 piv=vec3(p_x,FLOOR+p_y+abs(sin(p_tilt))*p_bW*.8,0);
 ro=(ro-piv)*G+vec3(0,FLOOR,0);rd=rd*G;L=normalize(vec3(-.55,.8,.62))*G;V=normalize(vec3(.9,.1,.15))*G;
 float pad=uPx*2.+.004,t=min(min(enter(ro,rd,B.c,B.b+pad),enter(ro,rd,M.c,M.b+pad)),enter(ro,rd,T.c,T.b+pad));if(ballR>.005)t=min(t,enter(ro,rd,ballC,ballR+pad));
 float d,pd=9.,pt=t,gd=9.,gt=0.;bool hit=false;float px=uPx*1.3,eps=max(.0009,uPx*.3);
 for(int i=0;i<80&&t<8.2;i++){d=map(ro+rd*t);
  if(d<eps){hit=true;break;}
  if(d>pd&&pd<px&&gd>8.){gd=pd;gt=pt;}
  pd=d;pt=t;t+=max(d*.96,eps);if(t>8.2)break;}
 if(!hit&&t<8.2){if(gd<8.||pd>px){hit=true;t=pt;}else{gd=pd;gt=pt;}}
 vec4 c=vec4(0);
 if(hit)c=vec4(shade(ro+rd*t,rd),1.);
 if(gd<px){float a=1.-smoothstep(0.,px,gd);c=mix(c,vec4(shade(ro+rd*gt,rd),1.),a);}
 // the table is not there, only the shadow it would catch
 if(c.a<1.&&wd.y<0.){vec3 g=wo+wd*((FLOOR-wo.y)/wd.y);vec2 q=g.xz-vec2(p_x,0);float l=p_y;
  float s=max(max(blob(q,B.c+vec3(.06,l,-.05),vec2(p_bFoot,p_bDeep),p_bLow),blob(q,T.c+vec3(.05,l,-.03),vec2(p_tFoot),p_tLow)),blob(q,M.c+vec3(.05,l,-.03),vec2(p_bFoot),M.h));
  s*=.42*smoothstep(1.28,1.05,max(abs(uv.x),abs(uv.y)));c+=vec4(vec3(.02,.02,.03)*s,s)*(1.-c.a);}
 return c;}
`;

const FLOOR = -0.86, GAP = 0.02;
const { sin, cos, exp, abs, max, min, floor, PI, sqrt } = Math;

// ---- shapes ---------------------------------------------------------------------------------------------
// k: outline (0 rectangle, 1 trapezoid, 2 disc with flat ends, 3 dome, 4 bowl, 5 ring) + 10 when cut from a slab.
// w, h: half width and half height. d: half depth of a slab. u: half width at the top of a trapezoid.
interface Shape { k: number; w: number; h: number; d?: number; u?: number }
const BASES: Shape[] = [
  { k: 10, w: 0.5, h: 0.24, d: 0.4 }, // block
  { k: 0, w: 0.54, h: 0.21 }, // drum
  { k: 0, w: 0.64, h: 0.13 }, // thick disc
  { k: 5, w: 0.58, h: 0.17 }, // ring
  { k: 1, w: 0.58, h: 0.23, u: 0.4 }, // cone, cut
  { k: 11, w: 0.62, h: 0.22, u: 0.4, d: 0.34 }, // plinth
  { k: 14, w: 0.56, h: 0.24, d: 0.34 }, // rocker
  { k: 4, w: 0.54, h: 0.23 }, // bowl
];
const MIDS: Shape[] = [
  { k: 12, w: 0.5, h: 0.43, d: 0.3 }, // wheel
  { k: 0, w: 0.46, h: 0.33 }, // drum
  { k: 10, w: 0.42, h: 0.36, d: 0.38 }, // cube
  { k: 2, w: 0.5, h: 0.41 }, // bead
  { k: 1, w: 0.52, h: 0.34, u: 0.35 }, // cone, cut
  { k: 1, w: 0.36, h: 0.34, u: 0.53 }, // pot
  { k: 5, w: 0.56, h: 0.23 }, // ring
];
const TOPS: Shape[] = [
  { k: 11, w: 0.42, h: 0.27, u: 0.03, d: 0.28 }, // prism
  { k: 1, w: 0.4, h: 0.32, u: 0.03 }, // cone
  { k: 3, w: 0.43, h: 0.2 }, // dome
  { k: 13, w: 0.45, h: 0.215, d: 0.17 }, // half-moon
  { k: 2, w: 0.27, h: 0.255 }, // ball
  { k: 10, w: 0.23, h: 0.21, d: 0.23 }, // cube
  { k: 0, w: 0.34, h: 0.13 }, // disc
  { k: 4, w: 0.42, h: 0.2 }, // bowl
  { k: 5, w: 0.33, h: 0.12 }, // ring
  { k: 12, w: 0.29, h: 0.27, d: 0.13 }, // coin
  { k: 14, w: 0.45, h: 0.215, d: 0.16 }, // boat
];
interface Dim { k: number; w: number; h: number; d: number; u: number }
interface Dims { b: Dim; m: Dim; t: Dim; peg: number; pegY: number }
type Traits = Readonly<Record<string, number>>;
const at = (list: Shape[], i: number | undefined) => list[floor(i ?? 0)] ?? list[0]!;
/** Sizes of the three pieces, scaled so that every stack fills the same height. */
function dims(t: Traits): Dims {
  const B = at(BASES, t.base), M = at(MIDS, t.middle), T = at(TOPS, t.top), v = t.tall || 1;
  const s = min(1.1, max(0.88, (1.62 - (t.extra === 3 ? 0.1 : 0)) / (2 * (B.h + M.h + T.h) + GAP * 2)));
  const one = (a: Shape, w: number, h: number): Dim => ({ k: a.k, w: a.w * s * w, h: a.h * s * h, d: (a.d ?? a.w) * s, u: (a.u ?? a.w) * s * w });
  const b = one(B, t.wide || 1, 1), m = one(M, 1, M.k % 10 === 2 || M.k === 5 ? 1 : v), top = one(T, t.hat || 1, 1);
  return { b, m, t: top, peg: t.extra === 3 ? 0.13 : 0, pegY: T.k === 5 ? top.h * 1.15 : top.h + 0.05 };
}
/** Points of the outline, for resting on the floor and for the still. */
function points(a: Dim): [number, number][] {
  const o = a.k % 10, out: [number, number][] = [];
  if (o === 0) return [[-a.w, -a.h], [-a.w, a.h], [a.w, a.h], [a.w, -a.h]];
  if (o === 1) return [[-a.w, -a.h], [-a.u, a.h], [a.u, a.h], [a.w, -a.h]];
  if (o === 5) { for (let i = 0; i <= 8; i++) { const q = PI / 2 + (i / 8) * PI; out.push([-a.w + a.h + cos(q) * a.h, -sin(q) * a.h]); } return [...out, ...out.map(([x, y]): [number, number] => [-x, -y])]; }
  if (o === 2) { const e = Math.asin(min(1, a.h / a.w)); for (let i = 0; i <= 12; i++) { const q = -e + (i / 12) * 2 * e; out.push([-cos(q) * a.w, sin(q) * a.w]); } return [...out, ...out.map(([x, y]): [number, number] => [-x, -y])]; }
  const H = 2 * a.h, R = (a.w * a.w + H * H) / (2 * H), e = Math.asin(min(1, a.w / R)), f = o === 4 ? -1 : 1;
  for (let i = 0; i <= 20; i++) { const q = -e + (i / 20) * 2 * e; out.push([sin(q) * R, f * (cos(q) * R - R + a.h)]); }
  return out;
}
/** How far below its centre a piece reaches when it is rolled by `tilt`. */
const low = (a: Dim, tilt: number) => { let m = 0; for (const [x, y] of points(a)) m = max(m, x * sin(tilt) - y * cos(tilt)); return m; };
/** The way this piece ends when it falls on its side. */
const lying = (a: Dim) => { const o = a.k % 10; return o === 1 ? PI - Math.atan2(2 * a.h, a.w - a.u) : o === 3 ? 1.95 : o === 4 ? 0.5 : o === 5 ? 1.25 : PI / 2; };

interface Arrange {
  /** Gaps: under the base, base to middle, middle to top. */
  g0?: number; g1?: number; g2?: number;
  bX?: number; bYaw?: number; bTilt?: number;
  mX?: number; mYaw?: number; mTilt?: number; mPitch?: number;
  tX?: number; tZ?: number; tYaw?: number; tTilt?: number; tPitch?: number;
  /** 0..1: base and top change places, going around the middle. */
  swap?: number;
  /** 0..1: the top lies on the floor. */
  fall?: number;
  pop?: number; ball?: number;
}
/** Places the three pieces. A tipped piece rises just enough to turn on its edge, so nothing ever crosses. */
function stack({ traits }: { traits: Traits }, o: Arrange, face: Pose = {}): Pose {
  const D = dims(traits), { b, m, t } = D, g0 = o.g0 ?? 0, g1 = o.g1 ?? GAP, g2 = o.g2 ?? GAP, s = o.swap ?? 0, side = traits.side || 1;
  const mt = o.mTilt ?? 0, mp = o.mPitch ?? 0, tt = o.tTilt ?? 0, tp = o.tPitch ?? 0;
  const edge = (a: Dim, tilt: number, pitch: number) => abs(sin(tilt)) * (a.k % 10 === 2 ? sqrt(max(0, a.w * a.w - a.h * a.h)) : a.k % 10 === 4 ? 0.05 : a.w) + abs(sin(pitch)) * a.d * 0.9;
  const lift = edge(m, mt, mp), place = (lo: Dim, hi: Dim) => { const l = FLOOR + g0 + lo.h, c = FLOOR + g0 + 2 * lo.h + g1 + lift + m.h; return { l, c, h: c + m.h + lift * 0.5 + g2 + edge(hi, tt, tp) + hi.h }; };
  const p = place(b, t), q = place(t, b), k = (1 - cos(s * PI)) / 2, arc = sin(s * PI), wide = (a: Dim) => arc * min(0.8, 1.2 - a.w), deep = (a: Dim) => -arc * (a.d + m.d * 0.7), to = (x: number, y: number, f: number) => x + (y - x) * f;
  const f = o.fall ?? 0, roll = lying(t) + tt;
  const bY = to(p.l, q.h, k), mY = to(p.c, q.c, k), tY = to(to(p.h, q.l, k), FLOOR + low(t, roll), f), round = (a: Dim) => (a.k % 10 === 5 ? a.h : 0.04);
  const pack = (n: string, a: Dim, bound: number): Pose => { const r = round(a); return { [`${n}K`]: a.k, [`${n}W`]: a.w - r, [`${n}H`]: a.h - r, [`${n}D`]: a.d - r, [`${n}U`]: a.k % 10 === 1 ? max(0.002, a.u - r) : a.u, [`${n}R`]: r, [`${n}B`]: bound }; };
  const size = (a: Dim) => sqrt(max(a.w, a.k % 10 === 1 ? a.u : 0) ** 2 + a.h ** 2 + (a.k > 9 ? a.d ** 2 : 0));
  const slim = m.k === 5 ? 0.76 : 1, minW = min(m.w, m.k % 10 === 1 ? m.u : 9);
  return {
    ...pack('b', b, size(b)), ...pack('m', m, size(m) + (traits.extra === 1 ? 0.16 : traits.extra === 2 ? 0.06 : 0)), ...pack('t', t, size(t) + D.peg),
    bX: (o.bX ?? 0) - wide(b) * side, bY, bZ: deep(b), bYaw: o.bYaw ?? 0, bTilt: o.bTilt ?? 0,
    mX: o.mX ?? 0, mY, mZ: 0, mYaw: o.mYaw ?? 0, mTilt: mt, mPitch: mp,
    tX: to(o.tX ?? 0, min(b.w + low(t, roll - PI / 2) * 0.85, 1.42 - low(t, roll + PI / 2)) * side, f) + wide(t) * side, tY, tZ: to(o.tZ ?? 0, 0.42, f) + deep(t), tYaw: o.tYaw ?? 0, tTilt: to(tt, roll * side, f), tPitch: tp,
    pop: o.pop ?? 0, ballY: mY + m.h + 0.1 + (o.ball ?? 0) * 0.1, pegY: D.pegY,
    mSide: m.k % 10 === 1 ? (m.w + m.u) / 2 : m.w,
    eyeX: min(minW * 0.52, (traits.eye === 2 ? 0.25 : 0.19) * (traits.gap || 1)), eyeK: slim * (traits.eyeSize || 1),
    bFoot: b.k % 10 === 4 ? b.w * 0.55 : b.w, bDeep: b.k > 9 ? b.d : b.k % 10 === 4 ? b.w * 0.55 : b.w, bLow: b.h, tFoot: t.w * 0.85, tLow: to(t.h, low(t, roll), f),
    ...face,
  };
}

// ---- movement -------------------------------------------------------------------------------------------
/** From 0 to 1, fast, a hair too far, and exactly there. */
const snap = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.1 * (k - 1) ** 3 + 1.1 * (k - 1) ** 2);
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** Falls from 1 to 0, landing at `end`, with one small rebound. */
const drop = (t: number, end: number, len = 0.22) => { const k = (t - end + len) / len; return k <= 0 ? 1 : k < 1 ? 1 - k * k : k < 1.7 ? 0.07 * sin(((k - 1) / 0.7) * PI) : 0; };
const bump = (t: number, a: number, len: number) => (t <= a || t >= a + len ? 0 : sin(((t - a) / len) * PI));

const BEAT = 0.36;
/** One puzzle, eight clicks long: turn, turn, change places, turn, turn, turn, change back, check. */
function puzzle(t: number): Arrange {
  const n = t / BEAT, i = floor(n), step = i % 8, k = snap((n - i) / 0.8), hop = (n - i) < 0.8 ? sin(((n - i) / 0.8) * PI) : 0;
  const count = (list: number[]) => { let c = floor(i / 8) * list.length; for (const s of list) c += s < step ? 1 : s === step ? k : 0; return c; };
  const swap = step < 2 ? 0 : step === 2 ? ease((n - i) / 0.95) : step < 6 ? 1 : step === 6 ? 1 - ease((n - i) / 0.95) : 0;
  return { g0: 0.03, g1: 0.075, g2: 0.075 + (step === 0 || step === 7 ? hop * 0.12 : 0), swap, tYaw: count([0, 3, 5]) * (PI / 2), bYaw: -count([1, 4, 7]) * (PI / 2), mX: (step === 1 || step === 4 ? 1 : step === 5 ? -1 : 0) * hop * 0.09, mTilt: (step === 3 ? 1 : step === 7 ? -1 : 0) * hop * 0.1 };
}
const noTraits = (c: PoseContext) => c.traits.side || 1;

export const pila = defineCharacter({
  id: 'pila',
  name: 'Pila',
  material: 'matte ceramic',
  shader: shader.replace(/FLOOR/g, `(${FLOOR.toFixed(3)})`),
  palettes: [
    { name: 'studio', a: '#dedad3', b: '#41464e', c: '#d9481c', ink: '#23211f', accent: '#c23f16', glow: '#f0a083', surface: { light: '#f5f5f4', dark: '#18191b' } },
    { name: 'garden', a: '#f2e7d0', b: '#8fa384', c: '#c8643f', ink: '#33291f', accent: '#a34a29', glow: '#d8e0c6', surface: { light: '#f7f4ea', dark: '#171b16' } },
    { name: 'cobalt', a: '#f3f1ea', b: '#2348b8', c: '#f5bd1f', ink: '#16204a', accent: '#1f43b0', glow: '#a9bcf5', surface: { light: '#f2f4fb', dark: '#0f1426' } },
    { name: 'poster', a: '#efe4cd', b: '#2c2b2d', c: '#c9202b', ink: '#1c1a1a', accent: '#b81a25', glow: '#f2a6a2', surface: { light: '#f8f4ea', dark: '#1a1716' } },
    { name: 'sorbet', a: '#ffd9cf', b: '#a9c9e8', c: '#f2c84b', ink: '#5a3440', accent: '#a8506a', glow: '#ffe3dc', surface: { light: '#fff5f2', dark: '#211820' } },
    { name: 'porcelain', a: '#f4f2ee', b: '#e6e3dd', c: '#e2562b', ink: '#2b2a2c', accent: '#bf431c', glow: '#ffffff', surface: { light: '#f1f0ee', dark: '#1a1a1c' } },
    { name: 'night', a: '#4b5059', b: '#d9d3c7', c: '#e9a13b', ink: '#fff3dc', accent: '#8f5f13', glow: '#f3cf96', surface: { light: '#f3f2ef', dark: '#131518' } },
    { name: 'plum', a: '#e9c7cf', b: '#6b2f4e', c: '#e97f4f', ink: '#3b1429', accent: '#7d3259', glow: '#f2c3cf', surface: { light: '#fbf2f4', dark: '#1e1118' } },
    { name: 'lagoon', a: '#dcebe3', b: '#1f6f6b', c: '#f08a6c', ink: '#123836', accent: '#1a6460', glow: '#a8dcd4', surface: { light: '#eff7f4', dark: '#0e1b1b' } },
    { name: 'mustard', a: '#e3b23c', b: '#5b4636', c: '#f2ead9', ink: '#33241a', accent: '#835f0c', glow: '#f3d88c', surface: { light: '#faf5e6', dark: '#1c1710' } },
  ],
  traits: {
    base: { choices: [0, 1, 2, 3, 4, 5, 6, 7], labels: { 0: 'block', 1: 'drum', 2: 'disc', 3: 'ring', 4: 'cone', 5: 'plinth', 6: 'rocker', 7: 'bowl' } },
    middle: { choices: [0, 1, 2, 3, 4, 5, 6], labels: { 0: 'wheel', 1: 'drum', 2: 'cube', 3: 'bead', 4: 'cone', 5: 'pot', 6: 'ring' } },
    top: { choices: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], labels: { 0: 'prism', 1: 'cone', 2: 'dome', 3: 'half-moon', 4: 'ball', 5: 'cube', 6: 'disc', 7: 'bowl', 8: 'ring', 9: 'coin', 10: 'boat' } },
    order: { choices: [0, 0, 1], labels: { 0: 'accent on top', 1: 'accent below' } },
    glaze: { choices: [1, 0, 2, 3], labels: { 0: 'plain', 1: 'speckled', 2: 'dipped', 3: 'ringed' } },
    eye: { choices: [0, 1, 2, 3], labels: { 0: 'round', 1: 'slots', 2: 'wide-set dots', 3: 'half circles' } },
    extra: { choices: [0, 0, 1, 2, 3], labels: { 0: 'none', 1: 'handle', 2: 'knobs', 3: 'peg' } },
    side: { choices: [1, -1], labels: { 1: 'right', [-1]: 'left' } },
    wide: { range: [0.92, 1.08] },
    tall: { range: [0.92, 1.1] },
    hat: { range: [0.92, 1.1] },
    eyeSize: { range: [0.95, 1.2] },
    gap: { range: [0.92, 1.15] },
  },
  presets: {
    original: { palette: 'studio', traits: { base: 0, middle: 0, top: 0, order: 0, glaze: 1, eye: 0, extra: 0, side: 1, wide: 1, tall: 1, hat: 1, eyeSize: 1.1, gap: 1 } },
    mug: { palette: 'garden', traits: { base: 2, middle: 1, top: 2, order: 0, glaze: 2, eye: 1, extra: 1, side: 1, wide: 1, tall: 1.1, hat: 1.08, eyeSize: 1.1, gap: 1 } },
    robot: { palette: 'cobalt', traits: { base: 6, middle: 2, top: 4, order: 0, glaze: 0, eye: 3, extra: 2, side: 1, wide: 1.05, tall: 0.95, hat: 1, eyeSize: 1.1, gap: 1 } },
    totem: { palette: 'poster', traits: { base: 3, middle: 5, top: 10, order: 1, glaze: 3, eye: 2, extra: 0, side: 1, wide: 1, tall: 1.05, hat: 1.05, eyeSize: 1.2, gap: 1 } },
    bottle: { palette: 'porcelain', traits: { base: 1, middle: 4, top: 1, order: 0, glaze: 0, eye: 1, extra: 0, side: 1, wide: 1.05, tall: 1.1, hat: 0.7, eyeSize: 1, gap: 0.95 } },
    owl: { palette: 'night', traits: { base: 7, middle: 3, top: 8, order: 0, glaze: 1, eye: 0, extra: 3, side: -1, wide: 1, tall: 1, hat: 1.05, eyeSize: 1.2, gap: 1.1 } },
  },
  params: {
    bX: 0, bY: 0, bZ: 0, bYaw: 0, bTilt: 0, mX: 0, mY: 0, mZ: 0, mYaw: 0, mTilt: 0, mPitch: 0, tX: 0, tY: 0, tZ: 0, tYaw: 0, tTilt: 0, tPitch: 0,
    bK: 0, bW: 0, bH: 0, bD: 0, bU: 0, bR: 0, bB: 0, mK: 0, mW: 0, mH: 0, mD: 0, mU: 0, mR: 0, mB: 0, tK: 0, tW: 0, tH: 0, tD: 0, tU: 0, tR: 0, tB: 0,
    mSide: 0, eyeX: 0, eyeK: 1, pop: 0, ballY: 0, pegY: 0, bFoot: 0, bDeep: 0, bLow: 0, tFoot: 0, tLow: 0,
  },
  angles: ['bYaw', 'mYaw', 'tYaw'],
  transition: { seconds: 0.42, ease: (k) => 1 + 1.6 * (k - 1) ** 3 + 0.6 * (k - 1) ** 2 },
  poster: { idle: 1, listening: 1.4, thinking: 0.75, speaking: 0.7, working: BEAT * 2.45, waiting: 0.62, done: 3.6, failed: 4 },
  activities: {
    // Still. Every few seconds one piece turns a few degrees, thinks better of it and returns.
    idle: (t, c) => {
      const n = floor(c.time / 4.6), f = c.time - n * 4.6, who = (n * 7 + (n >> 2)) % 3, a = (snap((f - 0.6) / 0.32) - snap((f - 2.1) / 0.32)) * (n % 2 ? 0.3 : -0.3) * c.energy;
      return stack(c, { g2: GAP + 0.006 + 0.006 * sin(c.time * 1.6), bYaw: who === 0 ? a : 0, mYaw: who === 1 ? a * 0.6 : 0, tYaw: who === 2 ? a : 0 });
    },
    // The lid opens to hear better.
    listening: (t, c) => { const s = noTraits(c), n = floor(t / 1.9), f = t - n * 1.9, tick = snap((f - 0.9) / 0.25) - snap((f - 1.4) / 0.25); return stack(c, { g2: 0.02 + tick * 0.05, tTilt: (0.2 + tick * 0.08) * s, tPitch: 0.24, mPitch: 0.03 }, { tilt: 0.09 * s, nod: 0.2, wide: 0.4, lookY: 0.05 }); },
    // A combination lock: each ring its own way, slowly.
    thinking: (t, c) => { const s = noTraits(c); return stack(c, { g1: 0.035, g2: 0.17 + 0.012 * sin(t * 1.8), tYaw: t * 1.15 * s, bYaw: -t * 0.8 * s, mYaw: 0.26 * sin(t * 0.8) * s, mPitch: -0.05 }, { lookX: 0.55 * sin(t * 0.8) * s, lookY: 1 }); },
    // The mouth is the gap under the face.
    speaking: (t, c) => stack(c, { g1: GAP + c.voice * 0.15, mPitch: -c.voice * 0.1, g2: GAP + c.voice * 0.04, tTilt: 0.05 * sin(c.time * 2.1) }, { tilt: 0.03 * sin(c.time * 1.7), nod: -0.1 * c.voice }),
    working: (t, c) => { const p = puzzle(t), s = p.swap ?? 0; return stack(c, p, { lookX: sin(s * PI) * 0.7 * noTraits(c), lookY: -0.45, open: 0.95 }); },
    // Raises the hat, twice, and looks at you. Then again.
    waiting: (t, c) => {
      const D = dims(c.traits), s = noTraits(c), room = min(0.38, 1.12 - (FLOOR + 2 * (D.b.h + D.m.h + D.t.h) + D.peg + 0.1)), f = t % 1.7;
      const up = snap(f / 0.26) - ease((f - 1.32) / 0.3), h1 = bump(f, 0.42, 0.26), h2 = bump(f, 0.74, 0.26);
      return stack(c, { g2: 0.16 + (room - 0.16) * (0.62 * up + 0.38 * max(h1, h2)), tX: s * 0.24 * up, tTilt: s * (0.06 + 0.32 * up - 0.16 * h1 + 0.08 * h2), pop: 1, ball: max(h1, h2), mPitch: 0 }, { wide: 0.55, lookY: 0.08, tilt: -0.04 * s * up });
    },
    // One, two, three. A small bow, then rest.
    done: (t, c) => {
      const bow = ease((t - 1.35) / 0.3) - ease((t - 1.95) / 0.35), a = drop(t, 0.42), b = drop(t, 0.62), d = drop(t, 0.82), proud = ease((t - 2.5) / 0.3);
      return stack(c, { g0: a * 0.035, g1: GAP + b * 0.09, g2: GAP + d * 0.15 + proud * 0.05, tYaw: (1 - ease((t - 0.3) / 0.5)) * -0.5, bYaw: (1 - ease(t / 0.42)) * 0.4, mPitch: bow * 0.1, tPitch: bow * 0.2, tTilt: proud * -0.24, tX: proud * 0.07 }, { joy: ease((t - 0.62) / 0.2), glow: ease((t - 0.8) / 0.2), nod: bow * 0.5 });
    },
    // It toppled. The hat rocks on the floor and stops.
    failed: (t, c) => { const s = noTraits(c), r = exp(-t * 2.6) * cos(t * 11); return stack(c, { fall: 1, tTilt: r * 0.14, tYaw: 0, mTilt: -0.13 * s, mX: -0.07 * s, mYaw: 0.16 * s, bYaw: -0.3 * s }, { x: -0.28 * s, worry: 1, dim: 1, lookX: 0.35 * s, lookY: -0.75, open: 0.85 }); },
  },
  feelings: {
    happy: (t, { time }) => { const k = sin(time * 5.2), h = abs(k); return { joy: 1, glow: 0.6, tY: h * 0.05 + 0.02, tTilt: k * 0.1, tilt: -k * 0.03 }; },
    curious: (t, { time }) => ({ wide: 0.5, tilt: 0.07, mY: 0.035, mTilt: 0.07, tY: 0.12, tTilt: 0.16, tYaw: 0.35, mYaw: 0.12, lookX: 0.35 + 0.15 * sin(time * 1.1), lookY: 0.25 }),
    worried: (t, { time }) => ({ worry: 1, mX: 0.006 * sin(time * 31), tX: -0.006 * sin(time * 31 + 1), tY: 0.006, tPitch: 0.02, lookX: 0.3 * sin(time * 1.9), lookY: -0.3, dim: 0.18, nod: 0.12 }),
    surprised: (t) => { const k = 1 + 0.5 * exp(-t * 5) * cos(t * 15); return { wide: 1, mouth: 0.9, mY: 0.05 * k, tY: 0.22 * k, tPitch: -0.12 }; },
    sleepy: (t, { time }) => { const k = 0.5 + 0.5 * sin(time * 1.1); return { rest: 1, tilt: 0.05, mTilt: 0.05, mY: 0.024, tY: 0.075 + 0.02 * k, tTilt: 0.13 + 0.03 * k, tPitch: 0.06, nod: 0.12, dim: 0.1 }; },
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => { const e = max(0, sin(k * PI * 4)) * (1 - k * 0.5); return { mPitch: e * 0.16, mY: e * 0.055, tY: e * 0.13, tPitch: e * 0.2, nod: e * 0.2, lookY: -e * 0.4 }; } },
    // Lifts the hat to say hello.
    wave: { seconds: 1.6, pose: (k) => { const e = snap(k / 0.18) - ease((k - 0.8) / 0.2); return { tY: e * 0.3, tTilt: e * (0.3 + 0.2 * sin(k * PI * 7)), tilt: -e * 0.05, joy: min(1, e * 1.4) }; } },
    // Everything up, a full turn each way, and down in order.
    celebrate: { seconds: 1.7, pose: (k) => { const up = (end: number) => ease(k / 0.2) * drop(k, end, 0.14), turn = ease((k - 0.08) / 0.55) * PI * 2; return { bY: up(0.68) * 0.12, mY: up(0.78) * 0.2, tY: up(0.88) * 0.4, tYaw: turn, bYaw: -turn, joy: min(1, sin(k * PI) * 3), glow: sin(k * PI) }; } },
  },
  still({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }) {
    const poster = pila.poster?.[activity] ?? 1, ctx: PoseContext = { time: 1, look, traits: t, energy: 1, voice: 0.8 };
    const p: Record<string, number> = {};
    const add = (q: Pose) => { for (const k in q) p[k] = (p[k] ?? 0) + (q[k] ?? 0); };
    add(pila.activities[activity](poster, ctx));
    if (feeling !== 'neutral') add(pila.feelings[feeling](2, ctx));
    const D = dims(t), n = (v: number) => (v * 50).toFixed(1), dim = min(1, p.dim ?? 0) * 0.7;
    const chalk = (h: string) => mix(h, '#b9b7b3', dim), A = chalk(a), top = chalk(t.order ? b : c), base = chalk(t.order ? c : b), C = chalk(c), I = mix(ink, '#77746f', dim * 0.6);
    const outline = (q: Dim) => `M${points({ ...q, w: q.w - 0.035, h: q.h - 0.035, u: q.k % 10 === 1 ? max(0.002, q.u - 0.035) : q.u }).map(([x, y]) => `${n(x)} ${n(-y)}`).join('L')}Z`;
    const grad = (id: string, col: string, lathe: boolean) => `<linearGradient id="${uid}${id}" x1="0" y1="0" x2="1" y2="${lathe ? 0.25 : 0.9}"><stop offset=".2" stop-color="${mix(col, '#ffffff', 0.1)}"/><stop offset="1" stop-color="${mix(col, '#15131a', lathe ? 0.3 : 0.16)}"/></linearGradient>`;
    const piece = (key: 'b' | 'm' | 't', q: Dim, col: string, inside = '') => {
      const f = tiny ? col : `url(#${uid}${key})`;
      return `<g transform="translate(${n(p[`${key}X`] ?? 0)} ${n(-(p[`${key}Y`] ?? 0))}) rotate(${(((p[`${key}Tilt`] ?? 0) * 180) / PI).toFixed(1)})"><path d="${outline(q)}" fill="${f}" stroke="${f}" stroke-width="3.5" stroke-linejoin="round"/>${inside}</g>`;
    };
    // the face
    const K = (p.eyeK ?? 1) * (tiny ? 1.75 : 1), ex = max(p.eyeX ?? 0.19, tiny ? 0.19 : 0) * 50, lx = max(-1, min(1, p.lookX ?? 0)) * 5.5, ly = -max(-1, min(1, p.lookY ?? 0)) * 5, w = tiny ? 5 : 2.8 * K;
    let face = '';
    for (const e of [-1, 1]) {
      const x = e * ex + lx, arc = (y: number, d: number) => `<path d="M${(x - 4 * K).toFixed(1)} ${(ly + y).toFixed(1)}q${(4 * K).toFixed(1)} ${(d * K).toFixed(1)} ${(8 * K).toFixed(1)} 0" fill="none" stroke="${I}" stroke-width="${w.toFixed(1)}" stroke-linecap="round"/>`;
      if ((p.joy ?? 0) > 0.5) face += arc(1.5, -6);
      else if ((p.rest ?? 0) > 0.5) face += arc(-1, 5);
      else {
        const wide = 1 + 0.3 * min(1, p.wide ?? 0), worry = min(1, p.worry ?? 0), rx = (t.eye === 1 ? 2 : t.eye === 2 ? 2.8 : t.eye === 3 ? 4.2 : 3.4) * K * wide, ry = (t.eye === 1 ? 5.2 : t.eye === 2 ? 2.8 : 3.4) * (tiny && t.eye === 1 ? 0.8 : 1) * K * wide * (1 - 0.35 * worry);
        const spin = worry ? ` transform="rotate(${(t.eye === 1 ? -e : e) * 26 * worry} ${x.toFixed(1)} ${ly.toFixed(1)})"` : '';
        face += t.eye === 3 ? `<path d="M${(x - rx).toFixed(1)} ${(ly + 1.8 * K).toFixed(1)}a${rx.toFixed(1)} ${rx.toFixed(1)} 0 0 1 ${(rx * 2).toFixed(1)} 0Z" fill="${I}"${spin}/>` : `<rect x="${(x - rx).toFixed(1)}" y="${(ly - ry).toFixed(1)}" width="${(rx * 2).toFixed(1)}" height="${(ry * 2).toFixed(1)}" rx="${min(rx, ry).toFixed(1)}" fill="${I}"${spin}/>`;
      }
    }
    if ((p.mouth ?? 0) > 0.3 && !tiny) face += `<circle cx="${lx.toFixed(1)}" cy="${(ly + 8 * K).toFixed(1)}" r="2" fill="${I}"/>`;
    const s = t.side || 1, W = p.mSide ?? 0.5;
    const behind = t.extra === 1 ? `<circle cx="${n(s * W)}" cy="0" r="7.5" fill="none" stroke="${mix(A, '#15131a', 0.14)}" stroke-width="${tiny ? 5.5 : 4.6}"/>` : t.extra === 2 ? `<rect x="${n(-W - 0.11)}" y="-4.6" width="${n(2 * W + 0.22)}" height="9.2" rx="2.4" fill="${C}"/>` : '';
    const peg = t.extra === 3 ? `<circle cx="0" cy="${n(-(p.pegY ?? 0))}" r="${tiny ? 5 : 4}" fill="${chalk(t.order ? c : b)}"/>` : '';
    const hx = ((p.x ?? 0) + 1) * 50, hy = 50 - (p.y ?? 0) * 50, foot = 50 - FLOOR * 50;
    let defs = '', body = '';
    if (!tiny) defs = `<defs>${grad('b', base, D.b.k < 9)}${grad('m', A, D.m.k < 9)}${grad('t', top, D.t.k < 9)}</defs>`;
    if (!tiny) body += `<ellipse cx="${hx + 1}" cy="${foot + 1}" rx="${n((p.bFoot ?? 0.5) + 0.06)}" ry="3" fill="#000" opacity=".16"/>`;
    const mid = `<g transform="translate(${n(p.mX ?? 0)} ${n(-(p.mY ?? 0))}) rotate(${(((p.mTilt ?? 0) * 180) / PI).toFixed(1)})">${behind}</g>`;
    const dot = !tiny ? `<circle r="2.6" fill="${t.order ? A : C}"/>` : '';
    const ball = (p.pop ?? 0) > 0.5 ? `<circle cx="0" cy="${n(-(p.ballY ?? 0))}" r="6.2" fill="${C}"/>` : '';
    body += `<g transform="rotate(${(((p.tilt ?? 0) * 180) / PI).toFixed(1)} ${hx.toFixed(1)} ${foot})"><g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)})">${piece('b', D.b, base, dot)}${activity === 'failed' ? '' : `<g>${peg && ''}${piece('t', D.t, top, peg)}</g>`}${mid}${ball}${piece('m', D.m, A, face)}${activity === 'failed' ? piece('t', D.t, top, peg) : ''}</g></g>`;
    return defs + body;
  },
});
export default pila;
