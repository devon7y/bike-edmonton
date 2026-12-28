// @ts-nocheck
import { Fn, If, float, int, ivec2, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { Matrix4, Vector2 } from 'three/webgpu';
import { Pass, same, same2, same3, same4 } from './pass.ts';

const betweenNumber = 3;
const betweenNumber2 = 3;
const betweenNumber3 = 1000000;
const betweenNumber4 = 0.022;
export class Carry {
  back = uniform(new Matrix4());
  lens = uniform(new Vector2(1, 1));
  its = uniform(new Vector2(1, 1));
  since = uniform(0);
  view = new Matrix4();
  step = new Matrix4();
  colour;
  marks;
  moves;
  pass;
  constructor(texture2, picture, velocity, carried) {
    this.colour = texture(texture2);
    this.marks = texture(picture);
    this.moves = texture(velocity);
    this.pass = new Pass(
      'post.between',
      Fn(() => {
        const same5 = same2(uv()).toVar();
        const same6 = same2(vec2(this.marks.size(int(0)))).toVar();
        const vec3_2 = vec3(vec2(same5.x.mul(2).sub(1), same5.y.mul(-2).add(1)).mul(this.lens), -1).toVar();
        const same7 = same3(same4(this.back.mul(vec4(vec3_2, 0))).xyz).toVar();
        const same8 = same3(same4(this.back.mul(vec4(0, 0, 0, 1))).xyz).toVar();
        const fn = (e) => same(same4(this.marks.load(ivec2(e.mul(same6).clamp(vec2(0), same6.sub(1))))).a);
        const fn2 = (e) => {
          const t = fn(e).toVar();
          return same(t.lessThan(-3).select(t.negate(), t));
        };
        const fn3 = (e) =>
          same2(
            same4(this.moves.sample(e).level(int(0)))
              .xy.mul(vec2(0.5, -0.5))
              .mul(this.since),
          );
        const fn4 = (e) => {
          const t = e.add(same8.z).div(same7.z.negate().max(0.05)).max(0.02);
          const same = same3(same7.mul(t).add(same8));
          return same2(same.xy.div(same.z.negate().max(0.02)).div(this.its).mul(vec2(0.5, -0.5)).add(0.5));
        };
        const l = fn(same5).toVar();
        const same9 = same2(same5).toVar();
        const float2 = float(betweenNumber3).toVar();
        const float3 = float(betweenNumber3).toVar();
        const float4 = float(0).toVar();
        const list = [];
        const fn5 = (n) => {
          const slope = fn(n).toVar();
          list.push(slope);
          If(slope.lessThan(-1.3), () => {
            const same = same2(same5.sub(fn3(n))).toVar();
            const i = fn(same).toVar();
            If(
              i
                .lessThan(-1.3)
                .and(i.negate().lessThan(float2))
                .and(fn3(same).sub(fn3(n)).mul(same6).length().lessThan(3)),
              () => {
                float2.assign(i.negate());
                same9.assign(same);
              },
            );
          });
          If(slope.greaterThan(0).or(slope.lessThan(-3)), () => {
            float3.assign(float3.min(slope.abs()));
            float4.assign(float4.max(slope.abs()));
          });
        };
        fn5(same5);
        for (const [n, r] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          fn5(same2(same5.add(vec2(same6.y.div(same6.x).mul(betweenNumber4 * n), betweenNumber4 * r))));
        }
        const fn6 = (n, r) => fn(same2(same5.add(vec2(n, r).div(same6)))).lessThan(0);
        If(
          float2
            .greaterThan(999999)
            .and(l.lessThan(0))
            .and(l.greaterThan(-3))
            .and(fn(same2(same5.sub(fn3(same5)))).lessThan(0))
            .and(fn6(3, 3))
            .and(fn6(-3, 3))
            .and(fn6(3, -3))
            .and(fn6(-3, -3)),
          () => {
            float2.assign(l.negate());
          },
        );
        const same10 = same2(same5).toVar();
        const float5 = float(0).toVar();
        const fn7 = (xyz) => {
          const xyz2 = xyz.toVar();
          same10.assign(fn4(same(xyz2)));
          for (let i = 0; i < betweenNumber; i++) {
            const e = fn2(same2(same10)).toVar();
            If(e.greaterThan(0), () => {
              xyz2.assign(e);
              same10.assign(fn4(same(xyz2)));
            });
          }
          const n = fn2(same2(same10));
          float5.assign(
            n
              .greaterThan(0)
              .and(n.sub(xyz2).abs().lessThan(xyz2.mul(0.05).add(0.02)))
              .select(n, float(0)),
          );
        };
        float4.assign(float4.lessThan(0.01).select(float(1.5), float4));
        fn7(same(float3.min(float4)));
        If(float5.lessThanEqual(0).and(l.greaterThan(0)), () => {
          fn7(l);
        });
        If(float5.lessThanEqual(0), () => {
          fn7(same(float4));
        });
        const fn8 = (e, n) => fn2(same2(same10.add(vec2(e, n).div(same6))));
        If(fn8(2, 2).min(fn8(-2, 2)).min(fn8(2, -2)).min(fn8(-2, -2)).lessThan(0), () => {
          float5.assign(0);
        });
        const x = list.reduce(
          (sum, t) =>
            same(
              sum.add(
                t
                  .greaterThan(0)
                  .and(t.lessThan(float4.mul(0.5)))
                  .select(float(1), float(0)),
              ),
            ),
          same(float(0)),
        );
        If(float5.lessThanEqual(0).and(l.greaterThan(0)).and(x.greaterThan(1.5)), () => {
          const same = same2(fn4(l)).toVar();
          const t = fn2(same2(same));
          If(t.greaterThan(0), () => {
            same10.assign(same);
            float5.assign(t);
          });
        });
        const vec4_2 = vec4(0).toVar();
        If(float5.lessThanEqual(0), () => {
          const same5 = same2(fn4(same(float4))).toVar();
          for (const [n, r] of [
            [0, 1],
            [1, 0],
            [-1, 0],
            [0, -1],
            [0.7, 0.7],
            [-0.7, 0.7],
          ]) {
            const float2 = float(0).toVar();
            for (const a of [1, 2, 4]) {
              If(float2.lessThan(0.5), () => {
                const fn = (i) =>
                  same2(
                    same5.add(vec2(same6.y.div(same6.x).mul(betweenNumber4 * a * i * n), betweenNumber4 * a * i * r)),
                  );
                const same = same2(fn(1.4)).toVar();
                If(
                  fn2(fn(1))
                    .greaterThan(float4.mul(0.5))
                    .and(fn2(same).greaterThan(float4.mul(0.5)))
                    .and(same.x.min(same.y).greaterThan(0))
                    .and(same.x.max(same.y).lessThan(1)),
                  () => {
                    float2.assign(1);
                    vec4_2.addAssign(
                      vec4(same3(same4(this.colour.sample(same).level(int(0))).rgb), 1).mul(1 / (a * a)),
                    );
                  },
                );
              });
            }
          }
        });
        If(float2.lessThan(float5.greaterThan(0).select(float5.add(0.3), float(999999))), () => {
          same10.assign(same9);
          vec4_2.assign(vec4(0));
        });
        If(l.lessThan(0).and(l.greaterThan(-1.3)), () => {
          same10.assign(same5);
          vec4_2.assign(vec4(0));
        });
        const same11 = same10.sub(same5).toVar();
        const shown = same11.greaterThan(vec2(0)).select(vec2(1).sub(same5), same5);
        const same12 = same3(
          same4(
            this.colour.sample(
              same2(same5.add(same11.mul(shown.div(same11.abs().mul(betweenNumber2).max(0.00001)).min(1)))),
            ),
          ).rgb,
        );
        return vec4(vec4_2.w.greaterThan(0).select(vec4_2.rgb.div(vec4_2.w.max(0.01)), same12), 1);
      })(),
      carried,
    );
  }
  keep(camera, value) {
    const elements = camera.projectionMatrix.elements;
    this.its.value.set(1 / elements[0], 1 / elements[5]);
    this.view.copy(camera.matrixWorldInverse);
    this.marks.value = value;
  }
  moved(camera) {
    const elements = this.step.multiplyMatrices(this.view, camera.matrixWorld).elements;
    return (
      Math.hypot(elements[12], elements[13], elements[14]) > 0.008 ||
      Math.hypot(elements[8], elements[9], elements[4]) > 0.002
    );
  }
  stands = false;
  asked = false;
  ready(e) {
    if (!this.asked) {
      this.asked = true;
      this.pass.make(e).then(() => {
        this.stands = true;
      });
    }
    return this.stands;
  }
  draw(e, camera, value) {
    this.back.value.multiplyMatrices(this.view, camera.matrixWorld);
    const elements = camera.projectionMatrix.elements;
    this.lens.value.set(1 / elements[0], 1 / elements[5]);
    this.since.value = value;
    this.pass.draw(e);
  }
}
