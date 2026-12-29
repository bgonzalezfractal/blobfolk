export type RGB = [number, number, number];
export declare function toRgb(hex: string): RGB;
export declare function toHex(rgb: readonly number[]): string;
/** Mixes two `#rrggbb` colours. `k` 0 gives the first. */
export declare function mix(a: string, b: string, k: number): string;
/** Turns the hue by some degrees, keeping lightness close. */
export declare function rotateHue(hex: string, degrees: number): string;
