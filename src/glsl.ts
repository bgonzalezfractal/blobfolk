/** The stage is this much bigger than the box, so movement can leave the box without being cut. */
export const BLEED = 1.3;

/** Helpers every character shader can use. */
export const LIB = `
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
`;

const RESERVED = ['uRect', 'uPx', 'uTime', 'uSeed', 'uGaze', 'uTex', 'cA', 'cB', 'cC', 'cInk'];

export const VERTEX = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export function fragment(shader: string, params: readonly string[], traits: readonly string[]): string {
  const floats = [...params.map((p) => `p_${p}`), ...traits.map((t) => `t_${t}`)];
  return `#version 300 es
precision highp float;precision highp int;
uniform vec4 uRect;uniform float uPx,uTime,uSeed;uniform vec2 uGaze;uniform vec3 cA,cB,cC,cInk;uniform sampler2D uTex;
uniform float ${floats.join(',')};
out vec4 bfOut;
${LIB}
${shader}
void main(){vec2 uv=(gl_FragCoord.xy-uRect.xy-.5*uRect.zw)/uRect.w*${(2 * BLEED).toFixed(3)};bfOut=clamp(character(uv),0.,1.);}`;
}
export { RESERVED };
