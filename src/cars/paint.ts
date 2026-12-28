// @ts-nocheck
import { cos, floor, sin, step, vec3 } from 'three/tsl';
import { out } from '../core/shader-text.ts';

export const paintOf = (w) => floor(w.div(Math.PI * 2));
export function paintOf2(vec3_2, w) {
  const mod = paintOf(w).mod(out.steps);
  const mod2 = mod.sub(step(out.steps / 2, mod).mul(out.steps)).mul(out.step);
  const sin2 = sin(mod2);
  const cos2 = cos(mod2);
  return vec3(vec3_2.x, vec3_2.y.mul(cos2).sub(vec3_2.z.mul(sin2)), vec3_2.y.mul(sin2).add(vec3_2.z.mul(cos2)));
}
