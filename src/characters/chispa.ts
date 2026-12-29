import { defineCharacter, mix, type Pose } from '../public';

// Chispa: points of light. Rows of LEDs wrapped around a body that is not there, and a ring she uses as her hand.
// She moves like a display: rows scan, switch and shift. Every move is a sharp step that settles on the grid.

/** Body profiles, shared by the shader and the still. Radii and heights in stage units, the rest as a part of the height. */
interface Body { hem: number; waist: number; head: number; at: number; top: number; linear: number; round: number; notch: number; notchAt: number; lo: number; hi: number; eye: number; ear: number; earY: number; ring: number }
const BODIES: readonly Body[] = [
  /* bell     */ { hem: 0.68, waist: 0.47, head: 0.73, at: 0.24, top: 0.56, linear: 0, round: 0, notch: 0, notchAt: 0.4, lo: -0.78, hi: 0.68, eye: 0.61, ear: 0.42, earY: 0.55, ring: 0.24 },
  /* capsule  */ { hem: 0.47, waist: 0.45, head: 0.47, at: 0.4, top: 0.72, linear: 0, round: 0.22, notch: 0, notchAt: 0.4, lo: -0.84, hi: 0.76, eye: 0.7, ear: 0.27, earY: 0.75, ring: 0.3 },
  /* mushroom */ { hem: 0.4, waist: 0.3, head: 0.86, at: 0.3, top: 0.48, linear: 0, round: 0, notch: 0, notchAt: 0.4, lo: -0.8, hi: 0.62, eye: 0.62, ear: 0.46, earY: 0.45, ring: 0.2 },
  /* diamond  */ { hem: 0.1, waist: 0.1, head: 0.8, at: 0, top: 0.54, linear: 1, round: 0, notch: 0, notchAt: 0.4, lo: -0.88, hi: 0.74, eye: 0.56, ear: 0.38, earY: 0.4, ring: 0.3 },
  /* stacked  */ { hem: 0.66, waist: 0.68, head: 0.56, at: 0.25, top: 0.72, linear: 0, round: 0.26, notch: 0.42, notchAt: 0.44, lo: -0.82, hi: 0.68, eye: 0.7, ear: 0.34, earY: 0.62, ring: 0.44 },
];
const f = (n: number) => n.toFixed(4);
const pickBody = BODIES.map((b, i) => `${i ? 'else ' : ''}if(t_body<${i}.5){B0=vec4(${[b.hem, b.waist, b.head, b.at].map(f)});B1=vec4(${[b.top, b.linear, b.round, b.notch].map(f)});B2=vec4(${[b.notchAt, b.lo, b.hi, b.eye].map(f)});B3=vec3(${[b.ear, b.earY, b.ring].map(f)});}`).join('\n ');

const shader = `
vec4 B0,B1,B2;vec3 B3;float lo,hi,K,rowH,cols,topY;
void body(){
 ${pickBody}
 B0.x*=t_flare;B0.xyz*=t_wide;lo=B2.y*t_tall;hi=B2.z*t_tall;}
float ramp(float a,float b,float u){float k=clamp((u-a)/max(b-a,1e-3),0.,1.);return mix(k*k*(3.-2.*k),k,B1.y);}
// radius of the body at a height
float rad(float h){float u=clamp((h-lo)/(hi-lo),0.,1.);
 float r=mix(mix(B0.x,B0.y,ramp(0.,B0.w,u)),B0.z,ramp(B0.w,B1.x,u));
 if(u>B1.x){float k=(u-B1.x)/(1.-B1.x);r*=mix(sqrt(max(0.,1.-k*k)),1.-k,B1.y);}
 if(u<B1.z){float k=(B1.z-u)/B1.z;r*=sqrt(max(0.,1.-k*k*.96));}
 float n=(u-B2.x)/.075;return r*(1.-B1.w*exp(-n*n));}
// a value that jumps, then holds
float jump(float id,float rate){float t=uTime*rate+bfHash(vec2(id,3.1))*7.,i=floor(t);return mix(bfHash(vec2(id,i)),bfHash(vec2(id,i+1.)),smoothstep(0.,.22,fract(t)))-.5;}
// what a row does on its own: x = sideways, y = width
vec2 row(float i){if(p_glitch+p_shuf+p_eq+abs(p_wave)<.001)return vec2(0,1);float g=bfHash(vec2(i,7.7));
 float x=p_glitch*(g>.45?(bfHash(vec2(i,1.3))-.5)*.62:0.)+p_glitch*.1*step(.93,bfHash(vec2(i,floor(uTime*9.))))+p_shuf*.2*jump(i,2.6);
 float w=1.+p_eq*.26*max(0.,jump(i,4.5)+.25)+p_wave*.24*sin(i*1.15-uTime*15.);
 return vec2(x,w);}
vec2 rowAt(float h){float v=(h-lo)/rowH,i=floor(v),k=fract(v),e=uPx/rowH;return mix(row(i),row(i+1.),smoothstep(1.-e,1.,k));}
float lean(float h){return p_tilt*(h-lo)*.8;}
vec4 over(vec4 a,vec4 b){return b+a*(1.-b.a);}
float mark(vec2 d,float r){return t_shape<.5?length(d)-r:t_shape<1.5?bfBox2(d,vec2(r*.92),r*.12):bfBox2(d,vec2(r*1.45,r*.6),r*.5);}
vec3 dark;float strip,disc=9.;
vec3 tone(float h,float l){float u=clamp((h-lo)/(hi-lo),0.,1.);vec3 c=mix(cB,cA,smoothstep(.12,.72,u));c=mix(c,cC,smoothstep(.72,1.25,l)*.8);
 c=mix(c,vec3(1.),smoothstep(1.,1.6,l)*.55);return c;}
vec3 fade(vec3 c){return mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.8,.84,.9),p_dim*.85);}
// how lit one point is. a = its number around the body
float lit(float i,float a,float h){float u=(h-lo)/(hi-lo);
 float p=.5;
 if(t_pattern>2.5)p=step(.5,fract(a/cols*4.+i*.07));
 else if(t_pattern>1.5)p=step(.5,fract(a*4./cols))*.9+.05;
 else if(t_pattern>.5)p=smoothstep(.42,.66,bfNoise(vec2(a*.42+uSeed,i*.55)))*1.1;
 float l=.5+.32*p+.05*sin(uTime*2.+bfHash(vec2(i,a))*40.);
 l+=p_drift*.5*pow(.5+.5*cos(6.2832*(u*.8-uTime*.2)),5.);
 float s=(h-p_ry)/.1;l+=p_scan*1.1*exp(-s*s);l*=1.-p_scan*.3*smoothstep(.5,2.5,abs(s));
 s=(u-p_sweepAt)/.09;l+=p_sweep*exp(-s*s);
 l=mix(l,.98,p_full);
 float o=bfHash(vec2(a+3.,i*1.7));float fl=step(.55,bfHash(vec2(a+i*13.,floor(uTime*7.+o*9.))));
 l=mix(l,o<.86?.07:mix(.1,1.,fl),p_off);
 return l+p_glow*.25;}
// one row of points around the body, front or back
vec4 slice(vec2 q,float i,float side){
 float h=lo+(i+.5)*rowH;if(abs(q.x-lean(h))>max(B0.x,B0.z)*1.3+.35)return vec4(0);vec2 rw=row(i);float R=rad(h)*rw.y,rr=rowH*.4;
 vec2 p=vec2(q.x-rw.x-lean(h),q.y-h);
 if(side>0.)disc=min(disc,bfEllipse(p,vec2(R+.05,(R+.05)*abs(K)+.035)));
 if(abs(p.x)>R+rr*2.||p.y*side>rr*1.6||-p.y*side>R*abs(K)+rr*1.6+(K<0.?R*abs(K)*2.:0.))return vec4(0);
 float n=R<.24?cols*.5:cols;n=R<.1?cols*.25:n;float st=6.2832/n;
 float th=asin(clamp(p.x/max(R,1e-3),-1.,1.));if(side<0.)th=PI-th;
 float ph=uTime*.22+p_rot+p_turn+(p_shuf>.001?p_shuf*jump(i,1.6)*1.6:0.),v=(th-ph)/st,i0=floor(v);
 float best=0.,L=0.,z0=cos(th)*side;
 float sp=R*st,cut=smoothstep(1.6,3.4,sp*max(.0,z0)/uPx);
 float r0=min(rr,sp*(t_shape>1.5?.32:.46));
 for(int j=0;j<2;j++){float id=i0+float(j),a=id*st+ph,ca=cos(a);if(ca*side<-.12)continue;
  float l=lit(i,mod(id,n)*cols/n,h);float r=r0*(.5+.5*min(l,1.15))*(side>0.?.86+.14*ca:.7);
  vec2 d=p-vec2(R*sin(a),-K*R*ca);d.x/=max(abs(ca),.42);
  float r2=max(r,.6*uPx),c=(1.-smoothstep(-uPx*.8,uPx*.8,mark(d,r2)))*r*r/(r2*r2);if(c>best){best=c;L=l;}}
 float yl=abs(p.y+K*R*z0*side),lm=lit(i,floor(v+.5),h),r=max(r0*(.5+.5*min(lm,1.15)),.6*uPx);
 float line=(1.-smoothstep(-uPx,uPx,yl-r*.8))*step(abs(p.x),R+r*.5)*.72;
 if(side>0.)strip=max(strip,1.-smoothstep(-uPx,uPx,max(yl-rowH*.5,abs(p.x)-R-.04)));
 best=mix(line,best,cut);L=mix(lm,L,cut);best*=smoothstep(.04,.3,L);
 vec3 c=tone(h,L)*clamp(.3+.95*L,0.,1.15);
 float depth=side>0.?mix(.62,1.,z0):.2;
 return vec4(c*depth,1.)*best;}
// a closed ring of points. xy = half axes. Lower half is in front
vec4 ring(vec2 q,vec2 e,float n,float ph,float w,float size,float even,float cas,out float front){
 front=step(q.y,0.);if(w<.01||abs(length(q/e)-1.)*e.y>.2&&abs(q.y)>e.y+.1)return vec4(0);
 vec2 p=abs(q),t=vec2(.7071);float ab=e.x*e.x-e.y*e.y;
 for(int i=0;i<3;i++){vec2 ev=vec2(ab*t.x*t.x*t.x/e.x,-ab*t.y*t.y*t.y/e.y),r=e*t-ev,s=p-ev;t=normalize(clamp((s*length(r)/max(length(s),1e-4)+ev)/e,0.,1.)+1e-5);}
 t*=sign(q+1e-6);float d=length(q-e*t);if(d>size*3.+uPx*2.)return vec4(0);
 float st=6.2832/n,v=(atan(t.y,t.x)-ph)/st,i0=floor(v),best=0.,L=0.;
 for(int j=0;j<2;j++){float id=i0+float(j),a=id*st+ph;float k=fract(-id/n);
  float l=mix(.3+.85*pow(1.-k,2.5),1.,even),r=size*(.62+.38*l)*(1.-.22*sin(a));vec2 g=q-e*vec2(cos(a),sin(a));
  float c=1.-smoothstep(-uPx,uPx,mark(g,max(r,.6*uPx)));if(c>best){best=c;L=l;}}
 float cut=smoothstep(1.5,3.5,e.x*st/uPx);best=mix((1.-smoothstep(-uPx,uPx,d-size*.6))*.8,best,cut);L=mix(.8,L,cut);
 vec4 c=vec4(dark,1.)*(1.-smoothstep(-uPx,uPx,d-size*1.55))*cas;
 vec3 col=mix(cC,vec3(1.),smoothstep(.95,1.15,L)*.4)*(.3+.75*L)*mix(1.,.62,smoothstep(-.5,.5,t.y));
 return over(c,vec4(col,1.)*best)*w;}
float tri(vec2 p,float w,float h){p.x=abs(p.x);vec2 n=normalize(vec2(h,w));return max(dot(p-vec2(w,0),n),-p.y);}
// antennae, ears or spike, all standing on the head
vec4 crown(vec2 q){vec4 o=vec4(0);if(t_crown<.5)return o;
 float base=mix(lo,hi,.0)+0.;float beat=.5+.5*sin(uTime*3.);
 if(t_crown>2.5){vec2 p=q-vec2(lean(hi)+rowAt(hi).x,hi-.02);p.y/=mix(.5,1.,clamp(p_perk,0.,1.));float d=9.,l=9.;
  d=tri(p,.13,.36)-.02;o=vec4(dark+cA*(1.-.8*p_dim)*.3*smoothstep(-.04,-.005,d),1.)*bfAA(d)*.95;
  for(int j=0;j<4;j++){float J=float(j);l=mark(p-vec2(0,.045+J*.088),.043-J*.005);float L=.5+J*.18+p_glow*.3;o=over(o,vec4(mix(cA,cC,J/3.)*(j==3?.75+.35*beat:L),1.)*bfAA(l));}
  return o;}
 for(int s=-1;s<=1;s+=2){float S=float(s);float h=t_crown<1.5?hi-.06:B3.y*t_tall;
  float x=t_crown<1.5?.13:B3.x*t_wide;x=S*x+sin(p_turn)*.12;vec2 p=q-vec2(x+lean(h)+rowAt(h).x*.4,h);p.x*=S;
  if(t_crown<1.5){p*=bfRot(.38+(1.-p_perk)*.95);float bend=p.y*p.y*.9;vec2 g=p-vec2(bend,0);
   float d=min(bfSegment(g,vec2(0),vec2(0,.27))-.03,length(p-vec2(.081,.3))-.085);o=over(o,vec4(dark,1.)*bfAA(d)*.94);
   for(int j=0;j<3;j++)o=over(o,vec4(cA*(.6+.1*float(j)),1.)*bfAA(mark(g-vec2(0,.03+float(j)*.075),.026)));
   o=over(o,vec4(mix(cC,vec3(1),.25*beat)*(.8+.3*beat),1.)*bfAA(t_shape==1.?mark(p-vec2(.081,.3),.054):length(p-vec2(.081,.3))-.056));}
  else{p*=bfRot(.3+(1.-p_perk)*.75);float d=tri(p-vec2(0,-.1),.23,.48)-.025;o=over(o,vec4(dark+cA*(1.-.8*p_dim)*(.06+.3*smoothstep(-.045,-.005,d)),1.)*bfAA(d)*.95);
   for(int j=0;j<3;j++){float J=float(j),n=3.-J,y=.05+J*.088,e=.5-.5*mod(n,2.);
    float cx=clamp(floor(p.x/.078+.5-e)+e,-(n-1.)*.5,(n-1.)*.5)*.078;
    o=over(o,vec4(mix(cA,cC,.8),1.)*(1.-.5*p_dim)*bfAA(length(p-vec2(cx,y))-.032));}}}
 o.rgb*=1.-.6*p_off;return o;}
float chevron(vec2 p,vec2 s,float w){p.x=abs(p.x);vec2 a=vec2(0,s.y),b=vec2(s.x,-s.y);return bfSegment(p,a,b)-w;}
float glyph(vec2 g,float S,float joy){
 vec2 s=t_eye<.5?vec2(.07,.115):t_eye<1.5?vec2(.115,.05):t_eye<2.5?vec2(.088,.088):vec2(.06,.095);
 s*=t_eyeSize*(1.+.28*p_wide)*(1.+.5*smoothstep(.035,.1,uPx));if(t_eye>.5&&t_eye<1.5)s.y*=1.+.7*p_wide;s.y=mix(s.y,max(s.y,.1),p_worry);
 vec2 h=g;float o=max(p_open,.0);float hy=max(s.y*o,.016);
 float v=t_eye>2.5?chevron(vec2(h.y/max(o,.12),h.x*S*1.),vec2(s.y,s.x*.6),.036*t_eyeSize)*mix(.35,1.,o):bfBox2(h,vec2(s.x,hy),t_eye>1.5?min(s.x,hy):.014);
 v=mix(v,max(v,dot(g-vec2(0,hy*.35),normalize(vec2(S*min(.8,hy/s.x*.75),1.)))),p_worry);
 v=mix(v,chevron(g,vec2(.085,.042)*t_eyeSize,.03*t_eyeSize),joy);
 return mix(v,bfBox2(g+vec2(0,.05),vec2(.095*t_eyeSize,.02),.008),p_rest*(1.-joy));}
vec4 character(vec2 uv){
 body();rowH=(hi-lo)/floor((hi-lo)/t_pitch+.5);cols=floor(6.2832*.6/t_pitch/(t_shape>1.5?1.6:1.)/4.+.5)*4.;
 K=clamp(.2+p_nod*.55,-.12,.55);
 dark=mix(vec3(.022,.03,.036),cB*.2,.5);dark=fade(dark);
 vec2 q=uv-vec2(p_x,p_y);q.y-=lo;q.y/=1.-.16*p_squash;q.y+=lo;q.x/=1.+.1*p_squash;
 vec4 back=vec4(0),fore=vec4(0),r;float fr;
 // the core keeps her solid
 float m=.05,sc=(hi-lo)/(hi-lo+2.*m),mid=.5*(lo+hi),h=mid+(q.y-mid)*sc;
 vec2 rw=rowAt(q.y);float bx=q.x-rw.x-lean(q.y),d=9.;
 if(q.y>lo+B1.z*.4*(hi-lo)&&h<hi+.02){float e=.012,r0=rad(h),g=(rad(min(h+e,hi))-rad(max(h-e,lo)))/e*.5;d=(abs(bx)-r0*rw.y-m)/sqrt(1.+min(g*g,60.));if(h>=hi)d=length(vec2(bx,q.y-hi));}
 if(B1.z<=0.){vec2 rl=row(0.);d=min(d,bfEllipse(vec2(q.x-rl.x-lean(lo),q.y-lo),vec2(rad(lo)*rl.y+m,(rad(lo)+m)*abs(K)+m*.8)));}
 // the points
 float bi=floor((q.y-lo)/rowH),reach=ceil(B0.z*1.3*abs(K)/rowH)+1.;
 vec4 far=vec4(0),near=vec4(0);
 for(float i=max(0.,bi-reach);i<=bi+reach;i++){float hh=lo+(i+.5)*rowH;if(hh>hi)break;far=max(far,slice(q,i,-1.));near=max(near,slice(q,i,1.));}
 d=min(d,disc);
 float in_=max(bfAA(d),strip*smoothstep(0.,.12,p_glitch+p_shuf+p_eq+p_wave));
 // the ring, her limb
 float rh=mix(p_ry,mix(lo,hi,B3.z)+p_ry,p_waist);vec2 rq=q-vec2(lean(rh)+p_rx,rh);
 float R=mix(p_rr*t_ringSize,rad(rh)+.13,p_hug),roll=p_roll+p_tilt*.7,nr=floor(R*2.*PI/.105/4.+.5)*4.;nr=t_ringSize>1.?36.:32.;
 float n2=max(p_rings,t_rings>1.5?(1.-p_hug)*p_waist*.999:0.);
 for(int i=0;i<3;i++){float I=float(i);float w=i==0?p_ring:p_ring*smoothstep(0.,.15,i==1?n2:p_rings);if(w<.01)continue;
  float a=roll*(i==0?1.:1.)+(i==0?0.:i==1?mix(-roll*2.2,.72,p_rings):-.72*p_rings);
  float sc=i==0?1.:i==1?mix(.86,1.,p_rings):1.;
  r=ring(rq*bfRot(-a),vec2(R,R*clamp(p_rk+(i==0?0.:.05),.05,.6))*sc,nr,p_ra*(i==1?-1.:1.)+I*2.,w,min(.034,R*2.3/nr),p_even,mix(.9,.4,in_),fr);
  if(fr>.5)fore=over(fore,r);else back=over(r,back);}
 // the call: rings that leave her
 if(p_call>.01)for(int i=0;i<2;i++){float k=fract(uTime*.55+float(i)*.5);r=ring(rq*bfRot(-roll),vec2(R,R*p_rk)*(.95+.42*k),nr,p_ra,p_call*(1.-k)*smoothstep(0.,.12,k),.024*(1.-.4*k),1.,mix(.6,0.,in_),fr);if(fr>.5)fore=over(fore,r);else back=over(r,back);}
 vec4 c=over(back,crown(q));
 float u=clamp((q.y-lo)/(hi-lo),0.,1.);
 float edge=smoothstep(-.3,.0,d);vec3 cc=dark+tone(q.y,.5)*(.06+.06*edge+.3*smoothstep(-.05,-.005,d)+.1*p_full+.08*p_glow);
 c=over(c,vec4(cc,1.)*in_*.95);
 // face, printed on the front of the head
 float eh=mix(lo,hi,B2.w)+uGaze.y*.12+p_wide*.02,er=rad(mix(lo,hi,B2.w)),face=9.;
 vec2 fq=vec2(q.x-lean(eh),q.y);
 for(int s=-1;s<=1;s+=2){float S=float(s),a=clamp(S*asin(clamp(t_gap/er,0.,.8))+p_turn+uGaze.x*.3,-1.25,1.25);
  vec2 g=fq-vec2(er*sin(a),eh-K*er*cos(a)+K*er*.6);g.x/=max(.45,cos(a*.9));face=min(face,glyph(g,S,max(p_joy,s==1?p_wink:0.)));}
 float mo=9.;if(p_mouth>.03){float a=p_turn+uGaze.x*.3;mo=bfBox2(fq-vec2(er*sin(a),eh-K*er*cos(a)+K*er*.6-.2),vec2(.06+.02*p_mouth,.012+.065*p_mouth),.012);}
 face=min(face,mo);
 float clear=smoothstep(.015,.075,face);
 far.rgb=fade(far.rgb);near.rgb=mix(fade(near.rgb),vec3(1.,.27,.22)*max(near.r,max(near.g,near.b)),p_alarm*.85);
 c=over(c,far*clear*.9*in_);c=over(c,near*clear);
 if(p_joy>.01){vec2 k=vec2(abs(fq.x-er*sin(p_turn+uGaze.x*.3))-t_gap-.1,q.y-eh+K*er*.4+.13);float b=min(length(k-vec2(.032,0)),length(k+vec2(.032,0)))-.022;c.rgb=mix(c.rgb,dark,p_joy*bfAA(b-.022)*in_);c.rgb=mix(c.rgb,vec3(1.,.42,.52),p_joy*bfAA(b)*in_);}
 // eyes are solid light
 vec3 eye=mix(cInk,vec3(.72,.74,.78),p_alarm);
 c.rgb+=mix(eye,cA,.75)*.3*exp(-max(face,0.)*15.)*in_*(1.-p_dim*.5);
 c=over(c,vec4(eye*(1.-.1*p_dim),1.)*bfAA(face));
 fore.rgb=fade(fore.rgb);c=over(c,fore*mix(1.,smoothstep(0.,.03,face),in_));
 // the cursor that calls you
 if(p_cur>.01){vec2 g=q-vec2(lean(hi),p_curY);vec2 s=vec2(.12,.16)*p_cur;float b=bfBox2(g,s+.045,.03);
  c=over(c,vec4(dark,1.)*bfAA(b)*.95);float on=bfAA(bfBox2(g,s,.012));c=over(c,vec4(mix(cC*.22,mix(cC,vec3(1.),.25),p_curOn),1.)*on);
  float gl=.45*p_curOn*p_cur*exp(-max(b,0.)*11.)*smoothstep(1.29,1.15,uv.y);c=over(vec4(cC,1.)*gl,c);}
 // light in the air
 float hh=mix(lo,hi,B1.x*.92);float sd=bfMin(bfEllipse(q-vec2(lean(hh),hh),vec2(B0.z*.95,(hi-hh))),bfEllipse(q-vec2(0,lo+.12),vec2(max(B0.x,.3)*.95,.24)),.5);
 float air=(.1+.42*p_glow)*exp(-max(sd,0.)*(8.-3.*p_glow))*(1.-p_dim);air*=smoothstep(1.3,1.05,max(abs(uv.x),abs(uv.y)));
 return over(vec4(cA,1.)*air,c);}
`;

const { sin, cos, exp, abs, max, min, floor, PI } = Math;
const clamp = (v: number) => max(0, min(1, v));
/** Sharp start, exact stop. */
const snap = (k: number) => 1 - (1 - clamp(k)) ** 4;
/** Counts 0, 1, 2... every `every` seconds, moving fast and then holding. */
const step = (t: number, every: number, move = 0.35) => floor(t / every) + snap((t / every - floor(t / every)) / move);
/** Alternates -1 and 1, moving fast and then holding. */
const flip = (t: number, every: number) => { const s = step(t, every), i = floor(s), k = s - i; return (i % 2 ? 1 - 2 * k : 2 * k - 1); };
const hover = (time: number, e: number) => sin(time * 1.3) * 0.022 * e;
const top = (traits: Readonly<Record<string, number>>) => (BODIES[traits.body ?? 0] ?? BODIES[0]!).hi * (traits.tall || 1);
const bottom = (traits: Readonly<Record<string, number>>) => (BODIES[traits.body ?? 0] ?? BODIES[0]!).lo * (traits.tall || 1);

function radius(b: Body, t: Readonly<Record<string, number>>, u: number) {
  const ramp = (p: number, q: number) => { const k = clamp((u - p) / max(q - p, 1e-3)); return b.linear ? k : k * k * (3 - 2 * k); };
  let r = b.hem * t.flare! + (b.waist - b.hem * t.flare!) * ramp(0, b.at);
  r += (b.head - r) * ramp(b.at, b.top);
  if (u > b.top) { const k = (u - b.top) / (1 - b.top); r *= b.linear ? 1 - k : Math.sqrt(max(0, 1 - k * k)); }
  if (u < b.round) { const k = (b.round - u) / b.round; r *= Math.sqrt(1 - k * k * 0.96); }
  return r * t.wide! * (1 - b.notch * exp(-(((u - b.notchAt) / 0.075) ** 2)));
}

export const chispa = defineCharacter({
  id: 'chispa',
  name: 'Chispa',
  material: 'points of light',
  shader,
  palettes: [
    { name: 'phosphor', a: '#3dff8b', b: '#0fb55c', c: '#c9ff6b', ink: '#efffee', accent: '#12894a', glow: '#5dffa0', surface: { light: '#f1f8f3', dark: '#0a120d' } },
    { name: 'amber', a: '#ffb52e', b: '#e8690b', c: '#ffe58a', ink: '#fff8e2', accent: '#a85a00', glow: '#ffc75e', surface: { light: '#fdf6ea', dark: '#151008' } },
    { name: 'cyan', a: '#3fe6ff', b: '#0b86d8', c: '#b8fff2', ink: '#f0fdff', accent: '#0874a8', glow: '#7deeff', surface: { light: '#eef8fb', dark: '#081218' } },
    { name: 'magenta', a: '#ff5fd0', b: '#b81fb0', c: '#ffc0f0', ink: '#fff0fb', accent: '#b0208f', glow: '#ff8fdf', surface: { light: '#fdf1f9', dark: '#170a14' } },
    { name: 'white', a: '#f3f6fa', b: '#8e9db3', c: '#ffffff', ink: '#ffffff', accent: '#4a586c', glow: '#dfe8f5', surface: { light: '#f3f4f6', dark: '#0e1013' } },
    { name: 'red', a: '#ff5247', b: '#c0142c', c: '#ffb09a', ink: '#fff1ec', accent: '#b81f2a', glow: '#ff8378', surface: { light: '#fdf1f0', dark: '#170909' } },
    { name: 'sunset', a: '#ff9a3d', b: '#e0288c', c: '#ffe36b', ink: '#fff6e6', accent: '#b8246e', glow: '#ffad6b', surface: { light: '#fef3ee', dark: '#170b10' } },
    { name: 'aurora', a: '#4dffb8', b: '#6a4dff', c: '#a8fff0', ink: '#f0fffa', accent: '#5740d6', glow: '#7dffd0', surface: { light: '#f1f6fb', dark: '#0b0d1a' } },
    { name: 'arcade', a: '#5aa2ff', b: '#3347e8', c: '#ff6bb5', ink: '#f4f7ff', accent: '#3448d0', glow: '#86b8ff', surface: { light: '#f0f3fd', dark: '#090c1a' } },
    { name: 'citrus', a: '#e2ff3d', b: '#1fae7a', c: '#ff9d4a', ink: '#fdffe8', accent: '#4e7d00', glow: '#e8ff7a', surface: { light: '#f8faea', dark: '#10140a' } },
  ],
  traits: {
    body: { choices: [0, 0, 1, 2, 3, 4], labels: { 0: 'bell', 1: 'capsule', 2: 'mushroom', 3: 'diamond', 4: 'stacked' } },
    crown: { choices: [0, 1, 2, 3], labels: { 0: 'none', 1: 'antennae', 2: 'cat ears', 3: 'spike' } },
    eye: { choices: [0, 0, 1, 2, 3], labels: { 0: 'block', 1: 'bar', 2: 'round', 3: 'brackets' } },
    shape: { choices: [0, 1, 2], labels: { 0: 'round', 1: 'pixel', 2: 'dash' } },
    pattern: { choices: [0, 1, 2, 3], labels: { 0: 'even', 1: 'clouds', 2: 'stripes', 3: 'spiral' } },
    pitch: { range: [0.072, 0.104] },
    wide: { range: [0.93, 1.08] },
    tall: { range: [0.9, 1.06] },
    flare: { range: [0.86, 1.12] },
    gap: { range: [0.19, 0.27] },
    eyeSize: { range: [0.95, 1.2] },
    rings: { choices: [1, 1, 2], labels: { 1: 'one ring', 2: 'two rings' } },
    ringSize: { range: [0.94, 1.06] },
    ringTilt: { range: [-0.32, 0.32] },
  },
  presets: {
    original: { palette: 'phosphor', traits: { body: 0, crown: 0, eye: 0, shape: 0, pattern: 0, pitch: 0.082, wide: 1, tall: 1, flare: 1, gap: 0.24, eyeSize: 1.15, rings: 1, ringSize: 1, ringTilt: -0.2 } },
    gato: { palette: 'amber', traits: { body: 4, crown: 2, eye: 2, shape: 1, pattern: 2, pitch: 0.086, wide: 1, tall: 0.96, flare: 1, gap: 0.2, eyeSize: 1.1, rings: 1, ringSize: 1, ringTilt: 0.16 } },
    medusa: { palette: 'aurora', traits: { body: 2, crown: 0, eye: 1, shape: 0, pattern: 3, pitch: 0.074, wide: 1, tall: 1, flare: 1.1, gap: 0.23, eyeSize: 1.1, rings: 2, ringSize: 0.94, ringTilt: -0.12 } },
    antena: { palette: 'cyan', traits: { body: 1, crown: 1, eye: 0, shape: 2, pattern: 0, pitch: 0.092, wide: 1.06, tall: 1, flare: 1, gap: 0.17, eyeSize: 1.1, rings: 1, ringSize: 0.94, ringTilt: 0.28 } },
    prisma: { palette: 'magenta', traits: { body: 3, crown: 0, eye: 3, shape: 1, pattern: 1, pitch: 0.09, wide: 1, tall: 1, flare: 1, gap: 0.21, eyeSize: 1.05, rings: 2, ringSize: 1.02, ringTilt: 0.3 } },
    faro: { palette: 'arcade', traits: { body: 0, crown: 3, eye: 0, shape: 1, pattern: 3, pitch: 0.1, wide: 0.95, tall: 0.94, flare: 1.12, gap: 0.19, eyeSize: 1.15, rings: 1, ringSize: 1.04, ringTilt: -0.28 } },
  },
  // ry: height of the ring, from her waist while `waist` is 1. rk: how open it looks. hug: it wraps the body
  params: { ry: 0, waist: 1, rr: 0.94, rx: 0, rk: 0.26, roll: 0, ra: 0, hug: 0, ring: 1, rings: 0, even: 0, rot: 0, drift: 1, scan: 0, sweep: 0, sweepAt: 0, full: 0, off: 0, glitch: 0, shuf: 0, eq: 0, wave: 0, cur: 0, curOn: 0, curY: 1, call: 0, alarm: 0, perk: 1 },
  angles: ['ra', 'rot'],
  transition: { seconds: 0.45, ease: snap },
  poster: { thinking: 2.95, working: 0.9, waiting: 1.2, done: 3.4, failed: 3, speaking: 0.75, listening: 1.3 },
  activities: {
    // Turns slowly while a wave of light climbs her. Now and then a few rows shift, like a thought.
    idle: (_t, { time, energy, traits }) => ({ y: hover(time, energy), roll: traits.ringTilt! + sin(time * 0.6) * 0.04, ra: time * 0.7, shuf: max(0, max(0, sin(time * 0.41)) ** 24 - 0.3) * 0.7 }),
    // The ring opens towards you like a dish and the rows follow the sound.
    listening: (_t, { time, energy }) => ({ y: hover(time, energy), tilt: 0.12, nod: 0.12, wide: 0.4, ry: 0.2, rk: 0.5 + 0.03 * flip(time, 0.5), rr: 0.98, roll: 0.3, ra: -time * 0.9, eq: 1, drift: 0.3, lookX: 0.12 }),
    // The ring reads her row by row.
    thinking: (t, { time, traits }) => {
      const a = bottom(traits) + 0.14, b = top(traits) - 0.12, k = 0.5 + 0.5 * sin(t * 1.35 - 0.6);
      return { y: hover(time, 0.6), waist: 0, ry: a + (b - a) * k, hug: 1, rk: 0.2, ra: time * 1.6, scan: 1, drift: 0, even: 0.7, lookX: 0.45, lookY: 0.95, nod: -0.16, tilt: 0.05, open: 0.86 };
    },
    // Her rows are the waveform.
    speaking: (_t, { time, voice, energy, traits }) => ({ mouth: voice, wave: voice * 0.9, y: hover(time, energy) + voice * 0.025, drift: 0.5, glow: voice * 0.3, roll: traits.ringTilt! + 0.1 * flip(time, 0.9), rk: 0.26 + voice * 0.08, ra: time * 1.5, tilt: 0.04 * flip(time, 1.3) }),
    // Three rings at full speed. Rows swap places. Eyes on the job.
    working: (t, { time }) => ({ rings: 1, roll: 0, rk: 0.3, rr: 1, ry: 0.2, ra: t * 7.5, shuf: 1, rot: t * 1.1, open: 0.42, lookX: 0.45 * flip(time, 0.55), lookY: -0.5, nod: 0.14, drift: 0.7, y: 0.012 * flip(time, 0.275), glow: 0.2 }),
    // A cursor blinks over her head: your turn.
    waiting: (t, { time, traits }) => {
      const on = (t * 1.25) % 1 < 0.6 ? 1 : 0, hop = snap(((t * 1.25) % 1) / 0.25) * (1 - clamp((((t * 1.25) % 1) - 0.6) / 0.15));
      return { y: traits.crown ? -0.24 : -0.17, cur: 1, curOn: on, curY: min(top(traits) + (traits.crown ? 0.5 : 0.36), traits.crown ? 1.24 : 1.17) + hop * 0.035, call: 1, rr: 0.88, rk: 0.27, roll: 0, ra: time * 0.8, even: 0.6, wide: 0.75, lookY: 0.04, drift: 0.4, perk: traits.crown === 3 ? 0.25 : 1, tilt: 0.045 * flip(t, 1.6), full: on * 0.3 };
    },
    // One wave sweeps her, everything locks on and the ring settles as a halo.
    done: (t, { time, traits }) => {
      const s = clamp((t - 0.1) / 0.6), land = snap((t - 0.5) / 0.35), calm = clamp((t - 1.2) / 1.4);
      const halo = min(1.08, top(traits) + [0.15, 0.27, 0.36, 0.2][traits.crown ?? 0]!), from = bottom(traits);
      return { waist: 0, ry: from + (halo - from) * snap(s), rr: 0.94 - 0.5 * land, rk: 0.27, roll: 0.1 * land, ra: time * 0.5, even: 1, sweep: 1.1 * (1 - clamp((t - 0.7) / 0.3)), sweepAt: s * 1.1, full: land * (1 - 0.22 * calm), drift: 0.35 * calm, joy: 1, glow: 0.85 * land * (1 - calm * 0.62), y: (traits.crown ? -0.12 : -0.06) + 0.12 * land * (1 - snap((t - 0.95) / 0.3)) + hover(time, 1), squash: -0.35 * land * (1 - snap((t - 0.95) / 0.3)) };
    },
    // Rows stay out of place, the lights go and the ring lies on the floor.
    failed: (t, { traits }) => ({ y: -0.05, waist: 0, ry: bottom(traits) + 0.01, rr: 0.86, rk: 0.21, roll: 0.09, ra: 0.4, ring: 0.75, glitch: snap(t / 0.3), off: 1, drift: 0, dim: 0.6, alarm: 0.8, worry: 1, open: 0.62, lookY: -0.55, nod: 0.12, tilt: -0.05, perk: 0 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, glow: 0.35, full: 0.3, y: 0.03 + 0.03 * flip(time, 0.4), tilt: 0.05 * flip(time, 0.8), roll: 0.12 * flip(time, 0.8) }),
    curious: (_t, { time }) => ({ tilt: 0.2, wide: 0.6, roll: 0.22, ry: 0.12, lookX: 0.35 + 0.15 * flip(time, 1.4), lookY: 0.25 }),
    worried: (_t, { time }) => ({ worry: 1, squash: 0.35, x: 0.01 * flip(time, 0.09), ry: -0.12, rr: -0.12, nod: 0.12, lookX: 0.35 * flip(time, 0.9), lookY: -0.25, dim: 0.25, shuf: 0.25, perk: -0.7, drift: -0.7 }),
    surprised: (t) => ({ wide: 1.25, mouth: 0.75, squash: -0.6 - 0.4 * (1 - snap(t / 0.4)), y: 0.05, rr: 0.1, rk: 0.12, full: 0.5 * (1 - snap(t / 0.8)) + 0.2, eq: 0.5 * (1 - snap(t / 0.8)) }),
    sleepy: (_t, { time }) => ({ rest: 1, squash: 0.3 + 0.12 * sin(time * 1.1), tilt: 0.08, nod: 0.16, ry: -0.16, rk: -0.05, dim: 0.3, drift: -0.55, perk: -0.45, off: 0.25 }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => { const e = (floor(k * 4) % 2 ? 0 : 1) * snap((k * 4) % 1 / 0.4) * (k < 0.99 ? 1 : 0) + (floor(k * 4) % 2 ? 1 - snap((k * 4) % 1 / 0.4) : 0); return { nod: e * 0.45, y: -e * 0.05, lookY: -e * 0.35 }; } },
    // The ring shrinks into a little hand at her side and tips left and right.
    wave: { seconds: 1.8, pose: (k) => { const e = snap(k / 0.15) * (1 - snap((k - 0.82) / 0.18)); return { rr: -0.67 * e, rx: 0.93 * e, ry: 0.78 * e, rk: 0.26 * e, roll: e * (0.1 + 0.5 * flip(k * 1.8, 0.24)), tilt: -e * 0.06, joy: e, glow: e * 0.25 }; } },
    celebrate: { seconds: 1.9, pose: (k) => { const e = snap(k / 0.12) * (1 - snap((k - 0.8) / 0.2)), j = abs(sin(k * PI * 3)) * e; return { y: e * 0.05 + j * 0.08, squash: -j * 0.2, rings: e, ra: k * 14, sweep: e, sweepAt: (k * 3) % 1.2, glow: e * 0.7, full: e * 0.5, joy: e }; } },
  },
  still({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }) {
    const is = (s: string) => activity === s, fail = is('failed'), done = is('done'), wait = is('waiting'), work = is('working'), think = is('thinking'), listen = is('listening');
    const B = BODIES[t.body!] ?? BODIES[0]!, n = (v: number) => +v.toFixed(1);
    const grey = (x: string) => (fail ? mix(x, '#8a8f98', 0.72) : x), A = grey(a), H = grey(b), C = grey(c), eye = fail ? '#b9bdc6' : ink, dark = mix('#070a0c', b, 0.13);
    const shift = wait ? (t.crown ? 11 : 8) : done ? (t.crown ? 7 : 3) : 0, X = (v: number) => n(50 + v * 48), Y = (v: number) => n(50 - v * 48 + shift);
    const lo = B.lo * t.tall!, hi = B.hi * t.tall!, at = (u: number) => lo + (hi - lo) * u, m = tiny ? 0.03 : 0.05;
    const off = (i: number) => (fail ? [0, 0.12, 0, -0.14, 0.05, 0, 0.16, -0.05][i % 8]! : work ? [0.05, -0.05, 0, 0.06, -0.03][i % 5]! : 0);
    const rows = tiny ? 6 : 13, gain = (i: number) => (is('speaking') ? 1 + 0.14 * sin(i * 1.9) : listen ? 1 + 0.12 * abs(sin(i * 2.3)) : 1);
    // outline, row by row, so a failed row takes its piece of the body with it
    const left: string[] = [], right: string[] = [];
    for (let i = 0; i < rows; i++) for (let j = 0, m1 = i === rows - 1 ? 6 : 2; j <= (tiny ? 3 : m1); j++) { const k = j / (tiny ? 3 : m1), u = (i + (i === rows - 1 ? 1 - (1 - k) ** 2 : k)) / rows, end = clamp((u - 0.9) / 0.1), r = radius(B, t, u) * gain(i) + m * (1 - end * end), y = Y(at(u) + m * end); right.push(`${X(off(i) + r)} ${y}`); left.push(`${X(off(i) - r)} ${y}`); }
    const r0 = radius(B, t, 0) + m, hemD = `Q${X(off(0))} ${n(Y(lo) + r0 * 20)} ${X(off(0) + r0)} ${Y(lo)}`;
    const bodyD = `M${X(off(0) - r0)} ${Y(lo)}${hemD}L${right.join('L')}L${left.reverse().join('L')}Z`;
    const top_ = hi, ringY = done ? top_ + [0.13, 0.25, 0.35, 0.2][t.crown!]! : fail ? lo + 0.02 : think ? at(0.42) : at(B.ring) + (listen ? 0.12 : work ? 0.2 : 0), rx = (done ? 0.44 : think ? radius(B, t, 0.42) + 0.14 : fail ? 0.88 : 0.95) * 48, ry = rx * (listen ? 0.42 : 0.25), roll = n(((done ? 0.08 : fail ? 0.08 : think || wait ? 0 : listen ? 0.3 : t.ringTilt!) * -180) / PI);
    const arc = (front: boolean, turn: number, k = 1, o = 1) => { const w = tiny ? 7.5 : 4.6, d = `M${n(50 - rx * k)} ${Y(ringY)}A${n(rx * k)} ${n(ry * k)} 0 0 ${front ? 0 : 1} ${n(50 + rx * k)} ${Y(ringY)}`; return `<g fill="none" stroke-linecap="round" transform="rotate(${turn} 50 ${Y(ringY)})" opacity="${o}"><path d="${d}" stroke="${dark}" stroke-width="${w}"/><path d="${d}" stroke="${C}" stroke-width="${tiny ? 4.4 : 2.7}"${tiny ? '' : ' stroke-dasharray="0 4.4"'}${front ? '' : ' opacity=".75"'}/></g>`; };
    const turns = work ? [0, 41, -41] : t.rings === 2 && !tiny && !done && !think && !fail && !wait ? [roll, -roll * 1.2] : [roll];
    let out = `<defs><clipPath id="${uid}c"><path d="${bodyD}"/></clipPath><linearGradient id="${uid}g" gradientUnits="userSpaceOnUse" x1="0" y1="${Y(at(0.72))}" x2="0" y2="${Y(at(0.1))}"><stop offset="0" stop-color="${A}"/><stop offset="1" stop-color="${H}"/></linearGradient></defs>`;
    if (done && !tiny) out += `<path d="${bodyD}" fill="none" stroke="${A}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`;
    for (const r of turns) out += arc(false, r);
    if (wait && !tiny) out += arc(false, 0, 1.16, 0.45);
    // crown
    if (t.crown === 3) out += `<path d="M${X(-0.13)} ${Y(hi - 0.03)}L50 ${Y(hi + (wait || fail ? 0.2 : 0.33))}L${X(0.13)} ${Y(hi - 0.03)}Z" fill="${dark}" stroke="${dark}" stroke-width="3" stroke-linejoin="round"/><path d="M50 ${Y(hi + 0.04)}V${Y(hi + (wait || fail ? 0.14 : 0.27))}" stroke="${C}" stroke-width="4" stroke-linecap="round"${tiny ? '' : ' stroke-dasharray="0 5"'}/>`;
    for (const s of t.crown === 1 || t.crown === 2 ? [-1, 1] : []) {
      const droop = fail ? 0.16 : 0;
      if (t.crown === 1) { const x = X(s * (0.3 + droop)), y = Y(hi + 0.2 - droop); out += `<path d="M${X(s * 0.12)} ${Y(hi - 0.06)}Q${X(s * 0.16)} ${Y(hi + 0.12 - droop)} ${x} ${y}" fill="none" stroke="${dark}" stroke-width="4"/><path d="M${X(s * 0.12)} ${Y(hi - 0.06)}Q${X(s * 0.16)} ${Y(hi + 0.12 - droop)} ${x} ${y}" fill="none" stroke="${A}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${tiny ? 5.5 : 4.3}" fill="${C}" stroke="${dark}" stroke-width="1.6"/>`; }
      else { const ex = B.ear * t.wide!, ey = B.earY * t.tall!; out += `<path d="M${X(s * (ex - 0.2))} ${Y(ey - 0.02)}L${X(s * (ex + 0.12 + droop))} ${Y(ey + 0.34 - droop)}L${X(s * (ex + 0.2))} ${Y(ey - 0.12)}Z" fill="${tiny ? A : dark}" stroke="${mix(dark, A, tiny ? 1 : 0.3)}" stroke-width="2.4" stroke-linejoin="round"/>${tiny ? '' : `<path d="M${X(s * (ex - 0.07))} ${Y(ey + 0.05)}L${X(s * (ex + 0.09 + droop * 0.8))} ${Y(ey + 0.24 - droop)}L${X(s * (ex + 0.13))} ${Y(ey)}" fill="none" stroke="${C}" stroke-width="3" stroke-dasharray="0 4" stroke-linecap="round"/>`}`; }
    }
    if (tiny) out += `<path d="${bodyD}" fill="none" stroke="${dark}" stroke-width="13" stroke-linejoin="round"/><path d="${bodyD}" fill="none" stroke="url(#${uid}g)" stroke-width="8" stroke-linejoin="round"/>`;
    out += `<path d="${bodyD}" fill="${dark}" stroke="${tiny ? 'none' : mix(dark, A, 0.4)}" stroke-width="1.2" stroke-linejoin="round"/>`;
    // rows
    const gap = ((hi - lo) * 48) / rows, ue = B.eye, eyeV = at(ue) + (think ? 0.09 : work ? -0.05 : 0);
    let lines = '';
    for (let i = 0; i < rows; i++) {
      const u = (i + 0.5) / rows, r = radius(B, t, u) * gain(i), near = tiny && abs(at(u) - eyeV) < 0.16;
      if (near || r < 0.03) continue;
      const lit = fail ? [0.25, 0.9, 0.2, 0.3, 0.15, 0.6, 0.2][i % 7]! : done ? 1 : think ? (abs(at(u) - ringY) < 0.2 ? 1 : 0.5) : 0.62 + 0.38 * sin(i * 0.9) ** 2;
      const x1 = X(off(i) - r + 0.03), x2 = X(off(i) + r - 0.03), y = Y(at(u)), bow = n(r * 48 * 0.2);
      lines += `<path d="M${x1} ${y}Q${X(off(i))} ${n(y + bow * (tiny ? 0.8 : 1.9))} ${x2} ${y}" opacity="${n(lit)}"/>`;
    }
    out += `<g clip-path="url(#${uid}c)" fill="none" stroke="url(#${uid}g)" stroke-linecap="${tiny ? 'butt' : 'round'}" stroke-width="${n(gap * (tiny ? 0.62 : 0.66))}"${tiny ? '' : ` stroke-dasharray="${t.shape === 2 ? `${n(gap * 0.7)} ${n(gap * 1.15)}` : `0 ${n(gap * 0.98)}`}"`}>${lines}</g>`;
    // eyes, with a dark margin so the light stays clean
    const joy = done || feeling === 'happy', rest = feeling === 'sleepy', worry = fail || feeling === 'worried', wide = wait || listen || feeling === 'surprised' || feeling === 'curious';
    const k = t.eyeSize! * (tiny ? 1.5 : 1.05) * (wide ? 1.2 : 1), ey = Y(eyeV - 0.06), gx = max(t.gap!, tiny ? 0.22 : 0) * 48 + (tiny ? 1 : 0), sh = think ? 4 : 0;
    const face = (stroke: boolean) => [-1, 1].map((s) => {
      const x = n(50 + s * gx + sh), pad = stroke ? 5 : 0, P = (d: string, w: number) => `<path d="${d}" fill="none" stroke="${stroke ? dark : eye}" stroke-width="${n(w + pad)}" stroke-linejoin="round" stroke-linecap="round"/>`;
      if (joy) return P(`M${n(x - 4 * k)} ${n(ey + 2 * k)}L${x} ${n(ey - 2.2 * k)}L${n(x + 4 * k)} ${n(ey + 2 * k)}`, 2.9 * k);
      if (rest) return P(`M${n(x - 3.8 * k)} ${n(ey + 2.5)}H${n(x + 3.8 * k)}`, 2.1 * k);
      if (t.eye === 3 && !worry && !work) return P(`M${n(x - s * 2 * k)} ${n(ey - 4.2 * k)}L${n(x + s * 2.4 * k)} ${ey}L${n(x - s * 2 * k)} ${n(ey + 4.2 * k)}`, 3.1 * k);
      const w = (t.eye === 1 ? 5.4 : t.eye === 2 ? 4.2 : 3.4) * k, h = (t.eye === 1 ? 2.5 : t.eye === 2 ? 4.2 : 5.4) * k * (work ? 0.45 : worry && t.eye === 1 ? 1.6 : 1), q = pad / 2;
      return `<rect x="${n(x - w - q)}" y="${n(ey - h - q)}" width="${n(2 * (w + q))}" height="${n(2 * (h + q))}" rx="${t.eye === 2 ? n(min(w, h) + q) : 0.7}" fill="${stroke ? dark : eye}"/>${worry && !stroke ? `<path d="M${n(x - w - 1)} ${n(ey - h - 2)}h${n(2 * w + 2)}v${n(h * (s > 0 ? 1.2 : 0.2) + 1.6)}L${n(x - w - 1)} ${n(ey - h + h * (s > 0 ? 0.2 : 1.2))}Z" fill="${dark}"/>` : ''}`;
    }).join('');
    out += face(true) + face(false);
    if ((is('speaking') || feeling === 'surprised') && !tiny) out += `<rect x="46" y="${n(ey + 9)}" width="8" height="5" rx=".7" fill="${eye}" stroke="${dark}" stroke-width="2" paint-order="stroke"/>`;
    for (const r of turns) out += arc(true, r);
    if (wait) { if (!tiny) out += arc(true, 0, 1.16, 0.45); const y = max(1, Y(hi + (t.crown ? 0.52 : 0.36))); out += `<rect x="${tiny ? 41 : 42}" y="${n(y - 10)}" width="${tiny ? 18 : 16}" height="20" rx="2" fill="${dark}"/><rect x="${tiny ? 43.5 : 44.2}" y="${n(y - 7.8)}" width="${tiny ? 13 : 11.6}" height="15.6" rx=".7" fill="${C}"/>`; }
    return out;
  },
});
export default chispa;
