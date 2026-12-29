/** One tile of fur. R strand height, G strand id, B soft clumps, A curls. */
declare function furTile(T: number): Uint8Array;
export declare const ronda: {
    readonly id: "ronda";
    readonly name: "Ronda";
    readonly material: "plush";
    readonly shader: "\nconst float VIEW=1.78;const vec3 FOOT=vec3(0,-1.42,0);\n// what map() found: point and centre in the fur's own chart, fur length, and which part it is\nvec3 gQ,gC;float gR,gL,gW;int gM;\nfloat L0,T0,HG,GW,ACC;vec2 gapS,RX,RY,rootL,rootR,dirL,dirR,topA,neckA;mat2 topM;vec3 dye,dye2;\nconst float R=.86;\nvec3 linA(vec3 v){float s=p_squash*.2+p_sag*.27;v.xy*=bfRot(p_tilt);v.y/=1.-s;v.xz/=1.+s*.45;return v;}\nvec3 linB(vec3 v){v.xz*=bfRot(p_turn);v.yz*=bfRot(-p_nod*.7);v.xy*=bfRot(p_roll);return v;}\nvec3 toWorld(vec3 n){float s=p_squash*.2+p_sag*.27;n.xy*=bfRot(-p_roll);n.yz*=bfRot(p_nod*.7);n.xz*=bfRot(-p_turn);n.y/=1.-s;n.xz/=1.+s*.45;n.xy*=bfRot(-p_tilt);return normalize(n);}\nfloat thick(vec2 c){return T0*(1.+t_taper*c.y/R);}\nvoid part(inout float d,float e,float k,vec3 q,vec3 c,float r,float len,int m){\n if(e<d){gQ=q;gC=c;gR=r;gM=m;}float w=clamp(.5+.5*(d-e)/k,0.,1.);gL=mix(gL,len,w);if(m==1)gW=max(gW,w);d=bfMin(d,e,k);}\nvec2 ringAt(vec2 q){return R*((gapS.x*q.y>gapS.y*abs(q.x))?vec2(q.x<0.?-gapS.x:gapS.x,gapS.y):q/max(length(q),1e-4));}\nfloat map(vec3 p){\n if(p_sag>.001){float a=abs(p.x);a*=a*(1.+.12*sign(p.x*t_gapAt));p.y+=p_sag*.4*min(a,2.2);}\n vec2 q=vec2(dot(p.xy,RX),dot(p.xy,RY)),c=ringAt(q);float tb=thick(c);\n float d=length(vec3(q-c,p.z))-tb;gQ=vec3(q,p.z);gC=vec3(c,0);gR=tb;gM=0;gL=L0;gW=0.;\n float s=p.x<0.?-1.:1.;bool lf=p.x<0.;float free=1.-p_tuck;\n // foot\n vec3 fc=vec3(s*.37,-(R+T0)-.03+.42*p_tuck+max(0.,s*p_step)*.2,.13*free),k=p-fc;\n part(d,bfEllipsoid(k,vec3(.215,.14,.25)*t_paw*(1.-.45*p_tuck)),.1,p,fc,.2,L0*.62,1);\n // hand\n vec2 rt=(lf?rootL:rootR)*(1.-.22*p_tuck),dr=lf?dirL:dirR;k=p-vec3(rt,.06);float lim=free*(1.-.8*p_sag);rt*=1.-.12*p_sag;k=p-vec3(rt,.06);float g=clamp(dot(k.xy,dr),0.,(.33+.06*clamp(lf?p_handL:p_handR,0.,1.))*lim*t_paw);\n k.xy-=dr*g;part(d,length(k)-(.125+.1*g)*t_paw*(1.-.45*max(p_tuck,p_sag)),.15,p,vec3(rt+dr*g,.06),.15,L0*.62,1);\n if(ACC==2.){vec3 h=vec3((q-topA)*topM,p.z);float u=T0/.42;\n  float e=bfEllipsoid(h-vec3(0,.04,0)*u,vec3(.46,.17,.44)*u)*.85;e=min(e,length(h-vec3(.0,.27,.02)*u)-.1*u);part(d,e,.02,h,vec3(0,.02,0),.36,.035,length(h-vec3(0,.27,.02)*u)<.12*u+.03?3:2);}\n else if(ACC==3.){vec3 h=vec3(q-neckA*R,p.z);vec2 tn=vec2(neckA.y,-neckA.x);float al=dot(h.xy,tn),ra=length(vec2(dot(h.xy,neckA),h.z));\n  float e=bfBox2(vec2(al,ra-thick(neckA*R)-L0*.4+al*al*2.2),vec2(.15,.06),.055);\n  if(dot(q,neckA)<0.)e=9.;vec2 a=RX*neckA.x*R+RY*neckA.y*R;vec3 b=p-vec3(a,T0+L0*.4+.05),b2=b;float sw=p_tilt+.07*sin(uTime*1.4);b.xy*=bfRot(-.3+sw);b.y+=.25;b2.xy*=bfRot(.22+sw*1.3);b2.y+=.2;b2.z+=.03;b.z+=b.y*b.y*.3;\n  e=min(e,min(bfBox(b,vec3(.085+.02*max(-b.y,0.),.24,.04),.038),bfBox(b2,vec3(.08,.19,.04),.038))*.9);e=bfMin(e,length(p-vec3(a,T0+L0*.4+.04))-.105,.03);part(d,e,.015,p,vec3(p.xy,0),.2,.03,2);}\n else if(ACC==4.){vec3 h=vec3((q-topA*.86)*topM,p.z-T0*.86-L0*.3);h.yz*=bfRot(.35);float a=atan(h.y,h.x);a=mod(a+.2,1.2566)-.6283;float r=length(h.xy);vec3 b=vec3(r*cos(a)-.15,r*sin(a),h.z);\n  part(d,bfEllipsoid(b,vec3(.115,.085,.05))*.85,.015,h,vec3(0,0,-.2),.25,.025,2);part(d,length(h-vec3(0,0,.03))-.075,.01,h,vec3(0,0,-.05),.1,.02,3);}\n else if(ACC==5.){vec3 h=vec3((q-topA*1.04)*topM,p.z-.12);h.y-=.02;float a=abs(h.x);vec3 b=vec3(a-.2,h.y-a*.18,h.z);\n  part(d,bfEllipsoid(b,vec3(.2,.075+.42*clamp(a,0.,.3),.1))*.7,.015,h,vec3(0,0,-.1),.25,.025,2);part(d,bfEllipsoid(h-vec3(0,.02,.02),vec3(.075,.085,.1)),.01,h,vec3(0),.1,.025,3);}\n return p_sag>.001?d*.68:d;}\nvec3 nor(vec3 p){vec2 e=vec2(.004,-.004);return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}\n// fur chart: seen from the front, the same density over the whole ring, the caps and the limbs\nvec2 chart(){vec3 u=normalize(gQ-gC);return gC.xy+u.xy*gR*sqrt(2./(1.12+u.z));}\n// colours of the fur at a point: light side, dark side\nvoid paint(vec3 p,vec2 w,int m,out vec3 hi,out vec3 lo,out float frost){\n hi=cA;lo=cB;frost=0.;vec3 h2=cC,l2=mix(cC*.62,cB,.22);float k=0.;\n vec2 q=vec2(dot(p.xy,RX),dot(p.xy,RY));float ang=atan(abs(q.x),q.y),n=texture(uTex,w*.31).b-.5,n2=texture(uTex,w*1.3).b-.5;\n if(m<2){\n  if(t_pattern==1.)k=smoothstep(.1,-.1,length((p.xy-vec2(0,-.92))*vec2(.78,1.15))-.44+n2*.12);\n  if(t_pattern==2.)k=smoothstep(-.12,.12,cos((ang-PI)*8.+n2*.7)-.05);\n  if(t_pattern==3.)k=smoothstep(.12,-.12,ang-GW-.34+n2*.22);\n  if(t_pattern==4.)frost=1.;\n  if(t_pattern==5.)k=smoothstep(.0,.07,n+.16*n2-.06);\n  if(t_pattern<4.)k=mix(k,t_pattern==1.||t_pattern==3.?1.:0.,smoothstep(.3,.6,gW+n2*.35));\n  hi=mix(hi,h2,k);lo=mix(lo,l2,k);\n  if(t_blush>.5){vec2 f=vec2(abs(p.x)-t_gap-.2,p.y+.86);float b=exp(-dot(f*vec2(1.,1.3),f)*70.)*.6*step(0.,p.z);vec3 pk=mix(vec3(1.,.45,.5),cA,.15);hi=mix(hi,pk,b);lo=mix(lo,pk*.85,b);}\n }else{hi=m==2?dye:dye2;\n  if(m==2&&ACC==3.)hi=mix(hi,dye2,step(.35,sin(p.y*34.+p.x*9.)));lo=hi*.6;}\n}\nvec3 lit(vec3 n,vec3 v,vec3 hi,vec3 lo,float h,float ao,float edge){\n vec3 l1=normalize(vec3(-.45,.85,.6)),l2=normalize(vec3(.9,.1,.35));float w=clamp((dot(n,l1)+.5)/1.5,0.,1.);\n vec3 c=mix(lo,mix(hi,vec3(1.),.12*h*w),clamp(w*1.2-.06,0.,1.));c*=mix(.58,1.2,h)*(.72+.46*w)*mix(.62,1.,ao)+.04;\n float rim=pow(1.-max(0.,dot(n,v)),2.6);c+=mix(hi,vec3(1.),.45)*rim*(.26+.2*h)*edge;c+=hi*max(0.,dot(n,l2))*.13;return c;}\nfloat box1(vec3 d,vec3 c,float s){return smoothstep(s,s+.05,dot(d,normalize(c)));}\nvec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}\n// a point on the front of the ring, and its outward direction\nvec3 onRing(vec2 f,float lift,out vec3 n){vec2 q=vec2(dot(f,RX),dot(f,RY)),c=ringAt(q);float t=thick(c);vec2 l=q-c;l*=min(1.,.8*t/max(length(l),1e-4));n=vec3(l,sqrt(t*t-dot(l,l)))/t;n.xy=RX*n.x+RY*n.y;return vec3(f,0.)+vec3(0,0,n.z*t)+n*lift;}\n// eyes, mouth and glasses, on small planes that touch the fur. Returns premultiplied colour; shade is the dark around them\nvec4 face(vec3 ro,vec3 rd,float px,float big,out float near,out float depth){\n vec4 o=vec4(0);near=9.;depth=0.;vec2 look=vec2(uGaze.x*.17,uGaze.y*.115);float lift=.02+min(L0,.1)*.42;float gz=t_eyeSize*big;\n float y0=-.79+.02*(t_eyeSize-1.);\n for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec2 at=vec2(s*t_gap*(1.+.25*(big-1.)),y0)+look;at.x*=1.-.12*abs(uGaze.x)*step(0.,s*uGaze.x);\n  vec3 n;vec3 c=onRing(at,lift,n);n=normalize(n*vec3(.9,.45,1.));float dn=dot(rd,n);if(dn>-.15)continue;float t=dot(c-ro,n)/dn;depth=max(depth,t);\n  vec3 ux=normalize(cross(vec3(0,1,0),n)),uy=cross(n,ux),v=ro+rd*t-c;vec2 g=vec2(dot(v,ux),dot(v,uy));if(dot(g,g)>.12)continue;\n  float joy=max(p_joy,s>0.?p_wink:0.),rest=p_rest*(1.-joy);\n  vec2 r=t_eye==1.?vec2(.084,.088):t_eye==2.?vec2(.058,.112):t_eye==3.?vec2(.108,.118):t_eye==4.?vec2(.1,.1):vec2(.074,.098);\n  r*=gz*(1.+.24*p_wide+.04*p_worry);r.y*=1.+.35*p_sag;vec2 h=g*bfRot(-s*p_worry*.4);float e=bfEllipse(h,r);\n  float lid=r.y*(2.05*p_open-1.);float slant=p_focus*.35*s*h.x-p_worry*.55*s*h.x;e=max(e,h.y-lid+slant-.0);\n  float line=length(vec2(max(abs(g.x)-r.x*.85,0.),g.y+r.y*.25+g.x*g.x*1.5))-.014*big;e=mix(e,min(e,line),smoothstep(.3,.1,p_open));\n  float ar=.082*gz,th=.025*big;e=mix(e,bfArc(g+vec2(0,ar*.62),ar,1.)-th,joy);e=mix(e,bfArc(g-vec2(0,ar*.5),ar,-1.)-th,rest);\n  if(p_worry>.05){vec2 q=g-vec2(-s*.01,r.y+.055*big);q.y+=s*q.x*.5;e=min(e,length(vec2(max(abs(q.x)-.05*big,0.),q.y))-.0165*big*p_worry);}\n  near=min(near,e);float a=1.-smoothstep(-px,px,e);if(a<=0.)continue;\n  vec2 b=h/r;float bb=min(dot(b,b),.98);vec3 m=normalize(ux*b.x+uy*b.y+n*sqrt(1.-bb)*1.15);vec3 mw=toWorld(m),dw=toWorld(rd),rf=reflect(dw,mw);\n  float fr=pow(1.-max(0.,dot(mw,-dw)),3.);vec3 k=cInk*.8;float full=(1.-joy)*(1.-rest);\n  if(t_eye==3.){float ir=length(b-look*vec2(1.6,1.6)-vec2(0,-.05));vec3 iris=mix(cC,cA,.25)*(.55-.5*b.y);k=mix(k,iris,full*.85*smoothstep(.82,.72,ir)*smoothstep(.42,.52,ir));}\n  if(t_eye==4.){float ir=length(b);vec3 bt=mix(cInk,dye,.0)+.06;k=bt+.16*smoothstep(.1,.0,abs(ir-.74))*(.5+b.y);vec2 ho=abs(b)-.24;k=mix(k,cC*.95,full*smoothstep(.12,.07,length(ho)));k+=.05;}\n  k+=vec3(.55,.6,.75)*fr*.55+vec3(.3,.33,.42)*smoothstep(-.2,-1.,b.y)*.35*full;k+=.35*box1(rf,vec3(.9,.2,.5),.93);\n  float hr=t_eye==4.?.0:1.;vec2 hp=b-vec2(-.26,.4)-look*vec2(1.2,1.);k=mix(k,vec3(1.),full*hr*(1.-smoothstep(-px*9.,px*9.,length(hp*r/gz)*11.-.27*(1.+.25*p_wide))));\n  k+=full*hr*.55*smoothstep(.16,.06,length(b-vec2(.34,-.42)-look));if(t_eye==4.)k+=full*.45*smoothstep(.3,.0,length(b-vec2(-.4,.5)));\n  o=over(vec4(k*a,a),o);}\n {vec2 at=vec2(0.,y0-.125*max(1.,.8*gz))+look*.8;vec3 n;vec3 c=onRing(at,lift,n);n=normalize(n*vec3(1.,.5,1.));float t=dot(c-ro,n)/dot(rd,n);vec3 v=ro+rd*t-c;vec2 g=v.xy;\n  float sm=max(p_smile,0.);float e=9.;if(sm>.02)e=bfArc(g-vec2(0,.05),.06*sqrt(big),-1.)-.0185*sm*big;\n  if(p_smile<-.02)e=bfArc(g+vec2(0,.075),.06*sqrt(big),1.)+.0165*p_smile*big;\n  if(p_mouth>.03){vec2 r=vec2(.026+.022*p_mouth,.012+.052*p_mouth)*big;e=min(e,bfEllipse(g-vec2(0,-.012),r));}\n  near=min(near,e+.02);float a=1.-smoothstep(-px,px,e);vec3 k=mix(cInk*.8,vec3(.85,.3,.38),smoothstep(.2,.9,p_mouth)*smoothstep(-.005,-.04,g.y)*.8);o=over(vec4(k*a,a),o);}\n if(ACC==1.){float r=.165*max(1.,gz*.95),gp=max(t_gap,r+.03);for(int i=0;i<2;i++){float s=i==0?-1.:1.;vec3 n;vec3 c=onRing(vec2(s*gp,y0)+look*.45,lift+.075,n);n=normalize(vec3(s*.12,.12,1.));float t=dot(c-ro,n)/dot(rd,n);vec3 v=ro+rd*t-c;vec2 g=v.xy;\n   float l=length(g),w=.021*big,e=abs(l-r)-w;float br=max(abs(g.y-.03+g.x*g.x*.0)-w*.8,max(-s*g.x-gp-.0,s*g.x+r));e=min(e,br);\n   float tm=max(abs(g.y-.03)-w*.8,max(s*g.x-r-.13,r-s*g.x));e=min(e,tm);\n   float gl=(1.-smoothstep(-px,px,l-r))*(.07+.16*smoothstep(.02,.0,abs(g.x+g.y*.55+.03)-.028));o=over(vec4(vec3(gl),gl),o);\n   float a=1.-smoothstep(-px,px,e);float nn=clamp((l-r)/w,-1.,1.);float up=dot(g/max(l,1e-3),normalize(vec2(-.5,.85)))*nn;vec3 k=mix(dye*.22,cInk,.5)+.75*pow(max(0.,up),4.)+.1*(1.-nn*nn);o=over(vec4(k*a,a),o);near=min(near,e+.012);}}\n return o;}\nvec4 character(vec2 uv){\n float px=uPx*VIEW;T0=t_thick;ACC=t_acc;L0=max(t_fur,min(.085,px*1.9))*(1.+p_puff);\n // the ends never touch at rest, however thick and furry she is\n GW=max(t_gapw,asin(min(.95,(T0*(1.+max(t_taper,0.))+t_fur+.05)/R)));HG=clamp(mix(GW+p_gapw,0.,p_close),0.,2.2);gapS=vec2(sin(HG),cos(HG));\n // the gap never reaches a hand: when it opens wide, the ring turns to keep it on top\n float lim=max(.25,1.8-HG),ga=clamp(t_gapAt+p_ring,-lim,lim);RX=vec2(cos(ga),-sin(ga));RY=vec2(sin(ga),cos(ga));\n float o=R+T0-.06;rootL=vec2(-o,-.06);rootR=vec2(o,-.06);float al=.42+p_handL*2.15,ar=.42+p_handR*2.15;dirL=vec2(-sin(al),-cos(al));dirR=vec2(sin(ar),-cos(ar));\n float sd=t_gapAt<0.?1.:-1.;float b=sd*(GW+.36);topA=vec2(sin(b),cos(b))*(R+T0+L0*.4);topM=mat2(cos(b),-sin(b),sin(b),cos(b));b=sd*(GW+.92);neckA=vec2(sin(b),cos(b));\n vec3 D[4]=vec3[4](vec3(.96,.7,.22),vec3(.93,.34,.34),vec3(.16,.62,.66),vec3(.95,.86,.72));int di=int(t_dye);dye=D[di];if(distance(dye,cA)<.5)dye=D[(di+1)%4];if(distance(dye,cA)<.5)dye=D[(di+2)%4];dye2=ACC==4.?(di==0?D[3]:D[0]):ACC==5.?dye*.82:D[3];if(ACC!=4.&&ACC!=5.&&distance(dye,dye2)<.1)dye2=D[1];\n vec3 w0=vec3(0,.05,7.6),w1=normalize(vec3(uv*VIEW-vec2(0,.05),-7.6)),P=vec3(p_x,p_y,0);\n // tall ones jump less, so nothing leaves the stage\n float up=1.42+R+T0+L0+(ACC==2.?.45:ACC==5.?.5:0.),room=max(.08,2.13-(up*(1.-p_squash*.2)-1.42));P.y=min(P.y*min(1.,room/.5),room);\n vec3 ro=linB(linA(w0-P-FOOT)+FOOT),rd=normalize(linB(linA(w1)));\n float z=dot(-ro,rd)-1.35,d,end=z+2.7,best=9.,bz=z;bool hit=false,small=px>L0*.6;float shell=small?L0*.5:0.;\n // nothing near this ray\n vec3 mid=ro+rd*(z+1.35);if(length(mid)>2.1)return vec4(0);\n for(int i=0;i<44;i++){d=map(ro+rd*z);float e=small?d-shell:d-gL;if(e<best){best=e;bz=z;}if(e<.003){hit=true;break;}z+=e*.93+.001;if(z>end)break;}\n float big=1.+.5*smoothstep(.02,.07,px);\n if(!hit&&(!small||best>px))return vec4(0);\n if(!hit)z=bz;\n vec3 p=ro+rd*z;vec3 n0=nor(p);d=map(p);int m0=gM;float len=gL;vec2 w=chart();vec3 n=toWorld(n0),v=-toWorld(rd);v=-w1;\n vec3 hi,lo;float frost;paint(p,w,m0,hi,lo,frost);\n float ao=clamp(map(p+n0*.26+vec3(0,.04,0))/(.26+(small?shell:len)),0.,1.);\n float near,fz;vec4 fc=face(ro,rd,px,big,near,fz);vec4 acc=vec4(0);\n if(small){vec3 c=lit(n,v,mix(hi,cC,frost*.45),lo,.72,ao,m0>1?.3:1.);c*=.93+.14*texture(uTex,w*.5).b;float a=hit?1.:1.-smoothstep(-px*.3,px,best);acc=vec4(c*a,a);}\n else{\n  // strands never get thinner than about two pixels, so she looks furry at every size\n  float coarse=px*2./.0167/t_strand,dens=.83/t_strand/max(1.,coarse);dens=max(dens,t_curl>.5?.6:.3);if(m0>1)dens=1.1;float lod=max(0.,log2(px*dens*512.)-.15),soft=.05+.06*lod;\n  float cs=max(.24,dot(-rd,n0)),st=len/cs/(cs>.6?15.:19.);float trim=mix(.32,1.,smoothstep(.0,.11,near));\n  mat2 toRing=mat2(RX.x,RY.x,RX.y,RY.y);vec3 gv=linB(vec3(0,-1,0));vec2 gvR=toRing*gv.xy;\n  float cn=texture(uTex,w*.37+.3).b*12.;vec2 comb=vec2(cos(cn),sin(cn))*.38;\n  float gust=p_wind*(.5+.5*sin(uTime*.7+p.x*1.3));vec2 br=vec2(sin(uTime*2.1+p.x*3.4+p.y*2.),.4*cos(uTime*1.7+p.y*4.))*.42*gust+vec2(.35*gust,0.);\n  z+=st*(bfHash(gl_FragCoord.xy)*.6);\n  for(int i=0;i<44;i++){vec3 s=ro+rd*z;d=map(s);float ln=gL*(gM==0?trim:1.);if(d>gL*1.25){z+=max(st,(d-gL)*.93);if(z>end)break;continue;}bool ring=gM==0||(ACC!=3.&&gM>1);\n   float h=clamp(d/ln,0.,1.);bool solid=d<.006;vec2 cw=chart();vec2 sway=(ring?gvR*.5+comb+toRing*br:gv.xy*.5+comb+br)*(1.-.8*t_curl);\n   vec4 f=textureLod(uTex,(cw-sway*h*h*ln*.9)*dens,lod);float st2=mix(f.r*(.66+.62*f.b),f.a*.86+f.r*.16,gM==0||gM==1?t_curl:0.);if(gM>1)st2=.35+.6*f.r;\n   float cov=solid?1.:smoothstep(h-soft,h+soft+.05,st2);\n   if(d<=ln&&cov>.01){float hh=mix(pow(h,.75),.72,.7*smoothstep(.8,2.4,coarse));vec3 c=lit(n,v,mix(hi,cC,frost*mix(smoothstep(.3,.75,h),.42,.6*smoothstep(.8,2.4,coarse))),lo,hh,ao,m0>1?.3:1.);c*=.93+.13*f.g+.1*(f.b-.5);\n    if(t_curl>.5&&gM<2)c*=.78+.4*f.a;float a=cov*(solid?1.:.85);acc.rgb+=(1.-acc.a)*a*c;acc.a+=(1.-acc.a)*a;}\n   if(acc.a>.97||solid)break;z+=st;}\n  if(acc.a>.93)acc/=acc.a;\n }\n // the face sits in the fur: dark around it, hidden by a hand that passes in front\n float front=smoothstep(.34,.2,fz-bz);\n acc.rgb*=1.-.2*exp(-max(near,0.)*26.)*front;fc*=front*step(.5,acc.a);acc=over(fc,acc);\n vec3 col=acc.rgb*(1.+.1*p_glow);float g=dot(col,vec3(.3,.59,.11));col=mix(col,vec3(g)*vec3(.92,.94,1.)*.92+.04*acc.a,p_dim*.72);\n return vec4(min(col,vec3(acc.a)),acc.a);}\n";
    readonly texture: {
        readonly size: 512;
        readonly pixels: typeof furTile;
    };
    readonly palettes: readonly [{
        readonly name: "grape";
        readonly a: "#9b8cff";
        readonly b: "#5a45c9";
        readonly c: "#efe6ff";
        readonly ink: "#121117";
        readonly accent: "#5f49d6";
        readonly glow: "#b9aeff";
        readonly surface: {
            readonly light: "#f4f2ff";
            readonly dark: "#110e22";
        };
    }, {
        readonly name: "amber";
        readonly a: "#ffc04d";
        readonly b: "#cf7a12";
        readonly c: "#fff1d2";
        readonly ink: "#17110b";
        readonly accent: "#a65f06";
        readonly glow: "#ffd68a";
        readonly surface: {
            readonly light: "#fff8ea";
            readonly dark: "#1b1206";
        };
    }, {
        readonly name: "meadow";
        readonly a: "#5fdd93";
        readonly b: "#1c8a50";
        readonly c: "#eefbd8";
        readonly ink: "#0d1512";
        readonly accent: "#16784a";
        readonly glow: "#9af0bd";
        readonly surface: {
            readonly light: "#eefbf3";
            readonly dark: "#08180f";
        };
    }, {
        readonly name: "blossom";
        readonly a: "#ff9cc6";
        readonly b: "#cf4585";
        readonly c: "#ffeef2";
        readonly ink: "#1a0f16";
        readonly accent: "#bf3374";
        readonly glow: "#ffc0da";
        readonly surface: {
            readonly light: "#fff2f7";
            readonly dark: "#1e0b15";
        };
    }, {
        readonly name: "sky";
        readonly a: "#7cc4ff";
        readonly b: "#2a71cc";
        readonly c: "#f2f8ff";
        readonly ink: "#0d121c";
        readonly accent: "#2164ba";
        readonly glow: "#a9d8ff";
        readonly surface: {
            readonly light: "#eff7ff";
            readonly dark: "#081321";
        };
    }, {
        readonly name: "brick";
        readonly a: "#ff8463";
        readonly b: "#bb3a24";
        readonly c: "#ffe2c2";
        readonly ink: "#190d0b";
        readonly accent: "#b23a22";
        readonly glow: "#ffae96";
        readonly surface: {
            readonly light: "#fff3ee";
            readonly dark: "#1e0c08";
        };
    }, {
        readonly name: "cream";
        readonly a: "#fff3dd";
        readonly b: "#c9a679";
        readonly c: "#b9835a";
        readonly ink: "#1b1512";
        readonly accent: "#8d6233";
        readonly glow: "#fff0d2";
        readonly surface: {
            readonly light: "#fbf6ee";
            readonly dark: "#191410";
        };
    }, {
        readonly name: "cocoa";
        readonly a: "#b98563";
        readonly b: "#643c26";
        readonly c: "#f6dcb8";
        readonly ink: "#120c09";
        readonly accent: "#7f4c2e";
        readonly glow: "#d9ab8a";
        readonly surface: {
            readonly light: "#f9f3ee";
            readonly dark: "#17100b";
        };
    }, {
        readonly name: "lagoon";
        readonly a: "#4fd6cf";
        readonly b: "#11808c";
        readonly c: "#ffe9c9";
        readonly ink: "#0b1416";
        readonly accent: "#0d737e";
        readonly glow: "#8ff0ea";
        readonly surface: {
            readonly light: "#ecfaf9";
            readonly dark: "#06181a";
        };
    }, {
        readonly name: "storm";
        readonly a: "#98a5bd";
        readonly b: "#4b5874";
        readonly c: "#f1f4fa";
        readonly ink: "#0f1118";
        readonly accent: "#4c5b7d";
        readonly glow: "#c2cde2";
        readonly surface: {
            readonly light: "#f3f5f9";
            readonly dark: "#0f131b";
        };
    }, {
        readonly name: "coal";
        readonly a: "#7c7896";
        readonly b: "#35324d";
        readonly c: "#ffcf6b";
        readonly ink: "#07070b";
        readonly accent: "#514d78";
        readonly glow: "#8f8ab5";
        readonly surface: {
            readonly light: "#f3f2f7";
            readonly dark: "#1c1b29";
        };
    }, {
        readonly name: "lemon";
        readonly a: "#fff07a";
        readonly b: "#cfa41c";
        readonly c: "#ffb066";
        readonly ink: "#17140a";
        readonly accent: "#857000";
        readonly glow: "#fff5a8";
        readonly surface: {
            readonly light: "#fffce8";
            readonly dark: "#1a1705";
        };
    }];
    readonly traits: {
        readonly thick: {
            readonly range: readonly [0.35, 0.47];
        };
        readonly taper: {
            readonly range: readonly [-0.14, 0.13];
        };
        readonly gapw: {
            readonly range: readonly [0.6, 0.86];
        };
        readonly gapAt: {
            readonly choices: readonly [0.7, -0.7, 0.35, -0.35, 1.05, -1.05];
            readonly labels: {
                readonly 0.7: "right";
                readonly [-0.7]: "left";
                readonly 0.35: "top right";
                readonly [-0.35]: "top left";
                readonly 1.05: "far right";
                readonly [-1.05]: "far left";
            };
        };
        readonly fur: {
            readonly choices: readonly [0.13, 0.05, 0.1, 0.17];
            readonly labels: {
                readonly 0.05: "velvet";
                readonly 0.1: "plush";
                readonly 0.13: "fluffy";
                readonly 0.17: "shaggy";
            };
        };
        readonly strand: {
            readonly range: readonly [0.95, 1.35];
        };
        readonly curl: {
            readonly choices: readonly [0, 0, 0, 1];
            readonly labels: {
                readonly 0: "straight";
                readonly 1: "curly";
            };
        };
        readonly pattern: {
            readonly choices: readonly [0, 1, 0, 2, 3, 4, 5];
            readonly labels: {
                readonly 0: "plain";
                readonly 1: "pale face";
                readonly 2: "stripes";
                readonly 3: "dipped ends";
                readonly 4: "frosted tips";
                readonly 5: "patches";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 1, 2, 3, 0, 4];
            readonly labels: {
                readonly 0: "oval";
                readonly 1: "round";
                readonly 2: "tall";
                readonly 3: "big";
                readonly 4: "buttons";
            };
        };
        readonly eyeSize: {
            readonly range: readonly [0.95, 1.2];
        };
        readonly gap: {
            readonly range: readonly [0.17, 0.25];
        };
        readonly paw: {
            readonly range: readonly [0.9, 1.18];
        };
        readonly blush: {
            readonly choices: readonly [0, 1, 0];
            readonly labels: {
                readonly 0: "none";
                readonly 1: "blush";
            };
        };
        readonly acc: {
            readonly choices: readonly [0, 0, 0, 0, 0, 1, 2, 3, 4, 5];
            readonly labels: {
                readonly 0: "none";
                readonly 1: "glasses";
                readonly 2: "beret";
                readonly 3: "scarf";
                readonly 4: "flower";
                readonly 5: "bow";
            };
        };
        readonly dye: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "gold";
                readonly 1: "coral";
                readonly 2: "teal";
                readonly 3: "cream";
            };
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "grape";
            readonly traits: {
                readonly thick: 0.42;
                readonly taper: 0;
                readonly gapw: 0.62;
                readonly gapAt: 0.7;
                readonly fur: 0.13;
                readonly strand: 1;
                readonly curl: 0;
                readonly pattern: 0;
                readonly eye: 0;
                readonly eyeSize: 1;
                readonly gap: 0.2;
                readonly paw: 1;
                readonly blush: 0;
                readonly acc: 0;
                readonly dye: 0;
            };
        };
        readonly sheep: {
            readonly palette: "cream";
            readonly traits: {
                readonly thick: 0.44;
                readonly taper: 0.08;
                readonly gapw: 0.66;
                readonly gapAt: -0.35;
                readonly fur: 0.14;
                readonly strand: 1.1;
                readonly curl: 1;
                readonly pattern: 3;
                readonly eye: 1;
                readonly eyeSize: 1.05;
                readonly gap: 0.2;
                readonly paw: 0.95;
                readonly blush: 1;
                readonly acc: 0;
                readonly dye: 1;
            };
        };
        readonly yeti: {
            readonly palette: "sky";
            readonly traits: {
                readonly thick: 0.42;
                readonly taper: -0.1;
                readonly gapw: 0.74;
                readonly gapAt: 0.7;
                readonly fur: 0.2;
                readonly strand: 1.4;
                readonly curl: 0;
                readonly pattern: 4;
                readonly eye: 3;
                readonly eyeSize: 1.05;
                readonly gap: 0.21;
                readonly paw: 1.18;
                readonly blush: 0;
                readonly acc: 0;
                readonly dye: 3;
            };
        };
        readonly librarian: {
            readonly palette: "meadow";
            readonly traits: {
                readonly thick: 0.38;
                readonly taper: 0;
                readonly gapw: 0.6;
                readonly gapAt: 0.7;
                readonly fur: 0.07;
                readonly strand: 1;
                readonly curl: 0;
                readonly pattern: 0;
                readonly eye: 0;
                readonly eyeSize: 0.95;
                readonly gap: 0.2;
                readonly paw: 0.95;
                readonly blush: 0;
                readonly acc: 1;
                readonly dye: 3;
            };
        };
        readonly bumble: {
            readonly palette: "amber";
            readonly traits: {
                readonly thick: 0.47;
                readonly taper: 0.1;
                readonly gapw: 0.66;
                readonly gapAt: 1.05;
                readonly fur: 0.095;
                readonly strand: 1.1;
                readonly curl: 0;
                readonly pattern: 2;
                readonly eye: 1;
                readonly eyeSize: 1.15;
                readonly gap: 0.22;
                readonly paw: 1.05;
                readonly blush: 1;
                readonly acc: 0;
                readonly dye: 3;
            };
        };
        readonly painter: {
            readonly palette: "blossom";
            readonly traits: {
                readonly thick: 0.4;
                readonly taper: 0.06;
                readonly gapw: 0.7;
                readonly gapAt: 0.7;
                readonly fur: 0.045;
                readonly strand: 0.95;
                readonly curl: 0;
                readonly pattern: 1;
                readonly eye: 2;
                readonly eyeSize: 1.05;
                readonly gap: 0.18;
                readonly paw: 1;
                readonly blush: 1;
                readonly acc: 2;
                readonly dye: 2;
            };
        };
        readonly rag: {
            readonly palette: "cocoa";
            readonly traits: {
                readonly thick: 0.36;
                readonly taper: -0.12;
                readonly gapw: 0.78;
                readonly gapAt: -0.7;
                readonly fur: 0.11;
                readonly strand: 1.35;
                readonly curl: 0;
                readonly pattern: 5;
                readonly eye: 4;
                readonly eyeSize: 1.1;
                readonly gap: 0.22;
                readonly paw: 1.1;
                readonly blush: 0;
                readonly acc: 3;
                readonly dye: 1;
            };
        };
    };
    readonly params: {
        readonly ring: 0;
        readonly gapw: 0;
        readonly close: 0;
        readonly roll: 0;
        readonly handL: 0;
        readonly handR: 0;
        readonly step: 0;
        readonly tuck: 0;
        readonly sag: 0;
        readonly puff: 0;
        readonly wind: 0.5;
        readonly smile: 0;
        readonly focus: 0;
    };
    readonly angles: readonly ["ring", "roll"];
    readonly transition: {
        readonly seconds: 0.75;
    };
    readonly poster: {
        readonly thinking: 1.3;
        readonly working: 0.42;
        readonly waiting: 0.45;
        readonly done: 3.4;
        readonly failed: 3;
        readonly speaking: 0.7;
    };
    readonly activities: {
        readonly idle: (_t: number, { time, energy }: import("..").PoseContext) => {
            tilt: number;
            gapw: number;
            handL: number;
            handR: number;
            wind: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            lookX?: number | undefined;
            lookY?: number | undefined;
            mouth?: number | undefined;
            nod?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly listening: (_t: number, { time, traits }: import("..").PoseContext) => {
            tilt: number;
            x: number;
            nod: number;
            wide: number;
            ring: number;
            gapw: number;
            handR: number;
            handL: number;
            lookX: number;
            lookY: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            mouth?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            y?: number | undefined;
        };
        readonly thinking: (t: number, { time, traits }: import("..").PoseContext) => {
            ring: number;
            lookX: number;
            lookY: number;
            nod: number;
            tilt: number;
            handL: number;
            handR: number;
            wind: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            mouth?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly speaking: (_t: number, { time, voice, energy }: import("..").PoseContext) => {
            mouth: number;
            smile: number;
            squash: number;
            gapw: number;
            tilt: number;
            nod: number;
            handL: number;
            handR: number;
            wind: number;
        };
        readonly working: (t: number) => {
            roll: number;
            x: number;
            tuck: number;
            squash: number;
            y: number;
            open: number;
            focus: number;
            lookX: number;
            lookY: number;
            wind: number;
        };
        readonly waiting: (t: number, { time }: import("..").PoseContext) => {
            gapw: number;
            y: number;
            squash: number;
            handR: number;
            handL: number;
            wide: number;
            smile: number;
            tilt: number;
            lookY: number;
            puff: number;
            step: number;
        };
        readonly done: (t: number, { time }: import("..").PoseContext) => {
            close: number;
            joy: number;
            smile: number;
            y: number;
            squash: number;
            handL: number;
            handR: number;
            puff: number;
            glow: number;
            tilt: number;
        };
        readonly failed: (_t: number, { time, traits }: import("..").PoseContext) => {
            sag: number;
            gapw: number;
            ring: number;
            tuck: number;
            tilt: number;
            dim: number;
            worry: number;
            smile: number;
            lookY: number;
            nod: number;
            handL: number;
            handR: number;
            puff: number;
            wind: number;
            open: number;
        };
    };
    readonly feelings: {
        readonly happy: (_t: number, { time }: import("..").PoseContext) => {
            joy: number;
            smile: number;
            squash: number;
            tilt: number;
            handL: number;
            handR: number;
            puff: number;
            glow: number;
        };
        readonly curious: (_t: number, { time, traits }: import("..").PoseContext) => {
            tilt: number;
            wide: number;
            ring: number;
            gapw: number;
            lookX: number;
            lookY: number;
            step: number;
        };
        readonly worried: (_t: number, { time }: import("..").PoseContext) => {
            worry: number;
            smile: number;
            gapw: number;
            squash: number;
            x: number;
            nod: number;
            handL: number;
            handR: number;
            lookX: number;
            lookY: number;
            dim: number;
            puff: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            puff: number;
            squash: number;
            y: number;
            gapw: number;
            handL: number;
            handR: number;
        };
        readonly sleepy: (_t: number, { time }: import("..").PoseContext) => {
            rest: number;
            squash: number;
            tilt: number;
            nod: number;
            gapw: number;
            dim: number;
            puff: number;
            wind: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 1.1;
            readonly pose: (k: number) => {
                nod: number;
                squash: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.9;
            readonly pose: (k: number) => {
                handR: number;
                tilt: number;
                smile: number;
                joy: number;
                gapw: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 2.1;
            readonly pose: (k: number) => {
                y: number;
                squash: number;
                roll: number;
                joy: number;
                smile: number;
                tuck: number;
                handL: number;
                handR: number;
                puff: number;
                glow: number;
            };
        };
    };
    readonly still: ({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default ronda;
