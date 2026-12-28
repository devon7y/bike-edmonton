// @ts-nocheck
import { AnalyticLightNode, Light } from 'three/webgpu';
import {
  Fn,
  If,
  cameraWorldMatrix,
  clearcoatNormalView,
  clearcoatRoughness,
  dFdx,
  dFdy,
  diffuseContribution,
  float,
  luminance,
  max,
  mix,
  normalView,
  normalWorld,
  normalWorldGeometry,
  output,
  positionView,
  positionViewDirection,
  positionWorld,
  property,
  roughness,
  smoothstep,
  specularColorBlended,
  vec3 as vec3_2,
} from 'three/tsl';
import { fn } from '../../surfaces/glass/city-pictures.ts';
import { contactOf } from './contact.ts';
import { makeSkyLight } from './sky-light.ts';

const pattern = /^(solid|cars|bike|rider)/;
const pattern2 = /^far\./;
const fieldNodeNumber = 0.32;
const fieldNodeNumber2 = 110;
export class FieldNode extends Light {
  reader;
  skyAt;
  isAmbientFieldLight = true;
  constructor(reader, skyAt) {
    super(16777215, 1);
    this.reader = reader;
    this.skyAt = skyAt;
    this.name = 'ambient';
  }
}
const vec3 = property('vec3', 'fwGathered');
export const fieldNodeValue = Fn(() =>
  luminance(vec3.mul(diffuseContribution).mul(1 / Math.PI))
    .div(luminance(output.rgb).max(0.0001))
    .clamp(0, 1),
)();
class FieldNode2 extends AnalyticLightNode {
  static get type() {
    return 'AmbientFieldNode';
  }
  setup(mesh) {
    const { reader, skyAt } = this.light;
    const context = mesh.context;
    const radiance = context.radiance && !mesh.material.userData.ownReflections;
    const clearcoatRadiance = context.lightingModel.clearcoatRadiance;
    const surface = mesh.context.surface;
    const s = !surface && pattern2.test(mesh.material.name);
    const mirrors = surface ? (surface.mirrors ?? null) : pattern.test(mesh.material.name) ? float(1) : null;
    Fn(() => {
      const hand = s ? makeSkyLight() : reader.at(positionWorld, normalWorldGeometry, surface?.far);
      const float2 = float(1).toVar();
      if (!s) {
        If(hand.height.lessThan(1.2), () => {
          float2.assign(contactOf(positionWorld, hand.height));
        });
      }
      vec3.assign(hand.on(normalWorld).mul(float2));
      (context.iblIrradiance ?? context.irradiance).addAssign(vec3);
      if (!radiance) {
        return;
      }
      const fn = (t, r, i) =>
        fieldNodeOf(hand, skyAt, t, r, mirrors, i).mul(mix(float2, float(1), r.smoothstep(0.1, 0).mul(0.5)));
      context.radiance.addAssign(fn(normalView, surface?.gloss ?? roughness, specularColorBlended.g));
      if (clearcoatRadiance) {
        clearcoatRadiance.addAssign(fn(clearcoatNormalView, clearcoatRoughness, float(0.04)));
      }
    }, 'void')();
  }
}
function fieldNodeOf(hand, skyAt, n, r, mirrors, a) {
  const reflect = positionViewDirection.negate().reflect(n);
  const transformDirection = mix(reflect, n, r.pow(4)).normalize().transformDirection(cameraWorldMatrix).toVar();
  const from = hand.from(transformDirection).toVar();
  If(r.lessThan(0.6), () => {
    const mix2 = mix(float(0.06), float(0.5), r);
    const smoothstep2 = smoothstep(float(0.5).sub(mix2), float(0.5).add(mix2), hand.open(transformDirection));
    const from2 = hand.from(transformDirection.mul(vec3_2(1, 0.2, 1)).normalize()).mul(0.8);
    from.assign(mix(mix(from2, skyAt(transformDirection, r), smoothstep2), from, smoothstep(0.35, 0.6, r)));
  });
  if (mirrors) {
    const max2 = max(dFdx(transformDirection).length(), dFdy(transformDirection).length()).clamp(0.004, 0.3).toVar();
    const o = n.dot(positionViewDirection).clamp(0, 1).oneMinus();
    const l = o.mul(o);
    const u = a
      .add(r.oneMinus().max(a).sub(a).mul(l).mul(l).mul(o))
      .div(luminance(diffuseContribution).mul(0.25).add(0.03))
      .smoothstep(0.5, 1);
    const d = positionView.z.negate();
    const f = r
      .smoothstep(fieldNodeNumber * 0.6, fieldNodeNumber)
      .oneMinus()
      .mul(mirrors)
      .mul(u)
      .mul(d.smoothstep(fieldNodeNumber2 * 0.7, fieldNodeNumber2).oneMinus())
      .toVar();
    If(f.greaterThan(0.01), () => {
      const positionWorld2 = positionWorld.add(normalWorldGeometry.mul(0.3));
      from.assign(
        mix(
          from,
          fn(positionWorld2, transformDirection, r.mul(r).mul(1.4).add(max2), skyAt(transformDirection, r)).rgb,
          f,
        ),
      );
    });
  }
  return from;
}
export function doFieldNode(renderer) {
  renderer.library.addLight(FieldNode2, FieldNode);
}
