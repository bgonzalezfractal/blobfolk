export type RGB = [number, number, number];
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function toRgb(hex: string): RGB {
  let h = hex.replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255 || 0) as RGB;
}
export function toHex(rgb: readonly number[]): string {
  return `#${rgb.slice(0, 3).map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join('')}`;
}
/** Mixes two `#rrggbb` colours. `k` 0 gives the first. */
export function mix(a: string, b: string, k: number): string {
  const x = toRgb(a), y = toRgb(b);
  return toHex(x.map((v, i) => v + (y[i]! - v) * k));
}
/** Turns the hue by some degrees, keeping lightness close. */
export function rotateHue(hex: string, degrees: number): string {
  const [r, g, b] = toRgb(hex), a = (degrees * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return toHex([
    r * (0.213 + c * 0.787 - s * 0.213) + g * (0.715 - c * 0.715 - s * 0.715) + b * (0.072 - c * 0.072 + s * 0.928),
    r * (0.213 - c * 0.213 + s * 0.143) + g * (0.715 + c * 0.285 + s * 0.14) + b * (0.072 - c * 0.072 - s * 0.283),
    r * (0.213 - c * 0.213 - s * 0.787) + g * (0.715 - c * 0.715 + s * 0.715) + b * (0.072 + c * 0.928 + s * 0.072),
  ]);
}
