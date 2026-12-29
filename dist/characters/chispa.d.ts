/** Sharp start, exact stop. */
declare const snap: (k: number) => number;
export declare const chispa: {
    readonly id: "chispa";
    readonly name: "Chispa";
    readonly material: "points of light";
    readonly shader: string;
    readonly palettes: readonly [{
        readonly name: "phosphor";
        readonly a: "#3dff8b";
        readonly b: "#0fb55c";
        readonly c: "#c9ff6b";
        readonly ink: "#efffee";
        readonly accent: "#12894a";
        readonly glow: "#5dffa0";
        readonly surface: {
            readonly light: "#f1f8f3";
            readonly dark: "#0a120d";
        };
    }, {
        readonly name: "amber";
        readonly a: "#ffb52e";
        readonly b: "#e8690b";
        readonly c: "#ffe58a";
        readonly ink: "#fff8e2";
        readonly accent: "#a85a00";
        readonly glow: "#ffc75e";
        readonly surface: {
            readonly light: "#fdf6ea";
            readonly dark: "#151008";
        };
    }, {
        readonly name: "cyan";
        readonly a: "#3fe6ff";
        readonly b: "#0b86d8";
        readonly c: "#b8fff2";
        readonly ink: "#f0fdff";
        readonly accent: "#0874a8";
        readonly glow: "#7deeff";
        readonly surface: {
            readonly light: "#eef8fb";
            readonly dark: "#081218";
        };
    }, {
        readonly name: "magenta";
        readonly a: "#ff5fd0";
        readonly b: "#b81fb0";
        readonly c: "#ffc0f0";
        readonly ink: "#fff0fb";
        readonly accent: "#b0208f";
        readonly glow: "#ff8fdf";
        readonly surface: {
            readonly light: "#fdf1f9";
            readonly dark: "#170a14";
        };
    }, {
        readonly name: "white";
        readonly a: "#f3f6fa";
        readonly b: "#8e9db3";
        readonly c: "#ffffff";
        readonly ink: "#ffffff";
        readonly accent: "#4a586c";
        readonly glow: "#dfe8f5";
        readonly surface: {
            readonly light: "#f3f4f6";
            readonly dark: "#0e1013";
        };
    }, {
        readonly name: "red";
        readonly a: "#ff5247";
        readonly b: "#c0142c";
        readonly c: "#ffb09a";
        readonly ink: "#fff1ec";
        readonly accent: "#b81f2a";
        readonly glow: "#ff8378";
        readonly surface: {
            readonly light: "#fdf1f0";
            readonly dark: "#170909";
        };
    }, {
        readonly name: "sunset";
        readonly a: "#ff9a3d";
        readonly b: "#e0288c";
        readonly c: "#ffe36b";
        readonly ink: "#fff6e6";
        readonly accent: "#b8246e";
        readonly glow: "#ffad6b";
        readonly surface: {
            readonly light: "#fef3ee";
            readonly dark: "#170b10";
        };
    }, {
        readonly name: "aurora";
        readonly a: "#4dffb8";
        readonly b: "#6a4dff";
        readonly c: "#a8fff0";
        readonly ink: "#f0fffa";
        readonly accent: "#5740d6";
        readonly glow: "#7dffd0";
        readonly surface: {
            readonly light: "#f1f6fb";
            readonly dark: "#0b0d1a";
        };
    }, {
        readonly name: "arcade";
        readonly a: "#5aa2ff";
        readonly b: "#3347e8";
        readonly c: "#ff6bb5";
        readonly ink: "#f4f7ff";
        readonly accent: "#3448d0";
        readonly glow: "#86b8ff";
        readonly surface: {
            readonly light: "#f0f3fd";
            readonly dark: "#090c1a";
        };
    }, {
        readonly name: "citrus";
        readonly a: "#e2ff3d";
        readonly b: "#1fae7a";
        readonly c: "#ff9d4a";
        readonly ink: "#fdffe8";
        readonly accent: "#4e7d00";
        readonly glow: "#e8ff7a";
        readonly surface: {
            readonly light: "#f8faea";
            readonly dark: "#10140a";
        };
    }];
    readonly traits: {
        readonly body: {
            readonly choices: readonly [0, 0, 1, 2, 3, 4];
            readonly labels: {
                readonly 0: "bell";
                readonly 1: "capsule";
                readonly 2: "mushroom";
                readonly 3: "diamond";
                readonly 4: "stacked";
            };
        };
        readonly crown: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "none";
                readonly 1: "antennae";
                readonly 2: "cat ears";
                readonly 3: "spike";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "block";
                readonly 1: "bar";
                readonly 2: "round";
                readonly 3: "brackets";
            };
        };
        readonly shape: {
            readonly choices: readonly [0, 1, 2];
            readonly labels: {
                readonly 0: "round";
                readonly 1: "pixel";
                readonly 2: "dash";
            };
        };
        readonly pattern: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "even";
                readonly 1: "clouds";
                readonly 2: "stripes";
                readonly 3: "spiral";
            };
        };
        readonly pitch: {
            readonly range: readonly [0.072, 0.104];
        };
        readonly wide: {
            readonly range: readonly [0.93, 1.08];
        };
        readonly tall: {
            readonly range: readonly [0.9, 1.06];
        };
        readonly flare: {
            readonly range: readonly [0.86, 1.12];
        };
        readonly gap: {
            readonly range: readonly [0.19, 0.27];
        };
        readonly eyeSize: {
            readonly range: readonly [0.95, 1.2];
        };
        readonly rings: {
            readonly choices: readonly [1, 1, 2];
            readonly labels: {
                readonly 1: "one ring";
                readonly 2: "two rings";
            };
        };
        readonly ringSize: {
            readonly range: readonly [0.94, 1.06];
        };
        readonly ringTilt: {
            readonly range: readonly [-0.32, 0.32];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "phosphor";
            readonly traits: {
                readonly body: 0;
                readonly crown: 0;
                readonly eye: 0;
                readonly shape: 0;
                readonly pattern: 0;
                readonly pitch: 0.082;
                readonly wide: 1;
                readonly tall: 1;
                readonly flare: 1;
                readonly gap: 0.24;
                readonly eyeSize: 1.15;
                readonly rings: 1;
                readonly ringSize: 1;
                readonly ringTilt: -0.2;
            };
        };
        readonly gato: {
            readonly palette: "amber";
            readonly traits: {
                readonly body: 4;
                readonly crown: 2;
                readonly eye: 2;
                readonly shape: 1;
                readonly pattern: 2;
                readonly pitch: 0.086;
                readonly wide: 1;
                readonly tall: 0.96;
                readonly flare: 1;
                readonly gap: 0.2;
                readonly eyeSize: 1.1;
                readonly rings: 1;
                readonly ringSize: 1;
                readonly ringTilt: 0.16;
            };
        };
        readonly medusa: {
            readonly palette: "aurora";
            readonly traits: {
                readonly body: 2;
                readonly crown: 0;
                readonly eye: 1;
                readonly shape: 0;
                readonly pattern: 3;
                readonly pitch: 0.074;
                readonly wide: 1;
                readonly tall: 1;
                readonly flare: 1.1;
                readonly gap: 0.23;
                readonly eyeSize: 1.1;
                readonly rings: 2;
                readonly ringSize: 0.94;
                readonly ringTilt: -0.12;
            };
        };
        readonly antena: {
            readonly palette: "cyan";
            readonly traits: {
                readonly body: 1;
                readonly crown: 1;
                readonly eye: 0;
                readonly shape: 2;
                readonly pattern: 0;
                readonly pitch: 0.092;
                readonly wide: 1.06;
                readonly tall: 1;
                readonly flare: 1;
                readonly gap: 0.17;
                readonly eyeSize: 1.1;
                readonly rings: 1;
                readonly ringSize: 0.94;
                readonly ringTilt: 0.28;
            };
        };
        readonly prisma: {
            readonly palette: "magenta";
            readonly traits: {
                readonly body: 3;
                readonly crown: 0;
                readonly eye: 3;
                readonly shape: 1;
                readonly pattern: 1;
                readonly pitch: 0.09;
                readonly wide: 1;
                readonly tall: 1;
                readonly flare: 1;
                readonly gap: 0.21;
                readonly eyeSize: 1.05;
                readonly rings: 2;
                readonly ringSize: 1.02;
                readonly ringTilt: 0.3;
            };
        };
        readonly faro: {
            readonly palette: "arcade";
            readonly traits: {
                readonly body: 0;
                readonly crown: 3;
                readonly eye: 0;
                readonly shape: 1;
                readonly pattern: 3;
                readonly pitch: 0.1;
                readonly wide: 0.95;
                readonly tall: 0.94;
                readonly flare: 1.12;
                readonly gap: 0.19;
                readonly eyeSize: 1.15;
                readonly rings: 1;
                readonly ringSize: 1.04;
                readonly ringTilt: -0.28;
            };
        };
    };
    readonly params: {
        readonly ry: 0;
        readonly waist: 1;
        readonly rr: 0.94;
        readonly rx: 0;
        readonly rk: 0.26;
        readonly roll: 0;
        readonly ra: 0;
        readonly hug: 0;
        readonly ring: 1;
        readonly rings: 0;
        readonly even: 0;
        readonly rot: 0;
        readonly drift: 1;
        readonly scan: 0;
        readonly sweep: 0;
        readonly sweepAt: 0;
        readonly full: 0;
        readonly off: 0;
        readonly glitch: 0;
        readonly shuf: 0;
        readonly eq: 0;
        readonly wave: 0;
        readonly cur: 0;
        readonly curOn: 0;
        readonly curY: 1;
        readonly call: 0;
        readonly alarm: 0;
        readonly perk: 1;
    };
    readonly angles: readonly ["ra", "rot"];
    readonly transition: {
        readonly seconds: 0.45;
        readonly ease: typeof snap;
    };
    readonly poster: {
        readonly thinking: 2.95;
        readonly working: 0.9;
        readonly waiting: 1.2;
        readonly done: 3.4;
        readonly failed: 3;
        readonly speaking: 0.75;
        readonly listening: 1.3;
    };
    readonly activities: {
        readonly idle: (_t: number, { time, energy, traits }: import("..").PoseContext) => {
            y: number;
            roll: number;
            ra: number;
            shuf: number;
        };
        readonly listening: (_t: number, { time, energy }: import("..").PoseContext) => {
            y: number;
            tilt: number;
            nod: number;
            wide: number;
            ry: number;
            rk: number;
            rr: number;
            roll: number;
            ra: number;
            eq: number;
            drift: number;
            lookX: number;
        };
        readonly thinking: (t: number, { time, traits }: import("..").PoseContext) => {
            y: number;
            waist: number;
            ry: number;
            hug: number;
            rk: number;
            ra: number;
            scan: number;
            drift: number;
            even: number;
            lookX: number;
            lookY: number;
            nod: number;
            tilt: number;
            open: number;
        };
        readonly speaking: (_t: number, { time, voice, energy, traits }: import("..").PoseContext) => {
            mouth: number;
            wave: number;
            y: number;
            drift: number;
            glow: number;
            roll: number;
            rk: number;
            ra: number;
            tilt: number;
        };
        readonly working: (t: number, { time }: import("..").PoseContext) => {
            rings: number;
            roll: number;
            rk: number;
            rr: number;
            ry: number;
            ra: number;
            shuf: number;
            rot: number;
            open: number;
            lookX: number;
            lookY: number;
            nod: number;
            drift: number;
            y: number;
            glow: number;
        };
        readonly waiting: (t: number, { time, traits }: import("..").PoseContext) => {
            y: number;
            cur: number;
            curOn: number;
            curY: number;
            call: number;
            rr: number;
            rk: number;
            roll: number;
            ra: number;
            even: number;
            wide: number;
            lookY: number;
            drift: number;
            perk: number;
            tilt: number;
            full: number;
        };
        readonly done: (t: number, { time, traits }: import("..").PoseContext) => {
            waist: number;
            ry: number;
            rr: number;
            rk: number;
            roll: number;
            ra: number;
            even: number;
            sweep: number;
            sweepAt: number;
            full: number;
            drift: number;
            joy: number;
            glow: number;
            y: number;
            squash: number;
        };
        readonly failed: (t: number, { traits }: import("..").PoseContext) => {
            y: number;
            waist: number;
            ry: number;
            rr: number;
            rk: number;
            roll: number;
            ra: number;
            ring: number;
            glitch: number;
            off: number;
            drift: number;
            dim: number;
            alarm: number;
            worry: number;
            open: number;
            lookY: number;
            nod: number;
            tilt: number;
            perk: number;
        };
    };
    readonly feelings: {
        readonly happy: (_t: number, { time }: import("..").PoseContext) => {
            joy: number;
            glow: number;
            full: number;
            y: number;
            tilt: number;
            roll: number;
        };
        readonly curious: (_t: number, { time }: import("..").PoseContext) => {
            tilt: number;
            wide: number;
            roll: number;
            ry: number;
            lookX: number;
            lookY: number;
        };
        readonly worried: (_t: number, { time }: import("..").PoseContext) => {
            worry: number;
            squash: number;
            x: number;
            ry: number;
            rr: number;
            nod: number;
            lookX: number;
            lookY: number;
            dim: number;
            shuf: number;
            perk: number;
            drift: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            squash: number;
            y: number;
            rr: number;
            rk: number;
            full: number;
            eq: number;
        };
        readonly sleepy: (_t: number, { time }: import("..").PoseContext) => {
            rest: number;
            squash: number;
            tilt: number;
            nod: number;
            ry: number;
            rk: number;
            dim: number;
            drift: number;
            perk: number;
            off: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 0.9;
            readonly pose: (k: number) => {
                nod: number;
                y: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.8;
            readonly pose: (k: number) => {
                rr: number;
                rx: number;
                ry: number;
                rk: number;
                roll: number;
                tilt: number;
                joy: number;
                glow: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.9;
            readonly pose: (k: number) => {
                y: number;
                squash: number;
                rings: number;
                ra: number;
                sweep: number;
                sweepAt: number;
                glow: number;
                full: number;
                joy: number;
            };
        };
    };
    readonly still: ({ colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default chispa;
