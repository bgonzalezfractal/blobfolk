import{a as M,b as k}from"../chunks/6NFNJR2Q.js";import{n as m}from"../chunks/WOGVYGGP.js";import"../chunks/PJ5KQHDG.js";var a=(g,l,r,x,p,h)=>({name:g,a:l,b:r,c:x,ink:m(r,"#000000",.35),accent:r,glow:l,surface:{light:p,dark:h}}),L=M({id:"hiedra",name:"Hiedra",material:"living leaves",shader:`
float leaf(vec2 q,float l,float w){q.x-=l*.5;q.y=abs(q.y);float x=clamp(q.x/l+.5,0.,1.);float h=w*sin(PI*pow(x,.72));return max(q.y-h,abs(q.x)-l*.5)*.75;}
float stem(float x){return .04+sin(x*2.*PI*t_weave)*.03;}
vec4 border(vec2 uv){
  vec2 s=bfStrip(uv);s.x=fract(s.x+p_spin/(2.*PI)*.25);
  float len=2.*PI*1.07,grow=t_grow;
  // where it is bare, everything gets thin and ends
  float whole=step(.99,grow),gap=max(whole,smoothstep(0.,.07,abs(fract(s.x-t_start+.5)-.5)-(1.-grow)*.5));
  vec4 o=vec4(0);
  float st=bfAA(abs(s.y-stem(s.x))-.022*gap)*step(.01,gap);
  o=vec4(mix(cB,cInk,.35),1.)*st;
  float n=t_leaves;
  for(int layer=0;layer<2;layer++)for(int i=-1;i<=1;i++){
    float c=floor(s.x*n)+float(i),h=bfHash(vec2(mod(c,n),float(layer)*7.+1.)),x0=(c+.5+(h-.5)*.35)/n;
    float g=max(whole,smoothstep(0.,.09,abs(fract(x0-t_start+.5)-.5)-(1.-grow)*.5));
    if(g<.05)continue;
    vec2 q=vec2((s.x-x0)*len,s.y-stem(x0));
    float up=layer==0?1.:-1.;
    float wind=sin(uTime*2.2-x0*2.*PI*2.+h*2.)*(.2+.35*p_pulse);
    float ang=up*(layer==0?1.05:.55)+wind+(h-.5)*.5;
    q=q*bfRot(-ang);
    float l=(layer==0?.185:.165)*(.8+.35*h)*g*(1.+.04*p_pulse),d=leaf(q,l,l*t_round);
    float a=bfAA(d);
    vec3 col=mix(cB,cA,clamp(.35+q.x/l*.5+h*.35,0.,1.));
    col*=.88+.24*step(0.,q.y);
    col=mix(col,mix(cA,vec3(1),.35),(1.-smoothstep(.004,.004+uPx*1.5,abs(q.y)))*.5);
    col+=p_glow*.15;
    o=vec4(col,1.)*a+o*(1.-a);
  }
  if(t_bloom>.5){
    float m=t_bloom+2.;
    for(int i=0;i<=1;i++){
      float c=floor(s.x*m)+float(i)-.0,x0=(c+.02)/m;float g=max(whole,smoothstep(.02,.1,abs(fract(x0-t_start+.5)-.5)-(1.-grow)*.5));
      if(g<.1)continue;
      vec2 q=vec2((s.x-x0)*len,s.y-stem(x0)-.01);float an=atan(q.y,q.x)+sin(uTime*1.3+c)*.25,r=.098*g*(1.+.25*p_pulse+.2*p_joy);
      float d=length(q)-r*(.72+.28*cos(an*5.));float a=bfAA(d);
      vec3 col=mix(cC,mix(cC,cInk,.18),smoothstep(r,0.,length(q))*.6);
      col=mix(col,mix(vec3(1.,.8,.3),cC,.15),bfAA(length(q)-r*.3));
      o=vec4(col,1.)*a+o*(1.-a);
    }
  }
  return o;
}`,palettes:[a("garden","#8ed05a","#2f7d3f","#ff8fb0","#f3f9ec","#0f170d"),a("autumn","#f2a93b","#b5451f","#fff0c9","#fdf5e9","#1b0f08"),a("eucalyptus","#a9d6c3","#4a8a80","#fff6ea","#eff7f4","#0c1615"),a("sakura","#ffc2d4","#c25a83","#ffffff","#fff2f6","#1d0e15"),a("midnight","#7f8cf5","#36389c","#ffe08a","#f2f3fe","#0d0e20"),a("mint","#7fe8c0","#1f9478","#ffd9f0","#edfbf5","#0a1713"),a("wine","#d4577a","#7a1f45","#ffd9a8","#fcf0f3","#1a0a11"),a("desert","#d9c27a","#8a6f38","#ff8a5c","#faf6e9","#16120a"),a("lagoon","#5cc8e8","#1f6f9c","#fff2a8","#edf8fc","#0a151b")],traits:{leaves:{choices:[14,18,22]},round:{range:[.2,.42]},grow:{choices:[1,1,.8,.62],labels:{1:"all the way round",.8:"almost closed",.62:"half grown"}},start:{range:[0,1]},weave:{choices:[4,6,9]},bloom:{choices:[0,1,3,5],labels:{0:"only leaves",1:"a few flowers",3:"flowers",5:"in full bloom"}}},presets:{original:{palette:"garden",traits:{leaves:18,round:.3,grow:1,start:0,weave:6,bloom:3}},laurel:{palette:"desert",traits:{leaves:22,round:.22,grow:.8,start:.75,weave:4,bloom:0}},spring:{palette:"sakura",traits:{leaves:14,round:.4,grow:1,start:.2,weave:6,bloom:5}},fall:{palette:"autumn",traits:{leaves:18,round:.34,grow:.62,start:.5,weave:4,bloom:0}},night:{palette:"midnight",traits:{leaves:22,round:.28,grow:1,start:0,weave:9,bloom:1}}},still({colors:{a:g,b:l,c:r,ink:x},traits:p,activity:h,tiny:b}){let{corner:F,leaves:j,round:B,grow:f,start:y,weave:C,bloom:u}=p,q=b?11:j,s=t=>.04+Math.sin(t*2*Math.PI*C)*.03,$=t=>f>=1?1:Math.min(1,Math.max(0,(Math.abs(((t-y+.5)%1+1)%1-.5)-(1-f)*.5)/.09)),n=(t,e)=>k((t%1+1)%1,e,F),H=f>=1,w=H?1.02:f,_=y+(1-w)/2+.01,c=`<path d="M${Array.from({length:73},(t,e)=>n(_+(w-.02)*e/72,s(_+(w-.02)*e/72)).join(" ")).join("L")}" fill="none" stroke="${m(l,x,.35)}" stroke-width="2.2" stroke-linecap="round"/>`;for(let t of[1,-1])for(let e=0;e<q;e++){let o=(e+.5+((e*7+(t>0?0:3))%5/5-.4)*.35)/q,i=$(o);if(i<.1)continue;let v=(t>0?.215:.18)*(b?1.3:1)*(.8+e*3%4*.1)*i,[A,P]=n(o,s(o)),[Q,R]=n(o+.02,s(o)),T=Math.atan2(R-P,Q-A)*(180/Math.PI),d=v*50,I=d*B*1.75;c+=`<path transform="translate(${A} ${P}) rotate(${(T+(t>0?60:-32)).toFixed(0)})" d="M0 0Q${(d*.4).toFixed(1)} ${(-I).toFixed(1)} ${d.toFixed(1)} 0Q${(d*.4).toFixed(1)} ${I.toFixed(1)} 0 0" fill="${m(l,g,.45+e*5%4*.15)}"/>`}if(u)for(let t=0;t<u+2;t++){let e=(t+.02)/(u+2);if($(e)<.5)continue;let[o,i]=n(e,s(e)+.01);c+=`<g transform="translate(${o} ${i})" fill="${r}">${[0,72,144,216,288].map(v=>`<circle r="2.3" cx="2.6" transform="rotate(${v})"/>`).join("")}<circle r="1.6" fill="#ffcc4d"/></g>`}return h==="failed"?`<g opacity=".45">${c}</g>`:c}}),D=L;export{D as default,L as hiedra};
