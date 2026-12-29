import{a as c,b as f,c as p,d as l}from"./PJ5KQHDG.js";var E=1.3,d=`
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
`,b=["uRect","uPx","uTime","uSeed","uGaze","uTex","cA","cB","cC","cInk"],k=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;function C(t,r,n){return`#version 300 es
precision highp float;precision highp int;
uniform vec4 uRect;uniform float uPx,uTime,uSeed;uniform vec2 uGaze;uniform vec3 cA,cB,cC,cInk;uniform sampler2D uTex;
uniform float ${[...r.map(i=>`p_${i}`),...n.map(i=>`t_${i}`)].join(",")};
out vec4 bfOut;
${d}
${t}
void main(){vec2 uv=(gl_FragCoord.xy-uRect.xy-.5*uRect.zw)/uRect.w*${(2*1.3).toFixed(3)};bfOut=clamp(character(uv),0.,1.);}`}var u=new Map,m=new Map;function S(t){let r=e=>{throw new Error(`blobfolk: character "${t.id}": ${e}`)};/^[a-z][a-z0-9-]*$/.test(t.id)||r("the id must be lowercase letters, digits and dashes"),/vec4\s+character\s*\(\s*vec2/.test(t.shader)||r("the shader must define `vec4 character(vec2 uv)`"),t.palettes.length||r("needs at least one palette");for(let e of t.palettes)for(let a of["a","b","c","accent","glow"])/^#[0-9a-f]{6}$/i.test(e[a])||r(`palette "${e.name}": ${a} must be #rrggbb`);for(let e of c)t.activities[e]||r(`missing activity "${e}"`);for(let e of f)e!=="neutral"&&!t.feelings[e]&&r(`missing feeling "${e}"`);for(let e of p)t.gestures[e]||r(`missing gesture "${e}"`);for(let e of[...Object.keys(t.params),...Object.keys(t.traits)])(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(e)||b.includes(e))&&r(`"${e}" is not a usable parameter name`);for(let e of Object.keys(t.params))e in l&&r(`"${e}" is already a shared channel; use it without declaring it`);let n=Object.fromEntries(Object.entries(t.traits).map(([e,a])=>[e,"range"in a?(a.range[0]+a.range[1])/2:a.choices[0]])),s={time:0,look:{character:t.id,seed:"",palette:t.palettes[0],traits:n,tempo:1,energy:1,phase:0},traits:n,energy:1,voice:0},i=(e,a)=>{for(let[o,v]of Object.entries(a))!(o in l)&&!(o in t.params)&&r(`${e} sets "${o}", which is not in params`),Number.isFinite(v)||r(`${e} gives "${o}" a value that is not a number`)};for(let e of c)i(e,t.activities[e](1,s));for(let e of f)e!=="neutral"&&i(e,t.feelings[e](1,s));for(let e of p)i(e,t.gestures[e].pose(.5,s));return u.set(t.id,t),t}function I(t,r){m.set(t,r)}function h(t){return typeof t=="string"?u.get(t):t}async function j(t){let r=h(t);if(r)return r;await m.get(t)?.();let n=h(t);if(!n)throw new Error(`blobfolk: unknown character "${t}". Import its file, or use one of: ${y().join(", ")}`);return n}var y=()=>[...new Set([...m.keys(),...u.keys()])];var $=t=>Math.min(1,Math.max(0,t));function g(t){let r=t.replace("#","");return r.length===3&&(r=[...r].map(n=>n+n).join("")),[0,2,4].map(n=>parseInt(r.slice(n,n+2),16)/255||0)}function x(t){return`#${t.slice(0,3).map(r=>Math.round($(r)*255).toString(16).padStart(2,"0")).join("")}`}function q(t,r,n){let s=g(t),i=g(r);return x(s.map((e,a)=>e+(i[a]-e)*n))}function z(t,r){let[n,s,i]=g(t),e=r*Math.PI/180,a=Math.cos(e),o=Math.sin(e);return x([n*(.213+a*.787-o*.213)+s*(.715-a*.715-o*.715)+i*(.072-a*.072+o*.928),n*(.213-a*.213+o*.143)+s*(.715+a*.285+o*.14)+i*(.072-a*.072-o*.283),n*(.213-a*.213-o*.787)+s*(.715-a*.715+o*.715)+i*(.072+a*.928+o*.072)])}export{E as a,k as b,C as c,S as d,I as e,h as f,j as g,y as h,g as i,x as j,q as k,z as l};
