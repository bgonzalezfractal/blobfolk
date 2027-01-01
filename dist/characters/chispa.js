import"../chunks/6NFNJR2Q.js";import{d as be,n as Q}from"../chunks/WOGVYGGP.js";import"../chunks/PJ5KQHDG.js";var C=[{hem:.68,waist:.47,head:.73,at:.24,top:.56,linear:0,round:0,notch:0,notchAt:.4,lo:-.78,hi:.68,eye:.61,ear:.42,earY:.55,ring:.24},{hem:.47,waist:.45,head:.47,at:.4,top:.72,linear:0,round:.22,notch:0,notchAt:.4,lo:-.84,hi:.76,eye:.7,ear:.27,earY:.75,ring:.3},{hem:.4,waist:.3,head:.86,at:.3,top:.48,linear:0,round:0,notch:0,notchAt:.4,lo:-.8,hi:.62,eye:.62,ear:.46,earY:.45,ring:.2},{hem:.1,waist:.1,head:.8,at:0,top:.54,linear:1,round:0,notch:0,notchAt:.4,lo:-.88,hi:.74,eye:.56,ear:.38,earY:.4,ring:.3},{hem:.66,waist:.68,head:.56,at:.25,top:.72,linear:0,round:.26,notch:.42,notchAt:.44,lo:-.82,hi:.68,eye:.7,ear:.34,earY:.62,ring:.44}],W=e=>e.toFixed(4),Pe=C.map((e,r)=>`${r?"else ":""}if(t_body<${r}.5){B0=vec4(${[e.hem,e.waist,e.head,e.at].map(W)});B1=vec4(${[e.top,e.linear,e.round,e.notch].map(W)});B2=vec4(${[e.notchAt,e.lo,e.hi,e.eye].map(W)});B3=vec3(${[e.ear,e.earY,e.ring].map(W)});}`).join(`
 `),He=`
vec4 B0,B1,B2;vec3 B3;float lo,hi,K,rowH,cols,topY;
void body(){
 ${Pe}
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
`,{sin:z,cos:Ce,exp:Ye,abs:ee,max:K,min:oe,floor:D,PI:we}=Math,M=e=>K(0,oe(1,e)),u=e=>1-(1-M(e))**4,Te=(e,r,i=.35)=>D(e/r)+u((e/r-D(e/r))/i),w=(e,r)=>{let i=Te(e,r),p=D(i),t=i-p;return p%2?1-2*t:2*t-1},Z=(e,r)=>z(e*1.3)*.022*r,fe=e=>(C[e.body??0]??C[0]).hi*(e.tall||1),pe=e=>(C[e.body??0]??C[0]).lo*(e.tall||1);function re(e,r,i){let p=(d,B)=>{let l=M((i-d)/K(B-d,.001));return e.linear?l:l*l*(3-2*l)},t=e.hem*r.flare+(e.waist-e.hem*r.flare)*p(0,e.at);if(t+=(e.head-t)*p(e.at,e.top),i>e.top){let d=(i-e.top)/(1-e.top);t*=e.linear?1-d:Math.sqrt(K(0,1-d*d))}if(i<e.round){let d=(e.round-i)/e.round;t*=Math.sqrt(1-d*d*.96)}return t*r.wide*(1-e.notch*Ye(-(((i-e.notchAt)/.075)**2)))}var Me=be({id:"chispa",name:"Chispa",material:"points of light",shader:He,palettes:[{name:"phosphor",a:"#3dff8b",b:"#0fb55c",c:"#c9ff6b",ink:"#efffee",accent:"#12894a",glow:"#5dffa0",surface:{light:"#f1f8f3",dark:"#0a120d"}},{name:"amber",a:"#ffb52e",b:"#e8690b",c:"#ffe58a",ink:"#fff8e2",accent:"#a85a00",glow:"#ffc75e",surface:{light:"#fdf6ea",dark:"#151008"}},{name:"cyan",a:"#3fe6ff",b:"#0b86d8",c:"#b8fff2",ink:"#f0fdff",accent:"#0874a8",glow:"#7deeff",surface:{light:"#eef8fb",dark:"#081218"}},{name:"magenta",a:"#ff5fd0",b:"#b81fb0",c:"#ffc0f0",ink:"#fff0fb",accent:"#b0208f",glow:"#ff8fdf",surface:{light:"#fdf1f9",dark:"#170a14"}},{name:"white",a:"#f3f6fa",b:"#8e9db3",c:"#ffffff",ink:"#ffffff",accent:"#4a586c",glow:"#dfe8f5",surface:{light:"#f3f4f6",dark:"#0e1013"}},{name:"red",a:"#ff5247",b:"#c0142c",c:"#ffb09a",ink:"#fff1ec",accent:"#b81f2a",glow:"#ff8378",surface:{light:"#fdf1f0",dark:"#170909"}},{name:"sunset",a:"#ff9a3d",b:"#e0288c",c:"#ffe36b",ink:"#fff6e6",accent:"#b8246e",glow:"#ffad6b",surface:{light:"#fef3ee",dark:"#170b10"}},{name:"aurora",a:"#4dffb8",b:"#6a4dff",c:"#a8fff0",ink:"#f0fffa",accent:"#5740d6",glow:"#7dffd0",surface:{light:"#f1f6fb",dark:"#0b0d1a"}},{name:"arcade",a:"#5aa2ff",b:"#3347e8",c:"#ff6bb5",ink:"#f4f7ff",accent:"#3448d0",glow:"#86b8ff",surface:{light:"#f0f3fd",dark:"#090c1a"}},{name:"citrus",a:"#e2ff3d",b:"#1fae7a",c:"#ff9d4a",ink:"#fdffe8",accent:"#4e7d00",glow:"#e8ff7a",surface:{light:"#f8faea",dark:"#10140a"}}],traits:{body:{choices:[0,0,1,2,3,4],labels:{0:"bell",1:"capsule",2:"mushroom",3:"diamond",4:"stacked"}},crown:{choices:[0,1,2,3],labels:{0:"none",1:"antennae",2:"cat ears",3:"spike"}},eye:{choices:[0,0,1,2,3],labels:{0:"block",1:"bar",2:"round",3:"brackets"}},shape:{choices:[0,1,2],labels:{0:"round",1:"pixel",2:"dash"}},pattern:{choices:[0,1,2,3],labels:{0:"even",1:"clouds",2:"stripes",3:"spiral"}},pitch:{range:[.072,.104]},wide:{range:[.93,1.08]},tall:{range:[.9,1.06]},flare:{range:[.86,1.12]},gap:{range:[.19,.27]},eyeSize:{range:[.95,1.2]},rings:{choices:[1,1,2],labels:{1:"one ring",2:"two rings"}},ringSize:{range:[.94,1.06]},ringTilt:{range:[-.32,.32]}},presets:{original:{palette:"phosphor",traits:{body:0,crown:0,eye:0,shape:0,pattern:0,pitch:.082,wide:1,tall:1,flare:1,gap:.24,eyeSize:1.15,rings:1,ringSize:1,ringTilt:-.2}},gato:{palette:"amber",traits:{body:4,crown:2,eye:2,shape:1,pattern:2,pitch:.086,wide:1,tall:.96,flare:1,gap:.2,eyeSize:1.1,rings:1,ringSize:1,ringTilt:.16}},medusa:{palette:"aurora",traits:{body:2,crown:0,eye:1,shape:0,pattern:3,pitch:.074,wide:1,tall:1,flare:1.1,gap:.23,eyeSize:1.1,rings:2,ringSize:.94,ringTilt:-.12}},antena:{palette:"cyan",traits:{body:1,crown:1,eye:0,shape:2,pattern:0,pitch:.092,wide:1.06,tall:1,flare:1,gap:.17,eyeSize:1.1,rings:1,ringSize:.94,ringTilt:.28}},prisma:{palette:"magenta",traits:{body:3,crown:0,eye:3,shape:1,pattern:1,pitch:.09,wide:1,tall:1,flare:1,gap:.21,eyeSize:1.05,rings:2,ringSize:1.02,ringTilt:.3}},faro:{palette:"arcade",traits:{body:0,crown:3,eye:0,shape:1,pattern:3,pitch:.1,wide:.95,tall:.94,flare:1.12,gap:.19,eyeSize:1.15,rings:1,ringSize:1.04,ringTilt:-.28}}},params:{ry:0,waist:1,rr:.94,rx:0,rk:.26,roll:0,ra:0,hug:0,ring:1,rings:0,even:0,rot:0,drift:1,scan:0,sweep:0,sweepAt:0,full:0,off:0,glitch:0,shuf:0,eq:0,wave:0,cur:0,curOn:0,curY:1,call:0,alarm:0,perk:1},angles:["ra","rot"],transition:{seconds:.45,ease:u},poster:{thinking:2.95,working:.9,waiting:1.2,done:3.4,failed:3,speaking:.75,listening:1.3},activities:{idle:(e,{time:r,energy:i,traits:p})=>({y:Z(r,i),roll:p.ringTilt+z(r*.6)*.04,ra:r*.7,shuf:K(0,K(0,z(r*.41))**24-.3)*.7}),listening:(e,{time:r,energy:i})=>({y:Z(r,i),tilt:.12,nod:.12,wide:.4,ry:.2,rk:.5+.03*w(r,.5),rr:.98,roll:.3,ra:-r*.9,eq:1,drift:.3,lookX:.12}),thinking:(e,{time:r,traits:i})=>{let p=pe(i)+.14,t=fe(i)-.12,d=.5+.5*z(e*1.35-.6);return{y:Z(r,.6),waist:0,ry:p+(t-p)*d,hug:1,rk:.2,ra:r*1.6,scan:1,drift:0,even:.7,lookX:.45,lookY:.95,nod:-.16,tilt:.05,open:.86}},speaking:(e,{time:r,voice:i,energy:p,traits:t})=>({mouth:i,wave:i*.9,y:Z(r,p)+i*.025,drift:.5,glow:i*.3,roll:t.ringTilt+.1*w(r,.9),rk:.26+i*.08,ra:r*1.5,tilt:.04*w(r,1.3)}),working:(e,{time:r})=>({rings:1,roll:0,rk:.3,rr:1,ry:.2,ra:e*7.5,shuf:1,rot:e*1.1,open:.42,lookX:.45*w(r,.55),lookY:-.5,nod:.14,drift:.7,y:.012*w(r,.275),glow:.2}),waiting:(e,{time:r,traits:i})=>{let p=e*1.25%1<.6?1:0,t=u(e*1.25%1/.25)*(1-M((e*1.25%1-.6)/.15));return{y:i.crown?-.24:-.17,cur:1,curOn:p,curY:oe(fe(i)+(i.crown?.5:.36),i.crown?1.24:1.17)+t*.035,call:1,rr:.88,rk:.27,roll:0,ra:r*.8,even:.6,wide:.75,lookY:.04,drift:.4,perk:i.crown===3?.25:1,tilt:.045*w(e,1.6),full:p*.3}},done:(e,{time:r,traits:i})=>{let p=M((e-.1)/.6),t=u((e-.5)/.35),d=M((e-1.2)/1.4),B=oe(1.08,fe(i)+[.15,.27,.36,.2][i.crown??0]),l=pe(i);return{waist:0,ry:l+(B-l)*u(p),rr:.94-.5*t,rk:.27,roll:.1*t,ra:r*.5,even:1,sweep:1.1*(1-M((e-.7)/.3)),sweepAt:p*1.1,full:t*(1-.22*d),drift:.35*d,joy:1,glow:.85*t*(1-d*.62),y:(i.crown?-.12:-.06)+.12*t*(1-u((e-.95)/.3))+Z(r,1),squash:-.35*t*(1-u((e-.95)/.3))}},failed:(e,{traits:r})=>({y:-.05,waist:0,ry:pe(r)+.01,rr:.86,rk:.21,roll:.09,ra:.4,ring:.75,glitch:u(e/.3),off:1,drift:0,dim:.6,alarm:.8,worry:1,open:.62,lookY:-.55,nod:.12,tilt:-.05,perk:0})},feelings:{happy:(e,{time:r})=>({joy:1,glow:.35,full:.3,y:.03+.03*w(r,.4),tilt:.05*w(r,.8),roll:.12*w(r,.8)}),curious:(e,{time:r})=>({tilt:.2,wide:.6,roll:.22,ry:.12,lookX:.35+.15*w(r,1.4),lookY:.25}),worried:(e,{time:r})=>({worry:1,squash:.35,x:.01*w(r,.09),ry:-.12,rr:-.12,nod:.12,lookX:.35*w(r,.9),lookY:-.25,dim:.25,shuf:.25,perk:-.7,drift:-.7}),surprised:e=>({wide:1.25,mouth:.75,squash:-.6-.4*(1-u(e/.4)),y:.05,rr:.1,rk:.12,full:.5*(1-u(e/.8))+.2,eq:.5*(1-u(e/.8))}),sleepy:(e,{time:r})=>({rest:1,squash:.3+.12*z(r*1.1),tilt:.08,nod:.16,ry:-.16,rk:-.05,dim:.3,drift:-.55,perk:-.45,off:.25})},gestures:{nod:{seconds:.9,pose:e=>{let r=(D(e*4)%2?0:1)*u(e*4%1/.4)*(e<.99?1:0)+(D(e*4)%2?1-u(e*4%1/.4):0);return{nod:r*.45,y:-r*.05,lookY:-r*.35}}},wave:{seconds:1.8,pose:e=>{let r=u(e/.15)*(1-u((e-.82)/.18));return{rr:-.67*r,rx:.93*r,ry:.78*r,rk:.26*r,roll:r*(.1+.5*w(e*1.8,.24)),tilt:-r*.06,joy:r,glow:r*.25}}},celebrate:{seconds:1.9,pose:e=>{let r=u(e/.12)*(1-u((e-.8)/.2)),i=ee(z(e*we*3))*r;return{y:r*.05+i*.08,squash:-i*.2,rings:r,ra:e*14,sweep:r,sweepAt:e*3%1.2,glow:r*.7,full:r*.5,joy:r}}}},still({colors:{a:e,b:r,c:i,ink:p},traits:t,activity:d,feeling:B,tiny:l,uid:G}){let S=o=>d===o,y=S("failed"),R=S("done"),L=S("waiting"),J=S("working"),H=S("thinking"),O=S("listening"),j=C[t.body]??C[0],a=o=>+o.toFixed(1),te=o=>y?Q(o,"#8a8f98",.72):o,I=te(e),ye=te(r),X=te(i),ae=y?"#b9bdc6":p,v=Q("#070a0c",r,.13),ke=L?t.crown?11:8:R?t.crown?7:3:0,f=o=>a(50+o*48),c=o=>a(50-o*48+ke),Y=j.lo*t.tall,b=j.hi*t.tall,A=o=>Y+(b-Y)*o,ie=l?.03:.05,P=o=>y?[0,.12,0,-.14,.05,0,.16,-.05][o%8]:J?[.05,-.05,0,.06,-.03][o%5]:0,T=l?6:13,he=o=>S("speaking")?1+.14*z(o*1.9):O?1+.12*ee(z(o*2.3)):1,de=[],me=[];for(let o=0;o<T;o++)for(let s=0,n=o===T-1?6:2;s<=(l?3:n);s++){let h=s/(l?3:n),q=(o+(o===T-1?1-(1-h)**2:h))/T,x=M((q-.9)/.1),k=re(j,t,q)*he(o)+ie*(1-x*x),$=c(A(q)+ie*x);me.push(`${f(P(o)+k)} ${$}`),de.push(`${f(P(o)-k)} ${$}`)}let le=re(j,t,0)+ie,$e=`Q${f(P(0))} ${a(c(Y)+le*20)} ${f(P(0)+le)} ${c(Y)}`,E=`M${f(P(0)-le)} ${c(Y)}${$e}L${me.join("L")}L${de.reverse().join("L")}Z`,_e=b,F=R?_e+[.13,.25,.35,.2][t.crown]:y?Y+.02:H?A(.42):A(j.ring)+(O?.12:J?.2:0),U=(R?.44:H?re(j,t,.42)+.14:y?.88:.95)*48,qe=U*(O?.42:.25),ne=a((R||y?.08:H||L?0:O?.3:t.ringTilt)*-180/we),V=(o,s,n=1,h=1)=>{let q=l?7.5:4.6,x=`M${a(50-U*n)} ${c(F)}A${a(U*n)} ${a(qe*n)} 0 0 ${o?0:1} ${a(50+U*n)} ${c(F)}`;return`<g fill="none" stroke-linecap="round" transform="rotate(${s} 50 ${c(F)})" opacity="${h}"><path d="${x}" stroke="${v}" stroke-width="${q}"/><path d="${x}" stroke="${X}" stroke-width="${l?4.4:2.7}"${l?"":' stroke-dasharray="0 4.4"'}${o?"":' opacity=".75"'}/></g>`},ue=J?[0,41,-41]:t.rings===2&&!l&&!R&&!H&&!y&&!L?[ne,-ne*1.2]:[ne],g=`<defs><clipPath id="${G}c"><path d="${E}"/></clipPath><linearGradient id="${G}g" gradientUnits="userSpaceOnUse" x1="0" y1="${c(A(.72))}" x2="0" y2="${c(A(.1))}"><stop offset="0" stop-color="${I}"/><stop offset="1" stop-color="${ye}"/></linearGradient></defs>`;R&&!l&&(g+=`<path d="${E}" fill="none" stroke="${I}" stroke-width="12" stroke-linejoin="round" opacity=".22"/>`);for(let o of ue)g+=V(!1,o);L&&!l&&(g+=V(!1,0,1.16,.45)),t.crown===3&&(g+=`<path d="M${f(-.13)} ${c(b-.03)}L50 ${c(b+(L||y?.2:.33))}L${f(.13)} ${c(b-.03)}Z" fill="${v}" stroke="${v}" stroke-width="3" stroke-linejoin="round"/><path d="M50 ${c(b+.04)}V${c(b+(L||y?.14:.27))}" stroke="${X}" stroke-width="4" stroke-linecap="round"${l?"":' stroke-dasharray="0 5"'}/>`);for(let o of t.crown===1||t.crown===2?[-1,1]:[]){let s=y?.16:0;if(t.crown===1){let n=f(o*(.3+s)),h=c(b+.2-s);g+=`<path d="M${f(o*.12)} ${c(b-.06)}Q${f(o*.16)} ${c(b+.12-s)} ${n} ${h}" fill="none" stroke="${v}" stroke-width="4"/><path d="M${f(o*.12)} ${c(b-.06)}Q${f(o*.16)} ${c(b+.12-s)} ${n} ${h}" fill="none" stroke="${I}" stroke-width="2"/><circle cx="${n}" cy="${h}" r="${l?5.5:4.3}" fill="${X}" stroke="${v}" stroke-width="1.6"/>`}else{let n=j.ear*t.wide,h=j.earY*t.tall;g+=`<path d="M${f(o*(n-.2))} ${c(h-.02)}L${f(o*(n+.12+s))} ${c(h+.34-s)}L${f(o*(n+.2))} ${c(h-.12)}Z" fill="${l?I:v}" stroke="${Q(v,I,l?1:.3)}" stroke-width="2.4" stroke-linejoin="round"/>${l?"":`<path d="M${f(o*(n-.07))} ${c(h+.05)}L${f(o*(n+.09+s*.8))} ${c(h+.24-s)}L${f(o*(n+.13))} ${c(h)}" fill="none" stroke="${X}" stroke-width="3" stroke-dasharray="0 4" stroke-linecap="round"/>`}`}}l&&(g+=`<path d="${E}" fill="none" stroke="${v}" stroke-width="13" stroke-linejoin="round"/><path d="${E}" fill="none" stroke="url(#${G}g)" stroke-width="8" stroke-linejoin="round"/>`),g+=`<path d="${E}" fill="${v}" stroke="${l?"none":Q(v,I,.4)}" stroke-width="1.2" stroke-linejoin="round"/>`;let N=(b-Y)*48/T,Be=j.eye,ve=A(Be)+(H?.09:J?-.05:0),ge="";for(let o=0;o<T;o++){let s=(o+.5)/T,n=re(j,t,s)*he(o);if(l&&ee(A(s)-ve)<.16||n<.03)continue;let q=y?[.25,.9,.2,.3,.15,.6,.2][o%7]:R?1:H?ee(A(s)-F)<.2?1:.5:.62+.38*z(o*.9)**2,x=f(P(o)-n+.03),k=f(P(o)+n-.03),$=c(A(s)),se=a(n*48*.2);ge+=`<path d="M${x} ${$}Q${f(P(o))} ${a($+se*(l?.8:1.9))} ${k} ${$}" opacity="${a(q)}"/>`}g+=`<g clip-path="url(#${G}c)" fill="none" stroke="url(#${G}g)" stroke-linecap="${l?"butt":"round"}" stroke-width="${a(N*(l?.62:.66))}"${l?"":` stroke-dasharray="${t.shape===2?`${a(N*.7)} ${a(N*1.15)}`:`0 ${a(N*.98)}`}"`}>${ge}</g>`;let je=R||B==="happy",Ae=B==="sleepy",ce=y||B==="worried",ze=L||O||B==="surprised"||B==="curious",m=t.eyeSize*(l?1.5:1.05)*(ze?1.2:1),_=c(ve-.06),Se=K(t.gap,l?.22:0)*48+(l?1:0),Re=H?4:0,xe=o=>[-1,1].map(s=>{let n=a(50+s*Se+Re),h=o?5:0,q=(se,Le)=>`<path d="${se}" fill="none" stroke="${o?v:ae}" stroke-width="${a(Le+h)}" stroke-linejoin="round" stroke-linecap="round"/>`;if(je)return q(`M${a(n-4*m)} ${a(_+2*m)}L${n} ${a(_-2.2*m)}L${a(n+4*m)} ${a(_+2*m)}`,2.9*m);if(Ae)return q(`M${a(n-3.8*m)} ${a(_+2.5)}H${a(n+3.8*m)}`,2.1*m);if(t.eye===3&&!ce&&!J)return q(`M${a(n-s*2*m)} ${a(_-4.2*m)}L${a(n+s*2.4*m)} ${_}L${a(n-s*2*m)} ${a(_+4.2*m)}`,3.1*m);let x=(t.eye===1?5.4:t.eye===2?4.2:3.4)*m,k=(t.eye===1?2.5:t.eye===2?4.2:5.4)*m*(J?.45:ce&&t.eye===1?1.6:1),$=h/2;return`<rect x="${a(n-x-$)}" y="${a(_-k-$)}" width="${a(2*(x+$))}" height="${a(2*(k+$))}" rx="${t.eye===2?a(oe(x,k)+$):.7}" fill="${o?v:ae}"/>${ce&&!o?`<path d="M${a(n-x-1)} ${a(_-k-2)}h${a(2*x+2)}v${a(k*(s>0?1.2:.2)+1.6)}L${a(n-x-1)} ${a(_-k+k*(s>0?.2:1.2))}Z" fill="${v}"/>`:""}`}).join("");g+=xe(!0)+xe(!1),(S("speaking")||B==="surprised")&&!l&&(g+=`<rect x="46" y="${a(_+9)}" width="8" height="5" rx=".7" fill="${ae}" stroke="${v}" stroke-width="2" paint-order="stroke"/>`);for(let o of ue)g+=V(!0,o);if(L){l||(g+=V(!0,0,1.16,.45));let o=K(1,c(b+(t.crown?.52:.36)));g+=`<rect x="${l?41:42}" y="${a(o-10)}" width="${l?18:16}" height="20" rx="2" fill="${v}"/><rect x="${l?43.5:44.2}" y="${a(o-7.8)}" width="${l?13:11.6}" height="15.6" rx=".7" fill="${X}"/>`}return g}}),Je=Me;export{Me as chispa,Je as default};
