import { type PoseContext } from '../public';
export declare const muelle: {
    readonly id: "muelle";
    readonly name: "Muelle";
    readonly material: "polished steel";
    readonly shader: string;
    readonly palettes: readonly [{
        readonly name: "steel";
        readonly a: "#c4cad3";
        readonly b: "#e23a2c";
        readonly c: "#f4e3c4";
        readonly ink: "#1f1013";
        readonly accent: "#bd2a1f";
        readonly glow: "#f6b0a6";
        readonly surface: {
            readonly light: "#f4f5f7";
            readonly dark: "#15171b";
        };
    }, {
        readonly name: "brass";
        readonly a: "#e0a83e";
        readonly b: "#155c5c";
        readonly c: "#f3dfae";
        readonly ink: "#fff4dc";
        readonly accent: "#8a5d0c";
        readonly glow: "#f5d58c";
        readonly surface: {
            readonly light: "#faf5e8";
            readonly dark: "#12190f";
        };
    }, {
        readonly name: "copper";
        readonly a: "#dd8055";
        readonly b: "#f3e8d4";
        readonly c: "#3f8f84";
        readonly ink: "#3a1d12";
        readonly accent: "#a34c25";
        readonly glow: "#f7c0a0";
        readonly surface: {
            readonly light: "#fbf3ec";
            readonly dark: "#1d130d";
        };
    }, {
        readonly name: "gunmetal";
        readonly a: "#6b7482";
        readonly b: "#f4b71c";
        readonly c: "#e9ecf0";
        readonly ink: "#1d1a12";
        readonly accent: "#7c5a00";
        readonly glow: "#f8dc8a";
        readonly surface: {
            readonly light: "#f3f4f6";
            readonly dark: "#121417";
        };
    }, {
        readonly name: "cherry";
        readonly a: "#e0263c";
        readonly b: "#f6f2ea";
        readonly c: "#e0263c";
        readonly ink: "#2a1216";
        readonly accent: "#b8162c";
        readonly glow: "#fbb1b6";
        readonly surface: {
            readonly light: "#fdf2f2";
            readonly dark: "#1d0c10";
        };
    }, {
        readonly name: "cobalt";
        readonly a: "#3563e6";
        readonly b: "#fdf0d8";
        readonly c: "#ff7f50";
        readonly ink: "#17204d";
        readonly accent: "#2349c0";
        readonly glow: "#abc0ff";
        readonly surface: {
            readonly light: "#f0f3fd";
            readonly dark: "#0c1126";
        };
    }, {
        readonly name: "mint";
        readonly a: "#4fc7a1";
        readonly b: "#28304f";
        readonly c: "#ff8f6b";
        readonly ink: "#eafff6";
        readonly accent: "#187457";
        readonly glow: "#a9efd8";
        readonly surface: {
            readonly light: "#eef9f5";
            readonly dark: "#0c1a18";
        };
    }, {
        readonly name: "rose gold";
        readonly a: "#e8a791";
        readonly b: "#7a2747";
        readonly c: "#f8ded2";
        readonly ink: "#ffeae4";
        readonly accent: "#96405a";
        readonly glow: "#f8cfc2";
        readonly surface: {
            readonly light: "#fcf3f1";
            readonly dark: "#1e1116";
        };
    }, {
        readonly name: "black chrome";
        readonly a: "#474d59";
        readonly b: "#dfe3ea";
        readonly c: "#ff5a36";
        readonly ink: "#17191e";
        readonly accent: "#c23a18";
        readonly glow: "#c9d1de";
        readonly surface: {
            readonly light: "#f1f2f4";
            readonly dark: "#101215";
        };
    }, {
        readonly name: "violet";
        readonly a: "#8c5cf0";
        readonly b: "#ffd25e";
        readonly c: "#fff4d6";
        readonly ink: "#2a1650";
        readonly accent: "#6636c9";
        readonly glow: "#d0b8ff";
        readonly surface: {
            readonly light: "#f6f2fe";
            readonly dark: "#150e26";
        };
    }, {
        readonly name: "nickel";
        readonly a: "#d6cfc0";
        readonly b: "#2f7fe0";
        readonly c: "#fff6e0";
        readonly ink: "#0d1c3a";
        readonly accent: "#1f62b8";
        readonly glow: "#b3d4fb";
        readonly surface: {
            readonly light: "#f3f6fa";
            readonly dark: "#0e141d";
        };
    }, {
        readonly name: "orange";
        readonly a: "#ff7a1f";
        readonly b: "#2b2d33";
        readonly c: "#ff7a1f";
        readonly ink: "#fff1e2";
        readonly accent: "#b34a00";
        readonly glow: "#ffc79a";
        readonly surface: {
            readonly light: "#fdf4ec";
            readonly dark: "#1a120b";
        };
    }];
    readonly traits: {
        readonly turns: {
            readonly range: readonly [3.2, 4.4];
        };
        readonly coil: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "straight";
                readonly 1: "cone";
                readonly 2: "hourglass";
                readonly 3: "barrel";
            };
        };
        readonly head: {
            readonly choices: readonly [0, 1, 2, 3, 4];
            readonly labels: {
                readonly 0: "ball";
                readonly 1: "cap";
                readonly 2: "nut";
                readonly 3: "bell";
                readonly 4: "button";
            };
        };
        readonly loose: {
            readonly choices: readonly [0, 0, 1, 2, 3];
            readonly labels: {
                readonly 0: "none";
                readonly 1: "tail";
                readonly 2: "curl";
                readonly 3: "tail and curl";
            };
        };
        readonly finish: {
            readonly choices: readonly [0, 0, 1];
            readonly labels: {
                readonly 0: "polished";
                readonly 1: "enamelled";
            };
        };
        readonly band: {
            readonly choices: readonly [0, 1];
            readonly labels: {
                readonly 0: "plain";
                readonly 1: "striped";
            };
        };
        readonly wire: {
            readonly range: readonly [0.056, 0.078];
        };
        readonly radius: {
            readonly range: readonly [0.32, 0.4];
        };
        readonly tall: {
            readonly range: readonly [0.95, 1.06];
        };
        readonly eyeSize: {
            readonly range: readonly [0.95, 1.15];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "steel";
            readonly traits: {
                readonly turns: 3.75;
                readonly coil: 0;
                readonly head: 0;
                readonly loose: 0;
                readonly finish: 0;
                readonly band: 0;
                readonly wire: 0.066;
                readonly radius: 0.36;
                readonly tall: 1.02;
                readonly eyeSize: 1.08;
            };
        };
        readonly campana: {
            readonly palette: "brass";
            readonly traits: {
                readonly turns: 4.2;
                readonly coil: 1;
                readonly head: 3;
                readonly loose: 0;
                readonly finish: 0;
                readonly band: 1;
                readonly wire: 0.062;
                readonly radius: 0.38;
                readonly tall: 1.04;
                readonly eyeSize: 1.05;
            };
        };
        readonly tuerca: {
            readonly palette: "gunmetal";
            readonly traits: {
                readonly turns: 3.6;
                readonly coil: 0;
                readonly head: 2;
                readonly loose: 1;
                readonly finish: 0;
                readonly band: 0;
                readonly wire: 0.078;
                readonly radius: 0.36;
                readonly tall: 0.98;
                readonly eyeSize: 1.1;
            };
        };
        readonly rizo: {
            readonly palette: "cherry";
            readonly traits: {
                readonly turns: 4.4;
                readonly coil: 2;
                readonly head: 0;
                readonly loose: 2;
                readonly finish: 1;
                readonly band: 0;
                readonly wire: 0.06;
                readonly radius: 0.38;
                readonly tall: 0.98;
                readonly eyeSize: 1.1;
            };
        };
        readonly boton: {
            readonly palette: "mint";
            readonly traits: {
                readonly turns: 4.6;
                readonly coil: 0;
                readonly head: 4;
                readonly loose: 0;
                readonly finish: 1;
                readonly band: 1;
                readonly wire: 0.058;
                readonly radius: 0.33;
                readonly tall: 1.05;
                readonly eyeSize: 1.1;
            };
        };
        readonly barril: {
            readonly palette: "copper";
            readonly traits: {
                readonly turns: 4.2;
                readonly coil: 3;
                readonly head: 1;
                readonly loose: 3;
                readonly finish: 0;
                readonly band: 1;
                readonly wire: 0.064;
                readonly radius: 0.35;
                readonly tall: 1;
                readonly eyeSize: 1.1;
            };
        };
    };
    readonly params: {
        readonly ext: 1;
        readonly bx: 0;
        readonly bz: 0;
        readonly wave: 0;
        readonly at: 0.5;
        readonly ess: 0;
        readonly hump: 0;
        readonly mess: 0;
        readonly twist: 0;
        readonly flip: 0;
        readonly hr: 0;
        readonly hp: 0;
        readonly level: 0.55;
        readonly curl: 0;
        readonly low: 0;
    };
    readonly angles: readonly ["twist", "flip"];
    readonly transition: {
        readonly seconds: 0.55;
        readonly ease: (k: number) => number;
    };
    readonly poster: {
        readonly idle: 1;
        readonly listening: 1.2;
        readonly thinking: 1.1;
        readonly speaking: 0.7;
        readonly working: 0.62;
        readonly waiting: 0.66;
        readonly done: 4;
        readonly failed: 3;
    };
    readonly activities: {
        readonly idle: (_t: number, c: PoseContext) => {
            ext: number;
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
            tilt?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly listening: (t: number, { time }: PoseContext) => {
            ext: number;
            bx: number;
            bz: number;
            level: number;
            hr: number;
            wide: number;
            lookX: number;
            curl: number;
        };
        readonly thinking: (t: number, { time, traits }: PoseContext) => {
            ext: number;
            wave: number;
            at: number;
            hump: number;
            bx: number;
            hr: number;
            hp: number;
            lookX: number;
            lookY: number;
            curl: number;
        };
        readonly speaking: (_t: number, { time, voice, traits }: PoseContext) => {
            ext: number;
            wave: number;
            at: number;
            bx: number;
            hp: number;
            hr: number;
            curl: number;
        };
        readonly working: (t: number) => {
            ext: number;
            twist: number;
            lookY: number;
            open: number;
            hp: number;
            curl: number;
        };
        readonly waiting: (t: number, { traits }: PoseContext) => {
            wide: number;
            lookY: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            lookX?: number | undefined;
            mouth?: number | undefined;
            nod?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            tilt?: number | undefined;
            turn?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly done: (t: number, c: PoseContext) => {
            ext: number;
            joy: number;
            y?: undefined;
            flip?: undefined;
            wave?: undefined;
            at?: undefined;
            bx?: undefined;
            ess?: undefined;
            level?: undefined;
            hr?: undefined;
            hp?: undefined;
            glow?: undefined;
            curl?: undefined;
        } | {
            ext: number;
            y: number;
            flip: number;
            joy: number;
            curl: number;
            wave?: undefined;
            at?: undefined;
            bx?: undefined;
            ess?: undefined;
            level?: undefined;
            hr?: undefined;
            hp?: undefined;
            glow?: undefined;
        } | {
            y?: undefined;
            flip?: undefined;
            ext: number;
            wave: number;
            at: number;
            bx: number;
            ess: number;
            level: number;
            hr: number;
            hp: number;
            joy: number;
            glow: number;
            curl: number;
        };
        readonly failed: (t: number, { traits }: PoseContext) => {
            ext: number;
            bz: number;
            x: number;
            y: number;
            low: number;
            bx: number;
            mess: number;
            level: number;
            hr: number;
            hp: number;
            worry: number;
            dim: number;
            open: number;
            lookY: number;
            lookX: number;
            curl: number;
        };
    };
    readonly feelings: {
        readonly happy: (_t: number, { time }: PoseContext) => {
            joy: number;
            glow: number;
            ext: number;
            bx: number;
            hr: number;
            curl: number;
        };
        readonly curious: (_t: number, { time }: PoseContext) => {
            wide: number;
            ext: number;
            bx: number;
            hr: number;
            lookX: number;
            lookY: number;
            curl: number;
        };
        readonly worried: (_t: number, { time }: PoseContext) => {
            worry: number;
            ext: number;
            hr: number;
            hp: number;
            bx: number;
            lookX: number;
            lookY: number;
            curl: number;
            dim: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            ext: number;
            hp: number;
            curl: number;
        };
        readonly sleepy: (_t: number, { time }: PoseContext) => {
            rest: number;
            ext: number;
            bx: number;
            hr: number;
            hp: number;
            curl: number;
            dim: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 0.9;
            readonly pose: (k: number) => {
                hp: number;
                ext: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 1.7;
            readonly pose: (k: number) => {
                bx: number;
                hr: number;
                ext: number;
                curl: number;
                joy: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 1.8;
            readonly pose: (k: number, { traits }: PoseContext) => {
                y: number;
                ext: number;
                twist: number;
                bx: number;
                curl: number;
                joy: number;
                glow: number;
            };
        };
    };
    readonly still: ({ look, colors: { a, b, c, ink }, traits, activity, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default muelle;
