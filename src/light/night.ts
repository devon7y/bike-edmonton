// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import './daylight.ts';
import { scatterOf12 } from '../sky/scatter.ts';

const nightNumber = 1.4;
const nightNumber2 = 0.5;
const nightNumber3 = Math.PI / 180;
const smoothstep = (from, to, value) => {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
};
const nightList = [0, 0, 0];
export const vector3 = new Vector3(0.46, 0.66, 0.59).normalize();
export const nightOf = (sunDir) => 1 - smoothstep(-6, 2.5, Math.asin(sunDir.y) / nightNumber3);
export function nightOf2(sunDir, sunColour) {
  const [n, r, i] = scatterOf12(10, sunDir.y, nightList);
  const a = 0.2126 * n + 0.7152 * r + 0.0722 * i;
  const o = nightNumber2 * smoothstep(0.1, 0.36, sunDir.y);
  const fn = (e) => (e + (a - e) * o) * nightNumber;
  return sunColour.setRGB(fn(n), fn(r), fn(i));
}
export function nightOf3(sunDir, color) {
  const smoothstep2 = smoothstep(-0.03, -0.14, sunDir.y) * 0.065;
  return color.setRGB(smoothstep2 * 0.66, smoothstep2 * 0.82, smoothstep2 * 1.15);
}
