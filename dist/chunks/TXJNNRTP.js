import{a as c,b as f,c as p,d as l}from"./PJ5KQHDG.js";var $=1.3,v=`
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
`,h=["uRect","uPx","uTime","uSeed","uGaze","uTex","cA","cB","cC","cInk"],E=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;function k(e,r,a){return`#version 300 es
precision highp float;precision highp int;
uniform vec4 uRect;uniform float uPx,uTime,uSeed;uniform vec2 uGaze;uniform vec3 cA,cB,cC,cInk;uniform sampler2D uTex;
uniform float ${[...r.map(t=>`p_${t}`),...a.map(t=>`t_${t}`)].join(",")};
out vec4 bfOut;
${v}
${e}
void main(){vec2 uv=(gl_FragCoord.xy-uRect.xy-.5*uRect.zw)/uRect.w*${(2*1.3).toFixed(3)};bfOut=clamp(character(uv),0.,1.);}`}var u=new Map,m=new Map;function R(e){let r=t=>{throw new Error(`blobfolk: character "${e.id}": ${t}`)};/^[a-z][a-z0-9-]*$/.test(e.id)||r("the id must be lowercase letters, digits and dashes"),/vec4\s+character\s*\(\s*vec2/.test(e.shader)||r("the shader must define `vec4 character(vec2 uv)`"),e.palettes.length||r("needs at least one palette");for(let t of e.palettes)for(let s of["a","b","c","accent","glow"])/^#[0-9a-f]{6}$/i.test(t[s])||r(`palette "${t.name}": ${s} must be #rrggbb`);for(let t of c)e.activities[t]||r(`missing activity "${t}"`);for(let t of f)t!=="neutral"&&!e.feelings[t]&&r(`missing feeling "${t}"`);for(let t of p)e.gestures[t]||r(`missing gesture "${t}"`);for(let t of[...Object.keys(e.params),...Object.keys(e.traits)])(!/^[a-zA-Z][a-zA-Z0-9]*$/.test(t)||h.includes(t))&&r(`"${t}" is not a usable parameter name`);for(let t of Object.keys(e.params))t in l&&r(`"${t}" is already a shared channel; use it without declaring it`);let a={time:0,look:{character:e.id,seed:"",palette:e.palettes[0],traits:{},tempo:1,energy:1,phase:0},traits:new Proxy({},{get:()=>0}),energy:1,voice:0},i=(t,s)=>{for(let[n,o]of Object.entries(s))!(n in l)&&!(n in e.params)&&r(`${t} sets "${n}", which is not in params`),Number.isFinite(o)||r(`${t} gives "${n}" a value that is not a number`)};for(let t of c)i(t,e.activities[t](1,a));for(let t of f)t!=="neutral"&&i(t,e.feelings[t](1,a));for(let t of p)i(t,e.gestures[t].pose(.5,a));return u.set(e.id,e),e}function S(e,r){m.set(e,r)}function b(e){return typeof e=="string"?u.get(e):e}async function I(e){let r=b(e);if(r)return r;await m.get(e)?.();let a=b(e);if(!a)throw new Error(`blobfolk: unknown character "${e}". Import its file, or use one of: ${d().join(", ")}`);return a}var d=()=>[...new Set([...m.keys(),...u.keys()])];var y=e=>Math.min(1,Math.max(0,e));function g(e){let r=e.replace("#","");return r.length===3&&(r=[...r].map(a=>a+a).join("")),[0,2,4].map(a=>parseInt(r.slice(a,a+2),16)/255||0)}function x(e){return`#${e.slice(0,3).map(r=>Math.round(y(r)*255).toString(16).padStart(2,"0")).join("")}`}function P(e,r,a){let i=g(e),t=g(r);return x(i.map((s,n)=>s+(t[n]-s)*a))}function j(e,r){let[a,i,t]=g(e),s=r*Math.PI/180,n=Math.cos(s),o=Math.sin(s);return x([a*(.213+n*.787-o*.213)+i*(.715-n*.715-o*.715)+t*(.072-n*.072+o*.928),a*(.213-n*.213+o*.143)+i*(.715+n*.285+o*.14)+t*(.072-n*.072-o*.283),a*(.213-n*.213-o*.787)+i*(.715-n*.715+o*.715)+t*(.072+n*.928+o*.072)])}export{$ as a,E as b,k as c,R as d,S as e,b as f,I as g,d as h,g as i,x as j,P as k,j as l};
