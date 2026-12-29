import { type Pose, type PoseContext } from '../public';
export declare const tilde: {
    readonly id: "tilde";
    readonly name: "Tilde";
    readonly material: "printed ink";
    readonly shader: "\nconst vec3 PAPER=vec3(.988,.957,.898);\nfloat lum(vec3 c){return dot(c,vec3(.3,.59,.11));}\nvoid over(inout vec4 c,vec3 k,float a){c=vec4(k*a,a)+c*(1.-a);}\nfloat leg(vec2 p,vec2 hip,vec2 foot,float s){\n vec2 v=foot-hip;float L=max(length(v),.05);v/=L;vec2 q=p-.5*(hip+foot);q=vec2(dot(q,vec2(-v.y,v.x)),dot(q,v));\n float d=bfBox2(q,vec2(t_leg*(1.+.14*q.y/L),L*.5),.035);\n if(t_serif>.5)d=bfMin(d,bfBox2(p-foot-vec2(s*.03,.048),vec2(t_leg+.07,.048),.018),.05);\n else d=bfMin(d,bfBox2(p-foot-vec2(.035,.05),vec2(t_leg+.02,.05),.04),.05);\n return d;}\nfloat body(vec2 p){\n float T=t_high,B=T-.6,w=t_wide,hx=w-t_leg;\n bool R=p.x>0.;float r=p.y>T-.3?(R?t_round:.05):.1;\n vec2 a=abs(p-vec2(0,.5*(T+B)))-vec2(w,.3)+r;float d=min(max(a.x,a.y),0.)+length(max(a,0.))-r;\n // the stem of the n: a flag to the left and a cut where the arch is born\n vec2 f=p-vec2(-w+.04,T-.03);f.y-=f.x*.2;d=bfMin(d,bfBox2(f,vec2(t_serif>.5?.15:.1,.05),.015),.04);\n d=max(d,-(bfSegment(p,vec2(-w+2.*t_leg+.07,T+.1),vec2(-w+2.*t_leg,T-.075))-.036));\n d=bfMin(d,leg(p,vec2(-hx,B+.16),vec2(-hx-p_spread+p_slideL,-.85+p_liftL),-1.),.12);\n d=bfMin(d,leg(p,vec2(hx,B+.16),vec2(hx+p_spread+p_slideR,-.85+p_liftR),1.),.12);\n if(p_drip>.01){float g=p_drip;\n  d=bfMin(d,bfSegment(p,vec2(w-.09,B+.2),vec2(w+.03,B-.16*g))-.045*g,.06);\n  d=bfMin(d,bfSegment(p,vec2(-.03,B+.1),vec2(-.03,B-.13*g))-.034*g,.07);\n  d=bfMin(d,bfEllipse(p-vec2(.06,-.865),vec2(.74,.05)*g),.05);}\n return d;}\n// the ~ is a line of ink that can become other signs\nvec2 sign_(float u){\n float s=(u+1.)*.5,m=max(0.,1.-p_quest-p_check-p_smile);\n vec2 r=m*vec2(u*.4,-.115*p_amp*sin(PI*u*p_freq+p_wave)*(1.-.25*u*u));\n if(p_quest>.001){vec2 q;if(s<.7){float a=mix(2.95,-1.05,s/.7);q=vec2(0,.2)+.185*vec2(cos(a),sin(a));}else{float k=(s-.7)/.3;q=mix(mix(vec2(.092,.04),vec2(0,-.02),k),mix(vec2(0,-.02),vec2(0,-.15),k),k);}r+=p_quest*q;}\n if(p_check>.001)r+=p_check*(s<.36?mix(vec2(-.29,.03),vec2(-.09,-.18),s/.36):mix(vec2(-.09,-.18),vec2(.35,.27),(s-.36)/.64));\n if(p_smile>.001)r+=p_smile*vec2(sin(u*1.2)*.36,.16-cos(u*1.2)*.3);\n return r;}\nfloat ribbon(vec2 p){\n float far=length(p)-.62;if(far>.2)return far;\n float d=9.;vec2 a=sign_(-1.);float ra=0.;\n for(int i=0;i<=16;i++){float u=float(i)/8.-1.;vec2 b=sign_(min(u+.001,1.)),v=sign_(min(u+.06,1.))-sign_(max(u-.06,-1.));\n  v/=max(length(v),1e-4);float nib=abs(dot(v,vec2(.64,.77)));\n  float r=t_ink==2.?mix(.106,.034,nib*nib):t_ink==1.?.052:.088*(1.-.3*u*u*u*u);\n  if(i>0){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.);d=min(d,length(pa-ba*h)-mix(ra,r,h));}\n  a=b;ra=r;}\n return p_quest>.05?min(d,length(p-vec2(0,-.36))-.09*p_quest):d;}\n// how much ink reaches the paper for a tone s, in the chosen screen\nfloat screen(vec2 p,float s){\n float cell=.062*(1.+p_coarse*.9),aa;float fade=smoothstep(2.2,4.5,cell/uPx);p+=vec2(p_roll,0)*.124;float c;\n if(t_print<.5){vec2 g=vec2(p.x+p.y,p.y-p.x)*.7071/cell;aa=uPx/cell;c=1.-smoothstep(-aa,aa,length(fract(g)-.5)-.72*sqrt(s)*step(.012,s));}\n else if(t_print<1.5){float v=(p.y*.93+p.x*.36-.35*p.x*p.x+.012*sin(p.x*9.))/(cell*.82);aa=uPx/cell*1.3;c=1.-smoothstep(-aa,aa,abs(fract(v)-.5)-.56*s);}\n else if(t_print<2.5){vec2 g=vec2(p.x+p.y,p.y-p.x)*.7071/(cell*.86)+.12*sin(p.yx*8.);aa=uPx/cell*1.3;vec2 k=abs(fract(g)-.5);\n  c=max(1.-smoothstep(-aa,aa,k.y-.36*min(s*1.7,1.)),1.-smoothstep(-aa,aa,k.x-.42*max(0.,s*1.6-.6)));}\n else{fade=smoothstep(.8,2.,.022/uPx);float n=bfNoise(p*52.)*.62+bfNoise(p*97.+7.)*.38;c=smoothstep(-.1,.1,s*1.05-n-.06)*step(.01,s);}\n return mix(s*.8,c,fade);}\nvec4 character(vec2 uv){\n float px=uPx,frame=mod(floor(uTime*4.),64.);vec4 c=vec4(0);\n vec2 j=vec2(bfNoise(uv*3.3+frame*7.31),bfNoise(uv*3.3+frame*5.17+31.))-.5;\n float rough=(bfNoise(uv*27.+frame*3.7)-.5)*.0095*smoothstep(.03,.012,px);\n vec2 P=uv+j*.026-vec2(p_x,p_y);P.y+=.85;P*=bfRot(p_tilt);\n float S=1.-.3*p_squash,X=1.+.24*p_squash,H=t_high+.85;\n vec2 b=vec2(P.x/X,P.y/S);b.x-=t_slant*b.y+p_bend*b.y*abs(b.y)*.4;b.y-=.85;\n vec2 top=vec2(X*(t_slant*H+p_bend*H*H*.4),H*S);\n float hat=t_wear==2.?.26*(1.-.85*min(1.,p_quest+.8*p_check)):0.;\n // the sign never leaves the sheet: when there is no room above, it comes down\n float rise=p_ty+.25+hat,reach=p_ts*(mix(mix(.1+.115*abs(p_amp),.48,clamp(p_quest,0.,1.)),.38,clamp(p_check,0.,1.))+.38*abs(sin(p_ta))*(1.-clamp(p_quest+p_check,0.,1.)));\n rise-=max(0.,p_y-.85+top.y+rise+reach-1.2);\n vec2 q=bfRot(p_ta)*(P-top-vec2(p_tx,rise))/p_ts;\n float dT=ribbon(q)*p_ts+rough,dA=body(b)*min(S,1.)+rough;\n // inks, with the pale ones of a print that went wrong\n vec3 A=mix(cA,mix(vec3(lum(cA)),PAPER,.42),p_dim*.62),Bk=mix(cB,mix(vec3(lum(cB)),PAPER,.3),p_dim*.5),C=mix(cC,mix(vec3(lum(cC)),PAPER,.3),p_dim*.5);\n float dark=smoothstep(.32,.27,lum(cA));vec3 deep=lum(cInk)<lum(cA)?cInk:cA;\n float edge=max(.034,1.3*px);\n // on the floor and in the air\n if(p_scrib>.01){float x=uv.x-p_x;float k=abs(uv.y+.985-.032*sin(x*38.+frame*2.)*(1.-.3*sin(x*9.)))/1.45;float d=max(k-.017,abs(x+.72-.72*p_scrib)-.72*p_scrib);over(c,PAPER,bfAA(d-edge*.7));over(c,C,bfAA(d));}\n if(p_burst>.01){vec2 v=(uv-vec2(0,-.02))*vec2(1.18,1.);float n=16.,a=atan(v.x,v.y)/6.28318*n,id=mod(floor(a+.5),2.);a=(a-floor(a+.5))/n*6.28318;float r=length(v);vec2 l=r*vec2(sin(a),cos(a));\n  float r0=.98+.1*p_ring+.03*id;float d=bfSegment(l,vec2(0,r0),vec2(0,r0+(.05+.07*id)*p_burst))-.026*p_burst;over(c,PAPER,bfAA(d-edge*.6));over(c,id>.5?C:A,bfAA(d));}\n // the pencil goes behind everything\n if(t_wear==3.){vec2 v=bfRot(.8+p_ta*.2)*(P-top-vec2(.36,.1+p_ty*.25));float d=bfBox2(v,vec2(.36,.05),.008);float tip=max(abs(v.y)-(.05-(v.x-.36)*.42),abs(v.x-.42)-.06);float D=min(d,tip);\n  over(c,PAPER,bfAA(D-edge));vec3 k=v.x>.355?(v.x>.435?deep:PAPER):v.x<-.27?C:Bk;if(abs(v.y)<.012&&v.x<.355&&v.x>-.27)k*=mix(vec3(1),PAPER*.72,.8);over(c,k,bfAA(D));}\n over(c,PAPER,bfAA(min(dA,dT)-edge));\n float near=t_wear==2.?.46:.16;if(min(dA,dT)>near)return c;\n // two plates that never land exactly on each other\n vec2 off=vec2(.024,-.02)*(1.+p_mis*2.6);float n=bfNoise(b*46.+frame*11.),n2=bfNoise(b*vec2(9.,21.)+frame*2.);\n if(dA<near){\n float dB=body(b-off)*min(S,1.)+rough,sh=smoothstep(-.17,.09,body(b+vec2(.15,-.13))),li=smoothstep(-.09,.07,body(b-vec2(.1,-.09)));\n vec2 face=b-vec2(.015+uGaze.x*.06+p_turn*.12,t_high-.27+uGaze.y*.045-p_nod*.16);\n float calm=smoothstep(.0,.16,bfBox2(face-vec2(0,-.03),vec2(t_gap+.09,.14),.1));\n float dry=smoothstep(.7,.86,n*.6+n2*.4+.32*smoothstep(-.05,.0,dA)+p_dim*.1)*smoothstep(.03,.012,px)*mix(.15,1.,calm);\n float kB=mix(screen(b,(.06+.94*sh)*.62*mix(.12,1.,calm)),1.,dark)*bfAA(dB);\n float hole=screen(b+.03,li*mix(.16,.38,dark)*calm)*smoothstep(-.012,-.034,dA)*(1.-.7*(1.-dark)*step(.5,lum(cInk)));\n float kA=bfAA(dA)*(1.-hole)*(1.-.85*dry);\n vec3 col=PAPER*mix(vec3(1),Bk,kB)*mix(vec3(1),A,kA);\n over(c,mix(PAPER*mix(vec3(1),Bk,kB),mix(col,A*mix(vec3(1),Bk,.25),dark),kA),max(bfAA(dA),bfAA(dB)));\n // face\n float big=1.+.3*smoothstep(.02,.06,px),line=9.,white=9.,pup=9.,spark=9.;\n for(int s=-1;s<=1;s+=2){float G=float(s);vec2 g=(face-vec2(G*t_gap*mix(1.,1.12,big-1.),0))/(t_look*big);float joy=max(p_joy,s==1?p_wink:0.),rest=p_rest*(1.-joy);\n  float wd=1.+.28*p_wide,op=p_open;vec2 r=t_eye<.5?vec2(.088,.112):t_eye<1.5?vec2(.05):t_eye<2.5?vec2(.053,.088):t_eye<3.5?vec2(.03,.088):vec2(.042);r*=wd;\n  float e=bfEllipse(g,vec2(r.x,max(.017,r.y*op)));\n  float arc=mix(bfArc(g+vec2(0,.055),.082,1.),bfArc(g-vec2(0,.055),.082,-1.),rest)-.023,sw=max(joy,rest);\n  if(sw>.5)line=min(line,arc);\n  else if(t_eye<.5){if(op>.22){white=min(white,e);pup=min(pup,max(length((g-uGaze*vec2(.036,.05)-vec2(0,p_wide*.01))/vec2(1.,1.15))-.05*mix(1.,.86,p_wide),e+.006));spark=min(spark,length(g-uGaze*vec2(.036,.05)-vec2(-.016,.022))-.015);}else line=min(line,bfSegment(g,vec2(-.07,0),vec2(.07,0))-.018);}\n  else{line=min(line,e);if(t_eye>1.5&&t_eye<2.5&&op>.6)spark=min(spark,length(g-vec2(-.014,.034)*wd)-.019);}\n  if(t_eye>3.5)line=min(line,abs(length(g)-.122)-.0135);\n  if(p_worry>.05)line=min(line,bfSegment(g,vec2(-G*.085,.185),vec2(G*.085,.125))-.02*p_worry);}\n if(t_eye>3.5)line=min(line,bfSegment(face,vec2(-(t_gap-.122*t_look*big),.02),vec2(t_gap-.122*t_look*big,.02))-.013);\n vec2 m=face-vec2(0,-.155-.01*big);\n if(p_mouth>.08)line=min(line,bfEllipse(m+vec2(0,.02),vec2(.05+.02*p_mouth,.014+.07*p_mouth)));\n else line=min(line,length(vec2(max(abs(m.x)-.05,0.),m.y-p_grin*(m.x*m.x*13.-.018)))-.0165);\n float in_=bfAA(dA);\n if(t_cheek>.5){float k=9.;for(int s=-1;s<=1;s+=2)k=min(k,bfEllipse(face-vec2(float(s)*(t_gap+.115),-.13),vec2(.062,.044)));over(c,C,bfAA(k)*in_*.92);}\n over(c,PAPER,bfAA(white)*in_);over(c,lum(cInk)>.5?deep:cInk,bfAA(pup)*in_);\n over(c,mix(cInk,A,p_dim*.15),bfAA(line)*in_);\n over(c,t_eye<.5?PAPER:lum(cInk)>.5?deep:PAPER,bfAA(spark)*in_*smoothstep(.025,.012,px));\n // things to wear\n if(t_wear==1.){vec2 v=b-vec2(0,t_high-.6);v=bfRot(.08+p_tilt*.6)*v;float x=abs(v.x);float d=max(x-.17,abs(v.y)-(.022+.5*x))*.88-.012;float kn=bfBox2(v,vec2(.044,.052),.02);\n  over(c,PAPER,bfAA(min(d,kn)-edge*.8));over(c,C,bfAA(d));over(c,PAPER,bfAA(kn-.014));over(c,deep,bfAA(kn));}\n if(t_wear==2.){vec2 v=bfRot(.1-p_tilt*.5)*(b-vec2(.03,t_high-.045));float x=abs(v.x);float tri=max(dot(vec2(x,v.y-.35),normalize(vec2(.31,.38))),-v.y),br=max(abs(v.y-.045)-.07-.12*x,x-.44+.25*v.y);float d=min(tri,br);\n  over(c,PAPER,bfAA(d-edge));over(c,deep,bfAA(d));over(c,PAPER,bfAA(d+.018));over(c,deep,bfAA(max(max(tri+.03,-br),abs(v.x)-.009)));over(c,deep,bfAA(max(abs(br)-.009,tri+.018)));\n  float fade=smoothstep(.02,.01,px);float ln=max(abs(fract(v.y*22.)-.5)/22.-.0085,max(br+.035,abs(x-.18)-.13));over(c,deep,bfAA(ln)*fade*.85);float im=max(tri+.055,-(br-.025));over(c,C,bfAA(max(im,v.x+.02))*.95);}\n }\n // the sign itself, always on top, printed with the third ink\n if(dT>edge+2.*px)return c;\n over(c,PAPER,bfAA(dT-edge));\n float ds=smoothstep(-.05,.03,ribbon(q+vec2(.03,-.045)));float gap=smoothstep(.7,.86,n*.65+n2*.35+.28*smoothstep(-.035,.0,dT))*smoothstep(.03,.012,px);\n vec3 T=mix(C,C*mix(vec3(1),lum(A)<.5?mix(A,vec3(1),.25):cInk,.75),screen(q,ds*.34)*smoothstep(.0,.02,.03-px));\n over(c,mix(T,PAPER,gap*.8),bfAA(dT));\n return c;}\n";
    readonly steps: 10;
    readonly palettes: readonly [{
        readonly name: "revista";
        readonly a: "#2b211b";
        readonly b: "#d95f38";
        readonly c: "#d95f38";
        readonly ink: "#fcf4e5";
        readonly accent: "#b5472a";
        readonly glow: "#f0b79c";
        readonly surface: {
            readonly light: "#fdf6ec";
            readonly dark: "#17130d";
        };
    }, {
        readonly name: "huerta";
        readonly a: "#1f4a38";
        readonly b: "#e9b44a";
        readonly c: "#e58a35";
        readonly ink: "#fcf4e5";
        readonly accent: "#1f6b4d";
        readonly glow: "#b9d8bd";
        readonly surface: {
            readonly light: "#f6f5e8";
            readonly dark: "#0f1712";
        };
    }, {
        readonly name: "blueprint";
        readonly a: "#3f74e8";
        readonly b: "#ff7048";
        readonly c: "#ff6534";
        readonly ink: "#fcf4e5";
        readonly accent: "#2a56c6";
        readonly glow: "#a9c4ff";
        readonly surface: {
            readonly light: "#f3f5fb";
            readonly dark: "#0d1222";
        };
    }, {
        readonly name: "flamingo";
        readonly a: "#ff7fae";
        readonly b: "#18a49c";
        readonly c: "#0f9a93";
        readonly ink: "#153239";
        readonly accent: "#c93f76";
        readonly glow: "#ffc4d9";
        readonly surface: {
            readonly light: "#fff3f2";
            readonly dark: "#1c1015";
        };
    }, {
        readonly name: "sandia";
        readonly a: "#37ab70";
        readonly b: "#ee5a48";
        readonly c: "#ee4a3b";
        readonly ink: "#13291e";
        readonly accent: "#1d7a4b";
        readonly glow: "#a5dfbd";
        readonly surface: {
            readonly light: "#f3f8ee";
            readonly dark: "#0d1711";
        };
    }, {
        readonly name: "night train";
        readonly a: "#20305f";
        readonly b: "#ffce3a";
        readonly c: "#ffc329";
        readonly ink: "#fcf4e5";
        readonly accent: "#2c4487";
        readonly glow: "#ffe596";
        readonly surface: {
            readonly light: "#f6f4ea";
            readonly dark: "#0d111f";
        };
    }, {
        readonly name: "cabernet";
        readonly a: "#7a1e3b";
        readonly b: "#86cbe9";
        readonly c: "#69bce6";
        readonly ink: "#fcf4e5";
        readonly accent: "#8f2747";
        readonly glow: "#bfe3f3";
        readonly surface: {
            readonly light: "#faf1ee";
            readonly dark: "#1a0c11";
        };
    }, {
        readonly name: "mustard";
        readonly a: "#ffc53a";
        readonly b: "#f0743c";
        readonly c: "#dd4730";
        readonly ink: "#2b211b";
        readonly accent: "#a8660a";
        readonly glow: "#ffe39a";
        readonly surface: {
            readonly light: "#fff8e4";
            readonly dark: "#1a1408";
        };
    }, {
        readonly name: "coral";
        readonly a: "#ff8262";
        readonly b: "#4a5ac8";
        readonly c: "#3748bd";
        readonly ink: "#1b1d4a";
        readonly accent: "#c94a2c";
        readonly glow: "#ffc6b2";
        readonly surface: {
            readonly light: "#fff3ec";
            readonly dark: "#1a100e";
        };
    }, {
        readonly name: "postcard";
        readonly a: "#8fcdea";
        readonly b: "#3f63ad";
        readonly c: "#e9482f";
        readonly ink: "#1a2445";
        readonly accent: "#2a6f98";
        readonly glow: "#cbe9f6";
        readonly surface: {
            readonly light: "#f1f7f8";
            readonly dark: "#0d151b";
        };
    }, {
        readonly name: "orchid";
        readonly a: "#a98ae6";
        readonly b: "#2fb98c";
        readonly c: "#1fae80";
        readonly ink: "#22163f";
        readonly accent: "#6a48b4";
        readonly glow: "#d3c2f7";
        readonly surface: {
            readonly light: "#f7f3fa";
            readonly dark: "#140f1e";
        };
    }];
    readonly traits: {
        readonly wide: {
            readonly range: readonly [0.5, 0.63];
        };
        readonly high: {
            readonly range: readonly [0.14, 0.34];
        };
        readonly leg: {
            readonly range: readonly [0.125, 0.185];
        };
        readonly slant: {
            readonly range: readonly [-0.05, 0.13];
        };
        readonly round: {
            readonly range: readonly [0.3, 0.46];
        };
        readonly serif: {
            readonly choices: readonly [1, 0];
            readonly labels: {
                readonly 0: "sans";
                readonly 1: "serif";
            };
        };
        readonly print: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "halftone";
                readonly 1: "engraving";
                readonly 2: "crosshatch";
                readonly 3: "grain";
            };
        };
        readonly ink: {
            readonly choices: readonly [0, 2, 1, 2];
            readonly labels: {
                readonly 0: "thick";
                readonly 1: "thin";
                readonly 2: "calligraphic";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 0, 1, 2, 3, 4];
            readonly labels: {
                readonly 0: "cut paper";
                readonly 1: "dots";
                readonly 2: "ovals";
                readonly 3: "dashes";
                readonly 4: "glasses";
            };
        };
        readonly look: {
            readonly range: readonly [0.95, 1.15];
        };
        readonly gap: {
            readonly range: readonly [0.145, 0.19];
        };
        readonly cheek: {
            readonly choices: readonly [0, 1, 0];
            readonly labels: {
                readonly 0: "no cheeks";
                readonly 1: "cheeks";
            };
        };
        readonly wear: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "nothing";
                readonly 1: "bow tie";
                readonly 2: "newspaper hat";
                readonly 3: "pencil";
            };
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "revista";
            readonly traits: {
                readonly wide: 0.56;
                readonly high: 0.29;
                readonly leg: 0.155;
                readonly slant: 0.03;
                readonly round: 0.4;
                readonly serif: 1;
                readonly print: 0;
                readonly ink: 2;
                readonly eye: 0;
                readonly look: 1.05;
                readonly gap: 0.165;
                readonly cheek: 0;
                readonly wear: 0;
            };
        };
        readonly canillita: {
            readonly palette: "postcard";
            readonly traits: {
                readonly wide: 0.6;
                readonly high: 0.16;
                readonly leg: 0.17;
                readonly slant: 0;
                readonly round: 0.4;
                readonly serif: 0;
                readonly print: 1;
                readonly ink: 0;
                readonly eye: 2;
                readonly look: 1.1;
                readonly gap: 0.17;
                readonly cheek: 1;
                readonly wear: 2;
            };
        };
        readonly maestro: {
            readonly palette: "cabernet";
            readonly traits: {
                readonly wide: 0.5;
                readonly high: 0.34;
                readonly leg: 0.13;
                readonly slant: 0.05;
                readonly round: 0.44;
                readonly serif: 1;
                readonly print: 2;
                readonly ink: 2;
                readonly eye: 4;
                readonly look: 1.05;
                readonly gap: 0.165;
                readonly cheek: 0;
                readonly wear: 1;
            };
        };
        readonly corrector: {
            readonly palette: "mustard";
            readonly traits: {
                readonly wide: 0.55;
                readonly high: 0.27;
                readonly leg: 0.15;
                readonly slant: 0.12;
                readonly round: 0.34;
                readonly serif: 0;
                readonly print: 0;
                readonly ink: 0;
                readonly eye: 1;
                readonly look: 1.1;
                readonly gap: 0.16;
                readonly cheek: 1;
                readonly wear: 3;
            };
        };
        readonly fanzine: {
            readonly palette: "flamingo";
            readonly traits: {
                readonly wide: 0.63;
                readonly high: 0.18;
                readonly leg: 0.185;
                readonly slant: -0.04;
                readonly round: 0.46;
                readonly serif: 0;
                readonly print: 0;
                readonly ink: 0;
                readonly eye: 0;
                readonly look: 1.15;
                readonly gap: 0.185;
                readonly cheek: 1;
                readonly wear: 0;
            };
        };
        readonly haiku: {
            readonly palette: "huerta";
            readonly traits: {
                readonly wide: 0.51;
                readonly high: 0.36;
                readonly leg: 0.125;
                readonly slant: 0.02;
                readonly round: 0.46;
                readonly serif: 0;
                readonly print: 3;
                readonly ink: 1;
                readonly eye: 3;
                readonly look: 1.05;
                readonly gap: 0.15;
                readonly cheek: 0;
                readonly wear: 0;
            };
        };
    };
    readonly params: {
        tx: number;
        ty: number;
        ta: number;
        ts: number;
        amp: number;
        freq: number;
        wave: number;
        quest: number;
        check: number;
        smile: number;
        grin: number;
        liftL: number;
        liftR: number;
        slideL: number;
        slideR: number;
        spread: number;
        bend: number;
        scrib: number;
        burst: number;
        ring: number;
        drip: number;
        mis: number;
        coarse: number;
        roll: number;
    };
    readonly angles: readonly ["wave"];
    readonly transition: {
        readonly seconds: 0.32;
        readonly ease: (k: number) => number;
    };
    readonly poster: {
        readonly idle: 1;
        readonly listening: 0.6;
        readonly thinking: 0.9;
        readonly speaking: 0.75;
        readonly working: 1;
        readonly waiting: 0.42;
        readonly done: 0.82;
        readonly failed: 3;
    };
    readonly activities: {
        idle: (t: number, { time, energy }: PoseContext) => Pose;
        listening: (t: number, { time }: PoseContext) => Pose;
        thinking: (t: number, { time }: PoseContext) => Pose;
        speaking: (t: number, { time, voice, energy }: PoseContext) => Pose;
        working: (t: number) => Pose;
        waiting: (t: number) => Pose;
        done: (t: number, { time }: PoseContext) => Pose;
        failed: (t: number, { time }: PoseContext) => Pose;
    };
    readonly feelings: {
        happy: (t: number, { time }: PoseContext) => Pose;
        curious: (t: number, { time }: PoseContext) => Pose;
        worried: (t: number, { time }: PoseContext) => Pose;
        surprised: (t: number) => Pose;
        sleepy: (t: number, { time }: PoseContext) => Pose;
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 0.9;
            readonly pose: (k: number) => {
                nod: number;
                squash: number;
                ty: number;
                bend: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.7;
            readonly pose: (k: number) => {
                tx: number;
                ty: number;
                ta: number;
                tilt: number;
                joy: number;
                grin: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.8;
            readonly pose: (k: number) => {
                y: number;
                squash: number;
                ta: number;
                amp: number;
                joy: number;
                grin: number;
                liftL: number;
                liftR: number;
                burst: number;
                ring: number;
                spread: number;
            };
        };
    };
    readonly still: ({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default tilde;
