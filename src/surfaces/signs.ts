// @ts-nocheck
import { MeshStandardNodeMaterial } from 'three/webgpu';
import {
  Fn,
  dFdx,
  dFdy,
  float,
  mix,
  normalGeometry,
  positionGeometry,
  positionLocal,
  positionPrevious,
  property,
  sin,
  smoothstep,
  step,
  texture,
  uv,
  vec3,
} from 'three/tsl';
import { doLayers2 } from '../post/layers.ts';
import { solidsOf } from './solids.ts';
import { localOf, localOf2, localOf3 } from './local.ts';
import { wetValue } from './wet.ts';
import { varying, varying2, varying3 } from './varyings.ts';
import { artOf } from '../signs/art.ts';
import { side } from '../signs/size.ts';

const signsNumber = 5;
export function signsOf(ctx) {
  const finally2 = artOf(ctx);
  const wear = solidsOf(ctx).wear;
  const night = ctx.sky.nodes.night;
  const meshStandardMaterial = new MeshStandardNodeMaterial();
  meshStandardMaterial.name = 'sign';
  doLayers2(meshStandardMaterial);
  meshStandardMaterial.depthWrite = true;
  const polygonOffsetFactor = ctx.renderer.reversedDepthBuffer ? 1 : -1;
  meshStandardMaterial.polygonOffset = true;
  meshStandardMaterial.polygonOffsetFactor = polygonOffsetFactor;
  meshStandardMaterial.polygonOffsetUnits = polygonOffsetFactor * 2;
  const opacityNode = property('float', 'fwCover');
  const emissiveNode = property('vec3', 'fwShine');
  const varying4 = step(18 / 255, varying3.y)
    .mul(step(varying3.y, 22 / 255))
    .toVarying('vSignWaves');
  const mix2 = mix(varying3.z, varying3.w, night).mul(varying4.oneMinus());
  meshStandardMaterial.userData.animated = true;
  const fn = (e) => {
    const step2 = step(18 / 255, varying3.y)
      .mul(step(varying3.y, 22 / 255))
      .mul(varying3.z);
    const step3 = step(0.495, varying3.w);
    const w = varying3.w.sub(step3.mul(0.5)).mul(12.8);
    const i = e.mul(4.4).add(w).sub(varying3.z.mul(6.5));
    const sin2 = sin(e.mul(0.7).add(w)).mul(0.3).add(0.8);
    const o = sin(i)
      .mul(0.11)
      .add(sin(i.mul(1.73).add(1.1)).mul(0.045))
      .mul(step2)
      .mul(sin2);
    return normalGeometry.mul(o.mul(step3.mul(-2).add(1))).add(vec3(0, sin(i.mul(0.5)).mul(step2).mul(0.045), 0));
  };
  meshStandardMaterial.positionNode = Fn(() => {
    positionPrevious.assign(positionGeometry.add(fn(wetValue)));
    return positionLocal.add(fn(ctx.sky.nodes.time));
  })();
  meshStandardMaterial.colorNode = Fn(() => {
    const uv2 = uv();
    const dFdx2 = dFdx(uv2).toVar();
    const dFdy2 = dFdy(uv2).toVar();
    const points = varying3.x.mul(255).add(0.5).floor().toVar();
    const c = varying3.y.mul(255).add(0.5).floor().toVar();
    const step2 = step(float(64), points).toVar();
    const int = points.min(float(7)).toInt();
    const int2 = points.sub(64).max(float(0)).toInt();
    const side2 = side;
    const sqrt = dFdx2.dot(dFdx2).max(dFdy2.dot(dFdy2)).sqrt().mul(side2).toVar();
    const slope = texture(finally2.field, uv2)
      .depth(int)
      .level(float(0))
      .r.mul(255)
      .sub(128)
      .mul(8 / 127)
      .toVar();
    const r = texture(finally2.cover, uv2).depth(int).grad(dFdx2, dFdy2).r;
    const grad = texture(finally2.art, uv2).depth(int2).grad(dFdx2, dFdy2).toVar();
    const step3 = step(153, c);
    const y = float(255)
      .sub(c)
      .mul(step3)
      .mul(8 / 100)
      .toVar();
    const b = sqrt.mul(0.75).max(0.35).toVar();
    const x = slope.add(y).div(b).add(0.5).clamp(0, 1);
    const smoothstep2 = smoothstep(1.1, 2.4, sqrt).mul(step(y, 0.01));
    const mix3 = mix(x.mul(smoothstep(10, 5, sqrt).max(step(y, 0.01))), r, smoothstep2);
    const w = mix(slope, slope.abs().negate(), step(45, c)).div(8).add(1).clamp(0, 1);
    const step4 = step(0.004, varying3.z.max(varying3.w)).toVar();
    const E = w
      .mul(w)
      .mul(mix(float(0.6), mix2.min(1).mul(0.9), step4))
      .mul(smoothstep(14, 6, sqrt));
    const step5 = step(60, c).mul(step(c, 152)).toVar();
    const step6 = step(120, c);
    const mix4 = mix(slope, float(1.5).sub(slope.abs()), step6).toVar();
    const mix5 = mix(mix4.div(b).add(0.5).clamp(0, 1), r, smoothstep2);
    const smoothstep3 = smoothstep(0.2, 1.9, mix4).mul(smoothstep(3, 1, sqrt).mul(0.6).add(0.4));
    const M = localOf2(localOf());
    const x2 = varying.x;
    const P = localOf3(wear, M, 55).toVar();
    const ee = localOf3(wear, M, 243).toVar();
    const x3 = P.x.mul(0.45).add(P.y.mul(0.3)).add(ee.z.mul(0.25));
    const I = smoothstep(x2.mul(1.1).sub(0.42).min(0.36), x2.mul(1.1).add(0.06).min(0.84), x3.mul(0.9).add(0.1))
      .mul(0.8)
      .add(0.2)
      .mul(smoothstep(x2.mul(0.9).sub(0.34).min(0.3), x2.mul(0.9).sub(0.28).min(0.36), ee.w))
      .toVar();
    const mix6 = mix(float(1), I, smoothstep(0.2, 0.5, x2)).mul(x2.mul(x2).mul(0.35).oneMinus());
    const mix7 = mix(mix(E, mix5, step5), mix3.mul(mix6), step3);
    const mix8 = mix(mix7, grad.a.mul(mix(float(1), I, smoothstep(0.45, 0.75, x2))), step2);
    const re = ee.z.sub(0.5).mul(0.24).mul(x2.add(0.15)).add(1).mul(varying.z);
    const mix9 = mix(varying2, vec3(1), smoothstep3.mul(0.12).add(smoothstep3.mul(mix2.min(1)).mul(0.75)));
    const mix10 = mix(mix(varying2, mix9, step5), varying2.mul(grad.rgb), step2).mul(re);
    opacityNode.assign(mix8);
    opacityNode.lessThan(0.02).discard();
    emissiveNode.assign(mix10.mul(mix2).mul(signsNumber));
    return mix10;
  })();
  const y = varying.y;
  const smoothstep2 = smoothstep(0.9, 0.98, y);
  meshStandardMaterial.opacityNode = opacityNode;
  meshStandardMaterial.roughnessNode = float(0.58).sub(y.mul(0.3)).add(varying.x.mul(0.2)).clamp(0.08, 1);
  meshStandardMaterial.metalnessNode = smoothstep2.mul(0.75);
  meshStandardMaterial.emissiveNode = emissiveNode;
  return meshStandardMaterial;
}
