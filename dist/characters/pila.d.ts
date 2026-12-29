import { type Pose, type PoseContext } from '../public';
export declare const pila: {
    readonly id: "pila";
    readonly name: "Pila";
    readonly material: "matte ceramic";
    readonly shader: string;
    readonly palettes: readonly [{
        readonly name: "studio";
        readonly a: "#dedad3";
        readonly b: "#41464e";
        readonly c: "#d9481c";
        readonly ink: "#23211f";
        readonly accent: "#c23f16";
        readonly glow: "#f0a083";
        readonly surface: {
            readonly light: "#f5f5f4";
            readonly dark: "#18191b";
        };
    }, {
        readonly name: "garden";
        readonly a: "#f2e7d0";
        readonly b: "#8fa384";
        readonly c: "#c8643f";
        readonly ink: "#33291f";
        readonly accent: "#a34a29";
        readonly glow: "#d8e0c6";
        readonly surface: {
            readonly light: "#f7f4ea";
            readonly dark: "#171b16";
        };
    }, {
        readonly name: "cobalt";
        readonly a: "#f3f1ea";
        readonly b: "#2348b8";
        readonly c: "#f5bd1f";
        readonly ink: "#16204a";
        readonly accent: "#1f43b0";
        readonly glow: "#a9bcf5";
        readonly surface: {
            readonly light: "#f2f4fb";
            readonly dark: "#0f1426";
        };
    }, {
        readonly name: "poster";
        readonly a: "#efe4cd";
        readonly b: "#2c2b2d";
        readonly c: "#c9202b";
        readonly ink: "#1c1a1a";
        readonly accent: "#b81a25";
        readonly glow: "#f2a6a2";
        readonly surface: {
            readonly light: "#f8f4ea";
            readonly dark: "#1a1716";
        };
    }, {
        readonly name: "sorbet";
        readonly a: "#ffd9cf";
        readonly b: "#a9c9e8";
        readonly c: "#f2c84b";
        readonly ink: "#5a3440";
        readonly accent: "#a8506a";
        readonly glow: "#ffe3dc";
        readonly surface: {
            readonly light: "#fff5f2";
            readonly dark: "#211820";
        };
    }, {
        readonly name: "porcelain";
        readonly a: "#f4f2ee";
        readonly b: "#e6e3dd";
        readonly c: "#e2562b";
        readonly ink: "#2b2a2c";
        readonly accent: "#bf431c";
        readonly glow: "#ffffff";
        readonly surface: {
            readonly light: "#f1f0ee";
            readonly dark: "#1a1a1c";
        };
    }, {
        readonly name: "night";
        readonly a: "#4b5059";
        readonly b: "#d9d3c7";
        readonly c: "#e9a13b";
        readonly ink: "#fff3dc";
        readonly accent: "#8f5f13";
        readonly glow: "#f3cf96";
        readonly surface: {
            readonly light: "#f3f2ef";
            readonly dark: "#131518";
        };
    }, {
        readonly name: "plum";
        readonly a: "#e9c7cf";
        readonly b: "#6b2f4e";
        readonly c: "#e97f4f";
        readonly ink: "#3b1429";
        readonly accent: "#7d3259";
        readonly glow: "#f2c3cf";
        readonly surface: {
            readonly light: "#fbf2f4";
            readonly dark: "#1e1118";
        };
    }, {
        readonly name: "lagoon";
        readonly a: "#dcebe3";
        readonly b: "#1f6f6b";
        readonly c: "#f08a6c";
        readonly ink: "#123836";
        readonly accent: "#1a6460";
        readonly glow: "#a8dcd4";
        readonly surface: {
            readonly light: "#eff7f4";
            readonly dark: "#0e1b1b";
        };
    }, {
        readonly name: "mustard";
        readonly a: "#e3b23c";
        readonly b: "#5b4636";
        readonly c: "#f2ead9";
        readonly ink: "#33241a";
        readonly accent: "#835f0c";
        readonly glow: "#f3d88c";
        readonly surface: {
            readonly light: "#faf5e6";
            readonly dark: "#1c1710";
        };
    }];
    readonly traits: {
        readonly base: {
            readonly choices: readonly [0, 1, 2, 3, 4, 5, 6, 7];
            readonly labels: {
                readonly 0: "block";
                readonly 1: "drum";
                readonly 2: "disc";
                readonly 3: "ring";
                readonly 4: "cone";
                readonly 5: "plinth";
                readonly 6: "rocker";
                readonly 7: "bowl";
            };
        };
        readonly middle: {
            readonly choices: readonly [0, 1, 2, 3, 4, 5, 6];
            readonly labels: {
                readonly 0: "wheel";
                readonly 1: "drum";
                readonly 2: "cube";
                readonly 3: "bead";
                readonly 4: "cone";
                readonly 5: "pot";
                readonly 6: "ring";
            };
        };
        readonly top: {
            readonly choices: readonly [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
            readonly labels: {
                readonly 0: "prism";
                readonly 1: "cone";
                readonly 2: "dome";
                readonly 3: "half-moon";
                readonly 4: "ball";
                readonly 5: "cube";
                readonly 6: "disc";
                readonly 7: "bowl";
                readonly 8: "ring";
                readonly 9: "coin";
                readonly 10: "boat";
            };
        };
        readonly order: {
            readonly choices: readonly [0, 0, 1];
            readonly labels: {
                readonly 0: "accent on top";
                readonly 1: "accent below";
            };
        };
        readonly glaze: {
            readonly choices: readonly [1, 0, 2, 3];
            readonly labels: {
                readonly 0: "plain";
                readonly 1: "speckled";
                readonly 2: "dipped";
                readonly 3: "ringed";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "round";
                readonly 1: "slots";
                readonly 2: "wide-set dots";
                readonly 3: "half circles";
            };
        };
        readonly extra: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "none";
                readonly 1: "handle";
                readonly 2: "knobs";
                readonly 3: "peg";
            };
        };
        readonly side: {
            readonly choices: readonly [1, -1];
            readonly labels: {
                readonly 1: "right";
                readonly [-1]: "left";
            };
        };
        readonly wide: {
            readonly range: readonly [0.92, 1.08];
        };
        readonly tall: {
            readonly range: readonly [0.92, 1.1];
        };
        readonly hat: {
            readonly range: readonly [0.92, 1.1];
        };
        readonly eyeSize: {
            readonly range: readonly [0.95, 1.2];
        };
        readonly gap: {
            readonly range: readonly [0.92, 1.15];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "studio";
            readonly traits: {
                readonly base: 0;
                readonly middle: 0;
                readonly top: 0;
                readonly order: 0;
                readonly glaze: 1;
                readonly eye: 0;
                readonly extra: 0;
                readonly side: 1;
                readonly wide: 1;
                readonly tall: 1;
                readonly hat: 1;
                readonly eyeSize: 1.1;
                readonly gap: 1;
            };
        };
        readonly mug: {
            readonly palette: "garden";
            readonly traits: {
                readonly base: 2;
                readonly middle: 1;
                readonly top: 2;
                readonly order: 0;
                readonly glaze: 2;
                readonly eye: 1;
                readonly extra: 1;
                readonly side: 1;
                readonly wide: 1;
                readonly tall: 1.1;
                readonly hat: 1.08;
                readonly eyeSize: 1.1;
                readonly gap: 1;
            };
        };
        readonly robot: {
            readonly palette: "cobalt";
            readonly traits: {
                readonly base: 6;
                readonly middle: 2;
                readonly top: 4;
                readonly order: 0;
                readonly glaze: 0;
                readonly eye: 3;
                readonly extra: 2;
                readonly side: 1;
                readonly wide: 1.05;
                readonly tall: 0.95;
                readonly hat: 1;
                readonly eyeSize: 1.1;
                readonly gap: 1;
            };
        };
        readonly totem: {
            readonly palette: "poster";
            readonly traits: {
                readonly base: 3;
                readonly middle: 5;
                readonly top: 10;
                readonly order: 1;
                readonly glaze: 3;
                readonly eye: 2;
                readonly extra: 0;
                readonly side: 1;
                readonly wide: 1;
                readonly tall: 1.05;
                readonly hat: 1.05;
                readonly eyeSize: 1.2;
                readonly gap: 1;
            };
        };
        readonly bottle: {
            readonly palette: "porcelain";
            readonly traits: {
                readonly base: 1;
                readonly middle: 4;
                readonly top: 1;
                readonly order: 0;
                readonly glaze: 0;
                readonly eye: 1;
                readonly extra: 0;
                readonly side: 1;
                readonly wide: 1.05;
                readonly tall: 1.1;
                readonly hat: 0.7;
                readonly eyeSize: 1;
                readonly gap: 0.95;
            };
        };
        readonly owl: {
            readonly palette: "night";
            readonly traits: {
                readonly base: 7;
                readonly middle: 3;
                readonly top: 8;
                readonly order: 0;
                readonly glaze: 1;
                readonly eye: 0;
                readonly extra: 3;
                readonly side: -1;
                readonly wide: 1;
                readonly tall: 1;
                readonly hat: 1.05;
                readonly eyeSize: 1.2;
                readonly gap: 1.1;
            };
        };
    };
    readonly params: {
        readonly bX: 0;
        readonly bY: 0;
        readonly bZ: 0;
        readonly bYaw: 0;
        readonly bTilt: 0;
        readonly mX: 0;
        readonly mY: 0;
        readonly mZ: 0;
        readonly mYaw: 0;
        readonly mTilt: 0;
        readonly mPitch: 0;
        readonly tX: 0;
        readonly tY: 0;
        readonly tZ: 0;
        readonly tYaw: 0;
        readonly tTilt: 0;
        readonly tPitch: 0;
        readonly bK: 0;
        readonly bW: 0;
        readonly bH: 0;
        readonly bD: 0;
        readonly bU: 0;
        readonly bR: 0;
        readonly bB: 0;
        readonly mK: 0;
        readonly mW: 0;
        readonly mH: 0;
        readonly mD: 0;
        readonly mU: 0;
        readonly mR: 0;
        readonly mB: 0;
        readonly tK: 0;
        readonly tW: 0;
        readonly tH: 0;
        readonly tD: 0;
        readonly tU: 0;
        readonly tR: 0;
        readonly tB: 0;
        readonly mSide: 0;
        readonly eyeX: 0;
        readonly eyeK: 1;
        readonly pop: 0;
        readonly ballY: 0;
        readonly pegY: 0;
        readonly bFoot: 0;
        readonly bDeep: 0;
        readonly bLow: 0;
        readonly tFoot: 0;
        readonly tLow: 0;
    };
    readonly angles: readonly ["bYaw", "mYaw", "tYaw"];
    readonly transition: {
        readonly seconds: 0.42;
        readonly ease: (k: number) => number;
    };
    readonly poster: {
        readonly idle: 1;
        readonly listening: 1.4;
        readonly thinking: 0.75;
        readonly speaking: 0.7;
        readonly working: number;
        readonly waiting: 0.62;
        readonly done: 3.6;
        readonly failed: 4;
    };
    readonly activities: {
        readonly idle: (t: number, c: PoseContext) => Pose;
        readonly listening: (t: number, c: PoseContext) => Pose;
        readonly thinking: (t: number, c: PoseContext) => Pose;
        readonly speaking: (t: number, c: PoseContext) => Pose;
        readonly working: (t: number, c: PoseContext) => Pose;
        readonly waiting: (t: number, c: PoseContext) => Pose;
        readonly done: (t: number, c: PoseContext) => Pose;
        readonly failed: (t: number, c: PoseContext) => Pose;
    };
    readonly feelings: {
        readonly happy: (t: number, { time }: PoseContext) => {
            joy: number;
            glow: number;
            tY: number;
            tTilt: number;
            tilt: number;
        };
        readonly curious: (t: number, { time }: PoseContext) => {
            wide: number;
            tilt: number;
            mY: number;
            mTilt: number;
            tY: number;
            tTilt: number;
            tYaw: number;
            mYaw: number;
            lookX: number;
            lookY: number;
        };
        readonly worried: (t: number, { time }: PoseContext) => {
            worry: number;
            mX: number;
            tX: number;
            tY: number;
            tPitch: number;
            lookX: number;
            lookY: number;
            dim: number;
            nod: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            mY: number;
            tY: number;
            tPitch: number;
        };
        readonly sleepy: (t: number, { time }: PoseContext) => {
            rest: number;
            tilt: number;
            mTilt: number;
            mY: number;
            tY: number;
            tTilt: number;
            tPitch: number;
            nod: number;
            dim: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 0.9;
            readonly pose: (k: number) => {
                mPitch: number;
                mY: number;
                tY: number;
                tPitch: number;
                nod: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.6;
            readonly pose: (k: number) => {
                tY: number;
                tTilt: number;
                tilt: number;
                joy: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.7;
            readonly pose: (k: number) => {
                bY: number;
                mY: number;
                tY: number;
                tYaw: number;
                bYaw: number;
                joy: number;
                glow: number;
            };
        };
    };
    readonly still: ({ look, colors: { a, b, c, ink }, traits: t, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default pila;
