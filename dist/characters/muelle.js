import"../chunks/6NFNJR2Q.js";import{d as Be,n as D}from"../chunks/WOGVYGGP.js";import"../chunks/PJ5KQHDG.js";var be=-.86,He=.24,ae=.62,se=.045,pe=[{h:.285,top:.31,w:.315,eye:0,gap:.118},{h:.225,top:.245,w:.33,eye:-.02,gap:.128},{h:.205,top:.205,w:.36,eye:0,gap:.112},{h:.25,top:.36,w:.4,eye:-.03,gap:.112},{h:.215,top:.235,w:.4,eye:0,gap:.135}],Z=e=>{let o=e.toFixed(4);return e<0?`(${o})`:o},ie=e=>pe.slice(0,-1).map((o,a)=>`t_head<${a}.5?${Z(o[e])}:`).join("")+Z(pe[pe.length-1][e]),Ge=`
const float EL=${Z(He)};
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
 W=t_wire;N=t_turns;HH=${ie("h")};HT=${ie("top")};HW=${ie("w")};EY=${ie("eye")};EG=${ie("gap")};
 if(t_head>2.5&&t_head<3.5)HT=.36;
 A0=${Z(ae)}/N;C0=2.*W*${Z(ae)};float rest=1.56*t_tall-HH-HT-${Z(se)}-.3*W-2.*W*N;FREE=max(rest*max(p_ext,0.),.004);LEN=2.*W*N+FREE;
 vec2 b=vec2(p_bx+p_tilt,p_bz);TH=max(length(b),2e-3);BD=TH<3e-3?vec2(1,0):b/TH;W0=soft(p_at/.22);NRM=1.-p_wave*.22*(soft((1.-p_at)/.22)+W0);
 float ce=cos(EL),se=sin(EL);Y=vec3(0,ce,se);vec3 Z=vec3(0,-se,ce);H=vec3(BD.x,0,0)+BD.y*Z;K=vec3(-BD.y,0,0)+BD.x*Z;
 float foot=(${Z(be)})+width(0.)*se+W;O=vec3(0,foot,0);FS=(t_loose==1.||t_loose==3.?2.7:.5)+p_twist;FE=FS+2.*PI*N;
 vec2 q=uv-vec2(p_x,p_y);float mid=foot+(LEN+HH+HT)*.45;if(abs(p_flip)>.001){q.y-=mid;q*=bfRot(p_flip);q.y+=mid;}
 // the head sits on the last turn
 vec3 A,N1,T;axis(LEN,A,N1,T);{vec3 e1=BD.x*N1-BD.y*K,e3=BD.y*N1+BD.x*K;
  float r=p_hr-p_level*TH*BD.x,p=p_hp+p_nod-p_level*TH*BD.y,y=p_turn+uGaze.x*.12;
  mat3 a=mat3(cos(r),-sin(r),0,sin(r),cos(r),0,0,0,1),c=mat3(1,0,0,0,cos(p),sin(p),0,-sin(p),cos(p)),d=mat3(cos(y),0,-sin(y),0,1,0,sin(y),0,cos(y));
  HM=mat3(e1,T,e3)*a*c*d;HC=A-T*W*.7+HM*vec3(0,HH+${Z(se)},0);}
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
`,{sin:s,cos:S,exp:Q,abs:ot,max:H,min:g,floor:Ze,PI:h,sqrt:Se}=Math,me=e=>e/Se(1+e*e),ve=e=>pe[e.head??0]??pe[0],qe=e=>{let o=ve(e);return 1.56*e.tall-o.h-o.top-se-.3*e.wire-2*e.wire*e.turns},_e=e=>be+1.56*e.tall+.09+(e.loose>1?.16:0),fe=(e,o,a=1.12)=>g(o,H(0,(a-_e(e))/qe(e)));function Xe(e,o,a=e.wire,n=e.turns){let v=ve(e),c=y=>o[y]??0,x=H(.004,(1.56*e.tall-v.h-v.top-se-.3*a-2*a*n)*H(0,c("ext"))),m=2*a*n+x,i=2*a*ae,_=ae/n,p=c("bx")+c("tilt"),j=c("bz"),E=H(.002,Se(p*p+j*j)),r=E<.003?[1,0]:[p/E,j/E],W=c("wave"),u=c("at"),t=1-W*.22*(me((1-u)/.22)+me(u/.22)),q=S(He),z=s(He),X=H(.01,m-2*i),C=y=>{let f=H(0,g(1,(y-_)/(1-2*_))),$=.2,T=(f<$?f*f/(2*$):f>1-$?1-$-(1-f)*(1-f)/(2*$):f-.5*$)/(1-$);return 2*a*n*y+x*(T-W*.22*(me((T-u)/.22)+me(u/.22)))/t},L=y=>{let f=y*2-1;return e.radius*(1-.86*B((y-1+.55/n)/(.55/n)))*(e.coil===1?1-.26*f:e.coil===2?.8+.3*f*f:e.coil===3?1.14-.34*f*f:1)},O=[0,q,z],U=[r[0],-r[1]*z,r[1]*q],le=[-r[1],-r[0]*z,r[0]*q],ce=be+L(0)*z+a,J=(...y)=>[0,1,2].map(f=>y.reduce(($,[T,F])=>$+T*F[f],0)),P=y=>{let f=H(0,g(1,(y-i)/X)),$=E*f,T=J([S($),U],[-s($),O]),F=J([s($),U],[S($),O]),I=J([X/E*(1-S($)),U],[X/E*s($)+g(y,i),O],[H(0,y-m+i),F]);return I[0]+=c("hump")*Q(-((f-u)**2)*22)*s(f*h)+c("ess")*.16*s(f*2*h)+c("mess")*.05*s(f*17+1)*g(1,f*5),I[1]+=ce,{A:I,N1:T,T:F}},M=(e.loose===1||e.loose===3?2.7:.5)+c("twist"),he=M+2*h*n;return{wire:y=>{let f=(y-M)/(2*h*n),{A:$,N1:T}=P(C(f)),F=L(f),I=s(y),re=S(y);return J([1,$],[F*(I*r[0]+re*r[1]),T],[F*(re*r[0]-I*r[1]),le])},axis:P,width:L,from:M,to:he,len:m,foot:ce,bend:p,W:a,N:n}}var B=e=>e<=0?0:e>=1?1:e*e*(3-2*e),de=(e,o,a)=>e<0?0:Q(-a*e)*S(2*h*o*e),oe=(e,o,a)=>e<0?0:Q(-a*e)*s(2*h*o*e),Ue=1.3;function Je(e,o){let x=(e-.42)/.44;if(e<.34)return{ext:1-.86*B(e/.34),hp:-.08*B(e/.34)};if(e<.42)return{ext:.14+1.36*((e-.34)/(.42-.34))**2};if(e<.86)return{ext:1.5-.35*x+.12*s(x*h*4)*(1-x),y:o*4*x*(1-x),curl:.8-2*x};let m=e-.86;return{ext:1+(1-B((m-.28)/.16))*-.95*s(g(1,m/.17)*h)*(m<.17?1:0)+oe(m-.17,4.2,6)*.42,bx:oe(m,3,5)*.16,hr:oe(m-.05,3,5)*.12,curl:de(m,4,5)*-1}}function Qe(e){let o=ve(e),a=e.wire,n=2*a*(e.turns-2*ae),v=H(1.34,n+.5),c=(v-n)/qe(e),x=2*a*ae,m=H(o.w,o.top)*.97-a,i=se+o.h,_=1.2,p=2.7;for(let r=0;r<14;r++){let W=(_+p)/2;x+v/W*s(W)+(x-a*.7)*S(W)+i*S(W*.7)>m?_=W:p=W}let j=v/_*(1-S(_))+(x-a*.7)*s(_)+i*s(_*.7),E=.32;return{ext:c,bx:_*S(E),bz:_*s(E),x:-(j*S(E))/2}}var et=({time:e,energy:o})=>({bx:.11*o*s(e*1.15),hr:-.05*o*s(e*1.15-.9),curl:.35*s(e*1.15-1.3)}),ue=Be({id:"muelle",name:"Muelle",material:"polished steel",shader:Ge,palettes:[{name:"steel",a:"#c4cad3",b:"#e23a2c",c:"#f4e3c4",ink:"#1f1013",accent:"#bd2a1f",glow:"#f6b0a6",surface:{light:"#f4f5f7",dark:"#15171b"}},{name:"brass",a:"#e0a83e",b:"#155c5c",c:"#f3dfae",ink:"#fff4dc",accent:"#8a5d0c",glow:"#f5d58c",surface:{light:"#faf5e8",dark:"#12190f"}},{name:"copper",a:"#dd8055",b:"#f3e8d4",c:"#3f8f84",ink:"#3a1d12",accent:"#a34c25",glow:"#f7c0a0",surface:{light:"#fbf3ec",dark:"#1d130d"}},{name:"gunmetal",a:"#6b7482",b:"#f4b71c",c:"#e9ecf0",ink:"#1d1a12",accent:"#7c5a00",glow:"#f8dc8a",surface:{light:"#f3f4f6",dark:"#121417"}},{name:"cherry",a:"#e0263c",b:"#f6f2ea",c:"#e0263c",ink:"#2a1216",accent:"#b8162c",glow:"#fbb1b6",surface:{light:"#fdf2f2",dark:"#1d0c10"}},{name:"cobalt",a:"#3563e6",b:"#fdf0d8",c:"#ff7f50",ink:"#17204d",accent:"#2349c0",glow:"#abc0ff",surface:{light:"#f0f3fd",dark:"#0c1126"}},{name:"mint",a:"#4fc7a1",b:"#28304f",c:"#ff8f6b",ink:"#eafff6",accent:"#187457",glow:"#a9efd8",surface:{light:"#eef9f5",dark:"#0c1a18"}},{name:"rose gold",a:"#e8a791",b:"#7a2747",c:"#f8ded2",ink:"#ffeae4",accent:"#96405a",glow:"#f8cfc2",surface:{light:"#fcf3f1",dark:"#1e1116"}},{name:"black chrome",a:"#474d59",b:"#dfe3ea",c:"#ff5a36",ink:"#17191e",accent:"#c23a18",glow:"#c9d1de",surface:{light:"#f1f2f4",dark:"#101215"}},{name:"violet",a:"#8c5cf0",b:"#ffd25e",c:"#fff4d6",ink:"#2a1650",accent:"#6636c9",glow:"#d0b8ff",surface:{light:"#f6f2fe",dark:"#150e26"}},{name:"nickel",a:"#d6cfc0",b:"#2f7fe0",c:"#fff6e0",ink:"#0d1c3a",accent:"#1f62b8",glow:"#b3d4fb",surface:{light:"#f3f6fa",dark:"#0e141d"}},{name:"orange",a:"#ff7a1f",b:"#2b2d33",c:"#ff7a1f",ink:"#fff1e2",accent:"#b34a00",glow:"#ffc79a",surface:{light:"#fdf4ec",dark:"#1a120b"}}],traits:{turns:{range:[3.2,4.4]},coil:{choices:[0,0,1,2,3],labels:{0:"straight",1:"cone",2:"hourglass",3:"barrel"}},head:{choices:[0,1,2,3,4],labels:{0:"ball",1:"cap",2:"nut",3:"bell",4:"button"}},loose:{choices:[0,0,1,2,3],labels:{0:"none",1:"tail",2:"curl",3:"tail and curl"}},finish:{choices:[0,0,1],labels:{0:"polished",1:"enamelled"}},band:{choices:[0,1],labels:{0:"plain",1:"striped"}},wire:{range:[.056,.078]},radius:{range:[.32,.4]},tall:{range:[.95,1.06]},eyeSize:{range:[.95,1.15]}},presets:{original:{palette:"steel",traits:{turns:3.75,coil:0,head:0,loose:0,finish:0,band:0,wire:.066,radius:.36,tall:1.02,eyeSize:1.08}},campana:{palette:"brass",traits:{turns:4.2,coil:1,head:3,loose:0,finish:0,band:1,wire:.062,radius:.38,tall:1.04,eyeSize:1.05}},tuerca:{palette:"gunmetal",traits:{turns:3.6,coil:0,head:2,loose:1,finish:0,band:0,wire:.078,radius:.36,tall:.98,eyeSize:1.1}},rizo:{palette:"cherry",traits:{turns:4.4,coil:2,head:0,loose:2,finish:1,band:0,wire:.06,radius:.38,tall:.98,eyeSize:1.1}},boton:{palette:"mint",traits:{turns:4.6,coil:0,head:4,loose:0,finish:1,band:1,wire:.058,radius:.33,tall:1.05,eyeSize:1.1}},barril:{palette:"copper",traits:{turns:4.2,coil:3,head:1,loose:3,finish:0,band:1,wire:.064,radius:.35,tall:1,eyeSize:1.1}}},params:{ext:1,bx:0,bz:0,wave:0,at:.5,ess:0,hump:0,mess:0,twist:0,flip:0,hr:0,hp:0,level:.55,curl:0,low:0},angles:["twist","flip"],transition:{seconds:.55,ease:e=>1-Q(-7.5*e)*S(e*8.4)*(1-e*e)},poster:{idle:1,listening:1.2,thinking:1.1,speaking:.7,working:.62,waiting:.66,done:4,failed:3},activities:{idle:(e,o)=>{let a=o.time%5.2;return{...et(o),ext:1+.03*s(o.time*1.7)+oe(a,5,3.2)*.07}},listening:(e,{time:o})=>({ext:1.3+.03*s(o*2.2),bx:.42+de(e,1.8,4)*-.1,bz:.5,level:.45,hr:.16+.04*s(o*1.6),wide:.45,lookX:-.1,curl:.3}),thinking:(e,{time:o,traits:a})=>{let n=e/1.5%1,v=-.25+1.5*n,c=Q(-(((n-.86)/.09)**2));return{ext:1+fe(a,.52,1.08)*(.78+.22*c),wave:.97,at:v,hump:.17,bx:-.16+.05*s(o*.9),hr:-.1,hp:-.26-.1*c,lookX:.5,lookY:.95,curl:-.6*c}},speaking:(e,{time:o,voice:a,traits:n})=>({ext:.74+(.26+fe(n,.4))*a,wave:.7-2.3*a,at:.84,bx:.07*s(o*2.1),hp:-.14*a,hr:.05*s(o*2.6+1),curl:a*.5}),working:e=>{let o=e*2.7%1,a=Ze(e*2.7),n=o<.4?B(o/.4):1-B((o-.4)/.6);return{ext:.86-.8*n,twist:(a+B(o/.8))*.9,lookY:-.55,open:.8,hp:.1+.05*n,curl:.8-1.6*n}},waiting:(e,{traits:o})=>({...Je(e%Ue,g(.34,1.13-_e(o))),wide:.7,lookY:.06}),done:(e,o)=>{let a=1+H(.2,fe(o.traits,.9,1.06)),n=.3,v=.95,c=(e-n)/(v-n),x=e-v,m=B((e-1.6)/1);return e<n?{ext:1-.95*B(e/.24),joy:B(e/.2)}:e<v?{ext:.05+1.1*Q(-(((c-.12)/.14)**2))+.6*B((c-.7)/.3),y:.4*4*c*(1-c),flip:B((c-.08)/.8)*2*h,joy:1,curl:-1}:{ext:a-(a-.5)*Q(-x*5)*S(x*2*h*2.6),wave:-.5*m,at:.5,bx:oe(x,2.2,3)*.2-.16*m+.05*m*s(o.time*1.6),ess:.35*m,level:.3,hr:.14*m,hp:-.1*m,joy:1,glow:1,curl:de(x,3,3)+.3*m}},failed:(e,{traits:o})=>{let a=Qe(o),n=oe(e-.4,2.4,3)*.05;return{...a,y:.08,low:.08,bx:a.bx-n,mess:1,level:.3,hr:.1+.025*s(e*1.3),hp:-.5,worry:1,dim:1,open:.75,lookY:-.1,lookX:-.5,curl:-1.2}}},feelings:{happy:(e,{time:o})=>({joy:1,glow:.6,ext:.1+.16*s(o*7),bx:.16*s(o*3.5),hr:-.1*s(o*3.5-.7),curl:.8*s(o*3.5-1.2)}),curious:(e,{time:o})=>({wide:.5,ext:.22,bx:.34+.03*s(o*1.4),hr:.2,lookX:.4,lookY:.15,curl:.6}),worried:(e,{time:o})=>({worry:1,ext:-.36+.03*s(o*34),hr:.02*s(o*34+1),hp:.1,bx:-.08,lookX:.3*s(o*1.9),lookY:-.2,curl:-.9,dim:.15}),surprised:e=>({wide:1,mouth:.9,ext:.42+.5*de(e,3.2,4),hp:-.12,curl:de(e,4,3)}),sleepy:(e,{time:o})=>({rest:1,ext:-.42+.07*s(o*1.1),bx:.3+.04*s(o*1.1),hr:.22,hp:.12,curl:-1,dim:.08})},gestures:{nod:{seconds:.9,pose:e=>{let o=H(0,s(e*h*4))*(1-e*.45);return{hp:o*.34,ext:-o*.32,lookY:-o*.4}}},wave:{seconds:1.7,pose:e=>{let o=s(e*h)**.7,a=s(e*h*6);return{bx:o*a*.62,hr:-o*s(e*h*6-.8)*.2,ext:o*.25,curl:o*-a,joy:g(1,o*1.4)}}},celebrate:{seconds:1.8,pose:(e,{traits:o})=>{let a=e*3,n=a%1,v=4*n*(1-n),c=g(1,s(e*h)*3);return{y:v*H(.05,g(.24,1.17-_e(o)-fe(o,.32)*qe(o)))*c,ext:c*(fe(o,.32)*v-.45*(1-v)**3),twist:B(e)*h*4,bx:c*.18*s(a*h),curl:c*(1-2*n),joy:c,glow:c}}}},still({look:e,colors:{a:o,b:a,c:n,ink:v},traits:c,activity:x,feeling:m,tiny:i,uid:_}){let p=i?{...c,coil:c.coil,radius:c.radius*1.04}:c,j={ext:1,level:.55,open:1,at:.5},E={time:1,look:e,traits:c,energy:1,voice:.9};for(let[l,b]of Object.entries(ue.activities[x](ue.poster?.[x]??1,E)))j[l]=b??0;if(m!=="neutral")for(let[l,b]of Object.entries(ue.feelings[m](2,E)))j[l]=(j[l]??0)+(b??0);let r=l=>j[l]??0,W=g(1,r("dim")),u=Xe(p,j,i?.1:p.wire,i?2.7:p.turns),t=l=>+l.toFixed(1),q=l=>t(50+l*50),z=l=>t(50-l*50),X=l=>D(l,"#9a9ca1",W*.6),C=X(o),L=X(a),O=X(n),U=(l,b)=>{let k=(b-l)/3,N="";for(let Y=0;Y<=3;Y++){let we=l+k*Y,R=u.wire(we),xe=.01,Ae=u.wire(we+xe),Ne=u.wire(we-xe),ge=(Ae[0]-Ne[0])/(2*xe)*(k/3),ke=(Ae[1]-Ne[1])/(2*xe)*(k/3);Y?N+=`${q(R[0]-ge)} ${z(R[1]-ke)} ${q(R[0])} ${z(R[1])}${Y<3?`C${q(R[0]+ge)} ${z(R[1]+ke)} `:""}`:N=`M${q(R[0])} ${z(R[1])}C${q(R[0]+ge)} ${z(R[1]+ke)} `}return N},le="",ce="",J="";for(let l=Math.ceil(u.from/h-.5);h*(l-.5)<u.to;l++){let b=H(h*(l-.5),u.from),K=g(h*(l+.5),u.to);if(!(K-b<.05))if(l%2)le+=U(b,K);else{ce+=U(b,K);let k=.42,N=H(b,h*l-h/2+k),Y=g(K,h*l+h/2-k);Y-N>.3&&(J+=U(N,Y))}}let P=u.W*100,M=(l,b,K,k=0,N=1)=>`<path d="${l}" stroke="${b}" stroke-width="${t(P*K)}"${k?` transform="translate(${t(-k*.3)} ${t(-k)})"`:""}${N<1?` opacity="${N}"`:""}/>`,he=(l,b)=>`<linearGradient id="${_}${l}" gradientUnits="userSpaceOnUse" x1="${q(-u.width(.4))}" y1="0" x2="${q(u.width(.4))}" y2="0"><stop offset="0" stop-color="${D(C,"#14151c",.22)}"/><stop offset=".22" stop-color="${D(C,"#14151c",b)}"/><stop offset=".68" stop-color="${D(C,"#14151c",b)}"/><stop offset="1" stop-color="${D(C,"#14151c",.4)}"/></linearGradient>`,ze=`url(#${_}f)`,y=parseInt(o.slice(1,3),16)+parseInt(o.slice(3,5),16)+parseInt(o.slice(5,7),16)<270,f=y?D(C,"#a9b3c4",.3):D(C,"#14151c",.62),$=(l,b=l,K="round")=>i?M(l,y?f:D(C,"#14151c",.46),1)+M(l,C,.5,P*.14):M(l,f,1).replace("/>",` stroke-linecap="${K}"/>`)+M(l,ze,.78,P*.03)+M(b,D(C,"#14151c",.55),.15,-P*.1,.75)+M(b,D(C,"#ffffff",W?.3:.88),.2,P*.18),T=ve(p),F=u.axis(u.len),I=r("bx")*(1-r("level"))+r("hr"),re=[F.A[0]-F.T[0]*u.W*.7,F.A[1]-F.T[1]*u.W*.7],Pe=t(I*180/h),Te=q(re[0]),Me=z(re[1]),d=t(-(T.h+se)*50),w=t(T.w*50),A=T.top*50,V=T.h*50,Fe=[`<circle cy="${d}" r="${w}"/>`,`<path d="M${-w} ${t(d+V-3.5)}V${t(d-A+9.5)}q0 -9.5 9.5 -9.5H${t(w-9.5)}q9.5 0 9.5 9.5V${t(d+V-3.5)}q0 3.5 -3.5 3.5H${t(3.5-w)}q-3.5 0 -3.5 -3.5Z"/>`,`<rect x="${-w}" y="${t(d-A)}" width="${w*2}" height="${t(A+V)}" rx="2.6"/>`,`<path d="M${-w} ${t(d+V)}C-13 ${t(d+5)} -17 ${t(d-14)} 0 ${t(d-14)}S13 ${t(d+5)} ${w} ${t(d+V)}Z"/>`,`<ellipse cy="${d}" rx="${w}" ry="${t(A)}"/>`][p.head],De=H(-1,g(1,r("lookX")))*3.2,ne=t(d+(p.head===4?.6:2)-T.eye*50-H(-1,g(1,r("lookY")))*3.4+(i?0:r("hp")*8)),G=p.eyeSize*(i?1.65:1.08)*(1+.28*g(1,r("wide"))),Ke=T.gap*50*(i?1.25:1),ee="";for(let l of[-1,1]){let b=t(l*Ke+De),K=k=>`<path d="M${t(b-3*G)} ${t(ne-k*.25*G)}q${t(3*G)} ${t(k*G)} ${t(6*G)} 0" fill="none" stroke="${v}" stroke-width="${t(i?3.6:2*G)}" stroke-linecap="round"/>`;if(r("joy")>.5)ee+=K(-5);else if(r("rest")>.5)ee+=K(4);else{let k=3.8*G*H(.4,g(1,r("open")))*(i?.85:1),N=g(2.55*G,k),Y=g(1,r("worry"));ee+=`<rect x="${t(b-N)}" y="${t(ne-k)}" width="${t(N*2)}" height="${t(k*2)}" rx="${t(N)}" fill="${v}"${Y?` transform="rotate(${t(-l*24*Y)} ${b} ${ne})"`:""}/>`,!i&&!W&&k>2.5&&parseInt(v.slice(1,3),16)<128&&(ee+=`<circle cx="${t(b-.8)}" cy="${t(ne-1.5)}" r=".8" fill="#fff"/>`)}}r("mouth")>.3&&!i&&(ee+=`<ellipse cx="${t(De)}" cy="${t(ne+6.4)}" rx="1.7" ry="2.1" fill="${v}"/>`);let je=p.loose>1?`<path d="M0 ${t(d-A+2)}q${t(.5+r("curl")*2.5)} -13.5 ${t(9.5+r("curl")*6)} -6.5" fill="none" stroke-linecap="round" stroke="${D(C,"#14151c",.35)}" stroke-width="${t(P*.62)}"/>${i?"":`<path d="M0 ${t(d-A+2)}q${t(.5+r("curl")*2.5)} -13.5 ${t(9.5+r("curl")*6)} -6.5" fill="none" stroke-linecap="round" stroke="${D(C,"#ffffff",.5)}" stroke-width="${t(P*.22)}" transform="translate(-.4 -.5)"/>`}`:"",te=u.wire(u.from),ye=u.width(0),Ce=p.loose===1||p.loose===3?`M${q(te[0])} ${z(te[1])}Q${q(ye*1.25)} ${z(te[1]-.02)} ${q(ye*1.5+.06)} ${z(te[1]+.16)}`:"",Ye=p.head===3?"":`<ellipse cx="${t(-w*.42)}" cy="${t(d-A*.55)}" rx="${t(w*.24)}" ry="${t(A*.16)}" transform="rotate(-24 ${t(-w*.42)} ${t(d-A*.55)})" fill="#fff" opacity="${W?.2:.75}"/>`,Re=i?L:`url(#${_}h)`,Le=i?"":`<defs><radialGradient id="${_}h" gradientUnits="userSpaceOnUse" cx="${t(-w*.35)}" cy="${t(d-A*.5)}" r="${t(w*1.75)}"><stop offset=".25" stop-color="${D(L,"#ffffff",.12)}"/><stop offset=".6" stop-color="${L}"/><stop offset="1" stop-color="${D(L,"#14101c",.42)}"/></radialGradient>${he("f",0)}${he("b",.56)}</defs>`,$e=[-8.6,-7.2,0,9.4,-6.6][p.head],We=[13,16,0,15.6,16.2][p.head],Oe=i?"":(p.head===2?`<path d="M9 ${t(d-A)}H${t(w-2.6)}q2.6 0 2.6 2.6V${t(d+V-2.6)}q0 2.6 -2.6 2.6H9Z" fill="#14101c" opacity=".2"/><path d="M-9 ${t(d-A)}H${t(2.6-w)}q-2.6 0 -2.6 2.6V${t(d+V-2.6)}q0 2.6 2.6 2.6H-9Z" fill="#14101c" opacity=".09"/>`:"")+(p.band?p.head===2?`<path d="M${t(1.6-w)} ${t(d-A+1.3)}H${t(w-1.6)}M${t(1.6-w)} ${t(d+V-1.3)}H${t(w-1.6)}" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`:`<path d="M${-We} ${t(d+$e)}Q0 ${t(d+$e+(p.head===3?1.6:4))} ${We} ${t(d+$e)}" fill="none" stroke="${O}" stroke-width="2.2"/>`:""),Ie=`<g transform="translate(${Te} ${Me}) rotate(${Pe})">${je}<rect x="-9" y="-3" width="18" height="6.4" rx="1" fill="${O}"/><g fill="${Re}">${Fe}</g>${Oe}${p.head===3?`<circle cy="${t(d-15)}" r="3.2" fill="${O}"/>`:""}${i?"":Ye}${ee}</g>`,Ee=z(be),Ve=q(r("x"));return`${Le}${i?"":`<ellipse cx="${Ve}" cy="${t(Ee-2.4)}" rx="${t(ye*58)}" ry="4.6" fill="#000" opacity="${r("y")>.1?.1:.17}"/>${x==="failed"?`<ellipse cx="${t(Te+r("x")*50+12)}" cy="${t(Ee+.5)}" rx="${t(T.w*56)}" ry="4" fill="#000" opacity=".17"/>`:""}`}<g transform="${i&&x!=="failed"?`translate(50 93) scale(${x==="waiting"||x==="done"?1.1:1.22}) translate(-50 -93) `:""}translate(${t(r("x")*50)} ${t(-r("y")*50)})"><g fill="none" stroke-linecap="round">${Ce?$(Ce):""}${M(le,i&&!y?D(C,"#14151c",.55):f,1)}${i?"":M(le,`url(#${_}b)`,.78,P*.03)}${i?"":`<circle cx="${q(te[0])}" cy="${z(te[1])}" r="${t(P/2)}" fill="${f}" stroke="none"/>`}${$(ce,J,"butt")}</g>${Ie}</g>`}}),at=ue;export{at as default,ue as muelle};
