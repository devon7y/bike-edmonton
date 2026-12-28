// @ts-nocheck
import { Fn, cameraPosition, exp, float, max, mix, output, positionWorld, uniform, vec3, vec4 } from 'three/tsl';
import { SKY } from '../sky/surroundings.ts';

const fogList = [0.000046, 0.000055, 0.000076];
const fogNumber = 15000;
export const fogValue = uniform(1);
export const fn = Fn(([e]) => {
  const t = e.dot(SKY.sunFlat).mul(0.5).add(0.5).clamp(0, 1);
  const n = t.mul(t);
  const r = n.mul(n);
  return SKY.hazeAcross
    .add(SKY.hazeTowards.mul(n))
    .add(SKY.hazeClose.mul(r.mul(r).mul(r)))
    .max(0);
});
export const fn2 = Fn(([e, t, points]) => {
  const exp2 = exp(max(t, 0).div(-650));
  const exp3 = exp(max(points, 0).div(-650));
  const slope = points.sub(t).div(650);
  const exp4 = exp2.add(exp3).mul(0.5);
  const mix2 = mix(
    exp4,
    exp2.sub(exp3).div(slope.abs().lessThan(0.02).select(float(1), slope)),
    slope.abs().greaterThan(0.02).select(float(1), float(0)),
  );
  return exp(vec3(...fogList).mul(e.mul(e.div(fogNumber).add(1)).mul(mix2).mul(fogValue).negate()));
});
const fn3 = Fn(([e, t]) => {
  const shown = t.sub(cameraPosition).toVar();
  const r = shown.length().toVar();
  const fn3 = fn2(r, cameraPosition.y, t.y).toVar();
  return e.mul(fn3).add(fn(shown.div(max(r, 0.001))).mul(fn3.oneMinus()));
});
export const fogNode = Fn(() => vec4(fn3(output.rgb, positionWorld), output.a))();
