// @ts-nocheck
import { float, uniform, vec2, vec3, vec4 } from 'three/tsl';
import { Matrix4, Vector2 } from 'three/webgpu';
import { same, same2, same3, same4 } from './pass.ts';

export const sizesNumber = 65000;
export class Sizes {
  jitter = uniform(new Vector2());
  drawn = uniform(new Vector2(1, 1));
  shown = uniform(new Vector2(1, 1));
  back = uniform(new Matrix4());
  lens = uniform(new Vector2());
  known = uniform(0);
  missed = uniform(0.1);
  webgpu;
  constructor(webgpu) {
    this.webgpu = webgpu;
  }
  nearness(e) {
    return this.webgpu ? e : same(e.oneMinus());
  }
  metres(e) {
    const same2 = this.webgpu ? e : same(e.oneMinus().mul(2).sub(1));
    return same(
      e
        .lessThanEqual(0)
        .select(float(sizesNumber), this.lens.y.abs().div(same2.add(this.lens.x).abs().max(1e-7)).min(sizesNumber)),
    );
  }
  was(e, t) {
    return this.then(e, this.webgpu ? t : same(t.oneMinus().mul(2).sub(1)));
  }
  wasAt(e, t) {
    return this.then(e, same(this.lens.y.div(t).sub(this.lens.x)));
  }
  then(e, t) {
    const same = same4(this.back.mul(vec4(e, t, 1))).toVar();
    return same3(vec3(same.xy.div(same.w).mul(vec2(0.5, -0.5)).add(0.5), same.w));
  }
}
export const sizesOf = (same) => same2(vec2(same.x.mul(2).sub(1), same.y.mul(-2).add(1)));
