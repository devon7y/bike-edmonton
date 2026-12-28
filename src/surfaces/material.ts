// @ts-nocheck
import {
  Fn,
  If,
  dFdx,
  dFdy,
  float,
  floor,
  fract,
  mix,
  normalViewGeometry,
  normalWorldGeometry,
  property,
  sin,
  smoothstep,
  specularF90,
  step,
  texture,
  uv,
  vec2,
  vec3 as vec3_5,
  vec4,
} from 'three/tsl';
import { MeshStandardNodeMaterial } from 'three/webgpu';
import { solidsOf } from './solids.ts';
import { paneTable } from './glass/pane.ts';
import { localNumber, localOf, localOf2, localOf4, localOf5, makeLocal, varying as varying2, y } from './local.ts';
import { wornValue, wornValue2, wornValue3, wornValue4, wornValue5, wornValue6 } from './worn.ts';
import { int, varying, varying2 as varying2_2, varying3 } from './varyings.ts';

const vec3 = vec3_5(0.032, 0.029, 0.026);
const vec3_2 = vec3_5(0.05, 0.06, 0.026);
const vec3_3 = vec3_5(1.25, 1.06, 0.83);
const vec3_4 = vec3_5(0.2126, 0.7152, 0.0722);
class MeshStandardMaterial extends MeshStandardNodeMaterial {
  static get type() {
    return 'MeshStandardNodeMaterial';
  }
  setupSpecular() {
    super.setupSpecular();
    specularF90.assign(property('float', 'fwDull').mul(-0.88).add(1));
  }
}
function materialOf(e) {
  const fract2 = fract(vec3_5(e.x, e.y, e.x).mul(vec3_5(0.1031, 0.103, 0.0973))).toVar();
  const fract3 = fract2.add(fract2.dot(fract2.yzx.add(33.33))).toVar();
  return fract(vec2(fract3.x.add(fract3.y).mul(fract3.z), fract3.x.add(fract3.z).mul(fract3.y)));
}
export function materialOf2(ctx) {
  if (ctx.options?.get('surfaces') === 'flat') {
    return materialOf3();
  }
  const glow = solidsOf(ctx);
  const wet = ctx.sky.nodes.wet;
  const roughnessNode = property('float', 'fwRough');
  const metalnessNode = property('float', 'fwMetal');
  const aoNode = property('float', 'fwOpen');
  const property2 = property('float', 'fwDull');
  const normalNode = property('vec3', 'fwBump');
  const emissiveNode = property('vec3', 'fwGlow');
  const fn = Fn(() => {
    const l = wornValue(int).toVar();
    const u = wornValue2(int).toVar();
    const d = wornValue3(int).toVar();
    const f = wornValue4(int).toVar();
    const int2 = f.x.add(0.5).toInt().toVar();
    const w = varying3.w;
    const step2 = step(2.97, varying3.x.add(varying3.y).add(varying3.z)).toVar();
    const xyz = varying3.xyz.mul(step2.oneMinus()).toVar();
    const x = varying.x.mul(step2.mul(0.8).oneMinus()).toVar();
    const v = localOf().toVar();
    const uv2 = mix(uv(), varying2.xz.mul(vec2(1, -1)), f.y.mul(v))
      .toVar()
      .mul(d.xy)
      .toVar();
    const dFdx2 = dFdx(uv2).toVar();
    const dFdy2 = dFdy(uv2).toVar();
    const sqrt = dFdx2.dot(dFdx2).max(dFdy2.dot(dFdy2)).sqrt().toVar();
    const C = localOf2(v).toVar();
    const texture2 = texture(glow.wear, C.mul(9 / 128).add(w.mul(7.3))).toVar();
    const texture3 = texture(
      glow.wear,
      C.mul(vec2(29 / 128, mix(float(7 / 128), float(29 / 128), v))).add(w.mul(3.1)),
    ).toVar();
    const vec2_2 = vec2(uv2).toVar();
    const vec2_3 = vec2(uv2).toVar();
    const float2 = float(0).toVar();
    const float3 = float(0.5).toVar();
    If(d.z.greaterThan(0.5), () => {
      const floor2 = floor(uv2.y.mul(d.w)).toVar();
      const step2 = step(1.5, f.z).mul(floor2.mod(2)).mul(0.5);
      const n = materialOf(
        vec2(floor(uv2.x.mul(d.z).add(step2)), floor2).add(floor(w.mul(255).add(0.5)).mul(3)),
      ).toVar();
      float3.assign(mix(float(0.5), n.x, smoothstep(0.9, 0.3, sqrt.mul(d.w))));
      vec2_2.addAssign(vec2(floor(n.x.mul(d.z)).div(d.z), floor(n.y.mul(d.w).div(f.z)).mul(f.z).div(d.w)));
    }).Else(() => {
      const w = texture2.w.mul(5).toVar();
      const floor2 = floor(w).toVar();
      const n = d.zw.negate().toVar();
      const fn = (e) => floor(fract(sin(vec2(e.mul(3.7).add(1.1), e.mul(8.3).add(4.7))).mul(43.17)).mul(n)).div(n);
      vec2_2.addAssign(fn(floor2));
      vec2_3.addAssign(fn(floor2.add(1)));
      float2.assign(smoothstep(0.35, 0.65, fract(w)).mul(step(1.5, n.x.max(n.y))));
    });
    const fn = makeLocal(ctx.renderer, int2, dFdx2.mul(localNumber), dFdy2.mul(localNumber));
    const fn2 = (e) => {
      const t = fn(e, vec2_2).toVar();
      If(float2.greaterThan(0.01), () => {
        t.assign(mix(t, fn(e, vec2_3), float2));
      });
      return t;
    };
    const M = fn2(glow.colour);
    const smoothstep2 = smoothstep(0.05, 0.012, sqrt).toVar();
    const vec4_2 = vec4(0.5, 0.5, 0.5, 0.75).toVar();
    If(smoothstep2.greaterThan(0.01), () => {
      vec4_2.assign(mix(vec4_2, localOf4(fn2(glow.relief)), smoothstep2));
    });
    const w2 = vec4_2.w.oneMinus().mul(u.y).toVar();
    const F = wornValue5(int);
    const rgb = l.rgb.mul(varying2_2).mul(
      float3
        .sub(0.5)
        .mul(f.w)
        .mul(vec3_5(0.75, 0.65, 0.6))
        .add(1),
    );
    const mix2 = mix(M.rgb.mul(2), vec3_5(M.rgb.dot(vec3_4).mul(1.1).add(0.45)), F.w.sub(0.3).max(0).mul(1.43));
    const mix3 = mix(F.rgb.mul(mix(vec3_5(1), varying2_2, F.w)), rgb, M.w)
      .mul(mix2)
      .toVar();
    const ne = v.mul(f.y).toVar();
    const re = texture2.x
      .sub(0.5)
      .mul(u.w)
      .mul(ne.mul(0.14).add(0.36))
      .add(texture3.x.sub(0.5).mul(u.w.mul(ne.mul(0.08).add(0.26)).add(0.08)))
      .add(texture3.w.sub(0.5).mul(ne).mul(0.16));
    mix3.mulAssign(
      re
        .mul(step2.mul(0.85).oneMinus())
        .add(texture3.z.sub(0.5).mul(ne.mul(0.12).add(0.12)))
        .add(w.sub(0.5).mul(0.1))
        .add(1),
    );
    roughnessNode.assign(l.w.add(vec4_2.z.sub(0.5).mul(l.w.mul(0.7).min(0.6))).sub(varying.y.mul(0.35)));
    metalnessNode.assign(u.x);
    property2.assign(smoothstep(0.925, 0.95, l.w).mul(wet.oneMinus()));
    const ie = wornValue6(int).toVar();
    const z = xyz.z.mul(ie.w.mul(1.5).min(0.75)).add(x.mul(ie.w).mul(0.28)).toVar();
    If(z.greaterThan(0.02), () => {
      const e = texture3.z
        .mul(0.42)
        .add(texture2.w.mul(0.4))
        .add(texture3.w.mul(0.1))
        .add(vec4_2.w.oneMinus().mul(0.12))
        .toVar();
      const t = z.mul(0.8).add(0.1).sub(e).toVar();
      const smoothstep2 = smoothstep(0.003, 0.014, sqrt.div(d.x)).mul(0.16).toVar();
      const smoothstep3 = smoothstep(smoothstep2.negate(), smoothstep2.add(0.025), t).toVar();
      mix3.mulAssign(smoothstep(-0.03, 0, t).mul(0.2).mul(step(smoothstep2, 0.02)).oneMinus());
      mix3.assign(mix(mix3, ie.rgb.mul(texture3.z.mul(0.9).add(0.55)), smoothstep3));
      roughnessNode.assign(mix(roughnessNode, 0.9, smoothstep3));
      metalnessNode.mulAssign(smoothstep3.oneMinus());
    });
    const z2 = u.z
      .mul(x)
      .mul(smoothstep(0.35, 0.8, texture2.x).mul(0.95).add(0.2))
      .toVar();
    const se = xyz.x
      .max(u.z.mul(x).mul(0.7))
      .mul(smoothstep(0.46, 0.74, texture2.y.mul(0.55).add(texture3.y.mul(0.25)).add(texture3.x.mul(0.2))))
      .mul(v.oneMinus());
    const ce = smoothstep(0.2, 0.9, xyz.y.mul(1.3).add(texture3.z.sub(0.5).mul(0.7)).add(texture2.y.sub(0.5).mul(0.3)))
      .mul(step(0.01, xyz.y))
      .mul(u.w.mul(0.6).add(0.4))
      .toVar();
    const le = z2
      .add(w2.mul(u.z).mul(x.mul(0.5).add(0.12)))
      .add(se.mul(0.6))
      .add(ce.mul(0.6))
      .clamp(0, 1)
      .toVar();
    mix3.assign(mix(mix3, mix3.mul(0.3).add(vec3.mul(0.55)), le));
    const ue = ce
      .mul(smoothstep(0.55, 0.8, texture2.w))
      .mul(u.w)
      .mul(0.55);
    mix3.assign(mix(mix3, vec3_2.mul(mix3.dot(vec3_4).mul(3).add(0.6)), ue));
    roughnessNode.addAssign(le.mul(0.25).mul(roughnessNode.oneMinus()));
    metalnessNode.mulAssign(le.mul(0.8).oneMinus());
    const xy = vec4_2.xy.sub(0.5).mul(2).mul(u.y).mul(smoothstep2).toVar();
    If(wet.greaterThan(0.01), () => {
      const wet2 = wet.mul(smoothstep(-0.2, 0.6, y).mul(0.65).add(0.35)).toVar();
      const t = float(0.47)
        .sub(texture2.w)
        .mul(1.6)
        .add(float(0.62).sub(vec4_2.w).mul(0.55))
        .add(texture3.z.sub(0.5).mul(0.12))
        .add(wet.mul(0.2))
        .sub(0.18);
      const i = smoothstep(0, 0.09, t)
        .mul(step(0.95, y))
        .mul(smoothstep(0.3, 0.8, wet))
        .toVar();
      mix3.mulAssign(wet2.mul(u.w).mul(0.5).oneMinus().mul(i.mul(0.35).oneMinus()));
      roughnessNode.assign(mix(roughnessNode, mix(roughnessNode.mul(0.42).add(0.06), float(0.03), i), wet2));
      xy.mulAssign(i.oneMinus());
    });
    roughnessNode.assign(roughnessNode.clamp(0.04, 1));
    const normalViewGeometry2 = normalViewGeometry;
    normalNode.assign(normalViewGeometry2.add(localOf5(uv2, normalViewGeometry2, xy)).normalize());
    const step3 = step(0.999, varying3.w);
    const normalWorldGeometry2 = normalWorldGeometry;
    const me = normalWorldGeometry2
      .dot(vec3_5(0.5, 0, 0.866))
      .abs()
      .mul(0.057)
      .add(normalWorldGeometry2.y.mul(-0.018))
      .add(0.015)
      .max(0.0066);
    const z3 = float(1).sub(float(1).sub(varying3.z).mul(36)).max(0.08);
    emissiveNode.assign(
      mix3
        .mul(vec3_3)
        .mul(step2.mul(varying.z).mul(y.mul(0.35).add(0.75)))
        .mul(mix(paneTable.goods, ctx.sky.nodes.night.mul(me).mul(z3), step3)),
    );
    aoNode.assign(varying.z.mul(w2.mul(0.55).oneMinus()).mul(step2.mul(step3.oneMinus()).mul(0.8).oneMinus()));
    return mix3.mul(varying.z.mul(0.4).add(0.6));
  });
  const meshStandardMaterial = new MeshStandardMaterial();
  meshStandardMaterial.name = 'solid';
  meshStandardMaterial.shadowSide = 2;
  meshStandardMaterial.colorNode = fn();
  meshStandardMaterial.roughnessNode = roughnessNode;
  meshStandardMaterial.metalnessNode = metalnessNode;
  meshStandardMaterial.normalNode = normalNode;
  meshStandardMaterial.aoNode = aoNode;
  meshStandardMaterial.emissiveNode = emissiveNode;
  return meshStandardMaterial;
}
function materialOf3() {
  const e = wornValue(int);
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'solid';
  meshStandardMaterial.shadowSide = 2;
  meshStandardMaterial.colorNode = e.rgb.mul(varying2_2).mul(varying.z.mul(0.4).add(0.6));
  meshStandardMaterial.roughnessNode = e.w;
  meshStandardMaterial.metalnessNode = wornValue2(int).x;
  meshStandardMaterial.aoNode = varying.z;
  return meshStandardMaterial;
}
