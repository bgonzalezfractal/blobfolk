import{a as f,b as p,c as l,d as u}from"./PJ5KQHDG.js";var S=1.3,E=`
const float PI=3.14159265;
mat2 bfRot(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
float bfHash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float bfNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bfHash(i),bfHash(i+vec2(1,0)),f.x),mix(bfHash(i+vec2(0,1)),bfHash(i+vec2(1,1)),f.x),f.y);}
// smooth union and smooth subtraction-friendly min
float bfMin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float bfEllipsoid(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float bfEllipse(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float bfBox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float bfBox2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float bfSegment(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;return length(pa-ba*clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.));}
// distance to an arc of radius r. up=1. like a hill, up=-1. like a cup
float bfArc(vec2 p,float r,float up){p.y*=up;float a=clamp(atan(p.x,p.y),-1.05,1.05);return length(p-r*vec2(sin(a),cos(a)));}
float bfAA(float d){return 1.-smoothstep(-uPx,uPx,d);}
`,b=["uRect","uPx","uTime","uSeed","uGaze","uTex","cA","cB","cC","cInk"],D=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;function R(t,r,a){return`#version 300 es
precision highp float;precision highp int;
uniform vec4 uRect;uniform float uPx,uTime,uSeed;uniform vec2 uGaze;uniform vec3 cA,cB,cC,cInk;uniform sampler2D uTex;
uniform float ${[...r.map(i=>`p_${i}`),...a.map(i=>`t_${i}`)].join(",")};
out vec4 bfOut;
${E}
${t}
void main(){vec2 uv=(gl_FragCoord.xy-uRect.xy-.5*uRect.zw)/uRect.w*${(2*1.3).toFixed(3)};bfOut=clamp(character(uv),0.,1.);}`}var c=new Map,m=new Map,x=new Set;function z(t){let r=e=>{throw new Error(`blobfolk: character "${t.id}": ${e}`)};/^[a-z][a-z0-9-]*$/.test(t.id)||r("the id must be lowercase letters, digits and dashes"),/vec4\s+character\s*\(\s*vec2/.test(t.shader)||r("the shader must define `vec4 character(vec2 uv)`"),t.palettes.length||r("needs at least one palette");for(let e of t.palettes)for(let n of["a","b","c","accent","glow"])/^#[0-9a-f]{6}$/i.test(e[n])||r(`palette "${e.name}": ${n} must be #rrggbb`);for(let e of f)t.activities[e]||r(`missing activity "${e}"`);for(let e of p)e!=="neutral"&&!t.feelings[e]&&r(`missing feeling "${e}"`);for(let e of l)t.gestures[e]||r(`missing gesture "${e}"`);for(let e of[...Object.keys(t.params),...Object.keys(t.traits)])(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(e)||b.includes(e))&&r(`"${e}" is not a usable parameter name`);for(let e of Object.keys(t.params))e in u&&r(`"${e}" is already a shared channel; use it without declaring it`);let a=Object.fromEntries(Object.entries(t.traits).map(([e,n])=>[e,"range"in n?(n.range[0]+n.range[1])/2:n.choices[0]])),s={time:0,look:{character:t.id,seed:"",palette:t.palettes[0],traits:a,tempo:1,energy:1,phase:0},traits:a,energy:1,voice:0},i=(e,n)=>{for(let[o,$]of Object.entries(n))!(o in u)&&!(o in t.params)&&r(`${e} sets "${o}", which is not in params`),Number.isFinite($)||r(`${e} gives "${o}" a value that is not a number`)};for(let e of f)i(e,t.activities[e](1,s));for(let e of p)e!=="neutral"&&i(e,t.feelings[e](1,s));for(let e of l)i(e,t.gestures[e].pose(.5,s));return c.set(t.id,t),t}function q(t,r,a="character"){m.set(t,r),a==="border"&&x.add(t)}function h(t){return typeof t=="string"?c.get(t):t}async function A(t){let r=h(t);if(r)return r;await m.get(t)?.();let a=h(t);if(!a)throw new Error(`blobfolk: unknown character "${t}". Import its file, or use one of: ${[...k(),...w()].join(", ")}`);return a}var k=()=>v().filter(t=>!d(t)),w=()=>v().filter(d),v=()=>[...new Set([...m.keys(),...c.keys()])],d=t=>x.has(t)||c.get(t)?.kind==="border";var C=t=>Math.min(1,Math.max(0,t));function g(t){let r=t.replace("#","");return r.length===3&&(r=[...r].map(a=>a+a).join("")),[0,2,4].map(a=>parseInt(r.slice(a,a+2),16)/255||0)}function y(t){return`#${t.slice(0,3).map(r=>Math.round(C(r)*255).toString(16).padStart(2,"0")).join("")}`}function M(t,r,a){let s=g(t),i=g(r);return y(s.map((e,n)=>e+(i[n]-e)*a))}function P(t,r){let[a,s,i]=g(t),e=r*Math.PI/180,n=Math.cos(e),o=Math.sin(e);return y([a*(.213+n*.787-o*.213)+s*(.715-n*.715-o*.715)+i*(.072-n*.072+o*.928),a*(.213-n*.213+o*.143)+s*(.715+n*.285+o*.14)+i*(.072-n*.072-o*.283),a*(.213-n*.213-o*.787)+s*(.715-n*.715+o*.715)+i*(.072+n*.928+o*.072)])}export{S as a,D as b,R as c,z as d,q as e,h as f,A as g,k as h,w as i,g as j,y as k,M as l,P as m};
