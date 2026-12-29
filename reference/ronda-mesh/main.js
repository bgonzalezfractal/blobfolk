import * as THREE from 'three';
const q=new URLSearchParams(location.search),g=(k,d)=>q.get(k)??d;const W=innerWidth,Hh=innerHeight;
const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});R.setSize(W,Hh);R.setPixelRatio(+g('dpr',2));R.outputColorSpace=THREE.SRGBColorSpace;document.body.append(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,W/Hh,.1,50);cam.position.set(0,+g('cy',.35),+g('cz',7.6));cam.lookAt(0,+g('ly',0),0);
const DN=+g('dens',64),LK=+g('largo',.62);const N=44,vs=`uniform float h;uniform float len;varying vec3 vN,vP,vW;varying float vH;
void main(){vP=position*SCALE;vH=h;vec3 n=normalize(normalMatrix*normal);vN=n;vec4 mv=modelViewMatrix*vec4(position,1.);
vec3 sway=vec3(sin(position.y*5.+position.x*3.)*.25,-.55,cos(position.x*6.)*.2);mv.xyz+=normalize(n+sway*h*h*.42)*len*h;vW=mv.xyz;gl_Position=projectionMatrix*mv;}`;
const fs=`uniform vec3 c1,c2;uniform float dens;varying vec3 vN,vP,vW;varying float vH;
vec3 hs(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return fract(sin(p)*43758.5453);}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=0.;for(int x=0;x<2;x++)for(int y=0;y<2;y++)for(int z=0;z<2;z++){vec3 o=vec3(x,y,z);vec3 w=mix(1.-f,f,o);a+=w.x*w.y*w.z*hs(i+o).x;}return a;}
void main(){vec3 p=vP*dens;p+=(ns(vP*5.)-.5)*1.4;vec3 i=floor(p),f=fract(p);float d=9.;float id=0.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 o=vec3(x,y,z),r=hs(i+o);float e=length(o+r-f);if(e<d){d=e;id=r.y;}}
float L=.55+.45*id;if(vH>.02&&(vH>L||d>.62*(1.-vH/L*.82)))discard;
vec3 n=normalize(vN),v=normalize(-vW);vec3 l1=normalize(vec3(-.45,.85,.6)),l2=normalize(vec3(.9,.1,.35));
float w=max(0.,(dot(n,l1)+.45)/1.45),b=max(0.,dot(n,l2));float ao=mix(.66,1.04,pow(vH,.7));
vec3 c=mix(c2,c1,clamp(w*1.15,0.,1.));c*=ao*(.72+.42*w)+.05;c+=c1*b*.16;float rim=pow(1.-max(0.,dot(n,v)),2.6);c+=mix(c1,vec3(1.),.45)*rim*.38*(.4+vH);c*=.96+.08*id;
gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./1.0)),1.);}`;
const hex=s=>{const c=new THREE.Color();c.setStyle('#'+s,THREE.LinearSRGBColorSpace);return new THREE.Vector3(c.r,c.g,c.b)};
const fur=(geo,c1,c2,o={})=>{const G=new THREE.Group();const s=o.scale??1;for(let i=0;i<N;i++){const m=new THREE.ShaderMaterial({vertexShader:vs.replace('SCALE',(o.ds??1).toFixed(3)),fragmentShader:fs,uniforms:{h:{value:i/(N-1)},len:{value:(o.len??.13)*LK},c1:{value:hex(c1)},c2:{value:hex(c2)},dens:{value:o.dens??DN}}});G.add(new THREE.Mesh(geo,m))}return G};
const root=new THREE.Group();S.add(root);S.add(new THREE.HemisphereLight(0xffffff,0x8888aa,1.6));const D=new THREE.DirectionalLight(0xffffff,3);D.position.set(-3,6,6);S.add(D);
const phys=(c,r=.25,x={})=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,clearcoat:.8,clearcoatRoughness:.15,...x});
const eye=(x,y,z,s=.115,o={})=>{const G=new THREE.Group(),m=g('cara','feliz');G.position.set(x,y,z);G.rotation.y=o.ry??x*.45;G.rotation.x=o.rx??0;
 if(m==='duerme'||(m==='guino'&&x>0)||m==='rie'){const up=m!=='duerme';const cu=new THREE.EllipseCurve(0,0,s*1.05,s*.7,up?.15:Math.PI+.15,up?Math.PI-.15:2*Math.PI-.15);const pts=cu.getPoints(24).map(p=>new THREE.Vector3(p.x,p.y,0));G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,s*.2,10),phys(0x17161c)))}
 else{const e=new THREE.Mesh(new THREE.SphereGeometry(s,40,30),phys(0x121117,.12));e.scale.set(.86,1.16,.5);G.add(e);const l=(a,b,r)=>{const k=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),new THREE.MeshBasicMaterial({color:0xffffff}));k.position.set(a,b,s*.5);k.scale.z=.35;G.add(k)};const dx=m==='piensa'?.03:0,dy=m==='piensa'?.045:0;l(-s*.2+dx,s*.42+dy*.4,s*.24)}
 root.add(G)};
const mouth=(x,y,z,w=.09,ry=0)=>{const m=g('cara','feliz');if(m!=='rie'&&m!=='piensa'&&g('boca','0')!=='1')return;if(m==='piensa'){const o=new THREE.Mesh(new THREE.SphereGeometry(.032,16,12),phys(0x17161c));o.position.set(x+.03,y,z);o.scale.z=.5;root.add(o);return}const p=[...Array(17)].map((_,i)=>{const t=i/16*2-1;return new THREE.Vector3(x+t*w,y-(1-t*t)*w*.55,z-Math.abs(t)*.012)});root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),30,.017,8),phys(0x17161c)))};
const cheek=(x,y,z,c)=>{if(g('mejillas','0')!=='1')return;const t=document.createElement('canvas');t.width=t.height=64;const k=t.getContext('2d'),gr=k.createRadialGradient(32,32,2,32,32,31);gr.addColorStop(0,c);gr.addColorStop(1,c.slice(0,7)+'00');k.fillStyle=gr;k.fillRect(0,0,64,64);const s=new THREE.Mesh(new THREE.PlaneGeometry(.34,.24),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(t),transparent:true,depthWrite:false}));s.position.set(x,y,z);s.rotation.y=x*.5;s.renderOrder=5;root.add(s)};
const ell=(x,y,z,a,b,c,rz=0,rx=0,ry=0)=>{const e=new THREE.SphereGeometry(1,72,54);e.scale(a,b,c);e.rotateX(rx);e.rotateY(ry);e.rotateZ(rz);e.translate(x,y,z);return e};
const lathe=pts=>{const c=new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p)));const L=new THREE.LatheGeometry(c.getPoints(120),140);L.computeVertexNormals();return L};
const A=g('c1','8f7bf0'),B=g('c2','4a35b0'),who=g('m','ronda'),wave=g('mano','')==='1';
if(who==='ronda'){ // anillo abierto: la C de comunidad, un lugar libre arriba a la derecha
 const RR=0;const a0=THREE.MathUtils.degToRad(+g('ini',85)),a1=a0+THREE.MathUtils.degToRad(+g('arco',290)),r=.86,tb=.42;const pt=t=>new THREE.Vector3(Math.cos(t)*r,Math.sin(t)*r,0);
 class C extends THREE.Curve{getPoint(t){return pt(a0+(a1-a0)*t)}}
 const T=new THREE.TubeGeometry(new C(),220,tb,60,false);const o={len:.12,dens:DN};root.add(fur(T,A,B,o));for(const t of [a0,a1]){const p=pt(t);root.add(fur(ell(p.x,p.y,0,tb,tb,tb),A,B,o))}
 for(const s of [-1,1]){root.add(fur(ell(s*.36,-1.27,.12,.2,.13,.24),A,B,{len:.08,dens:DN*1.05}));}
 root.add(fur(ell(-1.27,wave?.16:-.22,.12,.13,.27,.14,wave?.75:-.5),A,B,{len:.08,dens:DN*1.05}));root.add(fur(ell(1.27,-.22,.12,.13,.27,.14,.5),A,B,{len:.08,dens:DN*1.05}));
 eye(-.2,-.76,.485,.078);eye(.2,-.76,.485,.078);mouth(0,-.87,.49,.055);cheek(-.46,-.79,.6,'#ff9ec0aa');cheek(.46,-.79,.6,'#ff9ec0aa');}
if(who==='brote'){ // semilla con dos hojas
 const L=lathe([[0.001,-1.12],[.5,-1.08],[.86,-.8],[.95,-.35],[.8,.2],[.52,.62],[.24,.82],[0.001,.88]]);root.add(fur(L,A,B,{len:.13,dens:DN}));
 const v=g('h1','3fae6a'),w=g('h2','1d6a3f');root.add(fur(ell(-.33,1.16,0,.4,.17,.13,-.62),v,w,{len:.06,dens:DN*1.05}));root.add(fur(ell(.36,1.2,0,.44,.19,.13,.6),v,w,{len:.06,dens:DN*1.05}));root.add(fur(ell(0,.92,0,.07,.16,.07),v,w,{len:.04,dens:DN*1.05}));
 for(const s of [-1,1])root.add(fur(ell(s*.36,-1.15,.22,.23,.14,.28),A,B,{len:.08,dens:DN*1.05}));
 root.add(fur(ell(-.98,wave?.12:-.38,.2,.14,.3,.15,wave?.8:-.4),A,B,{len:.08,dens:DN*1.05}));root.add(fur(ell(.98,-.38,.2,.14,.3,.15,.4),A,B,{len:.08,dens:DN*1.05}));
 eye(-.25,-.02,.93,.08);eye(.25,-.02,.93,.08);mouth(0,-.15,1.0,.06);cheek(-.54,-.27,.94,'#ff8f8f99');cheek(.54,-.27,.94,'#ff8f8f99');}
if(who==='toldo'){ // sombrero ancho: un techo para todos
 const body=lathe([[0.001,-1.15],[.42,-1.12],[.68,-.9],[.7,-.5],[.6,-.05],[.5,.2],[0.001,.25]]);const cb=g('b1','fff1dc'),cc=g('b2','c79a6c');root.add(fur(body,cb,cc,{len:.09,dens:DN*1.05}));
 const cap=lathe([[0.001,.02],[.7,.03],[1.2,.08],[1.36,.24],[1.25,.56],[.9,.88],[.45,1.06],[0.001,1.12]]);root.add(fur(cap,A,B,{len:.13,dens:DN}));
 for(const s of [-1,1])root.add(fur(ell(s*.3,-1.17,.2,.2,.13,.25),cb,cc,{len:.07,dens:DN*1.05}));
 root.add(fur(ell(-.74,wave?-.2:-.55,.2,.12,.25,.13,wave?.9:-.35),cb,cc,{len:.07,dens:DN*1.05}));root.add(fur(ell(.74,-.55,.2,.12,.25,.13,.35),cb,cc,{len:.07,dens:DN*1.05}));
 eye(-.19,-.36,.715,.072);eye(.19,-.36,.715,.072);mouth(0,-.48,.76,.05);cheek(-.42,-.55,.7,'#ff8f8f99');cheek(.42,-.55,.7,'#ff8f8f99');}
const ac=g('acc','');const top={ronda:[-.5,1.12,.1],brote:[0,.86,0],toldo:[0,1.16,0]}[who];
if(ac==='lentes'){const Y={ronda:[-.76,.58,.2],brote:[-.02,1.02,.25],toldo:[-.36,.81,.19]}[who];for(const s of[-1,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(.155,.02,14,50),phys(0x1a1a1f,.3));t.position.set(s*Y[2],Y[0],Y[1]);t.rotation.y=s*.12;root.add(t)}const br=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,Math.max(.05,Y[2]*2-.31),10),phys(0x1a1a1f));br.rotation.z=Math.PI/2;br.position.set(0,Y[0],Y[1]+.02);root.add(br)}
if(ac==='gorro'){const k=new THREE.Group();k.add(fur(ell(0,0,0,.42,.2,.42),'f2b63c','a86a10',{len:.05,dens:DN*1.1}));k.add(fur(ell(0,.24,0,.11,.11,.11),'fff3da','d8b98a',{len:.07,dens:DN*1.1}));k.position.set(...top);k.rotation.z=who==='ronda'?.42:.12;root.add(k)}
root.rotation.y=THREE.MathUtils.degToRad(+g('ry',0));root.rotation.z=THREE.MathUtils.degToRad(+g('rz',0));root.position.set(+g('x',0),+g('y',0),0);R.render(S,cam);document.title='listo';
