export declare const gota: {
    readonly id: "gota";
    readonly name: "Gota";
    readonly material: "glowing glass";
    readonly shader: "\nvec3 dropP;float gScale;\n// where the companions are: drop, second ear, three working drops\nvec3 orb(float i){float a=p_spin+i*2.0944;return vec3(cos(a)*1.32,.12+sin(a*2.+i)*.12+sin(a)*.42,sin(a)*.75+.1);}\nvec3 toBody(vec3 p){p.xy-=vec2(p_x,p_y);p.y+=1.15;p.xy*=bfRot(p_tilt);float s=p_squash*.22+p_melt*.42;p.y/=1.-s;p.xz/=1.+s*.55;p.y-=1.15;p.xz*=bfRot(p_turn);p.yz*=bfRot(-p_nod*.6);return p;}\nfloat map(vec3 q){vec3 p=toBody(q);\n float w=.012*sin(p.x*5.+uTime*2.1)*sin(p.y*4.-uTime*1.7)+p_wob*.05*sin(p.y*7.-uTime*13.)*sin(p.x*3.+1.);\n vec3 r=vec3(t_plump,.9,.84);\n float d=bfEllipsoid(p-vec3(0,-.16,0),r);\n d=bfMin(d,bfEllipsoid(p-vec3(t_lean*.2,.42*t_tall,0.),vec3(.66*t_plump,.52*t_tall,.58)),.7);\n if(t_feet>.5){float f=.3*t_plump+.06;d=bfMin(d,length(p-vec3(-f,-.98+max(0.,p_step)*.2,.12))-.2,.28);d=bfMin(d,length(p-vec3(f,-.98+max(0.,-p_step)*.2,.12))-.2,.28);}\n else d=bfMin(d,bfEllipsoid(p-vec3(0,-.98,0),vec3(.5,.14,.45)),.3);\n if(p_handL>.01){float h=p_handL;d=bfMin(d,bfEllipsoid(p-vec3(-(.78+.36*h)*t_plump,mix(-.25,.28,p_upL),.15),vec3(.24,.16,.16)*h),.34);}\n if(p_handR>.01){float h=p_handR;d=bfMin(d,bfEllipsoid(p-vec3((.78+.36*h)*t_plump,mix(-.25,.28,p_upR),.15),vec3(.24,.16,.16)*h),.34);}\n if(t_kind==1.)d=bfMin(d,length(p-vec3(-dropP.x*.92,.86,.05))-.21*t_drop,.5*(1.-p_melt));\n if(t_kind==2.)d=bfMin(d,length(p-vec3(-t_side*1.12,-.62,-.1))-.2*t_drop,.6);\n if(p_split>.01)for(int i=0;i<3;i++)d=bfMin(d,length(q-vec3(p_x,p_y,0)-orb(float(i))*mix(.4,1.,p_split))-.2*p_split,.3);\n d=bfMin(d,length(q-dropP)-p_dr*t_drop,max(.02,p_dk));return d+w;}\nvec3 nor(vec3 p){vec2 e=vec2(.0015,0);return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}\nfloat softbox(vec3 d,vec3 c,vec2 s,float bl){vec3 u=normalize(cross(vec3(0,1,0),c)),v=cross(c,u);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/z)-s;return 1.-smoothstep(0.,bl,length(max(q,0.)));}\nvec3 env(vec3 d){vec3 c=mix(vec3(.10,.12,.2),vec3(.75,.85,1.),smoothstep(-.6,1.,d.y))*.55;c+=vec3(2.1)*softbox(d,normalize(vec3(-.65,.75,.7)),vec2(.34,.2),.1);c+=vec3(.99,1.05,1.1)*softbox(d,normalize(vec3(.95,.25,.45)),vec2(.08,.5),.1);c+=cC*.9*softbox(d,normalize(vec3(.1,-.9,.5)),vec2(.7,.2),.5);return c;}\nfloat eyes(vec2 f){float e=9.;for(int s=-1;s<=1;s+=2){float S=float(s);vec2 g=f-vec2(S*t_gap,0.);float joy=max(p_joy,s==1?p_wink:0.);\n vec2 h=g*bfRot(-S*p_worry*.45);vec2 r=t_eye>1.5?vec2(.085,.085):t_eye>.5?vec2(.07,.105):vec2(.054,.124);r*=t_eyeSize*(1.+.3*p_wide)*(1.-.18*p_worry);r.x*=1.+.35*p_wide;\n float v=bfBox2(h,vec2(r.x,max(.016,r.y*p_open)),min(r.x,max(.016,r.y*p_open)));\n v=mix(v,bfArc(g-vec2(0,-.05),.085*t_eyeSize,1.)-.03,joy);v=mix(v,bfArc(g-vec2(0,.05),.085*t_eyeSize,-1.)-.028,p_rest*(1.-joy));e=min(e,v);}\n if(p_mouth>.02)e=min(e,bfEllipse(f-vec2(0,-.23),vec2(.05+.025*p_mouth,.012+.075*p_mouth)));return e;}\nvec4 shade(vec3 ro,vec3 rd,vec3 p){vec3 n=nor(p);float fr=pow(1.-max(0.,dot(n,-rd)),3.);\n vec3 rr=refract(rd,n,1./1.28);float th=.04;vec3 q=p+rr*.03;for(int i=0;i<22;i++){float m=-map(q);if(m<.006)break;q+=rr*max(m,.03);th+=max(m,.03);}\n vec3 n2=-nor(q);vec3 ou=refract(rr,n2,1.28);if(dot(ou,ou)<.1)ou=reflect(rr,n2);\n vec3 l=toBody(p);\n vec3 base=mix(cB,cA,smoothstep(-1.15,1.25,l.y+l.x*.25));\n if(t_inside==3.)base=mix(base,cC,.65*smoothstep(.1,.9,sin(l.y*4.5+sin(l.x*2.6+uTime*.5)*1.4+uTime*.3)));\n float toDrop=length(p.xy-dropP.xy),kin=0.;base=mix(base,cC,smoothstep(1.1,.1,toDrop)*.95);\n if(t_kind==1.)kin=smoothstep(.75,.08,length(l.xy-vec2(-t_side*.79,.86)));\n if(t_kind==2.)kin=smoothstep(.65,.08,length(l.xy-vec2(-t_side*1.12,-.62)));\n base=mix(base,cC,smoothstep(.9,0.,length(l.xy-vec2(-.6*t_side,-.95)))*.55);\n float inSmall=0.;if(p_split>.01)for(int i=0;i<3;i++)inSmall=max(inSmall,smoothstep(.45,.15,length(p-vec3(p_x,p_y,0)-orb(float(i))*mix(.4,1.,p_split))));kin=max(kin,inSmall*p_split);base=mix(base,cC,kin*.92);\n float core=exp(-1.1*dot(l.xy-vec2(.05,-.2),l.xy-vec2(.05,-.2)));float thn=smoothstep(.9,.1,th);\n vec3 col=base*(.46+.34*th+.38*thn)+base*core*(.4+.6*p_glow);col+=env(ou)*base*.55*exp(-th*.35);\n // what floats inside\n if(t_inside==1.){for(int i=0;i<5;i++){float f=float(i);vec2 c=vec2(sin(f*2.4+uSeed)*.48,mod(f*.37+uTime*.11+uSeed,1.35)-.85);float r=.05+.03*sin(f*5.+uSeed);float d=length(l.xy-c-n.xy*.1)-r;col+=vec3(.5)*smoothstep(.025,.0,abs(d))*step(-.9,c.y)+cC*.22*smoothstep(.0,-.05,d);}}\n if(t_inside==2.){vec2 c=l.xy-vec2(.0,-.5)-n.xy*.12;float a=atan(c.y,c.x)+uTime*.3;float d=length(c)-.17-.055*cos(a*5.);col=mix(col,mix(cC,vec3(1.),.35)*1.15,.75*smoothstep(.05,-.03,d));col+=cC*.35*exp(-max(d,0.)*7.);}\n vec3 irid=.5+.5*cos(6.283*(vec3(.0,.33,.67)+fr*1.3+n.y*.35));col=mix(col,col*.55+irid*.75,fr*.75);\n col+=cC*(.5+.5*p_beat)*max(smoothstep(.62,.05,toDrop),kin*.95);col+=env(reflect(rd,n))*(.07+.75*fr);col+=base*pow(max(0.,dot(n,normalize(vec3(-.4,-.8,.3)))),2.)*.3;\n col+=base*p_glow*.35;\n float e=9.;if(l.z>.2)e=eyes(l.xy-vec2(uGaze.x*.17,-.08+uGaze.y*.13)-vec2(0,p_wide*.03));\n col+=vec3(.14)*exp(-max(e,0.)*14.);\n col=mix(col,vec3(dot(col,vec3(.3,.59,.11)))*vec3(.86,.9,1.)*.8,p_dim*.75);\n col=col/(1.+.18*dot(col,vec3(.33)));col=pow(clamp(col,0.,1.),vec3(.92));\n return vec4(mix(col,cInk,1.-smoothstep(-uPx,uPx*1.4,e)),1.);}\nvec4 character(vec2 uv){\n vec3 ro=vec3(0,.05,7.6),rd=normalize(vec3(uv*.9,-4.7));\n vec3 anchor=vec3(p_x,p_y,0);dropP=anchor+vec3(p_dx*t_side,p_dy,p_dz);\n float t=5.4,d,best=9.,bt=t;bool hit=false;\n for(int i=0;i<72;i++){d=map(ro+rd*t);if(d<best){best=d;bt=t;}if(d<.002){hit=true;break;}t+=d*.88;if(t>10.)break;}\n float px=uPx*1.47;vec4 c=vec4(0);\n if(hit)c=shade(ro,rd,ro+rd*t);else if(best<px*1.5){c=shade(ro,rd,ro+rd*bt);c*=1.-smoothstep(0.,px*1.5,best);}\n // light in the air: a halo on the drop that calls, a glow when everything went well\n vec2 w=uv*1.47;float far=length(w-dropP.xy);\n float ring=fract(uTime*.8);float call=p_beat*(.5*exp(-far*far*7.)+.75*(1.-ring)*smoothstep(.05,.0,abs(far-.3-ring*.26)));\n float air=clamp(call,0.,1.)+p_glow*.3*exp(-pow(max(0.,length((w-anchor.xy)*vec2(1.,.95))-.95),2.)*7.);\n vec4 g=vec4(mix(cC,vec3(1.),.1)*air,air);return c+g*(1.-c.a);}\n";
    readonly palettes: readonly [{
        readonly name: "lagoon";
        readonly a: "#5be7ff";
        readonly b: "#1746ff";
        readonly c: "#c6ff5e";
        readonly ink: "#ffffff";
        readonly accent: "#1d5cff";
        readonly glow: "#7fe9ff";
        readonly surface: {
            readonly light: "#eef6ff";
            readonly dark: "#08101f";
        };
    }, {
        readonly name: "guava";
        readonly a: "#ffb3e6";
        readonly b: "#ff2f7d";
        readonly c: "#fff04a";
        readonly ink: "#ffffff";
        readonly accent: "#e0246b";
        readonly glow: "#ff9fd0";
        readonly surface: {
            readonly light: "#fff1f6";
            readonly dark: "#1d0a13";
        };
    }, {
        readonly name: "lime";
        readonly a: "#a6ff8a";
        readonly b: "#00b86b";
        readonly c: "#f2ff4d";
        readonly ink: "#ffffff";
        readonly accent: "#008f54";
        readonly glow: "#a8ffb0";
        readonly surface: {
            readonly light: "#effbf2";
            readonly dark: "#07170f";
        };
    }, {
        readonly name: "ember";
        readonly a: "#ffc06a";
        readonly b: "#ff4a1c";
        readonly c: "#ff7df0";
        readonly ink: "#ffffff";
        readonly accent: "#d93a10";
        readonly glow: "#ffb27a";
        readonly surface: {
            readonly light: "#fff4ec";
            readonly dark: "#1c0d07";
        };
    }, {
        readonly name: "violet";
        readonly a: "#c5a8ff";
        readonly b: "#5a1fe0";
        readonly c: "#6ff5ff";
        readonly ink: "#ffffff";
        readonly accent: "#6a32e6";
        readonly glow: "#c0a4ff";
        readonly surface: {
            readonly light: "#f5f0ff";
            readonly dark: "#120a22";
        };
    }, {
        readonly name: "mint";
        readonly a: "#a8ffe9";
        readonly b: "#0a93a8";
        readonly c: "#ff9ecb";
        readonly ink: "#ffffff";
        readonly accent: "#067c8e";
        readonly glow: "#9ff5e4";
        readonly surface: {
            readonly light: "#ecfaf9";
            readonly dark: "#061719";
        };
    }, {
        readonly name: "honey";
        readonly a: "#ffe27a";
        readonly b: "#f08a00";
        readonly c: "#ff5e8a";
        readonly ink: "#ffffff";
        readonly accent: "#b86500";
        readonly glow: "#ffdc82";
        readonly surface: {
            readonly light: "#fff8e6";
            readonly dark: "#1b1204";
        };
    }, {
        readonly name: "night";
        readonly a: "#7d9bff";
        readonly b: "#141a5e";
        readonly c: "#ffcf5e";
        readonly ink: "#ffffff";
        readonly accent: "#3447c4";
        readonly glow: "#8ea6ff";
        readonly surface: {
            readonly light: "#f0f2ff";
            readonly dark: "#090b1f";
        };
    }, {
        readonly name: "pearl";
        readonly a: "#e6ecfb";
        readonly b: "#7f95c6";
        readonly c: "#ffb8a1";
        readonly ink: "#26365f";
        readonly accent: "#5a6fa3";
        readonly glow: "#e4ecff";
        readonly surface: {
            readonly light: "#f5f7fb";
            readonly dark: "#10141d";
        };
    }, {
        readonly name: "cherry";
        readonly a: "#ff9a9a";
        readonly b: "#b00032";
        readonly c: "#6be8ff";
        readonly ink: "#ffffff";
        readonly accent: "#b3123f";
        readonly glow: "#ff9c9c";
        readonly surface: {
            readonly light: "#fff0f1";
            readonly dark: "#1c070c";
        };
    }];
    readonly traits: {
        readonly plump: {
            readonly range: readonly [0.86, 1.1];
        };
        readonly tall: {
            readonly range: readonly [0.72, 1.28];
        };
        readonly lean: {
            readonly range: readonly [-0.7, 0.7];
        };
        readonly side: {
            readonly choices: readonly [1, -1];
            readonly labels: {
                readonly 1: "right";
                readonly [-1]: "left";
            };
        };
        readonly drop: {
            readonly range: readonly [0.8, 1.18];
        };
        readonly kind: {
            readonly choices: readonly [0, 0, 1, 2];
            readonly labels: {
                readonly 0: "one drop";
                readonly 1: "two ears";
                readonly 2: "tail drop";
            };
        };
        readonly feet: {
            readonly choices: readonly [1, 1, 0];
            readonly labels: {
                readonly 0: "puddle";
                readonly 1: "two feet";
            };
        };
        readonly inside: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "clear";
                readonly 1: "bubbles";
                readonly 2: "flower";
                readonly 3: "swirl";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 1, 2];
            readonly labels: {
                readonly 0: "tall";
                readonly 1: "oval";
                readonly 2: "round";
            };
        };
        readonly eyeSize: {
            readonly range: readonly [0.92, 1.25];
        };
        readonly gap: {
            readonly range: readonly [0.19, 0.31];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "lagoon";
            readonly traits: {
                readonly plump: 1;
                readonly tall: 1;
                readonly lean: 0;
                readonly side: 1;
                readonly drop: 1;
                readonly kind: 0;
                readonly feet: 1;
                readonly inside: 0;
                readonly eye: 0;
                readonly eyeSize: 1;
                readonly gap: 0.22;
            };
        };
        readonly axolotl: {
            readonly palette: "guava";
            readonly traits: {
                readonly plump: 1.08;
                readonly tall: 0.78;
                readonly lean: 0;
                readonly side: 1;
                readonly drop: 1.1;
                readonly kind: 1;
                readonly feet: 1;
                readonly inside: 0;
                readonly eye: 2;
                readonly eyeSize: 1.05;
                readonly gap: 0.31;
            };
        };
        readonly soda: {
            readonly palette: "lime";
            readonly traits: {
                readonly plump: 0.88;
                readonly tall: 1.25;
                readonly lean: 0.2;
                readonly side: 1;
                readonly drop: 0.85;
                readonly kind: 0;
                readonly feet: 0;
                readonly inside: 1;
                readonly eye: 1;
                readonly eyeSize: 1.1;
                readonly gap: 0.21;
            };
        };
        readonly marble: {
            readonly palette: "night";
            readonly traits: {
                readonly plump: 1.05;
                readonly tall: 0.8;
                readonly lean: 0;
                readonly side: -1;
                readonly drop: 0.85;
                readonly kind: 2;
                readonly feet: 0;
                readonly inside: 3;
                readonly eye: 0;
                readonly eyeSize: 1.1;
                readonly gap: 0.24;
            };
        };
        readonly lantern: {
            readonly palette: "honey";
            readonly traits: {
                readonly plump: 0.95;
                readonly tall: 1.1;
                readonly lean: -0.3;
                readonly side: -1;
                readonly drop: 1;
                readonly kind: 0;
                readonly feet: 1;
                readonly inside: 2;
                readonly eye: 1;
                readonly eyeSize: 1;
                readonly gap: 0.24;
            };
        };
    };
    readonly params: {
        readonly dx: 0.86;
        readonly dy: 0.86;
        readonly dz: 0.05;
        readonly dr: 0.27;
        readonly dk: 0.62;
        readonly split: 0;
        readonly spin: 0;
        readonly handL: 0;
        readonly handR: 0;
        readonly upL: 0;
        readonly upR: 0;
        readonly step: 0;
        readonly melt: 0;
        readonly wob: 0;
        readonly beat: 0;
    };
    readonly angles: readonly ["spin"];
    readonly transition: {
        readonly seconds: 0.7;
    };
    readonly poster: {
        readonly thinking: 1.1;
        readonly working: 0.9;
        readonly waiting: 1.35;
        readonly done: 3.2;
        readonly failed: 3;
        readonly speaking: 0.7;
    };
    readonly activities: {
        readonly idle: (t: number, { time, energy }: import("..").PoseContext) => {
            dx: number;
            dy: number;
            dk: number;
            tilt: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            lookX?: number | undefined;
            lookY?: number | undefined;
            mouth?: number | undefined;
            nod?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly listening: (t: number, { time, energy }: import("..").PoseContext) => {
            tilt: number;
            nod: number;
            wide: number;
            dx: number;
            dy: number;
            dr: number;
            dk: number;
            handR: number;
            upR: number;
            beat: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            lookX?: number | undefined;
            lookY?: number | undefined;
            mouth?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly thinking: (t: number, { time, traits }: import("..").PoseContext) => {
            dx: number;
            dy: number;
            dz: number;
            dr: number;
            dk: number;
            lookX: number;
            lookY: number;
            nod: number;
            tilt: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            mouth?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly speaking: (t: number, { time, voice, energy }: import("..").PoseContext) => {
            mouth: number;
            wob: number;
            squash: number;
            tilt: number;
            dy: number;
            handL: number;
            upL: number;
            handR: number;
            upR: number;
        };
        readonly working: (t: number, { time }: import("..").PoseContext) => {
            split: number;
            spin: number;
            dx: number;
            dy: number;
            dr: number;
            dk: number;
            lookX: number;
            lookY: number;
            open: number;
            squash: number;
            step: number;
            nod: number;
        };
        readonly waiting: (t: number, { time }: import("..").PoseContext) => {
            dx: number;
            dy: number;
            dz: number;
            dr: number;
            dk: number;
            beat: number;
            handL: number;
            upL: number;
            handR: number;
            upR: number;
            wide: number;
            lookY: number;
            tilt: number;
            step: number;
            squash: number;
        };
        readonly done: (t: number, { time }: import("..").PoseContext) => {
            joy: number;
            y: number;
            squash: number;
            glow: number;
            handL: number;
            handR: number;
            upL: number;
            upR: number;
            dx: number;
            dy: number;
            dr: number;
            dk: number;
        };
        readonly failed: (t: number, { time }: import("..").PoseContext) => {
            melt: number;
            dim: number;
            worry: number;
            lookY: number;
            nod: number;
            dx: number;
            dy: number;
            dz: number;
            dr: number;
            dk: number;
            open: number;
            tilt: number;
        };
    };
    readonly feelings: {
        readonly happy: (t: number, { time }: import("..").PoseContext) => {
            joy: number;
            glow: number;
            squash: number;
            tilt: number;
        };
        readonly curious: (t: number, { time }: import("..").PoseContext) => {
            tilt: number;
            wide: number;
            dy: number;
            lookX: number;
            lookY: number;
        };
        readonly worried: (t: number, { time }: import("..").PoseContext) => {
            worry: number;
            squash: number;
            nod: number;
            x: number;
            dy: number;
            lookX: number;
            lookY: number;
            dim: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            squash: number;
            dy: number;
            dk: number;
        };
        readonly sleepy: (t: number, { time }: import("..").PoseContext) => {
            rest: number;
            squash: number;
            tilt: number;
            nod: number;
            dy: number;
            dim: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 0.9;
            readonly pose: (k: number) => {
                nod: number;
                squash: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.7;
            readonly pose: (k: number) => {
                handL: number;
                upL: number;
                tilt: number;
                joy: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.8;
            readonly pose: (k: number) => {
                y: number;
                squash: number;
                split: number;
                spin: number;
                glow: number;
                joy: number;
                handL: number;
                handR: number;
                upL: number;
                upR: number;
            };
        };
    };
    readonly still: ({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default gota;
