// @ts-nocheck
import { abs, float, floor, fract, max, step, vec2, vec3 } from 'three/tsl';

const packingOf = (x) => step(0, x).mul(2).sub(1);
export const packingOf2 = (float, float2, n) =>
  floor(
    float
      .clamp(0, 1)
      .mul(n - 1)
      .add(0.5),
  )
    .add(float2.clamp(0, 1).mul(0.8).add(0.1))
    .div(n);
export const packingOf3 = (same, t) => floor(same.mul(t)).div(t - 1);
export const packingOf4 = (w, t) => fract(w.mul(t)).sub(0.1).div(0.8).clamp(0, 1);
export function packingOf5(normalView) {
  const t = normalView.xy.div(abs(normalView.x).add(abs(normalView.y)).add(abs(normalView.z)).max(0.00001)).toVar();
  const vec2_2 = vec2(float(1).sub(abs(t.y)).mul(packingOf(t.x)), float(1).sub(abs(t.x)).mul(packingOf(t.y)));
  return normalView.z.lessThan(0).select(vec2_2, t).mul(0.5).add(0.5);
}
export function packingOf6(xy) {
  const xy2 = xy.mul(2).sub(1).toVar();
  const n = float(1).sub(abs(xy2.x)).sub(abs(xy2.y)).toVar();
  const max2 = max(n.negate(), 0).toVar();
  return vec3(xy2.x.sub(packingOf(xy2.x).mul(max2)), xy2.y.sub(packingOf(xy2.y).mul(max2)), n).normalize();
}
export function packingOf7(normalView) {
  const floor2 = floor(packingOf5(normalView).mul(31).add(0.5)).toVar();
  return floor2.x.mul(32).add(floor2.y).add(0.5).div(1024);
}
export function packingOf8(w) {
  const floor2 = floor(w.mul(1024)).toVar();
  const floor3 = floor(floor2.div(32)).toVar();
  return packingOf6(vec2(floor3, floor2.sub(floor3.mul(32))).div(31));
}
