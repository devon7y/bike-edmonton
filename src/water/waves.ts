// @ts-nocheck
import {
  Break,
  Fn,
  If,
  Loop,
  cameraPosition,
  cameraProjectionMatrix as cameraProjectionMatrix2,
  cameraViewMatrix,
  float,
  int,
  mix,
  normalWorldGeometry,
  positionView,
  positionWorld,
  screenUV,
  smoothstep,
  texture,
  uniform,
  vec2,
  vec3 as vec3_2,
  vec4,
  viewportDepthTexture,
} from 'three/tsl';
import { MeshBasicNodeMaterial } from 'three/webgpu';
import { xyz } from '../core/swizzles.ts';
import { readinessValue } from '../core/readiness.ts';
import { targetsOf } from '../post/targets.ts';
import { skyColourOf } from '../light/sky-colour.ts';
import { varying2, varying3 } from '../surfaces/varyings.ts';
import { readyOf } from './ready.ts';

const wavesList = [
  {
    span: 173,
    turn: 0,
    steep: 0.035,
  },
  {
    span: 41,
    turn: 0.42,
    steep: 0.075,
  },
  {
    span: 9.7,
    turn: -0.37,
    steep: 0.1,
  },
  {
    span: 2.3,
    turn: 0.9,
    steep: 0.085,
  },
];
const vec3 = vec3_2(0.98, 1, 1.31);
const wavesNumber = 0.0012;
const wavesNumber2 = 0.51;
const wavesNumber3 = 22;
const wavesNumber4 = 1400;
export const wavesValue = uniform(1);
const cameraProjectionMatrix = cameraProjectionMatrix2;
let wavesValue2 = null;
export function wavesOf(ctx, t = true) {
  const n = (wavesValue2 ??= readyOf(ctx.quality.tier === 'low' || ctx.quality.tier === 'phone' ? 4 : 8));
  const { time, sunDir, night } = ctx.sky.nodes;
  const sunColour = uniform(ctx.sky.sunColour);
  const skyColour = uniform(ctx.sky.skyColour);
  const viewportDepthTexture2 = viewportDepthTexture();
  const fn = (e) => targetsOf(e, viewportDepthTexture2.sample(e).r);
  const fn2 = (e, t, i, a = 1) => {
    const cos = Math.cos(wavesNumber2 + i);
    const sin = Math.sin(wavesNumber2 + i);
    const c = vec2(e.x.mul(cos).add(e.y.mul(sin)), e.y.mul(cos).sub(e.x.mul(sin)))
      .div(t)
      .toVar();
    const time2 = time
      .mul((Math.sqrt(32 / t) * 64 * a) / 8)
      .add(i * 37 + 11)
      .toVar();
    const u = time2.floor().toVar();
    const dFdx = c.dFdx().toVar();
    const dFdy = c.dFdy().toVar();
    const fn = (e) => texture(n, c).depth(e.mod(64).toInt()).grad(dFdx, dFdy);
    const mix2 = mix(fn(u), fn(u.add(1)), time2.sub(u)).toVar();
    const xy = mix2.xy.sub(0.5).mul(8).toVar();
    const g = mix2.z.mul(8).sub(xy.dot(xy)).max(0);
    return vec4(xy.x.mul(cos).sub(xy.y.mul(sin)), xy.y.mul(cos).add(xy.x.mul(sin)), g, mix2.w.sub(0.5).mul(8));
  };
  const fn3 = (e, t, r, i, a = wavesNumber2) =>
    texture(
      n,
      vec2(
        e.x
          .mul(Math.cos(a))
          .add(e.y.mul(Math.sin(a)))
          .div(t),
        e.y
          .mul(Math.cos(a))
          .sub(e.x.mul(Math.sin(a)))
          .div(r),
      ),
    )
      .depth(float(i).toInt())
      .a.sub(0.5)
      .mul(8);
  const fn4 = (t) => {
    const z = cameraProjectionMatrix.element(2).z;
    const z2 = cameraProjectionMatrix.element(3).z;
    const i = ctx.webgpu ? t : t.mul(2).sub(1);
    return z2.div(i.add(z));
  };
  const fn5 = Fn(() => {
    const xz = positionWorld.xz.toVar();
    const positionWorld2 = positionWorld.sub(cameraPosition).toVar();
    const m = positionWorld2.length().toVar();
    const h = positionWorld2.div(m).toVar();
    const y = varying3.y.toVar();
    const _ = fn3(xz, 11700, 4300, 5, 0.3)
      .mul(0.55)
      .add(fn3(xz, 3700, 1300, 21, 0.66).mul(0.35))
      .add(fn3(xz, 910, 370, 33).mul(0.2))
      .toVar();
    const v = smoothstep(-0.9, 1.1, _).mul(0.75).add(0.5).toVar();
    const y2 = y.mul(v).toVar();
    const vec2_2 = vec2(0).toVar();
    const float2 = float(wavesNumber).mul(y2.mul(y2)).toVar();
    const float3 = float(0).toVar();
    wavesList.forEach(({ span, turn, steep }, index) => {
      const a = (
        index === 0 ? y2.mul(y) : index === 3 ? y2.mul(0.8).add(0.012) : index === 2 ? y2.mul(0.95).add(0.006) : y2
      )
        .mul(steep)
        .toVar();
      const o = index < 2 ? null : m.lessThan(span * 60);
      const fn = () => {
        const depth = fn2(xz, span, turn);
        vec2_2.addAssign(depth.xy.mul(a));
        float2.addAssign(depth.z.mul(a).mul(a));
        float3.addAssign(depth.w.mul(a));
      };
      if (o) {
        If(o, fn).Else(() => {
          float2.addAssign(a.mul(a));
        });
      } else {
        fn();
      }
    });
    const vec3_3 = vec3_2(vec2_2.x.negate(), 1, vec2_2.y.negate()).normalize().toVar();
    const sqrt = float2.mul(0.5).sqrt().toVar();
    const T = h.y.negate().max(0.0005).div(h.xz.length().max(0.0001)).toVar();
    const E = sqrt.mul(sqrt).div(T.mul(T).add(sqrt.mul(sqrt).mul(0.64)).sqrt());
    const vec3_4 = vec3_3
      .sub(vec3_2(h.x, 0, h.z).normalize().mul(E))
      .normalize()
      .toVar();
    const deep = vec3_4.dot(h.negate()).clamp(0.01, 1).toVar();
    const reflect = h.add(vec3_4.mul(deep.mul(2))).toVar();
    reflect.y.assign(reflect.y.abs().max(0.004));
    reflect.assign(reflect.normalize());
    const A = deep
      .oneMinus()
      .pow(sqrt.mul(-2.69).exp().mul(5))
      .div(sqrt.pow(1.5).mul(22.7).add(1))
      .mul(0.98)
      .add(0.02)
      .toVar();
    const vec3_5 = vec3_2(
      skyColourOf(
        reflect,
        sqrt
          .mul(115 / 1.4)
          .max(1)
          .log2()
          .min(6),
      ),
    ).toVar();
    const float4 = float(0).toVar();
    if (t) {
      const positionView2 = positionView.toVar();
      const xyz2 = cameraViewMatrix.mul(vec4(reflect, 0)).xyz.toVar();
      const x = cameraProjectionMatrix.element(0).x;
      const y2 = cameraProjectionMatrix.element(1).y;
      const fn2 = (e) => vec2(e.x.mul(x), e.y.mul(y2).negate()).div(e.z.negate()).mul(0.5).add(0.5);
      const fn3 = (e) => fn4(viewportDepthTexture2.sample(e).r);
      const o = smoothstep(900, 540, m)
        .mul(smoothstep(0.02, 0.06, A))
        .mul(mix(float(1), wavesValue, smoothstep(0.5, 0.6, y)))
        .toVar();
      If(o.greaterThan(0.01), () => {
        const float2 = float(0).toVar();
        const float3 = float(0).toVar();
        const float5 = float(0).toVar();
        const u = m.mul(0.01).add(0.05).toVar();
        Loop(wavesNumber3, ({ i }) => {
          const o = float(i).add(xyz).add(0.3).div(wavesNumber3);
          float3.assign(u.add(o.pow(3.2).mul(wavesNumber4)));
          const positionView = positionView2.add(xyz2.mul(float3)).toVar();
          If(positionView.z.greaterThan(-0.1), () => {
            Break();
          });
          const d = fn2(positionView).toVar();
          If(d.x.lessThan(0).or(d.x.greaterThan(1)).or(d.y.lessThan(0)).or(d.y.greaterThan(1)), () => {
            Break();
          });
          const f = positionView.z.negate().sub(fn3(d)).toVar();
          If(f.greaterThan(0).and(f.lessThan(float3.sub(float2).mul(1.4).add(float3.mul(0.12)).add(0.4))), () => {
            float5.assign(1);
            Break();
          });
          float2.assign(float3);
        });
        If(float5.greaterThan(0.5), () => {
          Loop(5, () => {
            const float = float2.add(float3).mul(0.5).toVar();
            const positionView = positionView2.add(xyz2.mul(float)).toVar();
            If(positionView.z.negate().greaterThan(fn3(fn2(positionView))), () => {
              float3.assign(float);
            }).Else(() => {
              float2.assign(float);
            });
          });
          const positionView = positionView2.add(xyz2.mul(float3)).toVar();
          const u = fn2(positionView).toVar();
          const d = sqrt
            .mul(1.3)
            .mul(float3.div(float3.add(m)))
            .mul(y2)
            .min(0.12)
            .toVar();
          const vec3 = vec3_2(0).toVar();
          for (const [e, t] of [
            [-0.75, 0.2],
            [-0.3, 0.3],
            [0.15, 0.3],
            [0.6, 0.2],
          ]) {
            vec3.addAssign(
              fn(vec2(u.x, u.y.add(xyz.mul(0.4).add(e).mul(d)).clamp(0.002, 0.998)))
                .min(vec3_2(20))
                .mul(t),
            );
          }
          const p = smoothstep(0, 0.06, u.x)
            .mul(smoothstep(1, 0.94, u.x))
            .mul(smoothstep(0, 0.05, u.y))
            .mul(smoothstep(1, 0.97, u.y));
          float4.assign(p.mul(o));
          vec3_5.assign(mix(vec3_5, vec3, float4));
        });
      });
    }
    const N = sunColour
      .mul(sunDir.y.max(0))
      .add(skyColour.mul(Math.PI))
      .mul(1 / Math.PI)
      .toVar();
    const P = fn3(xz, 14300, 5900, 40, 1.2)
      .mul(0.5)
      .add(fn3(xz, 1700, 1100, 50, 2.1).mul(0.25))
      .toVar();
    const smoothstep2 = smoothstep(60, 900, positionWorld2.y.negate()).toVar();
    const mix2 = mix(vec3_2(0.021, 0.027, 0.021), vec3_2(0.034, 0.041, 0.033), smoothstep(-0.8, 0.9, P))
      .mul(smoothstep2.mul(0.35).add(1))
      .mul(mix(vec3_2(1), vec3, readinessValue));
    const mix3 = mix(vec3_2(0.034, 0.036, 0.016), vec3_2(0.052, 0.05, 0.024), smoothstep(-0.8, 0.9, P)).mul(
      smoothstep2.mul(0.3).add(1),
    );
    const smoothstep3 = smoothstep(0.45, 0.9, varying3.x).toVar();
    const mix4 = mix(varying2.mul(vec3_2(0.02, 0.032, 0.034)), mix(mix3, mix2, smoothstep(0.2, 0.6, y)), smoothstep3)
      .mul(N)
      .toVar();
    if (t) {
      const screenUV2 = screenUV.add(vec2(vec2_2.x, vec2_2.y).mul(0.06)).clamp(0.001, 0.999).toVar();
      const t = fn4(viewportDepthTexture2.sample(screenUV2).r).div(positionView.z.negate()).sub(1).mul(m).toVar();
      If(t.lessThan(6).and(t.greaterThan(0)), () => {
        const exp = vec3_2(t)
          .mul(mix(vec3_2(-0.5, -0.2, -0.17), vec3_2(-1.5, -1.15, -1.7), smoothstep3))
          .exp();
        mix4.assign(mix(mix4, fn(screenUV2).min(vec3_2(8)).mul(0.75), exp));
      });
    }
    const sunDir2 = sunDir.sub(h).normalize().toVar();
    const re = sunDir2.dot(vec3_3).clamp(0.02, 1).toVar();
    const float5 = float2.add(0.0007).toVar();
    const ae = re.mul(re);
    const oe = ae.oneMinus().div(ae.mul(float5)).negate().exp().div(float5.mul(Math.PI).mul(ae).mul(ae));
    const se = sunDir2.dot(sunDir).clamp(0, 1).oneMinus().pow(5).mul(0.98).add(0.02);
    const ce = oe
      .mul(se)
      .div(deep.max(0.08).mul(4))
      .min(40)
      .mul(smoothstep(0, 0.05, sunDir.y))
      .mul(float4.oneMinus());
    const le = fn3(xz, 5.1, 3.7, 12)
      .add(fn3(xz, 1.3, 1.1, 33))
      .mul(0.35)
      .add(float3.mul(2));
    const smoothstep4 = smoothstep(0.15, 0.6, varying3.w.mul(1.5).add(le.mul(0.4)).sub(0.35))
      .mul(smoothstep(0, 0.1, varying3.w))
      .toVar();
    const mix5 = mix(mix4, vec3_5, A).add(sunColour.mul(ce));
    const mix6 = mix(mix5, N.mul(0.5), smoothstep4.mul(0.8)).toVar();
    if (t) {
      const smoothstep2 = smoothstep(0.75, 0.45, normalWorldGeometry.y.abs()).toVar();
      If(smoothstep2.greaterThan(0.01), () => {
        const y = positionWorld.y.add(time.mul(4.5));
        const x = xz.x.add(xz.y.mul(0.83));
        const s = texture(n, vec2(x.div(2.1), y.div(17)))
          .depth(int(3))
          .a.add(texture(n, vec2(x.div(0.61).add(0.4), y.div(5.3))).depth(int(29)).a)
          .sub(1)
          .mul(4)
          .toVar();
        const smoothstep3 = smoothstep(-0.9, 1.3, s.add(varying3.w.mul(1.6)))
          .mul(0.8)
          .add(0.08);
        const u = fn(screenUV.add(vec2(s.mul(0.004), 0)).clamp(0.001, 0.999)).min(vec3_2(12));
        mix6.assign(
          mix(
            mix6,
            mix(
              u.mul(0.9),
              N.mul(smoothstep(0.6, 1, varying3.x).mul(-0.613).add(0.62))
                .add(vec3_2(0.046, 0.042, 0.035).mul(night).mul(smoothstep3.mul(smoothstep3).mul(1.3).add(0.15)))
                .mul(varying2.max(0.25)),
              smoothstep3,
            ),
            smoothstep2,
          ),
        );
      });
    }
    return mix6;
  });
  const meshBasicMaterial = new MeshBasicNodeMaterial();
  meshBasicMaterial.name = t ? 'water' : 'water.far';
  meshBasicMaterial.transparent = true;
  meshBasicMaterial.blending = 0;
  meshBasicMaterial.colorNode = fn5();
  meshBasicMaterial.opacityNode = float(1);
  return meshBasicMaterial;
}
