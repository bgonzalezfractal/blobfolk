import"../chunks/6NFNJR2Q.js";import{d as je,m as Ve,n as y}from"../chunks/WOGVYGGP.js";import{d as qe}from"../chunks/PJ5KQHDG.js";var Ee=`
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
`,{sin:s,cos:w,exp:te,abs:ne,max:L,min:g,PI:B}=Math,_=(r,o,i=1)=>[r[0]+o[0]*i,r[1]+o[1]*i,r[2]+o[2]*i],ce=(r,o,i)=>r+(o-r)*i,Ge=(r,o,i)=>[ce(r[0],o[0],i),ce(r[1],o[1],i),ce(r[2],o[2],i)],he=([r,o,i],d)=>[r*w(d)+i*s(d),o,i*w(d)-r*s(d)],Re=([r,o,i],d)=>[r,o*w(d)-i*s(d),o*s(d)+i*w(d)],Ie=([r,o,i],d)=>[r*w(d)-o*s(d),r*s(d)+o*w(d),i],T=-.86,j=B*2,W=-.26,be=(r,o,i)=>{let d=L(0,g(1,(i-r)/(o-r)));return d*d*(3-2*d)},e=r=>(Math.round(r*10)/10).toString();function Qe({colors:{a:r,b:o,c:i,ink:d},traits:m,look:E,activity:oe,feeling:Ae,tiny:$,uid:U}){let ie=Ue,Y=m.side,me=ie.poster?.[oe]??1,Be={time:me,look:E,traits:m,energy:1,voice:oe==="speaking"?.7:0},xe={...qe,...ie.params};for(let[t,l]of Object.entries(ie.activities[oe](me,Be)))xe[t]=l;if(Ae!=="neutral")for(let[t,l]of Object.entries(ie.feelings[Ae](1,Be)))xe[t]+=l;let f=t=>xe[t],R=f("hide"),ae=f("ride"),ze=g(1,f("dim")),le=f("turn")*Y,ue=m.coil,ve=Math.log2(ue),I=m.spire,C=.655*m.size/(1+.12*I),K=(ue-1)/(ue+1)*1.1*Math.sqrt(1+.6*I*I),ye=be(.9,1.5,I)*(1-R),Q=t=>he(Re(Ie(t,f("roll")),-.16-f("slean")-.3*ye),-f("syaw")-.62*ye),He=((-B/2-f("roll")-W)/j%1+1)%1,Ke=C*L(2**(-ve*He)*(1+K),w(j*(1-He))+K),fe=ce(-.7+C*.76,-.64+Ke-.17*ye,ae);if(R>0){let t=Array.from({length:12},(l,a)=>{let n=a/10,p=C*2**(-ve*n),c=W+j*n;return Q([w(c)*p,s(c)*p,I*(C-p)])[1]-K*p});fe=ce(fe,T-g(...t)-.02,R)}fe+=f("sy");let Z=[-.2+f("sx"),fe,0],ge=[w(W)*C,s(W)*C,0],$e=[s(W),-w(W),0],Se=_(Z,Q(_(ge,$e,.1+.05*f("peek")))),Le=($?.165:.122)*m.bulb*(1-.22*R),Ce=.62+le*.5,O=Ge([.67*m.long+f("hx"),-.25+f("hy")-.1*f("squash"),.06],_(Se,[0,-.02,-.12]),R),D=t=>he(Re(t,f("nod")*.7),Ce),Fe=(t,l,a)=>{let n=_(O,D([t*.1,.1,.02])),p=.42*m.stalk*L(.2,l),c=_(n,D([t*s(a)*p,w(a)*w(f("lean"))*p,s(f("lean"))*p]));return c[0]=g(c[0],(.95-f("x")*Y-s(le*.6-.42)*c[2])/w(le*.6-.42)),c[1]=g(c[1],.98),[n,Ge(c,_(Se,D([t*Le*1.02,t>0?.05:.02,0])),R)]},[Ne,Oe]=Fe(-1,f("la"),f("spread")/2-f("sway")-.14+f("da")),[We,Me]=Fe(1,f("lb"),f("spread")/2+f("sway")+.14+f("db")),k=t=>{let l=Re(he([t[0],t[1]-T,t[2]],-.42+le*.6).map((n,p)=>n+(p===1?T:0)),.15),a=6.4/(6.4-l[2]);return[50+l[0]*a*50,50-l[1]*a*50,a*50]},N=(t,l,a,n,p)=>{let[c,h,u]=k(t),[b,A,z]=k(l),v=Math.hypot(b-c,A-h)||1,H=-(A-h)/v,X=(b-c)/v,S=a*u,ee=n*z;return`<path d="M${e(c+H*S)} ${e(h+X*S)}L${e(b+H*ee)} ${e(A+X*ee)}A${e(ee)} ${e(ee)} 0 0 0 ${e(b-H*ee)} ${e(A-X*ee)}L${e(c-H*S)} ${e(h-X*S)}A${e(S)} ${e(S)} 0 0 0 ${e(c+H*S)} ${e(h+X*S)}Z" fill="${p}"/>`},Pe=(t,l,a,n)=>{let[p,c,h]=k(t);return`<ellipse cx="${e(p)}" cy="${e(c)}" rx="${e(l*h)}" ry="${e(a*h)}" fill="${n}"/>`},_e=(t,l)=>y(t,"#aaa6aa",l*ze),re=_e(r,.45),pe=y(re,"#fffaf2",.6),M=`url(#${U}s)`,J=m.long+.1*f("reach"),x=`<defs><linearGradient id="${U}s" gradientUnits="userSpaceOnUse" x1="50" y1="${e(k(O)[1]-8)}" x2="50" y2="94"><stop offset="0" stop-color="${y(re,"#ffffff",.12)}"/><stop offset="1" stop-color="${y(re,"#10121c",.22)}"/></linearGradient><radialGradient id="${U}e" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="${y(pe,"#ffffff",.55)}"/><stop offset=".6" stop-color="${pe}"/><stop offset="1" stop-color="${y(pe,re,.75)}"/></radialGradient><radialGradient id="${U}h"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="${U}g"><stop offset=".3" stop-color="#0a0c14" stop-opacity=".34"/><stop offset="1" stop-color="#0a0c14" stop-opacity="0"/></radialGradient></defs>`;if(!$){let[t,l]=k([R?Z[0]:.08,T,0]);x+=`<ellipse cx="${e(t+3)}" cy="${e(l+2)}" rx="${R?44:53}" ry="6.5" fill="url(#${U}g)"/>`}if(R<.5){x+=N([-.3,T+.1,0],[-.86*J-.04,T+.035,0],.1,.035,M);let[t,l]=k([.06,T+.045,0]),a=Math.atan2(k([.6,T,0])[1]-k([-.5,T,0])[1],k([.6,T,0])[0]-k([-.5,T,0])[0])*180/B;x+=`<g transform="rotate(${e(a)} ${e(t)} ${e(l)})"><ellipse cx="${e(t)}" cy="${e(l)}" rx="${e(33*J)}" ry="5.4" fill="${y(re,"#ffffff",.07)}"/><ellipse cx="${e(t)}" cy="${e(l-3)}" rx="${e(29*J)}" ry="7.5" fill="${M}"/></g>`,x+=N([.44*J,T+.2,0],O,.21,.17,M),ae<.5&&(x+=N([.24,T+.2,0],_(Z,Q(ge)),.24,K*C,M)),ae>.5&&(x+=N([0,T+.13,0],[.45*J,T+.2,0],.1,.2,M))}let V=$?14:m.relief===1?26:16,de=Math.floor(V*($?2.3:3.6)),F=y(_e(o,.8),d,.62),we=Array.from({length:de*2+3},(t,l)=>{let a=(l-1)/V/2,n=C*2**(-ve*a),p=W+j*a,c=m.relief===1?1+.07*w((a-f("flow")*.5)*j*13):1,h=H=>k(_(Z,Q([(n+H)*w(p),(n+H)*s(p),I*(C-n)]))),[u,b,A]=h(0),[z,v]=h(.01);return{x:u,y:b,r:K*n*A*c,T:a,ex:z-u,ey:v-b}}),P=we.slice(1,-1).map((t,l)=>{let a=we[l],n=we[l+2],p=Math.hypot(n.x-a.x,n.y-a.y)||1,c=-(n.y-a.y)/p,h=(n.x-a.x)/p,u=c*t.ex+h*t.ey<0?-1:1;return{...t,nx:c*u,ny:h*u}}),ke=t=>P[L(0,g(P.length-1,Math.round(t*V*2)))],q=(t,l)=>`${e(t.x+t.nx*t.r*l)} ${e(t.y+t.ny*t.r*l)}`,Te=(t,l,a,n)=>{let p=v=>[v.x+v.nx*v.r*n,v.y+v.ny*v.r*n],[c,h]=p(t),[u,b]=p(l),[A,z]=p(a);return`${e(2*u-(c+A)/2)} ${e(2*b-(h+z)/2)}`},G=(t,l,a,n,p,c="")=>{let h=P.filter(b=>b.T>=t-1e-6&&b.T<=l+1e-6),u=(b,A)=>b.map((z,v)=>v%2?`Q${Te(b[v-1],z,b[v+1]??z,A)} `:q(z,A)).join("");return h.length%2===0&&h.pop(),h.length>2?`<path d="M${u(h,n)}L${u([...h].reverse(),a)}Z" fill="${p}" ${c}/>`:""},se=t=>{let l=(h,u)=>.5+.5*w(j*(h+u)),a=(t-f("flow"))*1.1+.2*s(1.2+t*2)+.27+.12*s(W+j*t)+(E.phase+me)*.035,n=y(o,i,be(.1,.9,.5+.5*s(a*j*.62+1))),p=w(j*a);n=y(n,p>0?"#ff8fcf":"#7ff0bd",ne(p)*.34);let c=L(l(t-f("beam"),0)**5*f("run")*.6,f("flash")*te(-(((t-f("sweep"))*1.6)**2))*.7);return c>.03&&(n=y(n,Ve([l(t*1.1,.18),l(t*1.1,.54),l(t*1.1,.82)]),g(1,c))),_e(n,.7)};if(m.relief===2)for(let t=0;t<9;t++){let l=(t+.5+f("flow")*4.5%1)/9,a=ke(l);if(l<1){let n=-a.ny*a.r*.42,p=a.nx*a.r*.42;x+=`<path d="M${e(a.x+a.nx*a.r*.8+n)} ${e(a.y+a.ny*a.r*.8+p)}Q${e(a.x+a.nx*a.r*2.1)} ${e(a.y+a.ny*a.r*2.1)} ${e(a.x+a.nx*a.r*.8-n)} ${e(a.y+a.ny*a.r*.8-p)}Z" fill="${y(se(l),F,.15)}"/>`}}for(let t=0;t*V<de;t++){let l=t,a=g(t+1,de/V);t&&(x+=G(l+(t===1?.5/V:0),a,$?0:.8,$?1.4:1.15,F));for(let n=l*V;n<a*V&&n<de;n++){let p=P[n*2],c=P[n*2+1],h=P[n*2+2],u=se(c.T);x+=`<path d="M${q(p,1)}Q${Te(p,c,h,1)} ${q(h,1)}L${q(h,-1)}Q${Te(p,c,h,-1)} ${q(p,-1)}Z" fill="${u}"${n>l*V?` stroke="${u}" stroke-width=".4"`:""}/>`}if(!$){if(m.pattern===1&&(x+=G(l,a,.22,.44,F,'opacity=".6"')+G(l,a,.6,.7,F,'opacity=".5"')),m.pattern>1)for(let n=l*13;n<a*13;n++){let p=ke(n/13),c=ke(n/13+.045);if(m.pattern===2)for(let[h,u]of[[.45,.17],[-.3,.13]]){let b=h<0?c:p;x+=`<circle cx="${e(b.x+b.nx*b.r*h)}" cy="${e(b.y+b.ny*b.r*h)}" r="${e(b.r*u)}" fill="${F}" opacity=".5"/>`}else n%2===0&&(x+=`<path d="M${q(p,.96)}L${q(c,.96)}L${q(c,-.5)}Z" fill="${F}" opacity=".5"/>`)}x+=G(l,a,-1,-.3,F,'opacity=".16"')+G(l,a,-1,-.58,F,'opacity=".28"')+G(l,a,-1,-.8,F,'opacity=".55"')+G(l,a,.78,1,F,'opacity=".18"')+G(l,a,-.1,.62,"#fff",`opacity="${ze>.5?.12:.26}"`)}}{let[t,l]=k(_(Z,Q([0,0,I*C]))),a=P[P.length-1],n=a.r/K*(1-K)*1.7;x+=`<circle cx="${e(t)}" cy="${e(l)}" r="${e(L(.8,n))}" fill="${y(se(a.T),F,.45)}"/>`}if(R<.5&&ae<.5&&(x+=`<path d="M${q(P[0],1.04)}L${q(P[0],-.98)}" stroke="${y(se(0),"#ffffff",.35)}" stroke-width="${$?5:2.6}" stroke-linecap="round"/>`),!$)for(let t=0;t<2;t++){let l=((.36-f("roll")/j)%1+1)%1+t;R<.5&&(x+=G(l-.1,l+.08,.3,.58,"#fff",`opacity="${.9-t*.1}" stroke="#fff" stroke-width=".6" stroke-linejoin="round"`))}if(R>.5||ae>.5){let t=_(Z,Q(_(ge,$e,.02))),[l,a,n]=k(t),p=Q($e),c=L(.45,ne(p[2])),h=K*C*n*.95,u=Math.atan2(-p[1],p[0])*180/B;x+=`<ellipse cx="${e(l)}" cy="${e(a)}" rx="${e(h*c)}" ry="${e(h)}" fill="${y(d,"#000000",.2)}" stroke="${se(0)}" stroke-width="${$?4:2.6}" transform="rotate(${e(u)} ${e(l)} ${e(a)})"/>`}if(R<.5){x+=N([.58*J,T+.17,.02],_(O,[.03,0,0]),.13,.14,M),x+=Pe(O,.205,.185,M);for(let n of[-1,1])x+=N(_(O,D([n*.1,-.08,.14])),_(O,D([n*.135,-.115,.22])),.04,.034,M);x+=N(Ne,Oe,.066,.045,M)+N(We,Me,.066,.045,M)+($?"":Pe(_(O,[-.04,.05,.1]),.16,.13,`url(#${U}h)`));let[t,l,a]=k(_(O,D([0,-.03,.18])));$||(x+=f("mouth")>.2?`<ellipse cx="${e(t)}" cy="${e(l)}" rx="${e(.05*a)}" ry="${e((.008+.055*f("mouth"))*a)}" fill="${d}"/>`:`<path d="M${e(t-2.2)} ${e(l-.4)}q2.2 ${f("worry")>.5?-2:2.4} 4.4 0" fill="none" stroke="${d}" stroke-width=".9" stroke-linecap="round"/>`)}if(f("pearl")>.5){let t=_(O,[f("px"),.3+f("py"),0]),[l,a]=k(t);x+=`<circle cx="${e(l)}" cy="${e(a)}" r="8" fill="${y(y("#f7f2f2",i,.35),"#f4b8dc",.25)}"/><circle cx="${e(l+.8)}" cy="${e(a+1.2)}" r="6" fill="#e6f4ee"/><circle cx="${e(l-1)}" cy="${e(a-1.2)}" r="5" fill="#fbeaf4"/><circle cx="${e(l-2.6*Y)}" cy="${e(a-3)}" r="1.7" fill="#fff"/>`}for(let[t,l]of[[-1,Oe],[1,Me]]){let[a,n,p]=k(l),c=Le*p,h=he([0,0,1],Ce-.42+le*.6),u=a+h[0]*c*.55+f("lookX")*Y*c*.3,b=n-f("lookY")*c*.28+($?0:c*.08),A=$?2.6:1.7;if(x+=`<circle cx="${e(a)}" cy="${e(n)}" r="${e(c)}" fill="${$?pe:`url(#${U}e)`}"/>`,f("joy")>.5||f("rest")>.5){let S=f("joy")>.5?1:-1;x+=`<path d="M${e(u-c*.48)} ${e(b+S*c*.2)}Q${e(u)} ${e(b-S*c*.55)} ${e(u+c*.48)} ${e(b+S*c*.2)}" fill="none" stroke="${d}" stroke-width="${A}" stroke-linecap="round"/>`;continue}let z=1+.22*g(1,f("wide")),v=(m.eye===0?.4:m.eye===1?.48:.3)*c*z*.92*($?1.2:1),H=L(.8,(m.eye===0?.56:m.eye===1?.48:.62)*c*z*g(1,f("open"))),X=g(v,H);x+=`<g transform="rotate(${e(-t*g(1,f("worry"))*28)} ${e(u)} ${e(b)})"><rect x="${e(u-v)}" y="${e(b-H)}" width="${e(v*2)}" height="${e(H*2)}" rx="${e(X)}" fill="${d}"/></g>`,$||(x+=`<circle cx="${e(u-.13*c*Y)}" cy="${e(b-.2*c)}" r="${e(c*.1)}" fill="#fff"/>`)}return Y<0?`<g transform="translate(100 0) scale(-1 1)">${x}</g>`:x}var Ue=je({id:"caracol",name:"Caracol",material:"mother-of-pearl",shader:Ee,palettes:[{name:"abalone",a:"#dca94a",b:"#2b8c96",c:"#a58ade",ink:"#241a16",accent:"#1c7580",glow:"#93dcdc",surface:{light:"#ecf7f7",dark:"#08171a"}},{name:"nacre",a:"#94796a",b:"#ece1d8",c:"#e3bfcf",ink:"#1d1620",accent:"#7f6152",glow:"#f3cdd6",surface:{light:"#fbf3f3",dark:"#1a1210"}},{name:"plum",a:"#8a6a98",b:"#f0dcd6",c:"#bfe2d4",ink:"#1c1022",accent:"#735184",glow:"#dcc2e8",surface:{light:"#f8f2fa",dark:"#170f1b"}},{name:"paua",a:"#dfcfab",b:"#1f4f8a",c:"#38b59a",ink:"#1d1a14",accent:"#1c5a92",glow:"#83cfe0",surface:{light:"#edf5fa",dark:"#08131f"}},{name:"moss",a:"#71824f",b:"#f3c3b4",c:"#f5e2b8",ink:"#171c10",accent:"#566636",glow:"#f3cdb0",surface:{light:"#f8f6ec",dark:"#13170c"}},{name:"oil",a:"#a9b2c6",b:"#3a3560",c:"#93488c",ink:"#14131f",accent:"#6d4684",glow:"#c79ad6",surface:{light:"#f4f1f8",dark:"#110e1a"}},{name:"coral",a:"#c8746c",b:"#bfe2d2",c:"#e6d8f3",ink:"#2b1414",accent:"#a94f49",glow:"#c9ecdf",surface:{light:"#fbf1ef",dark:"#1c0f0f"}},{name:"mustard",a:"#c9973a",b:"#a3b6e2",c:"#f2c4da",ink:"#241a0c",accent:"#8f661a",glow:"#c3cdf0",surface:{light:"#fbf6ea",dark:"#191309"}},{name:"dusk",a:"#5b6aa8",b:"#f3c39c",c:"#f09db4",ink:"#12142a",accent:"#4a5896",glow:"#f8c4b0",surface:{light:"#f3f4fb",dark:"#0f1120"}},{name:"jade",a:"#efe2c8",b:"#3a8a68",c:"#cfd66e",ink:"#1a1e14",accent:"#2c7354",glow:"#a6dcae",surface:{light:"#f1f8f1",dark:"#0b1710"}},{name:"storm",a:"#d2bcb8",b:"#2f4450",c:"#75628f",ink:"#1b1518",accent:"#4d5f78",glow:"#a9b9cf",surface:{light:"#f3f4f6",dark:"#0f1317"}}],traits:{side:{choices:[1,-1],labels:{1:"right",[-1]:"left"}},coil:{range:[1.75,2.35]},spire:{choices:[.1,.3,.5,.8,1.5],labels:{.1:"flat",.3:"low",.5:"round",.8:"domed",1.5:"tower"}},size:{range:[.92,1.08]},relief:{choices:[0,0,1,2],labels:{0:"smooth",1:"ribs",2:"spikes"}},pattern:{choices:[0,0,1,2,3],labels:{0:"pure nacre",1:"bands",2:"spots",3:"flames"}},long:{range:[.9,1.08]},stalk:{range:[.75,1.25]},bulb:{range:[.95,1.15]},eye:{choices:[0,1,2],labels:{0:"oval",1:"round",2:"tall"}}},presets:{original:{palette:"abalone",traits:{side:1,coil:2,spire:.35,size:1,relief:0,pattern:0,long:1,stalk:1,bulb:1.05,eye:0}},marina:{palette:"jade",traits:{side:-1,coil:2.2,spire:.5,size:1,relief:0,pattern:0,long:1.02,stalk:1.15,bulb:1,eye:2}},bristle:{palette:"paua",traits:{side:1,coil:2.15,spire:.75,size:.98,relief:2,pattern:0,long:1,stalk:.8,bulb:1.12,eye:1}},ammonite:{palette:"plum",traits:{side:-1,coil:1.78,spire:.1,size:1.04,relief:1,pattern:0,long:.95,stalk:1.2,bulb:1.05,eye:0}},candy:{palette:"moss",traits:{side:1,coil:1.9,spire:.6,size:1,relief:0,pattern:1,long:1.05,stalk:.95,bulb:1.1,eye:1}},midnight:{palette:"oil",traits:{side:-1,coil:2.1,spire:1.5,size:1,relief:0,pattern:0,long:1,stalk:1,bulb:1,eye:1}},freckle:{palette:"coral",traits:{side:1,coil:2,spire:.2,size:1.02,relief:0,pattern:2,long:.98,stalk:1.1,bulb:1.08,eye:0}}},params:{hx:0,hy:0,la:1,lb:1,da:0,db:0,spread:.7,sway:0,lean:.1,bend:0,reach:0,ripple:0,hide:0,peek:0,roll:0,ride:0,sx:0,sy:0,slean:0,syaw:0,flow:0,beam:0,run:0,flash:0,sweep:0,pearl:0,px:0,py:0},angles:["roll"],transition:{seconds:.8},poster:{idle:1,thinking:1.2,working:1.4,waiting:.88,done:3.4,speaking:.7,failed:2},activities:{idle:(r,{time:o,energy:i})=>{let d=L(0,s(o*.55))**10,m=L(0,s(o*.55+2.4))**10;return{hy:.05+s(o*1.3)*.022*i,slean:s(o*1.3-.9)*.02*i,la:1.12-d*.42+s(o*.9)*.05,lb:1.08-m*.42+s(o*.8+2)*.05,da:s(o*.6)*.1,db:s(o*.47+1)*.12,ripple:.25,flow:s(o*.25)*.08}},listening:(r,{time:o})=>({spread:1,la:1.12+s(o*2.2)*.05,lb:1.1+s(o*2.2+1.2)*.05,lean:.85,wide:.55,hx:-.05,hy:.05+s(o*1.3)*.015,turn:.18,slean:-.04*g(1,r),ripple:.2}),thinking:(r,{time:o,traits:i})=>({run:1,beam:r*.55,flow:r*.05,lookY:.95,lookX:-.35*(i.side??1),nod:-.35,hy:.06+s(o*.9)*.02,spread:.3,la:1.2+s(o*.9)*.12,lb:.72-s(o*.9)*.12,bend:.12,sway:-.12+s(o*.7)*.06}),speaking:(r,{time:o,voice:i,energy:d})=>({mouth:.15+i,hy:.05+i*.05*d,hx:i*.035*d,nod:-.1+i*.16,la:1+s(o*4.2)*.17*d,lb:1+s(o*4.2+2.2)*.17*d,spread:.95+i*.2,slean:-i*.03,sway:s(o*2.1)*.08,ripple:.3}),working:(r,{traits:o})=>{let i=s(r*5.4),d=o.side??1;return{ride:1,roll:-r*2.7,hy:-.2+i*.015,hx:.03,nod:.25,spread:.55,la:.95+i*.28,lb:.95-i*.28,sway:-.3,open:.7,lookX:-.5*d,lookY:-.1,ripple:1,reach:.4}},waiting:(r,{time:o})=>{let i=r%1.7/1.7,d=oe=>te(-(((i-oe)*1.7)**2)/.0045),m=d(.32)+d(.52),E=i>.32?(i-.32)*1.7:9;return{hy:.36+s(o*1.4)*.015,hx:-.02,nod:-.1,la:1.05+m*.12,da:.42+m*.72-.25*be(.12,.26,i)*(1-be(.26,.32,i)),lb:1.35,db:-.05+s(o*2)*.04,lean:.25,wide:.55,turn:.1,roll:m*.05,slean:-m*.05,flash:te(-E*2.2),sweep:E*1.6}},done:(r,{time:o})=>{let i=g(1,r/.5),d=L(0,g(1,(r-.9)/.45)),m=d*d*(3-2*d),E=te(-L(0,r-1.4)*.8);return{joy:1,hy:.16*i+s(o*1.5)*.015,nod:-.12,spread:1.15+.25*E*m,la:1.12,lb:1.12,da:s(o*1.5)*.05,db:s(o*1.5+.6)*.05,reach:1,flash:r<2.4?g(1,r*4):0,sweep:r*2.6-.8,pearl:m,py:-.12*(1-m)+s(d*B)*.08,px:s(o*1.5)*.012,glow:.8,slean:-.05*i}},failed:(r,{time:o})=>({hide:1,roll:.62,slean:.9,dim:1,worry:1,lookY:-.35,lookX:s(o*.8)*.4,peek:.5+.5*s(o*.7),open:.8})},feelings:{happy:(r,{time:o})=>({joy:1,sway:s(o*3)*.14,spread:.25,glow:.5,hy:.03}),curious:(r,{time:o})=>({wide:.45,la:-.35,lb:.35,sway:.12,hx:.04,tilt:.03,lookX:.2+s(o)*.15}),worried:(r,{time:o})=>({worry:1,la:-.42,lb:-.42,hy:-.07,spread:-.25,lookX:s(o*1.9)*.3,lookY:-.2,dim:.2,x:s(o*19)*.004}),surprised:r=>({wide:1,mouth:.8,la:.38+.2*te(-r*4),lb:.38+.2*te(-r*4),spread:.45,hy:.1,hx:-.04,nod:-.15}),sleepy:(r,{time:o})=>({rest:1,la:-.5+s(o*.9)*.05,lb:-.42+s(o*.9+.8)*.05,spread:.7,hy:-.13+s(o*.9)*.02,nod:.15,dim:.1})},gestures:{nod:{seconds:1.1,pose:r=>({nod:s(r*B*4)*.5*(1-r),hy:-ne(s(r*B*2))*.1*(1-r),la:-ne(s(r*B*2))*.15*(1-r),lb:-ne(s(r*B*2))*.1*(1-r)})},wave:{seconds:1.8,pose:r=>{let o=s(r*B)**.6;return{lb:.45*o,db:o*(-.42+s(r*B*7)*.5),la:-.3*o,hy:.06*o,joy:g(1,o*1.4)}}},celebrate:{seconds:2,pose:r=>{let o=s(r*B),i=s(r*B*8);return{la:o*i*.45,lb:-o*i*.45,spread:o*.5,hy:o*.16,run:o,beam:r*4,glow:o,joy:g(1,o*2),slean:o*i*.06,reach:o}}}},still(r){return Qe(r)}}),Ye=Ue;export{Ue as caracol,Ye as default};
