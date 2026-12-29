import { type PoseContext } from '../public';
/** Cauliflower noise in 3D, laid out as 64 slices of 64 x 64. Each texel also holds the next slice, so one read is enough. */
declare function vapourTile(size: number): Uint8Array;
export declare const nube: {
    readonly id: "nube";
    readonly name: "Nube";
    readonly material: "living weather";
    readonly shader: string;
    readonly texture: {
        readonly size: 512;
        readonly pixels: typeof vapourTile;
    };
    readonly palettes: readonly [{
        readonly name: "clear day";
        readonly a: "#d3e9ff";
        readonly b: "#6fa3ee";
        readonly c: "#ffc93d";
        readonly ink: "#1b2547";
        readonly accent: "#2f6fd6";
        readonly glow: "#a9d2ff";
        readonly surface: {
            readonly light: "#edf6ff";
            readonly dark: "#0a1424";
        };
    }, {
        readonly name: "sunrise";
        readonly a: "#ffd5c6";
        readonly b: "#ee86a4";
        readonly c: "#ffc04a";
        readonly ink: "#471c3a";
        readonly accent: "#c9476f";
        readonly glow: "#ffc2b5";
        readonly surface: {
            readonly light: "#fff3ee";
            readonly dark: "#1f0d15";
        };
    }, {
        readonly name: "golden hour";
        readonly a: "#ffe0a0";
        readonly b: "#ec8a62";
        readonly c: "#ff7a45";
        readonly ink: "#472012";
        readonly accent: "#b9580f";
        readonly glow: "#ffd08a";
        readonly surface: {
            readonly light: "#fff7e8";
            readonly dark: "#1d1106";
        };
    }, {
        readonly name: "storm";
        readonly a: "#a3b2c9";
        readonly b: "#46556f";
        readonly c: "#ffd83b";
        readonly ink: "#121726";
        readonly accent: "#4a5c7d";
        readonly glow: "#b9c7de";
        readonly surface: {
            readonly light: "#f0f3f8";
            readonly dark: "#0e121b";
        };
    }, {
        readonly name: "night";
        readonly a: "#6f85dc";
        readonly b: "#27327e";
        readonly c: "#ffe08a";
        readonly ink: "#fff6d6";
        readonly accent: "#3a49ad";
        readonly glow: "#8b9ef0";
        readonly surface: {
            readonly light: "#eff1ff";
            readonly dark: "#080a1c";
        };
    }, {
        readonly name: "lavender dusk";
        readonly a: "#e0d2ff";
        readonly b: "#8f79dc";
        readonly c: "#ffbf6e";
        readonly ink: "#2a1a52";
        readonly accent: "#6d53c4";
        readonly glow: "#cdb9ff";
        readonly surface: {
            readonly light: "#f6f1ff";
            readonly dark: "#130d24";
        };
    }, {
        readonly name: "mint morning";
        readonly a: "#c6f3e2";
        readonly b: "#4db8a8";
        readonly c: "#ffcf4f";
        readonly ink: "#0f3436";
        readonly accent: "#12806f";
        readonly glow: "#a4ecd6";
        readonly surface: {
            readonly light: "#edfbf6";
            readonly dark: "#07191a";
        };
    }, {
        readonly name: "cotton candy";
        readonly a: "#ffcdea";
        readonly b: "#8b9cf5";
        readonly c: "#ffd75e";
        readonly ink: "#33225c";
        readonly accent: "#c14b9b";
        readonly glow: "#ffbfe6";
        readonly surface: {
            readonly light: "#fff1fa";
            readonly dark: "#1a0d1e";
        };
    }, {
        readonly name: "red evening";
        readonly a: "#ffb3a0";
        readonly b: "#a3427e";
        readonly c: "#ffd07a";
        readonly ink: "#330e2e";
        readonly accent: "#b13a5e";
        readonly glow: "#ff9f90";
        readonly surface: {
            readonly light: "#fff0ed";
            readonly dark: "#1c0a15";
        };
    }, {
        readonly name: "sea fog";
        readonly a: "#d5e6e8";
        readonly b: "#7499a8";
        readonly c: "#ff9d6e";
        readonly ink: "#1a2e3a";
        readonly accent: "#3f7386";
        readonly glow: "#bcd8dd";
        readonly surface: {
            readonly light: "#f0f6f7";
            readonly dark: "#0b161b";
        };
    }];
    readonly traits: {
        readonly shape: {
            readonly choices: readonly [0, 1, 2, 3, 4, 5];
            readonly labels: {
                [k: string]: string;
            };
        };
        readonly side: {
            readonly choices: readonly [1, -1];
            readonly labels: {
                readonly 1: "light from the left";
                readonly [-1]: "light from the right";
            };
        };
        readonly wide: {
            readonly range: readonly [0.92, 1.06];
        };
        readonly lobe: {
            readonly range: readonly [0.9, 1.14];
        };
        readonly puff: {
            readonly range: readonly [0.7, 1.25];
        };
        readonly comp: {
            readonly choices: readonly [0, 1, 2, 3, 4, 0];
            readonly labels: {
                readonly 0: "alone";
                readonly 1: "tiny sun";
                readonly 2: "crescent moon";
                readonly 3: "star";
                readonly 4: "kite";
            };
        };
        readonly weather: {
            readonly choices: readonly [0, 0, 1, 2];
            readonly labels: {
                readonly 0: "calm";
                readonly 1: "light snow";
                readonly 2: "piece of rainbow";
            };
        };
        readonly eye: {
            readonly choices: readonly [0, 1, 2, 3];
            readonly labels: {
                readonly 0: "glossy";
                readonly 1: "beads";
                readonly 2: "tall";
                readonly 3: "big";
            };
        };
        readonly eyeSize: {
            readonly range: readonly [0.95, 1.2];
        };
        readonly gap: {
            readonly range: readonly [0.165, 0.235];
        };
        readonly blush: {
            readonly range: readonly [0.5, 1];
        };
    };
    readonly presets: {
        readonly original: {
            readonly palette: "clear day";
            readonly traits: {
                readonly shape: 0;
                readonly side: 1;
                readonly wide: 1;
                readonly lobe: 1;
                readonly puff: 1;
                readonly comp: 0;
                readonly weather: 0;
                readonly eye: 0;
                readonly eyeSize: 1.08;
                readonly gap: 0.2;
                readonly blush: 0.8;
            };
        };
        readonly 'little moon': {
            readonly palette: "night";
            readonly traits: {
                readonly shape: 4;
                readonly side: 1;
                readonly wide: 0.98;
                readonly lobe: 1;
                readonly puff: 0.8;
                readonly comp: 2;
                readonly weather: 0;
                readonly eye: 2;
                readonly eyeSize: 1.05;
                readonly gap: 0.19;
                readonly blush: 0.5;
            };
        };
        readonly thunderhead: {
            readonly palette: "storm";
            readonly traits: {
                readonly shape: 2;
                readonly side: -1;
                readonly wide: 1.02;
                readonly lobe: 1.1;
                readonly puff: 1.25;
                readonly comp: 0;
                readonly weather: 0;
                readonly eye: 1;
                readonly eyeSize: 1.1;
                readonly gap: 0.18;
                readonly blush: 0.5;
            };
        };
        readonly candy: {
            readonly palette: "cotton candy";
            readonly traits: {
                readonly shape: 5;
                readonly side: 1;
                readonly wide: 0.98;
                readonly lobe: 1.12;
                readonly puff: 0.9;
                readonly comp: 0;
                readonly weather: 2;
                readonly eye: 3;
                readonly eyeSize: 1.05;
                readonly gap: 0.22;
                readonly blush: 1;
            };
        };
        readonly breeze: {
            readonly palette: "mint morning";
            readonly traits: {
                readonly shape: 1;
                readonly side: 1;
                readonly wide: 1;
                readonly lobe: 1;
                readonly puff: 1;
                readonly comp: 4;
                readonly weather: 0;
                readonly eye: 0;
                readonly eyeSize: 1;
                readonly gap: 0.23;
                readonly blush: 0.7;
            };
        };
        readonly 'first snow': {
            readonly palette: "lavender dusk";
            readonly traits: {
                readonly shape: 3;
                readonly side: 1;
                readonly wide: 1;
                readonly lobe: 1.05;
                readonly puff: 1.1;
                readonly comp: 0;
                readonly weather: 1;
                readonly eye: 1;
                readonly eyeSize: 1.15;
                readonly gap: 0.21;
                readonly blush: 1;
            };
        };
        readonly dawn: {
            readonly palette: "sunrise";
            readonly traits: {
                readonly shape: 0;
                readonly side: -1;
                readonly wide: 1.04;
                readonly lobe: 0.95;
                readonly puff: 1.2;
                readonly comp: 1;
                readonly weather: 0;
                readonly eye: 2;
                readonly eyeSize: 1.1;
                readonly gap: 0.18;
                readonly blush: 0.9;
            };
        };
    };
    readonly params: {
        readonly size: 1;
        readonly lag: 0;
        readonly wind: 0;
        readonly swell: 0;
        readonly churn: 0;
        readonly flat: 0;
        readonly ear: 0;
        readonly wisp: 0;
        readonly wispA: 0;
        readonly wispB: 0;
        readonly puff: 0;
        readonly focus: 0;
        readonly smile: 0.8;
        readonly storm: 0;
        readonly night: 0;
        readonly warm: 0;
        readonly flash: 0;
        readonly fx: 0;
        readonly orb: 0;
        readonly ox: -0.5;
        readonly oy: 0.4;
        readonly oz: -0.3;
        readonly rays: 0;
        readonly rain: 0;
        readonly drip: 0;
        readonly snow: 0;
        readonly bow: 0;
        readonly bowFull: 0;
        readonly bolt: 0;
        readonly boltY: 0.9;
        readonly beat: 0;
        readonly stars: 0;
        readonly burst: 0;
        readonly kite: 0;
        readonly kx: 0.6;
        readonly ky: 0.6;
    };
    readonly transition: {
        readonly seconds: 0.9;
    };
    readonly poster: {
        readonly thinking: 3.6;
        readonly working: 0.62;
        readonly waiting: 0.62;
        readonly done: 4;
        readonly failed: 3;
        readonly speaking: 0.7;
    };
    readonly activities: {
        readonly idle: (t: number, c: PoseContext) => {
            [x: string]: number | undefined;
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
        readonly listening: (t: number, c: PoseContext) => {
            tilt: number;
            nod: number;
            y: number;
            size: number;
            ear: number;
            wide: number;
            smile: number;
            x: number;
            kite: number;
            orb: number;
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
        };
        readonly thinking: (t: number, c: PoseContext) => {
            y: number;
            size: number;
            turn: number;
            orb: number;
            ox: number;
            oy: number;
            oz: number;
            storm: number;
            lookX: number;
            lookY: number;
            smile: number;
            nod: number;
            snow: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            mouth?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            squash?: number | undefined;
            tilt?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
        };
        readonly speaking: (t: number, c: PoseContext) => {
            mouth: number;
            puff: number;
            swell: number;
            squash: number;
            tilt: number;
            smile: number;
            dim?: number | undefined;
            glow?: number | undefined;
            joy?: number | undefined;
            lookX?: number | undefined;
            lookY?: number | undefined;
            nod?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
            y?: number | undefined;
        };
        readonly working: (t: number, c: PoseContext) => {
            y: number;
            x: number;
            size: number;
            churn: number;
            storm: number;
            rain: number;
            flash: number;
            fx: number;
            squash: number;
            focus: number;
            open: number;
            lookX: number;
            lookY: number;
            smile: number;
            nod: number;
        };
        readonly waiting: (t: number, c: PoseContext) => {
            size: number;
            y: number;
            swell: number;
            squash: number;
            bolt: number;
            boltY: number;
            beat: number;
            flash: number;
            wide: number;
            lookY: number;
            smile: number;
            mouth: number;
            churn: number;
            tilt: number;
        };
        readonly done: (t: number, c: PoseContext) => {
            size: number;
            y: number;
            squash: number;
            swell: number;
            rain: number;
            bow: number;
            bowFull: number;
            joy: number;
            smile: number;
            warm: number;
            glow: number;
            orb: number;
            ox: number;
            oy: number;
            oz: number;
            rays: number;
            dim?: number | undefined;
            lookX?: number | undefined;
            lookY?: number | undefined;
            mouth?: number | undefined;
            nod?: number | undefined;
            open?: number | undefined;
            rest?: number | undefined;
            tilt?: number | undefined;
            turn?: number | undefined;
            wide?: number | undefined;
            wink?: number | undefined;
            worry?: number | undefined;
            x?: number | undefined;
        };
        readonly failed: (t: number, c: PoseContext) => {
            size: number;
            y: number;
            flat: number;
            squash: number;
            dim: number;
            storm: number;
            drip: number;
            worry: number;
            lookY: number;
            smile: number;
            open: number;
            nod: number;
        };
    };
    readonly feelings: {
        readonly happy: (t: number, { time }: PoseContext) => {
            joy: number;
            warm: number;
            glow: number;
            swell: number;
            squash: number;
            tilt: number;
            smile: number;
        };
        readonly curious: (t: number, { time, traits }: PoseContext) => {
            tilt: number;
            wide: number;
            ear: number;
            lookX: number;
            lookY: number;
            smile: number;
            squash: number;
        };
        readonly worried: (t: number, { time }: PoseContext) => {
            worry: number;
            size: number;
            dim: number;
            wind: number;
            x: number;
            lookX: number;
            lookY: number;
            smile: number;
            drip: number;
        };
        readonly surprised: (t: number) => {
            wide: number;
            mouth: number;
            smile: number;
            swell: number;
            squash: number;
            y: number;
            size: number;
        };
        readonly sleepy: (t: number, { time }: PoseContext) => {
            rest: number;
            night: number;
            stars: number;
            squash: number;
            y: number;
            tilt: number;
            smile: number;
            rain: number;
        };
    };
    readonly gestures: {
        readonly nod: {
            readonly seconds: 1.2;
            readonly pose: (k: number) => {
                nod: number;
                y: number;
                squash: number;
                lookY: number;
            };
        };
        readonly wave: {
            readonly seconds: 2;
            readonly pose: (k: number) => {
                wisp: number;
                wispA: number;
                wispB: number;
                tilt: number;
                joy: number;
                x: number;
            };
        };
        readonly celebrate: {
            readonly seconds: 2.2;
            readonly pose: (k: number) => {
                y: number;
                swell: number;
                squash: number;
                tilt: number;
                burst: number;
                size: number;
                joy: number;
                warm: number;
                glow: number;
            };
        };
    };
    readonly still: ({ colors: { a, b, c, ink }, traits: t, activity: act, feeling, tiny, uid }: import("..").StillInput) => string;
};
export default nube;
