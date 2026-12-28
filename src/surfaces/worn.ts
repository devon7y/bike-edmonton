// @ts-nocheck
import { Color, SRGBColorSpace } from 'three/webgpu';
import { buffer as buffer2, renderGroup } from 'three/tsl';
import { names, wallsValue } from './walls.ts';

const color = new Color();
const listWorn = (rgb, rough) => {
  color.setRGB(rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, SRGBColorSpace);
  return [color.r, color.g, color.b, rough];
};
const wornList = [
  (bus) => listWorn(bus.rgb, bus.rough),
  (smear) => [smear.metal, smear.relief, smear.dirt, smear.porous],
  (e) =>
    e.cols ? [1 / e.w, 1 / e.h, e.cols, e.rows] : [1 / e.w, 1 / e.h, -(e.snap?.[0] ?? 4096), -(e.snap?.[1] ?? 4096)],
  (e) => [names.indexOf(e.layer), +!!e.level, e.step, e.vary],
  (e) => listWorn(e.joint, e.rgb[0] > 245 ? 1 : 0.3),
  (ears) => listWorn(ears.under, ears.flakes),
];
const wornArray = new Float32Array(wallsValue.length * wornList.length * 4);
wallsValue.forEach((e, index) =>
  wornList.forEach((fn, index2) => wornArray.set(fn(e), (index * wornList.length + index2) * 4)),
);
const buffer = buffer2(wornArray, 'vec4', wallsValue.length * wornList.length);
buffer.setGroup(renderGroup);
const makeWorn = (e) => (t) => buffer.element(t.mul(wornList.length).add(e));
export const wornValue = makeWorn(0);
export const wornValue2 = makeWorn(1);
export const wornValue3 = makeWorn(2);
export const wornValue4 = makeWorn(3);
export const wornValue5 = makeWorn(4);
export const wornValue6 = makeWorn(5);
