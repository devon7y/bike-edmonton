// @ts-nocheck
import { FloatType, NearestFilter, RenderTarget } from 'three/webgpu';
import { Fn, Loop, float, luminance, mix, texture, uniform, vec2, vec4 } from 'three/tsl';
import { Pass, same, same4 } from './pass.ts';

const meterNumber = 24;
const meterNumber2 = 14;
const meterNumber3 = -3.2;
const meterNumber4 = 0.95;
const meterNumber5 = 0.45;
const meterNumber6 = -6.8;
const meterNumber7 = -9.5;
const meterNumber8 = 0.5;
const meterNumber9 = -1.6;
const meterNumber10 = 6;
const meterNumber11 = 1.8;
const meterNumber12 = 3;
const meterNumber13 = 0.9;
const meterNumber14 = 0.45;
const settle = 5;
export class Value {
  cells = [0, 1].map((e) => {
    const renderTarget = new RenderTarget(1, 1, {
      depthBuffer: false,
      type: FloatType,
      minFilter: NearestFilter,
      magFilter: NearestFilter,
    });
    renderTarget.texture.name = 'post.meter' + e;
    return renderTarget;
  });
  pass;
  now;
  was;
  time = uniform(0);
  trim = uniform(0);
  dark = uniform(0);
  turn = 0;
  settle = settle;
  key;
  constructor(small, key) {
    this.key = key;
    this.now = texture(this.cells[0].texture);
    this.was = texture(this.cells[0].texture);
    this.pass = new Pass('post.meter', this.shader(texture(small)));
  }
  exposure = same(Fn(() => same(same4(this.reading()).x).exp2())());
  reading() {
    return this.now.sample(vec2(0.5)).level(float(0));
  }
  snap() {
    this.settle = settle;
  }
  draw(e, t) {
    this.time.value = this.settle === settle ? -2 : this.settle > 0 ? -1 : t;
    if (this.settle > 0) {
      this.settle--;
    }
    this.was.value = this.cells[this.turn].texture;
    this.turn ^= 1;
    this.pass.draw(e, this.cells[this.turn]);
    this.now.value = this.cells[this.turn].texture;
  }
  shader(before) {
    return Fn(() => {
      const same = same4(this.was.sample(vec2(0.5)).level(float(0))).toVar();
      const float2 = float(0).toVar();
      const float3 = float(0).toVar();
      const float4 = float(0).toVar();
      const lessThanEqual = this.time.lessThan(0).toVar();
      Loop(336, ({ i }) => {
        const float5 = float(i);
        const s = float5.div(meterNumber).floor();
        const points = float5.sub(s.mul(meterNumber)).add(0.5).div(meterNumber);
        const points2 = s.add(0.5).div(meterNumber2);
        const log2 = luminance(same4(before.sample(vec2(points, points2)).level(float(0))).rgb)
          .max(0.00002)
          .log2()
          .toVar();
        float4.addAssign(log2);
        const points3 = points.sub(0.5).mul(1.5);
        const points4 = points2.sub(0.56).mul(2.4);
        const exp = points3.mul(points3).add(points4.mul(points4)).negate().exp().add(0.1).toVar();
        const m = this.time
          .lessThan(-1.5)
          .select(log2.clamp(-14, 1), log2.clamp(same.y.sub(meterNumber12), same.y.add(meterNumber11)));
        float2.addAssign(m.mul(exp));
        float3.addAssign(exp);
      });
      const o = float2.div(float3).toVar();
      const s = o
        .greaterThan(meterNumber3)
        .select(
          float(meterNumber5),
          mix(float(meterNumber8), float(meterNumber4), o.smoothstep(meterNumber7, meterNumber6)),
        );
      const c = this.key
        .log2()
        .sub(meterNumber3)
        .sub(o.sub(meterNumber3).mul(s))
        .clamp(meterNumber9, meterNumber10)
        .add(this.trim)
        .add(this.dark)
        .toVar();
      const exp = this.time
        .div(c.lessThan(same.x).select(float(meterNumber14), float(meterNumber13)))
        .negate()
        .exp()
        .oneMinus();
      return lessThanEqual.select(vec4(c, o, 0, 1), vec4(mix(same.x, c, exp), mix(same.y, o, exp), 0, 1));
    })();
  }
}
