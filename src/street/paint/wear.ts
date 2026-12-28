// @ts-nocheck
import { clamp, noiseOf3, noiseOf4, smoothstep } from './noise.ts';

export const rgb = [214, 213, 205];
export const rgb2 = [222, 168, 44];
export const rgb3 = [84, 118, 89];
export const rgb4 = [146, 70, 58];
export const gone = (e, t) => smoothstep(0.42, 0.56, noiseOf4(e, t, 210, 7));
export function makeWear(rgb, { more = 0, tread, strength = 0.94, gone } = {}) {
  return {
    rgb,
    wear: (e, r) => clamp(noiseOf3(e, r) + more + (tread ? tread(e, r) * 0.36 : 0), 0.06, 0.95),
    strength: (e, t) => strength * (1 - 0.25 * noiseOf3(e, t)) * (gone ? 1 - gone(e, t) : 1),
  };
}
