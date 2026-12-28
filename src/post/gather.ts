// @ts-nocheck
import { HalfFloatType, Matrix4, RenderTarget } from 'three/webgpu';
import {
  Fn,
  If,
  float,
  int,
  ivec2,
  mix,
  outputStruct,
  property,
  texture,
  uniform,
  uv,
  vec2,
  vec3,
  vec4,
} from 'three/tsl';
import { Pass, same, same2, same3, same4 } from './pass.ts';
import { Sift, siftOf, siftOf2, siftOf3, siftOf4, siftOf5 } from './sift.ts';
import { Near } from './near.ts';
import { Sizes, sizesNumber, sizesOf } from './sizes.ts';

const gatherNumber = 18;
const gatherNumber2 = 1024;
const gatherNumber3 = 3;
const gatherNumber4 = 0.4;
const gatherNumber5 = 90;
const gatherNumber6 = 3;
const gatherNumber7 = 0.1;
const gatherNumber8 = 3;
const gatherNumber9 = 0.85;
const gatherNumber10 = 0.6;
const gatherNumber11 = 1;
const gatherNumber12 = 30;
const gatherNumber13 = 1.1;
const gatherNumber14 = 3;
const gatherNumber15 = 0.09;
const gatherNumber16 = 9;
const halton = (index, base) => {
  let sum = 0;
  for (let share = 1 / base; index > 0; index = Math.floor(index / base), share /= base) {
    sum += (index % base) * share;
  }
  return sum;
};
export class Gather {
  pictures = [0, 1].map(
    () =>
      new RenderTarget(1, 1, {
        count: 2,
        depthBuffer: false,
        type: HalfFloatType,
      }),
  );
  before;
  memory;
  pass;
  sizes;
  sift;
  near;
  tune = {
    tight: uniform(gatherNumber3),
    spread: uniform(gatherNumber4),
    round: uniform(gatherNumber),
    steady: uniform(gatherNumber5),
    passing: uniform(gatherNumber6),
    fuzz: uniform(gatherNumber10),
    doubt: uniform(gatherNumber11),
    ring: uniform(1),
    brisk: uniform(1),
    calm: uniform(2),
    crisp: uniform(gatherNumber9),
    room: uniform(gatherNumber13),
    swing: uniform(gatherNumber14),
  };
  tight = uniform(gatherNumber3);
  held = uniform(0);
  turned = new Matrix4();
  turn = 0;
  frame = 0;
  heldFor = 0;
  constructor(e, same, webgpu) {
    for (const [index, picture] of this.pictures.entries()) {
      picture.textures[0].name = 'post.picture' + index;
      picture.textures[1].name = 'post.memory' + index;
    }
    this.before = texture(this.pictures[0].textures[0]);
    this.memory = texture(this.pictures[0].textures[1]);
    this.sizes = new Sizes(webgpu);
    this.sift = new Sift(e, same, this.sizes, this.tune.room);
    this.near = new Near(this.sift, this.sizes);
    this.pass = new Pass('post.gather', this.shader(same));
  }
  get picture() {
    return this.target.textures[0];
  }
  get target() {
    return this.pictures[this.turn];
  }
  get given() {
    return this.sizes;
  }
  resize(e, t) {
    for (const picture of this.pictures) {
      picture.setSize(e, t);
    }
    this.sizes.shown.value.set(e, t);
    this.forget();
  }
  forget() {
    this.sizes.known.value = 0;
  }
  hold(e) {
    this.heldFor = e ? this.heldFor + 1 : 0;
    this.held.value = this.heldFor;
  }
  shake(camera, t, n) {
    const { shown, drawn, jitter, missed } = this.sizes;
    const s = (shown.value.x * shown.value.y) / (t * n);
    const heldFor = this.heldFor
      ? this.heldFor % gatherNumber2
      : this.frame++ % Math.round(this.tune.round.value * Math.min(4, s));
    const halton2 = halton(heldFor + 1, 2) - 0.5;
    const halton3 = halton(heldFor + 1, 3) - 0.5;
    const elements = camera.projectionMatrix.elements;
    drawn.value.set(t, n);
    missed.value = 1 / (gatherNumber16 * s);
    this.tight.value = this.tune.tight.value / s ** (this.tune.spread.value / 2);
    jitter.value.set(halton2, halton3);
    elements[8] += (2 * halton2) / t;
    elements[9] -= (2 * halton3) / n;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  draw(e, camera, n, r) {
    const elements = camera.projectionMatrix.elements;
    const { lens, back, known } = this.sizes;
    lens.value.set(elements[10], elements[14]);
    back.value.multiplyMatrices(r, this.turned.copy(n).invert());
    this.before.value = this.pictures[this.turn].textures[0];
    this.memory.value = this.pictures[this.turn].textures[1];
    this.turn ^= 1;
    this.sift.draw(e);
    this.near.draw(e);
    this.pass.draw(e, this.pictures[this.turn]);
    known.value = 1;
  }
  shader(xyz) {
    const { drawn, shown, jitter, known, missed } = this.sizes;
    const sizes = this.sizes;
    const { before, memory } = this;
    const texture2 = texture(this.sift.colour);
    const texture3 = texture(this.sift.box);
    const texture4 = texture(this.sift.way);
    const fn = (e, t = 0, r = 0) => same(same4(before.load(siftOf5(same2(e.mul(shown).add(vec2(t, r))), shown))).a);
    const property2 = property('vec4', 'postNotebook');
    const m = Fn(() => {
      const xyz2 = xyz.toVar();
      const same5 = same2(uv()).toVar();
      const g = sizesOf(same5).toVar();
      const same6 = same5.mul(drawn).toVar();
      const v = shown.div(drawn).toVar();
      const same7 = same2(same6.sub(jitter).floor()).toVar();
      const b = siftOf5(same7, drawn).toVar();
      const same8 = same2(same6.sub(jitter).sub(0.5).floor()).toVar();
      const vec3_2 = vec3(0).toVar();
      const float2 = float(0).toVar();
      const deep = float(0).toVar();
      const vec3_3 = vec3(0).toVar();
      const E = same6.sub(jitter).sub(0.5).sub(same8).toVar();
      for (let i = 0; i < 2; i++) {
        for (let i2 = 0; i2 < 2; i2++) {
          const same = same3(same4(texture2.load(siftOf5(same2(same8.add(vec2(i2, i))), drawn))).xyz).toVar();
          const a = same8
            .add(vec2(i2 + 0.5, i + 0.5))
            .add(jitter)
            .sub(same6)
            .mul(v);
          const exp = a.dot(a).toVar().mul(this.tight).negate().exp().toVar();
          const x = (i2 ? E.x : E.x.oneMinus()).mul(i ? E.y : E.y.oneMinus());
          vec3_3.addAssign(same.mul(x));
          vec3_2.addAssign(same.mul(exp));
          float2.addAssign(exp);
          deep.assign(deep.max(exp));
        }
      }
      const D = vec3_2.div(float2.max(0.0001)).toVar();
      const vec3_4 = vec3_3;
      const same9 = same4(texture4.load(b)).toVar();
      const vec2_2 = vec2(0).toVar();
      const float3 = float(0).toVar();
      const float4 = float(0).toVar();
      const lessThanEqual = same9.w.lessThan(0).toVar();
      If(lessThanEqual, () => {
        const vec2_3 = vec2(0).toVar();
        const float2 = float(0).toVar();
        for (let i = 0; i < 2; i++) {
          for (let i2 = 0; i2 < 2; i2++) {
            const same = same4(texture4.load(siftOf5(same2(same8.add(vec2(i2, i))), drawn))).toVar();
            const o = same.w.sub(same9.w).abs().lessThan(same9.w.mul(-0.04)).select(float(1), float(0));
            const s = (i2 ? E.x : E.x.oneMinus())
              .mul(i ? E.y : E.y.oneMinus())
              .mul(o)
              .toVar();
            vec2_3.addAssign(same.xy.mul(s));
            float2.addAssign(s);
          }
        }
        vec2_2.assign(same5.sub(float2.greaterThan(0.01).select(vec2_3.div(float2.max(0.01)), same9.xy)));
        float3.assign(same9.w.negate());
        float4.assign(same9.z.abs());
      }).Else(() => {
        const same = same6.sub(same7.add(0.5).add(jitter));
        const t = same9.x
          .lessThanEqual(0)
          .select(float(0), same9.x.add(same9.y.mul(same.x)).add(same9.z.mul(same.y)).max(1e-9))
          .toVar();
        const was = sizes.was(g, t).toVar();
        vec2_2.assign(was.xy);
        float3.assign(sizes.metres(t));
        float4.assign(float3.mul(was.z).min(sizesNumber));
      });
      const float5 = float(0).toVar();
      const slope = fn(vec2_2).mul(known).toVar();
      const same10 = same4(this.near.found.load(ivec2(same7.clamp(vec2(0), drawn.sub(1)).div(4).floor()))).toVar();
      const x = same10.x;
      const fn2 = (e) => {
        const wasAt = sizes.wasAt(g, e).toVar();
        const r = fn(same2(wasAt.xy)).toVar();
        const z = wasAt.z.mul(e).toVar();
        If(r.greaterThan(0).and(r.sub(z).abs().lessThan(z.mul(0.2))), () => {
          const t = e.mul(r).div(z).toVar();
          const wasAt = sizes.wasAt(g, t).toVar();
          const z2 = wasAt.z.mul(t).toVar();
          const d = fn(same2(wasAt.xy)).toVar();
          const same3 = same(same4(memory.sample(wasAt.xy).level(int(0))).w.min(1)).toVar();
          If(
            d
              .greaterThan(0)
              .and(d.sub(z2).abs().lessThan(z2.mul(0.015)))
              .and(same3.greaterThan(missed)),
            () => {
              const x = v.x.mul(1.5).add(1.5).toVar();
              const r = z2.mul(1.05).add(0.05).toVar();
              const fn = (e, t) => {
                const i = siftOf5(same2(wasAt.xy.mul(shown).add(vec2(e, t))), shown).toVar();
                return same(
                  same(same4(before.load(i)).a)
                    .abs()
                    .greaterThan(r)
                    .select(
                      float(1),
                      same(same4(memory.load(i)).w)
                        .lessThan(0.95)
                        .select(float(0), float(-1)),
                    ),
                ).toVar();
              };
              const a = fn(x, 0);
              const o = fn(x.negate(), 0);
              const f = fn(0, x);
              const m = fn(0, x.negate());
              const maskShadowNode = a.mul(o).min(f.mul(m)).lessThan(-0.5);
              const _ = a.min(o).max(f.min(m)).greaterThan(-0.5);
              If(same5.sub(wasAt.xy).mul(shown).length().lessThan(0.3).or(_.and(maskShadowNode.not())), () => {
                float5.assign(same3);
                vec2_2.assign(wasAt.xy);
                float3.assign(t);
                float4.assign(z2);
                lessThanEqual.assign(false);
                slope.assign(d);
              });
            },
          );
        });
      };
      If(x.lessThan(float3.mul(0.93).sub(0.05)).and(known.greaterThan(0.5)), () => {
        fn2(x);
      });
      If(
        float5
          .lessThanEqual(0)
          .and(slope.greaterThan(0.05))
          .and(slope.lessThan(float4.mul(0.93).sub(0.05))),
        () => {
          fn2(same(slope));
        },
      );
      const lessThanEqual2 = float5.greaterThan(0).toVar();
      const ne = same5.sub(vec2_2).mul(shown).toVar().length().toVar();
      const maskShadowNode = same9.w.greaterThan(0).and(same9.w.floor().equal(2)).toVar();
      const ie = same9.w
        .greaterThan(0)
        .and(same9.w.fract().sub(0.25).abs().lessThan(0.1))
        .and(maskShadowNode.not())
        .and(ne.greaterThan(0.3));
      const same11 = same4(memory.sample(vec2_2).level(int(0)))
        .mul(known)
        .toVar();
      const oe = same11.w.sub(1).max(0).toVar();
      const float6 = float4.mul(0.9).sub(0.15).toVar();
      const float7 = float(0).toVar();
      const deep2 = slope.abs().toVar();
      If(deep2.lessThan(float6), () => {
        const x = v.x.mul(1.5).add(1.5).toVar();
        const fn2 = (e, t) => fn(vec2_2, e, t).abs().greaterThan(float6);
        const r = fn2(x.negate(), 0)
          .and(fn2(x, 0))
          .or(fn2(0, x.negate()).and(fn2(0, x)));
        const i = sizes
          .wasAt(g, same(deep2.max(0.05)))
          .xy.sub(vec2_2)
          .mul(shown)
          .length();
        float7.assign(r.or(oe.greaterThan(0.012)).and(slope.greaterThan(0)).select(i.smoothstep(0.4, 1.2), float(1)));
      });
      If(same10.z.greaterThan(0), () => {
        const float = float4.mul(0.98).sub(0.04).toVar();
        const fn2 = (t, n) => {
          const r = fn(vec2_2, t, n).toVar();
          return r.lessThan(0).and(r.negate().lessThan(float));
        };
        If(fn2(0, 0).or(fn2(-1.6, -1.6)).or(fn2(1.6, -1.6)).or(fn2(-1.6, 1.6)).or(fn2(1.6, 1.6)), () => {
          float7.assign(1);
        });
      });
      const ue = vec2_2.sub(0.5).abs();
      const de = ue.x.max(ue.y).lessThan(0.5).select(float(1), float(0)).mul(float7.oneMinus()).mul(known).toVar();
      const vec2_3 = vec2_2.mul(shown).toVar();
      const pe = vec2_3.sub(0.5).floor().add(0.5).toVar();
      const R = vec2(1).div(shown);
      const vec2_4 = vec2_3.sub(pe).toVar();
      const same12 = same2(vec2_4.oneMinus()).toVar();
      const crisp = this.tune.crisp;
      const vec2_5 = vec2_4.mul(same12).mul(crisp.negate()).toVar();
      const _e = vec2_5.mul(same12).toVar();
      const ve = vec2_5.mul(vec2_4).toVar();
      const same13 = same2(float(1).sub(_e).sub(ve)).toVar();
      const same14 = same2(
        same12
          .mul(same12)
          .mul(same12.mul(float(2).sub(crisp)).sub(float(3).sub(crisp)))
          .add(1),
      );
      const be = pe.add(same14.div(same13)).mul(R).toVar();
      const xe = pe.sub(1).mul(R).toVar();
      const Se = pe.add(2).mul(R).toVar();
      const vec3_5 = vec3(0).toVar();
      const float8 = float(0).toVar();
      const vec3_6 = vec3(1000).toVar();
      const deep3 = vec3(-1000).toVar();
      const fn3 = (e, t, n) => {
        const r = siftOf3(siftOf(same3(same4(before.sample(vec2(e, t)).level(int(0))).rgb.max(0)), xyz2)).toVar();
        vec3_5.addAssign(r.mul(n));
        float8.addAssign(n);
        vec3_6.assign(vec3_6.min(r));
        deep3.assign(deep3.max(r));
      };
      fn3(same(be.x), same(be.y), same(same13.x.mul(same13.y)));
      fn3(same(xe.x), same(be.y), same(_e.x.mul(same13.y)));
      fn3(same(Se.x), same(be.y), same(ve.x.mul(same13.y)));
      fn3(same(be.x), same(xe.y), same(same13.x.mul(_e.y)));
      fn3(same(be.x), same(Se.y), same(same13.x.mul(ve.y)));
      vec3_5.divAssign(float8);
      vec3_5.assign(
        mix(vec3_5, vec3_5.clamp(vec3_6, deep3), deep3.x.sub(vec3_6.x).smoothstep(0.05, 0.2).mul(this.tune.ring)),
      );
      const same15 = same4(
        texture3.sample(mix(same7.add(0.5), same6.sub(jitter), 0.5).div(drawn)).level(int(0)),
      ).toVar();
      const same16 = same(same4(texture2.load(b)).w);
      const Ae = lessThanEqual2
        .select(float(1), float(0))
        .add(same11.z.mul(this.tune.swing).mul(mix(float(1), float(0.4), ne.div(gatherNumber12).saturate())))
        .mul(de)
        .toVar();
      const x2 = same15.x.sub(Ae);
      const y = same15.y.add(Ae);
      const vec3_7 = vec3(x2.add(y).mul(0.5), same15.z, same15.w).toVar();
      const same17 = same16.add(Ae.mul(0.25));
      const vec3_8 = vec3_5.sub(vec3_7).toVar();
      const Ie = vec3_8
        .abs()
        .div(vec3(y.sub(x2).mul(0.5).max(0.001), same17, same17))
        .toVar();
      const points = Ie.x.max(Ie.y).max(Ie.z).max(1).toVar();
      const vec3_9 = vec3_7.add(vec3_8.div(points));
      const x3 = v.x.mul(v.y);
      const Be = ne.div(gatherNumber7);
      const shown2 = float2.mul(this.tight).div(Math.PI).toVar();
      const He = y.sub(x2).smoothstep(0.06, 0.3).toVar();
      const Ue = same11.z.div(y.add(x2).abs().mul(0.5).add(0.02)).smoothstep(0.01, 0.06).mul(this.tune.calm).add(1);
      const We = same11.x
        .min(
          mix(
            this.tune.passing.mul(Ue).mul(maskShadowNode.select(gatherNumber8, float(1))),
            this.tune.steady,
            Be.mul(Be).add(1).reciprocal(),
          ).div(x3),
        )
        .mul(de)
        .div(points.sub(1).mul(this.tune.doubt).add(1))
        .toVar();
      const Ge = y.sub(x2).div(y.max(0).add(0.02)).smoothstep(0.25, 0.6);
      const reciprocal = Be.mul(Be)
        .add(1)
        .reciprocal()
        .oneMinus()
        .mul(Ge)
        .mul(
          lessThanEqual2.or(same9.w.greaterThan(0).and(same9.w.fract().greaterThan(0.1))).select(float(0), float(1)),
        );
      const qe = vec3_5.x.sub(vec3_4.x).abs().div(y.sub(x2).max(0.01)).min(1);
      const slope2 = D.x.sub(vec3_5.x).toVar();
      const Ye = slope2
        .mul(same11.y)
        .greaterThan(0)
        .select(slope2.abs().min(same11.y.abs()), float(0))
        .div(y.sub(x2).max(0.01));
      const Xe = same9.w
        .sub(3)
        .abs()
        .lessThan(0.05)
        .or(same9.w.lessThan(0).and(same9.z.lessThan(0)))
        .select(float(1), float(0))
        .mul(Ye.smoothstep(0.3, 0.6))
        .mul(0.7);
      const Ze = shown2.div(We.add(shown2)).max(reciprocal.mul(qe).mul(this.tune.brisk)).max(Xe).toVar();
      const Qe = slope2.mul(same11.y).lessThan(0).select(slope2.abs().min(same11.y.abs()), float(0));
      const mix2 = mix(same11.z, Qe, gatherNumber15).mul(de);
      const same18 = mix(vec3_9, mix(D, vec3_4, We.mul(-1.5).exp().max(He.mul(this.tune.fuzz))), Ze).toVar();
      const tt = We.add(shown2).toVar();
      If(this.held.greaterThan(0.5), () => {
        const ivec2_2 = ivec2(same5.mul(shown));
        const same2 = same4(before.load(ivec2_2)).toVar();
        const r = same(same4(memory.load(ivec2_2)).x)
          .min(this.held.lessThan(1.5).select(float(4), float(900)))
          .mul(known)
          .toVar();
        const shown2 = same(deep.mul(deep)).mul(this.tight).div(Math.PI);
        same18.assign(mix(siftOf3(siftOf(same3(same2.rgb.max(0)), xyz2)), D, shown2.div(r.add(shown2))));
        tt.assign(r.add(shown2));
      });
      const nt = deep2.sub(float4).abs().lessThan(float4.mul(0.03)).select(same11.w.min(1), float(0));
      property2.assign(
        vec4(
          tt,
          slope2.mul(de),
          mix2,
          lessThanEqual2
            .or(ie)
            .select(
              lessThanEqual2.select(float5, nt).sub(missed).max(0),
              mix(
                oe,
                deep2.lessThan(float6).or(deep2.mul(0.85).greaterThan(float4)).select(float(1), float(0)),
                0.25,
              ).add(1),
            ),
        ),
      );
      return vec4(siftOf2(same3(siftOf4(same18).max(0)), xyz2), lessThanEqual.select(float3.negate(), float3));
    })();
    return outputStruct(m, property2);
  }
}
