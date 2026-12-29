import { defineCharacter, mix, toRgb, type Pose, type PoseContext } from '../public';

// Tilde: printed ink. A letter ñ that walks, cut by hand and printed with two or three spot inks.
// It moves on twos, like paper animation. The ~ above it is its eyebrow, its hat and its voice.

const shader = `
const vec3 PAPER=vec3(.988,.957,.898);
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void over(inout vec4 c,vec3 k,float a){c=vec4(k*a,a)+c*(1.-a);}
float leg(vec2 p,vec2 hip,vec2 foot,float s){
 vec2 v=foot-hip;float L=max(length(v),.05);v/=L;vec2 q=p-.5*(hip+foot);q=vec2(dot(q,vec2(-v.y,v.x)),dot(q,v));
 float d=bfBox2(q,vec2(t_leg*(1.+.14*q.y/L),L*.5),.035);
 if(t_serif>.5)d=bfMin(d,bfBox2(p-foot-vec2(s*.03,.048),vec2(t_leg+.07,.048),.018),.05);
 else d=bfMin(d,bfBox2(p-foot-vec2(.035,.05),vec2(t_leg+.02,.05),.04),.05);
 return d;}
float body(vec2 p){
 float T=t_high,B=T-.6,w=t_wide,hx=w-t_leg;
 bool R=p.x>0.;float r=p.y>T-.3?(R?t_round:.05):.1;
 vec2 a=abs(p-vec2(0,.5*(T+B)))-vec2(w,.3)+r;float d=min(max(a.x,a.y),0.)+length(max(a,0.))-r;
 // the stem of the n: a flag to the left and a cut where the arch is born
 vec2 f=p-vec2(-w+.04,T-.03);f.y-=f.x*.2;d=bfMin(d,bfBox2(f,vec2(t_serif>.5?.15:.1,.05),.015),.04);
 d=max(d,-(bfSegment(p,vec2(-w+2.*t_leg+.07,T+.1),vec2(-w+2.*t_leg,T-.075))-.036));
 d=bfMin(d,leg(p,vec2(-hx,B+.16),vec2(-hx-p_spread+p_slideL,-.85+p_liftL),-1.),.12);
 d=bfMin(d,leg(p,vec2(hx,B+.16),vec2(hx+p_spread+p_slideR,-.85+p_liftR),1.),.12);
 if(p_drip>.01){float g=p_drip;
  d=bfMin(d,bfSegment(p,vec2(w-.09,B+.2),vec2(w+.03,B-.16*g))-.045*g,.06);
  d=bfMin(d,bfSegment(p,vec2(-.03,B+.1),vec2(-.03,B-.13*g))-.034*g,.07);
  d=bfMin(d,bfEllipse(p-vec2(.06,-.865),vec2(.74,.05)*g),.05);}
 return d;}
// the ~ is a line of ink that can become other signs
vec2 sign_(float u){
 float s=(u+1.)*.5,m=max(0.,1.-p_quest-p_check-p_smile);
 vec2 r=m*vec2(u*.4,-.115*p_amp*sin(PI*u*p_freq+p_wave)*(1.-.25*u*u));
 if(p_quest>.001){vec2 q;if(s<.7){float a=mix(2.95,-1.05,s/.7);q=vec2(0,.2)+.185*vec2(cos(a),sin(a));}else{float k=(s-.7)/.3;q=mix(mix(vec2(.092,.04),vec2(0,-.02),k),mix(vec2(0,-.02),vec2(0,-.15),k),k);}r+=p_quest*q;}
 if(p_check>.001)r+=p_check*(s<.36?mix(vec2(-.29,.03),vec2(-.09,-.18),s/.36):mix(vec2(-.09,-.18),vec2(.35,.27),(s-.36)/.64));
 if(p_smile>.001)r+=p_smile*vec2(sin(u*1.2)*.36,.16-cos(u*1.2)*.3);
 return r;}
float ribbon(vec2 p){
 float far=length(p)-.62;if(far>.2)return far;
 float d=9.;vec2 a=sign_(-1.);float ra=0.;
 for(int i=0;i<=16;i++){float u=float(i)/8.-1.;vec2 b=sign_(min(u+.001,1.)),v=sign_(min(u+.06,1.))-sign_(max(u-.06,-1.));
  v/=max(length(v),1e-4);float nib=abs(dot(v,vec2(.64,.77)));
  float r=t_ink==2.?mix(.106,.034,nib*nib):t_ink==1.?.052:.088*(1.-.3*u*u*u*u);
  if(i>0){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);d=min(d,length(pa-ba*h)-mix(ra,r,h));}
  a=b;ra=r;}
 return p_quest>.05?min(d,length(p-vec2(0,-.36))-.09*p_quest):d;}
// how much ink reaches the paper for a tone s, in the chosen screen
float screen(vec2 p,float s){
 float cell=.062*(1.+p_coarse*.9),aa;float fade=smoothstep(2.2,4.5,cell/uPx);p+=vec2(p_roll,0)*.124;float c;
 if(t_print<.5){vec2 g=vec2(p.x+p.y,p.y-p.x)*.7071/cell;aa=uPx/cell;c=1.-smoothstep(-aa,aa,length(fract(g)-.5)-.72*sqrt(s)*step(.012,s));}
 else if(t_print<1.5){float v=(p.y*.93+p.x*.36-.35*p.x*p.x+.012*sin(p.x*9.))/(cell*.82);aa=uPx/cell*1.3;c=1.-smoothstep(-aa,aa,abs(fract(v)-.5)-.56*s);}
 else if(t_print<2.5){vec2 g=vec2(p.x+p.y,p.y-p.x)*.7071/(cell*.86)+.12*sin(p.yx*8.);aa=uPx/cell*1.3;vec2 k=abs(fract(g)-.5);
  c=max(1.-smoothstep(-aa,aa,k.y-.36*min(s*1.7,1.)),1.-smoothstep(-aa,aa,k.x-.42*max(0.,s*1.6-.6)));}
 else{fade=smoothstep(.8,2.,.022/uPx);float n=bfNoise(p*52.)*.62+bfNoise(p*97.+7.)*.38;c=smoothstep(-.1,.1,s*1.05-n-.06)*step(.01,s);}
 return mix(s*.8,c,fade);}
vec4 character(vec2 uv){
 float px=uPx,frame=mod(floor(uTime*4.),64.);vec4 c=vec4(0);
 vec2 j=vec2(bfNoise(uv*3.3+frame*7.31),bfNoise(uv*3.3+frame*5.17+31.))-.5;
 float rough=(bfNoise(uv*27.+frame*3.7)-.5)*.0095*smoothstep(.03,.012,px);
 vec2 P=uv+j*.026-vec2(p_x,p_y);P.y+=.85;P*=bfRot(p_tilt);
 float S=1.-.3*p_squash,X=1.+.24*p_squash,H=t_high+.85;
 vec2 b=vec2(P.x/X,P.y/S);b.x-=t_slant*b.y+p_bend*b.y*abs(b.y)*.4;b.y-=.85;
 vec2 top=vec2(X*(t_slant*H+p_bend*H*H*.4),H*S);
 float hat=t_wear==2.?.26*(1.-.85*min(1.,p_quest+.8*p_check)):0.;
 // the sign never leaves the sheet: when there is no room above, it comes down
 float rise=p_ty+.25+hat,reach=p_ts*(mix(mix(.1+.115*abs(p_amp),.48,clamp(p_quest,0.,1.)),.38,clamp(p_check,0.,1.))+.38*abs(sin(p_ta))*(1.-clamp(p_quest+p_check,0.,1.)));
 rise-=max(0.,p_y-.85+top.y+rise+reach-1.2);
 vec2 q=bfRot(p_ta)*(P-top-vec2(p_tx,rise))/p_ts;
 float dT=ribbon(q)*p_ts+rough,dA=body(b)*min(S,1.)+rough;
 // inks, with the pale ones of a print that went wrong
 vec3 A=mix(cA,mix(vec3(lum(cA)),PAPER,.42),p_dim*.62),Bk=mix(cB,mix(vec3(lum(cB)),PAPER,.3),p_dim*.5),C=mix(cC,mix(vec3(lum(cC)),PAPER,.3),p_dim*.5);
 float dark=smoothstep(.32,.27,lum(cA));vec3 deep=lum(cInk)<lum(cA)?cInk:cA;
 float edge=max(.034,1.3*px);
 // on the floor and in the air
 if(p_scrib>.01){float x=uv.x-p_x;float k=abs(uv.y+.985-.032*sin(x*38.+frame*2.)*(1.-.3*sin(x*9.)))/1.45;float d=max(k-.017,abs(x+.72-.72*p_scrib)-.72*p_scrib);over(c,PAPER,bfAA(d-edge*.7));over(c,C,bfAA(d));}
 if(p_burst>.01){vec2 v=(uv-vec2(0,-.02))*vec2(1.18,1.);float n=16.,a=atan(v.x,v.y)/6.28318*n,id=mod(floor(a+.5),2.);a=(a-floor(a+.5))/n*6.28318;float r=length(v);vec2 l=r*vec2(sin(a),cos(a));
  float r0=.98+.1*p_ring+.03*id;float d=bfSegment(l,vec2(0,r0),vec2(0,r0+(.05+.07*id)*p_burst))-.026*p_burst;over(c,PAPER,bfAA(d-edge*.6));over(c,id>.5?C:A,bfAA(d));}
 // the pencil goes behind everything
 if(t_wear==3.){vec2 v=bfRot(.8+p_ta*.2)*(P-top-vec2(.36,.1+p_ty*.25));float d=bfBox2(v,vec2(.36,.05),.008);float tip=max(abs(v.y)-(.05-(v.x-.36)*.42),abs(v.x-.42)-.06);float D=min(d,tip);
  over(c,PAPER,bfAA(D-edge));vec3 k=v.x>.355?(v.x>.435?deep:PAPER):v.x<-.27?C:Bk;if(abs(v.y)<.012&&v.x<.355&&v.x>-.27)k*=mix(vec3(1),PAPER*.72,.8);over(c,k,bfAA(D));}
 over(c,PAPER,bfAA(min(dA,dT)-edge));
 float near=t_wear==2.?.46:.16;if(min(dA,dT)>near)return c;
 // two plates that never land exactly on each other
 vec2 off=vec2(.024,-.02)*(1.+p_mis*2.6);float n=bfNoise(b*46.+frame*11.),n2=bfNoise(b*vec2(9.,21.)+frame*2.);
 if(dA<near){
 float dB=body(b-off)*min(S,1.)+rough,sh=smoothstep(-.17,.09,body(b+vec2(.15,-.13))),li=smoothstep(-.09,.07,body(b-vec2(.1,-.09)));
 vec2 face=b-vec2(.015+uGaze.x*.06+p_turn*.12,t_high-.27+uGaze.y*.045-p_nod*.16);
 float calm=smoothstep(.0,.16,bfBox2(face-vec2(0,-.03),vec2(t_gap+.09,.14),.1));
 float dry=smoothstep(.7,.86,n*.6+n2*.4+.32*smoothstep(-.05,.0,dA)+p_dim*.1)*smoothstep(.03,.012,px)*mix(.15,1.,calm);
 float kB=mix(screen(b,(.06+.94*sh)*.62*mix(.12,1.,calm)),1.,dark)*bfAA(dB);
 float hole=screen(b+.03,li*mix(.16,.38,dark)*calm)*smoothstep(-.012,-.034,dA)*(1.-.7*(1.-dark)*step(.5,lum(cInk)));
 float kA=bfAA(dA)*(1.-hole)*(1.-.85*dry);
 vec3 col=PAPER*mix(vec3(1),Bk,kB)*mix(vec3(1),A,kA);
 over(c,mix(PAPER*mix(vec3(1),Bk,kB),mix(col,A*mix(vec3(1),Bk,.25),dark),kA),max(bfAA(dA),bfAA(dB)));
 // face
 float big=1.+.3*smoothstep(.02,.06,px),line=9.,white=9.,pup=9.,spark=9.;
 for(int s=-1;s<=1;s+=2){float G=float(s);vec2 g=(face-vec2(G*t_gap*mix(1.,1.12,big-1.),0))/(t_look*big);float joy=max(p_joy,s==1?p_wink:0.),rest=p_rest*(1.-joy);
  float wd=1.+.28*p_wide,op=p_open;vec2 r=t_eye<.5?vec2(.088,.112):t_eye<1.5?vec2(.05):t_eye<2.5?vec2(.053,.088):t_eye<3.5?vec2(.03,.088):vec2(.042);r*=wd;
  float e=bfEllipse(g,vec2(r.x,max(.017,r.y*op)));
  float arc=mix(bfArc(g+vec2(0,.055),.082,1.),bfArc(g-vec2(0,.055),.082,-1.),rest)-.023,sw=max(joy,rest);
  if(sw>.5)line=min(line,arc);
  else if(t_eye<.5){if(op>.22){white=min(white,e);pup=min(pup,max(length((g-uGaze*vec2(.036,.05)-vec2(0,p_wide*.01))/vec2(1.,1.15))-.05*mix(1.,.86,p_wide),e+.006));spark=min(spark,length(g-uGaze*vec2(.036,.05)-vec2(-.016,.022))-.015);}else line=min(line,bfSegment(g,vec2(-.07,0),vec2(.07,0))-.018);}
  else{line=min(line,e);if(t_eye>1.5&&t_eye<2.5&&op>.6)spark=min(spark,length(g-vec2(-.014,.034)*wd)-.019);}
  if(t_eye>3.5)line=min(line,abs(length(g)-.122)-.0135);
  if(p_worry>.05)line=min(line,bfSegment(g,vec2(-G*.085,.185),vec2(G*.085,.125))-.02*p_worry);}
 if(t_eye>3.5)line=min(line,bfSegment(face,vec2(-(t_gap-.122*t_look*big),.02),vec2(t_gap-.122*t_look*big,.02))-.013);
 vec2 m=face-vec2(0,-.155-.01*big);
 if(p_mouth>.08)line=min(line,bfEllipse(m+vec2(0,.02),vec2(.05+.02*p_mouth,.014+.07*p_mouth)));
 else line=min(line,length(vec2(max(abs(m.x)-.05,0.),m.y-p_grin*(m.x*m.x*13.-.018)))-.0165);
 float in_=bfAA(dA);
 if(t_cheek>.5){float k=9.;for(int s=-1;s<=1;s+=2)k=min(k,bfEllipse(face-vec2(float(s)*(t_gap+.115),-.13),vec2(.062,.044)));over(c,C,bfAA(k)*in_*.92);}
 over(c,PAPER,bfAA(white)*in_);over(c,lum(cInk)>.5?deep:cInk,bfAA(pup)*in_);
 over(c,mix(cInk,A,p_dim*.15),bfAA(line)*in_);
 over(c,t_eye<.5?PAPER:lum(cInk)>.5?deep:PAPER,bfAA(spark)*in_*smoothstep(.025,.012,px));
 // things to wear
 if(t_wear==1.){vec2 v=b-vec2(0,t_high-.6);v=bfRot(.08+p_tilt*.6)*v;float x=abs(v.x);float d=max(x-.17,abs(v.y)-(.022+.5*x))*.88-.012;float kn=bfBox2(v,vec2(.044,.052),.02);
  over(c,PAPER,bfAA(min(d,kn)-edge*.8));over(c,C,bfAA(d));over(c,PAPER,bfAA(kn-.014));over(c,deep,bfAA(kn));}
 if(t_wear==2.){vec2 v=bfRot(.1-p_tilt*.5)*(b-vec2(.03,t_high-.045));float x=abs(v.x);float tri=max(dot(vec2(x,v.y-.35),normalize(vec2(.31,.38))),-v.y),br=max(abs(v.y-.045)-.07-.12*x,x-.44+.25*v.y);float d=min(tri,br);
  over(c,PAPER,bfAA(d-edge));over(c,deep,bfAA(d));over(c,PAPER,bfAA(d+.018));over(c,deep,bfAA(max(max(tri+.03,-br),abs(v.x)-.009)));over(c,deep,bfAA(max(abs(br)-.009,tri+.018)));
  float fade=smoothstep(.02,.01,px);float ln=max(abs(fract(v.y*22.)-.5)/22.-.0085,max(br+.035,abs(x-.18)-.13));over(c,deep,bfAA(ln)*fade*.85);float im=max(tri+.055,-(br-.025));over(c,C,bfAA(max(im,v.x+.02))*.95);}
 }
 // the sign itself, always on top, printed with the third ink
 if(dT>edge+2.*px)return c;
 over(c,PAPER,bfAA(dT-edge));
 float ds=smoothstep(-.05,.03,ribbon(q+vec2(.03,-.045)));float gap=smoothstep(.7,.86,n*.65+n2*.35+.28*smoothstep(-.035,.0,dT))*smoothstep(.03,.012,px);
 vec3 T=mix(C,C*mix(vec3(1),lum(A)<.5?mix(A,vec3(1),.25):cInk,.75),screen(q,ds*.34)*smoothstep(.0,.02,.03-px));
 over(c,mix(T,PAPER,gap*.8),bfAA(dT));
 return c;}
`;

const { sin, cos, exp, abs, max, min, floor, PI, sqrt } = Math;
const clip = (v: number, a = 0, b = 1) => min(b, max(a, v));
/** A sine that stays on its key poses and hurries between them. */
const snap = (v: number, hard = 2.2) => clip(sin(v) * hard, -1, 1);
/** 0 to 1 between two moments, fast out. */
const go = (t: number, from: number, to: number) => { const k = clip((t - from) / (to - from)); return 1 - (1 - k) ** 3; };
/** Something that happens now and then: one short pulse every `every` seconds. */
const now = (t: number, every: number, len: number, at = 0) => { const k = (((t + at) % every) + every) % every; return k < len ? sin((k / len) * PI) : 0; };

type Pt = readonly [number, number];
const lum = (h: string) => { const [r, g, b] = toRgb(h); return r * 0.3 + g * 0.59 + b * 0.11; };
const PAPER = '#fcf4e5', LIGHT = '#fcf4e5';

const activities = {
  // Shifts its weight from one leg to the other. The ~ ripples now and then.
  idle: (t: number, { time, energy }: PoseContext): Pose => {
    const side = snap(time * 0.9, 1.8), r = now(time, 4.6, 1.2);
    return { tilt: side * 0.035 * energy, x: side * 0.018, bend: side * 0.05, squash: snap(time * 1.8, 1.4) * 0.05 * energy, ta: -side * 0.07, amp: 1 + r * 0.45, wave: r > 0 ? sin(((time % 4.6) / 1.2) * PI * 2) * 0.55 : 0, ty: snap(time * 1.8 + 1, 1.4) * 0.018 + r * 0.05 };
  },
  // The body bends in and the ~ stands up on one side, like an ear.
  listening: (t: number, { time }: PoseContext): Pose => {
    const twitch = now(time, 1.5, 0.35);
    return { tilt: 0.1, bend: 0.3, slideR: 0.07, squash: 0.06, tx: 0.26, ty: 0.12 + twitch * 0.03, ta: 0.95 + twitch * 0.22, amp: 1.25, wide: 0.45, lookX: 0.35, grin: 0.4, liftL: twitch * 0.05 };
  },
  // A slow wave runs along the ~ as it drifts. The eyes go up to it.
  thinking: (t: number, { time }: PoseContext): Pose => {
    const d = sin(t * 1.15 + 0.7);
    return { tx: d * 0.3, ty: 0.12 + cos(t * 2.3) * 0.035, ta: d * -0.16, wave: -t * 2.6, amp: 1.05, freq: 1.35, roll: floor(t * 5) / 10, lookX: d * 0.8, lookY: 1, tilt: d * 0.05, bend: -0.12 + d * 0.06, grin: -0.25, squash: 0.03, liftR: now(time, 3.2, 0.7) * 0.06 };
  },
  // The ~ says it, the small mouth follows.
  speaking: (t: number, { time, voice, energy }: PoseContext): Pose => ({
    mouth: clip(voice * 1.25), amp: 0.6 + voice * 0.95, freq: 1.3, wave: -time * 7, ty: 0.04 + voice * 0.1, tx: 0.03, squash: 0.04 - voice * 0.16 * energy, tilt: snap(time * 2.1) * 0.055 * energy, bend: snap(time * 2.1) * 0.1, grin: 0.9, liftR: max(0, snap(time * 2.1)) * 0.05,
  }),
  // Marches on the spot, the ~ cracks like a whip and a line of ink grows below.
  working: (t: number): Pose => {
    const a = t * 11, s = snap(a, 1.7), k = (t * 0.85) % 1;
    return { liftL: max(0, s) * 0.23, liftR: max(0, -s) * 0.23, slideL: max(0, s) * 0.07, slideR: -max(0, -s) * 0.03, y: 0.03 + abs(cos(a)) * 0.045, tilt: 0.09 + s * 0.05, bend: 0.16, squash: cos(a * 2) * 0.12, wave: -t * 17, amp: 1.5, freq: 1.75, tx: 0.05 - s * 0.03, ty: 0.05, ta: -0.12 + s * 0.12, open: 0.68, lookX: 0.35, lookY: -0.85, grin: 0.35, scrib: 0.12 + 0.88 * k, nod: 0.12 };
  },
  // The ~ stands up as a question, hops and looks at you while a foot taps.
  waiting: (t: number): Pose => {
    const h = abs(sin(t * 3.6)) ** 0.6, tap = max(0, snap(t * 9, 3));
    return { quest: 1, ty: 0.17 + h * 0.1, ts: 0.92 + (1 - h) * 0.05, ta: snap(t * 1.8) * 0.13, wide: 0.75, squash: 0.17 - h * 0.13, tilt: snap(t * 1.8) * -0.045, liftR: tap * 0.1, slideR: 0.06, grin: 0.15, lookY: 0.05 };
  },
  // A stamp: up, down hard, and the mark stays.
  done: (t: number, { time }: PoseContext): Pose => {
    const up = t < 0.42 ? sin(clip(t / 0.42) * PI * 0.62) / sin(PI * 0.62) : 0, a = t - 0.42;
    const hit = a >= 0 ? exp(-a * 5) * cos(a * 15) : 0, calm = clip((t - 1.8) / 0.8);
    return { y: up > 0 && t < 0.4 ? clip(up) * 0.26 : 0, squash: t < 0.4 ? -0.45 * clip(up) : hit * 1.05 + calm * (0.05 + snap(time * 1.5, 1.4) * 0.04), check: go(t, 0.15, 0.42), ts: 1 + 0.12 * go(t, 0.2, 0.5) + max(0, hit) * 0.25, ty: 0.09 + (a >= 0 ? -hit * 0.06 : 0.02), ta: -0.04 + snap(time * 1.5, 1.4) * 0.035 * calm, joy: 1, grin: 1.5, spread: max(0, hit) * 0.12 + 0.015, burst: a >= 0 ? clip(1.5 - a * 1.1) : 0, ring: go(a, 0, 0.8), tilt: snap(time * 0.75, 1.8) * 0.03 * calm };
  },
  // A print that went wrong: plates apart, pale, and the ~ fallen over one eye.
  failed: (t: number, { time }: PoseContext): Pose => ({
    squash: 0.62 + snap(time * 1.1, 1.3) * 0.025, bend: 0.3, tilt: 0.05, spread: 0.1, dim: 0.85, coarse: 1, mis: 1, drip: go(t, 0.1, 1.8), worry: 1, grin: -1.3, lookX: -0.1, lookY: -0.7, open: 0.72, nod: 0.22, tx: 0.33, ty: -0.3 + now(time, 3.7, 0.4) * 0.02, ta: -0.62, amp: 0.7, ts: 0.95,
  }),
};
const feelings = {
  happy: (t: number, { time }: PoseContext): Pose => ({ joy: 1, grin: 0.7, amp: 0.4, ty: 0.03 + abs(snap(time * 4)) * 0.05, y: abs(snap(time * 4)) * 0.035, tilt: snap(time * 4) * 0.05, ta: -snap(time * 4) * 0.12 }),
  curious: (t: number, { time }: PoseContext): Pose => ({ tilt: 0.09, bend: 0.12, wide: 0.6, ta: 0.42, ty: 0.05, tx: 0.08, lookX: 0.25 + snap(time * 1.1) * 0.2, lookY: 0.25, grin: -0.4 }),
  worried: (t: number, { time }: PoseContext): Pose => ({ worry: 1, squash: 0.16, bend: -0.08, x: snap(time * 20) * 0.01, ty: -0.03, amp: 0.35, wave: sin(time * 9) * 0.35, freq: 0.9, grin: -1.7, lookX: snap(time * 1.9) * 0.35, lookY: -0.15 }),
  surprised: (t: number): Pose => { const k = exp(-t * 4) * cos(t * 14); return { wide: 1, mouth: 0.62, squash: -0.3 - 0.35 * k, ty: 0.15 + 0.08 * k, amp: -0.9, ts: 0.08, liftL: 0, spread: 0.03 }; },
  sleepy: (t: number, { time }: PoseContext): Pose => ({ rest: 1, squash: 0.2 + sin(time * 1.1) * 0.06, tilt: 0.06, bend: 0.14, nod: 0.12, ty: -0.055 + sin(time * 1.1) * 0.02, ta: -0.2, amp: -0.45, grin: -0.4 }),
};

/** The same curve the shader draws, for the still. */
function signAt(u: number, p: Record<string, number>): Pt {
  const s = (u + 1) / 2, m = max(0, 1 - p.quest! - p.check! - p.smile!), lerp = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  let q: Pt; if (s < 0.7) { const a = 2.95 - (4 * s) / 0.7; q = [0.185 * cos(a), 0.2 + 0.185 * sin(a)]; } else { const k = (s - 0.7) / 0.3; q = lerp(lerp([0.092, 0.04], [0, -0.02], k), lerp([0, -0.02], [0, -0.15], k), k); }
  const c = s < 0.36 ? lerp([-0.29, 0.03], [-0.09, -0.18], s / 0.36) : lerp([-0.09, -0.18], [0.35, 0.27], (s - 0.36) / 0.64);
  return [m * u * 0.4 + p.quest! * q[0] + p.check! * c[0] + p.smile! * sin(u * 1.2) * 0.36, -m * 0.115 * p.amp! * sin(PI * u * p.freq! + p.wave!) * (1 - 0.25 * u * u) + p.quest! * q[1] + p.check! * c[1] + p.smile! * (0.16 - cos(u * 1.2) * 0.3)];
}
const params = { tx: 0, ty: 0, ta: 0, ts: 1, amp: 1, freq: 1, wave: 0, quest: 0, check: 0, smile: 0, grin: 0.8, liftL: 0, liftR: 0, slideL: 0, slideR: 0, spread: 0, bend: 0, scrib: 0, burst: 0, ring: 0, drip: 0, mis: 0, coarse: 0, roll: 0 };
const poster = { idle: 1, listening: 0.6, thinking: 0.9, speaking: 0.75, working: 1.0, waiting: 0.42, done: 0.82, failed: 3 } as const;

export const tilde = defineCharacter({
  id: 'tilde',
  name: 'Tilde',
  material: 'printed ink',
  shader,
  steps: 10,
  palettes: [
    { name: 'revista', a: '#2b211b', b: '#d95f38', c: '#d95f38', ink: LIGHT, accent: '#b5472a', glow: '#f0b79c', surface: { light: '#fdf6ec', dark: '#17130d' } },
    { name: 'huerta', a: '#1f4a38', b: '#e9b44a', c: '#e58a35', ink: LIGHT, accent: '#1f6b4d', glow: '#b9d8bd', surface: { light: '#f6f5e8', dark: '#0f1712' } },
    { name: 'blueprint', a: '#3f74e8', b: '#ff7048', c: '#ff6534', ink: LIGHT, accent: '#2a56c6', glow: '#a9c4ff', surface: { light: '#f3f5fb', dark: '#0d1222' } },
    { name: 'flamingo', a: '#ff7fae', b: '#18a49c', c: '#0f9a93', ink: '#153239', accent: '#c93f76', glow: '#ffc4d9', surface: { light: '#fff3f2', dark: '#1c1015' } },
    { name: 'sandia', a: '#37ab70', b: '#ee5a48', c: '#ee4a3b', ink: '#13291e', accent: '#1d7a4b', glow: '#a5dfbd', surface: { light: '#f3f8ee', dark: '#0d1711' } },
    { name: 'night train', a: '#20305f', b: '#ffce3a', c: '#ffc329', ink: LIGHT, accent: '#2c4487', glow: '#ffe596', surface: { light: '#f6f4ea', dark: '#0d111f' } },
    { name: 'cabernet', a: '#7a1e3b', b: '#86cbe9', c: '#69bce6', ink: LIGHT, accent: '#8f2747', glow: '#bfe3f3', surface: { light: '#faf1ee', dark: '#1a0c11' } },
    { name: 'mustard', a: '#ffc53a', b: '#f0743c', c: '#dd4730', ink: '#2b211b', accent: '#a8660a', glow: '#ffe39a', surface: { light: '#fff8e4', dark: '#1a1408' } },
    { name: 'coral', a: '#ff8262', b: '#4a5ac8', c: '#3748bd', ink: '#1b1d4a', accent: '#c94a2c', glow: '#ffc6b2', surface: { light: '#fff3ec', dark: '#1a100e' } },
    { name: 'postcard', a: '#8fcdea', b: '#3f63ad', c: '#e9482f', ink: '#1a2445', accent: '#2a6f98', glow: '#cbe9f6', surface: { light: '#f1f7f8', dark: '#0d151b' } },
    { name: 'orchid', a: '#a98ae6', b: '#2fb98c', c: '#1fae80', ink: '#22163f', accent: '#6a48b4', glow: '#d3c2f7', surface: { light: '#f7f3fa', dark: '#140f1e' } },
  ],
  traits: {
    wide: { range: [0.5, 0.63] },
    high: { range: [0.14, 0.34] },
    leg: { range: [0.125, 0.185] },
    slant: { range: [-0.05, 0.13] },
    round: { range: [0.3, 0.46] },
    serif: { choices: [1, 0], labels: { 0: 'sans', 1: 'serif' } },
    print: { choices: [0, 0, 1, 2, 3], labels: { 0: 'halftone', 1: 'engraving', 2: 'crosshatch', 3: 'grain' } },
    ink: { choices: [0, 2, 1, 2], labels: { 0: 'thick', 1: 'thin', 2: 'calligraphic' } },
    eye: { choices: [0, 0, 1, 2, 3, 4], labels: { 0: 'cut paper', 1: 'dots', 2: 'ovals', 3: 'dashes', 4: 'glasses' } },
    look: { range: [0.95, 1.15] },
    gap: { range: [0.145, 0.19] },
    cheek: { choices: [0, 1, 0], labels: { 0: 'no cheeks', 1: 'cheeks' } },
    wear: { choices: [0, 0, 1, 2, 3], labels: { 0: 'nothing', 1: 'bow tie', 2: 'newspaper hat', 3: 'pencil' } },
  },
  presets: {
    original: { palette: 'revista', traits: { wide: 0.56, high: 0.29, leg: 0.155, slant: 0.03, round: 0.4, serif: 1, print: 0, ink: 2, eye: 0, look: 1.05, gap: 0.165, cheek: 0, wear: 0 } },
    canillita: { palette: 'postcard', traits: { wide: 0.6, high: 0.16, leg: 0.17, slant: 0, round: 0.4, serif: 0, print: 1, ink: 0, eye: 2, look: 1.1, gap: 0.17, cheek: 1, wear: 2 } },
    maestro: { palette: 'cabernet', traits: { wide: 0.5, high: 0.34, leg: 0.13, slant: 0.05, round: 0.44, serif: 1, print: 2, ink: 2, eye: 4, look: 1.05, gap: 0.165, cheek: 0, wear: 1 } },
    corrector: { palette: 'mustard', traits: { wide: 0.55, high: 0.27, leg: 0.15, slant: 0.12, round: 0.34, serif: 0, print: 0, ink: 0, eye: 1, look: 1.1, gap: 0.16, cheek: 1, wear: 3 } },
    fanzine: { palette: 'flamingo', traits: { wide: 0.63, high: 0.18, leg: 0.185, slant: -0.04, round: 0.46, serif: 0, print: 0, ink: 0, eye: 0, look: 1.15, gap: 0.185, cheek: 1, wear: 0 } },
    haiku: { palette: 'huerta', traits: { wide: 0.51, high: 0.36, leg: 0.125, slant: 0.02, round: 0.46, serif: 0, print: 3, ink: 1, eye: 3, look: 1.05, gap: 0.15, cheek: 0, wear: 0 } },
  },
  params,
  angles: ['wave'],
  transition: { seconds: 0.32, ease: (k) => { const s = 1.4, v = k - 1; return v * v * ((s + 1) * v + s) + 1; } },
  poster,
  activities,
  feelings,
  gestures: {
    nod: { seconds: 0.9, pose: (k) => { const e = snap(k * PI * 4, 1.6) * (1 - k); return { nod: e * 0.5, squash: e * 0.28, ty: -e * 0.07, bend: e * 0.1 }; } },
    // It has no hands: the ~ goes to one side and waves.
    wave: { seconds: 1.7, pose: (k) => { const e = clip(sin(k * PI) * 2.4); return { tx: e * 0.34, ty: e * 0.08, ta: e * (0.75 + snap(k * PI * 9, 1.6) * 0.42), tilt: -e * 0.09, joy: e, grin: e * 0.6 }; } },
    celebrate: { seconds: 1.8, pose: (k) => { const e = clip(sin(k * PI) * 2.5), j = abs(sin(k * PI * 3)); return { y: j * 0.27 * e, squash: (0.35 - j * 0.75) * e, ta: snap(k * PI * 6) * 0.4 * e, amp: 0.6 * e, joy: e, grin: 0.8 * e, liftL: max(0, snap(k * PI * 3 + 0.6)) * j * 0.12 * e, liftR: max(0, -snap(k * PI * 3 + 0.6)) * j * 0.12 * e, burst: 0.9 * sin(k * PI), ring: 0.5 * e, spread: j * 0.05 * e }; } },
  },
  still({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }) {
    // The same poses as the live one, frozen on their key moment.
    const at = poster[activity], ctx: PoseContext = { time: activity === 'speaking' ? 0.2 : 0, look, traits: t, energy: 1, voice: 0.8 };
    const p: Record<string, number> = { x: 0, y: 0, tilt: 0, squash: 0, open: 1, joy: 0, rest: 0, worry: 0, wide: 0, mouth: 0, lookX: 0, lookY: 0, nod: 0, dim: 0, ...params };
    for (const [k, v] of Object.entries(activities[activity](at, ctx))) if (v !== undefined) p[k] = v;
    if (feeling !== 'neutral') for (const [k, v] of Object.entries(feelings[feeling](1, ctx))) p[k] = (p[k] ?? 0) + (v ?? 0);
    const n = (v: number) => String(Math.round(v * 10) / 10), zoom = tiny ? 62 : 50, T = tiny ? min(t.high!, 0.24) : t.high!, B = T - 0.6, w = t.wide!, l = tiny ? min(t.leg!, 0.15) : t.leg!, hx = w - l;
    const S = 1 - 0.3 * p.squash!, X = 1 + 0.24 * p.squash!, H = T + 0.85, cs = cos(p.tilt!), sn = sin(p.tilt!);
    const put = (x: number, y: number): string => `${n(50 + (x * cs + y * sn + p.x!) * zoom)} ${n((tiny ? 95 : 50 + 0.85 * 50) - (y * cs - x * sn + p.y!) * zoom)}`;
    const M = (x: number, y: number) => { const h = y + 0.85; return put((x + t.slant! * h + p.bend! * h * abs(h) * 0.4) * X, h * S); };
    const A = mix(a, '#c9bfae', p.dim! * 0.5), C = mix(c, '#d8ccb8', p.dim! * 0.35), Bk = mix(b, '#d8ccb8', p.dim! * 0.35), dark = lum(a) < 0.3, deep = lum(ink) < lum(a) ? ink : a;
    // the n
    const sf = t.serif! > 0.5 && !tiny ? 0.07 : 0, foot = (s: number, lift: number, slide: number) => { const f = s * (hx + p.spread!) + slide, y = -0.85 + lift; return sf ? [`${M(f - l - sf, y + 0.09)}`, `${M(f - l - sf, y)}`, `${M(f + l + sf, y)}`, `${M(f + l + sf, y + 0.09)}`] : [`${M(f - l, y)}`, `${M(f + l + 0.03, y)}`]; };
    const L = foot(-1, p.liftL!, p.slideL!), R = foot(1, p.liftR!, p.slideR!), up = (s: number, k: number, lift: number, slide: number) => M(s * (hx + p.spread!) + slide + k * l, -0.75 + lift);
    const g = w - 2 * l, nick = -w + 2 * l;
    const n_ = `M${M(-w, T - 0.13)}L${M(-w - 0.1, T - 0.13)}L${M(-w - 0.1, T - 0.04)}L${M(nick - 0.03, T + 0.02)}L${M(nick + 0.01, T - 0.07)}C${M(nick + 0.09, T + 0.01)} ${M(w - 0.02, T + 0.05)} ${M(w, T - t.round!)}L${M(w, B + 0.1)}L${up(1, 1, p.liftR!, p.slideR!)}L${R.slice().reverse().join('L')}L${up(1, -1, p.liftR!, p.slideR!)}L${M(g, B - 0.06)}C${M(g, B + 0.05)} ${M(-g, B + 0.05)} ${M(-g, B - 0.06)}L${up(-1, 1, p.liftL!, p.slideL!)}L${L.slice().reverse().join('L')}L${up(-1, -1, p.liftL!, p.slideL!)}L${M(-w, B)}Z`;
    // the ~, as an outline, so the pen shows
    const ca = cos(p.ta!), sa = sin(p.ta!), hat = t.wear === 2 && !tiny ? 0.26 * (1 - 0.85 * min(1, p.quest! + 0.8 * p.check!)) : 0, scale = p.ts! * (tiny ? 1.12 - 0.3 * p.quest! - 0.12 * p.check! : 1);
    const ax = X * (t.slant! * H + p.bend! * H * H * 0.4) + p.tx!, reach = p.ts! * (p.quest! > 0.5 ? 0.48 : p.check! > 0.5 ? 0.38 : 0.1 + 0.115 * abs(p.amp!) + 0.38 * abs(sin(p.ta!))), high = H * S + p.ty! + 0.25 + hat, ay = high - max(0, p.y! - 0.85 + high + reach - 1.12) + (tiny ? -0.05 - p.quest! * 0.07 : 0);
    const Q = (x: number, y: number) => put(ax + (x * ca - y * sa) * scale, ay + (x * sa + y * ca) * scale);
    const one: string[] = [], two: string[] = [], N = p.check! > 0.5 ? 25 : 28;
    for (let i = 0; i <= N; i++) {
      const u = (i / N) * 2 - 1, [x, y] = signAt(u, p), q0 = signAt(max(-1, u - 0.06), p), q1 = signAt(min(1, u + 0.06), p), len = sqrt((q1[0] - q0[0]) ** 2 + (q1[1] - q0[1]) ** 2) || 1, vx = (q1[0] - q0[0]) / len, vy = (q1[1] - q0[1]) / len, nib = abs(vx * 0.64 + vy * 0.77) ** 2;
      const r = tiny ? 0.095 : t.ink === 2 ? 0.106 - 0.072 * nib : t.ink === 1 ? 0.052 : 0.088 * (1 - 0.3 * u ** 4);
      one.push(Q(x - vy * r, y + vx * r)); two.unshift(Q(x + vy * r, y - vx * r));
    }
    let sign = `<path d="M${one.join('L')}L${two.join('L')}Z"/>`;
    if (p.quest! > 0.5) { const [x, y] = Q(0, -0.36).split(' '); sign += `<circle cx="${x}" cy="${y}" r="${n(0.09 * zoom)}"/>`; }
    const cut = tiny ? 5.5 : 3.4, glue = `fill="${PAPER}" stroke="${PAPER}" stroke-width="${cut}" stroke-linejoin="round"`;
    let out = '';
    if (!tiny) {
      const lines = t.print === 1 || t.print === 2, dot = (id: string, r: number) => `<pattern id="${uid}${id}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${lines ? 20 : 45})">${lines ? `<rect width="${t.print === 2 ? n(r) : 0}" height="3.2" fill="#fff"/><rect width="3.2" height="${n(r * 1.5)}" fill="#fff"/>` : `<circle cx="1.6" cy="1.6" r="${r}" fill="#fff"/>`}</pattern>`;
      const shift = dark ? 'translate(5.5 5)' : 'translate(-6 -5.5)', half = dark ? 'translate(2.6 2.4)' : 'translate(-3 -2.7)';
      out += `<defs>${dot('p', p.coarse! > 0.5 ? 1.35 : 1.05)}${dot('q', 0.7)}<clipPath id="${uid}c"><path d="${n_}"/></clipPath><mask id="${uid}m"><path d="${n_}" fill="url(#${uid}p)"/><path d="${n_}" transform="${half}" fill="#000"/><path d="${n_}" transform="${half}" fill="url(#${uid}q)"/><path d="${n_}" transform="${shift}" fill="#000"/></mask></defs>`;
    }
    if (p.burst! > 0.05 && !tiny) for (let i = 0; i < 16; i++) { const an = (i / 16) * PI * 2, r0 = 49, r1 = r0 + (i % 2 ? 6 : 3); out += `<path d="M${n(50 + sin(an) * r0 * 0.86)} ${n(51 - cos(an) * r0)}L${n(50 + sin(an) * r1 * 0.86)} ${n(51 - cos(an) * r1)}" stroke="${i % 2 ? C : A}" stroke-width="2.6" stroke-linecap="round"/>`; }
    if (p.scrib! > 0.05) { let d = `M14 ${tiny ? 98 : 98.5}`; for (let i = 1; i <= 12; i++) d += `l${n(4 * p.scrib! + 1.5)} ${i % 2 ? -3 : 3}`; out += `<path d="${d}" fill="none" stroke="${C}" stroke-width="${tiny ? 3 : 1.8}" stroke-linejoin="round" stroke-linecap="round"/>`; }
    if (p.drip! > 0.1) out += `<path d="M${put(-0.95, 0.0)}Q${put(-0.7, 0.07)} ${put(0, 0.05)}T${put(1.02, 0)}Z" fill="${A}" stroke="${A}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${M(w - 0.05, B + 0.2)}L${M(w + 0.03, B - 0.14)}M${M(0, B + 0.1)}L${M(0, B - 0.12)}" stroke="${A}" stroke-width="4" stroke-linecap="round"/>`;
    if (t.wear === 3 && !tiny) { const [x, y] = put(ax - p.tx! + 0.36, H * S + 0.1).split(' '); out += `<g transform="translate(${x} ${y}) rotate(-46)"><path d="M-18 -2.5H18L24 0L18 2.5H-18Z" ${glue}/><path d="M-18 -2.5H18V2.5H-18Z" fill="${Bk}"/><path d="M-18 -2.5h4.5v5H-18Z" fill="${C}"/><path d="M21.5 -1L24 0L21.5 1Z" fill="${deep}"/></g>`; }
    out += `<path d="${n_}" ${glue}/>`;
    if (!tiny) out += `<path d="${n_}" fill="${Bk}" transform="translate(${p.mis! ? '3.4 2.8' : '1.2 1'})"/>`;
    out += `<path d="${n_}" fill="${A}" stroke="${A}" stroke-width="1" stroke-linejoin="round"/>`;
    if (!tiny) out += `<g clip-path="url(#${uid}c)"><rect width="140" height="140" x="-20" y="-20" fill="${dark ? Bk : mix(a, mix(b, '#000000', 0.35), 0.62)}" mask="url(#${uid}m)"/></g>`;
    // face
    const k = t.look! * (tiny ? 1.5 : 1.06), fx = 0.015 + p.lookX! * 0.06, fy = T - 0.27 + clip(p.lookY!, -1, 1) * 0.045 - p.nod! * 0.16 - (tiny ? 0.02 : 0), gap = t.gap! + (tiny ? 0.035 : 0), F = (x: number, y: number) => M(fx + x, fy + y), stroke = `fill="none" stroke="${ink}" stroke-width="${tiny ? 5 : 2.3}" stroke-linecap="round"`, z = zoom * k;
    for (const s of [-1, 1]) {
      const [cx, cy] = F(s * gap, 0).split(' ') as [string, string], X0 = Number(cx), Y0 = Number(cy), wd = 1 + 0.28 * p.wide!, el = (x: number, y: number, rx: number, ry: number, f: string) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx * z)}" ry="${n(ry * z)}" fill="${f}"/>`;
      if (p.joy! > 0.5) out += `<path d="M${n(X0 - 0.075 * z)} ${n(Y0 + 1.4)}q${n(0.075 * z)} ${n(-0.11 * z)} ${n(0.15 * z)} 0" ${stroke}/>`;
      else if (p.rest! > 0.5) out += `<path d="M${n(X0 - 0.075 * z)} ${n(Y0 - 1)}q${n(0.075 * z)} ${n(0.1 * z)} ${n(0.15 * z)} 0" ${stroke}/>`;
      else if (tiny) out += el(X0, Y0, 0.062, 0.09 * p.open!, ink);
      else if (t.eye === 0) out += el(X0, Y0, 0.088 * wd, 0.112 * wd * p.open!, PAPER) + el(X0 + clip(p.lookX!, -1, 1) * 0.036 * z, Y0 - clip(p.lookY!, -1, 1) * 0.045 * p.open! * z, 0.049, 0.055, lum(ink) > 0.5 ? deep : ink);
      else {
        out += t.eye === 3 ? el(X0, Y0, 0.03 * wd, 0.088 * wd * p.open!, ink) : t.eye === 2 ? el(X0, Y0, 0.053 * wd, 0.088 * wd * p.open!, ink) + el(X0 - 0.014 * z, Y0 - 0.034 * z, 0.019, 0.019, lum(ink) > 0.5 ? deep : PAPER) : el(X0, Y0, 0.048 * wd, 0.048 * wd * p.open!, ink);
      }
      if (t.eye === 4 && !tiny) out += `<circle cx="${cx}" cy="${cy}" r="${n(0.122 * z)}" fill="none" stroke="${ink}" stroke-width="1.4"/>`;
      if (p.worry! > 0.3 && !tiny) out += `<path d="M${F(s * gap - s * 0.085, 0.19)}L${F(s * gap + s * 0.085, 0.13)}" ${stroke}/>`;
      if (t.cheek! > 0.5 && !tiny) { const [x, y] = F(s * (gap + 0.115), -0.13).split(' '); out += `<ellipse cx="${x}" cy="${y}" rx="3.1" ry="2.2" fill="${C}"/>`; }
    }
    if (t.eye === 4 && !tiny) out += `<path d="M${F(-0.045, 0.02)}L${F(0.045, 0.02)}" stroke="${ink}" stroke-width="1.4"/>`;
    if (!tiny) {
      if (p.mouth! > 0.08) { const [x, y] = F(0, -0.18).split(' '); out += `<ellipse cx="${x}" cy="${y}" rx="${n(2.5 + p.mouth!)}" ry="${n(0.7 + 3.4 * p.mouth!)}" fill="${ink}"/>`; }
      else out += `<path d="M${F(-0.05, -0.17 + p.grin! * 0.015)}Q${F(0, -0.17 - p.grin! * 0.05)} ${F(0.05, -0.17 + p.grin! * 0.015)}" ${stroke.replace('2.3', '1.8')}/>`;
      const [bx, by] = M(0, B).split(' '), [hx2, hy] = M(0.03, T - 0.045).split(' ');
      if (t.wear === 1) out += `<g transform="translate(${bx} ${by}) rotate(-4)"><path d="M0 0L-8.8 -5V5L0 0L8.8 -5V5Z" ${glue}/><path d="M0 -1L-8.8 -5V5L0 1L8.8 5V-5Z" fill="${C}"/><rect x="-2.3" y="-2.7" width="4.6" height="5.4" rx="1" fill="${deep}" stroke="${PAPER}" stroke-width=".8"/></g>`;
      if (t.wear === 2) out += `<g transform="translate(${hx2} ${hy}) rotate(-6)" stroke-linejoin="round"><path d="M-22 1L-20 -7L-14 -6.5L0 -18L14 -6.5L20 -7L22 1Q0 4 -22 1Z" ${glue}/><path d="M-14 -6L0 -17.5L14 -6Z" fill="${PAPER}" stroke="${deep}" stroke-width="1"/><path d="M-1 -6V-14L-9 -7Z" fill="${C}"/><path d="M-22 1L-20 -7Q0 -3 20 -7L22 1Q0 4 -22 1Z" fill="${PAPER}" stroke="${deep}" stroke-width="1"/><path d="M-16 -3H-4M-16 -.8H-6M4 -3H16M6 -.8H16" stroke="${deep}" stroke-width=".8"/></g>`;
    }
    return `${out}<g ${glue}>${sign}</g><g fill="${C}">${sign}</g>`;
  },
});
export default tilde;
