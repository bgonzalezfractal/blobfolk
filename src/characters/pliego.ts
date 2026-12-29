import { defineCharacter, mix, toRgb, type CharacterDefinition, type Pose, type PoseContext, type StillInput } from '../public';

// Pliego: one sheet of good paper, folded into a fox. Or a cat, a rabbit, a bear, a wolf, an owl.
// It only moves by folding: hinges turn fast and end with a small tremble. Nothing stretches.

/**
 * The animals. All of them use the same folds; these are the places of the corners (right half, the left is its mirror).
 * Head corners are measured from the neck. Colours: 0 front of the paper, 1 reverse, 2 second paper.
 */
const FIELDS = [
  'Ix', 'Iy', 'E1x', 'E1y', 'Emx', 'Emy', 'E2x', 'E2y', 'Ox', 'Oy', // ear: inner base, three points of the tip, outer base
  'Fy', 'Tx', 'Ty', 'Cx', 'Cy', 'Mx', 'My', 'Jx', 'Jy', // forehead, temple, cheek, muzzle, jaw
  'By', 'Bz', 'Ny', 'Nz', 'ex', 'ey', // bridge, nose, eye
  'neck', 'hs', 'bw', 'sx', 'ax', 'aw', // height of the neck, size of the head, width of the hips, offset, front legs or wings: place and width
  'tl', 'tw', 'th', 'tc', // tail: length, width, first angle, turn per segment
  'cCheek', 'cMuz', 'cEar', 'cEarIn', 'cLeg', 'cTip', 'mask',
] as const;
type Field = (typeof FIELDS)[number];
const ANIMALS: Record<string, readonly number[]> = {
  fox: [0.05, 0.42, 0.37, 0.97, 0.385, 0.98, 0.4, 0.96, 0.48, 0.26, 0.43, 0.27, 0.39, 0.55, 0.19, 0.17, 0.09, 0.24, -0.09, 0.26, 0.22, -0.1, 0.46, 0.22, 0.25, -0.08, 1, 0.42, -0.14, 0.1, 1, 0.34, 0.2, 0.05, 0.72, 1, 0, 0, 2, 1, 1, 0],
  cat: [0.1, 0.42, 0.4, 0.81, 0.42, 0.82, 0.44, 0.8, 0.52, 0.27, 0.42, 0.34, 0.43, 0.53, 0.14, 0.13, 0.11, 0.33, -0.09, 0.2, 0.2, 0.03, 0.29, 0.25, 0.235, -0.08, 1.05, 0.38, -0.1, 0.09, 0.95, 0.35, 0.085, 0, 0.62, 0, 1, 0, 1, 1, 2, 0],
  rabbit: [0.05, 0.4, 0.09, 1.1, 0.18, 1.2, 0.28, 1.06, 0.29, 0.34, 0.42, 0.25, 0.39, 0.42, 0.14, 0.13, 0.08, 0.27, -0.09, 0.18, 0.2, 0.02, 0.28, 0.215, 0.215, -0.2, 1, 0.42, 0, 0.09, 1, 0.13, 0.13, 0.3, 0.25, 0, 1, 0, 2, 1, 1, 0],
  bear: [0.22, 0.44, 0.27, 0.59, 0.4, 0.64, 0.52, 0.54, 0.54, 0.26, 0.49, 0.36, 0.42, 0.56, 0.13, 0.17, 0.09, 0.37, -0.12, 0.2, 0.24, 0.04, 0.35, 0.235, 0.225, -0.1, 1.06, 0.5, 0, 0.12, 1.35, 0.1, 0.12, 0.3, 0.2, 0, 1, 2, 2, 2, 0, 1],
  wolf: [0.13, 0.42, 0.33, 0.83, 0.35, 0.84, 0.37, 0.82, 0.47, 0.24, 0.46, 0.27, 0.43, 0.56, 0.08, 0.14, 0.12, 0.3, -0.17, 0.27, 0.24, -0.08, 0.5, 0.2, 0.26, -0.04, 1, 0.43, -0.1, 0.11, 1.2, 0.3, 0.16, -0.12, 0.42, 1, 0, 2, 0, 1, 2, 0],
  owl: [0.12, 0.38, 0.5, 0.61, 0.51, 0.61, 0.52, 0.59, 0.5, 0.2, 0.36, 0.3, 0.4, 0.5, 0.12, 0.09, 0.09, 0.33, -0.16, 0.24, 0.16, 0, 0.32, 0.2, 0.21, -0.1, 1.06, 0.36, 0, 0.25, 2.3, 0.1, 0.13, -0.4, 0.1, 0, 2, 0, 2, 2, 2, 2],
};
const NAMES = Object.keys(ANIMALS);
const f1 = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));
const table = NAMES.map((n, i) => `if(t_animal<${i}.5){${FIELDS.map((f, j) => `${f}=${f1(ANIMALS[n]![j]!)};`).join('')}}`).join('else ');

const shader = `
float ${FIELDS.join(',')};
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
 ${table}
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
`;

const { sin, cos, exp, abs, max, min, PI, floor } = Math;
const clamp01 = (v: number) => max(0, min(1, v));
const soft = (k: number) => { const c = clamp01(k); return c * c * (3 - 2 * c); };
/** A fold: quick, crisp, and the paper trembles for a moment. 0 before `at`, 1 after. */
const snap = (t: number, at: number, len = 0.16) => {
  const d = t - at;
  return d <= 0 ? 0 : d < len ? (d / len) ** 1.6 : 1 + 0.11 * sin((d - len) * 46) * exp(-(d - len) * 11);
};
/** Folds and opens again. */
const flap = (t: number, at: number, hold = 0.2, len = 0.13) => snap(t, at, len) - snap(t, at + hold, len);
const loop = (t: number, len: number) => t - floor(t / len) * len;
/** Now and then, never quite regular. */
const twitch = (time: number, every: number, shift: number) => { const n = floor(time / every + shift), at = 0.3 + 0.5 * abs(sin(n * 12.9)); return flap(loop(time / every + shift, 1) * every, at * every, 0.12, 0.08); };
const breath = (time: number): number => 0.5 + 0.5 * sin(time * 1.5);

const idle = (_t: number, { time, energy }: PoseContext): Pose => ({
  breath: breath(time), earL: 0.55 * twitch(time, 5.3, 0.2) * energy, earR: 0.5 * twitch(time, 6.7, 0.6) * energy,
  f3: 0.35 + 0.35 * sin(time * 0.62) + 0.5 * twitch(time, 7.9, 0.1), f2: 0.12 + 0.12 * sin(time * 0.62 - 0.7), tailA: 0.05 * sin(time * 0.8), tilt: 0.03 * sin(time * 0.5),
});

type V3 = [number, number, number];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const rotate = (v: V3, o: V3, k: V3, a: number): V3 => { const w = add(v, o, -1), c = cos(a), s = sin(a), x = cross(k, w), d = dot(k, w) * (1 - c); return [0, 1, 2].map((i) => o[i]! + w[i]! * c + x[i]! * s + k[i]! * d) as V3; };
const far = (a: string, b: string) => { const x = toRgb(a), y = toRgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
/** Notes and stars are yellow, unless the animal is. */
const noteColor = (a: string, b: string) => (far(a, '#ffcc33') < 0.25 || far(b, '#ffcc33') < 0.25 ? '#ed4533' : '#ffc933');
const X: V3 = [1, 0, 0], Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1], O: V3 = [0, 0, 0];

/** The same folds as the shader, as flat polygons. The pose comes from the state, so both always agree. */
function still({ look, colors, traits, activity, feeling, tiny, uid }: StillInput): string {
  const ctx: PoseContext = { time: 2, look, traits, energy: 1, voice: 0.75 };
  const p: Record<string, number> = { open: 1, joy: 0, rest: 0, worry: 0, wide: 0, mouth: 0, lookX: 0, lookY: 0, turn: 0, nod: 0, tilt: 0, y: 0, dim: 0, ...pliego.params };
  for (const [k, v] of Object.entries(pliego.activities[activity](pliego.poster?.[activity] ?? 1, ctx))) p[k] = v!;
  if (feeling !== 'neutral') for (const [k, v] of Object.entries(pliego.feelings[feeling](1, ctx))) p[k]! += v!;
  const g = Object.fromEntries(FIELDS.map((f, i) => [f, ANIMALS[NAMES[traits.animal!] ?? 'fox']![i]!])) as Record<Field, number>;
  const S = traits.side!, ball = activity === 'failed', L = unit([-0.52 * S, 0.72, 0.66]), turn = p.turn! * S, tilt = p.tilt! * S, ears = traits.ears!;
  const fade = (c: string) => (p.dim! > 0.3 ? mix(c, '#9a9590', 0.45) : c);
  const paper = [colors.a, colors.c, colors.b].map(fade), note = noteColor(colors.a, colors.b);
  const shapes: { z: number; order: number; path: string; fill: string; print: boolean }[] = [];
  let zoom = 38.5, ox = 50, oy = 50, order = 0, lo = [9, 9], hi = [-9, -9];
  const project = (v: V3): V3 => { const y = v[1] - v[2] * 0.14, z = v[2] + v[1] * 0.14, k = 1 + 0.09 * z; return [v[0] * k + g.sx, y * k + p.y!, z]; };
  const xy = (v: V3) => `${(ox + v[0] * S * zoom).toFixed(1)} ${(oy - v[1] * zoom).toFixed(1)}`;
  const face = (pts: V3[], front: number | string, back: number | string, s: number, lift = 0) => {
    const q = pts.map(project), n = q.length > 3 ? cross(add(q[2]!, q[0]!, -1), add(q[3]!, q[1]!, -1)) : cross(add(q[1]!, q[0]!, -1), add(q[2]!, q[0]!, -1));
    const side = n[2] * s < 0 ? back : front, m = unit(n[2] < 0 ? [-n[0], -n[1], -n[2]] : n), tone = 0.56 + 0.5 * max(dot(m, L), 0) + 0.1 * m[1];
    for (const v of q) { lo = [min(lo[0]!, v[0]), min(lo[1]!, v[1])]; hi = [max(hi[0]!, v[0]), max(hi[1]!, v[1])]; }
    const base = typeof side === 'number' ? paper[side]! : side;
    shapes.push({ z: order + lift, order: q.reduce((a, v) => a + v[2], 0) / q.length, path: `M${q.map(xy).join('L')}Z`, fill: tone < 1 ? mix(base, mix(base, '#1a0c18', 0.78), 1 - tone) : mix(base, '#ffffff', (tone - 1) * 0.9), print: side === 0 });
  };
  const lean = tilt * 0.3, yaw = turn * 0.75 - 0.3, by = g.neck + p.sit! * 0.07, base: V3 = [0, -0.86, 0];
  const body = (x: number, y: number, z: number): V3 => rotate(rotate([x, y, z], O, Y, yaw), base, Z, -lean);
  const hc = body(0, by, 0.02);
  const head = (v: V3): V3 => add(hc, rotate(rotate(rotate(v, O, X, p.nod!), O, Y, turn * 1.2 - 0.13), O, Z, -(tilt * 0.75 + lean)), g.hs);
  const center: V3 = [0.02, -0.44, 0], hash = (i: number) => { const v = sin(i * 91.7 + look.phase * 3.1) * 4375.85; return v - floor(v); };
  let hand: V3 = O, out = '';
  const flush = () => { for (const s of shapes.sort((a, b) => a.z - b.z || a.order - b.order)) out += `<path d="${s.path}" fill="${s.fill}"/>${s.print && traits.print && !tiny ? `<path d="${s.path}" fill="url(#${uid}p)"/>` : ''}`; shapes.length = 0; };

  const both = [-1, 1], G = (v: V3, s: number): V3 => [v[0] * s, v[1], v[2]];
  if (!ball && !tiny) {
    const ln = g.tl * traits.tail!, wd = g.tw * traits.tail!, w = [0.42, 0.85, 1, 0.8, 0], c: V3[] = [[g.bw * 0.45, -0.74, -0.24]], l: V3[] = [], r: V3[] = [];
    let a = g.th + p.tailA!, was = a;
    for (let i = 0; i < 5; i++) {
      if (i) c[i] = add(c[i - 1]!, [cos(was), sin(was), 0], ln * (i === 4 ? 1.15 : 1));
      const m = i ? (a + was) / 2 : a, n: V3 = [-sin(m), cos(m), 0];
      l[i] = add(c[i]!, n, wd * w[i]!); r[i] = add(c[i]!, n, -wd * w[i]!); was = a; a += g.tc + p.tailC!;
    }
    for (let i = 0; i < 4; i++) c[i] = add(c[i]!, Z, 0.055);
    for (const [j, f] of [[3, p.f3!], [2, p.f2!], [1, p.f1!]] as const) { const ax = unit(add(r[j]!, l[j]!, -1)), at = l[j]!; for (let i = j + 1; i < 5; i++) for (const q of [c, l, r]) q[i] = rotate(q[i]!, at, ax, f); }
    const t = (v: V3) => rotate(v, O, Y, yaw * 0.6);
    for (let i = 0; i < 4; i++) for (const [e, s] of [[l, 1], [r, -1]] as const) face(i < 3 ? [c[i]!, c[i + 1]!, e[i + 1]!, e[i]!].map(t) : [c[3]!, c[4]!, e[3]!].map(t), i < 3 ? 0 : g.cTip, i < 3 ? 1 : 0, s);
    order = 1;
    const br = 0.035 * p.breath!, Q = body(0, -0.56 - br, 0.31 + br * 0.6), N = body(0, by + 0.12, 0.02), D = body(0, -0.87, 0.2);
    for (const s of both) {
      const hip = body(s * g.bw * 0.95, -0.86, -0.08), h1 = body(s * 0.17, -0.5, 0.08), h2 = body(s * (g.bw + 0.07), -0.8, 0.04), h3 = body(s * g.bw * 0.98, -0.87, 0.17), h4 = body(s * 0.13, -0.87, 0.24);
      face([N, hip, Q], 0, 1, -s); face([Q, hip, D], 0, 1, -s); face([h1, h2, h4], 0, 1, -s, 0.1); face([h2, h3, h4], 0, 1, -s, 0.1);
      face([N, body(s * (0.23 + br * 0.5), by - 0.17, 0.12 - br), Q], 1, 1, -s, 0.2);
    }
    for (const s of [1, -1]) {
      const up = s < 0 ? p.pawL! : p.pawR!, f = s < 0 ? p.reachL! : p.reachR!, T: V3 = [s * (g.ax + 0.1 * up), -0.41 + 0.1 * up, (g.aw >= 2 ? 0.16 : 0.27) + 0.05 * up];
      const q = ([[0, 0, 0], [0.09, -0.17, -0.02], [0.07, -0.45, 0.08], [0.01, -0.46, 0.14], [-0.055, -0.45, 0.1], [-0.07, -0.2, 0.02]] as V3[]).map((v) => { const e = add(rotate(rotate([v[0] * s * g.aw, v[1], v[2]], O, X, -f), O, Z, s * up * 2.25), T); return body(...e); });
      if (s < 0) hand = q[3]!;
      face([q[0]!, q[1]!, q[2]!, q[3]!], 0, 1, -s, 0.3); face([q[0]!, q[5]!, q[4]!, q[3]!], 0, 1, s, 0.3);
      const m = lerp(q[0]!, q[3]!, 0.76);
      face([lerp(q[1]!, q[2]!, 0.6), q[2]!, q[3]!, m], g.cLeg, 1, -s, 0.4); face([lerp(q[5]!, q[4]!, 0.6), q[4]!, q[3]!, m], g.cLeg, 1, s, 0.4);
    }
  }
  order = 2;
  for (const s of ball ? [-1] : both) {
    const i0 = G([g.Ix, g.Iy - 0.15, -0.26], s), o0 = G([g.Ox, g.Oy - 0.13, -0.3], s), b0 = lerp(i0, o0, 0.5), m0 = add(b0, [0, -0.02, 0.085 * (1 - p.flat!)]), ax = unit(add(o0, i0, -1)), A: V3 = [ax[0] * s, ax[1] * s, ax[2] * s];
    const tip = (x: number, y: number, z: number) => rotate(rotate(add(b0, add(G([x, y, z], s), b0, -1), ears), i0, A, (s < 0 ? p.earL! : p.earR!) * (g.mask === 1 ? 0.55 : 1)), b0, Z, -s * (s < 0 ? p.spreadL! : p.spreadR!));
    const off = ball ? add(add(center, [-0.17, 0.27, -0.02]), head(b0), -1) : O, h = (v: V3) => add(head(v), off);
    const [I, E1, Em, E2, Eo, M] = [i0, tip(g.E1x, g.E1y, -0.24), tip(g.Emx, g.Emy, -0.21), tip(g.E2x, g.E2y, -0.26), o0, m0].map(h) as [V3, V3, V3, V3, V3, V3];
    face([I, E1, M], g.cEar, 1, -s); face([E1, Em, M], g.cEar, 1, -s); face([M, Em, Eo], g.cEarIn, 1, -s); face([Em, E2, Eo], g.cEarIn, 1, -s);
  }
  order = 3;
  const eyes: V3[] = [];
  if (ball) {
    const n = 12, at = (a: number, r: number): V3 => [center[0] + cos(a) * r, center[1] + sin(a) * r, 0];
    const rim = Array.from({ length: n }, (_, i) => at((i / n) * PI * 2, 0.43 * (0.86 + 0.2 * hash(i + 40)))), core = Array.from({ length: 6 }, (_, i) => at(((i + 0.2 + 0.5 * hash(i + 7)) / 6) * PI * 2, 0.25 + 0.06 * hash(i + 3)));
    const crumb = (pts: V3[], i: number, c: number) => { const m = pts.reduce((a, v) => add(a, v, 1 / pts.length), O), d = add(m, center, -1), u = unit([d[0] * 1.9 + hash(i) - 0.5, d[1] * 1.9 + hash(i + 9) - 0.5, 0.75]), q = pts.map(project), t = 0.5 + 0.62 * max(0, dot(u, L)); for (const v of q) { lo = [min(lo[0]!, v[0]), min(lo[1]!, v[1])]; hi = [max(hi[0]!, v[0]), max(hi[1]!, v[1])]; } shapes.push({ z: 3, order: i, path: `M${q.map(xy).join('L')}Z`, fill: mix(mix(paper[c]!, '#1a0c18', 0.7), paper[c]!, min(1, t)), print: false }); };
    for (let i = 0; i < n; i++) { const k = i >> 1; crumb([rim[i]!, rim[(i + 1) % n]!, core[k]!], i, 0); if (i % 2) crumb([rim[(i + 1) % n]!, core[(k + 1) % 6]!, core[k]!], i + 20, i === 5 ? 1 : 0); }
    for (let i = 0; i < 6; i++) crumb([core[i]!, core[(i + 1) % 6]!, [center[0], center[1] - 0.02, 0.1]], i + 50, toRgb(colors.ink)[1] < 0.5 ? 1 : 0);
    eyes.push([center[0] - 0.13, center[1] + 0.05, 0.1], [center[0] + 0.13, center[1] + 0.05, 0.1]);
  } else {
    const F = head([0, g.Fy, 0.03]), B0: V3 = [0, g.By, g.Bz], B = head(B0), N = head([0, g.Ny + 0.07 * p.mouth!, g.Nz]), M: V3[] = [];
    if (p.mouth! > 0.02) { const w = both.map((s) => head([0.13 * s, g.Ny * 0.5 + 0.05, g.Nz * 0.45])), J = head([0, g.Ny + 0.05 - 0.27 * p.mouth!, g.Nz * 0.8]), dn = (v: V3) => add(v, [0, 0.03, 0.03], -1); face([dn(w[0]!), dn(w[1]!), dn(J)], 1, 1, -1); face([w[0]!, w[1]!, J], mix(colors.b, '#000000', 0.3), 1, -1, 0.1); }
    for (const s of both) {
      const c0 = G([g.Cx, g.Cy, -0.12], s), m0 = G([g.Mx, g.My, 0.2], s), t0 = G([g.Tx, g.Ty, -0.03], s), C = head(c0), m = head(m0), J = head(G([g.Jx, g.Jy, 0.04], s)), T = head(t0);
      face([C, J, N], g.cCheek, 1, -s, 0.2); face([C, N, m], g.cCheek, 1, -s, 0.2); face([F, T, B], 0, 1, -s, 0.2); face([T, C, m, B], 0, 1, -s, 0.2); face([B, m, N], g.cMuz, 1, -s, 0.2);
      const n = cross(add(m0, t0, -1), add(B0, c0, -1)), e: V3 = [s * g.ex * traits.gap!, g.ey, 0]; e[2] = t0[2] - (n[0] * (e[0] - t0[0]) + n[1] * (e[1] - t0[1])) / n[2];
      const at = (x: number, y: number, z: number) => head(add(e, G([x, y, z], s)));
      if (g.mask === 1) face([at(-0.09, 0.055, 0.02), at(0.055, 0.09, -0.03), at(0.125, -0.095, -0.045), at(-0.02, -0.105, 0.01)], 2, 2, -s, 0.4);
      if (g.mask === 2) face([at(-0.15, 0.07, 0.05), at(0.17, 0.13, -0.07), at(0.05, -0.17, 0)], 1, 1, -s, 0.4);
      eyes.push(head(e)); M.push(m);
    }
    face([N, lerp(N, M[1]!, 0.3), lerp(N, B, 0.26), lerp(N, M[0]!, 0.3)], colors.ink, colors.ink, 1, 0.5);
  }
  // Very small: only the head, as big as it fits.
  if (tiny) {
    const w = hi[0]! - lo[0]!, h = hi[1]! - lo[1]!, from = [ox, oy, zoom] as const; zoom = min(96 / w, 96 / h);
    ox = 50 - ((lo[0]! + hi[0]!) / 2) * S * zoom; oy = 50 + ((lo[1]! + hi[1]!) / 2) * zoom;
    const k = zoom / from[2]; for (const s of shapes) s.path = s.path.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${((x - from[0]) * k + ox).toFixed(1)} ${((y - from[1]) * k + oy).toFixed(1)}`);
  }
  flush();
  const eye = g.mask === 1 ? min(1, traits.eye!) : traits.eye!, eyeInk = g.mask === 1 && !ball ? colors.c : colors.ink, big = (tiny ? 1.55 : 1.12) * traits.eyeSize! * (g.mask === 2 ? 1.3 : g.mask === 1 && !ball ? 0.75 : 1) * zoom * g.hs, roll = (tilt * 0.75 + lean) * S * 57.3;
  eyes.forEach((e, i) => {
    const q = project(e), s = (i ? 1 : -1) * S, [rx, ry] = eye === 0 ? [0.036, 0.047] : eye === 1 ? [0.031, 0.062] : [0.06, 0.026], w = 1 + 0.35 * min(1, p.wide!);
    const x = ox + (q[0] + p.lookX! * S * 0.058) * S * zoom, y = oy - (q[1] + p.lookY! * 0.055) * zoom, line = `fill="none" stroke="${eyeInk}" stroke-width="${(big * 0.03).toFixed(1)}" stroke-linecap="round" stroke-linejoin="round"`, u = (v: number) => (v * big).toFixed(1);
    const shape = p.joy! > 0.5 ? `<path d="M${u(-0.06)} ${u(0.022)}L0 ${u(-0.028)}L${u(0.06)} ${u(0.022)}" ${line}/>` : p.rest! > 0.5 ? `<path d="M${u(-0.058)} ${u(-0.008)}L0 ${u(0.02)}L${u(0.058)} ${u(-0.008)}" ${line}/>`
      : p.worry! > 0.5 ? `<path d="M${u(-0.055 * s)} ${u(-0.045)}L${u(0.05 * s)} ${u(0.012)}Q${u(0.035 * s)} ${u(0.05)} 0 ${u(0.05)}Q${u(-0.055 * s)} ${u(0.045)} ${u(-0.055 * s)} ${u(-0.045)}Z" fill="${eyeInk}"/>`
      : `<ellipse rx="${u(rx * w)}" ry="${u(max(0.012, ry * w * p.open!))}" fill="${eyeInk}"${eye === 2 ? ` transform="rotate(${s * -16})"` : ''}/>`;
    out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${roll.toFixed(0)})">${shape}</g>`;
  });
  // What it holds.
  if (p.sheet! > 0.01) {
    const held = p.shHold! > 0.5, h = project(hand), o = tiny ? [lo[0]! + 0.12, lo[1]! + 0.17] : held ? [h[0] - 0.03, h[1] + 0.14] : [p.shX! + g.sx, p.shY! - 0.1], sc = p.sheet! * zoom * (tiny ? 1.1 : 1), a = -p.shR! * S * 57.3, u = (v: number) => (v * sc).toFixed(1), w = 0.2, t = 0.25;
    const poly = (pts: number[][], fill: string) => `<path d="M${pts.map((q) => `${u(q[0]! * S)} ${u(-q[1]!)}`).join('L')}Z" fill="${fill}"/>`, fold = held ? 0 : 1, white = '#f6efe2';
    out += `<g transform="translate(${(ox + o[0]! * S * zoom).toFixed(1)} ${(oy - o[1]! * zoom).toFixed(1)}) rotate(${a.toFixed(0)})">`;
    out += fold ? poly([[0, t], [-w, 0.05], [-w, -t], [0, -t]], note) + poly([[0, t], [w, 0.05], [w, -t], [0, -t]], mix(note, '#7a2a00', 0.16)) + poly([[0, t], [-w, 0.05], [0, 0.05]], white) + poly([[0, t], [w, 0.05], [0, 0.05]], mix(white, '#5a4030', 0.2))
      : poly([[-w, t], [w, t], [w, -t], [-w, -t]], note) + poly([[0, t], [w, t], [w, -t], [0, -t]], mix(note, '#7a2a00', 0.08)) + `<path d="M0 ${u(-0.13)}V${u(0.03)}" stroke="#221a1e" stroke-width="${u(0.06)}" stroke-linecap="round"/><circle cy="${u(0.13)}" r="${u(0.034)}" fill="#221a1e"/>`;
    out += '</g>';
  }
  if (p.star! > 0.01) {
    const r = 0.29 * zoom, at = (i: number) => { const a = (i / 10) * PI * 2, k = i % 2 ? r * 0.46 : r; return `${(sin(a) * k).toFixed(1)} ${(-cos(a) * k).toFixed(1)}`; };
    const [x, y] = tiny ? [50 + 30 * S, 80] : [ox + (p.starX! + g.sx) * S * zoom, oy - p.starY! * zoom];
    out += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})">${Array.from({ length: 10 }, (_, i) => { const a = ((i + 0.5) / 10) * PI * 2, n = unit([sin(a + (i % 2 ? 0.45 : -0.45)) * 0.8, cos(a + (i % 2 ? 0.45 : -0.45)) * 0.8, 1]), t = 0.56 + 0.56 * max(0, dot(n, unit([-0.52, 0.72, 0.66]))); return `<path d="M0 0L${at(i)}L${at((i + 1) % 10)}Z" fill="${mix(mix(note, '#6a2400', 0.6), note, min(1, t))}"/>`; }).join('')}</g>`;
  }
  const line = traits.print === 5 ? colors.b : colors.c, tile = ['', '<circle cx="2.5" cy="2.5" r="1"/><circle cx="0" cy="0" r="1"/><circle cx="5" cy="0" r="1"/><circle cx="0" cy="5" r="1"/><circle cx="5" cy="5" r="1"/>', '<path d="M0 0H1V5H0ZM2.5 0H3.5V5H2.5Z"/>', '<path d="M0 0H5V.4H.4V5H0Z"/>', '<path d="M.3 5A2.2 2.2 0 0 1 4.7 5M1.6 5A.9.9 0 0 1 3.4 5M-2.2 2.5A2.2 2.2 0 0 1 2.2 2.5M2.8 2.5A2.2 2.2 0 0 1 7.2 2.5" fill="none" stroke-width=".45"/>', '<path d="M0 1H5V1.35H0ZM0 3.5H5V3.85H0Z"/>'][traits.print!];
  const defs = traits.print && !tiny && !ball ? `<defs><pattern id="${uid}p" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(${traits.print === 5 ? 0 : 14 * S})"><g fill="${line}" stroke="${line}" stroke-width="0" opacity=".7">${tile}</g></pattern></defs>` : '';
  const shade = tiny ? '' : `<ellipse cx="${(50 + (ball ? 0.02 + g.sx : g.sx + 0.08) * S * 38.5).toFixed(1)}" cy="84" rx="${((ball ? 0.4 : g.bw + 0.12) * 38.5).toFixed(1)}" ry="2.4" fill="#000" opacity=".2"/>`;
  return defs + shade + out;
}

export const pliego: CharacterDefinition = defineCharacter({
  id: 'pliego',
  name: 'Pliego',
  material: 'folded paper',
  shader,
  palettes: [
    { name: 'fox', a: '#f2702c', b: '#8c3418', c: '#fff1dc', ink: '#241512', accent: '#c94f14', glow: '#ffb98c', surface: { light: '#fff5ec', dark: '#1b0f09' } },
    { name: 'kraft', a: '#c99a66', b: '#6d4526', c: '#f7ecd9', ink: '#2a1a10', accent: '#8a5a2e', glow: '#e6c49a', surface: { light: '#faf4ea', dark: '#17110b' } },
    { name: 'indigo', a: '#3a55b4', b: '#1d2a66', c: '#e9eefb', ink: '#0d1230', accent: '#3148a8', glow: '#9db1f5', surface: { light: '#f0f3fd', dark: '#0a0e20' } },
    { name: 'sage', a: '#8db48e', b: '#3e6650', c: '#fbf3df', ink: '#16241c', accent: '#3f7355', glow: '#c0dfc0', surface: { light: '#f1f8f1', dark: '#0b1610' } },
    { name: 'sakura', a: '#f79ab4', b: '#b93a63', c: '#fff4f0', ink: '#3a1220', accent: '#c03e69', glow: '#ffc6d6', surface: { light: '#fff2f5', dark: '#1d0b12' } },
    { name: 'gold leaf', a: '#34333c', b: '#17161c', c: '#e2b550', ink: '#f4d58a', accent: '#8a6716', glow: '#e9c979', surface: { light: '#f7f4ec', dark: '#0f0e12' } },
    { name: 'vermilion', a: '#dd3b30', b: '#7f1620', c: '#fff6ee', ink: '#25090b', accent: '#c02a22', glow: '#ff9e92', surface: { light: '#fff1ef', dark: '#1c0909' } },
    { name: 'newsprint', a: '#c9c7c0', b: '#4c4b4e', c: '#f8f6ef', ink: '#1b1b1f', accent: '#5b5a5f', glow: '#e3e1da', surface: { light: '#f6f5f1', dark: '#121214' } },
    { name: 'mint', a: '#6fd0ba', b: '#14786f', c: '#fff3e2', ink: '#0b2a29', accent: '#0f7a70', glow: '#a9ecdd', surface: { light: '#edfaf6', dark: '#071815' } },
    { name: 'plum', a: '#8a5bb0', b: '#452262', c: '#ffe9d2', ink: '#1c0c2a', accent: '#6d3f96', glow: '#cbaae6', surface: { light: '#f7f1fc', dark: '#130a1b' } },
    { name: 'panda', a: '#f3efe6', b: '#33323a', c: '#fffaf0', ink: '#1a1920', accent: '#4a4853', glow: '#ffffff', surface: { light: '#eef1ee', dark: '#141519' } },
  ],
  traits: {
    animal: { choices: [0, 1, 2, 3, 4, 5], labels: { 0: 'fox', 1: 'cat', 2: 'rabbit', 3: 'bear', 4: 'wolf', 5: 'owl' } },
    side: { choices: [1, -1], labels: { 1: 'right', [-1]: 'left' } },
    print: { choices: [0, 0, 1, 2, 3, 4, 5], labels: { 0: 'plain', 1: 'dots', 2: 'stripes', 3: 'grid', 4: 'waves', 5: 'notebook' } },
    ears: { range: [0.92, 1.06] },
    tail: { range: [0.92, 1.08] },
    eye: { choices: [0, 1, 2], labels: { 0: 'dot', 1: 'tall', 2: 'slit' } },
    eyeSize: { range: [0.95, 1.2] },
    gap: { range: [0.92, 1.08] },
  },
  presets: {
    original: { palette: 'fox', traits: { animal: 0, side: 1, print: 0, ears: 1, tail: 1, eye: 0, eyeSize: 1.05, gap: 1 } },
    neko: { palette: 'indigo', traits: { animal: 1, side: -1, print: 4, ears: 1, tail: 1, eye: 1, eyeSize: 1.1, gap: 1 } },
    usagi: { palette: 'sakura', traits: { animal: 2, side: 1, print: 1, ears: 1, tail: 1, eye: 0, eyeSize: 1.1, gap: 1 } },
    panda: { palette: 'panda', traits: { animal: 3, side: 1, print: 0, ears: 1, tail: 1, eye: 0, eyeSize: 1, gap: 1 } },
    lobo: { palette: 'newsprint', traits: { animal: 4, side: -1, print: 5, ears: 1, tail: 1, eye: 2, eyeSize: 1, gap: 1 } },
    buho: { palette: 'plum', traits: { animal: 5, side: 1, print: 2, ears: 1, tail: 1, eye: 0, eyeSize: 1.2, gap: 1 } },
    oro: { palette: 'gold leaf', traits: { animal: 0, side: -1, print: 0, ears: 1.05, tail: 1.08, eye: 2, eyeSize: 1.1, gap: 1 } },
  },
  params: {
    earL: 0, earR: 0, spreadL: 0, spreadR: 0, flat: 0, f1: 0, f2: 0.1, f3: 0.35, tailA: 0, tailC: 0, breath: 0.5, sit: 0, pawL: 0, pawR: 0, reachL: 0, reachR: 0,
    crumple: 0, sheet: 0, shX: -0.05, shY: -0.5, shR: 0, shT: 1, shA: 0, shB: 0, shC: 0, shV: 0, shHold: 0, mark: 0, star: 0, starX: 0, starY: 0, starR: 0, starW: 0,
  },
  transition: { seconds: 0.55 },
  poster: { thinking: 1.5, working: 0.58, waiting: 0.62, done: 3, failed: 3, speaking: 0.7 },
  activities: {
    idle,
    // Both ears open towards you.
    listening: (t, { time }) => ({ breath: breath(time), spreadL: 0.2 * snap(t, 0.05), spreadR: 0.2 * snap(t, 0.13), flat: 1, earL: 0.22 + 0.12 * twitch(time, 2.9, 0.3), earR: 0.22 + 0.12 * twitch(time, 3.7, 0.7), tilt: 0.24, nod: 0.06, wide: 0.45, sit: 0.4, f3: 0.2, tailA: -0.05 }),
    // The tail folds over itself, segment by segment, and opens again.
    thinking: (t, { time, traits }) => {
      const k = loop(t, 5), s = traits.side ?? 1, on = (at: number, off: number) => soft((k - at) / 0.42) - soft((k - off) / 0.42);
      return { breath: breath(time), f3: 0.1 + 2.5 * on(0.2, 4.1), f2: -2.45 * on(0.85, 3.4), f1: 2.3 * on(1.5, 2.7), lookX: 0.75 * s, lookY: 0.85, nod: -0.12, tilt: -0.15 * s, turn: 0.12 * s, earL: 0.35 * soft(sin(t * 0.9)), earR: 0.1 };
    },
    speaking: (_t, { time, voice, energy }) => ({ breath: breath(time), mouth: voice, nod: -0.1 * voice, tilt: 0.07 * sin(time * 2.1) * energy, earL: 0.25 * voice, earR: 0.25 * voice, pawL: 0.32 + 0.12 * sin(time * 2.6), tailA: 0.08 * sin(time * 1.7), f3: 0.3 + 0.4 * voice }),
    // Folds a small sheet into a plane, sends it off, takes the next one. Ears and tail fold along.
    working: (t, { time }) => {
      const T = 1.76, k = loop(t, T), beat = loop(t, T / 4), n = floor(t / (T / 4)) % 2, go = clamp01((k - 1.12) / 0.6), away = go * go * (3 - 2 * go), inn = clamp01(k / 0.14);
      return {
        sheet: 1.05 * inn * (1 + 0.15 * soft(go * 3) - 0.3 * go) * (1 - clamp01((go - 0.85) / 0.15)), shA: snap(k, 0.2, 0.11), shB: snap(k, 0.4, 0.11), shC: snap(k, 0.62, 0.12), shV: 1.1 * snap(k, 0.86, 0.12) - 0.5 * soft(go * 3), shT: 0.95 - 0.2 * away, shX: -0.05 - away * 0.95, shY: -0.52 + go * go * 1.1 - (1 - inn) * 0.15, shR: 0.75 * soft(go * 2.5),
        reachL: 0.35 + 0.4 * flap(beat, 0.02, 0.14, 0.08) * (n ? 1 : 0.2), reachR: 0.35 + 0.4 * flap(beat, 0.02, 0.14, 0.08) * (n ? 0.2 : 1),
        nod: 0.24 + 0.07 * flap(beat, 0, 0.12, 0.07), lookY: -0.75, lookX: 0.1 * sin(t * 4.2), open: 0.72,
        earL: 0.15 + 0.95 * flap(k, 0.2, 0.35), earR: 0.15 + 0.95 * flap(k, 0.75, 0.35), f3: 2.3 * flap(k, 0.1, 0.7), f2: -2.0 * flap(k, 0.35, 0.65), f1: 1.2 * flap(k, 0.6, 0.6), breath: 0.5 + 0.5 * sin(time * 8), tilt: n ? 0.03 : -0.03,
      };
    },
    // Sits up and holds a note next to its face. Taps it, again and again.
    waiting: (t, { time, traits }) => {
      const s = traits.side ?? 1, k = loop(t, 1.45), tap = flap(k, 0.1, 0.12, 0.08) + flap(k, 0.42, 0.12, 0.08);
      return { sit: 1, breath: breath(time), pawL: 1 + 0.17 * tap, sheet: 0.95, shHold: 1, shR: 0.16 + 0.3 * tap, mark: 1, wide: 0.6, tilt: -0.1 * s + 0.05 * s * tap, turn: -0.05 * s, earL: 0.05, earR: 0.05 + 0.5 * flap(k, 0.1, 0.3), f3: 0.1, f2: 0, tailA: 0.12 + 0.1 * tap, lookX: 0, lookY: 0 };
    },
    // One last fold opens into a star.
    done: (t, { time, traits }) => {
      const o = snap(t, 0.35, 0.2), settle = exp(-max(0, t - 2) * 0.9), hop = t > 0.3 && t < 0.7 ? sin(((t - 0.3) / 0.4) * PI) : 0, s = traits.side ?? 1;
      return { joy: 1, y: 0.13 * hop, star: 1.05 * o, starX: 0.03, starY: -0.4 + 0.06 * hop, starR: 0.12 * sin(time * 0.9), starW: (1 - soft((t - 0.35) / 0.7)) * PI * 2, pawL: 0.5 + 0.35 * settle, pawR: 0.12, reachL: 0.2, reachR: 0.4, tailA: 0.3 + 0.12 * sin(t * 9) * exp(-t * 0.9), tailC: -0.08, f3: 0.12 + 0.12 * sin(time * 0.8), f2: 0, sit: 0.6, tilt: 0.09 * s * sin(time * 0.9), breath: breath(time), earL: 0.3 * flap(t, 0.35, 0.2), earR: 0.3 * flap(t, 0.42, 0.2), glow: 0.3 };
    },
    // Crumpled. One ear is still an ear.
    failed: (_t, { time }) => ({ crumple: 1, dim: 0.75, worry: 1, lookY: -0.25, lookX: 0.25 * sin(time * 0.7), earL: 0.75 + 0.1 * sin(time * 1.3) + 0.25 * twitch(time, 4.1, 0.4), spreadL: 0.35, open: 0.9, f1: 0, f2: 0, f3: 0 }),
  },
  feelings: {
    happy: (_t, { time }) => ({ joy: 1, tailA: 0.16 + 0.16 * sin(time * 6), tilt: 0.07 * sin(time * 3), earL: 0.12, earR: 0.12, glow: 0.2 }),
    curious: (_t, { time }) => ({ tilt: 0.26, wide: 0.5, spreadL: 0.12, earL: 0.95, lookX: 0.25 + 0.15 * sin(time * 1.1), lookY: 0.2, f3: 0.6 }),
    worried: (_t, { time }) => ({ worry: 1, earL: 1.0, earR: 1.0, spreadL: 0.3, spreadR: 0.3, nod: 0.12, x: 0.005 * sin(time * 31), tailA: -0.25, f3: 1.1, f2: 0.6, lookX: 0.3 * sin(time * 1.9), lookY: -0.2, dim: 0.15 }),
    surprised: (t) => ({ wide: 1, mouth: 0.6, earL: -0.12 * snap(t, 0), earR: -0.12 * snap(t, 0.05), spreadL: 0.12, spreadR: 0.12, sit: 1, tailA: 0.35 * snap(t, 0), f3: -0.35, y: 0.05 * exp(-t * 5) }),
    sleepy: (_t, { time }) => ({ rest: 1, nod: 0.24 + 0.06 * sin(time * 1.1), tilt: 0.12, earL: 0.7, earR: 0.7, spreadL: 0.2, spreadR: 0.2, tailA: -0.2, f3: 0.9, dim: 0.1 }),
  },
  gestures: {
    nod: { seconds: 0.9, pose: (k) => { const e = sin(k * PI * 4) * (1 - k); return { nod: 0.38 * e, earL: 0.3 * abs(e), earR: 0.3 * abs(e), lookY: -0.3 * e }; } },
    wave: { seconds: 1.7, pose: (k) => { const e = soft(k / 0.15) * soft((1 - k) / 0.15); return { pawL: e * (1.02 + 0.16 * sin(k * PI * 9)), sit: 0.4 * e, tilt: 0.1 * e, joy: e, tailA: 0.12 * e * sin(k * PI * 6) }; } },
    celebrate: { seconds: 1.8, pose: (k) => { const e = soft(k / 0.15) * soft((1 - k) / 0.15), b = sin(k * PI * 8); return { joy: e, pawL: e * (0.9 + 0.12 * b), pawR: e * (0.9 - 0.12 * b), y: 0.16 * abs(sin(k * PI * 4)) * e, earL: 0.5 * e * max(0, b), earR: 0.5 * e * max(0, -b), tailA: e * (0.25 + 0.2 * b), f3: e * 0.8 * max(0, -b), glow: 0.3 * e }; } },
  },
  still,
});
export default pliego;
