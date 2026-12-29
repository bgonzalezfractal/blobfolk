import"../chunks/VYNFVM6C.js";import{d as he,k as E}from"../chunks/ACZTYUNL.js";import"../chunks/PJ5KQHDG.js";var _e=`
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
`,U=-.86,D=.02,{sin:s,cos:Z,exp:be,abs:de,max:_,min:u,floor:ee,PI:f,sqrt:ue}=Math,$e=[{k:10,w:.5,h:.24,d:.4},{k:0,w:.54,h:.21},{k:0,w:.64,h:.13},{k:5,w:.58,h:.17},{k:1,w:.58,h:.23,u:.4},{k:11,w:.62,h:.22,u:.4,d:.34},{k:14,w:.56,h:.24,d:.34},{k:4,w:.54,h:.23}],Ye=[{k:12,w:.5,h:.43,d:.3},{k:0,w:.46,h:.33},{k:10,w:.42,h:.36,d:.38},{k:2,w:.5,h:.41},{k:1,w:.52,h:.34,u:.35},{k:1,w:.36,h:.34,u:.53},{k:5,w:.56,h:.23}],Te=[{k:11,w:.42,h:.27,u:.03,d:.28},{k:1,w:.4,h:.32,u:.03},{k:3,w:.43,h:.2},{k:13,w:.45,h:.215,d:.17},{k:2,w:.27,h:.255},{k:10,w:.23,h:.21,d:.23},{k:0,w:.34,h:.13},{k:4,w:.42,h:.2},{k:5,w:.33,h:.12},{k:12,w:.29,h:.27,d:.13},{k:14,w:.45,h:.215,d:.16}],se=(e,t)=>e[ee(t??0)]??e[0];function me(e){let t=se($e,e.base),o=se(Ye,e.middle),r=se(Te,e.top),l=e.tall||1,a=u(1.1,_(.88,(1.62-(e.extra===3?.1:0))/(2*(t.h+o.h+r.h)+D*2))),c=(x,T,p)=>({k:x.k,w:x.w*a*T,h:x.h*a*p,d:(x.d??x.w)*a,u:(x.u??x.w)*a*T}),d=c(t,e.wide||1,1),n=c(o,1,o.k%10===2||o.k===5?1:l),b=c(r,e.hat||1,1);return{b:d,m:n,t:b,peg:e.extra===3?.13:0,pegY:r.k===5?b.h*1.15:b.h+.05}}function we(e){let t=e.k%10,o=[];if(t===0)return[[-e.w,-e.h],[-e.w,e.h],[e.w,e.h],[e.w,-e.h]];if(t===1)return[[-e.w,-e.h],[-e.u,e.h],[e.u,e.h],[e.w,-e.h]];if(t===5){for(let d=0;d<=8;d++){let n=f/2+d/8*f;o.push([-e.w+e.h+Z(n)*e.h,-s(n)*e.h])}return[...o,...o.map(([d,n])=>[-d,-n])]}if(t===2){let d=Math.asin(u(1,e.h/e.w));for(let n=0;n<=12;n++){let b=-d+n/12*2*d;o.push([-Z(b)*e.w,s(b)*e.w])}return[...o,...o.map(([n,b])=>[-n,-b])]}let r=2*e.h,l=(e.w*e.w+r*r)/(2*r),a=Math.asin(u(1,e.w/l)),c=t===4?-1:1;for(let d=0;d<=20;d++){let n=-a+d/20*2*a;o.push([s(n)*l,c*(Z(n)*l-l+e.h)])}return o}var ae=(e,t)=>{let o=0;for(let[r,l]of we(e))o=_(o,r*s(t)-l*Z(t));return o},ze=e=>{let t=e.k%10;return t===1?f-Math.atan2(2*e.h,e.w-e.u):t===3?1.95:t===4?.5:t===5?1.25:f/2};function B({traits:e},t,o={}){let r=me(e),{b:l,m:a,t:c}=r,d=t.g0??0,n=t.g1??D,b=t.g2??D,x=t.swap??0,T=e.side||1,p=t.mTilt??0,I=t.mPitch??0,$=t.tTilt??0,w=t.tPitch??0,V=(i,h,z)=>de(s(h))*(i.k%10===2?ue(_(0,i.w*i.w-i.h*i.h)):i.k%10===4?.05:i.w)+de(s(z))*i.d*.9,F=V(a,p,I),M=(i,h)=>{let z=U+d+i.h,Y=U+d+2*i.h+n+F+a.h;return{l:z,c:Y,h:Y+a.h+F*.5+b+V(h,$,w)+h.h}},X=M(l,c),j=M(c,l),S=(1-Z(x*f))/2,C=s(x*f),te=i=>C*u(.8,1.2-i.w),G=i=>-C*(i.d+a.d*.7),v=(i,h,z)=>i+(h-i)*z,g=t.fall??0,K=ze(c)+$,oe=v(X.l,j.h,S),R=v(X.c,j.c,S),ie=v(v(X.h,j.l,S),U+ae(c,K),g),A=i=>i.k%10===5?i.h:.04,N=(i,h,z)=>{let Y=A(h);return{[`${i}K`]:h.k,[`${i}W`]:h.w-Y,[`${i}H`]:h.h-Y,[`${i}D`]:h.d-Y,[`${i}U`]:h.k%10===1?_(.002,h.u-Y):h.u,[`${i}R`]:Y,[`${i}B`]:z}},L=i=>ue(_(i.w,i.k%10===1?i.u:0)**2+i.h**2+(i.k>9?i.d**2:0)),ce=a.k===5?.76:1,J=u(a.w,a.k%10===1?a.u:9);return{...N("b",l,L(l)),...N("m",a,L(a)+(e.extra===1?.16:e.extra===2?.06:0)),...N("t",c,L(c)+r.peg),bX:(t.bX??0)-te(l)*T,bY:oe,bZ:G(l),bYaw:t.bYaw??0,bTilt:t.bTilt??0,mX:t.mX??0,mY:R,mZ:0,mYaw:t.mYaw??0,mTilt:p,mPitch:I,tX:v(t.tX??0,u(l.w+ae(c,K-f/2)*.85,1.42-ae(c,K+f/2))*T,g)+te(c)*T,tY:ie,tZ:v(t.tZ??0,.42,g)+G(c),tYaw:t.tYaw??0,tTilt:v($,K*T,g),tPitch:w,pop:t.pop??0,ballY:R+a.h+.1+(t.ball??0)*.1,pegY:r.pegY,mSide:a.k%10===1?(a.w+a.u)/2:a.w,eyeX:u(J*.52,(e.eye===2?.25:.19)*(e.gap||1)),eyeK:ce*(e.eyeSize||1),bFoot:l.k%10===4?l.w*.55:l.w,bDeep:l.k>9?l.d:l.k%10===4?l.w*.55:l.w,bLow:l.h,tFoot:c.w*.85,tLow:v(c.h,ae(c,K),g),...o}}var O=e=>e<=0?0:e>=1?1:1+2.1*(e-1)**3+1.1*(e-1)**2,k=e=>e<=0?0:e>=1?1:e*e*(3-2*e),re=(e,t,o=.22)=>{let r=(e-t+o)/o;return r<=0?1:r<1?1-r*r:r<1.7?.07*s((r-1)/.7*f):0},xe=(e,t,o)=>e<=t||e>=t+o?0:s((e-t)/o*f),ge=.36;function Pe(e){let t=e/ge,o=ee(t),r=o%8,l=O((t-o)/.8),a=t-o<.8?s((t-o)/.8*f):0,c=n=>{let b=ee(o/8)*n.length;for(let x of n)b+=x<r?1:x===r?l:0;return b},d=r<2?0:r===2?k((t-o)/.95):r<6?1:r===6?1-k((t-o)/.95):0;return{g0:.03,g1:.075,g2:.075+(r===0||r===7?a*.12:0),swap:d,tYaw:c([0,3,5])*(f/2),bYaw:-c([1,4,7])*(f/2),mX:(r===1||r===4?1:r===5?-1:0)*a*.09,mTilt:(r===3?1:r===7?-1:0)*a*.1}}var Q=e=>e.traits.side||1,le=he({id:"pila",name:"Pila",material:"matte ceramic",shader:_e.replace(/FLOOR/g,`(${U.toFixed(3)})`),palettes:[{name:"studio",a:"#dedad3",b:"#41464e",c:"#d9481c",ink:"#23211f",accent:"#c23f16",glow:"#f0a083",surface:{light:"#f5f5f4",dark:"#18191b"}},{name:"garden",a:"#f2e7d0",b:"#8fa384",c:"#c8643f",ink:"#33291f",accent:"#a34a29",glow:"#d8e0c6",surface:{light:"#f7f4ea",dark:"#171b16"}},{name:"cobalt",a:"#f3f1ea",b:"#2348b8",c:"#f5bd1f",ink:"#16204a",accent:"#1f43b0",glow:"#a9bcf5",surface:{light:"#f2f4fb",dark:"#0f1426"}},{name:"poster",a:"#efe4cd",b:"#2c2b2d",c:"#c9202b",ink:"#1c1a1a",accent:"#b81a25",glow:"#f2a6a2",surface:{light:"#f8f4ea",dark:"#1a1716"}},{name:"sorbet",a:"#ffd9cf",b:"#a9c9e8",c:"#f2c84b",ink:"#5a3440",accent:"#a8506a",glow:"#ffe3dc",surface:{light:"#fff5f2",dark:"#211820"}},{name:"porcelain",a:"#f4f2ee",b:"#e6e3dd",c:"#e2562b",ink:"#2b2a2c",accent:"#bf431c",glow:"#ffffff",surface:{light:"#f1f0ee",dark:"#1a1a1c"}},{name:"night",a:"#4b5059",b:"#d9d3c7",c:"#e9a13b",ink:"#fff3dc",accent:"#8f5f13",glow:"#f3cf96",surface:{light:"#f3f2ef",dark:"#131518"}},{name:"plum",a:"#e9c7cf",b:"#6b2f4e",c:"#e97f4f",ink:"#3b1429",accent:"#7d3259",glow:"#f2c3cf",surface:{light:"#fbf2f4",dark:"#1e1118"}},{name:"lagoon",a:"#dcebe3",b:"#1f6f6b",c:"#f08a6c",ink:"#123836",accent:"#1a6460",glow:"#a8dcd4",surface:{light:"#eff7f4",dark:"#0e1b1b"}},{name:"mustard",a:"#e3b23c",b:"#5b4636",c:"#f2ead9",ink:"#33241a",accent:"#835f0c",glow:"#f3d88c",surface:{light:"#faf5e6",dark:"#1c1710"}}],traits:{base:{choices:[0,1,2,3,4,5,6,7],labels:{0:"block",1:"drum",2:"disc",3:"ring",4:"cone",5:"plinth",6:"rocker",7:"bowl"}},middle:{choices:[0,1,2,3,4,5,6],labels:{0:"wheel",1:"drum",2:"cube",3:"bead",4:"cone",5:"pot",6:"ring"}},top:{choices:[0,1,2,3,4,5,6,7,8,9,10],labels:{0:"prism",1:"cone",2:"dome",3:"half-moon",4:"ball",5:"cube",6:"disc",7:"bowl",8:"ring",9:"coin",10:"boat"}},order:{choices:[0,0,1],labels:{0:"accent on top",1:"accent below"}},glaze:{choices:[1,0,2,3],labels:{0:"plain",1:"speckled",2:"dipped",3:"ringed"}},eye:{choices:[0,1,2,3],labels:{0:"round",1:"slots",2:"wide-set dots",3:"half circles"}},extra:{choices:[0,0,1,2,3],labels:{0:"none",1:"handle",2:"knobs",3:"peg"}},side:{choices:[1,-1],labels:{1:"right",[-1]:"left"}},wide:{range:[.92,1.08]},tall:{range:[.92,1.1]},hat:{range:[.92,1.1]},eyeSize:{range:[.95,1.2]},gap:{range:[.92,1.15]}},presets:{original:{palette:"studio",traits:{base:0,middle:0,top:0,order:0,glaze:1,eye:0,extra:0,side:1,wide:1,tall:1,hat:1,eyeSize:1.1,gap:1}},mug:{palette:"garden",traits:{base:2,middle:1,top:2,order:0,glaze:2,eye:1,extra:1,side:1,wide:1,tall:1.1,hat:1.08,eyeSize:1.1,gap:1}},robot:{palette:"cobalt",traits:{base:6,middle:2,top:4,order:0,glaze:0,eye:3,extra:2,side:1,wide:1.05,tall:.95,hat:1,eyeSize:1.1,gap:1}},totem:{palette:"poster",traits:{base:3,middle:5,top:10,order:1,glaze:3,eye:2,extra:0,side:1,wide:1,tall:1.05,hat:1.05,eyeSize:1.2,gap:1}},bottle:{palette:"porcelain",traits:{base:1,middle:4,top:1,order:0,glaze:0,eye:1,extra:0,side:1,wide:1.05,tall:1.1,hat:.7,eyeSize:1,gap:.95}},owl:{palette:"night",traits:{base:7,middle:3,top:8,order:0,glaze:1,eye:0,extra:3,side:-1,wide:1,tall:1,hat:1.05,eyeSize:1.2,gap:1.1}}},params:{bX:0,bY:0,bZ:0,bYaw:0,bTilt:0,mX:0,mY:0,mZ:0,mYaw:0,mTilt:0,mPitch:0,tX:0,tY:0,tZ:0,tYaw:0,tTilt:0,tPitch:0,bK:0,bW:0,bH:0,bD:0,bU:0,bR:0,bB:0,mK:0,mW:0,mH:0,mD:0,mU:0,mR:0,mB:0,tK:0,tW:0,tH:0,tD:0,tU:0,tR:0,tB:0,mSide:0,eyeX:0,eyeK:1,pop:0,ballY:0,pegY:0,bFoot:0,bDeep:0,bLow:0,tFoot:0,tLow:0},angles:["bYaw","mYaw","tYaw"],transition:{seconds:.42,ease:e=>1+1.6*(e-1)**3+.6*(e-1)**2},poster:{idle:1,listening:1.4,thinking:.75,speaking:.7,working:ge*2.45,waiting:.62,done:3.6,failed:4},activities:{idle:(e,t)=>{let o=ee(t.time/4.6),r=t.time-o*4.6,l=(o*7+(o>>2))%3,a=(O((r-.6)/.32)-O((r-2.1)/.32))*(o%2?.3:-.3)*t.energy;return B(t,{g2:D+.006+.006*s(t.time*1.6),bYaw:l===0?a:0,mYaw:l===1?a*.6:0,tYaw:l===2?a:0})},listening:(e,t)=>{let o=Q(t),r=ee(e/1.9),l=e-r*1.9,a=O((l-.9)/.25)-O((l-1.4)/.25);return B(t,{g2:.02+a*.05,tTilt:(.2+a*.08)*o,tPitch:.24,mPitch:.03},{tilt:.09*o,nod:.2,wide:.4,lookY:.05})},thinking:(e,t)=>{let o=Q(t);return B(t,{g1:.035,g2:.17+.012*s(e*1.8),tYaw:e*1.15*o,bYaw:-e*.8*o,mYaw:.26*s(e*.8)*o,mPitch:-.05},{lookX:.55*s(e*.8)*o,lookY:1})},speaking:(e,t)=>B(t,{g1:D+t.voice*.15,mPitch:-t.voice*.1,g2:D+t.voice*.04,tTilt:.05*s(t.time*2.1)},{tilt:.03*s(t.time*1.7),nod:-.1*t.voice}),working:(e,t)=>{let o=Pe(e),r=o.swap??0;return B(t,o,{lookX:s(r*f)*.7*Q(t),lookY:-.45,open:.95})},waiting:(e,t)=>{let o=me(t.traits),r=Q(t),l=u(.38,1.12-(U+2*(o.b.h+o.m.h+o.t.h)+o.peg+.1)),a=e%1.7,c=O(a/.26)-k((a-1.32)/.3),d=xe(a,.42,.26),n=xe(a,.74,.26);return B(t,{g2:.16+(l-.16)*(.62*c+.38*_(d,n)),tX:r*.24*c,tTilt:r*(.06+.32*c-.16*d+.08*n),pop:1,ball:_(d,n),mPitch:0},{wide:.55,lookY:.08,tilt:-.04*r*c})},done:(e,t)=>{let o=k((e-1.35)/.3)-k((e-1.95)/.35),r=re(e,.42),l=re(e,.62),a=re(e,.82),c=k((e-2.5)/.3);return B(t,{g0:r*.035,g1:D+l*.09,g2:D+a*.15+c*.05,tYaw:(1-k((e-.3)/.5))*-.5,bYaw:(1-k(e/.42))*.4,mPitch:o*.1,tPitch:o*.2,tTilt:c*-.24,tX:c*.07},{joy:k((e-.62)/.2),glow:k((e-.8)/.2),nod:o*.5})},failed:(e,t)=>{let o=Q(t),r=be(-e*2.6)*Z(e*11);return B(t,{fall:1,tTilt:r*.14,tYaw:0,mTilt:-.13*o,mX:-.07*o,mYaw:.16*o,bYaw:-.3*o},{x:-.28*o,worry:1,dim:1,lookX:.35*o,lookY:-.75,open:.85})}},feelings:{happy:(e,{time:t})=>{let o=s(t*5.2);return{joy:1,glow:.6,tY:de(o)*.05+.02,tTilt:o*.1,tilt:-o*.03}},curious:(e,{time:t})=>({wide:.5,tilt:.07,mY:.035,mTilt:.07,tY:.12,tTilt:.16,tYaw:.35,mYaw:.12,lookX:.35+.15*s(t*1.1),lookY:.25}),worried:(e,{time:t})=>({worry:1,mX:.006*s(t*31),tX:-.006*s(t*31+1),tY:.006,tPitch:.02,lookX:.3*s(t*1.9),lookY:-.3,dim:.18,nod:.12}),surprised:e=>{let t=1+.5*be(-e*5)*Z(e*15);return{wide:1,mouth:.9,mY:.05*t,tY:.22*t,tPitch:-.12}},sleepy:(e,{time:t})=>{let o=.5+.5*s(t*1.1);return{rest:1,tilt:.05,mTilt:.05,mY:.024,tY:.075+.02*o,tTilt:.13+.03*o,tPitch:.06,nod:.12,dim:.1}}},gestures:{nod:{seconds:.9,pose:e=>{let t=_(0,s(e*f*4))*(1-e*.5);return{mPitch:t*.16,mY:t*.055,tY:t*.13,tPitch:t*.2,nod:t*.2,lookY:-t*.4}}},wave:{seconds:1.6,pose:e=>{let t=O(e/.18)-k((e-.8)/.2);return{tY:t*.3,tTilt:t*(.3+.2*s(e*f*7)),tilt:-t*.05,joy:u(1,t*1.4)}}},celebrate:{seconds:1.7,pose:e=>{let t=r=>k(e/.2)*re(e,r,.14),o=k((e-.08)/.55)*f*2;return{bY:t(.68)*.12,mY:t(.78)*.2,tY:t(.88)*.4,tYaw:o,bYaw:-o,joy:u(1,s(e*f)*3),glow:s(e*f)}}}},still({look:e,colors:{a:t,b:o,c:r,ink:l},traits:a,activity:c,feeling:d,tiny:n,uid:b}){let x=le.poster?.[c]??1,T={time:1,look:e,traits:a,energy:1,voice:.8},p={},I=m=>{for(let y in m)p[y]=(p[y]??0)+(m[y]??0)};I(le.activities[c](x,T)),d!=="neutral"&&I(le.feelings[d](2,T));let $=me(a),w=m=>(m*50).toFixed(1),V=u(1,p.dim??0)*.7,F=m=>E(m,"#b9b7b3",V),M=F(t),X=F(a.order?o:r),j=F(a.order?r:o),S=F(r),C=E(l,"#77746f",V*.6),te=m=>`M${we({...m,w:m.w-.035,h:m.h-.035,u:m.k%10===1?_(.002,m.u-.035):m.u}).map(([y,P])=>`${w(y)} ${w(-P)}`).join("L")}Z`,G=(m,y,P)=>`<linearGradient id="${b}${m}" x1="0" y1="0" x2="1" y2="${P?.25:.9}"><stop offset=".2" stop-color="${E(y,"#ffffff",.1)}"/><stop offset="1" stop-color="${E(y,"#15131a",P?.3:.16)}"/></linearGradient>`,v=(m,y,P,W="")=>{let q=n?P:`url(#${b}${m})`;return`<g transform="translate(${w(p[`${m}X`]??0)} ${w(-(p[`${m}Y`]??0))}) rotate(${((p[`${m}Tilt`]??0)*180/f).toFixed(1)})"><path d="${te(y)}" fill="${q}" stroke="${q}" stroke-width="3.5" stroke-linejoin="round"/>${W}</g>`},g=(p.eyeK??1)*(n?1.75:1),K=_(p.eyeX??.19,n?.19:0)*50,oe=_(-1,u(1,p.lookX??0))*5.5,R=-_(-1,u(1,p.lookY??0))*5,ie=n?5:2.8*g,A="";for(let m of[-1,1]){let y=m*K+oe,P=(W,q)=>`<path d="M${(y-4*g).toFixed(1)} ${(R+W).toFixed(1)}q${(4*g).toFixed(1)} ${(q*g).toFixed(1)} ${(8*g).toFixed(1)} 0" fill="none" stroke="${C}" stroke-width="${ie.toFixed(1)}" stroke-linecap="round"/>`;if((p.joy??0)>.5)A+=P(1.5,-6);else if((p.rest??0)>.5)A+=P(-1,5);else{let W=1+.3*u(1,p.wide??0),q=u(1,p.worry??0),H=(a.eye===1?2:a.eye===2?2.8:a.eye===3?4.2:3.4)*g*W,pe=(a.eye===1?5.2:a.eye===2?2.8:3.4)*(n&&a.eye===1?.8:1)*g*W*(1-.35*q),fe=q?` transform="rotate(${(a.eye===1?-m:m)*26*q} ${y.toFixed(1)} ${R.toFixed(1)})"`:"";A+=a.eye===3?`<path d="M${(y-H).toFixed(1)} ${(R+1.8*g).toFixed(1)}a${H.toFixed(1)} ${H.toFixed(1)} 0 0 1 ${(H*2).toFixed(1)} 0Z" fill="${C}"${fe}/>`:`<rect x="${(y-H).toFixed(1)}" y="${(R-pe).toFixed(1)}" width="${(H*2).toFixed(1)}" height="${(pe*2).toFixed(1)}" rx="${u(H,pe).toFixed(1)}" fill="${C}"${fe}/>`}}(p.mouth??0)>.3&&!n&&(A+=`<circle cx="${oe.toFixed(1)}" cy="${(R+8*g).toFixed(1)}" r="2" fill="${C}"/>`);let N=a.side||1,L=p.mSide??.5,ce=a.extra===1?`<circle cx="${w(N*L)}" cy="0" r="7.5" fill="none" stroke="${E(M,"#15131a",.14)}" stroke-width="${n?5.5:4.6}"/>`:a.extra===2?`<rect x="${w(-L-.11)}" y="-4.6" width="${w(2*L+.22)}" height="9.2" rx="2.4" fill="${S}"/>`:"",J=a.extra===3?`<circle cx="0" cy="${w(-(p.pegY??0))}" r="${n?5:4}" fill="${F(a.order?r:o)}"/>`:"",i=((p.x??0)+1)*50,h=50-(p.y??0)*50,z=50-U*50,Y="",ne="";n||(Y=`<defs>${G("b",j,$.b.k<9)}${G("m",M,$.m.k<9)}${G("t",X,$.t.k<9)}</defs>`),n||(ne+=`<ellipse cx="${i+1}" cy="${z+1}" rx="${w((p.bFoot??.5)+.06)}" ry="3" fill="#000" opacity=".16"/>`);let ye=`<g transform="translate(${w(p.mX??0)} ${w(-(p.mY??0))}) rotate(${((p.mTilt??0)*180/f).toFixed(1)})">${ce}</g>`,ve=n?"":`<circle r="2.6" fill="${a.order?M:S}"/>`,ke=(p.pop??0)>.5?`<circle cx="0" cy="${w(-(p.ballY??0))}" r="6.2" fill="${S}"/>`:"";return ne+=`<g transform="rotate(${((p.tilt??0)*180/f).toFixed(1)} ${i.toFixed(1)} ${z})"><g transform="translate(${i.toFixed(1)} ${h.toFixed(1)})">${v("b",$.b,j,ve)}${c==="failed"?"":`<g>${J&&""}${v("t",$.t,X,J)}</g>`}${ye}${ke}${v("m",$.m,M,A)}${c==="failed"?v("t",$.t,X,J):""}</g></g>`,Y+ne}}),Re=le;export{Re as default,le as pila};
