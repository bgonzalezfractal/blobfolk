import"../chunks/VYNFVM6C.js";import{d as ye,i as Pe,k as G}from"../chunks/TXJNNRTP.js";import"../chunks/PJ5KQHDG.js";var Ge=`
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
`,{sin:u,cos:q,exp:Be,abs:C,max:_,min:U,floor:ze,PI:k,sqrt:Qe}=Math,w=(a,e=0,o=1)=>U(o,_(e,a)),h=(a,e=2.2)=>w(u(a)*e,-1,1),te=(a,e,o)=>1-(1-w((a-e)/(o-e)))**3,ae=(a,e,o,p=0)=>{let n=((a+p)%e+e)%e;return n<o?u(n/o*k):0},D=a=>{let[e,o,p]=Pe(a);return e*.3+o*.59+p*.11},Z="#fcf4e5",O="#fcf4e5",qe={idle:(a,{time:e,energy:o})=>{let p=h(e*.9,1.8),n=ae(e,4.6,1.2);return{tilt:p*.035*o,x:p*.018,bend:p*.05,squash:h(e*1.8,1.4)*.05*o,ta:-p*.07,amp:1+n*.45,wave:n>0?u(e%4.6/1.2*k*2)*.55:0,ty:h(e*1.8+1,1.4)*.018+n*.05}},listening:(a,{time:e})=>{let o=ae(e,1.5,.35);return{tilt:.1,bend:.3,slideR:.07,squash:.06,tx:.26,ty:.12+o*.03,ta:.95+o*.22,amp:1.25,wide:.45,lookX:.35,grin:.4,liftL:o*.05}},thinking:(a,{time:e})=>{let o=u(a*1.15+.7);return{tx:o*.3,ty:.12+q(a*2.3)*.035,ta:o*-.16,wave:-a*2.6,amp:1.05,freq:1.35,roll:ze(a*5)/10,lookX:o*.8,lookY:1,tilt:o*.05,bend:-.12+o*.06,grin:-.25,squash:.03,liftR:ae(e,3.2,.7)*.06}},speaking:(a,{time:e,voice:o,energy:p})=>({mouth:w(o*1.25),amp:.6+o*.95,freq:1.3,wave:-e*7,ty:.04+o*.1,tx:.03,squash:.04-o*.16*p,tilt:h(e*2.1)*.055*p,bend:h(e*2.1)*.1,grin:.9,liftR:_(0,h(e*2.1))*.05}),working:a=>{let e=a*11,o=h(e,1.7),p=a*.85%1;return{liftL:_(0,o)*.23,liftR:_(0,-o)*.23,slideL:_(0,o)*.07,slideR:-_(0,-o)*.03,y:.03+C(q(e))*.045,tilt:.09+o*.05,bend:.16,squash:q(e*2)*.12,wave:-a*17,amp:1.5,freq:1.75,tx:.05-o*.03,ty:.05,ta:-.12+o*.12,open:.68,lookX:.35,lookY:-.85,grin:.35,scrib:.12+.88*p,nod:.12}},waiting:a=>{let e=C(u(a*3.6))**.6,o=_(0,h(a*9,3));return{quest:1,ty:.17+e*.1,ts:.92+(1-e)*.05,ta:h(a*1.8)*.13,wide:.75,squash:.17-e*.13,tilt:h(a*1.8)*-.045,liftR:o*.1,slideR:.06,grin:.15,lookY:.05}},done:(a,{time:e})=>{let o=a<.42?u(w(a/.42)*k*.62)/u(k*.62):0,p=a-.42,n=p>=0?Be(-p*5)*q(p*15):0,i=w((a-1.8)/.8);return{y:o>0&&a<.4?w(o)*.26:0,squash:a<.4?-.45*w(o):n*1.05+i*(.05+h(e*1.5,1.4)*.04),check:te(a,.15,.42),ts:1+.12*te(a,.2,.5)+_(0,n)*.25,ty:.09+(p>=0?-n*.06:.02),ta:-.04+h(e*1.5,1.4)*.035*i,joy:1,grin:1.5,spread:_(0,n)*.12+.015,burst:p>=0?w(1.5-p*1.1):0,ring:te(p,0,.8),tilt:h(e*.75,1.8)*.03*i}},failed:(a,{time:e})=>({squash:.62+h(e*1.1,1.3)*.025,bend:.3,tilt:.05,spread:.1,dim:.85,coarse:1,mis:1,drip:te(a,.1,1.8),worry:1,grin:-1.3,lookX:-.1,lookY:-.7,open:.72,nod:.22,tx:.33,ty:-.3+ae(e,3.7,.4)*.02,ta:-.62,amp:.7,ts:.95})},Le={happy:(a,{time:e})=>({joy:1,grin:.7,amp:.4,ty:.03+C(h(e*4))*.05,y:C(h(e*4))*.035,tilt:h(e*4)*.05,ta:-h(e*4)*.12}),curious:(a,{time:e})=>({tilt:.09,bend:.12,wide:.6,ta:.42,ty:.05,tx:.08,lookX:.25+h(e*1.1)*.2,lookY:.25,grin:-.4}),worried:(a,{time:e})=>({worry:1,squash:.16,bend:-.08,x:h(e*20)*.01,ty:-.03,amp:.35,wave:u(e*9)*.35,freq:.9,grin:-1.7,lookX:h(e*1.9)*.35,lookY:-.15}),surprised:a=>{let e=Be(-a*4)*q(a*14);return{wide:1,mouth:.62,squash:-.3-.35*e,ty:.15+.08*e,amp:-.9,ts:.08,liftL:0,spread:.03}},sleepy:(a,{time:e})=>({rest:1,squash:.2+u(e*1.1)*.06,tilt:.06,bend:.14,nod:.12,ty:-.055+u(e*1.1)*.02,ta:-.2,amp:-.45,grin:-.4})};function fe(a,e){let o=(a+1)/2,p=_(0,1-e.quest-e.check-e.smile),n=($,c,L)=>[$[0]+(c[0]-$[0])*L,$[1]+(c[1]-$[1])*L],i;if(o<.7){let $=2.95-4*o/.7;i=[.185*q($),.2+.185*u($)]}else{let $=(o-.7)/.3;i=n(n([.092,.04],[0,-.02],$),n([0,-.02],[0,-.15],$),$)}let I=o<.36?n([-.29,.03],[-.09,-.18],o/.36):n([-.09,-.18],[.35,.27],(o-.36)/.64);return[p*a*.4+e.quest*i[0]+e.check*I[0]+e.smile*u(a*1.2)*.36,-p*.115*e.amp*u(k*a*e.freq+e.wave)*(1-.25*a*a)+e.quest*i[1]+e.check*I[1]+e.smile*(.16-q(a*1.2)*.3)]}var Re={tx:0,ty:0,ta:0,ts:1,amp:1,freq:1,wave:0,quest:0,check:0,smile:0,grin:.8,liftL:0,liftR:0,slideL:0,slideR:0,spread:0,bend:0,scrib:0,burst:0,ring:0,drip:0,mis:0,coarse:0,roll:0},Me={idle:1,listening:.6,thinking:.9,speaking:.75,working:1,waiting:.42,done:.82,failed:3},Ve=ye({id:"tilde",name:"Tilde",material:"printed ink",shader:Ge,steps:10,palettes:[{name:"revista",a:"#2b211b",b:"#d95f38",c:"#d95f38",ink:O,accent:"#b5472a",glow:"#f0b79c",surface:{light:"#fdf6ec",dark:"#17130d"}},{name:"huerta",a:"#1f4a38",b:"#e9b44a",c:"#e58a35",ink:O,accent:"#1f6b4d",glow:"#b9d8bd",surface:{light:"#f6f5e8",dark:"#0f1712"}},{name:"blueprint",a:"#3f74e8",b:"#ff7048",c:"#ff6534",ink:O,accent:"#2a56c6",glow:"#a9c4ff",surface:{light:"#f3f5fb",dark:"#0d1222"}},{name:"flamingo",a:"#ff7fae",b:"#18a49c",c:"#0f9a93",ink:"#153239",accent:"#c93f76",glow:"#ffc4d9",surface:{light:"#fff3f2",dark:"#1c1015"}},{name:"sandia",a:"#37ab70",b:"#ee5a48",c:"#ee4a3b",ink:"#13291e",accent:"#1d7a4b",glow:"#a5dfbd",surface:{light:"#f3f8ee",dark:"#0d1711"}},{name:"night train",a:"#20305f",b:"#ffce3a",c:"#ffc329",ink:O,accent:"#2c4487",glow:"#ffe596",surface:{light:"#f6f4ea",dark:"#0d111f"}},{name:"cabernet",a:"#7a1e3b",b:"#86cbe9",c:"#69bce6",ink:O,accent:"#8f2747",glow:"#bfe3f3",surface:{light:"#faf1ee",dark:"#1a0c11"}},{name:"mustard",a:"#ffc53a",b:"#f0743c",c:"#dd4730",ink:"#2b211b",accent:"#a8660a",glow:"#ffe39a",surface:{light:"#fff8e4",dark:"#1a1408"}},{name:"coral",a:"#ff8262",b:"#4a5ac8",c:"#3748bd",ink:"#1b1d4a",accent:"#c94a2c",glow:"#ffc6b2",surface:{light:"#fff3ec",dark:"#1a100e"}},{name:"postcard",a:"#8fcdea",b:"#3f63ad",c:"#e9482f",ink:"#1a2445",accent:"#2a6f98",glow:"#cbe9f6",surface:{light:"#f1f7f8",dark:"#0d151b"}},{name:"orchid",a:"#a98ae6",b:"#2fb98c",c:"#1fae80",ink:"#22163f",accent:"#6a48b4",glow:"#d3c2f7",surface:{light:"#f7f3fa",dark:"#140f1e"}}],traits:{wide:{range:[.5,.63]},high:{range:[.14,.34]},leg:{range:[.125,.185]},slant:{range:[-.05,.13]},round:{range:[.3,.46]},serif:{choices:[1,0],labels:{0:"sans",1:"serif"}},print:{choices:[0,0,1,2,3],labels:{0:"halftone",1:"engraving",2:"crosshatch",3:"grain"}},ink:{choices:[0,2,1,2],labels:{0:"thick",1:"thin",2:"calligraphic"}},eye:{choices:[0,0,1,2,3,4],labels:{0:"cut paper",1:"dots",2:"ovals",3:"dashes",4:"glasses"}},look:{range:[.95,1.15]},gap:{range:[.145,.19]},cheek:{choices:[0,1,0],labels:{0:"no cheeks",1:"cheeks"}},wear:{choices:[0,0,1,2,3],labels:{0:"nothing",1:"bow tie",2:"newspaper hat",3:"pencil"}}},presets:{original:{palette:"revista",traits:{wide:.56,high:.29,leg:.155,slant:.03,round:.4,serif:1,print:0,ink:2,eye:0,look:1.05,gap:.165,cheek:0,wear:0}},canillita:{palette:"postcard",traits:{wide:.6,high:.16,leg:.17,slant:0,round:.4,serif:0,print:1,ink:0,eye:2,look:1.1,gap:.17,cheek:1,wear:2}},maestro:{palette:"cabernet",traits:{wide:.5,high:.34,leg:.13,slant:.05,round:.44,serif:1,print:2,ink:2,eye:4,look:1.05,gap:.165,cheek:0,wear:1}},corrector:{palette:"mustard",traits:{wide:.55,high:.27,leg:.15,slant:.12,round:.34,serif:0,print:0,ink:0,eye:1,look:1.1,gap:.16,cheek:1,wear:3}},fanzine:{palette:"flamingo",traits:{wide:.63,high:.18,leg:.185,slant:-.04,round:.46,serif:0,print:0,ink:0,eye:0,look:1.15,gap:.185,cheek:1,wear:0}},haiku:{palette:"huerta",traits:{wide:.51,high:.36,leg:.125,slant:.02,round:.46,serif:0,print:3,ink:1,eye:3,look:1.05,gap:.15,cheek:0,wear:0}}},params:Re,angles:["wave"],transition:{seconds:.32,ease:a=>{let o=a-1;return o*o*((1.4+1)*o+1.4)+1}},poster:Me,activities:qe,feelings:Le,gestures:{nod:{seconds:.9,pose:a=>{let e=h(a*k*4,1.6)*(1-a);return{nod:e*.5,squash:e*.28,ty:-e*.07,bend:e*.1}}},wave:{seconds:1.7,pose:a=>{let e=w(u(a*k)*2.4);return{tx:e*.34,ty:e*.08,ta:e*(.75+h(a*k*9,1.6)*.42),tilt:-e*.09,joy:e,grin:e*.6}}},celebrate:{seconds:1.8,pose:a=>{let e=w(u(a*k)*2.5),o=C(u(a*k*3));return{y:o*.27*e,squash:(.35-o*.75)*e,ta:h(a*k*6)*.4*e,amp:.6*e,joy:e,grin:.8*e,liftL:_(0,h(a*k*3+.6))*o*.12*e,liftR:_(0,-h(a*k*3+.6))*o*.12*e,burst:.9*u(a*k),ring:.5*e,spread:o*.05*e}}}},still({look:a,colors:{a:e,b:o,c:p,ink:n},traits:i,activity:I,feeling:$,tiny:c,uid:L}){let Ce=Me[I],pe={time:I==="speaking"?.2:0,look:a,traits:i,energy:1,voice:.8},t={x:0,y:0,tilt:0,squash:0,open:1,joy:0,rest:0,worry:0,wide:0,mouth:0,lookX:0,lookY:0,nod:0,dim:0,...Re};for(let[s,r]of Object.entries(qe[I](Ce,pe)))r!==void 0&&(t[s]=r);if($!=="neutral")for(let[s,r]of Object.entries(Le[$](1,pe)))t[s]=(t[s]??0)+(r??0);let d=s=>String(Math.round(s*10)/10),F=c?62:50,A=c?U(i.high,.24):i.high,P=A-.6,y=i.wide,R=c?U(i.leg,.15):i.leg,de=y-R,oe=1-.3*t.squash,he=1+.24*t.squash,z=A+.85,me=q(t.tilt),be=u(t.tilt),j=(s,r)=>`${d(50+(s*me+r*be+t.x)*F)} ${d((c?95:50+.85*50)-(r*me-s*be+t.y)*F)}`,f=(s,r)=>{let v=r+.85;return j((s+i.slant*v+t.bend*v*C(v)*.4)*he,v*oe)},N=G(e,"#c9bfae",t.dim*.5),T=G(p,"#d8ccb8",t.dim*.35),se=G(o,"#d8ccb8",t.dim*.35),re=D(e)<.3,H=D(n)<D(e)?n:e,Q=i.serif>.5&&!c?.07:0,ve=(s,r,v)=>{let l=s*(de+t.spread)+v,m=-.85+r;return Q?[`${f(l-R-Q,m+.09)}`,`${f(l-R-Q,m)}`,`${f(l+R+Q,m)}`,`${f(l+R+Q,m+.09)}`]:[`${f(l-R,m)}`,`${f(l+R+.03,m)}`]},Ee=ve(-1,t.liftL,t.slideL),je=ve(1,t.liftR,t.slideR),J=(s,r,v,l)=>f(s*(de+t.spread)+l+r*R,-.75+v),K=y-2*R,ie=-y+2*R,E=`M${f(-y,A-.13)}L${f(-y-.1,A-.13)}L${f(-y-.1,A-.04)}L${f(ie-.03,A+.02)}L${f(ie+.01,A-.07)}C${f(ie+.09,A+.01)} ${f(y-.02,A+.05)} ${f(y,A-i.round)}L${f(y,P+.1)}L${J(1,1,t.liftR,t.slideR)}L${je.slice().reverse().join("L")}L${J(1,-1,t.liftR,t.slideR)}L${f(K,P-.06)}C${f(K,P+.05)} ${f(-K,P+.05)} ${f(-K,P-.06)}L${J(-1,1,t.liftL,t.slideL)}L${Ee.slice().reverse().join("L")}L${J(-1,-1,t.liftL,t.slideL)}L${f(-y,P)}Z`,ue=q(t.ta),ge=u(t.ta),Te=i.wear===2&&!c?.26*(1-.85*U(1,t.quest+.8*t.check)):0,xe=t.ts*(c?1.12-.3*t.quest-.12*t.check:1),ke=he*(i.slant*z+t.bend*z*z*.4)+t.tx,He=t.ts*(t.quest>.5?.48:t.check>.5?.38:.1+.115*C(t.amp)+.38*C(u(t.ta))),$e=z*oe+t.ty+.25+Te,Se=$e-_(0,t.y-.85+$e+He-1.12)+(c?-.05-t.quest*.07:0),ne=(s,r)=>j(ke+(s*ue-r*ge)*xe,Se+(s*ge+r*ue)*xe),_e=[],we=[],Ae=t.check>.5?25:28;for(let s=0;s<=Ae;s++){let r=s/Ae*2-1,[v,l]=fe(r,t),m=fe(_(-1,r-.06),t),g=fe(U(1,r+.06),t),B=Qe((g[0]-m[0])**2+(g[1]-m[1])**2)||1,S=(g[0]-m[0])/B,X=(g[1]-m[1])/B,le=C(S*.64+X*.77)**2,Y=c?.095:i.ink===2?.106-.072*le:i.ink===1?.052:.088*(1-.3*r**4);_e.push(ne(v-X*Y,l+S*Y)),we.unshift(ne(v+X*Y,l-S*Y))}let ce=`<path d="M${_e.join("L")}L${we.join("L")}Z"/>`;if(t.quest>.5){let[s,r]=ne(0,-.36).split(" ");ce+=`<circle cx="${s}" cy="${r}" r="${d(.09*F)}"/>`}let Xe=c?5.5:3.4,V=`fill="${Z}" stroke="${Z}" stroke-width="${Xe}" stroke-linejoin="round"`,b="";if(!c){let s=i.print===1||i.print===2,r=(m,g)=>`<pattern id="${L}${m}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(${s?20:45})">${s?`<rect width="${i.print===2?d(g):0}" height="3.2" fill="#fff"/><rect width="3.2" height="${d(g*1.5)}" fill="#fff"/>`:`<circle cx="1.6" cy="1.6" r="${g}" fill="#fff"/>`}</pattern>`,v=re?"translate(5.5 5)":"translate(-6 -5.5)",l=re?"translate(2.6 2.4)":"translate(-3 -2.7)";b+=`<defs>${r("p",t.coarse>.5?1.35:1.05)}${r("q",.7)}<clipPath id="${L}c"><path d="${E}"/></clipPath><mask id="${L}m"><path d="${E}" fill="url(#${L}p)"/><path d="${E}" transform="${l}" fill="#000"/><path d="${E}" transform="${l}" fill="url(#${L}q)"/><path d="${E}" transform="${v}" fill="#000"/></mask></defs>`}if(t.burst>.05&&!c)for(let s=0;s<16;s++){let r=s/16*k*2,v=49,l=v+(s%2?6:3);b+=`<path d="M${d(50+u(r)*v*.86)} ${d(51-q(r)*v)}L${d(50+u(r)*l*.86)} ${d(51-q(r)*l)}" stroke="${s%2?T:N}" stroke-width="2.6" stroke-linecap="round"/>`}if(t.scrib>.05){let s=`M14 ${c?98:98.5}`;for(let r=1;r<=12;r++)s+=`l${d(4*t.scrib+1.5)} ${r%2?-3:3}`;b+=`<path d="${s}" fill="none" stroke="${T}" stroke-width="${c?3:1.8}" stroke-linejoin="round" stroke-linecap="round"/>`}if(t.drip>.1&&(b+=`<path d="M${j(-.95,0)}Q${j(-.7,.07)} ${j(0,.05)}T${j(1.02,0)}Z" fill="${N}" stroke="${N}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${f(y-.05,P+.2)}L${f(y+.03,P-.14)}M${f(0,P+.1)}L${f(0,P-.12)}" stroke="${N}" stroke-width="4" stroke-linecap="round"/>`),i.wear===3&&!c){let[s,r]=j(ke-t.tx+.36,z*oe+.1).split(" ");b+=`<g transform="translate(${s} ${r}) rotate(-46)"><path d="M-18 -2.5H18L24 0L18 2.5H-18Z" ${V}/><path d="M-18 -2.5H18V2.5H-18Z" fill="${se}"/><path d="M-18 -2.5h4.5v5H-18Z" fill="${T}"/><path d="M21.5 -1L24 0L21.5 1Z" fill="${H}"/></g>`}b+=`<path d="${E}" ${V}/>`,c||(b+=`<path d="${E}" fill="${se}" transform="translate(${t.mis?"3.4 2.8":"1.2 1"})"/>`),b+=`<path d="${E}" fill="${N}" stroke="${N}" stroke-width="1" stroke-linejoin="round"/>`,c||(b+=`<g clip-path="url(#${L}c)"><rect width="140" height="140" x="-20" y="-20" fill="${re?se:G(e,G(o,"#000000",.35),.62)}" mask="url(#${L}m)"/></g>`);let Ze=i.look*(c?1.5:1.06),Ie=.015+t.lookX*.06,Ne=A-.27+w(t.lookY,-1,1)*.045-t.nod*.16-(c?.02:0),W=i.gap+(c?.035:0),M=(s,r)=>f(Ie+s,Ne+r),ee=`fill="none" stroke="${n}" stroke-width="${c?5:2.3}" stroke-linecap="round"`,x=F*Ze;for(let s of[-1,1]){let[r,v]=M(s*W,0).split(" "),l=Number(r),m=Number(v),g=1+.28*t.wide,B=(S,X,le,Y,Ye)=>`<ellipse cx="${d(S)}" cy="${d(X)}" rx="${d(le*x)}" ry="${d(Y*x)}" fill="${Ye}"/>`;if(t.joy>.5?b+=`<path d="M${d(l-.075*x)} ${d(m+1.4)}q${d(.075*x)} ${d(-.11*x)} ${d(.15*x)} 0" ${ee}/>`:t.rest>.5?b+=`<path d="M${d(l-.075*x)} ${d(m-1)}q${d(.075*x)} ${d(.1*x)} ${d(.15*x)} 0" ${ee}/>`:c?b+=B(l,m,.062,.09*t.open,n):i.eye===0?b+=B(l,m,.088*g,.112*g*t.open,Z)+B(l+w(t.lookX,-1,1)*.036*x,m-w(t.lookY,-1,1)*.045*t.open*x,.049,.055,D(n)>.5?H:n):b+=i.eye===3?B(l,m,.03*g,.088*g*t.open,n):i.eye===2?B(l,m,.053*g,.088*g*t.open,n)+B(l-.014*x,m-.034*x,.019,.019,D(n)>.5?H:Z):B(l,m,.048*g,.048*g*t.open,n),i.eye===4&&!c&&(b+=`<circle cx="${r}" cy="${v}" r="${d(.122*x)}" fill="none" stroke="${n}" stroke-width="1.4"/>`),t.worry>.3&&!c&&(b+=`<path d="M${M(s*W-s*.085,.19)}L${M(s*W+s*.085,.13)}" ${ee}/>`),i.cheek>.5&&!c){let[S,X]=M(s*(W+.115),-.13).split(" ");b+=`<ellipse cx="${S}" cy="${X}" rx="3.1" ry="2.2" fill="${T}"/>`}}if(i.eye===4&&!c&&(b+=`<path d="M${M(-.045,.02)}L${M(.045,.02)}" stroke="${n}" stroke-width="1.4"/>`),!c){if(t.mouth>.08){let[m,g]=M(0,-.18).split(" ");b+=`<ellipse cx="${m}" cy="${g}" rx="${d(2.5+t.mouth)}" ry="${d(.7+3.4*t.mouth)}" fill="${n}"/>`}else b+=`<path d="M${M(-.05,-.17+t.grin*.015)}Q${M(0,-.17-t.grin*.05)} ${M(.05,-.17+t.grin*.015)}" ${ee.replace("2.3","1.8")}/>`;let[s,r]=f(0,P).split(" "),[v,l]=f(.03,A-.045).split(" ");i.wear===1&&(b+=`<g transform="translate(${s} ${r}) rotate(-4)"><path d="M0 0L-8.8 -5V5L0 0L8.8 -5V5Z" ${V}/><path d="M0 -1L-8.8 -5V5L0 1L8.8 5V-5Z" fill="${T}"/><rect x="-2.3" y="-2.7" width="4.6" height="5.4" rx="1" fill="${H}" stroke="${Z}" stroke-width=".8"/></g>`),i.wear===2&&(b+=`<g transform="translate(${v} ${l}) rotate(-6)" stroke-linejoin="round"><path d="M-22 1L-20 -7L-14 -6.5L0 -18L14 -6.5L20 -7L22 1Q0 4 -22 1Z" ${V}/><path d="M-14 -6L0 -17.5L14 -6Z" fill="${Z}" stroke="${H}" stroke-width="1"/><path d="M-1 -6V-14L-9 -7Z" fill="${T}"/><path d="M-22 1L-20 -7Q0 -3 20 -7L22 1Q0 4 -22 1Z" fill="${Z}" stroke="${H}" stroke-width="1"/><path d="M-16 -3H-4M-16 -.8H-6M4 -3H16M6 -.8H16" stroke="${H}" stroke-width=".8"/></g>`)}return`${b}<g ${V}>${ce}</g><g fill="${T}">${ce}</g>`}}),Oe=Ve;export{Oe as default,Ve as tilde};
