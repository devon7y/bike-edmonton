// @ts-nocheck
import { Fn, float, floor, fract, screenCoordinate, uniform, vec2 } from 'three/tsl';

export const swizzlesValue = uniform(0);
export const xyz = Fn(() => {
  const floor2 = floor(screenCoordinate.xy).add(swizzlesValue.mul(5.593059));
  return fract(float(52.9829189).mul(fract(floor2.dot(vec2(0.06711056, 0.00583715)))));
})();
