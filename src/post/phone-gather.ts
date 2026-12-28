// @ts-nocheck
import { Fn, float, mix, outputStruct, property, texture, uniform, uv, vec2, vec3, vec4 } from 'three/tsl';
import { Matrix4, RenderTarget, UnsignedByteType } from 'three/webgpu';
import { Pass, same, same2, same3, same4 } from './pass.ts';
import { siftOf3, siftOf4, siftOf5 } from './sift.ts';
import { xyz } from '../core/swizzles.ts';
import { Sizes } from './sizes.ts';

const phoneGatherNumber = 2.4;
const phoneGatherNumber2 = 28;
const phoneGatherNumber3 = 5;
const phoneGatherNumber4 = 0.25;
const phoneGatherNumber5 = 1.1;
const phoneGatherNumber6 = 3;
const phoneGatherNumber7 = 0.12;
const phoneGatherNumber8 = 0.8;
const phoneGatherNumber9 = 0.85;
const phoneGatherNumber10 = 32;
const phoneGatherNumber11 = 16;
const phoneGatherNumber12 = 16;
const halton = (index, base) => {
  let sum = 0;
  for (let share = 1 / base; index > 0; index = Math.floor(index / base), share /= base) {
    sum += (index % base) * share;
  }
  return sum;
};
const phoneGatherOf = (same, xyz) => {
  const same2 = same3(same.mul(xyz)).toVar();
  return same3(same2.div(same2.x.max(same2.y).max(same2.z).add(1)));
};
export const phoneGatherOf2 = (same, exposure) => {
  const same2 = same3(same.mul(same)).toVar();
  return same3(same2.div(same2.x.max(same2.y).max(same2.z).oneMinus().max(0.003).mul(exposure)));
};
export class Gather {
  sizes;
  pictures;
  before;
  notes;
  tune = {
    tight: uniform(phoneGatherNumber),
    passing: uniform(phoneGatherNumber3),
    crisp: uniform(phoneGatherNumber8),
    room: uniform(phoneGatherNumber5),
    swing: uniform(phoneGatherNumber6),
    soft: uniform(phoneGatherNumber9),
  };
  held = uniform(0);
  pass;
  turn = 0;
  frame = 0;
  constructor(e, same, webgpu) {
    this.sizes = new Sizes(webgpu);
    this.pictures = [0, 1].map((e) => {
      const renderTarget = new RenderTarget(1, 1, {
        count: 2,
        depthBuffer: false,
        type: UnsignedByteType,
      });
      renderTarget.textures[0].internalFormat = this.sizes.webgpu ? 'rgb10a2unorm' : 'RGB10_A2';
      renderTarget.textures[0].name = 'phone.picture' + e;
      renderTarget.textures[1].name = 'phone.notes' + e;
      return renderTarget;
    });
    this.before = texture(this.pictures[0].textures[0]);
    this.notes = texture(this.pictures[0].textures[1]);
    this.pass = new Pass('phone.gather', this.shader(e, same));
  }
  get picture() {
    return this.pictures[this.turn].textures[0];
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
    this.held.value = +!!e;
  }
  shake(camera, t, n) {
    const r = this.frame++ % phoneGatherNumber12;
    const halton2 = halton(r + 1, 2) - 0.5;
    const halton3 = halton(r + 1, 3) - 0.5;
    const elements = camera.projectionMatrix.elements;
    this.sizes.drawn.value.set(t, n);
    this.sizes.jitter.value.set(halton2, halton3);
    elements[8] += (2 * halton2) / t;
    elements[9] -= (2 * halton3) / n;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }
  turned = new Matrix4();
  draw(e, camera, n, r) {
    const elements = camera.projectionMatrix.elements;
    const { lens, back, known } = this.sizes;
    lens.value.set(elements[10], elements[14]);
    back.value.multiplyMatrices(r, this.turned.copy(n).invert());
    this.before.value = this.pictures[this.turn].textures[0];
    this.notes.value = this.pictures[this.turn].textures[1];
    this.turn ^= 1;
    this.pass.draw(e, this.pictures[this.turn]);
    known.value = 1;
  }
  shader(e, xyz2) {
    const { drawn, shown, jitter, known } = this.sizes;
    const sizes = this.sizes;
    const { before, notes } = this;
    const { tight, passing, crisp, room, swing, soft } = this.tune;
    const texture2 = texture(e.colour);
    const texture3 = texture(e.velocity);
    const texture4 = texture(e.depth);
    const property2 = property('vec4', 'phoneNotes');
    const y = Fn(() => {
      const xyz3 = xyz2.toVar();
      const same5 = same2(uv()).toVar();
      const same6 = same5.mul(drawn).sub(jitter).toVar();
      const x = shown.div(drawn).toVar();
      const same7 = same2(same6.floor()).toVar();
      const stage = same6.sub(same7).sub(0.5).toVar();
      const vec3_2 = vec3(0).toVar();
      const float2 = float(0).toVar();
      const vec3_3 = vec3(0).toVar();
      const vec3_4 = vec3(0).toVar();
      const float3 = float(1000).toVar();
      const deep = float(0).toVar();
      for (let t = -1; t <= 1; t++) {
        for (let r = -1; r <= 1; r++) {
          const i = siftOf3(
            phoneGatherOf(same3(same4(texture2.load(siftOf5(same2(same7.add(vec2(r, t))), drawn))).rgb.max(0)), xyz3),
          ).toVar();
          const vec2_2 = vec2(r, t).sub(stage).mul(x);
          const exp = vec2_2.dot(vec2_2).mul(tight).negate().exp().toVar();
          vec3_2.addAssign(i.mul(exp));
          float2.addAssign(exp);
          vec3_3.addAssign(i);
          vec3_4.addAssign(i.mul(i));
          float3.assign(float3.min(i.x));
          deep.assign(deep.max(i.x));
        }
      }
      const A = vec3_2.div(float2.max(0.0001)).toVar();
      const frame = vec3_3.div(9).toVar();
      const same8 = same3(vec3_4.div(9).sub(frame.mul(frame)).max(0).sqrt().mul(room).add(0.002)).toVar();
      const float4 = float(-1).toVar();
      const vec2_2 = vec2(0).toVar();
      for (const [e, t] of [
        [0, 0],
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        const nearness = sizes
          .nearness(same(same4(texture4.load(siftOf5(same2(same7.add(vec2(e, t))), drawn))).x))
          .toVar();
        const lessThanEqual = nearness.greaterThan(float4.mul(1.02)).toVar();
        float4.assign(lessThanEqual.select(nearness, float4));
        vec2_2.assign(lessThanEqual.select(vec2(e, t), vec2_2));
      }
      const same9 = same4(texture3.load(siftOf5(same2(same7.add(vec2_2)), drawn))).toVar();
      const lessThanEqual = float4.lessThanEqual(0);
      const xy = sizes.was(same2(vec2(same5.x.mul(2).sub(1), same5.y.mul(-2).add(1))), same(float(0))).xy;
      const same10 = same2(
        mix(lessThanEqual.select(xy, same5.sub(same9.xy.mul(vec2(0.5, -0.5)))), same5, this.held),
      ).toVar();
      const metres = sizes.metres(same(float4)).toVar();
      const ne = lessThanEqual.select(metres, same9.z).toVar();
      const shown2 = same5.sub(same10).mul(shown).length().toVar();
      const same11 = same10.mul(shown).toVar();
      const ae = same11.sub(0.5).floor().add(0.5).toVar();
      const oe = vec2(1).div(shown);
      const same12 = same11.sub(ae).toVar();
      const same13 = same2(same12.oneMinus()).toVar();
      const points = same12.mul(same13).mul(crisp.negate()).toVar();
      const ue = points.mul(same13).toVar();
      const de = points.mul(same12).toVar();
      const same14 = same2(float(1).sub(ue).sub(de)).toVar();
      const same15 = same2(
        same13
          .mul(same13)
          .mul(same13.mul(float(2).sub(crisp)).sub(float(3).sub(crisp)))
          .add(1),
      );
      const R = ae.add(same15.div(same14)).mul(oe).toVar();
      const me = ae.sub(1).mul(oe).toVar();
      const z = ae.add(2).mul(oe).toVar();
      const vec3_5 = vec3(0).toVar();
      const float5 = float(0).toVar();
      const float6 = float(1000).toVar();
      const deep2 = float(-1000).toVar();
      const fn = (e, t, n) => {
        const same = same3(same4(before.sample(vec2(e, t)).level(float(0))).rgb).toVar();
        const i = siftOf3(same3(same.mul(same))).toVar();
        vec3_5.addAssign(i.mul(n));
        float5.addAssign(n);
        float6.assign(float6.min(i.x));
        deep2.assign(deep2.max(i.x));
      };
      fn(same(R.x), same(R.y), same(same14.x.mul(same14.y)));
      fn(same(me.x), same(R.y), same(ue.x.mul(same14.y)));
      fn(same(z.x), same(R.y), same(de.x.mul(same14.y)));
      fn(same(R.x), same(me.y), same(same14.x.mul(ue.y)));
      fn(same(R.x), same(z.y), same(same14.x.mul(de.y)));
      vec3_5.divAssign(float5);
      vec3_5.x.assign(vec3_5.x.clamp(float6, deep2));
      const same16 = same4(notes.load(siftOf5(same11, shown))).toVar();
      const be = same10.sub(0.5).abs();
      const xe = be.x.max(be.y).lessThan(0.5).select(float(1), float(0)).mul(known).toVar();
      const Se = same16.z
        .add(same16.w.div(255))
        .mul(phoneGatherNumber11)
        .exp2()
        .sub(1)
        .lessThan(ne.mul(0.9).sub(0.15))
        .select(float(1), float(0))
        .toVar();
      const Ce = same16.y.smoothstep(0.2, 0.5);
      const we = same16.y
        .mul(same16.y)
        .mul(swing)
        .mul(mix(float(1), float(0.4), shown2.div(30).saturate()))
        .mul(Se.mul(-0.7).add(1))
        .toVar();
      const Te = frame.x.sub(same8.x).max(float3);
      const points2 = frame.x.add(same8.x).min(deep);
      const vec3_6 = vec3(Te.add(points2).mul(0.5), frame.yz).toVar();
      const Oe = points2.sub(Te).mul(0.5).max(0.001).toVar();
      const ke = same8.y.max(same8.z).add(we.mul(0.25));
      const vec3_7 = vec3_5.sub(vec3_6).toVar();
      const je = vec3_7
        .abs()
        .div(vec3(Oe.add(we), ke, ke))
        .toVar();
      const Me = je.x.max(je.y).max(je.z).max(1).toVar();
      const vec3_8 = vec3_6.add(vec3_7.div(Me));
      const mix2 = mix(same16.y.mul(same16.y), vec3_7.x.abs().sub(Oe).max(0), phoneGatherNumber7).mul(xe);
      const Fe = shown2.div(phoneGatherNumber4);
      const reciprocal = Fe.mul(Fe).add(1).reciprocal();
      const mix3 = mix(passing, float(phoneGatherNumber2), reciprocal);
      const Re = same16.x
        .mul(phoneGatherNumber10)
        .min(mix(mix3, float(phoneGatherNumber10), this.held))
        .mul(xe)
        .mul(Se.mul(Ce.mul(0.6).sub(1)).add(1))
        .div(Me)
        .toVar();
      const shown3 = float2.mul(tight).div(Math.PI).toVar();
      const shown4 = Re.add(shown3).toVar();
      const mix4 = mix(A, frame, Re.mul(-1.5).exp().mul(soft));
      const same17 = same3(mix(mix(vec3_8, vec3_5, this.held), mix4, shown3.div(shown4)));
      const stage2 = metres.add(1).log2().div(phoneGatherNumber11).clamp(0, 0.9999).mul(255).toVar();
      property2.assign(vec4(shown4.div(phoneGatherNumber10), mix2.sqrt(), stage2.floor().div(255), stage2.fract()));
      return vec4(siftOf4(same17).clamp(0, 1).sqrt().add(xyz.sub(0.5).div(1023)), 1);
    })();
    return outputStruct(y, property2);
  }
}
