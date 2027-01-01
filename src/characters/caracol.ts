import { CHANNELS, defineCharacter, mix, toHex, type CharacterDefinition, type StillInput } from '../public';

// Caracol: mother-of-pearl. A polished spiral shell carried by a soft, plain body.
// He moves like a snail: he telescopes and never bounces. The shell is rigid and heavy, and always arrives late.
//
// The shell is one tube on a logarithmic spiral. Its position is measured in turns from the opening, so ribs,
// bands and light can all travel along it. Head at +x; `side` mirrors everything.

const shader = `
const float FLOOR=-.86,TAU=6.2831853;
float LW,KT,SP,R0,BR,HR,SB,gape;vec3 SC,C0,H,TA,TB,BA,BB,PC,Ls,MA,FC,HB;vec2 A0v,gz;mat3 SR,HF,GG;
mat3 rx(float a){float s=sin(a),c=cos(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 ry(float a){float s=sin(a),c=cos(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rz(float a){float s=sin(a),c=cos(a);return mat3(c,-s,0,s,c,0,0,0,1);}
const float A0=-.26;
// x: distance. y: turns from the opening. z: centre of the tube there. w: radius of the tube there
float gap;
vec4 tube(vec3 q){gap=9.;float r=max(length(q.xy),.004),s=fract((atan(q.y,q.x)-A0)/TAU);
 // the turns on both sides of the point, and one more when the shell is a tower
 float n=max(0.,floor(log2(R0/r)/LW-s+(SP>.9?.5:1.)));vec4 b=vec4(9.,0,0,1.);float T=n+s-2.,R=R0*exp2(-LW*T);
 int turns=SP>.9?3:2;for(int j=0;j<turns;j++){T+=1.;R/=t_coil;if(T<0.)continue;float k=KT*R;
  vec2 o=vec2(r-R,q.z-SP*(R0-R));float l=length(o);
  if(t_relief==1.){float u=T-p_flow*.5;k*=1.+.055*cos(u*TAU*13.)*smoothstep(0.,.05,T);}
  if(t_relief==2.){float u=(T-p_flow*.5)*9.,f=fract(u)-.5;float a=dot(o,vec2(.86,.5))/max(l,.001);k*=1.+.42*exp(-f*f*34.)*smoothstep(.55,1.,a)*smoothstep(0.,.1,T);}
  float d=l-k;if(d<b.x){gap=b.x-d;b=vec4(d,T,R,k);}else gap=min(gap,d-b.x);}
 return b;}
float shell(vec3 q){float d=tube(q).x,k=KT*R0,c=length(q-C0+vec3(A0v*k*.4,0.));d=bfMin(d,c-k*mix(.86,1.,gape),.04);
 // the opening: hollow, with a thick lip
 vec3 o=q-C0;float along=dot(o.xy,A0v);float rr=length(o-vec3(A0v*along,0.));
 d=bfMin(d,length(vec2(rr-k*.95,along-.02*gape))-.026-.008*gape,.02);
 return gape<.01?d:max(d,-(length(o-vec3(A0v*.07,0.))-KT*R0*.86*gape));}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 e=b-a,q=p-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(r1,r2,h);}
float stalk(vec3 p,vec3 a,vec3 b,float bend){vec3 e=b-a,q=p-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);q.x-=bend*h*(1.-h);return length(q-e*h)-mix(.066,.042,h);}
float flesh(vec3 p){float w=p_ripple*sin(p.x*15.-uTime*7.),g=p_hide*.7,L=t_long+.1*p_reach,k=1.-p_hide*.8;
 vec3 f=p-FC;
 float d=bfEllipsoid(f-vec3(0,.012*w,0),vec3(.56*L,.15,.27)*k);
 d=bfMin(d,cone(p,vec3(-.3,FLOOR+.1,0),vec3(-.86*L-.04,FLOOR+.035,0),.1,.03)+g,.16);
 d=bfMin(d,bfEllipsoid(f+vec3(.02,.075-.018*w,0),vec3(.66*L,.045,.32)*k),.07);
 d=bfMin(d,cone(p,vec3(.42*L,FLOOR+.21,0),H,.21-.13*max(p_hy,0.),.15)+g,.17);
 if(p_ride<.98)d=bfMin(d,cone(p,MA,vec3(.22,FLOOR+.2,0),KT*R0*.97,.22)+g+p_ride*.4,.12);
 return bfMin(d,bfEllipsoid((p-H)*HF-vec3(0,0,.02),vec3(.205,.18,.195)*mix(1.,.6,p_hide)),.09);}
float horns(vec3 p){float d=min(stalk(p,BA,TA,p_bend),stalk(p,BB,TB,-p_bend));
 vec3 h=(p-H)*HF;h.x=abs(h.x);d=min(d,cone(h,vec3(.1,-.08,.14),vec3(.135,-.115,.2),.04,.032)+p_hide*.3);return d;}
float bulbs(vec3 p){return min(length(p-TA),length(p-TB))-BR;}
// far from a part, the distance to a simple shape around it is enough
float body(vec3 p){vec3 a=vec3(.42,FLOOR+.2,0),e=H-a;float lb=min(p.y-FLOOR-.36,length(p-a-e*clamp(dot(p-a,e)/dot(e,e),0.,1.))-.34);
 if(p_ride<.98)lb=min(lb,length(p-MA)-.32);
 float f=lb>.12?lb:flesh(p),h=length(p-HB)-HR;if(h>.1)return min(f,h);return bfMin(bfMin(f,horns(p),.05),bulbs(p),.03);}
float map(vec3 p){vec3 q=(p-SC)*SR;float l=length(q)-SB,d=l>.1?l:shell(q);
 d=bfMin(d,body(p),.014);
 if(p_pearl>.01)d=min(d,length(p-PC)-.15*p_pearl);
 return d;}
vec3 nor(vec3 p,float e){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 k=i==0?vec3(1,-1,-1):i==1?vec3(-1,-1,1):i==2?vec3(-1,1,-1):vec3(1);n+=k*map(p+k*e);}return normalize(n);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float box(vec3 d,vec3 c,vec2 s,float bl){vec3 u=normalize(cross(vec3(0,1,0),c)),v=cross(c,u);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/z)-s;return 1.-smoothstep(0.,bl,length(max(q,0.)));}
// a studio: a big window, a strip on the other side, a pale floor
vec3 env(vec3 d){d.x*=t_side;vec3 c=mix(vec3(.16,.16,.2),vec3(.62,.68,.8),smoothstep(-.5,.9,d.y));
 c+=vec3(5.)*box(d,normalize(vec3(-.55,.85,.62)),vec2(.36,.26),.05);c+=vec3(.75,.85,1.)*box(d,normalize(vec3(1.,.2,.4)),vec2(.1,.6),.15);return c;}
float eye(vec2 g,float s){float joy=max(p_joy,s*t_side>0.?p_wink:0.);vec2 h=g*bfRot(-s*p_worry*.5);
 vec2 r=(t_eye<.5?vec2(.4,.56):t_eye<1.5?vec2(.48):vec2(.3,.62))*(1.+.22*p_wide);
 float v=bfBox2(h,vec2(r.x,max(.09,r.y*p_open)),min(r.x,max(.09,r.y*p_open)));
 if(p_joy+p_wink>.01)v=mix(v,bfArc(g-vec2(0,-.42),.56,1.)-.15,joy);if(p_rest>.01)v=mix(v,bfArc(g-vec2(0,.42),.56,-1.)-.13,p_rest*(1.-joy));return v;}
// light layers: colour depends on where along the spiral, and on where you look from
vec3 nacre(float ph,vec3 base,vec3 tint){
 vec3 sp=cos(TAU*ph)*vec3(.8,-.85,.3)+sin(TAU*ph)*vec3(-.5,-.05,.6);float w=.5+.5*sin(ph*TAU*.62+1.);
 vec3 c=mix(base,tint,smoothstep(.1,.9,w));float k=mix(.3,.085,lum(base));return c*(1.+k*sp)+.03*sp;}
vec3 shade(vec3 p,vec3 rd){
 vec3 n=nor(p,max(.0014,uPx*.55)),q=(p-SC)*SR,alb;float ds=shell(q),db=body(p),dp=p_pearl>.01?length(p-PC)-.15*p_pearl:9.;
 float nv=max(0.,dot(n,-rd)),fr=pow(1.-nv,4.),nl=dot(n,Ls);
 float ao=0.,w=1.;for(int i=1;i<=2;i++){float s=.045*float(i)*float(i);ao+=(s-map(p+n*s))*w/s;w*=.7;}ao=clamp(1.-ao*.56,0.,1.);
 float sh=smoothstep(-.06,.02,nl),t=.015+.014*bfHash(gl_FragCoord.xy*.37);if(sh>0.)for(int i=0;i<8;i++){float d=map(p+n*.008+Ls*t);sh=min(sh,.5+.5*d/(.17*t+.004));if(sh<.02||t>1.2)break;t+=clamp(d,.035,.22);}sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
 float dif=mix(smoothstep(-.25,1.05,nl),max(nl,0.),.3)*mix(.25,1.,sh);
 vec3 lit=vec3(1.04,1.,.95)*dif+vec3(.38,.41,.47)*(.6+.4*n.y)*ao+vec3(.2,.18,.16)*max(0.,-n.y)*ao;
 vec3 c;
 if(dp<min(ds,db)){float ph=.55*n.y+.35*n.x+uTime*.05;vec3 b=nacre(ph+nv*.6,vec3(.97,.95,.93),vec3(.93,.93,.98));b*=b*mix(.5,1.,smoothstep(0.,.6,nv));c=b*lit*.74;vec3 r=reflect(rd,n);c+=env(r)*(.1+.45*fr)*mix(.5,1.,sh);return sqrt(c);}
 if(ds<db){
  vec4 u=tube(q);if(u.x>.008){gap=9.;u=vec4(0,0,R0,KT*R0);}float seam=1.-smoothstep(0.,.03+uPx*2.,gap);float r=length(q.xy);vec2 o=vec2(r-u.z,q.z-SP*(R0-u.z));float a=atan(o.y,o.x);float T=u.y,F=T-p_flow;
  float inside=gape*(1.-smoothstep(.002,.012,length(q-C0-vec3(A0v*.07,0.))-KT*R0*.86));
  // growth lines, finer where the shell is smaller; gone before they flicker
  float gx=T*64.+.5*a+.8*bfNoise(vec2(T*9.,a*1.5)),fade=1.-smoothstep(.1,.45,uPx*64./(TAU*max(u.z,.02)));
  float g=sin(gx*TAU)*.5+.5;g=g*g*fade;float big=smoothstep(.55,1.,bfNoise(vec2(T*17.,3.)))*.5;
  float ph=F*1.1+.2*sin(a*1.3+T*2.)+.35*bfNoise(vec2(T*4.+2.,a*.9))+(1.-nv)*.45+.2*n.y+uTime*.035;
  alb=nacre(ph,cB,cC);
  float pat=0.;
  if(t_pattern==1.)pat=smoothstep(.2,.1,abs(a-1.2))+.8*smoothstep(.12,.05,abs(a-.55));
  if(t_pattern==2.){vec2 k=vec2(F*15.,a*1.7);k.x+=.5*mod(floor(k.y),2.);vec2 f=fract(k)-.5;pat=smoothstep(.34,.24,length(f*vec2(1.,.9)))*step(-1.,k.y);}
  if(t_pattern==3.)pat=smoothstep(.45,.75,.5+.5*sin(F*TAU*7.+sin(a*2.)*1.1))*smoothstep(-.6,.6,a);
  vec3 dk=mix(cB,cInk,.42);alb=mix(alb,mix(dk,alb,.25),pat*.75);
  // colour that runs along the spiral
  float pulse=pow(.5+.5*cos(TAU*(T*1.0-p_beam)),7.)*p_run;
  float flash=p_flash*exp(-pow((T-p_sweep)*1.6,2.));
  alb*=(1.-.07*g-.07*big)*(1.-.62*seam*seam);
  alb=mix(alb,vec3(lum(alb))*.6+.22,p_dim*.8);
  alb*=alb*mix(.55,1.,smoothstep(0.,.55,nv));
  float sheen=pow(max(0.,dot(n,normalize(Ls-rd))),9.);
  c=alb*lit*(1.-.93*inside)*.8;c+=mix(alb,vec3(1),.35)*sheen*.3*sh*(1.-p_dim*.8);
  vec3 rf=reflect(rd,n);vec3 e=env(GG*rf);
  c+=e*(.11+.5*fr)*mix(.35,1.,sh)*ao*ao*(1.-.75*p_dim)*(1.-inside);
  vec3 hot=.5+.5*cos(TAU*(T*1.1+a*.18+vec3(.02,.38,.66)));hot=mix(hot*hot,cC*cC,.25);
  float on=clamp(pulse*.75+flash*.95,0.,1.)*(1.-inside);c=mix(c,hot*(.45+.75*dif)+e*.12*sh+.12*nv,on);
  c*=1.+.18*p_glow;
 }else{
  float up=min(length(p-TA),length(p-TB));alb=mix(cA,mix(cA,vec3(1,.98,.95),.55),smoothstep(BR*2.6,BR*.9,up));float pore=bfNoise(p.xy*30.+p.z*19.)*.6+bfNoise(p.xy*57.-p.z*37.)*.4;
  alb*=.92+.16*pore*(1.-smoothstep(.01,.05,uPx));
  float low=smoothstep(FLOOR+.09,FLOOR+.02,p.y);alb=mix(alb,mix(cA,vec3(1),.35),low*.5);
  alb=mix(alb,vec3(lum(alb))*.7+.16,p_dim*.4);
  // eyes at the ends of the stalks
  float e=9.;vec3 la=(p-TA)*HF,lb=(p-TB)*HF;float s=length(p-TA)<length(p-TB)?-1.:1.;vec3 l=s<0.?la:lb;
  if(length(l)<BR*1.12&&l.z>0.)e=eye(l.xy/BR-gz,s)*BR;
  vec3 m=(p-H)*HF;float mo=9.;if(m.z>.05){vec2 g=m.xy-vec2(gz.x*.06,-.03+gz.y*.05);float bent=1.-1.7*p_worry;g.y+=.012-g.x*g.x*bent*(9.+5.*p_joy);mo=bfSegment(g,vec2(-.034-.014*p_joy,0),vec2(.034+.014*p_joy,0))-.0075;}
  if(m.z>.05&&p_mouth>.02)mo=bfEllipse(m.xy-vec2(0.,-.03),vec2(.036+.022*p_mouth,.008+.055*p_mouth));
  alb*=alb;
  float back=pow(max(0.,1.-nv),2.);
  c=alb*(lit+vec3(.10,.09,.08))+alb*back*.28*ao;
  float sp=pow(max(0.,dot(n,normalize(Ls-rd))),42.);c+=vec3(.2)*sp*sh+vec3(.11,.12,.14)*fr*ao;
  float ink=max(1.-smoothstep(-uPx,uPx,e),1.-smoothstep(-uPx,uPx,mo));
  vec3 ic=cInk*cInk;if(e<0.){vec2 g=l.xy/BR-gz-vec2(-.14*t_side,.2);ic+=.9*(1.-smoothstep(.09,.09+uPx*1.5/BR,length(g)))*step(.4,p_open)*(1.-p_joy)*(1.-p_rest)*(1.-.6*p_dim);}
  c=mix(c,ic,ink);
 }
 // where shell and body touch
 c*=mix(.35,1.,smoothstep(0.,.04,max(ds,db)));
 return sqrt(max(c,0.));}
float enter(vec3 ro,vec3 rd,vec3 c,float r){vec3 o=ro-c;float b=dot(o,rd),h=b*b-dot(o,o)+r*r;return h<0.?99.:-b-sqrt(h);}
vec4 character(vec2 uv){
 vec2 uv0=uv;uv.x*=t_side;float gx=uGaze.x*t_side,turn=p_turn*t_side;
 float small=smoothstep(.03,.11,uPx);
 LW=log2(t_coil);gape=max(p_hide,p_ride);SP=t_spire;R0=.655*t_size/(1.+.12*SP);KT=(t_coil-1.)/(t_coil+1.)*1.1*sqrt(1.+.6*SP*SP);
 SB=R0*max(1.+KT*(t_relief==2.?1.5:1.12),SP+.12)+.012;
 A0v=vec2(sin(A0),-cos(A0));C0=vec3(cos(A0)*R0,sin(A0)*R0,0.);
 float tall=smoothstep(.9,1.5,SP)*(1.-p_hide);SR=ry(-p_syaw-.62*tall)*rx(-.16-p_slean-.3*tall)*rz(-p_roll);
 float bs=fract((-1.5708-p_roll-A0)/TAU),ride=R0*max(exp2(-LW*bs)*(1.+KT),cos(TAU*(1.-bs))+KT);
 SC=vec3(-.2+p_sx,-.7+R0*.76,0.);SC.y=mix(SC.y,-.64+ride-.17*tall,p_ride);
 // lying down, it rests on its lowest point
 if(p_hide>0.){float low=0.;for(int i=0;i<12;i++){float T=float(i)*.1,R=R0*exp2(-LW*T),a=A0+TAU*T;low=min(low,(SR*vec3(cos(a)*R,sin(a)*R,SP*(R0-R))).y-KT*R);}SC.y=mix(SC.y,FLOOR-low-.02,p_hide);}SC.y+=p_sy;
 BR=.122*t_bulb*(1.+.22*small)*(1.-.22*p_hide);
 float hy=.62+turn*.5+gx*.12;
 HF=ry(hy)*rx(p_nod*.7);
 H=vec3(.67*t_long+p_hx,-.25+p_hy-.1*p_squash,.06);
 MA=SC+C0+vec3(A0v*KT*R0*.12,0.);FC=mix(vec3(.08,FLOOR+.12,0),SC,p_hide);vec3 hole=SC+SR*(C0+vec3(A0v*(.1+.05*p_peek),0.));H=mix(H,hole-vec3(0.,.02,.12),p_hide);
 BA=H+HF*vec3(-.1,.1,.02);BB=H+HF*vec3(.1,.1,.02);
 float la=.42*t_stalk*max(.2,p_la),lb=.42*t_stalk*max(.2,p_lb),sa=p_spread*.5-p_sway-.14+p_da,sb=p_spread*.5+p_sway+.14+p_db;
 TA=BA+HF*(vec3(-sin(sa),cos(sa)*cos(p_lean),sin(p_lean))*la);TB=BB+HF*(vec3(sin(sb),cos(sb)*cos(p_lean),sin(p_lean))*lb);
 vec3 pk=vec3(BR*1.02,.02,.0);
 float yw=-.42+turn*.6;TB.x=bfMin(TB.x,(.96-p_x*t_side-sin(yw)*TB.z)/cos(yw),.12);TB.y=bfMin(TB.y,1.,.12);TA.y=bfMin(TA.y,1.,.12);
 TA=mix(TA,hole+HF*vec3(-pk.x,pk.y,0.),p_hide);TB=mix(TB,hole+HF*vec3(pk.x,pk.y+.03,0.),p_hide);
 gz=vec2(gx*.3,uGaze.y*.28);
 HB=mix(H,(TA+TB)*.5,.5);HR=max(length(TA-HB),max(length(TB-HB),length(H-HB)+.1))+BR+.01;
 PC=H+vec3(0.,.3,.0)+vec3(p_px,p_py,0.);
 vec3 ro=vec3(0,0,6.4),rd=normalize(vec3(uv,-6.4));mat3 C=rx(.15);ro=ro*C;rd=rd*C;vec3 wo=ro,wd=rd;
 mat3 G=rz(p_tilt*t_side)*ry(-.42+turn*.6);vec3 piv=vec3(p_x*t_side,FLOOR+p_y,0);
 ro=(ro-piv)*G+vec3(0,FLOOR,0);rd=rd*G;Ls=normalize(vec3(-.5*t_side,.85,.6))*G;GG=G;
 float pad=uPx*2.;
 float d,pd=9.,t=min(enter(ro,rd,SC,SB+pad),enter(ro,rd,HB,HR+.1+pad));if(p_pearl>.01)t=min(t,enter(ro,rd,PC,.16+pad));
 {vec3 m=1./rd,a=(vec3(-1.15,FLOOR-.07,-.42)-ro)*m,b=(vec3(1.05,max(H.y,-.3),.42)-ro)*m,lo=min(a,b),hi=max(a,b);float n=max(lo.x,max(lo.y,lo.z));if(n<min(hi.x,min(hi.y,hi.z)))t=min(t,n);}
 float pt=t,gd=9.,gt=0.;bool hit=false;float px=uPx*1.3,eps=max(.0012,uPx*.6);
 for(int i=0;i<80&&t<7.35;i++){d=map(ro+rd*t);
  if(d<eps){hit=true;break;}
  if(d>pd&&pd<px&&gd>8.){gd=pd;gt=pt;}
  pd=d;pt=t;t+=max(d*.95,eps);}
 if(!hit&&t<7.35){hit=true;t=pt;}
 vec4 c=vec4(0);// what the ray hits, and then the edge it almost touched on the way
 for(int k=0;k<2;k++){bool near=k==1;if(near?gd>=px:!hit)continue;c=mix(c,vec4(shade(ro+rd*(near?gt:t),rd),1.),near?1.-smoothstep(0.,px,gd):1.);}
 if(c.a<1.&&wd.y<0.){vec3 g=wo+wd*((FLOOR-wo.y)/wd.y);vec2 q=(g.xz-piv.xz)*bfRot(-.42);
  q-=vec2(mix(.05,SC.x-.05,p_hide),.16*p_hide);q/=vec2(.98*mix(t_long,.85,p_hide),.42);float s=(1.-smoothstep(.25,1.15,length(q)))*.4*smoothstep(1.29,1.1,max(abs(uv.x),abs(uv.y)));c+=vec4(vec3(.02,.02,.03)*s,s)*(1.-c.a);}
 return c;}
`;

const { sin, cos, exp, abs, max, min, PI } = Math;

// ---- the still ------------------------------------------------------------------------------------------
// The same skeleton as `character()` in the shader, projected flat, so the drawing takes the pose of the live one.
type V = [number, number, number];
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const between = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const yaw = ([x, y, z]: V, a: number): V => [x * cos(a) + z * sin(a), y, z * cos(a) - x * sin(a)];
const pitch = ([x, y, z]: V, a: number): V => [x, y * cos(a) - z * sin(a), y * sin(a) + z * cos(a)];
const roll = ([x, y, z]: V, a: number): V => [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a), z];
const FLOOR = -0.86, TAU = PI * 2, OPEN = -0.26;
const step = (a: number, b: number, v: number) => { const k = max(0, min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
const n1 = (v: number) => (Math.round(v * 10) / 10).toString();

function draw({ colors: { a: A, b: B, c: C, ink }, traits: t, look, activity, feeling, tiny, uid }: StillInput): string {
  const def = caracol, side = t.side!, at = def.poster?.[activity] ?? 1, ctx = { time: at, look, traits: t, energy: 1, voice: activity === 'speaking' ? 0.7 : 0 };
  const p: Record<string, number> = { ...CHANNELS, ...def.params };
  for (const [k, v] of Object.entries(def.activities[activity](at, ctx))) p[k] = v!;
  if (feeling !== 'neutral') for (const [k, v] of Object.entries(def.feelings[feeling](1, ctx))) p[k]! += v!;
  const v = (k: string) => p[k]!, hide = v('hide'), ride = v('ride'), dim = min(1, v('dim')), turn = v('turn') * side;
  // sizes
  const w = t.coil!, lw = Math.log2(w), sp = t.spire!, r0 = (0.655 * t.size!) / (1 + 0.12 * sp), kt = ((w - 1) / (w + 1)) * 1.1 * Math.sqrt(1 + 0.6 * sp * sp), tall = step(0.9, 1.5, sp) * (1 - hide);
  const spin = (q: V) => yaw(pitch(roll(q, v('roll')), -0.16 - v('slean') - 0.3 * tall), -v('syaw') - 0.62 * tall);
  const bs = (((-PI / 2 - v('roll') - OPEN) / TAU) % 1 + 1) % 1, high = r0 * max(2 ** (-lw * bs) * (1 + kt), cos(TAU * (1 - bs)) + kt);
  let sy = lerp(-0.7 + r0 * 0.76, -0.64 + high - 0.17 * tall, ride);
  if (hide > 0) { const low = Array.from({ length: 12 }, (_, i) => { const T = i / 10, R = r0 * 2 ** (-lw * T), g = OPEN + TAU * T; return spin([cos(g) * R, sin(g) * R, sp * (r0 - R)])[1] - kt * R; }); sy = lerp(sy, FLOOR - min(...low) - 0.02, hide); }
  sy += v('sy');
  const S: V = [-0.2 + v('sx'), sy, 0], C0: V = [cos(OPEN) * r0, sin(OPEN) * r0, 0], out: V = [sin(OPEN), -cos(OPEN), 0];
  const hole = add(S, spin(add(C0, out, 0.1 + 0.05 * v('peek')))), br = (tiny ? 0.165 : 0.122) * t.bulb! * (1 - 0.22 * hide), face = 0.62 + turn * 0.5;
  const H = between([0.67 * t.long! + v('hx'), -0.25 + v('hy') - 0.1 * v('squash'), 0.06], add(hole, [0, -0.02, -0.12]), hide);
  const head = (q: V) => yaw(pitch(q, v('nod') * 0.7), face);
  const stalk = (s: number, len: number, angle: number): [V, V] => {
    const base = add(H, head([s * 0.1, 0.1, 0.02])), l = 0.42 * t.stalk! * max(0.2, len), tip = add(base, head([s * sin(angle) * l, cos(angle) * cos(v('lean')) * l, sin(v('lean')) * l]));
    tip[0] = min(tip[0], (0.95 - v('x') * side - sin(turn * 0.6 - 0.42) * tip[2]) / cos(turn * 0.6 - 0.42)); tip[1] = min(tip[1], 0.98);
    return [base, between(tip, add(hole, head([s * br * 1.02, s > 0 ? 0.05 : 0.02, 0])), hide)];
  };
  const [ba, ta] = stalk(-1, v('la'), v('spread') / 2 - v('sway') - 0.14 + v('da')), [bb, tb] = stalk(1, v('lb'), v('spread') / 2 + v('sway') + 0.14 + v('db'));
  // from the stage to the paper
  const P = (q: V): [number, number, number] => { const c = pitch(yaw([q[0], q[1] - FLOOR, q[2]], -0.42 + turn * 0.6).map((x, i) => x + (i === 1 ? FLOOR : 0)) as V, 0.15), k = 6.4 / (6.4 - c[2]); return [50 + c[0] * k * 50, 50 - c[1] * k * 50, k * 50]; };
  const line = (a: V, b: V, r1: number, r2: number, fill: string) => {
    const [x1, y1, k1] = P(a), [x2, y2, k2] = P(b), d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d, R = r1 * k1, Q = r2 * k2;
    return `<path d="M${n1(x1 + nx * R)} ${n1(y1 + ny * R)}L${n1(x2 + nx * Q)} ${n1(y2 + ny * Q)}A${n1(Q)} ${n1(Q)} 0 0 0 ${n1(x2 - nx * Q)} ${n1(y2 - ny * Q)}L${n1(x1 - nx * R)} ${n1(y1 - ny * R)}A${n1(R)} ${n1(R)} 0 0 0 ${n1(x1 + nx * R)} ${n1(y1 + ny * R)}Z" fill="${fill}"/>`;
  };
  const ball = (q: V, rx: number, ry: number, fill: string) => { const [x, y, k] = P(q); return `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(rx * k)}" ry="${n1(ry * k)}" fill="${fill}"/>`; };
  const gray = (c: string, k: number) => mix(c, '#aaa6aa', k * dim);
  const skin = gray(A, 0.45), light = mix(skin, '#fffaf2', 0.6), body = `url(#${uid}s)`, L = t.long! + 0.1 * v('reach');
  let o = `<defs><linearGradient id="${uid}s" gradientUnits="userSpaceOnUse" x1="50" y1="${n1(P(H)[1] - 8)}" x2="50" y2="94"><stop offset="0" stop-color="${mix(skin, '#ffffff', 0.12)}"/><stop offset="1" stop-color="${mix(skin, '#10121c', 0.22)}"/></linearGradient><radialGradient id="${uid}e" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${mix(light, '#ffffff', 0.55)}"/><stop offset=".6" stop-color="${light}"/><stop offset="1" stop-color="${mix(light, skin, 0.75)}"/></radialGradient><radialGradient id="${uid}h"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${uid}g"><stop offset=".3" stop-color="#0a0c14" stop-opacity=".34"/><stop offset="1" stop-color="#0a0c14" stop-opacity="0"/></radialGradient></defs>`;
  if (!tiny) { const [x, y] = P([hide ? S[0] : 0.08, FLOOR, 0]); o += `<ellipse cx="${n1(x + 3)}" cy="${n1(y + 2)}" rx="${hide ? 44 : 53}" ry="6.5" fill="url(#${uid}g)"/>`; }
  if (hide < 0.5) {
    o += line([-0.3, FLOOR + 0.1, 0], [-0.86 * L - 0.04, FLOOR + 0.035, 0], 0.1, 0.035, body);
    const [x, y] = P([0.06, FLOOR + 0.045, 0]), tilt = (Math.atan2(P([0.6, FLOOR, 0])[1] - P([-0.5, FLOOR, 0])[1], P([0.6, FLOOR, 0])[0] - P([-0.5, FLOOR, 0])[0]) * 180) / PI;
    o += `<g transform="rotate(${n1(tilt)} ${n1(x)} ${n1(y)})"><ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(33 * L)}" ry="5.4" fill="${mix(skin, '#ffffff', 0.07)}"/><ellipse cx="${n1(x)}" cy="${n1(y - 3)}" rx="${n1(29 * L)}" ry="7.5" fill="${body}"/></g>`;
    o += line([0.44 * L, FLOOR + 0.2, 0], H, 0.21, 0.17, body);
    if (ride < 0.5) o += line([0.24, FLOOR + 0.2, 0], add(S, spin(C0)), 0.24, kt * r0, body);
    if (ride > 0.5) o += line([0, FLOOR + 0.13, 0], [0.45 * L, FLOOR + 0.2, 0], 0.1, 0.2, body);
  }
  // the shell: one long tube from the opening to the centre, cut in slices, each in its own colour
  const per = tiny ? 14 : t.relief === 1 ? 26 : 16, total = Math.floor(per * (tiny ? 2.3 : 3.6)), dark = mix(gray(B, 0.8), ink, 0.62);
  // two samples for each slice, and one more at each end so that every sample has both neighbours
  const mid = Array.from({ length: total * 2 + 3 }, (_, i) => {
    const T = (i - 1) / per / 2, R = r0 * 2 ** (-lw * T), g = OPEN + TAU * T, rib = t.relief === 1 ? 1 + 0.07 * cos((T - v('flow') * 0.5) * TAU * 13) : 1;
    const place = (k: number) => P(add(S, spin([(R + k) * cos(g), (R + k) * sin(g), sp * (r0 - R)]))), [x, y, k] = place(0), [ex, ey] = place(0.01);
    return { x, y, r: kt * R * k * rib, T, ex: ex - x, ey: ey - y };
  });
  const tube = mid.slice(1, -1).map((q, i) => {
    const a = mid[i]!, b = mid[i + 2]!, d = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / d, ny = (b.x - a.x) / d, s = nx * q.ex + ny * q.ey < 0 ? -1 : 1;
    return { ...q, nx: nx * s, ny: ny * s };
  });
  const near = (T: number) => tube[max(0, min(tube.length - 1, Math.round(T * per * 2)))]!;
  const edge = (q: (typeof tube)[0], u: number) => `${n1(q.x + q.nx * q.r * u)} ${n1(q.y + q.ny * q.r * u)}`;
  const bend = (a: (typeof tube)[0], m: (typeof tube)[0], b: (typeof tube)[0], u: number) => {
    const at = (q: typeof m) => [q.x + q.nx * q.r * u, q.y + q.ny * q.r * u] as const, [ax, ay] = at(a), [mx, my] = at(m), [bx, by] = at(b);
    return `${n1(2 * mx - (ax + bx) / 2)} ${n1(2 * my - (ay + by) / 2)}`;
  };
  /** A strip along the tube, between two heights of its section: -1 is the side of the centre, 1 the outer side. */
  const strip = (from: number, to: number, u1: number, u2: number, fill: string, more = '') => {
    const q = tube.filter((x) => x.T >= from - 1e-6 && x.T <= to + 1e-6);
    // odd samples become the handles of the curves
    const along = (l: typeof q, u: number) => l.map((x, i) => (i % 2 ? `Q${bend(l[i - 1]!, x, l[i + 1] ?? x, u)} ` : edge(x, u))).join('');
    if (q.length % 2 === 0) q.pop();
    return q.length > 2 ? `<path d="M${along(q, u2)}L${along([...q].reverse(), u1)}Z" fill="${fill}" ${more}/>` : '';
  };
  const hue = (T: number) => {
    const wave = (turns: number, shift: number) => 0.5 + 0.5 * cos(TAU * (turns + shift));
    const ph = (T - v('flow')) * 1.1 + 0.2 * sin(1.2 + T * 2) + 0.27 + 0.12 * sin(OPEN + TAU * T) + (look.phase + at) * 0.035;
    let c = mix(B, C, step(0.1, 0.9, 0.5 + 0.5 * sin(ph * TAU * 0.62 + 1)));
    const s = cos(TAU * ph); c = mix(c, s > 0 ? '#ff8fcf' : '#7ff0bd', abs(s) * 0.34);
    const lit = max(wave(T - v('beam'), 0) ** 5 * v('run') * 0.6, v('flash') * exp(-(((T - v('sweep')) * 1.6) ** 2)) * 0.7);
    if (lit > 0.03) c = mix(c, toHex([wave(T * 1.1, 0.18), wave(T * 1.1, 0.54), wave(T * 1.1, 0.82)]), min(1, lit));
    return gray(c, 0.7);
  };
  if (t.relief === 2) for (let j = 0; j < 9; j++) {
    const T = (j + 0.5 + ((v('flow') * 4.5) % 1)) / 9, q = near(T);
    if (T < 1) { const px = -q.ny * q.r * 0.42, py = q.nx * q.r * 0.42; o += `<path d="M${n1(q.x + q.nx * q.r * 0.8 + px)} ${n1(q.y + q.ny * q.r * 0.8 + py)}Q${n1(q.x + q.nx * q.r * 2.1)} ${n1(q.y + q.ny * q.r * 2.1)} ${n1(q.x + q.nx * q.r * 0.8 - px)} ${n1(q.y + q.ny * q.r * 0.8 - py)}Z" fill="${mix(hue(T), dark, 0.15)}"/>`; }
  }
  for (let turn0 = 0; turn0 * per < total; turn0++) {
    const from = turn0, to = min(turn0 + 1, total / per);
    if (turn0) o += strip(from + (turn0 === 1 ? 0.5 / per : 0), to, tiny ? 0 : 0.8, tiny ? 1.4 : 1.15, dark);
    for (let i = from * per; i < to * per && i < total; i++) { const a = tube[i * 2]!, m = tube[i * 2 + 1]!, b = tube[i * 2 + 2]!, c = hue(m.T); o += `<path d="M${edge(a, 1)}Q${bend(a, m, b, 1)} ${edge(b, 1)}L${edge(b, -1)}Q${bend(a, m, b, -1)} ${edge(a, -1)}Z" fill="${c}"${i > from * per ? ` stroke="${c}" stroke-width=".4"` : ''}/>`; }
    if (tiny) continue;
    if (t.pattern === 1) o += strip(from, to, 0.22, 0.44, dark, 'opacity=".6"') + strip(from, to, 0.6, 0.7, dark, 'opacity=".5"');
    if (t.pattern! > 1) for (let j = from * 13; j < to * 13; j++) {
      const q = near(j / 13), z = near(j / 13 + 0.045);
      if (t.pattern === 2) for (const [u, k] of [[0.45, 0.17], [-0.3, 0.13]] as const) { const m = u < 0 ? z : q; o += `<circle cx="${n1(m.x + m.nx * m.r * u)}" cy="${n1(m.y + m.ny * m.r * u)}" r="${n1(m.r * k)}" fill="${dark}" opacity=".5"/>`; }
      else if (j % 2 === 0) o += `<path d="M${edge(q, 0.96)}L${edge(z, 0.96)}L${edge(z, -0.5)}Z" fill="${dark}" opacity=".5"/>`;
    }
    // roundness: shade by the groove and under the edge, light on the back of the tube
    o += strip(from, to, -1, -0.3, dark, 'opacity=".16"') + strip(from, to, -1, -0.58, dark, 'opacity=".28"') + strip(from, to, -1, -0.8, dark, 'opacity=".55"') + strip(from, to, 0.78, 1, dark, 'opacity=".18"') + strip(from, to, -0.1, 0.62, '#fff', `opacity="${dim > 0.5 ? 0.12 : 0.26}"`);
  }
  { const [x, y] = P(add(S, spin([0, 0, sp * r0]))), q = tube[tube.length - 1]!, R = (q.r / kt) * (1 - kt) * 1.7; o += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(max(0.8, R))}" fill="${mix(hue(q.T), dark, 0.45)}"/>`; }
  // the lip, and the window reflected
  if (hide < 0.5 && ride < 0.5) o += `<path d="M${edge(tube[0]!, 1.04)}L${edge(tube[0]!, -0.98)}" stroke="${mix(hue(0), '#ffffff', 0.35)}" stroke-width="${tiny ? 5 : 2.6}" stroke-linecap="round"/>`;
  if (!tiny) for (let turn0 = 0; turn0 < 2; turn0++) {
    // the part of the tube that looks up, wherever the shell has turned to
    const top = (((0.36 - v('roll') / TAU) % 1) + 1) % 1 + turn0;
    if (hide < 0.5) o += strip(top - 0.1, top + 0.08, 0.3, 0.58, '#fff', `opacity="${0.9 - turn0 * 0.1}" stroke="#fff" stroke-width=".6" stroke-linejoin="round"`);
  }
  // the opening
  if (hide > 0.5 || ride > 0.5) { const q = add(S, spin(add(C0, out, 0.02))), [x, y, k] = P(q), n = spin(out), flat = max(0.45, abs(n[2])), R = kt * r0 * k * 0.95, deg = (Math.atan2(-n[1], n[0]) * 180) / PI; o += `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(R * flat)}" ry="${n1(R)}" fill="${mix(ink, '#000000', 0.2)}" stroke="${hue(0)}" stroke-width="${tiny ? 4 : 2.6}" transform="rotate(${n1(deg)} ${n1(x)} ${n1(y)})"/>`; }
  // neck, head and stalks
  if (hide < 0.5) {
    o += line([0.58 * L, FLOOR + 0.17, 0.02], add(H, [0.03, 0, 0]), 0.13, 0.14, body);
    o += ball(H, 0.205, 0.185, body);
    for (const s of [-1, 1]) o += line(add(H, head([s * 0.1, -0.08, 0.14])), add(H, head([s * 0.135, -0.115, 0.22])), 0.04, 0.034, body);
    o += line(ba, ta, 0.066, 0.045, body) + line(bb, tb, 0.066, 0.045, body) + (tiny ? '' : ball(add(H, [-0.04, 0.05, 0.1]), 0.16, 0.13, `url(#${uid}h)`));
    const [mx, my, k] = P(add(H, head([0, -0.03, 0.18])));
    if (!tiny) o += v('mouth') > 0.2 ? `<ellipse cx="${n1(mx)}" cy="${n1(my)}" rx="${n1(0.05 * k)}" ry="${n1((0.008 + 0.055 * v('mouth')) * k)}" fill="${ink}"/>` : `<path d="M${n1(mx - 2.2)} ${n1(my - 0.4)}q2.2 ${v('worry') > 0.5 ? -2 : 2.4} 4.4 0" fill="none" stroke="${ink}" stroke-width=".9" stroke-linecap="round"/>`;
  }
  if (v('pearl') > 0.5) { const q = add(H, [v('px'), 0.3 + v('py'), 0]), [x, y] = P(q); o += `<circle cx="${n1(x)}" cy="${n1(y)}" r="8" fill="${mix(mix('#f7f2f2', C, 0.35), '#f4b8dc', 0.25)}"/><circle cx="${n1(x + 0.8)}" cy="${n1(y + 1.2)}" r="6" fill="#e6f4ee"/><circle cx="${n1(x - 1)}" cy="${n1(y - 1.2)}" r="5" fill="#fbeaf4"/><circle cx="${n1(x - 2.6 * side)}" cy="${n1(y - 3)}" r="1.7" fill="#fff"/>`; }
  for (const [s, tip] of [[-1, ta], [1, tb]] as const) {
    const [x, y, k] = P(tip), R = br * k, dir = yaw([0, 0, 1], face - 0.42 + turn * 0.6), gx = x + dir[0] * R * 0.55 + v('lookX') * side * R * 0.3, gy = y - v('lookY') * R * 0.28 + (tiny ? 0 : R * 0.08), W = tiny ? 2.6 : 1.7;
    o += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(R)}" fill="${tiny ? light : `url(#${uid}e)`}"/>`;
    if (v('joy') > 0.5 || v('rest') > 0.5) { const u = v('joy') > 0.5 ? 1 : -1; o += `<path d="M${n1(gx - R * 0.48)} ${n1(gy + u * R * 0.2)}Q${n1(gx)} ${n1(gy - u * R * 0.55)} ${n1(gx + R * 0.48)} ${n1(gy + u * R * 0.2)}" fill="none" stroke="${ink}" stroke-width="${W}" stroke-linecap="round"/>`; continue; }
    const big = 1 + 0.22 * min(1, v('wide')), rx = (t.eye === 0 ? 0.4 : t.eye === 1 ? 0.48 : 0.3) * R * big * 0.92 * (tiny ? 1.2 : 1), ry = max(0.8, (t.eye === 0 ? 0.56 : t.eye === 1 ? 0.48 : 0.62) * R * big * min(1, v('open'))), r = min(rx, ry);
    o += `<g transform="rotate(${n1(-s * min(1, v('worry')) * 28)} ${n1(gx)} ${n1(gy)})"><rect x="${n1(gx - rx)}" y="${n1(gy - ry)}" width="${n1(rx * 2)}" height="${n1(ry * 2)}" rx="${n1(r)}" fill="${ink}"/></g>`;
    if (!tiny) o += `<circle cx="${n1(gx - 0.13 * R * side)}" cy="${n1(gy - 0.2 * R)}" r="${n1(R * 0.1)}" fill="#fff"/>`;
  }
  return side < 0 ? `<g transform="translate(100 0) scale(-1 1)">${o}</g>` : o;
}

export const caracol: CharacterDefinition = defineCharacter({
  id: 'caracol',
  name: 'Caracol',
  material: 'mother-of-pearl',
  shader,
  palettes: [
    { name: 'abalone', a: '#dca94a', b: '#2b8c96', c: '#a58ade', ink: '#241a16', accent: '#1c7580', glow: '#93dcdc', surface: { light: '#ecf7f7', dark: '#08171a' } },
    { name: 'nacre', a: '#94796a', b: '#ece1d8', c: '#e3bfcf', ink: '#1d1620', accent: '#7f6152', glow: '#f3cdd6', surface: { light: '#fbf3f3', dark: '#1a1210' } },
    { name: 'plum', a: '#8a6a98', b: '#f0dcd6', c: '#bfe2d4', ink: '#1c1022', accent: '#735184', glow: '#dcc2e8', surface: { light: '#f8f2fa', dark: '#170f1b' } },
    { name: 'paua', a: '#dfcfab', b: '#1f4f8a', c: '#38b59a', ink: '#1d1a14', accent: '#1c5a92', glow: '#83cfe0', surface: { light: '#edf5fa', dark: '#08131f' } },
    { name: 'moss', a: '#71824f', b: '#f3c3b4', c: '#f5e2b8', ink: '#171c10', accent: '#566636', glow: '#f3cdb0', surface: { light: '#f8f6ec', dark: '#13170c' } },
    { name: 'oil', a: '#a9b2c6', b: '#3a3560', c: '#93488c', ink: '#14131f', accent: '#6d4684', glow: '#c79ad6', surface: { light: '#f4f1f8', dark: '#110e1a' } },
    { name: 'coral', a: '#c8746c', b: '#bfe2d2', c: '#e6d8f3', ink: '#2b1414', accent: '#a94f49', glow: '#c9ecdf', surface: { light: '#fbf1ef', dark: '#1c0f0f' } },
    { name: 'mustard', a: '#c9973a', b: '#a3b6e2', c: '#f2c4da', ink: '#241a0c', accent: '#8f661a', glow: '#c3cdf0', surface: { light: '#fbf6ea', dark: '#191309' } },
    { name: 'dusk', a: '#5b6aa8', b: '#f3c39c', c: '#f09db4', ink: '#12142a', accent: '#4a5896', glow: '#f8c4b0', surface: { light: '#f3f4fb', dark: '#0f1120' } },
    { name: 'jade', a: '#efe2c8', b: '#3a8a68', c: '#cfd66e', ink: '#1a1e14', accent: '#2c7354', glow: '#a6dcae', surface: { light: '#f1f8f1', dark: '#0b1710' } },
    { name: 'storm', a: '#d2bcb8', b: '#2f4450', c: '#75628f', ink: '#1b1518', accent: '#4d5f78', glow: '#a9b9cf', surface: { light: '#f3f4f6', dark: '#0f1317' } },
  ],
  traits: {
    side: { choices: [1, -1], labels: { 1: 'right', [-1]: 'left' } },
    coil: { range: [1.75, 2.35] },
    spire: { choices: [0.1, 0.3, 0.5, 0.8, 1.5], labels: { 0.1: 'flat', 0.3: 'low', 0.5: 'round', 0.8: 'domed', 1.5: 'tower' } },
    size: { range: [0.92, 1.08] },
    relief: { choices: [0, 0, 1, 2], labels: { 0: 'smooth', 1: 'ribs', 2: 'spikes' } },
    pattern: { choices: [0, 0, 1, 2, 3], labels: { 0: 'pure nacre', 1: 'bands', 2: 'spots', 3: 'flames' } },
    long: { range: [0.9, 1.08] },
    stalk: { range: [0.75, 1.25] },
    bulb: { range: [0.95, 1.15] },
    eye: { choices: [0, 1, 2], labels: { 0: 'oval', 1: 'round', 2: 'tall' } },
  },
  presets: {
    original: { palette: 'abalone', traits: { side: 1, coil: 2, spire: 0.35, size: 1, relief: 0, pattern: 0, long: 1, stalk: 1, bulb: 1.05, eye: 0 } },
    marina: { palette: 'jade', traits: { side: -1, coil: 2.2, spire: 0.5, size: 1, relief: 0, pattern: 0, long: 1.02, stalk: 1.15, bulb: 1, eye: 2 } },
    bristle: { palette: 'paua', traits: { side: 1, coil: 2.15, spire: 0.75, size: 0.98, relief: 2, pattern: 0, long: 1, stalk: 0.8, bulb: 1.12, eye: 1 } },
    ammonite: { palette: 'plum', traits: { side: -1, coil: 1.78, spire: 0.1, size: 1.04, relief: 1, pattern: 0, long: 0.95, stalk: 1.2, bulb: 1.05, eye: 0 } },
    candy: { palette: 'moss', traits: { side: 1, coil: 1.9, spire: 0.6, size: 1, relief: 0, pattern: 1, long: 1.05, stalk: 0.95, bulb: 1.1, eye: 1 } },
    midnight: { palette: 'oil', traits: { side: -1, coil: 2.1, spire: 1.5, size: 1, relief: 0, pattern: 0, long: 1, stalk: 1, bulb: 1, eye: 1 } },
    freckle: { palette: 'coral', traits: { side: 1, coil: 2, spire: 0.2, size: 1.02, relief: 0, pattern: 2, long: 0.98, stalk: 1.1, bulb: 1.08, eye: 0 } },
  },
  params: { hx: 0, hy: 0, la: 1, lb: 1, da: 0, db: 0, spread: 0.7, sway: 0, lean: 0.1, bend: 0, reach: 0, ripple: 0, hide: 0, peek: 0, roll: 0, ride: 0, sx: 0, sy: 0, slean: 0, syaw: 0, flow: 0, beam: 0, run: 0, flash: 0, sweep: 0, pearl: 0, px: 0, py: 0 },
  angles: ['roll'],
  transition: { seconds: 0.8 },
  poster: { idle: 1, thinking: 1.2, working: 1.4, waiting: 0.88, done: 3.4, speaking: 0.7, failed: 2 },
  activities: {
    // Breathes slowly. Now and then one stalk draws in and comes out again, then the other.
    idle: (_t, { time, energy: e }) => {
      const a = max(0, sin(time * 0.55)) ** 10, b = max(0, sin(time * 0.55 + 2.4)) ** 10;
      return { hy: 0.05 + sin(time * 1.3) * 0.022 * e, slean: sin(time * 1.3 - 0.9) * 0.02 * e, la: 1.12 - a * 0.42 + sin(time * 0.9) * 0.05, lb: 1.08 - b * 0.42 + sin(time * 0.8 + 2) * 0.05, da: sin(time * 0.6) * 0.1, db: sin(time * 0.47 + 1) * 0.12, ripple: 0.25, flow: sin(time * 0.25) * 0.08 };
    },
    // Both stalks open wide and reach toward you.
    listening: (t, { time }) => ({ spread: 1.0, la: 1.12 + sin(time * 2.2) * 0.05, lb: 1.1 + sin(time * 2.2 + 1.2) * 0.05, lean: 0.85, wide: 0.55, hx: -0.05, hy: 0.05 + sin(time * 1.3) * 0.015, turn: 0.18, slean: -0.04 * min(1, t), ripple: 0.2 }),
    // A light travels along the spiral, turn after turn, to its centre. The eyes go up.
    thinking: (t, { time, traits }) => ({ run: 1, beam: t * 0.55, flow: t * 0.05, lookY: 0.95, lookX: -0.35 * (traits.side ?? 1), nod: -0.35, hy: 0.06 + sin(time * 0.9) * 0.02, spread: 0.3, la: 1.2 + sin(time * 0.9) * 0.12, lb: 0.72 - sin(time * 0.9) * 0.12, bend: 0.12, sway: -0.12 + sin(time * 0.7) * 0.06 }),
    // The head pushes out the words and the stalks keep the rhythm, one after the other.
    speaking: (_t, { time, voice, energy: e }) => ({ mouth: 0.15 + voice, hy: 0.05 + voice * 0.05 * e, hx: voice * 0.035 * e, nod: -0.1 + voice * 0.16, la: 1 + sin(time * 4.2) * 0.17 * e, lb: 1 + sin(time * 4.2 + 2.2) * 0.17 * e, spread: 0.95 + voice * 0.2, slean: -voice * 0.03, sway: sin(time * 2.1) * 0.08, ripple: 0.3 }),
    // The shell becomes a wheel turning on his back. Head down, the stalks polish it by turns.
    working: (t, { traits }) => {
      const a = sin(t * 5.4), side = traits.side ?? 1;
      return { ride: 1, roll: -t * 2.7, hy: -0.2 + a * 0.015, hx: 0.03, nod: 0.25, spread: 0.55, la: 0.95 + a * 0.28, lb: 0.95 - a * 0.28, sway: -0.3, open: 0.7, lookX: -0.5 * side, lookY: -0.1, ripple: 1, reach: 0.4 };
    },
    // Rears up as tall as he can, looks at you and knocks on his own shell: toc, toc.
    waiting: (t, { time }) => {
      const k = (t % 1.7) / 1.7, hit = (at: number) => exp(-(((k - at) * 1.7) ** 2) / 0.0045), n = hit(0.32) + hit(0.52), since = k > 0.32 ? (k - 0.32) * 1.7 : 9;
      return { hy: 0.36 + sin(time * 1.4) * 0.015, hx: -0.02, nod: -0.1, la: 1.05 + n * 0.12, da: 0.42 + n * 0.72 - 0.25 * step(0.12, 0.26, k) * (1 - step(0.26, 0.32, k)), lb: 1.35, db: -0.05 + sin(time * 2) * 0.04, lean: 0.25, wide: 0.55, turn: 0.1, roll: n * 0.05, slean: -n * 0.05, flash: exp(-since * 2.2), sweep: since * 1.6 };
    },
    // Comes all the way out, the shell lights up once from end to end, and there it is: a pearl.
    done: (t, { time }) => {
      const out = min(1, t / 0.5), p = max(0, min(1, (t - 0.9) / 0.45)), pop = p * p * (3 - 2 * p), calm = exp(-max(0, t - 1.4) * 0.8);
      return { joy: 1, hy: 0.16 * out + sin(time * 1.5) * 0.015, nod: -0.12, spread: 1.15 + 0.25 * calm * pop, la: 1.12, lb: 1.12, da: sin(time * 1.5) * 0.05, db: sin(time * 1.5 + 0.6) * 0.05, reach: 1, flash: t < 2.4 ? min(1, t * 4) : 0, sweep: t * 2.6 - 0.8, pearl: pop, py: -0.12 * (1 - pop) + sin(p * PI) * 0.08, px: sin(time * 1.5) * 0.012, glow: 0.8, slean: -0.05 * out };
    },
    // Nobody home. Two eyes look out of the opening.
    failed: (_t, { time }) => ({ hide: 1, roll: 0.62, slean: 0.9, dim: 1, worry: 1, lookY: -0.35, lookX: sin(time * 0.8) * 0.4, peek: 0.5 + 0.5 * sin(time * 0.7), open: 0.8 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, sway: sin(time * 3) * 0.14, spread: 0.25, glow: 0.5, hy: 0.03 }),
    curious: (_t, { time }) => ({ wide: 0.45, la: -0.35, lb: 0.35, sway: 0.12, hx: 0.04, tilt: 0.03, lookX: 0.2 + sin(time) * 0.15 }),
    worried: (_t, { time }) => ({ worry: 1, la: -0.42, lb: -0.42, hy: -0.07, spread: -0.25, lookX: sin(time * 1.9) * 0.3, lookY: -0.2, dim: 0.2, x: sin(time * 19) * 0.004 }),
    surprised: (t) => ({ wide: 1, mouth: 0.8, la: 0.38 + 0.2 * exp(-t * 4), lb: 0.38 + 0.2 * exp(-t * 4), spread: 0.45, hy: 0.1, hx: -0.04, nod: -0.15 }),
    sleepy: (_t, { time }) => ({ rest: 1, la: -0.5 + sin(time * 0.9) * 0.05, lb: -0.42 + sin(time * 0.9 + 0.8) * 0.05, spread: 0.7, hy: -0.13 + sin(time * 0.9) * 0.02, nod: 0.15, dim: 0.1 }),
  },
  gestures: {
    nod: { seconds: 1.1, pose: (k) => ({ nod: sin(k * PI * 4) * 0.5 * (1 - k), hy: -abs(sin(k * PI * 2)) * 0.1 * (1 - k), la: -abs(sin(k * PI * 2)) * 0.15 * (1 - k), lb: -abs(sin(k * PI * 2)) * 0.1 * (1 - k) }) },
    // One stalk stretches and waves.
    wave: { seconds: 1.8, pose: (k) => { const e = sin(k * PI) ** 0.6; return { lb: 0.45 * e, db: e * (-0.42 + sin(k * PI * 7) * 0.5), la: -0.3 * e, hy: 0.06 * e, joy: min(1, e * 1.4) }; } },
    // The stalks go up by turns while the shell runs with light.
    celebrate: { seconds: 2, pose: (k) => { const e = sin(k * PI), a = sin(k * PI * 8); return { la: e * a * 0.45, lb: -e * a * 0.45, spread: e * 0.5, hy: e * 0.16, run: e, beam: k * 4, glow: e, joy: min(1, e * 2), slean: e * a * 0.06, reach: e }; } },
  },
  still(input) { return draw(input); },
});
export default caracol;
