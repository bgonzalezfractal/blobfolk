import { defineCharacter, mix, toRgb, type Activity, type Pose } from '../public';

// Ronda: a plush open ring. The C of community, with a gap for whoever arrives next.
// She moves like a stuffed toy: soft, heavy, a bit late. The ring itself does the acting.

const shader = `
const float VIEW=1.78;const vec3 FOOT=vec3(0,-1.42,0);
// what map() found: point and centre in the fur's own chart, fur length, and which part it is
vec3 gQ,gC;float gR,gL,gW;int gM;
float L0,T0,HG,GW,ACC;vec2 gapS,RX,RY,rootL,rootR,dirL,dirR,topA,neckA;mat2 topM;vec3 dye,dye2;
const float R=.86;
vec3 linA(vec3 v){float s=p_squash*.2+p_sag*.27;v.xy*=bfRot(p_tilt);v.y/=1.-s;v.xz/=1.+s*.45;return v;}
vec3 linB(vec3 v){v.xz*=bfRot(p_turn);v.yz*=bfRot(-p_nod*.7);v.xy*=bfRot(p_roll);return v;}
vec3 toWorld(vec3 n){float s=p_squash*.2+p_sag*.27;n.xy*=bfRot(-p_roll);n.yz*=bfRot(p_nod*.7);n.xz*=bfRot(-p_turn);n.y/=1.-s;n.xz/=1.+s*.45;n.xy*=bfRot(-p_tilt);return normalize(n);}
float thick(vec2 c){return T0*(1.+t_taper*c.y/R);}
void part(inout float d,float e,float k,vec3 q,vec3 c,float r,float len,int m){
 if(e<d){gQ=q;gC=c;gR=r;gM=m;}float w=clamp(.5+.5*(d-e)/k,0.,1.);gL=mix(gL,len,w);if(m==1)gW=max(gW,w);d=bfMin(d,e,k);}
vec2 ringAt(vec2 q){return R*((gapS.x*q.y>gapS.y*abs(q.x))?vec2(q.x<0.?-gapS.x:gapS.x,gapS.y):q/max(length(q),1e-4));}
float map(vec3 p){
 if(p_sag>.001){float a=abs(p.x);a*=a*(1.+.12*sign(p.x*t_gapAt));p.y+=p_sag*.4*min(a,2.2);}
 vec2 q=vec2(dot(p.xy,RX),dot(p.xy,RY)),c=ringAt(q);float tb=thick(c);
 float d=length(vec3(q-c,p.z))-tb;gQ=vec3(q,p.z);gC=vec3(c,0);gR=tb;gM=0;gL=L0;gW=0.;
 float s=p.x<0.?-1.:1.;bool lf=p.x<0.;float free=1.-p_tuck;
 // foot
 vec3 fc=vec3(s*.37,-(R+T0)-.03+.42*p_tuck+max(0.,s*p_step)*.2,.13*free),k=p-fc;
 part(d,bfEllipsoid(k,vec3(.215,.14,.25)*t_paw*(1.-.45*p_tuck)),.1,p,fc,.2,L0*.62,1);
 // hand
 vec2 rt=(lf?rootL:rootR)*(1.-.22*p_tuck),dr=lf?dirL:dirR;k=p-vec3(rt,.06);float lim=free*(1.-.8*p_sag);rt*=1.-.12*p_sag;k=p-vec3(rt,.06);float g=clamp(dot(k.xy,dr),0.,(.33+.06*clamp(lf?p_handL:p_handR,0.,1.))*lim*t_paw);
 k.xy-=dr*g;part(d,length(k)-(.125+.1*g)*t_paw*(1.-.45*max(p_tuck,p_sag)),.15,p,vec3(rt+dr*g,.06),.15,L0*.62,1);
 if(ACC==2.){vec3 h=vec3((q-topA)*topM,p.z);float u=T0/.42;
  float e=bfEllipsoid(h-vec3(0,.04,0)*u,vec3(.46,.17,.44)*u)*.85;e=min(e,length(h-vec3(.0,.27,.02)*u)-.1*u);part(d,e,.02,h,vec3(0,.02,0),.36,.035,length(h-vec3(0,.27,.02)*u)<.12*u+.03?3:2);}
 else if(ACC==3.){vec3 h=vec3(q-neckA*R,p.z);vec2 tn=vec2(neckA.y,-neckA.x);float al=dot(h.xy,tn),ra=length(vec2(dot(h.xy,neckA),h.z));
  float e=bfBox2(vec2(al,ra-thick(neckA*R)-L0*.4+al*al*2.2),vec2(.15,.06),.055);
  if(dot(q,neckA)<0.)e=9.;vec2 a=RX*neckA.x*R+RY*neckA.y*R;vec3 b=p-vec3(a,T0+L0*.4+.05),b2=b;float sw=p_tilt+.07*sin(uTime*1.4);b.xy*=bfRot(-.3+sw);b.y+=.25;b2.xy*=bfRot(.22+sw*1.3);b2.y+=.2;b2.z+=.03;b.z+=b.y*b.y*.3;
  e=min(e,min(bfBox(b,vec3(.085+.02*max(-b.y,0.),.24,.04),.038),bfBox(b2,vec3(.08,.19,.04),.038))*.9);e=bfMin(e,length(p-vec3(a,T0+L0*.4+.04))-.105,.03);part(d,e,.015,p,vec3(p.xy,0),.2,.03,2);}
 else if(ACC==4.){vec3 h=vec3((q-topA*.86)*topM,p.z-T0*.86-L0*.3);h.yz*=bfRot(.35);float a=atan(h.y,h.x);a=mod(a+.2,1.2566)-.6283;float r=length(h.xy);vec3 b=vec3(r*cos(a)-.15,r*sin(a),h.z);
  part(d,bfEllipsoid(b,vec3(.115,.085,.05))*.85,.015,h,vec3(0,0,-.2),.25,.025,2);part(d,length(h-vec3(0,0,.03))-.075,.01,h,vec3(0,0,-.05),.1,.02,3);}
 else if(ACC==5.){vec3 h=vec3((q-topA*1.04)*topM,p.z-.12);h.y-=.02;float a=abs(h.x);vec3 b=vec3(a-.2,h.y-a*.18,h.z);
  part(d,bfEllipsoid(b,vec3(.2,.075+.42*clamp(a,0.,.3),.1))*.7,.015,h,vec3(0,0,-.1),.25,.025,2);part(d,bfEllipsoid(h-vec3(0,.02,.02),vec3(.075,.085,.1)),.01,h,vec3(0),.1,.025,3);}
 return p_sag>.001?d*.68:d;}
vec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}
// fur chart: seen from the front, the same density over the whole ring, the caps and the limbs
vec2 chart(){vec3 u=normalize(gQ-gC);return gC.xy+u.xy*gR*sqrt(2./(1.12+u.z));}
// colours of the fur at a point: light side, dark side
void paint(vec3 p,vec2 w,int m,out vec3 hi,out vec3 lo,out float frost){
 hi=cA;lo=cB;frost=0.;vec3 h2=cC,l2=mix(cC*.62,cB,.22);float k=0.;
 vec2 q=vec2(dot(p.xy,RX),dot(p.xy,RY));float ang=atan(abs(q.x),q.y),n=texture(uTex,w*.31).b-.5,n2=texture(uTex,w*1.3).b-.5;
 if(m<2){
  if(t_pattern==1.)k=smoothstep(.1,-.1,length((p.xy-vec2(0,-.92))*vec2(.78,1.15))-.44+n2*.12);
  if(t_pattern==2.)k=smoothstep(-.12,.12,cos((ang-PI)*8.+n2*.7)-.05);
  if(t_pattern==3.)k=smoothstep(.12,-.12,ang-GW-.34+n2*.22);
  if(t_pattern==4.)frost=1.;
  if(t_pattern==5.)k=smoothstep(.0,.07,n+.16*n2-.06);
  if(t_pattern<4.)k=mix(k,t_pattern==1.||t_pattern==3.?1.:0.,smoothstep(.3,.6,gW+n2*.35));
  hi=mix(hi,h2,k);lo=mix(lo,l2,k);
  if(t_blush>.5){vec2 f=vec2(abs(p.x)-t_gap-.2,p.y+.86);float b=exp(-dot(f*vec2(1.,1.3),f)*70.)*.6*step(0.,p.z);vec3 pk=mix(vec3(1.,.45,.5),cA,.15);hi=mix(hi,pk,b);lo=mix(lo,pk*.85,b);}
 }else{hi=m==2?dye:dye2;
  if(m==2&&ACC==3.)hi=mix(hi,dye2,step(.35,sin(p.y*34.+p.x*9.)));lo=hi*.6;}
}
vec3 lit(vec3 n,vec3 v,vec3 hi,vec3 lo,float h,float ao,float edge){
 vec3 l1=normalize(vec3(-.45,.85,.6)),l2=normalize(vec3(.9,.1,.35));float w=clamp((dot(n,l1)+.5)/1.5,0.,1.);
 vec3 c=mix(lo,mix(hi,vec3(1.),.12*h*w),clamp(w*1.2-.06,0.,1.));c*=mix(.58,1.2,h)*(.72+.46*w)*mix(.62,1.,ao)+.04;
 float rim=pow(1.-max(0.,dot(n,v)),2.6);c+=mix(hi,vec3(1.),.45)*rim*(.26+.2*h)*edge;c+=hi*max(0.,dot(n,l2))*.13;return c;}
float box1(vec3 d,vec3 c,float s){return smoothstep(s,s+.05,dot(d,normalize(c)));}
vec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}
// a point on the front of the ring, and its outward direction
vec3 onRing(vec2 f,float lift,out vec3 n){vec2 q=vec2(dot(f,RX),dot(f,RY)),c=ringAt(q);float t=thick(c);vec2 l=q-c;l*=min(1.,.8*t/max(length(l),1e-4));n=vec3(l,sqrt(t*t-dot(l,l)))/t;n.xy=RX*n.x+RY*n.y;return vec3(f,0.)+vec3(0,0,n.z*t)+n*lift;}
// eyes, mouth and glasses, on small planes that touch the fur. Returns premultiplied colour; shade is the dark around them
vec4 face(vec3 ro,vec3 rd,float px,float big,out float near,out float depth){
 vec4 o=vec4(0);near=9.;depth=0.;vec2 look=vec2(uGaze.x*.17,uGaze.y*.115);float lift=.02+min(L0,.1)*.42;float gz=t_eyeSize*big;
 float y0=-.79+.02*(t_eyeSize-1.);
 for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 at=vec2(s*t_gap*(1.+.25*(big-1.)),y0)+look;at.x*=1.-.12*abs(uGaze.x)*step(0.,s*uGaze.x);
  vec3 n;vec3 c=onRing(at,lift,n);n=normalize(n*vec3(.9,.45,1.));float dn=dot(rd,n);if(dn>-.15)continue;float t=dot(c-ro,n)/dn;depth=max(depth,t);
  vec3 ux=normalize(cross(vec3(0,1,0),n)),uy=cross(n,ux),v=ro+rd*t-c;vec2 g=vec2(dot(v,ux),dot(v,uy));if(dot(g,g)>.12)continue;
  float joy=max(p_joy,s>0.?p_wink:0.),rest=p_rest*(1.-joy);
  vec2 r=t_eye==1.?vec2(.084,.088):t_eye==2.?vec2(.058,.112):t_eye==3.?vec2(.108,.118):t_eye==4.?vec2(.1,.1):vec2(.074,.098);
  r*=gz*(1.+.24*p_wide+.04*p_worry);r.y*=1.+.35*p_sag;vec2 h=g*bfRot(-s*p_worry*.4);float e=bfEllipse(h,r);
  float lid=r.y*(2.05*p_open-1.);float slant=p_focus*.35*s*h.x-p_worry*.55*s*h.x;e=max(e,h.y-lid+slant-.0);
  float line=length(vec2(max(abs(g.x)-r.x*.85,0.),g.y+r.y*.25+g.x*g.x*1.5))-.014*big;e=mix(e,min(e,line),smoothstep(.3,.1,p_open));
  float ar=.082*gz,th=.025*big;e=mix(e,bfArc(g+vec2(0,ar*.62),ar,1.)-th,joy);e=mix(e,bfArc(g-vec2(0,ar*.5),ar,-1.)-th,rest);
  if(p_worry>.05){vec2 q=g-vec2(-s*.01,r.y+.055*big);q.y+=s*q.x*.5;e=min(e,length(vec2(max(abs(q.x)-.05*big,0.),q.y))-.0165*big*p_worry);}
  near=min(near,e);float a=1.-smoothstep(-px,px,e);if(a<=0.)continue;
  vec2 b=h/r;float bb=min(dot(b,b),.98);vec3 m=normalize(ux*b.x+uy*b.y+n*sqrt(1.-bb)*1.15);vec3 mw=toWorld(m),dw=toWorld(rd),rf=reflect(dw,mw);
  float fr=pow(1.-max(0.,dot(mw,-dw)),3.);vec3 k=cInk*.8;float full=(1.-joy)*(1.-rest);
  if(t_eye==3.){float ir=length(b-look*vec2(1.6,1.6)-vec2(0,-.05));vec3 iris=mix(cC,cA,.25)*(.55-.5*b.y);k=mix(k,iris,full*.85*smoothstep(.82,.72,ir)*smoothstep(.42,.52,ir));}
  if(t_eye==4.){float ir=length(b);vec3 bt=mix(cInk,dye,.0)+.06;k=bt+.16*smoothstep(.1,.0,abs(ir-.74))*(.5+b.y);vec2 ho=abs(b)-.24;k=mix(k,cC*.95,full*smoothstep(.12,.07,length(ho)));k+=.05;}
  k+=vec3(.55,.6,.75)*fr*.55+vec3(.3,.33,.42)*smoothstep(-.2,-1.,b.y)*.35*full;k+=.35*box1(rf,vec3(.9,.2,.5),.93);
  float hr=t_eye==4.?.0:1.;vec2 hp=b-vec2(-.26,.4)-look*vec2(1.2,1.);k=mix(k,vec3(1.),full*hr*(1.-smoothstep(-px*9.,px*9.,length(hp*r/gz)*11.-.27*(1.+.25*p_wide))));
  k+=full*hr*.55*smoothstep(.16,.06,length(b-vec2(.34,-.42)-look));if(t_eye==4.)k+=full*.45*smoothstep(.3,.0,length(b-vec2(-.4,.5)));
  o=over(vec4(k*a,a),o);}
 {vec2 at=vec2(0.,y0-.125*max(1.,.8*gz))+look*.8;vec3 n;vec3 c=onRing(at,lift,n);n=normalize(n*vec3(1.,.5,1.));float t=dot(c-ro,n)/dot(rd,n);vec3 v=ro+rd*t-c;vec2 g=v.xy;
  float sm=max(p_smile,0.);float e=9.;if(sm>.02)e=bfArc(g-vec2(0,.05),.06*sqrt(big),-1.)-.0185*sm*big;
  if(p_smile<-.02)e=bfArc(g+vec2(0,.075),.06*sqrt(big),1.)+.0165*p_smile*big;
  if(p_mouth>.03){vec2 r=vec2(.026+.022*p_mouth,.012+.052*p_mouth)*big;e=min(e,bfEllipse(g-vec2(0,-.012),r));}
  near=min(near,e+.02);float a=1.-smoothstep(-px,px,e);vec3 k=mix(cInk*.8,vec3(.85,.3,.38),smoothstep(.2,.9,p_mouth)*smoothstep(-.005,-.04,g.y)*.8);o=over(vec4(k*a,a),o);}
 if(ACC==1.){float r=.165*max(1.,gz*.95),gp=max(t_gap,r+.03);for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 n;vec3 c=onRing(vec2(s*gp,y0)+look*.45,lift+.075,n);n=normalize(vec3(s*.12,.12,1.));float t=dot(c-ro,n)/dot(rd,n);vec3 v=ro+rd*t-c;vec2 g=v.xy;
   float l=length(g),w=.021*big,e=abs(l-r)-w;float br=max(abs(g.y-.03+g.x*g.x*.0)-w*.8,max(-s*g.x-gp-.0,s*g.x+r));e=min(e,br);
   float tm=max(abs(g.y-.03)-w*.8,max(s*g.x-r-.13,r-s*g.x));e=min(e,tm);
   float gl=(1.-smoothstep(-px,px,l-r))*(.07+.16*smoothstep(.02,.0,abs(g.x+g.y*.55+.03)-.028));o=over(vec4(vec3(gl),gl),o);
   float a=1.-smoothstep(-px,px,e);float nn=clamp((l-r)/w,-1.,1.);float up=dot(g/max(l,1e-3),normalize(vec2(-.5,.85)))*nn;vec3 k=mix(dye*.22,cInk,.5)+.75*pow(max(0.,up),4.)+.1*(1.-nn*nn);o=over(vec4(k*a,a),o);near=min(near,e+.012);}}
 return o;}
vec4 character(vec2 uv){
 float px=uPx*VIEW;T0=t_thick;ACC=t_acc;L0=max(t_fur,min(.085,px*1.9))*(1.+p_puff);
 // the ends never touch at rest, however thick and furry she is
 GW=max(t_gapw,asin(min(.95,(T0*(1.+max(t_taper,0.))+t_fur+.05)/R)));HG=clamp(mix(GW+p_gapw,0.,p_close),0.,2.2);gapS=vec2(sin(HG),cos(HG));
 // the gap never reaches a hand: when it opens wide, the ring turns to keep it on top
 float lim=max(.25,1.8-HG),ga=clamp(t_gapAt+p_ring,-lim,lim);RX=vec2(cos(ga),-sin(ga));RY=vec2(sin(ga),cos(ga));
 float o=R+T0-.06;rootL=vec2(-o,-.06);rootR=vec2(o,-.06);float al=.42+p_handL*2.15,ar=.42+p_handR*2.15;dirL=vec2(-sin(al),-cos(al));dirR=vec2(sin(ar),-cos(ar));
 float sd=t_gapAt<0.?1.:-1.;float b=sd*(GW+.36);topA=vec2(sin(b),cos(b))*(R+T0+L0*.4);topM=mat2(cos(b),-sin(b),sin(b),cos(b));b=sd*(GW+.92);neckA=vec2(sin(b),cos(b));
 vec3 D[4]=vec3[4](vec3(.96,.7,.22),vec3(.93,.34,.34),vec3(.16,.62,.66),vec3(.95,.86,.72));int di=int(t_dye);dye=D[di];if(distance(dye,cA)<.5)dye=D[(di+1)%4];if(distance(dye,cA)<.5)dye=D[(di+2)%4];dye2=ACC==4.?(di==0?D[3]:D[0]):ACC==5.?dye*.82:D[3];if(ACC!=4.&&ACC!=5.&&distance(dye,dye2)<.1)dye2=D[1];
 vec3 w0=vec3(0,.05,7.6),w1=normalize(vec3(uv*VIEW-vec2(0,.05),-7.6)),P=vec3(p_x,p_y,0);
 // tall ones jump less, so nothing leaves the stage
 float up=1.42+R+T0+L0+(ACC==2.?.45:ACC==5.?.5:0.),room=max(.08,2.13-(up*(1.-p_squash*.2)-1.42));P.y=min(P.y*min(1.,room/.5),room);
 vec3 ro=linB(linA(w0-P-FOOT)+FOOT),rd=normalize(linB(linA(w1)));
 float z=dot(-ro,rd)-1.35,d,end=z+2.7,best=9.,bz=z;bool hit=false,small=px>L0*.6;float shell=small?L0*.5:0.;
 // nothing near this ray
 vec3 mid=ro+rd*(z+1.35);if(length(mid)>2.1)return vec4(0);
 for(int i=0;i<44;i++){d=map(ro+rd*z);float e=small?d-shell:d-gL;if(e<best){best=e;bz=z;}if(e<.003){hit=true;break;}z+=e*.93+.001;if(z>end)break;}
 float big=1.+.5*smoothstep(.02,.07,px);
 if(!hit&&(!small||best>px))return vec4(0);
 if(!hit)z=bz;
 vec3 p=ro+rd*z;vec3 n0=nor(p);d=map(p);int m0=gM;float len=gL;vec2 w=chart();vec3 n=toWorld(n0),v=-toWorld(rd);v=-w1;
 vec3 hi,lo;float frost;paint(p,w,m0,hi,lo,frost);
 float ao=clamp(map(p+n0*.26+vec3(0,.04,0))/(.26+(small?shell:len)),0.,1.);
 float near,fz;vec4 fc=face(ro,rd,px,big,near,fz);vec4 acc=vec4(0);
 if(small){vec3 c=lit(n,v,mix(hi,cC,frost*.45),lo,.72,ao,m0>1?.3:1.);c*=.93+.14*texture(uTex,w*.5).b;float a=hit?1.:1.-smoothstep(-px*.3,px,best);acc=vec4(c*a,a);}
 else{
  // strands never get thinner than about two pixels, so she looks furry at every size
  float coarse=px*2./.0167/t_strand,dens=.83/t_strand/max(1.,coarse);dens=max(dens,t_curl>.5?.6:.3);if(m0>1)dens=1.1;float lod=max(0.,log2(px*dens*512.)-.15),soft=.05+.06*lod;
  float cs=max(.24,dot(-rd,n0)),st=len/cs/(cs>.6?15.:19.);float trim=mix(.32,1.,smoothstep(.0,.11,near));
  mat2 toRing=mat2(RX.x,RY.x,RX.y,RY.y);vec3 gv=linB(vec3(0,-1,0));vec2 gvR=toRing*gv.xy;
  float cn=texture(uTex,w*.37+.3).b*12.;vec2 comb=vec2(cos(cn),sin(cn))*.38;
  float gust=p_wind*(.5+.5*sin(uTime*.7+p.x*1.3));vec2 br=vec2(sin(uTime*2.1+p.x*3.4+p.y*2.),.4*cos(uTime*1.7+p.y*4.))*.42*gust+vec2(.35*gust,0.);
  z+=st*(bfHash(gl_FragCoord.xy)*.6);
  for(int i=0;i<44;i++){vec3 s=ro+rd*z;d=map(s);float ln=gL*(gM==0?trim:1.);if(d>gL*1.25){z+=max(st,(d-gL)*.93);if(z>end)break;continue;}bool ring=gM==0||(ACC!=3.&&gM>1);
   float h=clamp(d/ln,0.,1.);bool solid=d<.006;vec2 cw=chart();vec2 sway=(ring?gvR*.5+comb+toRing*br:gv.xy*.5+comb+br)*(1.-.8*t_curl);
   vec4 f=textureLod(uTex,(cw-sway*h*h*ln*.9)*dens,lod);float st2=mix(f.r*(.66+.62*f.b),f.a*.86+f.r*.16,gM==0||gM==1?t_curl:0.);if(gM>1)st2=.35+.6*f.r;
   float cov=solid?1.:smoothstep(h-soft,h+soft+.05,st2);
   if(d<=ln&&cov>.01){float hh=mix(pow(h,.75),.72,.7*smoothstep(.8,2.4,coarse));vec3 c=lit(n,v,mix(hi,cC,frost*mix(smoothstep(.3,.75,h),.42,.6*smoothstep(.8,2.4,coarse))),lo,hh,ao,m0>1?.3:1.);c*=.93+.13*f.g+.1*(f.b-.5);
    if(t_curl>.5&&gM<2)c*=.78+.4*f.a;float a=cov*(solid?1.:.85);acc.rgb+=(1.-acc.a)*a*c;acc.a+=(1.-acc.a)*a;}
   if(acc.a>.97||solid)break;z+=st;}
  if(acc.a>.93)acc/=acc.a;
 }
 // the face sits in the fur: dark around it, hidden by a hand that passes in front
 float front=smoothstep(.34,.2,fz-bz);
 acc.rgb*=1.-.2*exp(-max(near,0.)*26.)*front;fc*=front*step(.5,acc.a);acc=over(fc,acc);
 vec3 col=acc.rgb*(1.+.1*p_glow);float g=dot(col,vec3(.3,.59,.11));col=mix(col,vec3(g)*vec3(.92,.94,1.)*.92+.04*acc.a,p_dim*.72);
 return vec4(min(col,vec3(acc.a)),acc.a);}
`;

/** One tile of fur. R strand height, G strand id, B soft clumps, A curls. */
function furTile(T: number): Uint8Array {
  const px = new Uint8Array(T * T * 4), fract = (v: number) => v - Math.floor(v);
  const rnd = (x: number, y: number, k: number) => fract(Math.sin(x * 127.1 + y * 311.7 + k * 74.7) * 43758.5453);
  const N = 74, c = T / N, r = c * 0.98, best = new Float32Array(T * T);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const cx = (i + rnd(i, j, 1)) * c, cy = (j + rnd(i, j, 2)) * c, h = 0.52 + 0.48 * rnd(i, j, 3), id = rnd(i, j, 4) * 255;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const v = h * (1 - Math.hypot(x - cx, y - cy) / r); if (v <= 0) continue;
      const o = ((y + T) % T) * T + ((x + T) % T);
      if (v > best[o]!) { best[o] = v; px[o * 4] = Math.min(255, v * 290); px[o * 4 + 1] = id; }
    }
  }
  const table = (n: number, k: number) => Float32Array.from({ length: n * n }, (_, i) => rnd(i % n, floor(i / n), k));
  const noise = (u: number, v: number, n: number, k: Float32Array) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), g = (p: number, q: number) => k[(q % n) * n + (p % n)]!; return (g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t; };
  const M = 11, n6 = table(6, 7), n13 = table(13, 8), c1 = table(M, 11), c2 = table(M, 12), c3 = table(M, 13), c4 = table(M, 14);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const u = x / T, v = y / T, o = (y * T + x) * 4;
    px[o + 2] = 255 * (0.6 * noise(u, v, 6, n6) + 0.4 * noise(u, v, 13, n13));
    const gx = u * M, gy = v * M, i = Math.floor(gx), j = Math.floor(gy); let d = 9, dx = 0, dy = 0, id = 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const m = ((j + b + M) % M) * M + ((i + a + M) % M), ex = i + a + 0.2 + 0.6 * c1[m]! - gx, ey = j + b + 0.2 + 0.6 * c2[m]! - gy, e = ex * ex + ey * ey; if (e < d) { d = e; dx = ex; dy = ey; id = m; } }
    if (d > 0.8) { px[o + 3] = 0; continue; }
    const an = Math.atan2(dy, dx) + c3[id]! * 6.3, sp = c4[id]! > 0.5 ? 1 : -1;
    px[o + 3] = 255 * Math.max(0, (1 - d * 1.25) * (0.68 + 0.32 * Math.cos(an * sp + Math.sqrt(d) * 15)));
  }
  return px;
}

const { sin, cos, exp, abs, max, min, PI, floor } = Math;
const RAD = PI / 180, TAU = PI * 2;
const ramp = (k: number) => { const v = min(1, max(0, k)); return v * v * (3 - 2 * v); };
const hop = (t: number, at: number, len: number) => (t < at || t > at + len ? 0 : sin(((t - at) / len) * PI));
/** Heavy landing: a slow wobble that dies soon. */
const settle = (t: number, at: number) => (t < at ? 0 : exp(-(t - at) * 4.5) * cos((t - at) * 13) * ramp((t - at) * 14));
const breath = (time: number, e: number): Pose => ({ squash: sin(time * 1.6) * 0.07 * e, wind: 0.5 });
const DYES = ['#f5b338', '#ed5757', '#299ea8', '#f2dbb8'];
const far = (x: string, y: string) => { const p = toRgb(x), q = toRgb(y); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };

export const ronda = defineCharacter({
  id: 'ronda',
  name: 'Ronda',
  material: 'plush',
  shader,
  texture: { size: 512, pixels: furTile },
  palettes: [
    { name: 'grape', a: '#9b8cff', b: '#5a45c9', c: '#efe6ff', ink: '#121117', accent: '#5f49d6', glow: '#b9aeff', surface: { light: '#f4f2ff', dark: '#110e22' } },
    { name: 'amber', a: '#ffc04d', b: '#cf7a12', c: '#fff1d2', ink: '#17110b', accent: '#a65f06', glow: '#ffd68a', surface: { light: '#fff8ea', dark: '#1b1206' } },
    { name: 'meadow', a: '#5fdd93', b: '#1c8a50', c: '#eefbd8', ink: '#0d1512', accent: '#16784a', glow: '#9af0bd', surface: { light: '#eefbf3', dark: '#08180f' } },
    { name: 'blossom', a: '#ff9cc6', b: '#cf4585', c: '#ffeef2', ink: '#1a0f16', accent: '#bf3374', glow: '#ffc0da', surface: { light: '#fff2f7', dark: '#1e0b15' } },
    { name: 'sky', a: '#7cc4ff', b: '#2a71cc', c: '#f2f8ff', ink: '#0d121c', accent: '#2164ba', glow: '#a9d8ff', surface: { light: '#eff7ff', dark: '#081321' } },
    { name: 'brick', a: '#ff8463', b: '#bb3a24', c: '#ffe2c2', ink: '#190d0b', accent: '#b23a22', glow: '#ffae96', surface: { light: '#fff3ee', dark: '#1e0c08' } },
    { name: 'cream', a: '#fff3dd', b: '#c9a679', c: '#b9835a', ink: '#1b1512', accent: '#8d6233', glow: '#fff0d2', surface: { light: '#fbf6ee', dark: '#191410' } },
    { name: 'cocoa', a: '#b98563', b: '#643c26', c: '#f6dcb8', ink: '#120c09', accent: '#7f4c2e', glow: '#d9ab8a', surface: { light: '#f9f3ee', dark: '#17100b' } },
    { name: 'lagoon', a: '#4fd6cf', b: '#11808c', c: '#ffe9c9', ink: '#0b1416', accent: '#0d737e', glow: '#8ff0ea', surface: { light: '#ecfaf9', dark: '#06181a' } },
    { name: 'storm', a: '#98a5bd', b: '#4b5874', c: '#f1f4fa', ink: '#0f1118', accent: '#4c5b7d', glow: '#c2cde2', surface: { light: '#f3f5f9', dark: '#0f131b' } },
    { name: 'coal', a: '#7c7896', b: '#35324d', c: '#ffcf6b', ink: '#07070b', accent: '#514d78', glow: '#8f8ab5', surface: { light: '#f3f2f7', dark: '#1c1b29' } },
    { name: 'lemon', a: '#fff07a', b: '#cfa41c', c: '#ffb066', ink: '#17140a', accent: '#857000', glow: '#fff5a8', surface: { light: '#fffce8', dark: '#1a1705' } },
  ],
  traits: {
    thick: { range: [0.35, 0.47] },
    taper: { range: [-0.14, 0.13] },
    gapw: { range: [0.6, 0.86] },
    gapAt: { choices: [0.7, -0.7, 0.35, -0.35, 1.05, -1.05], labels: { 0.7: 'right', [-0.7]: 'left', 0.35: 'top right', [-0.35]: 'top left', 1.05: 'far right', [-1.05]: 'far left' } },
    fur: { choices: [0.13, 0.05, 0.1, 0.17], labels: { 0.05: 'velvet', 0.1: 'plush', 0.13: 'fluffy', 0.17: 'shaggy' } },
    strand: { range: [0.95, 1.35] },
    curl: { choices: [0, 0, 0, 1], labels: { 0: 'straight', 1: 'curly' } },
    pattern: { choices: [0, 1, 0, 2, 3, 4, 5], labels: { 0: 'plain', 1: 'pale face', 2: 'stripes', 3: 'dipped ends', 4: 'frosted tips', 5: 'patches' } },
    eye: { choices: [0, 1, 2, 3, 0, 4], labels: { 0: 'oval', 1: 'round', 2: 'tall', 3: 'big', 4: 'buttons' } },
    eyeSize: { range: [0.95, 1.2] },
    gap: { range: [0.17, 0.25] },
    paw: { range: [0.9, 1.18] },
    blush: { choices: [0, 1, 0], labels: { 0: 'none', 1: 'blush' } },
    acc: { choices: [0, 0, 0, 0, 0, 1, 2, 3, 4, 5], labels: { 0: 'none', 1: 'glasses', 2: 'beret', 3: 'scarf', 4: 'flower', 5: 'bow' } },
    dye: { choices: [0, 1, 2, 3], labels: { 0: 'gold', 1: 'coral', 2: 'teal', 3: 'cream' } },
  },
  presets: {
    original: { palette: 'grape', traits: { thick: 0.42, taper: 0, gapw: 0.62, gapAt: 0.7, fur: 0.13, strand: 1, curl: 0, pattern: 0, eye: 0, eyeSize: 1, gap: 0.2, paw: 1, blush: 0, acc: 0, dye: 0 } },
    sheep: { palette: 'cream', traits: { thick: 0.44, taper: 0.08, gapw: 0.66, gapAt: -0.35, fur: 0.14, strand: 1.1, curl: 1, pattern: 3, eye: 1, eyeSize: 1.05, gap: 0.2, paw: 0.95, blush: 1, acc: 0, dye: 1 } },
    yeti: { palette: 'sky', traits: { thick: 0.42, taper: -0.1, gapw: 0.74, gapAt: 0.7, fur: 0.2, strand: 1.4, curl: 0, pattern: 4, eye: 3, eyeSize: 1.05, gap: 0.21, paw: 1.18, blush: 0, acc: 0, dye: 3 } },
    librarian: { palette: 'meadow', traits: { thick: 0.38, taper: 0, gapw: 0.6, gapAt: 0.7, fur: 0.07, strand: 1, curl: 0, pattern: 0, eye: 0, eyeSize: 0.95, gap: 0.2, paw: 0.95, blush: 0, acc: 1, dye: 3 } },
    bumble: { palette: 'amber', traits: { thick: 0.47, taper: 0.1, gapw: 0.66, gapAt: 1.05, fur: 0.095, strand: 1.1, curl: 0, pattern: 2, eye: 1, eyeSize: 1.15, gap: 0.22, paw: 1.05, blush: 1, acc: 0, dye: 3 } },
    painter: { palette: 'blossom', traits: { thick: 0.4, taper: 0.06, gapw: 0.7, gapAt: 0.7, fur: 0.045, strand: 0.95, curl: 0, pattern: 1, eye: 2, eyeSize: 1.05, gap: 0.18, paw: 1, blush: 1, acc: 2, dye: 2 } },
    rag: { palette: 'cocoa', traits: { thick: 0.36, taper: -0.12, gapw: 0.78, gapAt: -0.7, fur: 0.11, strand: 1.35, curl: 0, pattern: 5, eye: 4, eyeSize: 1.1, gap: 0.22, paw: 1.1, blush: 0, acc: 3, dye: 1 } },
  },
  params: { ring: 0, gapw: 0, close: 0, roll: 0, handL: 0, handR: 0, step: 0, tuck: 0, sag: 0, puff: 0, wind: 0.5, smile: 0, focus: 0 },
  angles: ['ring', 'roll'],
  transition: { seconds: 0.75 },
  poster: { thinking: 1.3, working: 0.42, waiting: 0.45, done: 3.4, failed: 3, speaking: 0.7 },
  activities: {
    // Breathes and sways, a light breeze in the fur. The ends of the ring open and close a little, like breathing out.
    idle: (_t, { time, energy }) => ({ ...breath(time, energy), tilt: sin(time * 0.75) * 0.045 * energy, gapw: sin(time * 0.6 + 1) * 0.05, handL: 0.05 + sin(time * 1.1) * 0.05, handR: 0.05 - sin(time * 1.1 + 0.6) * 0.05, wind: 0.6 }),
    // Leans in with a hand up at her side, like a cupped ear.
    listening: (_t, { time, traits }) => { const s = (traits.gapAt ?? 1) < 0 ? -1 : 1, up = 0.78 + sin(time * 2.2) * 0.05; return { ...breath(time, 0.5), tilt: 0.17 * s + sin(time * 1.1) * 0.02, x: -0.05 * s, nod: 0.12, wide: 0.4, ring: 0.12 * s, gapw: 0.08, handR: s > 0 ? up : 0, handL: s < 0 ? up : 0, lookX: 0.15 * s, lookY: 0.1 }; },
    // The gap travels along the top, side to side. The face stays and the eyes follow it. What she wears never crosses her face.
    thinking: (t, { time, traits }) => { const side = (traits.gapAt ?? 1) < 0 ? 1 : -1, k = sin(t * 0.95 + 0.2), at = side * ((traits.acc ?? 0) > 1 ? k * 0.66 - 0.42 : k * 1.12); return { ...breath(time, 0.6), ring: at - (traits.gapAt ?? 0), lookX: sin(at) * 0.85, lookY: 0.55 + 0.4 * cos(at), nod: -0.1, tilt: side * sin(t * 0.95 - 0.35) * 0.05, handL: 0.1, handR: 0.1, wind: 0.3 }; },
    speaking: (_t, { time, voice, energy }) => ({ mouth: voice, smile: 0.35 * (1 - voice), squash: 0.05 - voice * 0.24 * energy, gapw: voice * 0.13, tilt: sin(time * 2.1) * 0.06, nod: sin(time * 3.3) * 0.05, handL: 0.5 + sin(time * 3) * 0.3, handR: 0.4 + sin(time * 2.3 + 2) * 0.32, wind: 0.5 }),
    // Rolls like a wheel: one full turn to the right, one back, with a wind-up before each.
    working: (t) => {
      const P = 1.05, n = floor(t / P), k = t / P - n, dir = n % 2 ? -1 : 1;
      const e = ramp((k - 0.14) / 0.74), wind = sin(ramp(k / 0.2) * PI) * 0.16, land = sin(ramp((k - 0.84) / 0.16) * PI);
      return { roll: dir * (e * TAU - wind), x: dir * (e - 0.5) * 0.66, tuck: 0.85, squash: 0.28 * land + wind * 0.8 - 0.12 * sin(e * PI), y: 0.05 * sin(e * PI) - 0.1, open: 0.74, focus: 1, lookX: dir * 0.35, lookY: -0.2, wind: 1 };
    },
    // Hop, hop, and a wave. The gap opens wide: there is a place for you.
    waiting: (t, { time }) => {
      const c = t % 1.9, j = hop(c, 0.1, 0.36) + hop(c, 0.52, 0.34) * 0.8, land = settle(c, 0.46) * 0.35 + settle(c, 0.86);
      return { gapw: 0.42 + 0.1 * j, y: j * 0.27, squash: -0.22 * j + 0.4 * land, handR: 0.95 + sin(t * 9) * 0.2, handL: 0.12 + 0.4 * j, wide: 0.35, smile: 1, tilt: -0.06 + sin(time * 2.4) * 0.04, lookY: 0.05, puff: 0.12 * j, step: 0 };
    },
    // The ring closes into a full circle. Jump, both hands up, then she rests, whole.
    done: (t, { time }) => {
      const j = hop(t, 0.5, 0.62) + hop(t, 1.22, 0.34) * 0.3, calm = ramp((t - 2.6) / 1.4), late = settle(t, 1.12);
      return { close: 1, joy: 1, smile: 1, y: j * 0.5, squash: -0.3 * j + 0.75 * late + 0.25 * sin(ramp(t / 0.5) * PI) * (t < 0.5 ? 1 : 0) + sin(time * 1.6) * 0.06 * calm, handL: 0.95 - calm * 0.12 + sin(t * 7) * 0.12 * (1 - calm), handR: 0.95 - calm * 0.12 - sin(t * 7) * 0.12 * (1 - calm), puff: 0.25 * exp(-max(0, t - 1.1) * 2) * ramp(t), glow: 1 - 0.5 * calm, tilt: sin(time * 1.1) * 0.03 * calm };
    },
    // A tired noodle.
    failed: (_t, { time, traits }) => ({ sag: 0.95 + sin(time * 1.1) * 0.03, gapw: 1.45 - (traits.gapw ?? 0.6), ring: -(traits.gapAt ?? 0) * 0.62, tuck: 0.2, tilt: 0.03 * sin(time * 0.6), dim: 0.85, worry: 1, smile: -0.8, lookY: -0.35, nod: 0.14, handL: -0.1, handR: -0.1, puff: -0.25, wind: 0.1, open: 0.85 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, smile: 1, squash: sin(time * 4.6) * 0.1, tilt: sin(time * 2.3) * 0.08, handL: 0.3 + sin(time * 4.6) * 0.1, handR: 0.3 - sin(time * 4.6) * 0.1, puff: 0.12, glow: 0.3 }),
    curious: (_t, { time, traits }) => { const s = (traits.gapAt ?? 1) < 0 ? -1 : 1; return { tilt: 0.19 * s, wide: 0.55, ring: 0.2 * s * sin(time * 1.2), gapw: 0.12, lookX: (0.3 + sin(time * 1.1) * 0.2) * s, lookY: 0.25, step: 0.3 * s }; },
    worried: (_t, { time }) => ({ worry: 1, smile: -1, gapw: -0.1, squash: 0.2, x: sin(time * 19) * 0.007, nod: 0.08, handL: 0.22, handR: 0.22, lookX: sin(time * 1.9) * 0.3, lookY: -0.15, dim: 0.15, puff: -0.15 }),
    surprised: (t) => ({ wide: 1, mouth: 0.7, puff: 0.75, squash: -0.35 - 0.35 * exp(-t * 3.5) * cos(t * 12), y: 0.12 * exp(-t * 3), gapw: 0.2, handL: 0.6, handR: 0.6 }),
    sleepy: (_t, { time }) => ({ rest: 1, squash: 0.28 + sin(time * 1) * 0.12, tilt: 0.11 + sin(time * 0.5) * 0.03, nod: 0.12, gapw: 0.1 + sin(time * 1) * 0.05, dim: 0.12, puff: -0.08, wind: -0.3 }),
  },
  gestures: {
    nod: { seconds: 1.1, pose: (k) => { const e = sin(k * PI * 4) * (1 - k); return { nod: e * 0.42, squash: e * 0.35, lookY: -e * 0.4 }; } },
    wave: { seconds: 1.9, pose: (k) => { const e = sin(k * PI) ** 0.6; return { handR: e * (0.92 + sin(k * PI * 8) * 0.22), tilt: -e * 0.1, smile: e, joy: min(1, e * 1.3), gapw: e * 0.12 }; } },
    celebrate: { seconds: 2.1, pose: (k) => { const e = sin(k * PI), j = abs(sin(k * PI * 3)) * e, spin = ramp((k - 0.3) / 0.42) * TAU; return { y: j * 0.42, squash: -j * 0.3 + (1 - abs(sin(k * PI * 3))) * 0.35 * e, roll: spin, joy: min(1, e * 2), smile: min(1, e * 2), tuck: 0.85 * sin(ramp((k - 0.24) / 0.54) * PI), handL: e, handR: e, puff: e * 0.3, glow: e }; } },
  },
  still({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }) {
    const on = (x: Activity) => activity === x, fail = on('failed'), done = on('done'), wait = on('waiting'), work = on('working'), think = on('thinking'), hear = on('listening'), talk = on('speaking');
    const joy = done || feeling === 'happy', rest = feeling === 'sleepy', worry = fail || feeling === 'worried', wow = feeling === 'surprised', wide = wow || wait || hear || feeling === 'curious';
    const f = (v: number) => (Math.round(v * 10) / 10).toString(), grey = (x: string) => (fail ? mix(x, '#9aa0ae', 0.62) : x);
    const A = grey(a), B = grey(b), C = grey(c), s = t.gapAt! < 0 ? -1 : 1, S = 28.1, R = 0.86 * S;
    const fur = t.fur! * (wow ? 1.6 : 1), W = (t.thick! + fur * 0.55) * S, id = (n: string) => `${uid}${n}`;
    const gw = max(t.gapw!, Math.asin(min(0.95, (t.thick! * (1 + max(t.taper!, 0)) + fur + 0.05) / 0.86))), g = done ? 0 : gw + (wait ? 0.42 : fail ? 0.6 : 0) + (tiny ? 0.16 : 0), lim = max(0.25, 1.8 - g);
    const at = max(-lim, min(lim, think ? (t.acc! > 1 ? -0.2 : -0.95) * s : fail ? t.gapAt! * 0.25 : t.gapAt! + (hear ? 0.12 * s : 0)));
    const P = (ang: number, r = R): [number, number] => [50 + sin(ang) * r, 50 - cos(ang) * r], pt = (ang: number, r = R) => P(ang, r).map(f).join(' ');
    const arc = (from: number, to: number, r = R) => `M${pt(from, r)}A${f(r)} ${f(r)} 0 ${to - from > PI ? 1 : 0} 1 ${pt(to, r)}`;
    const ring = done ? `M50 ${f(50 - R)}A${f(R)} ${f(R)} 0 1 1 49.9 ${f(50 - R)}Z` : arc(at + g, at + TAU - g);
    const path = (d: string, stroke: string, w: number, x = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${f(w)}" stroke-linecap="round" ${x}/>`;
    const main = `url(#${id('a')})`, pat = t.pattern!, sock = pat === 1 || pat === 3 ? C : B;
    let out = `<defs><linearGradient id="${id('a')}" gradientUnits="userSpaceOnUse" x1="38" y1="10" x2="62" y2="92"><stop offset="0" stop-color="${mix(A, '#ffffff', 0.12)}"/><stop offset=".45" stop-color="${A}"/><stop offset="1" stop-color="${mix(A, B, 0.62)}"/></linearGradient><radialGradient id="${id('b')}" gradientUnits="userSpaceOnUse" cx="50" cy="76" r="22"><stop offset=".55" stop-color="${C}"/><stop offset="1" stop-color="${C}" stop-opacity="0"/></radialGradient></defs>`;
    // hands and feet first, the ring on top
    const o = R + t.thick! * S - 1.5, paw = t.paw!, hand = (e: number, up: number) => { const an = 0.42 + up * 2.15, x = 50 + e * o, y = 52; return `M${f(x)} ${y}l${f(e * sin(an) * 9.5 * paw)} ${f(cos(an) * 9.5 * paw)}`; };
    const lift = (e: number) => (done ? 0.95 : wait ? (e > 0 ? 1 : 0.15) : hear ? (e === s ? 0.8 : 0) : talk ? (e > 0 ? 0.65 : 0.45) : wow ? 0.65 : joy ? 0.35 : 0);
    let limbs = '';
    if (!work) for (const e of [-1, 1]) { limbs += path(hand(e, lift(e)), sock === B ? mix(A, B, 0.5) : sock, 8.4 * paw); limbs += `<ellipse cx="${f(50 + e * 11)}" cy="${f(50 + (0.86 + t.thick!) * S)}" rx="${f(7 * paw)}" ry="${f(4.8 * paw)}" fill="${sock === B ? mix(A, B, 0.7) : sock}"/>`; }
    out += limbs;
    let body = '';
    if (!tiny) { // the woolly outline: a zigzag, or scallops when she is curly
      const base = W - fur * 6, out1 = fur * 17 + 0.6, step = t.curl ? 5.6 : 2.7 + fur * 7, loops: [number, number, number, number][][] = [[]];
      const walk = (x: number, y: number, from: number, to: number, r: number, side: number) => { const n = max(3, Math.round((abs(to - from) * r) / step)); for (let i = 0; i < n; i++) { const q = from + ((to - from) * i) / n; loops[loops.length - 1]!.push([x + sin(q) * r, y - cos(q) * r, sin(q) * side, -cos(q) * side]); } };
      if (done) { walk(50, 50, 0, TAU, R + base, 1); loops.push([]); walk(50, 50, TAU, 0, R - base, -1); }
      else { const e0 = at + g, e1 = at + TAU - g; walk(50, 50, e0, e1, R + base, 1); walk(...P(e1), e1, e1 + PI, base, 1); walk(50, 50, e1, e0, R - base, -1); walk(...P(e0), e0 + PI, e0 + TAU, base, 1); }
      const wool = loops.map((l) => l.map(([x, y, nx, ny], i) => {
        const [x2, y2] = l[(i + 1) % l.length]!, mx = (x + x2) / 2 + nx * out1 * (0.8 + 0.4 * sin(i * 2.3)), my = (y + y2) / 2 + ny * out1 * (0.8 + 0.4 * sin(i * 2.3)) + (t.curl ? 0 : fur * 7);
        return (i ? '' : `M${f(x)} ${f(y)}`) + (t.curl ? `A3.3 3.3 0 0 1 ${f(x2)} ${f(y2)}` : `L${f(mx)} ${f(my)}L${f(x2)} ${f(y2)}`);
      }).join('') + 'Z').join('');
      out = out.replace('<defs>', `<defs><path id="${id('w')}" d="${wool}"/><clipPath id="${id('c')}"><use href="#${id('w')}"${done ? ' clip-rule="evenodd"' : ''}/></clipPath>`);
      body += `<use href="#${id('w')}" fill="${main}" stroke="${main}" stroke-width=".8" stroke-linejoin="round"${done ? ' fill-rule="evenodd"' : ''}/>`;
    }
    const pw = W * 2 + (tiny ? 0 : 5), clip = tiny ? '<g>' : `<g clip-path="url(#${id('c')})">`;
    if (tiny) body += path(ring, main, W * 2);
    body += clip;
    if (pat === 1) body += path(ring, `url(#${id('b')})`, pw);
    if (pat === 2) { const n = 13, span = TAU - 2 * g, w = span / n; for (let i = 0; i < n; i++) if (i % 2) body += `<path d="${arc(at + g + i * w, at + g + (i + 0.95) * w)}" fill="none" stroke="${C}" stroke-width="${f(pw)}"/>`; }
    if (pat === 3 && !done) body += path(arc(at + g, at + g + 0.28), C, pw) + path(arc(at + TAU - g - 0.28, at + TAU - g), C, pw);
    if (pat === 3 && done) body += `<path d="${arc(at - 0.8, at + 0.8)}" fill="none" stroke="${C}" stroke-width="${f(pw)}"/>`;
    if (pat === 4) { const [n0, n1] = [at + g, at + TAU - g]; for (let i = 0; i < (tiny ? 0 : 26); i++) { const [x, y] = P(n0 + ((n1 - n0) * (i + 0.5)) / 26, R + (((i * 7) % 5) - 2) * W * 0.3); body += `<path d="M${f(x)} ${f(y)}l${f(((x - 50) / R) * 2.6)} ${f(((y - 50) / R) * 2.6 + 0.8)}" stroke="${C}" stroke-width="1.9" stroke-linecap="round" opacity=".75"/>`; } }
    if (pat === 5) for (const [an, r, q] of [[2.0, 29, 8], [3.1, 20, 6], [3.9, 30, 7.5], [4.9, 22, 7]] as const) { const [x, y] = P(at + an, r); body += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(q * 1.2)}" ry="${f(q * 0.9)}" fill="${C}" transform="rotate(${f(an * 60)} ${f(x)} ${f(y)})"/>`; }
    if (t.curl && !tiny) for (let i = 0; i < 20; i++) { const n0 = at + g, [x, y] = P(n0 + ((TAU - 2 * g) * (i + 0.5)) / 20, R + (((i * 7) % 3) - 1) * W * 0.5); if (y < 68 || abs(x - 50) > 15) body += `<path d="M${f(x - 1.7)} ${f(y + 1)}a2 2 0 1 1 2.6 .9" fill="none" stroke="${B}" stroke-width="1.1" stroke-linecap="round" opacity=".5"/>`; }
    if (!tiny && !fail) { const m = think ? s : -1, [u, v] = m < 0 ? [-1.2, -0.5] : [0.5, 1.2]; if (done || s * m < 0 || think) body += path(arc(u, v, R + W * 0.42), '#fff', 3.4, 'opacity=".26"'); }
    body += '</g>';
    // things she wears, held by the ring
    const dyes = [0, 1, 2].map((i) => DYES[(t.dye! + i) % 4]!), d1 = grey(dyes.find((x) => far(x, a) >= 0.5) ?? dyes[0]!), d2 = d1 === DYES[3] ? DYES[1]! : DYES[3]!, topAt = at - s * (gw + 0.36), [hx, hy] = P(topAt, R + t.thick! * S), deg = f(topAt / RAD);
    if (t.acc === 2) body += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${deg})"><ellipse cy="-1.5" rx="13.5" ry="5.4" fill="${d1}"/><circle cy="-7.4" r="2.8" fill="${d2}"/></g>`;
    if (t.acc === 3) { const n = at - s * (gw + 0.92), [x, y] = P(n); body += `<path d="${arc(n - 0.15, n + 0.15)}" fill="none" stroke="${d1}" stroke-width="${f(W * 2 + 3)}"/><rect x="${f(x - 3)}" y="${f(y)}" width="6.4" height="17" rx="2" fill="${d1}"/><path d="M${f(x - 3)} ${f(y + 10)}h6.4M${f(x - 3)} ${f(y + 13.5)}h6.4" stroke="${d2}" stroke-width="1.6"/>`; }
    if (t.acc === 4) { const [x, y] = P(topAt, R + W * 0.6); for (let i = 0; i < 5; i++) body += `<circle cx="${f(x + sin(i * 1.2566) * 4.3)}" cy="${f(y - cos(i * 1.2566) * 4.3)}" r="3.1" fill="${d1}"/>`; body += `<circle cx="${f(x)}" cy="${f(y)}" r="2.6" fill="${d1 === DYES[0] ? DYES[3] : DYES[0]}"/>`; }
    if (t.acc === 5) body += `<g transform="translate(${f(hx)} ${f(hy)}) rotate(${deg})" fill="${d1}"><path d="M0 0L-9.5 -6Q-13 0 -9.5 5ZM0 0L9.5 -6Q13 0 9.5 5Z" stroke="${d1}" stroke-width="2" stroke-linejoin="round"/><circle r="2.8" fill="${mix(d1, '#000000', 0.2)}"/></g>`;
    out += body;
    const plain = out; out = '';
    // face
    const big = tiny ? 1.75 : 1.15, eg = t.gap! * S * (tiny ? 1.3 : 1.08), ey = 73 - (think ? 2.4 : 0) + (worry ? 1 : 0), ex = think ? -s * 2.6 : hear ? s * 1.5 : 0, k = t.eyeSize! * big * (fail ? 1.1 : 1), sw = f(tiny ? 3.4 : 1.6);
    const line = (d: string) => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>`;
    if (t.blush && !tiny) for (const e of [-1, 1]) out += `<ellipse cx="${f(50 + e * (eg + 6))}" cy="76" rx="3.4" ry="2.3" fill="#ff7f8c" opacity=".5"/>`;
    for (const e of [-1, 1]) {
      const x = 50 + e * eg + ex, r = 2.5 * k;
      if (joy) out += line(`M${f(x - r)} ${f(ey + 1)}q${f(r)} ${f(-1.5 * r)} ${f(2 * r)} 0`);
      else if (rest) out += line(`M${f(x - r)} ${f(ey)}q${f(r)} ${f(1.4 * r)} ${f(2 * r)} 0`);
      else {
        const [w, h] = ([[2.2, 2.9], [2.5, 2.6], [1.75, 3.3], [3.1, 3.4], [2.9, 2.9]] as const)[t.eye!]!, m = k * (wide ? 1.22 : 1), rx = w * m, ry = h * m * (work ? 0.62 : 1);
        out += `<ellipse cx="${f(x)}" cy="${f(ey)}" rx="${f(rx)}" ry="${f(ry)}" fill="${ink}"${worry ? ` transform="rotate(${e * -20} ${f(x)} ${f(ey)})"` : ''}/>`;
        if (!tiny && t.eye === 3) out += `<circle cx="${f(x)}" cy="${f(ey)}" r="${f(rx * 0.62)}" fill="none" stroke="${mix(C, A, 0.25)}" stroke-width="1"/>`;
        if (!tiny && t.eye === 4) for (const u of [-1, 1]) for (const v of [-1, 1]) out += `<circle cx="${f(x + u * 0.8 * k)}" cy="${f(ey + v * 0.8 * k)}" r=".55" fill="${C}"/>`;
        else if (!tiny) out += `<circle cx="${f(x - rx * 0.25)}" cy="${f(ey - ry * 0.38)}" r="${f(0.75 * m)}" fill="#fff"/>`;
      }
    }
    if (!tiny) {
      if (talk || wow) out += `<ellipse cx="${f(50 + ex)}" cy="${f(ey + 5)}" rx="1.5" ry="2" fill="${ink}"/>`;
      else if (worry) out += `<path d="M${f(48.4 + ex)} ${f(ey + 5.4)}q1.6 -1.7 3.2 0" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/>` + line(`M${f(50 - eg - 1.6)} ${f(ey - 4.6)}l3.2 -1.4M${f(50 + eg + 1.6)} ${f(ey - 4.6)}l-3.2 -1.4`).replace(sw, '1.1');
      else if (joy || wait) out += `<path d="M${f(48.2 + ex)} ${f(ey + 4)}q1.8 1.9 3.6 0" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/>`;
      if (t.acc === 1) out += `<g fill="#fff" fill-opacity=".12" stroke="${mix(ink, d1, 0.12)}" stroke-width="1.3"><circle cx="${f(50 - eg + ex * 0.5)}" cy="${f(ey)}" r="5"/><circle cx="${f(50 + eg + ex * 0.5)}" cy="${f(ey)}" r="5"/><path d="M${f(50 - eg + 5 + ex * 0.5)} ${f(ey - 0.6)}h${f(max(0.2, eg * 2 - 10))}"/></g>`;
    }
    // the limp body is a flattened drawing; the face keeps its shape
    if (fail) return `<g transform="translate(-9 44.2) scale(1.18 .52)">${plain}<g transform="translate(7.5 ${f(-0.92 * (ey - 1))}) scale(.85 1.92)">${out}</g></g>`;
    out = plain + out;
    if (work) return `<g transform="rotate(${s * 48} 50 50)">${out}</g>${tiny ? '' : `<path d="M${pt(-2.2, 46)}A46 46 0 0 1 ${pt(-1.2, 46)}M${pt(0.95, 46)}A46 46 0 0 1 ${pt(1.95, 46)}" fill="none" stroke="${A}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>`}`;
    if (hear || feeling === 'curious') return `<g transform="rotate(${s * 9} 50 92)">${out}</g>`;
    if (rest) return `<g transform="translate(-3 9) scale(1.04 .9) rotate(6 50 92)">${out}</g>`;
    if (done && !tiny) return `<g transform="translate(0 -3)">${out}</g>`;
    return out;
  },
});
export default ronda;
