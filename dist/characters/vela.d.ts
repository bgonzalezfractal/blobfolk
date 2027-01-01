import { type PoseFn, type StillInput } from '../public';
declare function still({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: StillInput): string;
export declare const vela: {
    readonly id: "vela";
    readonly name: "Vela";
    readonly material: "warm wax";
    readonly shader: "\nconst float FL=-.74,DROPS=7.;\nfloat rad;\nfloat dropHash(float i){i=mod(i+14.,DROPS);return fract(sin(i*12.9+t_pour*37.)*43.7);}\n// screen to wax: jump, lean, look down, squash, slump, turn\nmat2 mTilt,mNod,mTurn;float sq,sw;\nvec3 toWax(vec3 p){p-=vec3(p_x,FL+p_y,0);p.xy*=mTilt;p.yz*=mNod;p.y/=sq;p.x-=p_bend*p.y*p.y;p.xz/=sw;p.xz*=mTurn;return p;}\nvec2 toScreen(vec3 p){p.xz=mTurn*p.xz;p.xz*=sw;p.x+=p_bend*p.y*p.y;p.y*=sq;p.yz=mNod*p.yz;p.xy=mTilt*p.xy;return p.xy+vec2(p_x,FL+p_y);}\nfloat radius(float y){float k=clamp(y/t_tall,0.,1.);return rad*mix(1.,t_taper,k)*(t_cut>2.5?1.+.075*sin(k*t_tall*17.+1.2):1.);}\nfloat rim(float a){return .035*sin(a*2.+t_pour*6.3)+.022*sin(a*3.-t_pour*11.);}\nfloat dish(vec3 p){vec2 q=vec2(length(p.xz),p.y);float D=rad+.17;\n float d=min(bfSegment(q,vec2(0,.0),vec2(D-.08,.0)),bfSegment(q,vec2(D-.08,.0),vec2(D+.03,.085)))-.032;\n if(t_foot>1.5){vec2 h=p.xy-vec2(t_side*(D+.13),.075);d=min(d,length(vec2(length(h)-.105,p.z))-.034);}return d;}\nfloat wax(vec3 p){float r=length(p.xz),a=atan(p.x,p.z),R=radius(p.y),y=p.y;\n if(t_cut>.5&&t_cut<2.5)R*=1.+(t_cut<1.5?.045*cos(a*10.):.095*cos(a*5.+y*5.5));\n float T=t_tall+rim(a)*smoothstep(.02,rad*.6,r);vec2 q=vec2(r-R,abs(y-T*.5)-T*.5)+.08;\n float d=length(max(q,0.))+min(max(q.x,q.y),0.)-.08;\n // the bowl the flame has melted\n float bowl=length(vec2(r/(rad*t_taper*.8),(y-T-.03)/.13))-1.;d=-bfMin(-d,bowl*.11,.05);\n // foot: wax that ran down and set\n float f=t_foot>.5?.09:.17;d=bfMin(d,bfEllipsoid(p-vec3(0,.035,0),vec3(rad+f+.045*sin(a*3.+t_pour*20.)+.03*sin(a*5.+t_pour*9.),.075,rad+f+.045*sin(a*3.+t_pour*20.))),.2);\n if(d>.5)return d;\n // drips: one per slice around, short in front of the face\n float st=2.*PI/DROPS,b=a+t_pour*.9,i=floor(b/st+.5),c=i*st-t_pour*.9,h=dropHash(i),front=smoothstep(.35,1.1,abs(c));\n float len=t_tall*t_drips*mix(.12+.1*h,.25+.6*h,front);vec3 o=vec3(r*sin(a-c),y,r*cos(a-c)-radius(y)*.985);\n float e=T-.05,z=clamp(y,e-len,e);d=bfMin(d,length(vec3(o.x,y-z,o.z))-mix(.05,.066,(e-z)/len),.07);\n if(p_run>.01){float k=fract(uTime*(.42+.2*h)+h*7.);float yy=mix(e,.1,k*k);d=bfMin(d,length((o-vec3(0,yy,0))*vec3(1,.7,1))-.085*p_run*smoothstep(0.,.12,k)*smoothstep(1.,.85,k)*step(.25,front+h*.2),.07);}\n return d;}\nfloat map(vec3 s){vec3 p=toWax(s);float d=wax(p);if(t_foot>.5)d=min(d,dish(p));return d;}\nvec3 nor(vec3 p){vec2 k=vec2(1,-1);float e=max(.0022,uPx*.7);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}\nfloat eyes(vec2 f,out float shine){float e=9.;shine=9.;for(int s=-1;s<=1;s+=2){float S=float(s);vec2 g=f-vec2(S*t_gap,0);float joy=max(p_joy,s==1?p_wink:0.);\n vec2 r=vec2(.046,t_eye<.5?.07:.047)*(1.+.28*p_wide);if(t_eye>.5)r*=1.12;float o=max(.013,r.y*p_open);vec2 h=g*bfRot(-S*p_worry*.55);\n float v=bfBox2(h,vec2(r.x*(1.-.12*p_worry),o),min(r.x,o));v=mix(v,bfArc(g+vec2(0,.05),.066,1.)-.018,joy);v=mix(v,bfArc(g-vec2(0,.045),.066,-1.)-.017,p_rest*(1.-joy));\n e=min(e,v);shine=min(shine,length(g-vec2(-.012,r.y*.42))-.015+(joy+p_rest)+max(0.,.7-p_open));}\n if(p_mouth>.02)e=min(e,bfEllipse(f-vec2(0,-.125),vec2(.028+.014*p_mouth,.008+.044*p_mouth)));return e;}\nvec3 deep;\nvec4 shade(vec3 s){vec3 n=nor(s),p=toWax(s),L=normalize(vec3(-.55,.62,.62));float w=wax(p);\n float nl=dot(n,L),wrap=clamp(nl*.5+.5,0.,1.),fr=pow(1.-clamp(n.z,0.,1.),2.2),ao=clamp(.35+.65*map(s+n*.11)/.11,0.,1.)*clamp(.5+.5*map(s+n*.04)/.04,0.,1.);\n float spec=pow(max(0.,dot(n,normalize(L+vec3(0,0,1)))),38.);\n if(t_foot>.5&&dish(p)<w){vec3 b=mix(cInk,mix(deep,cB,.45),.62);b=mix(b*.55,b*1.25+.08,smoothstep(.2,1.,wrap))*mix(.45,1.,ao);b+=spec*.5+fr*.16;b+=cC*.16*(1.-p_out)*max(0.,n.y);return vec4(mix(b,vec3(dot(b,vec3(.33))),p_dim*.5),1.);}\n float r=length(p.xz),a=atan(p.x,p.z),down=max(0.,t_tall-p.y),lit=(1.-p_out)*(1.+.35*p_glow+.05*sin(uTime*9.)*sin(uTime*5.3));\n vec3 c=mix(cB,cA,smoothstep(.12,.82,wrap));c=mix(c,cB*.92,fr*.62);c*=mix(.62,1.,ao);c=mix(c,cB,(1.-ao)*.5);\n if(t_cut>.5&&t_cut<2.5)c=mix(c,cB*.9,.42*smoothstep(-.1,-1.,t_cut<1.5?cos(a*10.):cos(a*5.+p.y*5.5))*smoothstep(.05,.2,p.y)*smoothstep(.02,.12,down));\n // light of the flame inside the wax: bright at the rim, redder as it goes down, gone at the feet\n vec3 hot=mix(cA,cC,.4)*1.05+.03,far=mix(cA,mix(cC,deep,.45),.5);\n // orange light in blue wax would turn grey, so there it adds up instead\n float cool=smoothstep(.05,.3,cA.b-cA.r);hot=mix(hot,1.-(1.-cA)*(1.-cC*vec3(.75,.6,.5)),cool);far=mix(far,1.-(1.-cA)*(1.-cC*vec3(.35,.2,.15)),cool);float g=exp(-down*(2.9-p_glow*1.1));\n c=mix(c,mix(far,hot,g),clamp(g*1.05*lit,0.,.88));c=mix(c,mix(cB,far,.6*lit),fr*.55);\n c+=spec*vec3(.34)*(1.-.5*p_dim)+.09*pow(max(0.,dot(n,normalize(vec3(.8,.2,.5)))),3.);\n // the liquid in the bowl\n float in1=smoothstep(rad*t_taper*.8,rad*t_taper*.68,r)*smoothstep(.22,.15,down)*step(.0,n.y);\n vec3 pool=mix(mix(cA,cB,.45),mix(cC,vec3(1),.45),lit*.8);pool+=lit*.3*exp(-r*r*40.);c=mix(c,pool,in1*.85);\n c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(1.,.98,.97),p_dim*.45);\n if(cos(a)>.0){float sh;float k=t_tall*t_face;vec2 f=vec2(a*rad,p.y-k)-vec2(uGaze.x*.055,uGaze.y*.075);float e=eyes(f,sh);\n  float x=uPx*1.2;c=mix(c,cInk,1.-smoothstep(-x,x,e));c=mix(c,mix(cC,vec3(1),.75),(1.-smoothstep(-x,x,sh))*(1.-.7*p_out));}\n return vec4(clamp(c,0.,1.),1.);}\n// one tongue of fire standing at the origin: distance, and height 0..1\nvec2 tongue(vec2 p,float h,float w,float ang,float curl,float ph){\n p*=bfRot(ang);float l=length(p)/h;p*=bfRot(curl*l*l);float y=p.y/h,k=clamp(y,.002,.998);\n float t=uTime*(6.+4.*p_hot);p.x-=h*k*(k*p_lean+(.05*sin(k*4.2-t+ph)+.03*sin(k*7.-t*1.7+ph*2.))*p_flick);\n float W=w*2.75*sqrt(k)*pow(1.-k,1.12),s=w*2.75*(.5*pow(1.-k,1.12)/sqrt(k)-1.12*sqrt(k)*pow(1.-k,.12))/h;\n float d=(abs(p.x)-W)/sqrt(1.+min(s*s,9.));if(y>k)d=length(p-vec2(0,h));if(y<k)d=max(d,length(p));return vec2(d,y);}\nvec4 fire(vec2 p,float size,float ph,float room){\n float h=.66*size*p_fh,w=.185*size*p_fw;if(h<.02||w<.01)return vec4(0);h=min(h,room*.86);\n vec2 a=vec2(9,0);if(p_mid>.02)a=tongue(p,h*p_mid,w*min(1.,p_mid*1.3),0.,p_curl,ph);\n if(p_side>.02)for(int i=-1;i<=1;i+=2){float s=float(i);vec2 b=tongue(p,h*p_side,w*.8*min(1.,p_side*1.3),s*p_fan,-s*p_lyre+p_curl,ph+s);a=vec2(bfMin(a.x,b.x,.07*size),mix(b.y,a.y,step(a.x,b.x)));}\n if(p_puff>.01){float k=p_puff,z=.42*sin(k*PI);vec2 b=tongue(p-vec2(p_lean*h*.8,mix(h*.8,room-h*z,k)),h*z+.01,w*z+.004,0.,0.,ph);a.x=bfMin(a.x,b.x,.09*(1.-k)+.001);}\n float d=a.x,soft=max(uPx*1.3,.011),al=1.-smoothstep(-soft,soft*.8,d);if(al<=0.)return vec4(0);\n float v=clamp(-d/w,0.,1.),y=a.y;\n // blue climbs from the wick, through white rather than grey\n float H=smoothstep(0.,1.,clamp(p_hot*2.-clamp(y,0.,1.),0.,1.)),pale=2.*H*(1.-H);vec3 C=mix(mix(cC,vec3(.25,.62,1.),H*.85),vec3(1),pale),D=mix(mix(deep,vec3(.05,.25,.95),H*.9),vec3(1.,.9,.85),pale);\n vec3 c=mix(D,C,smoothstep(-.12,.4,v));c=mix(c,mix(C,mix(vec3(1.,.97,.84),vec3(.88,.96,1.),smoothstep(.0,.5,C.b-C.r)),.8),smoothstep(.2,.95,v+.12*sin(y*3.))*smoothstep(1.,.55,y));\n // near the wick a flame is blue and almost clear\n float low=smoothstep(.2,.02,y);c=mix(c,mix(D,vec3(.25,.4,.95),.45),low*.6);\n return vec4(c,1.)*al*(1.-.25*low);}\nvec4 over(vec4 a,vec4 b){return a+b*(1.-a.a);}\nvec4 character(vec2 uv){\n rad=t_wide;deep=cC*cC*vec3(.98,.86,.9);sq=1.-p_squash*.2;sw=1.+p_squash*.11;\n mTilt=bfRot(p_tilt);mNod=bfRot(-.24-p_nod*.35);mTurn=bfRot(p_turn+uGaze.x*.22);\n vec4 c=vec4(0);\n // wax\n vec3 ro=vec3(uv,1.5);float t=0.,d,pd=9.,pt=0.,gd=9.,gt=0.,best=9.,bt=0.,px=uPx*1.4;bool hit=false;\n float reach=t_foot>1.5?rad+.48:rad+.36;vec2 b=uv-vec2(p_x,FL+p_y);\n if(length(b-vec2(clamp(b.x,-.02,.02),clamp(b.y,0.,t_tall*sq)))<reach+abs(p_bend)+abs(p_tilt)*t_tall){\n for(int i=0;i<80;i++){d=map(ro-vec3(0,0,t));if(d<.0015){hit=true;break;}\n  if(d>pd&&pd<min(px,gd)){gd=pd;gt=pt;}if(d<best){best=d;bt=t;}pd=d;pt=t;t+=max(d*.86,px*.7);if(t>2.9)break;}\n if(!hit&&t<2.9){gd=best;gt=bt;}\n if(hit){t+=d;t+=map(ro-vec3(0,0,t));c=shade(ro-vec3(0,0,t));}\n // the edge of what the ray only brushed, over what is behind it\n if(gd<px)c=mix(c,shade(ro-vec3(0,0,gt)),1.-smoothstep(0.,px,gd));}\n // wick, fire, smoke\n vec4 f=vec4(0);float two=t_wicks>1.5?1.:0.,size=t_flame*(1.-.2*two)*(1.32-.4*t_tall);\n for(int i=0;i<2;i++){if(i==1&&two<.5)break;float s=two*(i==0?-1.:1.);\n  vec2 w0=toScreen(vec3(s*rad*.47,t_tall-.06,0)),w1=toScreen(vec3(s*rad*.47+.03*(s==0.?1.:s)+p_out*.05,t_tall+.085,0)),wm=mix(w0,w1,.5)-vec2(.012,0);\n  float wd=min(bfSegment(uv,w0,wm),bfSegment(uv,wm,w1))-.0165;\n  vec4 wk=vec4(mix(vec3(.16,.1,.09),mix(vec3(.16,.1,.09),vec3(1.,.27,.08),.55+.45*p_out),smoothstep(.07,.0,length(uv-w1))),1.)*bfAA(wd);\n  if(p_out>.02){float e=length(uv-w1),q=.75+.25*sin(uTime*2.3);wk=over(wk,vec4(1.,.25,.08,.4)*exp(-e*e*420.)*.8*q*p_out);\n   vec2 m=uv-w1;float y=m.y/.85,k=clamp(y,0.,1.),x=m.x-(.075*sin(k*7.-uTime*1.5+s)+.05*sin(k*3.1-uTime*.8))*sqrt(k)*k*1.3-.01;\n   float wi=mix(.012,.05,k);float a=smoothstep(wi+uPx,wi*.2,abs(x))*smoothstep(0.,.05,y)*smoothstep(1.,.25,y)*.62*smoothstep(.4,1.,p_out);wk=over(wk,vec4(vec3(.56,.57,.62),1.)*a);}\n  vec2 o=uv-mix(w0,w1,.42);f=over(f,over(wk*(1.-.35*(1.-p_out)),fire(o,size*(1.-p_out),s*2.+uSeed,1.26-mix(w0.y,w1.y,.42))));\n  // light in the air\n  float far=length((o-vec2(0,.24*size*p_fh))*vec2(1.,.85));float air=(.16+.3*p_glow)*(1.-p_out)*pow(max(0.,1.-far/(.52+.1*p_glow)),2.);f=over(f,vec4(mix(cC,vec3(1.,.9,.7),.25)*air,air*.4));}\n return over(f,c);}\n";
    readonly palettes: readonly [{
        readonly name: "tallow";
        readonly a: "#fff0d2";
        readonly b: "#d9a066";
        readonly c: "#ff9a1f";
        readonly ink: "#3a1d12";
        readonly accent: "#b4621a";
        readonly glow: "#ffd08a";
        readonly surface: {
            readonly light: "#fff6e8";
            readonly dark: "#1b120a";
        };
    }, {
        readonly name: "beeswax";
        readonly a: "#ffcf57";
        readonly b: "#c9791a";
        readonly c: "#ff7a1a";
        readonly ink: "#3d1c08";
        readonly accent: "#a55d08";
        readonly glow: "#ffd674";
        readonly surface: {
            readonly light: "#fff7e0";
            readonly dark: "#1b1306";
        };
    }, {
        readonly name: "rose";
        readonly a: "#ffb9c9";
        readonly b: "#cb4f72";
        readonly c: "#ff8b3d";
        readonly ink: "#4a1220";
        readonly accent: "#b83f55";
        readonly glow: "#ffb7b0";
        readonly surface: {
            readonly light: "#fff0f1";
            readonly dark: "#1e0c11";
        };
    }, {
        readonly name: "sealing";
        readonly a: "#f2604c";
        readonly b: "#99182a";
        readonly c: "#ffa02e";
        readonly ink: "#2c060c";
        readonly accent: "#b3202c";
        readonly glow: "#ff9a7a";
        readonly surface: {
            readonly light: "#fff0ed";
            readonly dark: "#1d0808";
        };
    }, {
        readonly name: "sage";
        readonly a: "#d4e6bd";
        readonly b: "#7a9a62";
        readonly c: "#ffa733";
        readonly ink: "#1f2f18";
        readonly accent: "#557a3c";
        readonly glow: "#d8eaa8";
        readonly surface: {
            readonly light: "#f4f9ee";
            readonly dark: "#10170c";
        };
    }, {
        readonly name: "lavender";
        readonly a: "#dccdfb";
        readonly b: "#8a6ac6";
        readonly c: "#ff7fb2";
        readonly ink: "#28164a";
        readonly accent: "#6f4bb5";
        readonly glow: "#e5c8ff";
        readonly surface: {
            readonly light: "#f7f2ff";
            readonly dark: "#140d20";
        };
    }, {
        readonly name: "spirit";
        readonly a: "#e3edf5";
        readonly b: "#8ba3bd";
        readonly c: "#2f9bff";
        readonly ink: "#172a41";
        readonly accent: "#2a6fb8";
        readonly glow: "#a5d4ff";
        readonly surface: {
            readonly light: "#f1f6fb";
            readonly dark: "#0b121b";
        };
    }, {
        readonly name: "copper";
        readonly a: "#c4f0e2";
        readonly b: "#3f9b8b";
        readonly c: "#19c46b";
        readonly ink: "#0c332e";
        readonly accent: "#1f8068";
        readonly glow: "#9af0c4";
        readonly surface: {
            readonly light: "#edfaf5";
            readonly dark: "#081814";
        };
    }, {
        readonly name: "midnight";
        readonly a: "#7c86cf";
        readonly b: "#2f3578";
        readonly c: "#ffb347";
        readonly ink: "#0d1033";
        readonly accent: "#4650a8";
        readonly glow: "#ffd295";
        readonly surface: {
            readonly light: "#f1f2fc";
            readonly dark: "#0b0c1c";
        };
    }, {
        readonly name: "plum";
        readonly a: "#c887b5";
        readonly b: "#6d2f62";
        readonly c: "#ff6a3a";
        readonly ink: "#2a0b26";
        readonly accent: "#8a3a7a";
        readonly glow: "#ffae96";
        readonly surface: {
            readonly light: "#fbf0f8";
            readonly dark: "#190a16";
        };
    }, {
        readonly name: "lagoon";
        readonly a: "#a6e4f0";
        readonly b: "#2f8aa8";
        readonly c: "#ffb52e";
        readonly ink: "#08303f";
        readonly accent: "#1f7592";
        readonly glow: "#ffc79a";
        readonly surface: {
            readonly light: "#ecf9fc";
            readonly dark: "#07161c";
        };
    }];
    readonly traits: {
        readonly tall: {
            readonly range: readonly [0.62, 1];
        };
        readonly wide: {
            readonly range: readonly [0.36, 0.52];
        };
        readonly taper: {
            readonly range: readonly [0.82, 1];
        };
        readonly cut: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "plain";
                readonly 1: "fluted";
                readonly 2: "twisted";
                readonly 3: "ribbed";
            };
        };
        readonly wicks: {
            readonly choices: readonly [1, 1, 1, 2];
            readonly labels: {
                readonly 1: "one wick";
                readonly 2: "two wicks";
            };
        };
        readonly foot: {
            readonly choices: readonly [0, 0, 1, 2];
            readonly labels: {
                readonly 0: "pool";
                readonly 1: "saucer";
                readonly 2: "saucer with a handle";
            };
        };
        readonly side: {
            readonly choices: readonly [1, -1];
            readonly labels: {
                readonly 1: "right";
                readonly [-1]: "left";
            };
        };
        readonly drips: {
            readonly range: readonly [0.45, 1.1];
        };
        readonly pour: {
            readonly range: readonly [0, 1];
        };
        readonly flame: {
            readonly range: readonly [0.92, 1.12];
        };
        readonly face: {
            readonly range: readonly [0.4, 0.5];
        };
        readonly eye: {
            readonly choices: readonly [0, 1];
            readonly labels: {
                readonly 0: "tall";
                readonly 1: "round";
            };
        };
        readonly gap: {
            readonly range: readonly [0.135, 0.18];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "tallow";
            readonly traits: {
                readonly tall: 0.92;
                readonly wide: 0.45;
                readonly taper: 0.93;
                readonly cut: 0;
                readonly wicks: 1;
                readonly foot: 0;
                readonly side: 1;
                readonly drips: 0.95;
                readonly pour: 0.3;
                readonly flame: 1.05;
                readonly face: 0.44;
                readonly eye: 0;
                readonly gap: 0.155;
            };
        };
        readonly bedside: {
            readonly palette: "spirit";
            readonly traits: {
                readonly tall: 0.8;
                readonly wide: 0.4;
                readonly taper: 0.92;
                readonly cut: 0;
                readonly wicks: 1;
                readonly foot: 2;
                readonly side: 1;
                readonly drips: 0.8;
                readonly pour: 0.7;
                readonly flame: 1.05;
                readonly face: 0.46;
                readonly eye: 0;
                readonly gap: 0.145;
            };
        };
        readonly twins: {
            readonly palette: "rose";
            readonly traits: {
                readonly tall: 0.72;
                readonly wide: 0.52;
                readonly taper: 1;
                readonly cut: 0;
                readonly wicks: 2;
                readonly foot: 0;
                readonly side: 1;
                readonly drips: 0.9;
                readonly pour: 0.1;
                readonly flame: 1.08;
                readonly face: 0.45;
                readonly eye: 1;
                readonly gap: 0.17;
            };
        };
        readonly birthday: {
            readonly palette: "lavender";
            readonly traits: {
                readonly tall: 1;
                readonly wide: 0.36;
                readonly taper: 0.9;
                readonly cut: 2;
                readonly wicks: 1;
                readonly foot: 0;
                readonly side: 1;
                readonly drips: 0.5;
                readonly pour: 0.5;
                readonly flame: 0.95;
                readonly face: 0.42;
                readonly eye: 0;
                readonly gap: 0.14;
            };
        };
        readonly skep: {
            readonly palette: "beeswax";
            readonly traits: {
                readonly tall: 0.88;
                readonly wide: 0.5;
                readonly taper: 0.82;
                readonly cut: 3;
                readonly wicks: 1;
                readonly foot: 1;
                readonly side: 1;
                readonly drips: 0.45;
                readonly pour: 0.85;
                readonly flame: 1;
                readonly face: 0.42;
                readonly eye: 1;
                readonly gap: 0.165;
            };
        };
        readonly seal: {
            readonly palette: "sealing";
            readonly traits: {
                readonly tall: 0.68;
                readonly wide: 0.5;
                readonly taper: 0.9;
                readonly cut: 1;
                readonly wicks: 1;
                readonly foot: 0;
                readonly side: -1;
                readonly drips: 1.1;
                readonly pour: 0.6;
                readonly flame: 1.12;
                readonly face: 0.45;
                readonly eye: 0;
                readonly gap: 0.165;
            };
        };
    };
    readonly params: {
        readonly fh: 1;
        readonly fw: 1;
        readonly mid: 1;
        readonly side: 0;
        readonly fan: 0;
        readonly lyre: 0;
        readonly curl: 0;
        readonly lean: 0;
        readonly flick: 1;
        readonly puff: 0;
        readonly hot: 0;
        readonly out: 0;
        readonly run: 0;
        readonly bend: 0;
    };
    readonly transition: {
        readonly seconds: 0.6;
    };
    readonly poster: Readonly<Record<"done" | "failed" | "idle" | "listening" | "speaking" | "thinking" | "waiting" | "working", number>>;
    readonly activities: Readonly<Record<"done" | "failed" | "idle" | "listening" | "speaking" | "thinking" | "waiting" | "working", PoseFn>>;
    readonly feelings: Readonly<Record<"curious" | "happy" | "sleepy" | "surprised" | "worried", PoseFn>>;
    readonly gestures: {
        readonly nod: {
            readonly seconds: 1;
            readonly pose: (k: number) => {
                nod: number;
                squash: number;
                lookY: number;
                fh: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.8;
            readonly pose: (k: number) => {
                lean: number;
                fh: number;
                tilt: number;
                joy: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.8;
            readonly pose: (k: number) => {
                y: number;
                squash: number;
                fh: number;
                side: number;
                fan: number;
                glow: number;
                flick: number;
                joy: number;
            };
        };
    };
    readonly still: typeof still;
};
export default vela;
