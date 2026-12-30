import { defineCharacter, mix, type Pose, type PoseContext } from '../public';

// Muelle: polished wire. A coil spring that stands on its last flat turn, with an enamel head for a weight.
// It moves like a spring: it stores, releases, overshoots and rings. Turns open and close; the wire never gets thicker.
//
// The wire is one curve, `wire(angle)`: a helix around an axis that bends. No marching: every pixel finds the nearest
// point of each half turn, then the point of the round wire that faces the viewer, so edges and reflections are exact.
// `coil()` below is the same curve in TypeScript, for the still and for poses that must touch the floor.

const FLOOR = -0.86, EL = 0.24, CLOSED = 0.62, NECK = 0.045;
/** Heads. h: from the centre to the bottom. top: from the centre to the top. w: half width. eye: height of the eyes. gap: between them. */
const HEADS = [
  /* ball   */ { h: 0.285, top: 0.31, w: 0.315, eye: 0.0, gap: 0.118 },
  /* cap    */ { h: 0.225, top: 0.245, w: 0.33, eye: -0.02, gap: 0.128 },
  /* nut    */ { h: 0.205, top: 0.205, w: 0.36, eye: 0.0, gap: 0.112 },
  /* bell   */ { h: 0.25, top: 0.36, w: 0.4, eye: -0.03, gap: 0.112 },
  /* button */ { h: 0.215, top: 0.235, w: 0.4, eye: 0.0, gap: 0.135 },
] as const;
const f = (n: number) => { const s = n.toFixed(4); return n < 0 ? `(${s})` : s; };
const pick = (key: keyof (typeof HEADS)[number]) => HEADS.slice(0, -1).map((h, i) => `t_head<${i}.5?${f(h[key])}:`).join('') + f(HEADS[HEADS.length - 1]![key]);

const shader = `
const float EL=${f(EL)};
float W,N,FREE,LEN,C0,TH,NRM,W0,A0,FS,FE;vec2 BD;vec3 H,K,Y,O;
float HH,HT,HW,EY,EG;mat3 HM;vec3 HC;
float soft(float x){return x/sqrt(1.+x*x);}
float opened(float e){return (e-p_wave*.22*(soft((e-p_at)/.22)+W0))/NRM;}
// how far along the axis the wire is. The ends are closed turns, the middle is open
float along(float v){float x=clamp((v-A0)/(1.-2.*A0),0.,1.);const float e=.2;
 float r=x<e?x*x/(2.*e):x>1.-e?1.-e-(1.-x)*(1.-x)/(2.*e):x-.5*e;return 2.*W*N*v+FREE*opened(r/(1.-e));}
float width(float v){float u=v*2.-1.;float w=t_coil<.5?1.:t_coil<1.5?1.-.26*u:t_coil<2.5?.8+.3*u*u:1.14-.34*u*u;return t_radius*w*(1.-.86*smoothstep(1.-.55/N,1.,v));}
void axis(float s,out vec3 A,out vec3 N1,out vec3 T){
 float la=max(LEN-2.*C0,.01),k=clamp((s-C0)/la,0.,1.),th=TH*k,c=cos(th),n=sin(th),hs=sin(th*.5);
 N1=c*H-n*Y;T=n*H+c*Y;
 A=O+(la/TH)*(2.*hs*hs*H+n*Y)+min(s,C0)*Y+max(s-LEN+C0,0.)*T;
 A.x+=p_hump*exp(-(k-p_at)*(k-p_at)*22.)*sin(k*PI)+p_ess*.16*sin(k*2.*PI)+p_mess*.05*sin(k*17.+1.)*smoothstep(0.,.2,k);}
void wire(float a,out vec3 C,out vec3 D,out vec3 rad,out vec3 T){
 float dv=1./(2.*PI*N),v=(a-FS)*dv,s=along(v),ds=(along(v+.01)-s)*100.*dv;vec3 A,N1;axis(s,A,N1,T);
 float n=sin(a),c=cos(a),R=width(v),x=n*BD.x+c*BD.y,z=c*BD.x-n*BD.y;rad=x*N1+z*K;C=A+R*rad;
 D=R*((c*BD.x-n*BD.y)*N1-(n*BD.x+c*BD.y)*K)+T*ds*(1.-x*R*TH/max(LEN-2.*C0,.01))+rad*(width(v+.005)-width(v-.005))*100.*dv;}
// the same, only where it is
vec3 spot(float a){float v=(a-FS)/(2.*PI*N);vec3 A,N1,T;axis(along(v),A,N1,T);float n=sin(a),c=cos(a);return A+width(v)*((n*BD.x+c*BD.y)*N1+(c*BD.x-n*BD.y)*K);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
// the room: a wide light above, a window at the left, a dark wall at the horizon and a pale table
float room(vec3 r,float s){float y=r.y+.12*r.x;
 float l=mix(.2,.6,smoothstep(-.95,-.25,y));
 l=mix(l,.07,smoothstep(-.3-s,-.14+s,y)*.94);
 l=mix(l,.46,smoothstep(.1-s,.2+s,y));
 l=mix(l,1.5,smoothstep(.5-s,.62+s,y));
 l+=1.5*smoothstep(.16+s,.05-s,abs(y-.42-.1*r.x))*smoothstep(-.1,-.45-s,r.x)*smoothstep(-.2,.2,r.z);
 l=mix(l,.34,smoothstep(.15,-.75,r.z)*.7);
 return l;}
vec3 metal(vec3 n,float px,float ao){
 vec3 r=reflect(vec3(0,0,-1),n);float s=clamp(px*1.6,.05,.6),e=room(r,s),fr=pow(1.-max(n.z,0.),4.);
 vec3 c=cA*cA;float nl=max(0.,dot(n,normalize(vec3(-.5,.75,.55))));
 vec3 m=c*e*1.25+mix(c,vec3(1),.55)*max(e-.95,0.)*.8+vec3(.32,.35,.4)*fr*.45;
 vec3 g=c*(.24+.95*nl+.18*max(0.,-n.y))+vec3(1)*(.05+.5*fr)*e*.6+vec3(1)*smoothstep(1.2,1.9,e)*.55;
 m=mix(m,g,t_finish);
 m=mix(m,vec3(lum(m))*.55+.085,p_dim*.7);return m*ao*(1.+.12*p_glow);}
// a loose piece of wire: a bent line from a to c. xy = position, returns colour
vec4 loose(vec2 q,vec2 a,vec2 b,vec2 c,float w,float ao){
 vec2 lo=min(a,min(b,c))-w-uPx,hi=max(a,max(b,c))+w+uPx;if(any(lessThan(q,lo))||any(greaterThan(q,hi)))return vec4(0);
 float bt=0.,bd=9.;for(int i=0;i<=6;i++){float t=float(i)/6.;vec2 p=mix(mix(a,b,t),mix(b,c,t),t)-q;float d=dot(p,p);if(d<bd){bd=d;bt=t;}}
 vec2 p,d,dd=2.*(a-2.*b+c);for(int i=0;i<3;i++){p=mix(mix(a,b,bt),mix(b,c,bt),bt)-q;d=2.*mix(b-a,c-b,bt);bt=clamp(bt-dot(p,d)/max(dot(d,d)+dot(p,dd),.02),0.,1.);}
 p=q-mix(mix(a,b,bt),mix(b,c,bt),bt);float l=length(p);vec3 n=normalize(vec3(p,sqrt(max(w*w-l*l,0.))+1e-4));
 return vec4(metal(n,uPx/w,ao),1.)*(1.-smoothstep(-uPx*.75,uPx*.75,l-w));}
// the head. y is up, z is the face
float head(vec3 p){float r=length(p.xz),d;
 if(t_head<.5)d=length(vec2(r,p.y/.98))-HW;
 else if(t_head<1.5){float k=p.y>0.?.19:.07;d=bfBox2(vec2(r,p.y),vec2(HW,HT),k);if(p.y<=0.&&p.y>-.02)d=max(r-HW,-HT);}
 else if(t_head<2.5){vec2 q=abs(p.xz);float x=max(q.x*.866+q.y*.5,q.y)-HW*.866+.03,y=abs(p.y)-HT+.03;x=max(x,(r+abs(p.y)*1.2-HW*1.36)*.64);d=min(max(x,y),0.)+length(max(vec2(x,y),0.))-.03;}
 else if(t_head<3.5){float t=clamp((p.y+HH)/.54,0.,1.),g=.285*sqrt(max(0.,1.-pow(t,3.2)))+.115*exp(-t*7.);
  d=max((r-g)*.62,max(-p.y-HH,p.y+HH-.53));d=min(max(d,(length(vec2(r*.9,p.y+.02))-.4)*.6),length(p-vec3(0,.3,0))-.06);}
 else d=bfEllipse(vec2(r,p.y),vec2(HW,HT));
 float c=max(r-.18,abs(p.y+HH+.035)-.06);return min(d,c);}
vec3 hnor(vec3 p,float e){vec2 k=vec2(1,-1);return normalize(k.xyy*head(p+k.xyy*e)+k.yyx*head(p+k.yyx*e)+k.yxy*head(p+k.yxy*e)+k.xxx*head(p+k.xxx*e));}
float eyes(vec2 g,out float shine){float e=9.;shine=9.;g-=vec2(uGaze.x*.06,EY+uGaze.y*.06);float K=t_eyeSize*(1.+.4*smoothstep(.03,.09,uPx));
 for(int i=-1;i<=1;i+=2){float S=float(i);vec2 h=g-vec2(S*EG*(1.+.12*smoothstep(.03,.09,uPx)),0);float joy=max(p_joy,i==1?p_wink:0.);
  vec2 r=vec2(.053,.08)*K*(1.+.3*p_wide);float o=max(.011,r.y*p_open*(1.-.25*p_worry));
  float v=bfBox2(h*bfRot(-S*p_worry*.5),vec2(min(r.x,r.x*(.85+.15*p_open)),o),min(r.x*.99,o));
  v=mix(v,bfArc(h-vec2(0,-.05*K),.066*K,1.)-.019*K,joy);v=mix(v,bfArc(h-vec2(0,.05*K),.066*K,-1.)-.017*K,p_rest*(1.-joy));
  e=min(e,v);shine=min(shine,length(h-vec2(-.016,.028)*K)-.0145*K+9.*max(max(joy,p_rest),1.-smoothstep(.5,.8,p_open)));}
 if(p_mouth>.02)e=min(e,bfEllipse(g-vec2(0,-.115*K),vec2(.028+.008*p_mouth,.008+.034*p_mouth)));return e;}
vec3 paint(vec3 p,float low){
 vec3 n=HM*hnor(p,max(.002,uPx*.5)),al=cB;float ey=0.,sh=0.,r=length(p.xz);
 bool neck=p.y<-HH+.045&&r<.186;
 if(neck||(t_head>2.5&&t_head<3.5&&p.y>.245))al=neck&&p.y<-HH-.09?cC*.4:cC;
 else if(p.z>0.){float s,e=eyes(p.xy,s);ey=bfAA(e);sh=bfAA(s)*ey;}
 if(t_band>.5&&!neck){float y=t_head<.5?p.y-.17:t_head<1.5?p.y-.135:t_head<2.5?abs(p.y)-HT+.025:t_head<3.5?p.y+.185:p.y-.125;al=mix(al,cC,bfAA(abs(y)-.022)*(1.-ey));}
 al=mix(al,cInk,ey);al=mix(al,vec3(lum(al))*.7+.16*(1.-ey),p_dim*.6);al*=al;
 vec3 L=normalize(vec3(-.5,.75,.6)),v=vec3(0,0,-1),rf=reflect(v,n);float nl=dot(n,L),fr=pow(1.-max(0.,n.z),4.),e=room(rf,.06);
 float ao=mix(.45,1.,smoothstep(-HH-.02,-HH+.16,p.y))*(.75+.25*smoothstep(-.9,.2,n.y));
 if(neck)ao=.55+.45*smoothstep(-HH-.06,-HH-.02,p.y)*smoothstep(-HH+.03,-HH,p.y);float d=smoothstep(-.35,1.,nl);
 vec3 c=al*(vec3(1.08,1.03,.97)*d*.95+vec3(.2,.215,.24)*(.7+.3*n.y)+vec3(.13)*max(0.,dot(n,vec3(.85,-.35,.3))))*ao*(1.+.1*p_glow);
 c*=1.-.11*smoothstep(.45,.85,lum(al));
 // the window, on the enamel
 float ws=.015+uPx*2.;vec2 w=(n.xy-vec2(-.46,.66))*bfRot(.6);float win=1.-smoothstep(-ws,ws,bfBox2(w,vec2(.19,.09),.07));win*=(.75+.5*smoothstep(-.1,.1,w.y))*(1.-.8*ey);
 c+=vec3(1)*(win*.68*(1.-.8*p_dim)+(.06+.5*fr)*e*.55*ao);
 c=mix(c,vec3(.95),sh*.9*(1.-p_dim*.5)*step(lum(cInk),.5));
 return c;}
vec4 over(vec4 a,vec4 b){return b+a*(1.-b.a);}
// one piece of wire under this pixel: from the nearest point to the point of the round wire that faces us
void turn(vec2 q,float a,float dist,inout vec4 col,inout float az){
 float px=uPx*.75,cov=1.-smoothstep(-px,px,dist-W),z=0.;vec3 C,D,rad,t;wire(a,C,D,rad,t);if(col.a>.995&&C.z+W<az)return;vec2 e=q-C.xy;
 a=clamp(a+sign(D.z)*.75*(1.-smoothstep(.45,.9,length(D.xy)/length(D))),FS,FE);wire(a,C,D,rad,t);e=q-C.xy;
 if(dist<W)for(int i=0;i<9;i++){z=sqrt(max(W*W-dot(e,e),0.));vec3 e3=vec3(e,z);float g=dot(e3,D),k=dot(D,D)+dot(e3,rad)*length(D-dot(D,t)*t),was=a;a=clamp(a+clamp(g/max(k,.02),-.35,.35),FS,FE);
  wire(a,C,D,rad,t);e=q-C.xy;if(dot(e,e)>W*W){a=mix(was,a,.4);wire(a,C,D,rad,t);e=q-C.xy;}if(abs(a-was)<.004)break;}
 z=sqrt(max(W*W-dot(e,e),0.));vec3 n=normalize(vec3(e,z+1e-4));float depth=C.z+z,v=(a-FS)/(2.*PI*N),s=along(v);
 float inside=smoothstep(.35,-.55,dot(n,rad)),gap=max((along(v+.01)-s)*100./N/W-2.,0.);
 float ao=1.-.8*exp(-gap*1.7)*smoothstep(.45,1.,abs(dot(n,t)));ao*=mix(1.,.34,inside);
 ao*=mix(.62,1.,smoothstep(0.,.2,LEN-s));ao*=mix(.7,1.,smoothstep(0.,.2,s+n.y*.05));
 ao*=1.-.3*smoothstep(.3,1.,dot(rad,vec3(1,-.2,0)));
 vec4 c=vec4(metal(n,uPx/W,ao),1.)*cov;
 if(depth>az)col=over(col,c);else col=over(c,col);if(cov>.4)az=max(az,depth);}
vec4 character(vec2 uv){
 W=t_wire;N=t_turns;HH=${pick('h')};HT=${pick('top')};HW=${pick('w')};EY=${pick('eye')};EG=${pick('gap')};
 if(t_head>2.5&&t_head<3.5)HT=.36;
 A0=${f(CLOSED)}/N;C0=2.*W*${f(CLOSED)};float rest=1.56*t_tall-HH-HT-${f(NECK)}-.3*W-2.*W*N;FREE=max(rest*max(p_ext,0.),.004);LEN=2.*W*N+FREE;
 vec2 b=vec2(p_bx+p_tilt,p_bz);TH=max(length(b),2e-3);BD=TH<3e-3?vec2(1,0):b/TH;W0=soft(p_at/.22);NRM=1.-p_wave*.22*(soft((1.-p_at)/.22)+W0);
 float ce=cos(EL),se=sin(EL);Y=vec3(0,ce,se);vec3 Z=vec3(0,-se,ce);H=vec3(BD.x,0,0)+BD.y*Z;K=vec3(-BD.y,0,0)+BD.x*Z;
 float foot=(${f(FLOOR)})+width(0.)*se+W;O=vec3(0,foot,0);FS=(t_loose==1.||t_loose==3.?2.7:.5)+p_twist;FE=FS+2.*PI*N;
 vec2 q=uv-vec2(p_x,p_y);float mid=foot+(LEN+HH+HT)*.45;if(abs(p_flip)>.001){q.y-=mid;q*=bfRot(p_flip);q.y+=mid;}
 // the head sits on the last turn
 vec3 A,N1,T;axis(LEN,A,N1,T);{vec3 e1=BD.x*N1-BD.y*K,e3=BD.y*N1+BD.x*K;
  float r=p_hr-p_level*TH*BD.x,p=p_hp+p_nod-p_level*TH*BD.y,y=p_turn+uGaze.x*.12;
  mat3 a=mat3(cos(r),-sin(r),0,sin(r),cos(r),0,0,0,1),c=mat3(1,0,0,0,cos(p),sin(p),0,-sin(p),cos(p)),d=mat3(cos(y),0,-sin(y),0,1,0,sin(y),0,cos(y));
  HM=mat3(e1,T,e3)*a*c*d;HC=A-T*W*.7+HM*vec3(0,HH+${f(NECK)},0);}
 vec4 col=vec4(0);float az=-9.,px=uPx*.75;
 if(t_loose==1.||t_loose==3.){vec3 C,D,rad,t;wire(FS,C,D,rad,t);float x=width(0.);col=loose(q,C.xy,vec2(x*1.25,C.y-.02),vec2(x*1.5+.06,C.y+.16+.1*p_curl),W,.8);}
 vec2 hq=q-HC.xy;
 float wide=t_radius*(t_coil>.5&&t_coil<1.5?1.26:1.14)+W+px;axis(LEN*.5,A,N1,T);vec2 mid2=A.xy;axis(LEN,A,N1,T);
 if(min(bfSegment(q,O.xy,mid2),bfSegment(q,mid2,A.xy))<wide+TH*TH*LEN*.035+abs(p_ess)*.16+abs(p_hump)){
  // half a turn at a time, then short pieces of it: only the ones that pass near this pixel are solved
  float all=FE-FS,halves=ceil(all/PI),dh=all/halves,da=dh*.25,last=-9.,ld=9.,slack=W+px+.035+TH*t_radius*.6/N;vec3 C,D,rad,t;
  for(int j=0;j<10;j++){float J=float(j);if(J>=halves)break;float h0=FS+J*dh,v0=J/halves,s0=along(v0),s1=along(v0+1./halves);axis((s0+s1)*.5,A,N1,T);
   float up=length(T.xy);if(up>.3){vec2 u=T.xy/up;if(abs(dot(q-A.xy,u))>width(v0+.5/halves)*1.03*length(vec2(dot(N1.xy,u),dot(K.xy,u)))+(s1-s0)*.5*up+slack)continue;}
   vec2 c0=spot(h0).xy;
   for(int i=0;i<4;i++){float lo=h0+float(i)*da,hi=lo+da;vec2 c1=spot(hi).xy,g=c1-c0,o=q-c0;float k=clamp(dot(o,g)/max(dot(g,g),1e-5),0.,1.);c0=c1;
    if(length(o-g*k)>W+px+.05)continue;
    float a=lo+da*k,dd;vec2 e;
    for(int m=0;m<3;m++){wire(a,C,D,rad,t);e=q-C.xy;dd=dot(e,e);if(m==2)break;float g=dot(e,D.xy),k=dot(D.xy,D.xy)+dot(e,rad.xy)*t_radius;if(k<.01)k=.03;a=clamp(a+clamp(g/k,-da,da),lo,hi);}
    dd=sqrt(dd);if(dd>W+px)continue;
    if(a-last<.5){if(dd<ld){ld=dd;last=a;}}else{if(ld<9.)turn(q,last,ld,col,az);last=a;ld=dd;}}}
  if(ld<9.)turn(q,last,ld,col,az);}
 // the wire that comes out of the top of the head
 if(t_loose>1.5){float y=t_head>2.5&&t_head<3.5?.32:HT-.03,s=p_curl;vec2 a=(HM*vec3(0,y,0)).xy,b=(HM*vec3(.01+s*.05,y+.27,0)).xy,c=(HM*vec3(.2+s*.16,y+.13-abs(s)*.05,0)).xy;float w=W*.62;vec4 l=loose(hq,a,b,c,w,1.);if(HC.z<az-.5)col=over(l,col);else col=over(col,l);}
 float B=max(HW*1.12+.06,HH+.17);if(dot(hq,hq)<(B+uPx)*(B+uPx)){
  vec3 ro=vec3(hq,B)*HM,rd=vec3(0,0,-1)*HM;float t=max(0.,B-sqrt(max(B*B-dot(hq,hq),0.))),d,best=9.,bt=0.;bool hit=false;
  for(int i=0;i<40;i++){d=head(ro+rd*t);if(d<best){best=d;bt=t;}if(d<.0015){hit=true;break;}t+=d*.95;if(t>2.*B)break;}
  float a=hit?1.:1.-smoothstep(0.,uPx*2.,best);if(a>0.){vec3 p=ro+rd*(hit?t:bt);vec4 h=vec4(paint(p,0.),1.)*a;if(HC.z+B-bt>az-.02)col=over(col,h);else col=over(h,col);}}
 col.rgb=sqrt(col.rgb*max(col.a,1e-4));
 // only the shadow of the floor
 {float up=max(p_y-p_low,0.),r=width(0.)+W+.02;vec2 sq=vec2(1.,1./(se*1.25)),g=(uv-vec2(p_x,foot+p_low-W*.6))*sq;vec3 h=HC-O;float hy=max(dot(h,Y)-HW+W,0.)+up;
  float s=(1.-smoothstep(.45,1.4,length(g)/(r+up*.15)))*exp(-up*4.);s=max(s,(1.-smoothstep(.3,1.4,length(g-vec2(h.x,-dot(h,Z)*1.25))/(HW+.06+hy*.2)))*exp(-hy*5.));
  s*=.4*smoothstep(1.29,1.1,max(abs(uv.x),abs(uv.y)));col+=vec4(vec3(.02,.02,.03)*s,s)*(1.-col.a);}
 return col;}
`;

const { sin, cos, exp, abs, max, min, floor, PI, sqrt } = Math;
const soft = (x: number) => x / sqrt(1 + x * x);
type Traits = Readonly<Record<string, number>>;
type V3 = [number, number, number];
const headOf = (t: Traits) => HEADS[t.head ?? 0] ?? HEADS[0]!;
const restFree = (t: Traits) => { const h = headOf(t); return 1.56 * t.tall! - h.h - h.top - NECK - 0.3 * t.wire! - 2 * t.wire! * t.turns!; };
/** Where the top of the head is at rest, with the loose wire if it has one. */
const topOf = (t: Traits) => FLOOR + 1.56 * t.tall! + 0.09 + (t.loose! > 1 ? 0.16 : 0);
/** How much of this stretch fits under the top of the stage. */
const grow = (t: Traits, want: number, top = 1.12) => min(want, max(0, (top - topOf(t)) / restFree(t)));

/** The same curve as the shader. */
function coil(t: Traits, p: Record<string, number>, W = t.wire!, N = t.turns!) {
  const h = headOf(t), g = (k: string) => p[k] ?? 0, free = max(0.004, (1.56 * t.tall! - h.h - h.top - NECK - 0.3 * W - 2 * W * N) * max(0, g('ext'))), len = 2 * W * N + free, c0 = 2 * W * CLOSED, a0 = CLOSED / N;
  const bx = g('bx') + g('tilt'), bz = g('bz'), th = max(2e-3, sqrt(bx * bx + bz * bz)), d: [number, number] = th < 3e-3 ? [1, 0] : [bx / th, bz / th];
  const wave = g('wave'), at = g('at'), nrm = 1 - wave * 0.22 * (soft((1 - at) / 0.22) + soft(at / 0.22)), ce = cos(EL), se = sin(EL), la = max(0.01, len - 2 * c0);
  const along = (v: number) => { const x = max(0, min(1, (v - a0) / (1 - 2 * a0))), e = 0.2, r = (x < e ? (x * x) / (2 * e) : x > 1 - e ? 1 - e - ((1 - x) * (1 - x)) / (2 * e) : x - 0.5 * e) / (1 - e); return 2 * W * N * v + (free * (r - wave * 0.22 * (soft((r - at) / 0.22) + soft(at / 0.22)))) / nrm; };
  const width = (v: number) => { const u = v * 2 - 1; return t.radius! * (1 - 0.86 * ease((v - 1 + 0.55 / N) / (0.55 / N))) * (t.coil === 1 ? 1 - 0.26 * u : t.coil === 2 ? 0.8 + 0.3 * u * u : t.coil === 3 ? 1.14 - 0.34 * u * u : 1); };
  const Y: V3 = [0, ce, se], H: V3 = [d[0], -d[1] * se, d[1] * ce], K: V3 = [-d[1], -d[0] * se, d[0] * ce], foot = FLOOR + width(0) * se + W;
  const sum = (...v: [number, V3][]): V3 => [0, 1, 2].map((i) => v.reduce((s, [k, a]) => s + k * a[i]!, 0)) as V3;
  const axis = (s: number) => {
    const k = max(0, min(1, (s - c0) / la)), q = th * k, N1 = sum([cos(q), H], [-sin(q), Y]), T = sum([sin(q), H], [cos(q), Y]);
    const A = sum([(la / th) * (1 - cos(q)), H], [(la / th) * sin(q) + min(s, c0), Y], [max(0, s - len + c0), T]);
    A[0] += g('hump') * exp(-((k - at) ** 2) * 22) * sin(k * PI) + g('ess') * 0.16 * sin(k * 2 * PI) + g('mess') * 0.05 * sin(k * 17 + 1) * min(1, k * 5); A[1] += foot; return { A, N1, T };
  };
  const from = (t.loose === 1 || t.loose === 3 ? 2.7 : 0.5) + g('twist'), to = from + 2 * PI * N;
  const wire = (a: number): V3 => { const v = (a - from) / (2 * PI * N), { A, N1 } = axis(along(v)), R = width(v), n = sin(a), c = cos(a); return sum([1, A], [R * (n * d[0] + c * d[1]), N1], [R * (c * d[0] - n * d[1]), K]); };
  return { wire, axis, width, from, to, len, foot, bend: bx, W, N };
}

// ---- movement -------------------------------------------------------------------------------------------
const ease = (k: number) => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** What is left of a push after `t` seconds: a spring that rings `hz` times a second. Starts at 1. */
const ring = (t: number, hz: number, damp: number) => (t < 0 ? 0 : exp(-damp * t) * cos(2 * PI * hz * t));
/** The same, starting at 0. */
const kick = (t: number, hz: number, damp: number) => (t < 0 ? 0 : exp(-damp * t) * sin(2 * PI * hz * t));

const HOP = 1.3;
/** Crouch, jump, land and wobble. */
function hop(t: number, high: number): Pose {
  const a = 0.34, b = 0.42, air = 0.44, c = b + air, k = (t - b) / air;
  if (t < a) return { ext: 1 - 0.86 * ease(t / a), hp: -0.08 * ease(t / a) };
  if (t < b) return { ext: 0.14 + 1.36 * ((t - a) / (b - a)) ** 2 };
  if (t < c) return { ext: 1.5 - 0.35 * k + 0.12 * sin(k * PI * 4) * (1 - k), y: high * 4 * k * (1 - k), curl: 0.8 - 2 * k };
  const s = t - c, back = ease((s - 0.28) / 0.16);
  return { ext: 1 + (1 - back) * -0.95 * sin(min(1, s / 0.17) * PI) * (s < 0.17 ? 1 : 0) + kick(s - 0.17, 4.2, 6) * 0.42, bx: kick(s, 3, 5) * 0.16, hr: kick(s - 0.05, 3, 5) * 0.12, curl: ring(s, 4, 5) * -1 };
}
/** Bent until the head lies on the floor, a little towards you. */
function fallen(t: Traits) {
  const h = headOf(t), W = t.wire!, closed = 2 * W * (t.turns! - 2 * CLOSED), la = max(1.34, closed + 0.5), ext = (la - closed) / restFree(t), c0 = 2 * W * CLOSED, r = max(h.w, h.top) * 0.97 - W, own = NECK + h.h;
  let lo = 1.2, hi = 2.7;
  for (let i = 0; i < 14; i++) { const q = (lo + hi) / 2, y = c0 + (la / q) * sin(q) + (c0 - W * 0.7) * cos(q) + own * cos(q * 0.7); if (y > r) lo = q; else hi = q; }
  const span = (la / lo) * (1 - cos(lo)) + (c0 - W * 0.7) * sin(lo) + own * sin(lo * 0.7), d = 0.32;
  return { ext, bx: lo * cos(d), bz: lo * sin(d), x: -(span * cos(d)) / 2 };
}
const sway = ({ time, energy }: PoseContext): Pose => ({ bx: 0.11 * energy * sin(time * 1.15), hr: -0.05 * energy * sin(time * 1.15 - 0.9), curl: 0.35 * sin(time * 1.15 - 1.3) });

export const muelle = defineCharacter({
  id: 'muelle',
  name: 'Muelle',
  material: 'polished steel',
  shader,
  palettes: [
    { name: 'steel', a: '#c4cad3', b: '#e23a2c', c: '#f4e3c4', ink: '#1f1013', accent: '#bd2a1f', glow: '#f6b0a6', surface: { light: '#f4f5f7', dark: '#15171b' } },
    { name: 'brass', a: '#e0a83e', b: '#155c5c', c: '#f3dfae', ink: '#fff4dc', accent: '#8a5d0c', glow: '#f5d58c', surface: { light: '#faf5e8', dark: '#12190f' } },
    { name: 'copper', a: '#dd8055', b: '#f3e8d4', c: '#3f8f84', ink: '#3a1d12', accent: '#a34c25', glow: '#f7c0a0', surface: { light: '#fbf3ec', dark: '#1d130d' } },
    { name: 'gunmetal', a: '#6b7482', b: '#f4b71c', c: '#e9ecf0', ink: '#1d1a12', accent: '#7c5a00', glow: '#f8dc8a', surface: { light: '#f3f4f6', dark: '#121417' } },
    { name: 'cherry', a: '#e0263c', b: '#f6f2ea', c: '#e0263c', ink: '#2a1216', accent: '#b8162c', glow: '#fbb1b6', surface: { light: '#fdf2f2', dark: '#1d0c10' } },
    { name: 'cobalt', a: '#3563e6', b: '#fdf0d8', c: '#ff7f50', ink: '#17204d', accent: '#2349c0', glow: '#abc0ff', surface: { light: '#f0f3fd', dark: '#0c1126' } },
    { name: 'mint', a: '#4fc7a1', b: '#28304f', c: '#ff8f6b', ink: '#eafff6', accent: '#187457', glow: '#a9efd8', surface: { light: '#eef9f5', dark: '#0c1a18' } },
    { name: 'rose gold', a: '#e8a791', b: '#7a2747', c: '#f8ded2', ink: '#ffeae4', accent: '#96405a', glow: '#f8cfc2', surface: { light: '#fcf3f1', dark: '#1e1116' } },
    { name: 'black chrome', a: '#474d59', b: '#dfe3ea', c: '#ff5a36', ink: '#17191e', accent: '#c23a18', glow: '#c9d1de', surface: { light: '#f1f2f4', dark: '#101215' } },
    { name: 'violet', a: '#8c5cf0', b: '#ffd25e', c: '#fff4d6', ink: '#2a1650', accent: '#6636c9', glow: '#d0b8ff', surface: { light: '#f6f2fe', dark: '#150e26' } },
    { name: 'nickel', a: '#d6cfc0', b: '#2f7fe0', c: '#fff6e0', ink: '#0d1c3a', accent: '#1f62b8', glow: '#b3d4fb', surface: { light: '#f3f6fa', dark: '#0e141d' } },
    { name: 'orange', a: '#ff7a1f', b: '#2b2d33', c: '#ff7a1f', ink: '#fff1e2', accent: '#b34a00', glow: '#ffc79a', surface: { light: '#fdf4ec', dark: '#1a120b' } },
  ],
  traits: {
    turns: { range: [3.2, 4.4] },
    coil: { choices: [0, 0, 1, 2, 3], labels: { 0: 'straight', 1: 'cone', 2: 'hourglass', 3: 'barrel' } },
    head: { choices: [0, 1, 2, 3, 4], labels: { 0: 'ball', 1: 'cap', 2: 'nut', 3: 'bell', 4: 'button' } },
    loose: { choices: [0, 0, 1, 2, 3], labels: { 0: 'none', 1: 'tail', 2: 'curl', 3: 'tail and curl' } },
    finish: { choices: [0, 0, 1], labels: { 0: 'polished', 1: 'enamelled' } },
    band: { choices: [0, 1], labels: { 0: 'plain', 1: 'striped' } },
    wire: { range: [0.056, 0.078] },
    radius: { range: [0.32, 0.4] },
    tall: { range: [0.95, 1.06] },
    eyeSize: { range: [0.95, 1.15] },
  },
  presets: {
    original: { palette: 'steel', traits: { turns: 3.75, coil: 0, head: 0, loose: 0, finish: 0, band: 0, wire: 0.066, radius: 0.36, tall: 1.02, eyeSize: 1.08 } },
    campana: { palette: 'brass', traits: { turns: 4.2, coil: 1, head: 3, loose: 0, finish: 0, band: 1, wire: 0.062, radius: 0.38, tall: 1.04, eyeSize: 1.05 } },
    tuerca: { palette: 'gunmetal', traits: { turns: 3.6, coil: 0, head: 2, loose: 1, finish: 0, band: 0, wire: 0.078, radius: 0.36, tall: 0.98, eyeSize: 1.1 } },
    rizo: { palette: 'cherry', traits: { turns: 4.4, coil: 2, head: 0, loose: 2, finish: 1, band: 0, wire: 0.06, radius: 0.38, tall: 0.98, eyeSize: 1.1 } },
    boton: { palette: 'mint', traits: { turns: 4.6, coil: 0, head: 4, loose: 0, finish: 1, band: 1, wire: 0.058, radius: 0.33, tall: 1.05, eyeSize: 1.1 } },
    barril: { palette: 'copper', traits: { turns: 4.2, coil: 3, head: 1, loose: 3, finish: 0, band: 1, wire: 0.064, radius: 0.35, tall: 1, eyeSize: 1.1 } },
  },
  // ext: how open the coil is, 0 shut, 1 at rest. bx, bz: bend to the right and towards you. wave, at: turns pressed together and where, below 0 they open
  // hump: the turns at `at` move aside. ess: bend in S. mess: turns out of line. twist, flip: turns of the wire and of all of it. hr, hp: head roll and pitch. level: how much the head stays upright
  params: { ext: 1, bx: 0, bz: 0, wave: 0, at: 0.5, ess: 0, hump: 0, mess: 0, twist: 0, flip: 0, hr: 0, hp: 0, level: 0.55, curl: 0, low: 0 },
  angles: ['twist', 'flip'],
  transition: { seconds: 0.55, ease: (k) => 1 - exp(-7.5 * k) * cos(k * 8.4) * (1 - k * k) },
  poster: { idle: 1, listening: 1.2, thinking: 1.1, speaking: 0.7, working: 0.62, waiting: 0.66, done: 4, failed: 3 },
  activities: {
    // A slow sway, and every few seconds a shiver that dies away.
    idle: (_t, c) => { const s = c.time % 5.2; return { ...sway(c), ext: 1 + 0.03 * sin(c.time * 1.7) + kick(s, 5, 3.2) * 0.07 }; },
    // Neck out, towards you.
    listening: (t, { time }) => ({ ext: 1.3 + 0.03 * sin(time * 2.2), bx: 0.42 + ring(t, 1.8, 4) * -0.1, bz: 0.5, level: 0.45, hr: 0.16 + 0.04 * sin(time * 1.6), wide: 0.45, lookX: -0.1, curl: 0.3 }),
    // A wave of pressed turns climbs, reaches the head, and another one starts.
    thinking: (t, { time, traits }) => { const u = (t / 1.5) % 1, at = -0.25 + 1.5 * u, arrive = exp(-(((u - 0.86) / 0.09) ** 2)); return { ext: 1 + grow(traits, 0.52, 1.08) * (0.78 + 0.22 * arrive), wave: 0.97, at, hump: 0.17, bx: -0.16 + 0.05 * sin(time * 0.9), hr: -0.1, hp: -0.26 - 0.1 * arrive, lookX: 0.5, lookY: 0.95, curl: -0.6 * arrive }; },
    // The turns under the head are the mouth.
    speaking: (_t, { time, voice, traits }) => ({ ext: 0.74 + (0.26 + grow(traits, 0.4)) * voice, wave: 0.7 - 2.3 * voice, at: 0.84, bx: 0.07 * sin(time * 2.1), hp: -0.14 * voice, hr: 0.05 * sin(time * 2.6 + 1), curl: voice * 0.5 }),
    // A press: down hard, up quick, a quarter of a turn each time.
    working: (t) => { const u = (t * 2.7) % 1, n = floor(t * 2.7), d = u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.4) / 0.6); return { ext: 0.86 - 0.8 * d, twist: (n + ease(u / 0.8)) * 0.9, lookY: -0.55, open: 0.8, hp: 0.1 + 0.05 * d, curl: 0.8 - 1.6 * d }; },
    // Jumps again and again until you look.
    waiting: (t, { traits }) => ({ ...hop(t % HOP, min(0.34, 1.13 - topOf(traits))), wide: 0.7, lookY: 0.06 }),
    // Lets go of everything it had stored: a flip in the air, a landing, and it stays tall.
    done: (t, c) => {
      const tall = 1 + max(0.2, grow(c.traits, 0.9, 1.06));
      const a = 0.3, b = 0.95, k = (t - a) / (b - a), s = t - b, calm = ease((t - 1.6) / 1);
      if (t < a) return { ext: 1 - 0.95 * ease(t / 0.24), joy: ease(t / 0.2) };
      if (t < b) return { ext: 0.05 + 1.1 * exp(-(((k - 0.12) / 0.14) ** 2)) + 0.6 * ease((k - 0.7) / 0.3), y: 0.4 * 4 * k * (1 - k), flip: ease((k - 0.08) / 0.8) * 2 * PI, joy: 1, curl: -1 };
      return { ext: tall - (tall - 0.5) * exp(-s * 5) * cos(s * 2 * PI * 2.6), wave: -0.5 * calm, at: 0.5, bx: kick(s, 2.2, 3) * 0.2 - 0.16 * calm + 0.05 * calm * sin(c.time * 1.6), ess: 0.35 * calm, level: 0.3, hr: 0.14 * calm, hp: -0.1 * calm, joy: 1, glow: 1, curl: ring(s, 3, 3) + 0.3 * calm };
    },
    // Too far: it no longer springs back. It lies in an arch with its head on the floor.
    failed: (t, { traits }) => { const pose = fallen(traits), r = kick(t - 0.4, 2.4, 3) * 0.05; return { ...pose, y: 0.08, low: 0.08, bx: pose.bx - r, mess: 1, level: 0.3, hr: 0.1 + 0.025 * sin(t * 1.3), hp: -0.5, worry: 1, dim: 1, open: 0.75, lookY: -0.1, lookX: -0.5, curl: -1.2 }; },
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, glow: 0.6, ext: 0.1 + 0.16 * sin(time * 7), bx: 0.16 * sin(time * 3.5), hr: -0.1 * sin(time * 3.5 - 0.7), curl: 0.8 * sin(time * 3.5 - 1.2) }),
    curious: (_t, { time }) => ({ wide: 0.5, ext: 0.22, bx: 0.34 + 0.03 * sin(time * 1.4), hr: 0.2, lookX: 0.4, lookY: 0.15, curl: 0.6 }),
    worried: (_t, { time }) => ({ worry: 1, ext: -0.36 + 0.03 * sin(time * 34), hr: 0.02 * sin(time * 34 + 1), hp: 0.1, bx: -0.08, lookX: 0.3 * sin(time * 1.9), lookY: -0.2, curl: -0.9, dim: 0.15 }),
    surprised: (t) => ({ wide: 1, mouth: 0.9, ext: 0.42 + 0.5 * ring(t, 3.2, 4), hp: -0.12, curl: ring(t, 4, 3) }),
    sleepy: (_t, { time }) => ({ rest: 1, ext: -0.42 + 0.07 * sin(time * 1.1), bx: 0.3 + 0.04 * sin(time * 1.1), hr: 0.22, hp: 0.12, curl: -1, dim: 0.08 }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => { const e = max(0, sin(k * PI * 4)) * (1 - k * 0.45); return { hp: e * 0.34, ext: -e * 0.32, lookY: -e * 0.4 }; } },
    // The whole body is the arm.
    wave: { seconds: 1.7, pose: (k) => { const e = sin(k * PI) ** 0.7, s = sin(k * PI * 6); return { bx: e * s * 0.62, hr: -e * sin(k * PI * 6 - 0.8) * 0.2, ext: e * 0.25, curl: e * -s, joy: min(1, e * 1.4) }; } },
    celebrate: { seconds: 1.8, pose: (k, { traits }) => { const n = k * 3, u = n % 1, up = 4 * u * (1 - u), e = min(1, sin(k * PI) * 3); return { y: up * max(0.05, min(0.24, 1.17 - topOf(traits) - grow(traits, 0.32) * restFree(traits))) * e, ext: e * (grow(traits, 0.32) * up - 0.45 * (1 - up) ** 3), twist: ease(k) * PI * 4, bx: e * 0.18 * sin(n * PI), curl: e * (1 - 2 * u), joy: e, glow: e }; } },
  },
  still({ look, colors: { a, b, c, ink }, traits, activity, feeling, tiny, uid }) {
    const t: Traits = tiny ? { ...traits, coil: traits.coil!, radius: traits.radius! * 1.04 } : traits;
    const p: Record<string, number> = { ext: 1, level: 0.55, open: 1, at: 0.5 };
    const ctx: PoseContext = { time: 1, look, traits, energy: 1, voice: 0.9 };
    for (const [k, v] of Object.entries(muelle.activities[activity](muelle.poster?.[activity] ?? 1, ctx))) p[k] = v ?? 0;
    if (feeling !== 'neutral') for (const [k, v] of Object.entries(muelle.feelings[feeling](2, ctx))) p[k] = (p[k] ?? 0) + (v ?? 0);
    const g = (k: string) => p[k] ?? 0, dim = min(1, g('dim')), S = coil(t, p, tiny ? 0.1 : t.wire, tiny ? 2.7 : t.turns), n = (v: number) => +v.toFixed(1), X = (v: number) => n(50 + v * 50), Yy = (v: number) => n(50 - v * 50);
    const grey = (h: string) => mix(h, '#9a9ca1', dim * 0.6), A = grey(a), B = grey(b), C = grey(c);
    // half turns as curves through the exact points, with the exact direction at each
    const half = (lo: number, hi: number) => {
      const m = 3, h = (hi - lo) / m; let d = '';
      for (let i = 0; i <= m; i++) {
        const u = lo + h * i, q = S.wire(u), e = 0.01, q1 = S.wire(u + e), q0 = S.wire(u - e), dx = ((q1[0] - q0[0]) / (2 * e)) * (h / 3), dy = ((q1[1] - q0[1]) / (2 * e)) * (h / 3);
        if (!i) d = `M${X(q[0])} ${Yy(q[1])}C${X(q[0] + dx)} ${Yy(q[1] + dy)} `;
        else d += `${X(q[0] - dx)} ${Yy(q[1] - dy)} ${X(q[0])} ${Yy(q[1])}${i < m ? `C${X(q[0] + dx)} ${Yy(q[1] + dy)} ` : ''}`;
      }
      return d;
    };
    let back = '', front = '', lit = '';
    for (let j = Math.ceil(S.from / PI - 0.5); PI * (j - 0.5) < S.to; j++) { const lo = max(PI * (j - 0.5), S.from), hi = min(PI * (j + 0.5), S.to); if (hi - lo < 0.05) continue; if (j % 2) back += half(lo, hi); else { front += half(lo, hi); const e = 0.42, l = max(lo, PI * j - PI / 2 + e), r = min(hi, PI * j + PI / 2 - e); if (r - l > 0.3) lit += half(l, r); } }
    const w = S.W * 100, line = (d: string, col: string, k: number, dy = 0, o = 1) => `<path d="${d}" stroke="${col}" stroke-width="${n(w * k)}"${dy ? ` transform="translate(${n(-dy * 0.3)} ${n(-dy)})"` : ''}${o < 1 ? ` opacity="${o}"` : ''}/>`;
    const side = (id: string, k: number) => `<linearGradient id="${uid}${id}" gradientUnits="userSpaceOnUse" x1="${X(-S.width(0.4))}" y1="0" x2="${X(S.width(0.4))}" y2="0"><stop offset="0" stop-color="${mix(A, '#14151c', 0.22)}"/><stop offset=".22" stop-color="${mix(A, '#14151c', k)}"/><stop offset=".68" stop-color="${mix(A, '#14151c', k)}"/><stop offset="1" stop-color="${mix(A, '#14151c', 0.4)}"/></linearGradient>`;
    const body = `url(#${uid}f)`, night = parseInt(a.slice(1, 3), 16) + parseInt(a.slice(3, 5), 16) + parseInt(a.slice(5, 7), 16) < 270, dark = night ? mix(A, '#a9b3c4', 0.3) : mix(A, '#14151c', 0.62), wire = (d: string, l = d, cap = 'round') => (tiny ? line(d, night ? dark : mix(A, '#14151c', 0.46), 1) + line(d, A, 0.5, w * 0.14) : line(d, dark, 1).replace('/>', ` stroke-linecap="${cap}"/>`) + line(d, body, 0.78, w * 0.03) + line(l, mix(A, '#14151c', 0.55), 0.15, -w * 0.1, 0.75) + line(l, mix(A, '#ffffff', dim ? 0.3 : 0.88), 0.2, w * 0.18));
    // head
    const h = headOf(t), top = S.axis(S.len), roll = g('bx') * (1 - g('level')) + g('hr'), join = [top.A[0] - top.T[0] * S.W * 0.7, top.A[1] - top.T[1] * S.W * 0.7], deg = n((roll * 180) / PI), hx = X(join[0]!), hy = Yy(join[1]!), cy = n(-(h.h + NECK) * 50), wd = n(h.w * 50), up = h.top * 50, dn = h.h * 50;
    const shape = [
      `<circle cy="${cy}" r="${wd}"/>`,
      `<path d="M${-wd} ${n(cy + dn - 3.5)}V${n(cy - up + 9.5)}q0 -9.5 9.5 -9.5H${n(wd - 9.5)}q9.5 0 9.5 9.5V${n(cy + dn - 3.5)}q0 3.5 -3.5 3.5H${n(3.5 - wd)}q-3.5 0 -3.5 -3.5Z"/>`,
      `<rect x="${-wd}" y="${n(cy - up)}" width="${wd * 2}" height="${n(up + dn)}" rx="2.6"/>`,
      `<path d="M${-wd} ${n(cy + dn)}C-13 ${n(cy + 5)} -17 ${n(cy - 14)} 0 ${n(cy - 14)}S13 ${n(cy + 5)} ${wd} ${n(cy + dn)}Z"/>`,
      `<ellipse cy="${cy}" rx="${wd}" ry="${n(up)}"/>`,
    ][t.head!]!;
    const lx = max(-1, min(1, g('lookX'))) * 3.2, ey = n(cy + (t.head === 4 ? 0.6 : 2) - h.eye * 50 - max(-1, min(1, g('lookY'))) * 3.4 + (tiny ? 0 : g('hp') * 8)), K = t.eyeSize! * (tiny ? 1.65 : 1.08) * (1 + 0.28 * min(1, g('wide'))), gap = h.gap * 50 * (tiny ? 1.25 : 1);
    let face = '';
    for (const s of [-1, 1]) {
      const x = n(s * gap + lx), arc = (d: number) => `<path d="M${n(x - 3 * K)} ${n(ey - d * 0.25 * K)}q${n(3 * K)} ${n(d * K)} ${n(6 * K)} 0" fill="none" stroke="${ink}" stroke-width="${n(tiny ? 3.6 : 2 * K)}" stroke-linecap="round"/>`;
      if (g('joy') > 0.5) face += arc(-5); else if (g('rest') > 0.5) face += arc(4);
      else { const ry = 3.8 * K * max(0.4, min(1, g('open'))) * (tiny ? 0.85 : 1), rx = min(2.55 * K, ry), worry = min(1, g('worry')); face += `<rect x="${n(x - rx)}" y="${n(ey - ry)}" width="${n(rx * 2)}" height="${n(ry * 2)}" rx="${n(rx)}" fill="${ink}"${worry ? ` transform="rotate(${n(-s * 24 * worry)} ${x} ${ey})"` : ''}/>`; if (!tiny && !dim && ry > 2.5 && parseInt(ink.slice(1, 3), 16) < 128) face += `<circle cx="${n(x - 0.8)}" cy="${n(ey - 1.5)}" r=".8" fill="#fff"/>`; }
    }
    if (g('mouth') > 0.3 && !tiny) face += `<ellipse cx="${n(lx)}" cy="${n(ey + 6.4)}" rx="1.7" ry="2.1" fill="${ink}"/>`;
    const curl = t.loose! > 1 ? `<path d="M0 ${n(cy - up + 2)}q${n(0.5 + g('curl') * 2.5)} -13.5 ${n(9.5 + g('curl') * 6)} -6.5" fill="none" stroke-linecap="round" stroke="${mix(A, '#14151c', 0.35)}" stroke-width="${n(w * 0.62)}"/>${tiny ? '' : `<path d="M0 ${n(cy - up + 2)}q${n(0.5 + g('curl') * 2.5)} -13.5 ${n(9.5 + g('curl') * 6)} -6.5" fill="none" stroke-linecap="round" stroke="${mix(A, '#ffffff', 0.5)}" stroke-width="${n(w * 0.22)}" transform="translate(-.4 -.5)"/>`}` : '';
    const q0 = S.wire(S.from), r0 = S.width(0), tail = t.loose === 1 || t.loose === 3 ? `M${X(q0[0])} ${Yy(q0[1])}Q${X(r0 * 1.25)} ${Yy(q0[1] - 0.02)} ${X(r0 * 1.5 + 0.06)} ${Yy(q0[1] + 0.16)}` : '';
    const sh = t.head === 3 ? '' : `<ellipse cx="${n(-wd * 0.42)}" cy="${n(cy - up * 0.55)}" rx="${n(wd * 0.24)}" ry="${n(up * 0.16)}" transform="rotate(-24 ${n(-wd * 0.42)} ${n(cy - up * 0.55)})" fill="#fff" opacity="${dim ? 0.2 : 0.75}"/>`;
    const fill = tiny ? B : `url(#${uid}h)`, defs = tiny ? '' : `<defs><radialGradient id="${uid}h" gradientUnits="userSpaceOnUse" cx="${n(-wd * 0.35)}" cy="${n(cy - up * 0.5)}" r="${n(wd * 1.75)}"><stop offset=".25" stop-color="${mix(B, '#ffffff', 0.12)}"/><stop offset=".6" stop-color="${B}"/><stop offset="1" stop-color="${mix(B, '#14101c', 0.42)}"/></radialGradient>${side('f', 0)}${side('b', 0.56)}</defs>`;
    const by = [-8.6, -7.2, 0, 9.4, -6.6][t.head!]!, bw = [13, 16, 0, 15.6, 16.2][t.head!]!;
    const band = tiny ? '' : (t.head === 2 ? `<path d="M9 ${n(cy - up)}H${n(wd - 2.6)}q2.6 0 2.6 2.6V${n(cy + dn - 2.6)}q0 2.6 -2.6 2.6H9Z" fill="#14101c" opacity=".2"/><path d="M-9 ${n(cy - up)}H${n(2.6 - wd)}q-2.6 0 -2.6 2.6V${n(cy + dn - 2.6)}q0 2.6 2.6 2.6H-9Z" fill="#14101c" opacity=".09"/>` : '')
      + (!t.band ? '' : t.head === 2 ? `<path d="M${n(1.6 - wd)} ${n(cy - up + 1.3)}H${n(wd - 1.6)}M${n(1.6 - wd)} ${n(cy + dn - 1.3)}H${n(wd - 1.6)}" stroke="${C}" stroke-width="2.4" stroke-linecap="round"/>` : `<path d="M${-bw} ${n(cy + by)}Q0 ${n(cy + by + (t.head === 3 ? 1.6 : 4))} ${bw} ${n(cy + by)}" fill="none" stroke="${C}" stroke-width="2.2"/>`);
    const headUp = `<g transform="translate(${hx} ${hy}) rotate(${deg})">${curl}<rect x="-9" y="-3" width="18" height="6.4" rx="1" fill="${C}"/><g fill="${fill}">${shape}</g>${band}${t.head === 3 ? `<circle cy="${n(cy - 15)}" r="3.2" fill="${C}"/>` : ''}${tiny ? '' : sh}${face}</g>`;
    const floorY = Yy(FLOOR), sx = X(g('x'));
    return `${defs}${tiny ? '' : `<ellipse cx="${sx}" cy="${n(floorY - 2.4)}" rx="${n(r0 * 58)}" ry="4.6" fill="#000" opacity="${g('y') > 0.1 ? 0.1 : 0.17}"/>${activity === 'failed' ? `<ellipse cx="${n(hx + g('x') * 50 + 12)}" cy="${n(floorY + 0.5)}" rx="${n(h.w * 56)}" ry="4" fill="#000" opacity=".17"/>` : ''}`}<g transform="${tiny && activity !== 'failed' ? `translate(50 93) scale(${activity === 'waiting' || activity === 'done' ? 1.1 : 1.22}) translate(-50 -93) ` : ''}translate(${n(g('x') * 50)} ${n(-g('y') * 50)})"><g fill="none" stroke-linecap="round">${tail ? wire(tail) : ''}${line(back, tiny && !night ? mix(A, '#14151c', 0.55) : dark, 1)}${tiny ? '' : line(back, `url(#${uid}b)`, 0.78, w * 0.03)}${tiny ? '' : `<circle cx="${X(q0[0])}" cy="${Yy(q0[1])}" r="${n(w / 2)}" fill="${dark}" stroke="none"/>`}${wire(front, lit, 'butt')}</g>${headUp}</g>`;
  },
});
export default muelle;
