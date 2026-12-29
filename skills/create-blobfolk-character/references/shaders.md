# Drawing materials in one shader

Ready to use, already included: `bfRot(a)`, `bfHash(p)`, `bfNoise(p)`, `bfMin(a,b,k)` (soft union), `bfEllipsoid(p,r)`, `bfEllipse(p,r)`, `bfBox(p,b,r)`, `bfBox2(p,b,r)`, `bfSegment(p,a,b)`, `bfArc(p,r,up)`, `bfAA(d)`, `PI`.

Choose the cheapest technique that gives the material. Read the closest finished character for the details.

| You want | Technique | Read |
|---|---|---|
| Ink, paper cut-outs, stickers, drawings | 2D distance shapes, no 3D | `tilde.ts` |
| Smooth solids, glass, jelly, clay | march a distance field, one sample per pixel | `gota.ts`, `pila.ts` |
| Fur, grass, moss, wool | march to a shell, then a few steps through a height texture | `ronda.ts` |
| Clouds, smoke, foam | soft union of balls, noise at the edge, alpha from the closest approach | `nube.ts` |
| Folded paper, low poly, crystal | a short list of triangles, depth sorted | `pliego.ts` |
| Lights, dots, stitches, beads | solve the curves directly, no marching | `chispa.ts` |

## Smooth edges with one sample

Remember the closest approach of rays that miss, and fade them:

```glsl
for(int i=0;i<70;i++){ d=map(ro+rd*t); if(d<best){best=d;bt=t;} if(d<.002){hit=true;break;} t+=d*.9; if(t>10.)break; }
float px=uPx*VIEW; // size of a pixel at the character
if(!hit && best<px*1.5) colour = shade(ro+rd*bt) * (1.-smoothstep(0.,px*1.5,best));
```

## A face that stays on

Bring the hit point back to the body's own space, then draw the eyes there with 2D shapes. Drawn in screen space, they slide off when it turns.

```glsl
float eye(vec2 p,float side){                       // side is -1. or 1.
  vec2 r=vec2(.06,.09)*(1.+.35*p_wide);
  float open=bfBox2(p*bfRot(-side*p_worry*.5),vec2(r.x,max(.015,r.y*p_open)),min(r.x,max(.015,r.y*p_open)));
  open=mix(open,bfArc(p+vec2(0.,.05),.08,1.)-.02,p_joy);
  return mix(open,bfArc(p-vec2(0.,.05),.08,-1.)-.02,p_rest); }
```

## Light

One key light from the upper left, one soft light from the other side, and darkness where parts meet. White characters need tone at their edges to be seen on white; dark ones need a thin rim to be seen on black.

## Keep it fast

Aim for 5 ms or less at 480 px on a fast laptop. Test the bounds before marching. Keep `map()` small: it runs about a hundred times per pixel. Move what is the same for every pixel out of the loop. Textures beat noise inside loops.
