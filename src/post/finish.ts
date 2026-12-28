// @ts-nocheck
import {
  Fn,
  float,
  fract,
  luminance,
  mix,
  screenCoordinate,
  screenSize,
  sin,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { same2, same3, same4 } from './pass.ts';

const finishNumber = 900;
const finishList = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [0.7, 0.7],
  [-0.7, 0.7],
  [0.7, -0.7],
  [-0.7, -0.7],
];
export class Finish {
  reach = uniform(1.2);
  rest = uniform(0.4);
  vignette = uniform(0.1);
  grain = uniform(0.012);
  tick = uniform(0);
  shade(e) {
    const texture2 = texture(e);
    return Fn(() => {
      const same = same2(uv()).toVar();
      const same5 = same2(vec2(this.reach).div(screenSize)).toVar();
      const same6 = same3(same4(texture2.sample(same)).rgb).toVar();
      const luminance2 = luminance(same6).toVar();
      const vec2_2 = vec2(0).toVar();
      const vec2_3 = vec2(1).toVar();
      for (const [r, i] of finishList) {
        const deep = luminance(same3(same4(texture2.sample(same.add(same5.mul(vec2(r, i))))).rgb)).toVar();
        vec2_2.y.assign(vec2_2.y.max(deep.min(vec2_2.x)));
        vec2_2.x.assign(vec2_2.x.max(deep));
        vec2_3.y.assign(vec2_3.y.min(deep.max(vec2_3.x)));
        vec2_3.x.assign(vec2_3.x.min(deep));
      }
      const same7 = same3(same6.add(luminance2.clamp(vec2_3.y, vec2_2.y).sub(luminance2).mul(this.rest))).clamp(0, 1);
      const same8 = same.sub(0.5).mul(vec2(screenSize.x.div(screenSize.y), 1));
      const l = same8.dot(same8);
      const same9 = same3(same7.mul(l.mul(this.vignette).oneMinus())).toVar();
      const d = screenSize.y.div(finishNumber).max(1);
      const same10 = same2(screenCoordinate.xy.div(d)).toVar();
      const fn = (e, t) =>
        fract(sin(e.dot(vec2(12.9898, 78.233)).add(this.tick.mul(7.13)).add(t)).mul(43758.5453)).sub(0.5);
      const same11 = same2(same10.floor());
      const same12 = same2(fract(same10));
      const mix2 = mix(
        mix(fn(same11, 0), fn(same2(same11.add(vec2(1, 0))), 0), same12.x),
        mix(fn(same2(same11.add(vec2(0, 1))), 0), fn(same2(same11.add(1)), 0), same12.x),
        same12.y,
      );
      const luminance3 = luminance(same9).toVar();
      const grain = this.grain.mul(luminance3.smoothstep(0.02, 0.25)).mul(float(1.1).sub(luminance3));
      const y = fn(same2(screenCoordinate.xy), 3.3).div(255);
      return vec4(
        same9
          .add(mix2.mul(grain).mul(vec3(2, 2, 2.2)))
          .add(y)
          .clamp(0, 1),
        1,
      );
    })();
  }
}
