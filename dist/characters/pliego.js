import"../chunks/VYNFVM6C.js";import{d as N0,i as v0,k as I}from"../chunks/ACZTYUNL.js";import"../chunks/PJ5KQHDG.js";var j0=["Ix","Iy","E1x","E1y","Emx","Emy","E2x","E2y","Ox","Oy","Fy","Tx","Ty","Cx","Cy","Mx","My","Jx","Jy","By","Bz","Ny","Nz","ex","ey","neck","hs","bw","sx","ax","aw","tl","tw","th","tc","cCheek","cMuz","cEar","cEarIn","cLeg","cTip","mask"],C0={fox:[.05,.42,.37,.97,.385,.98,.4,.96,.48,.26,.43,.27,.39,.55,.19,.17,.09,.24,-.09,.26,.22,-.1,.46,.22,.25,-.08,1,.42,-.14,.1,1,.34,.2,.05,.72,1,0,0,2,1,1,0],cat:[.1,.42,.4,.81,.42,.82,.44,.8,.52,.27,.42,.34,.43,.53,.14,.13,.11,.33,-.09,.2,.2,.03,.29,.25,.235,-.08,1.05,.38,-.1,.09,.95,.35,.085,0,.62,0,1,0,1,1,2,0],rabbit:[.05,.4,.09,1.1,.18,1.2,.28,1.06,.29,.34,.42,.25,.39,.42,.14,.13,.08,.27,-.09,.18,.2,.02,.28,.215,.215,-.2,1,.42,0,.09,1,.13,.13,.3,.25,0,1,0,2,1,1,0],bear:[.22,.44,.27,.59,.4,.64,.52,.54,.54,.26,.49,.36,.42,.56,.13,.17,.09,.37,-.12,.2,.24,.04,.35,.235,.225,-.1,1.06,.5,0,.12,1.35,.1,.12,.3,.2,0,1,2,2,2,0,1],wolf:[.13,.42,.33,.83,.35,.84,.37,.82,.47,.24,.46,.27,.43,.56,.08,.14,.12,.3,-.17,.27,.24,-.08,.5,.2,.26,-.04,1,.43,-.1,.11,1.2,.3,.16,-.12,.42,1,0,2,0,1,2,0],owl:[.12,.38,.5,.61,.51,.61,.52,.59,.5,.2,.36,.3,.4,.5,.12,.09,.09,.33,-.16,.24,.16,0,.32,.2,.21,-.1,1.06,.36,0,.25,2.3,.1,.13,-.4,.1,0,2,0,2,2,2,2]},H0=Object.keys(C0),D0=t=>Number.isInteger(t)?t.toFixed(1):String(t),U0=H0.map((t,e)=>`if(t_animal<${e}.5){${j0.map((r,f)=>`${r}=${D0(C0[t][f])};`).join("")}}`).join("else "),ee=`
float ${j0.join(",")};
vec2 P;vec4 acc;float occ;float zt,shz,shk;vec2 fuv;vec3 L;float LW;vec2 BC;
const float R=.43;
float h1(float n){return fract(sin(n*91.7+uSeed*3.1)*4375.85);}
vec3 rotA(vec3 v,vec3 o,vec3 k,float a){v-=o;float c=cos(a),s=sin(a);return o+v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
// crumpling: every corner goes to its own place around the ball
vec3 cr(vec3 v,float id){if(p_crumple<.001)return v;vec3 q=v-vec3(BC,0.);q.z+=.12;float k=smoothstep(h1(id)*.35,.65+h1(id+5.)*.35,p_crumple);
 vec3 w=normalize(q+vec3(h1(id+1.)-.5,h1(id+2.)-.5,h1(id+3.)-.2)*.35)*R*(.62+.42*h1(id+4.));return mix(v,vec3(BC,0.)+w,k);}
// from the model to the screen: seen a little from above, with a little perspective
vec3 pr(vec3 v){v=vec3(v.x,v.y-v.z*.14,v.z+v.y*.14);v.xy*=1.+.09*v.z;return v+vec3(p_x*t_side+sx,p_y,0.);}
vec3 pr(vec3 v,float id){return pr(cr(v,id));}
void lay(vec3 col,float al,float z){
 if(z>zt-.012){acc.rgb*=1.-occ;occ=0.;acc=mix(acc,vec4(col,1),al);if(al>.5)zt=z;}
 else{if(shz>z+.02)col*=1.-shk;acc+=(1.-acc.a)*al*vec4(col,1);}}
float seig(vec2 q){q*=vec2(1.,2.);float o=9.;for(int j=0;j<3;j++){float y=floor(q.y)-float(j)+1.;vec2 c=vec2((floor(q.x+.5*mod(y,2.))+.5-.5*mod(y,2.)),y);vec2 e=(q-c)*vec2(1.,.5);float r=length(e);if(r<.5&&e.y>=-.0){return r;}}return .25;}
float ink_(vec2 q){float w=uPx*1.2,k=0.;
 if(t_print<.5)return 0.;
 if(t_print<1.5){vec2 g=q/.13;g.x+=.5*mod(floor(g.y),2.);g=fract(g)-.5;k=(1.-smoothstep(-w,w,length(g)*.13-.027));}
 else if(t_print<2.5){float g=abs(fract((q.x+q.y*.0)/.085)-.5)*.085;k=1.-smoothstep(-w,w,g-.012);}
 else if(t_print<3.5){vec2 g=abs(fract(q/.095)-.5)*.095;k=.7*(1.-smoothstep(-w,w,min(g.x,g.y)-.0035));}
 else if(t_print<4.5){float r=seig(q/.17)*.17;float g=abs(fract(r/.032+.35)-.5)*.032;k=.85*(1.-smoothstep(-w,w,g-.0055));}
 else{float g=abs(fract(q.y/.075)-.5)*.075;k=.75*(1.-smoothstep(-w,w,g-.004));}
 return k*smoothstep(.03,.012,uPx);}
float edge(vec2 a,vec2 b,float s,inout vec2 near,inout float nd,inout float bev){
 vec2 e=b-a,q=P-a;float l=inversesqrt(dot(e,e)+1e-9);float d=s*(e.x*q.y-e.y*q.x)*l;
 vec2 w=q-e*clamp(dot(q,e)*l*l,0.,1.);float dd=dot(w,w);if(dd<nd){nd=dd;near=w;}
 vec2 o=vec2(e.y,-e.x)*l*s;bev+=(1.-smoothstep(LW*.35,LW,d))*(.25+dot(o,L.xy)*1.1);return d;}
// one facet. c: colour and how much print it carries, bk: the other side of the paper
void facet(vec3 a,vec3 b,vec3 g,vec3 n,float d,vec2 near,float nd,float bev,vec4 c,vec4 bk,float s,float thin){
 float z=a.z-(n.x*(P.x-a.x)+n.y*(P.y-a.y))/(abs(n.z)<.03?.03*sign(n.z+1e-6):n.z);
 z=clamp(z,min(a.z,min(b.z,g.z))-.02,max(a.z,max(b.z,g.z))+.02);
 if(d<0.){float r=sqrt(nd);float k=.06*(1.+.85*dot(near,vec2(-L.x,-L.y))/max(r,1e-4));float sh=(1.-smoothstep(0.,k+.012,r));sh*=sh*.5;
  if(z>zt+.02)occ=max(occ,sh*smoothstep(.02,.16,z-zt));if(sh>shk){shk=sh;shz=z;}}
 float al=d>0.?1.:clamp(1.-sqrt(nd)/uPx,0.,1.);if(al<=0.)return;
 bool back=n.z*s<0.;vec3 m=normalize(n);if(m.z<0.)m=-m;vec4 k=back?bk:c;
 vec3 q=vec3(P,z)-a,u=normalize(b-a),v=cross(m,u);vec2 uv=vec2(dot(q,u),dot(q,v));
 vec3 col=k.rgb;if(k.w>0.)col=mix(col,t_print>4.5?cB:cC,ink_(uv*k.w)*.85);
 float li=dot(m,L);float tone=.56+.5*max(li,0.)+.1*m.y;
 tone+=.16*dot(P-(a.xy+b.xy+g.xy)/3.,L.xy);
 vec3 o=col*tone*mix(vec3(.98,.93,.96),vec3(1.02,1.,.97),smoothstep(.5,1.,tone));
 o+=col*col*thin*(.10+.25*max(0.,.55-li)); // light through a single layer
 float lum=dot(o,vec3(.3,.6,.1));
 o+=bev*mix(vec3(.16),col*.12+.04,smoothstep(.2,.8,lum))*(bev>0.?1.:.8);
 if(al>.5&&z>zt-.012)fuv=uv+a.xy*0.;
 lay(o,al,z);}
void tri(vec3 a,vec3 b,vec3 c,vec4 k,vec4 bk,float s,float thin){
 vec3 n=cross(b-a,c-a);float w=n.z<0.?-1.:1.,nd=9.,bev=0.;vec2 nr=vec2(0);
 float d=min(edge(a.xy,b.xy,w,nr,nd,bev),min(edge(b.xy,c.xy,w,nr,nd,bev),edge(c.xy,a.xy,w,nr,nd,bev)));
 if(d>-.14)facet(a,b,c,n,d,nr,nd,bev,k,bk,s,thin);}
void quad(vec3 a,vec3 b,vec3 c,vec3 e,vec4 k,vec4 bk,float s,float thin){
 vec3 n=cross(c-a,e-b);float w=n.z<0.?-1.:1.,nd=9.,bev=0.;vec2 nr=vec2(0);
 float d=min(min(edge(a.xy,b.xy,w,nr,nd,bev),edge(b.xy,c.xy,w,nr,nd,bev)),min(edge(c.xy,e.xy,w,nr,nd,bev),edge(e.xy,a.xy,w,nr,nd,bev)));
 if(d>-.14)facet(a,b,c,n,d,nr,nd,bev,k,bk,s,thin);}
vec4 paper(float i){return i<.5?vec4(cA,1.):i<1.5?vec4(cC,0.):vec4(cB,0.);}
// cells of crumpled paper: xy the lean of the facet, z distance to the crease, w a number per cell
vec2 cc;vec4 cells(vec2 q){vec2 i=floor(q),f=fract(q),mr=vec2(0),mg=vec2(0);float md=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=vec2(bfHash(i+g+uSeed),bfHash(i+g+17.3));vec2 r=g+o*.95-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 float e=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=mg+vec2(x,y);vec2 o=vec2(bfHash(i+g+uSeed),bfHash(i+g+17.3));vec2 r=g+o*.95-f;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}
 vec2 c=i+mg;cc=q+mr;return vec4(bfHash(c+3.1)-.5,bfHash(c+8.7)-.5,e,bfHash(c+5.5));}
void ball(){float g=smoothstep(.3,.9,p_crumple);vec2 c=pr(vec3(BC,0.)).xy,q=P-c;float r=R*g;if(length(q)>r*1.2)return;
 float a=atan(q.y,q.x)/6.2832*15.+15.,i=floor(a);float r0=r*(.84+.24*h1(mod(i,15.)+40.)),r1=r*(.84+.24*h1(mod(i+1.,15.)+40.));
 float a0=i/15.*6.2832,a1=(i+1.)/15.*6.2832;vec2 A=r0*vec2(cos(a0),sin(a0)),B=r1*vec2(cos(a1),sin(a1)),e=B-A;float d=(e.x*(q.y-A.y)-e.y*(q.x-A.x))/length(e);
 float al=clamp(1.+d/uPx,0.,1.);if(al<=0.)return;
 vec2 u=q/max(r,.01);float rr=dot(u,u);vec2 m=u*(1.+.35*rr);vec2 nz=.35*vec2(bfNoise(m*2.3+uSeed),bfNoise(m*2.3+9.+uSeed));m+=nz;
 vec4 v=cells(m*vec2(1.5,1.9)+3.),v2=cells(m*vec2(3.4,2.6)+9.);cc=(cc-9.)/vec2(3.4,2.6)-nz;
 vec3 n=normalize(vec3(u*.8+v.xy*1.5+v2.xy*1.1,sqrt(max(.15,1.-rr))));
 vec3 col=v2.w<.08||cInk.g<.5&&length((cc-vec2(0.,.06))*vec2(1.,1.3))<.62?cC:cA;float li=dot(n,L);vec3 o=col*(.5+.62*max(li,0.)+.12*n.y);
 float w=LW/r;o+=(v.w-.35)*.3*(1.-smoothstep(0.,w*1.6,v.z))+(v2.w-.4)*.22*(1.-smoothstep(0.,w*2.4,v2.z));o*=1.-.2*smoothstep(.3,.0,v.z)*v.w;
 fuv=q;lay(o,al,.18);}
vec3 note(){return length(cA-vec3(1.,.8,.2))<.25||length(cB-vec3(1.,.8,.2))<.25?vec3(.93,.27,.2):vec3(1.,.79,.2);}
void star(){vec2 q=P-vec2(p_starX*1.,p_starY);float S=p_star*.27;if(length(q)>S*1.3+.12)return;q=q*bfRot(p_starR);
 float yaw=cos(p_starW);q.x/=max(.12,abs(yaw));
 float a=atan(q.x,q.y),sec=6.2832/5.,i=floor(a/sec+.5);a-=i*sec;float sg=a<0.?-1.:1.;float l=length(q);vec2 h=l*vec2(sin(abs(a)),cos(a));
 vec2 A=vec2(0,S),B=S*.46*vec2(sin(sec*.5),cos(sec*.5)),e=B-A;float d=-(e.x*(h.y-A.y)-e.y*(h.x-A.x))/length(e);
 float sh=(1.-smoothstep(0.,.07,-d))*.35;acc.rgb*=1.-occ;occ=0.;if(d<0.)acc.rgb*=1.-sh;
 float al=clamp(1.+d*min(1.,abs(yaw)+.3)/uPx,0.,1.);if(al<=0.)return;
 float th=i*sec+sg*.75;vec3 n=normalize(vec3(sin(th)*.75,cos(th)*.75,1.));vec3 k=note();
 vec3 o=k*(.52+.6*max(0.,dot(n,L))+.06*n.y);float cr=min(h.x,abs(dot(h,vec2(cos(sec*.5),-sin(sec*.5)))));o+=.14*(1.-smoothstep(LW*.3,LW,cr))+.12*(1.-smoothstep(LW*.3,LW,d))*(.4+n.y);
 fuv=q;acc=mix(acc,vec4(o,1),al);}
vec3 bodyP(vec3 v,mat2 LN){v.xy=LN*(v.xy+vec2(0,.86))-vec2(0,.86);return v;}
vec4 character(vec2 uv){
 ${U0}
 float S=t_side;P=vec2(uv.x*S,uv.y);if(abs(P.x)>1.28||P.y>1.28||P.y<-1.2)return vec4(0);
 L=normalize(vec3(-.52*S,.72,.66));LW=max(.011,uPx*1.6);acc=vec4(0);zt=-9.;shz=-9.;shk=0.;occ=0.;fuv=P;BC=vec2(.02,-.44);
 float K=p_crumple,turn=p_turn*S,tilt=p_tilt*S;vec2 gz=uGaze*vec2(S,1.);
 // contact shadow
 {float gx=mix(sx+.03,sx,K)-.1*L.x;vec2 q=P-vec2(gx+p_x*S+.05,-.885);float w=mix(bw+.2,.42,K);float r=length(q/vec2(w,.085));float air=1./(1.+7.*max(0.,p_y));acc.a=.34*exp(-r*r*1.5)*air+.3*air*exp(-dot(q/vec2(w*.8,.03),q/vec2(w*.8,.03))*1.4);}
 vec4 A=paper(0.),C=paper(1.),B=paper(2.);
 // ---- body
 float by=neck+p_sit*.07;float yw=turn*.75-.3;mat3 BM=mat3(cos(yw),0,-sin(yw), 0,1,0, sin(yw),0,cos(yw));
 float lean=tilt*.3;mat2 LN=bfRot(lean);
 #define bd(x,y,z,i) pr(bodyP(BM*vec3(x,y,z),LN),i)
 vec3 nk=vec3(0,by,.02);
 float br=.035*p_breath;
 // tail: a flat chain of four folded segments. Each can turn over its own crease
 if(K>0.||(P.x>sx+bw*.45-.35+p_x*S&&P.y<4.*tl-.4+p_y&&length(P-vec2(sx+bw*.45,-.7+p_y))<4.3*tl*t_tail+.2)){float ln=tl*t_tail,wd=tw*t_tail,a=th+p_tailA;vec3 c[5],l[5],r[5];vec3 o=vec3(bw*.45,-.74,-.24);c[0]=o;
  float ws[5]=float[5](.42,.85,1.,.8,.0);float pa=a;
  for(int i=0;i<5;i++){vec2 dr=vec2(cos(a),sin(a));if(i>0){c[i]=c[i-1]+vec3(vec2(cos(pa),sin(pa))*ln*(i==4?1.15:1.),.0);}
   float m=i==0?a:.5*(a+pa);vec2 nn=vec2(-sin(m),cos(m));l[i]=c[i]+vec3(nn*wd*ws[i],0.);r[i]=c[i]-vec3(nn*wd*ws[i],0.);c[i].z+=.055*step(float(i),3.5);pa=a;a+=tc+p_tailC;}
  vec3 ax;
  ax=normalize(r[3]-l[3]);c[4]=rotA(c[4],l[3],ax,p_f3);
  ax=normalize(r[2]-l[2]);for(int i=3;i<5;i++){c[i]=rotA(c[i],l[2],ax,p_f2);l[i]=rotA(l[i],l[2],ax,p_f2);r[i]=rotA(r[i],l[2],ax,p_f2);}
  ax=normalize(r[1]-l[1]);for(int i=2;i<5;i++){c[i]=rotA(c[i],l[1],ax,p_f1);l[i]=rotA(l[i],l[1],ax,p_f1);r[i]=rotA(r[i],l[1],ax,p_f1);}
  float ty=yw*.6;mat2 TY=bfRot(-ty);
  for(int i=0;i<5;i++){c[i].xz=c[i].xz*TY;l[i].xz=l[i].xz*TY;r[i].xz=r[i].xz*TY;float I=float(i);c[i]=pr(c[i],50.+I);l[i]=pr(l[i],60.+I);r[i]=pr(r[i],70.+I);}
  vec4 T=paper(cTip);
  if(K<.97){quad(c[0],c[1],l[1],l[0],A,C,1.,.4);quad(c[0],c[1],r[1],r[0],A,C,-1.,.4);
  quad(c[1],c[2],l[2],l[1],A,C,1.,.5);quad(c[1],c[2],r[2],r[1],A,C,-1.,.5);
  quad(c[2],c[3],l[3],l[2],A,C,1.,.5);quad(c[2],c[3],r[3],r[2],A,C,-1.,.5);
  tri(c[3],c[4],l[3],T,A,1.,.8);tri(c[3],c[4],r[3],T,A,-1.,.8);}
 }
 // hips and torso
 vec3 Q=vec3(0,-.56-br,.31+br*.6),nkb=nk+vec3(0,.12,0);
 vec3 pQ=bd(Q.x,Q.y,Q.z,1.),pN=bd(nkb.x,nkb.y,nkb.z,2.),pG=bd(0.,-.87,.2,3.);
 bool low=K>0.||P.y<by+.24+p_y;
 if(low&&K<.97)for(int j=-1;j<=1;j+=2){float g=float(j),I=j<0?10.:20.;
  vec3 hip=bd(g*bw*.95,-.86,-.08,I),chs=bd(g*(.23+br*.5),by-.17,.12-br,I+1.);
  tri(pN,hip,pQ,A,C,-g,0.);tri(pQ,hip,pG,A,C,-g,0.);
  vec3 h1_=bd(g*.17,-.5,.08,I+2.),h2_=bd(g*(bw+.07),-.8,.04,I+3.),h3_=bd(g*bw*.98,-.87,.17,I+4.),h4_=bd(g*.13,-.87,.24,I+5.);
  tri(h1_,h2_,h4_,A,C,-g,0.);tri(h2_,h3_,h4_,A,C,-g,0.);
  {vec3 z=vec3(0,0,.03);tri(pN+z,chs+z,pQ+z,C,C,-g,0.);}}
 // front legs, hinged at the shoulder
 vec3 hand=vec3(0);
 if(K<.97)for(int j=1;j>=-1;j-=2){float g=float(j),I=j<0?30.:40.,up=j<0?p_pawL:p_pawR,a=up*2.25,f=j<0?p_reachL:p_reachR;
  vec3 T=vec3(g*(ax+.1*up),-.41+.1*up,mix(.27,.16,step(2.,aw))+.05*up),X=vec3(1,0,0);mat2 r=bfRot(-g*a);
  vec3 v[6]=vec3[6](vec3(0),vec3(.09,-.17,-.02),vec3(.07,-.45,.08),vec3(.01,-.46,.14),vec3(-.055,-.45,.1),vec3(-.07,-.2,.02));
  vec3 w[6];{vec3 e=v[3]*vec3(g*aw,1,1);e=rotA(e,vec3(0),X,-f);e.xy=r*e.xy;e+=T;w[3]=bd(e.x,e.y,e.z,I+3.);if(j<0)hand=w[3];}
  if(K<=0.&&length(P-w[3].xy)>.62)continue;
  for(int i=0;i<6;i++){vec3 e=v[i]*vec3(g*aw,1,1);e=rotA(e,vec3(0),X,-f);e.xy=r*e.xy;e+=T;w[i]=bd(e.x,e.y,e.z,I+float(i));}
  quad(w[0],w[1],w[2],w[3],A,C,-g,.2);quad(w[0],w[5],w[4],w[3],A,C,g,.2);
  vec3 u=vec3(0,0,.04);vec4 k=paper(cLeg);vec3 mm=mix(w[0],w[3],.76)+u;quad(mix(w[1],w[2],.6)+u,w[2]+u,w[3]+u,mm,k,C,-g,0.);quad(mix(w[5],w[4],.6)+u,w[4]+u,w[3]+u,mm,k,C,g,0.);}
 // ---- the crumpled ball that hides in every sheet
 if(K>.3)ball();
 // ---- head
 float yh=turn*1.2-.13,ch=cos(yh),sh=sin(yh),cn=cos(p_nod),sn=sin(p_nod);
 mat3 HM=mat3(ch,0,-sh,0,1,0,sh,0,ch)*mat3(1,0,0,0,cn,sn,0,-sn,cn);{mat2 r=bfRot(tilt*.75+lean);HM=mat3(vec3(r[0],0),vec3(r[1],0),vec3(0,0,1))*HM;}
 HM*=hs;vec3 hc=bodyP(BM*nk,LN);
 #define hd(v,i) pr(hc+HM*(v),i)
 vec3 F=vec3(0,Fy,.03),Bb=vec3(0,By,Bz),N=vec3(0,Ny+.07*p_mouth,Nz);
 for(int j=-1;j<=1;j+=2){float g=float(j),I=j<0?80.:100.,fo=(j<0?p_earL:p_earR)*(mask>.5&&mask<1.5?.55:1.),sp=(j<0?p_spreadL:p_spreadR);vec3 G=vec3(g,1,1);float es=t_ears;
  vec3 i0=vec3(Ix,Iy-.15,-.26)*G,o0=vec3(Ox,Oy-.13,-.3)*G,m0=mix(i0,o0,.5)+vec3(0,-.02,.085*(1.-p_flat)),e1=vec3(E1x,E1y,-.24)*G,em=vec3(Emx,Emy,-.21)*G,e2=vec3(E2x,E2y,-.26)*G;
  vec3 bs=mix(i0,o0,.5);e1=bs+(e1-bs)*es;em=bs+(em-bs)*es;e2=bs+(e2-bs)*es;
  if(K<=0.&&length(P-hd(mix(i0,o0,.5),0.).xy)>(Emy-min(Iy,Oy)+.2)*es)continue;
  vec3 ax=normalize(o0-i0)*g,Z=vec3(0,0,1);
  e1=rotA(rotA(e1,i0,ax,fo),bs,Z,-g*sp);em=rotA(rotA(em,i0,ax,fo),bs,Z,-g*sp);e2=rotA(rotA(e2,i0,ax,fo),bs,Z,-g*sp);
  if(j<0&&K>0.){vec3 off=(vec3(BC,0.)+vec3(-.17,.27,-.02)-hc-HM*bs)*K;
   #define hx(v) pr(hc+off+HM*(v))
   vec3 a=hx(i0),b=hx(e1),c=hx(em),d=hx(e2),e=hx(o0),m=hx(m0);tri(a,b,m,paper(cEar),C,-g,1.);tri(b,c,m,paper(cEar),C,-g,1.);tri(m,c,e,paper(cEarIn),C,-g,1.);tri(c,d,e,paper(cEarIn),C,-g,1.);}
  else if(K<.97){vec3 a=hd(i0,I),b=hd(e1,I+1.),c=hd(em,I+1.),d=hd(e2,I+1.),e=hd(o0,I+2.),m=hd(m0,I+3.);
  tri(a,b,m,paper(cEar),C,-g,1.);tri(b,c,m,paper(cEar),C,-g,1.);tri(m,c,e,paper(cEarIn),C,-g,1.);tri(c,d,e,paper(cEarIn),C,-g,1.);}}
 vec3 pF=hd(F,130.),pB=hd(Bb,131.),pN2=hd(N,132.),mL,mR;vec3 eyL,eyR;
 bool near=length(P-mix(pB.xy,pF.xy,.2))<.78;
 if(near&&K<.97){float m=p_mouth;vec3 J=vec3(0,Ny+.05-.27*m,Nz*.8);vec3 w1=hd(vec3(-.13,Ny*.5+.05,Nz*.45),133.),w2=hd(vec3(.13,Ny*.5+.05,Nz*.45),134.);
  if(m>.02){vec3 dn=vec3(0,.03,.03);tri(w1-dn,w2-dn,hd(J,135.)-dn,C,C,-1.,0.);tri(w1,w2,hd(J,135.),vec4(cB*.62,0.),C,-1.,0.);}}
 for(int j=-1;j<=1;j+=2){float g=float(j),I=j<0?140.:150.;
  vec3 c0=vec3(g*Cx,Cy,-.12),m0=vec3(g*Mx,My,.2),j0=vec3(g*Jx,Jy,.04);
  vec3 c=hd(c0,I),m=hd(m0,I+1.),jj=hd(j0,I+2.);if(j<0)mL=m;else mR=m;
  if(K<.97&&(K>0.||near)){tri(c,jj,pN2,paper(cCheek),C,-g,0.);tri(c,pN2,m,paper(cCheek),C,-g,0.);vec3 tp=hd(vec3(g*Tx,Ty,-.03),I+3.);tri(pF,tp,pB,A,C,-g,0.);quad(tp,c,m,pB,A,C,-g,0.);tri(pB,m,pN2,paper(cMuz),C,-g,0.);}
  vec3 t0=vec3(g*Tx,Ty,-.03),nn=cross(m0-t0,Bb-c0);vec3 ep=vec3(g*ex*t_gap,ey,0.);ep.z=t0.z-(nn.x*(ep.x-t0.x)+nn.y*(ep.y-t0.y))/nn.z;
  if(mask>.5&&K<.97){vec3 z=vec3(0,0,.012);vec3 q=ep+vec3(0,0,.015);
   if(mask<1.5)quad(hd(q+vec3(-g*.09,.055,.02),0.)+z,hd(q+vec3(g*.055,.09,-.03),0.)+z,hd(q+vec3(g*.125,-.095,-.045),0.)+z,hd(q+vec3(-g*.02,-.105,.01),0.)+z,B,B,-g,0.);
   else{z*=1.5;tri(hd(q+vec3(-g*.15,.07,.05),0.)+z,hd(q+vec3(g*.17,.13,-.07),0.)+z,hd(q+vec3(g*.05,-.17,-.0),0.)+z,C,C,-g,0.);}}
  if(j<0)eyL=ep;else eyR=ep;}
 if(K<.97){vec3 z=vec3(0,0,.012);quad(pN2+z,mix(pN2,mR,.3)+z,mix(pN2,pB,.26)+z,mix(pN2,mL,.3)+z,vec4(cInk*1.1,0.),C,1.,0.);}
 acc.rgb*=1.-occ;occ=0.;
 // eyes: ink on the paper. They ride on the head, and end up on the ball
 {vec2 X=HM[0].xy,Y=HM[1].xy;bool bear=mask>.5&&mask<1.5;float eye=bear?min(t_eye,1.):t_eye,e=9.,s2=dot(X,X);
  for(int j=-1;j<=1;j+=2){float g=float(j);vec3 ep=j<0?eyL:eyR;vec2 c=pr(hc+HM*ep).xy;c=mix(c,pr(vec3(BC+vec2(g*.13,.05),.3)).xy,smoothstep(.2,.8,K));
   vec2 q=P-c;vec2 f=vec2(dot(q,X)/s2,dot(q,Y)/dot(Y,Y));f-=gz*vec2(.058,.055);float joy=max(p_joy,(j>0?p_wink:0.));
   float w=1.+.35*p_wide,o=p_open*(1.-.12*p_worry);vec2 h=bfRot(-g*(p_worry*.5+(eye>1.5?-.28:0.)))*f;
   vec2 r=(eye<.5?vec2(.036,.047):eye<1.5?vec2(.031,.062):vec2(.06,.026))*w*t_eyeSize*(mask>1.5?1.35:mask>.5?mix(.72,1.,K):1.)*(1.+.25*K);
   float d=bfEllipse(h,vec2(r.x,max(.009,r.y*o)));
   vec2 k=vec2(abs(f.x),f.y);float jd=bfSegment(k,vec2(0,.028),vec2(.06,-.022))-.0135;float rd=bfSegment(k,vec2(0,-.02),vec2(.058,.008))-.0125;
   d=mix(d,max(d,dot(f-vec2(0,.012),vec2(g*.5,.87))),p_worry);d=mix(d,jd,joy);d=mix(d,rd,p_rest*(1.-joy));e=min(e,d);}
  float al=1.-smoothstep(-uPx*.6,uPx*.9,e);acc.rgb=mix(acc.rgb,mask>.5&&mask<1.5?mix(cC,cInk,smoothstep(.3,.7,K)):cInk,al*acc.a);}
 // ---- what it holds: a small sheet that folds into a plane, or stays open as a note
 if(p_sheet>.01){vec3 o=mix(vec3(p_shX,p_shY,.75),hand+vec3(-.03,.15*p_sheet,.06),p_shHold);float sc=p_sheet;vec2 q=P-o.xy;
  if(dot(q,q)<.4){float a=p_shR,w=.2*sc,h=.25*sc,c=cos(a),s=sin(a);vec3 nc=note();vec4 V=vec4(nc,0.),W=vec4(vec3(.97,.95,.9),0.);
   vec3 ux=vec3(c,s,0),uy=vec3(-s*p_shT,c*p_shT,sqrt(max(0.,1.-p_shT*p_shT))*-1.),uz=cross(ux,uy);
   for(int j=-1;j<=1;j+=2){float g=float(j),f=j<0?p_shA:p_shB;
    vec3 t=vec3(0,h,0),e=vec3(g*w,h-w,0),b=vec3(g*w,-h,0),m=vec3(0,-h,0),k=vec3(g*w,h,0);
    k=rotA(k,t,normalize(e-t)*g,-f*3.);vec3 bx=normalize(b-t)*g;float c2=-p_shC*2.9;e=rotA(e,t,bx,c2);k=rotA(k,t,bx,c2);
    float v=-g*p_shV;vec3 yy=vec3(0,1,0);e=rotA(e,t,yy,v);b=rotA(b,t,yy,v);k=rotA(k,t,yy,v);
    #define sp_(v) (o+ux*(v).x+uy*(v).y+uz*(v).z)
    vec3 T_=sp_(t),E_=sp_(e),B_=sp_(b),M_=sp_(m),K_=sp_(k)+vec3(0,0,.01);
    tri(T_,B_,M_,V,W,-g,.3);tri(T_,E_,B_,V,V*.9,-g,.3);if(p_shC<.4)tri(T_,K_,E_,V,W,-g,.3);}
   if(p_mark>.01){vec2 z=vec2(dot(q,ux.xy),dot(q,vec2(-s,c)))/sc;float d=min(bfSegment(z,vec2(0,.13),vec2(0,-.03))-.026*(1.+z.y*2.),length(z-vec2(0,-.12))-.032)*sc;acc.rgb=mix(acc.rgb,vec3(.13,.1,.12),p_mark*(1.-smoothstep(-uPx,uPx,d)));}
  }}
 acc.rgb*=1.-occ;occ=0.;if(p_star>.01)star();
 // ---- the paper itself: fibres, and the creases of having been a ball
 if(acc.a>.01){float big=smoothstep(.02,.006,uPx);float fb=bfNoise(fuv*vec2(210.,34.))+bfNoise(fuv.yx*vec2(150.,40.)+7.)-1.;float sp=step(.985,bfHash(floor(fuv*95.)+3.));
  acc.rgb*=1.+big*(.055*fb-.05*sp*bfHash(floor(fuv*95.)));
  float mid=K*(1.-smoothstep(.75,1.,K));if(mid>.02){vec4 v=cells(P*7.+3.);acc.rgb*=1.+mid*(v.x*.9+.25*(1.-smoothstep(0.,.08,v.z)));}
  float g=dot(acc.rgb,vec3(.3,.59,.11));acc.rgb=mix(acc.rgb,g*vec3(.98,.98,1.)+acc.a*.05,p_dim*.62);acc.rgb*=1.+.12*p_glow;}
 return acc;
}
`,{sin:h,cos:c0,exp:h0,abs:m0,max:M,min:W,PI:F,floor:g0}=Math,b0=t=>M(0,W(1,t)),T=t=>{let e=b0(t);return e*e*(3-2*e)},N=(t,e,r=.16)=>{let f=t-e;return f<=0?0:f<r?(f/r)**1.6:1+.11*h((f-r)*46)*h0(-(f-r)*11)},V=(t,e,r=.2,f=.13)=>N(t,e,f)-N(t,e+r,f),i0=(t,e)=>t-g0(t/e)*e,o0=(t,e,r)=>{let f=g0(t/e+r),_=.3+.5*m0(h(f*12.9));return V(i0(t/e+r,1)*e,_*e,.12,.08)},a0=t=>.5+.5*h(t*1.5),te=(t,{time:e,energy:r})=>({breath:a0(e),earL:.55*o0(e,5.3,.2)*r,earR:.5*o0(e,6.7,.6)*r,f3:.35+.35*h(e*.62)+.5*o0(e,7.9,.1),f2:.12+.12*h(e*.62-.7),tailA:.05*h(e*.8),tilt:.03*h(e*.5)}),w=(t,e,r=1)=>[t[0]+e[0]*r,t[1]+e[1]*r,t[2]+e[2]*r],U=(t,e,r)=>[t[0]+(e[0]-t[0])*r,t[1]+(e[1]-t[1])*r,t[2]+(e[2]-t[2])*r],x0=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],e0=t=>{let e=Math.hypot(...t)||1;return[t[0]/e,t[1]/e,t[2]/e]},y0=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],H=(t,e,r,f)=>{let _=w(t,e,-1),y=c0(f),$=h(f),Z=x0(r,_),l=y0(r,_)*(1-y);return[0,1,2].map(o=>e[o]+_[o]*y+Z[o]*$+r[o]*l)},S0=(t,e)=>{let r=v0(t),f=v0(e);return Math.hypot(r[0]-f[0],r[1]-f[1],r[2]-f[2])},ce=(t,e)=>S0(t,"#ffcc33")<.25||S0(e,"#ffcc33")<.25?"#ed4533":"#ffc933",T0=[1,0,0],A0=[0,1,0],s0=[0,0,1],X=[0,0,0];function ae({look:t,colors:e,traits:r,activity:f,feeling:_,tiny:y,uid:$}){let Z={time:2,look:t,traits:r,energy:1,voice:.75},l={open:1,joy:0,rest:0,worry:0,wide:0,mouth:0,lookX:0,lookY:0,turn:0,nod:0,tilt:0,y:0,dim:0,...l0.params};for(let[n,d]of Object.entries(l0.activities[f](l0.poster?.[f]??1,Z)))l[n]=d;if(_!=="neutral")for(let[n,d]of Object.entries(l0.feelings[_](1,Z)))l[n]+=d;let o=Object.fromEntries(j0.map((n,d)=>[n,C0[H0[r.animal]??"fox"][d]])),A=r.side,O=f==="failed",V0=e0([-.52*A,.72,.66]),R0=l.turn*A,u0=l.tilt*A,F0=r.ears,K0=n=>l.dim>.3?I(n,"#9a9590",.45):n,w0=[e.a,e.c,e.b].map(K0),t0=ce(e.a,e.b),r0=[],j=38.5,Q=50,G=50,f0=0,E=[9,9],K=[-9,-9],p0=n=>{let d=n[1]-n[2]*.14,m=n[2]+n[1]*.14,i=1+.09*m;return[n[0]*i+o.sx,d*i+l.y,m]},I0=n=>`${(Q+n[0]*A*j).toFixed(1)} ${(G-n[1]*j).toFixed(1)}`,k=(n,d,m,i,g=0)=>{let c=n.map(p0),s=c.length>3?x0(w(c[2],c[0],-1),w(c[3],c[1],-1)):x0(w(c[1],c[0],-1),w(c[2],c[0],-1)),p=s[2]*i<0?m:d,b=e0(s[2]<0?[-s[0],-s[1],-s[2]]:s),L=.56+.5*M(y0(b,V0),0)+.1*b[1];for(let z of c)E=[W(E[0],z[0]),W(E[1],z[1])],K=[M(K[0],z[0]),M(K[1],z[1])];let v=typeof p=="number"?w0[p]:p;r0.push({z:f0+g,order:c.reduce((z,C)=>z+C[2],0)/c.length,path:`M${c.map(I0).join("L")}Z`,fill:L<1?I(v,I(v,"#1a0c18",.78),1-L):I(v,"#ffffff",(L-1)*.9),print:p===0})},k0=u0*.3,M0=R0*.75-.3,z0=o.neck+l.sit*.07,Y0=[0,-.86,0],S=(n,d,m)=>H(H([n,d,m],X,A0,M0),Y0,s0,-k0),X0=S(0,z0,.02),R=n=>w(X0,H(H(H(n,X,T0,l.nod),X,A0,R0*1.2-.13),X,s0,-(u0*.75+k0)),o.hs),Y=[.02,-.44,0],n0=n=>{let d=h(n*91.7+t.phase*3.1)*4375.85;return d-g0(d)},E0=X,D="",W0=()=>{for(let n of r0.sort((d,m)=>d.z-m.z||d.order-m.order))D+=`<path d="${n.path}" fill="${n.fill}"/>${n.print&&r.print&&!y?`<path d="${n.path}" fill="url(#${$}p)"/>`:""}`;r0.length=0},d0=[-1,1],J=(n,d)=>[n[0]*d,n[1],n[2]];if(!O&&!y){let n=o.tl*r.tail,d=o.tw*r.tail,m=[.42,.85,1,.8,0],i=[[o.bw*.45,-.74,-.24]],g=[],c=[],s=o.th+l.tailA,p=s;for(let a=0;a<5;a++){a&&(i[a]=w(i[a-1],[c0(p),h(p),0],n*(a===4?1.15:1)));let u=a?(s+p)/2:s,q=[-h(u),c0(u),0];g[a]=w(i[a],q,d*m[a]),c[a]=w(i[a],q,-d*m[a]),p=s,s+=o.tc+l.tailC}for(let a=0;a<4;a++)i[a]=w(i[a],s0,.055);for(let[a,u]of[[3,l.f3],[2,l.f2],[1,l.f1]]){let q=e0(w(c[a],g[a],-1)),P=g[a];for(let x=a+1;x<5;x++)for(let B of[i,g,c])B[x]=H(B[x],P,q,u)}let b=a=>H(a,X,A0,M0*.6);for(let a=0;a<4;a++)for(let[u,q]of[[g,1],[c,-1]])k(a<3?[i[a],i[a+1],u[a+1],u[a]].map(b):[i[3],i[4],u[3]].map(b),a<3?0:o.cTip,a<3?1:0,q);f0=1;let L=.035*l.breath,v=S(0,-.56-L,.31+L*.6),z=S(0,z0+.12,.02),C=S(0,-.87,.2);for(let a of d0){let u=S(a*o.bw*.95,-.86,-.08),q=S(a*.17,-.5,.08),P=S(a*(o.bw+.07),-.8,.04),x=S(a*o.bw*.98,-.87,.17),B=S(a*.13,-.87,.24);k([z,u,v],0,1,-a),k([v,u,C],0,1,-a),k([q,P,B],0,1,-a,.1),k([P,x,B],0,1,-a,.1),k([z,S(a*(.23+L*.5),z0-.17,.12-L),v],1,1,-a,.2)}for(let a of[1,-1]){let u=a<0?l.pawL:l.pawR,q=a<0?l.reachL:l.reachR,P=[a*(o.ax+.1*u),-.41+.1*u,(o.aw>=2?.16:.27)+.05*u],x=[[0,0,0],[.09,-.17,-.02],[.07,-.45,.08],[.01,-.46,.14],[-.055,-.45,.1],[-.07,-.2,.02]].map($0=>{let G0=w(H(H([$0[0]*a*o.aw,$0[1],$0[2]],X,T0,-q),X,s0,a*u*2.25),P);return S(...G0)});a<0&&(E0=x[3]),k([x[0],x[1],x[2],x[3]],0,1,-a,.3),k([x[0],x[5],x[4],x[3]],0,1,a,.3);let B=U(x[0],x[3],.76);k([U(x[1],x[2],.6),x[2],x[3],B],o.cLeg,1,-a,.4),k([U(x[5],x[4],.6),x[4],x[3],B],o.cLeg,1,a,.4)}}f0=2;for(let n of O?[-1]:d0){let d=J([o.Ix,o.Iy-.15,-.26],n),m=J([o.Ox,o.Oy-.13,-.3],n),i=U(d,m,.5),g=w(i,[0,-.02,.085*(1-l.flat)]),c=e0(w(m,d,-1)),s=[c[0]*n,c[1]*n,c[2]*n],p=(P,x,B)=>H(H(w(i,w(J([P,x,B],n),i,-1),F0),d,s,(n<0?l.earL:l.earR)*(o.mask===1?.55:1)),i,s0,-n*(n<0?l.spreadL:l.spreadR)),b=O?w(w(Y,[-.17,.27,-.02]),R(i),-1):X,L=P=>w(R(P),b),[v,z,C,a,u,q]=[d,p(o.E1x,o.E1y,-.24),p(o.Emx,o.Emy,-.21),p(o.E2x,o.E2y,-.26),m,g].map(L);k([v,z,q],o.cEar,1,-n),k([z,C,q],o.cEar,1,-n),k([q,C,u],o.cEarIn,1,-n),k([C,a,u],o.cEarIn,1,-n)}f0=3;let _0=[];if(O){let d=(c,s)=>[Y[0]+c0(c)*s,Y[1]+h(c)*s,0],m=Array.from({length:12},(c,s)=>d(s/12*F*2,.43*(.86+.2*n0(s+40)))),i=Array.from({length:6},(c,s)=>d((s+.2+.5*n0(s+7))/6*F*2,.25+.06*n0(s+3))),g=(c,s,p)=>{let b=c.reduce((a,u)=>w(a,u,1/c.length),X),L=w(b,Y,-1),v=e0([L[0]*1.9+n0(s)-.5,L[1]*1.9+n0(s+9)-.5,.75]),z=c.map(p0),C=.5+.62*M(0,y0(v,V0));for(let a of z)E=[W(E[0],a[0]),W(E[1],a[1])],K=[M(K[0],a[0]),M(K[1],a[1])];r0.push({z:3,order:s,path:`M${z.map(I0).join("L")}Z`,fill:I(I(w0[p],"#1a0c18",.7),w0[p],W(1,C)),print:!1})};for(let c=0;c<12;c++){let s=c>>1;g([m[c],m[(c+1)%12],i[s]],c,0),c%2&&g([m[(c+1)%12],i[(s+1)%6],i[s]],c+20,c===5?1:0)}for(let c=0;c<6;c++)g([i[c],i[(c+1)%6],[Y[0],Y[1]-.02,.1]],c+50,v0(e.ink)[1]<.5?1:0);_0.push([Y[0]-.13,Y[1]+.05,.1],[Y[0]+.13,Y[1]+.05,.1])}else{let n=R([0,o.Fy,.03]),d=[0,o.By,o.Bz],m=R(d),i=R([0,o.Ny+.07*l.mouth,o.Nz]),g=[];if(l.mouth>.02){let c=d0.map(b=>R([.13*b,o.Ny*.5+.05,o.Nz*.45])),s=R([0,o.Ny+.05-.27*l.mouth,o.Nz*.8]),p=b=>w(b,[0,.03,.03],-1);k([p(c[0]),p(c[1]),p(s)],1,1,-1),k([c[0],c[1],s],I(e.b,"#000000",.3),1,-1,.1)}for(let c of d0){let s=J([o.Cx,o.Cy,-.12],c),p=J([o.Mx,o.My,.2],c),b=J([o.Tx,o.Ty,-.03],c),L=R(s),v=R(p),z=R(J([o.Jx,o.Jy,.04],c)),C=R(b);k([L,z,i],o.cCheek,1,-c,.2),k([L,i,v],o.cCheek,1,-c,.2),k([n,C,m],0,1,-c,.2),k([C,L,v,m],0,1,-c,.2),k([m,v,i],o.cMuz,1,-c,.2);let a=x0(w(p,b,-1),w(d,s,-1)),u=[c*o.ex*r.gap,o.ey,0];u[2]=b[2]-(a[0]*(u[0]-b[0])+a[1]*(u[1]-b[1]))/a[2];let q=(P,x,B)=>R(w(u,J([P,x,B],c)));o.mask===1&&k([q(-.09,.055,.02),q(.055,.09,-.03),q(.125,-.095,-.045),q(-.02,-.105,.01)],2,2,-c,.4),o.mask===2&&k([q(-.15,.07,.05),q(.17,.13,-.07),q(.05,-.17,0)],1,1,-c,.4),_0.push(R(u)),g.push(v)}k([i,U(i,g[1],.3),U(i,m,.26),U(i,g[0],.3)],e.ink,e.ink,1,.5)}if(y){let n=K[0]-E[0],d=K[1]-E[1],m=[Q,G,j];j=W(96/n,96/d),Q=50-(E[0]+K[0])/2*A*j,G=50+(E[1]+K[1])/2*j;let i=j/m[2];for(let g of r0)g.path=g.path.replace(/(-?[\d.]+) (-?[\d.]+)/g,(c,s,p)=>`${((s-m[0])*i+Q).toFixed(1)} ${((p-m[1])*i+G).toFixed(1)}`)}W0();let L0=o.mask===1?W(1,r.eye):r.eye,q0=o.mask===1&&!O?e.c:e.ink,P0=(y?1.55:1.12)*r.eyeSize*(o.mask===2?1.3:o.mask===1&&!O?.75:1)*j*o.hs,Z0=(u0*.75+k0)*A*57.3;if(_0.forEach((n,d)=>{let m=p0(n),i=(d?1:-1)*A,[g,c]=L0===0?[.036,.047]:L0===1?[.031,.062]:[.06,.026],s=1+.35*W(1,l.wide),p=Q+(m[0]+l.lookX*A*.058)*A*j,b=G-(m[1]+l.lookY*.055)*j,L=`fill="none" stroke="${q0}" stroke-width="${(P0*.03).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`,v=C=>(C*P0).toFixed(1),z=l.joy>.5?`<path d="M${v(-.06)} ${v(.022)}L0 ${v(-.028)}L${v(.06)} ${v(.022)}" ${L}/>`:l.rest>.5?`<path d="M${v(-.058)} ${v(-.008)}L0 ${v(.02)}L${v(.058)} ${v(-.008)}" ${L}/>`:l.worry>.5?`<path d="M${v(-.055*i)} ${v(-.045)}L${v(.05*i)} ${v(.012)}Q${v(.035*i)} ${v(.05)} 0 ${v(.05)}Q${v(-.055*i)} ${v(.045)} ${v(-.055*i)} ${v(-.045)}Z" fill="${q0}"/>`:`<ellipse rx="${v(g*s)}" ry="${v(M(.012,c*s*l.open))}" fill="${q0}"${L0===2?` transform="rotate(${i*-16})"`:""}/>`;D+=`<g transform="translate(${p.toFixed(1)} ${b.toFixed(1)}) rotate(${Z0.toFixed(0)})">${z}</g>`}),l.sheet>.01){let n=l.shHold>.5,d=p0(E0),m=y?[E[0]+.12,E[1]+.17]:n?[d[0]-.03,d[1]+.14]:[l.shX+o.sx,l.shY-.1],i=l.sheet*j*(y?1.1:1),g=-l.shR*A*57.3,c=z=>(z*i).toFixed(1),s=.2,p=.25,b=(z,C)=>`<path d="M${z.map(a=>`${c(a[0]*A)} ${c(-a[1])}`).join("L")}Z" fill="${C}"/>`,L=n?0:1,v="#f6efe2";D+=`<g transform="translate(${(Q+m[0]*A*j).toFixed(1)} ${(G-m[1]*j).toFixed(1)}) rotate(${g.toFixed(0)})">`,D+=L?b([[0,p],[-s,.05],[-s,-p],[0,-p]],t0)+b([[0,p],[s,.05],[s,-p],[0,-p]],I(t0,"#7a2a00",.16))+b([[0,p],[-s,.05],[0,.05]],v)+b([[0,p],[s,.05],[0,.05]],I(v,"#5a4030",.2)):b([[-s,p],[s,p],[s,-p],[-s,-p]],t0)+b([[0,p],[s,p],[s,-p],[0,-p]],I(t0,"#7a2a00",.08))+`<path d="M0 ${c(-.13)}V${c(.03)}" stroke="#221a1e" stroke-width="${c(.06)}" stroke-linecap="round"/><circle cy="${c(.13)}" r="${c(.034)}" fill="#221a1e"/>`,D+="</g>"}if(l.star>.01){let n=.29*j,d=g=>{let c=g/10*F*2,s=g%2?n*.46:n;return`${(h(c)*s).toFixed(1)} ${(-c0(c)*s).toFixed(1)}`},[m,i]=y?[50+30*A,80]:[Q+(l.starX+o.sx)*A*j,G-l.starY*j];D+=`<g transform="translate(${m.toFixed(1)} ${i.toFixed(1)})">${Array.from({length:10},(g,c)=>{let s=(c+.5)/10*F*2,p=e0([h(s+(c%2?.45:-.45))*.8,c0(s+(c%2?.45:-.45))*.8,1]),b=.56+.56*M(0,y0(p,e0([-.52,.72,.66])));return`<path d="M0 0L${d(c)}L${d((c+1)%10)}Z" fill="${I(I(t0,"#6a2400",.6),t0,W(1,b))}"/>`}).join("")}</g>`}let B0=r.print===5?e.b:e.c,O0=["",'<circle cx="2.5" cy="2.5" r="1"/><circle cx="0" cy="0" r="1"/><circle cx="5" cy="0" r="1"/><circle cx="0" cy="5" r="1"/><circle cx="5" cy="5" r="1"/>','<path d="M0 0H1V5H0ZM2.5 0H3.5V5H2.5Z"/>','<path d="M0 0H5V.4H.4V5H0Z"/>','<path d="M.3 5A2.2 2.2 0 0 1 4.7 5M1.6 5A.9.9 0 0 1 3.4 5M-2.2 2.5A2.2 2.2 0 0 1 2.2 2.5M2.8 2.5A2.2 2.2 0 0 1 7.2 2.5" fill="none" stroke-width=".45"/>','<path d="M0 1H5V1.35H0ZM0 3.5H5V3.85H0Z"/>'][r.print],J0=r.print&&!y&&!O?`<defs><pattern id="${$}p" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(${r.print===5?0:14*A})"><g fill="${B0}" stroke="${B0}" stroke-width="0" opacity=".7">${O0}</g></pattern></defs>`:"",Q0=y?"":`<ellipse cx="${(50+(O?.02+o.sx:o.sx+.08)*A*38.5).toFixed(1)}" cy="84" rx="${((O?.4:o.bw+.12)*38.5).toFixed(1)}" ry="2.4" fill="#000" opacity=".2"/>`;return J0+Q0+D}var l0=N0({id:"pliego",name:"Pliego",material:"folded paper",shader:ee,palettes:[{name:"fox",a:"#f2702c",b:"#8c3418",c:"#fff1dc",ink:"#241512",accent:"#c94f14",glow:"#ffb98c",surface:{light:"#fff5ec",dark:"#1b0f09"}},{name:"kraft",a:"#c99a66",b:"#6d4526",c:"#f7ecd9",ink:"#2a1a10",accent:"#8a5a2e",glow:"#e6c49a",surface:{light:"#faf4ea",dark:"#17110b"}},{name:"indigo",a:"#3a55b4",b:"#1d2a66",c:"#e9eefb",ink:"#0d1230",accent:"#3148a8",glow:"#9db1f5",surface:{light:"#f0f3fd",dark:"#0a0e20"}},{name:"sage",a:"#8db48e",b:"#3e6650",c:"#fbf3df",ink:"#16241c",accent:"#3f7355",glow:"#c0dfc0",surface:{light:"#f1f8f1",dark:"#0b1610"}},{name:"sakura",a:"#f79ab4",b:"#b93a63",c:"#fff4f0",ink:"#3a1220",accent:"#c03e69",glow:"#ffc6d6",surface:{light:"#fff2f5",dark:"#1d0b12"}},{name:"gold leaf",a:"#34333c",b:"#17161c",c:"#e2b550",ink:"#f4d58a",accent:"#8a6716",glow:"#e9c979",surface:{light:"#f7f4ec",dark:"#0f0e12"}},{name:"vermilion",a:"#dd3b30",b:"#7f1620",c:"#fff6ee",ink:"#25090b",accent:"#c02a22",glow:"#ff9e92",surface:{light:"#fff1ef",dark:"#1c0909"}},{name:"newsprint",a:"#c9c7c0",b:"#4c4b4e",c:"#f8f6ef",ink:"#1b1b1f",accent:"#5b5a5f",glow:"#e3e1da",surface:{light:"#f6f5f1",dark:"#121214"}},{name:"mint",a:"#6fd0ba",b:"#14786f",c:"#fff3e2",ink:"#0b2a29",accent:"#0f7a70",glow:"#a9ecdd",surface:{light:"#edfaf6",dark:"#071815"}},{name:"plum",a:"#8a5bb0",b:"#452262",c:"#ffe9d2",ink:"#1c0c2a",accent:"#6d3f96",glow:"#cbaae6",surface:{light:"#f7f1fc",dark:"#130a1b"}},{name:"panda",a:"#f3efe6",b:"#33323a",c:"#fffaf0",ink:"#1a1920",accent:"#4a4853",glow:"#ffffff",surface:{light:"#eef1ee",dark:"#141519"}}],traits:{animal:{choices:[0,1,2,3,4,5],labels:{0:"fox",1:"cat",2:"rabbit",3:"bear",4:"wolf",5:"owl"}},side:{choices:[1,-1],labels:{1:"right",[-1]:"left"}},print:{choices:[0,0,1,2,3,4,5],labels:{0:"plain",1:"dots",2:"stripes",3:"grid",4:"waves",5:"notebook"}},ears:{range:[.92,1.06]},tail:{range:[.92,1.08]},eye:{choices:[0,1,2],labels:{0:"dot",1:"tall",2:"slit"}},eyeSize:{range:[.95,1.2]},gap:{range:[.92,1.08]}},presets:{original:{palette:"fox",traits:{animal:0,side:1,print:0,ears:1,tail:1,eye:0,eyeSize:1.05,gap:1}},neko:{palette:"indigo",traits:{animal:1,side:-1,print:4,ears:1,tail:1,eye:1,eyeSize:1.1,gap:1}},usagi:{palette:"sakura",traits:{animal:2,side:1,print:1,ears:1,tail:1,eye:0,eyeSize:1.1,gap:1}},panda:{palette:"panda",traits:{animal:3,side:1,print:0,ears:1,tail:1,eye:0,eyeSize:1,gap:1}},lobo:{palette:"newsprint",traits:{animal:4,side:-1,print:5,ears:1,tail:1,eye:2,eyeSize:1,gap:1}},buho:{palette:"plum",traits:{animal:5,side:1,print:2,ears:1,tail:1,eye:0,eyeSize:1.2,gap:1}},oro:{palette:"gold leaf",traits:{animal:0,side:-1,print:0,ears:1.05,tail:1.08,eye:2,eyeSize:1.1,gap:1}}},params:{earL:0,earR:0,spreadL:0,spreadR:0,flat:0,f1:0,f2:.1,f3:.35,tailA:0,tailC:0,breath:.5,sit:0,pawL:0,pawR:0,reachL:0,reachR:0,crumple:0,sheet:0,shX:-.05,shY:-.5,shR:0,shT:1,shA:0,shB:0,shC:0,shV:0,shHold:0,mark:0,star:0,starX:0,starY:0,starR:0,starW:0},transition:{seconds:.55},poster:{thinking:1.5,working:.58,waiting:.62,done:3,failed:3,speaking:.7},activities:{idle:te,listening:(t,{time:e})=>({breath:a0(e),spreadL:.2*N(t,.05),spreadR:.2*N(t,.13),flat:1,earL:.22+.12*o0(e,2.9,.3),earR:.22+.12*o0(e,3.7,.7),tilt:.24,nod:.06,wide:.45,sit:.4,f3:.2,tailA:-.05}),thinking:(t,{time:e,traits:r})=>{let f=i0(t,5),_=r.side??1,y=($,Z)=>T((f-$)/.42)-T((f-Z)/.42);return{breath:a0(e),f3:.1+2.5*y(.2,4.1),f2:-2.45*y(.85,3.4),f1:2.3*y(1.5,2.7),lookX:.75*_,lookY:.85,nod:-.12,tilt:-.15*_,turn:.12*_,earL:.35*T(h(t*.9)),earR:.1}},speaking:(t,{time:e,voice:r,energy:f})=>({breath:a0(e),mouth:r,nod:-.1*r,tilt:.07*h(e*2.1)*f,earL:.25*r,earR:.25*r,pawL:.32+.12*h(e*2.6),tailA:.08*h(e*1.7),f3:.3+.4*r}),working:(t,{time:e})=>{let f=i0(t,1.76),_=i0(t,1.76/4),y=g0(t/(1.76/4))%2,$=b0((f-1.12)/.6),Z=$*$*(3-2*$),l=b0(f/.14);return{sheet:1.05*l*(1+.15*T($*3)-.3*$)*(1-b0(($-.85)/.15)),shA:N(f,.2,.11),shB:N(f,.4,.11),shC:N(f,.62,.12),shV:1.1*N(f,.86,.12)-.5*T($*3),shT:.95-.2*Z,shX:-.05-Z*.95,shY:-.52+$*$*1.1-(1-l)*.15,shR:.75*T($*2.5),reachL:.35+.4*V(_,.02,.14,.08)*(y?1:.2),reachR:.35+.4*V(_,.02,.14,.08)*(y?.2:1),nod:.24+.07*V(_,0,.12,.07),lookY:-.75,lookX:.1*h(t*4.2),open:.72,earL:.15+.95*V(f,.2,.35),earR:.15+.95*V(f,.75,.35),f3:2.3*V(f,.1,.7),f2:-2*V(f,.35,.65),f1:1.2*V(f,.6,.6),breath:.5+.5*h(e*8),tilt:y?.03:-.03}},waiting:(t,{time:e,traits:r})=>{let f=r.side??1,_=i0(t,1.45),y=V(_,.1,.12,.08)+V(_,.42,.12,.08);return{sit:1,breath:a0(e),pawL:1+.17*y,sheet:.95,shHold:1,shR:.16+.3*y,mark:1,wide:.6,tilt:-.1*f+.05*f*y,turn:-.05*f,earL:.05,earR:.05+.5*V(_,.1,.3),f3:.1,f2:0,tailA:.12+.1*y,lookX:0,lookY:0}},done:(t,{time:e,traits:r})=>{let f=N(t,.35,.2),_=h0(-M(0,t-2)*.9),y=t>.3&&t<.7?h((t-.3)/.4*F):0,$=r.side??1;return{joy:1,y:.13*y,star:1.05*f,starX:.03,starY:-.4+.06*y,starR:.12*h(e*.9),starW:(1-T((t-.35)/.7))*F*2,pawL:.5+.35*_,pawR:.12,reachL:.2,reachR:.4,tailA:.3+.12*h(t*9)*h0(-t*.9),tailC:-.08,f3:.12+.12*h(e*.8),f2:0,sit:.6,tilt:.09*$*h(e*.9),breath:a0(e),earL:.3*V(t,.35,.2),earR:.3*V(t,.42,.2),glow:.3}},failed:(t,{time:e})=>({crumple:1,dim:.75,worry:1,lookY:-.25,lookX:.25*h(e*.7),earL:.75+.1*h(e*1.3)+.25*o0(e,4.1,.4),spreadL:.35,open:.9,f1:0,f2:0,f3:0})},feelings:{happy:(t,{time:e})=>({joy:1,tailA:.16+.16*h(e*6),tilt:.07*h(e*3),earL:.12,earR:.12,glow:.2}),curious:(t,{time:e})=>({tilt:.26,wide:.5,spreadL:.12,earL:.95,lookX:.25+.15*h(e*1.1),lookY:.2,f3:.6}),worried:(t,{time:e})=>({worry:1,earL:1,earR:1,spreadL:.3,spreadR:.3,nod:.12,x:.005*h(e*31),tailA:-.25,f3:1.1,f2:.6,lookX:.3*h(e*1.9),lookY:-.2,dim:.15}),surprised:t=>({wide:1,mouth:.6,earL:-.12*N(t,0),earR:-.12*N(t,.05),spreadL:.12,spreadR:.12,sit:1,tailA:.35*N(t,0),f3:-.35,y:.05*h0(-t*5)}),sleepy:(t,{time:e})=>({rest:1,nod:.24+.06*h(e*1.1),tilt:.12,earL:.7,earR:.7,spreadL:.2,spreadR:.2,tailA:-.2,f3:.9,dim:.1})},gestures:{nod:{seconds:.9,pose:t=>{let e=h(t*F*4)*(1-t);return{nod:.38*e,earL:.3*m0(e),earR:.3*m0(e),lookY:-.3*e}}},wave:{seconds:1.7,pose:t=>{let e=T(t/.15)*T((1-t)/.15);return{pawL:e*(1.02+.16*h(t*F*9)),sit:.4*e,tilt:.1*e,joy:e,tailA:.12*e*h(t*F*6)}}},celebrate:{seconds:1.8,pose:t=>{let e=T(t/.15)*T((1-t)/.15),r=h(t*F*8);return{joy:e,pawL:e*(.9+.12*r),pawR:e*(.9-.12*r),y:.16*m0(h(t*F*4))*e,earL:.5*e*M(0,r),earR:.5*e*M(0,-r),tailA:e*(.25+.2*r),f3:e*.8*M(0,-r),glow:.3*e}}}},still:ae}),re=l0;export{re as default,l0 as pliego};
