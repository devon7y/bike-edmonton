// @ts-nocheck
import {
  cameraPosition,
  diffuseContribution,
  float,
  max,
  normalWorld,
  positionWorld,
  roughness,
  uniform,
  vec3,
} from 'three/tsl';
import { Color } from 'three/webgpu';
import { ambientNodeOf2, getAoNode } from '../light/ambient-node.ts';
import { makeSkyLight } from '../light/ambient/sky-light.ts';
import { skyColourOf } from '../light/sky-colour.ts';

const color = uniform(new Color(1, 1, 1));
let sunDir = vec3(0, 1, 0);
export function doTone(ctx) {
  color.value = ctx.sky.sunColour;
  sunDir = ctx.sky.nodes.sunDir;
}
export function toneOf(e) {
  const normalWorld2 = normalWorld;
  const aoNode = getAoNode().toVar();
  const piece = makeSkyLight();
  const i = color
    .mul(normalWorld2.dot(sunDir).max(0))
    .mul(ambientNodeOf2())
    .add(piece.on(normalWorld2).mul(aoNode))
    .mul(diffuseContribution)
    .mul(1 / Math.PI);
  if (!e) {
    return i;
  }
  const cameraPosition2 = cameraPosition.sub(positionWorld).normalize().toVar();
  const o = normalWorld2.dot(cameraPosition2).abs().clamp(0, 1);
  const reflect = cameraPosition2.negate().reflect(normalWorld2).toVar();
  const max2 = max(o.oneMinus().pow(5).mul(0.96).add(0.04), 0).mul(roughness.oneMinus());
  const log2 = roughness.mul(roughness).mul(61).max(1).log2();
  return i.add(
    skyColourOf(reflect, log2)
      .mul(max2)
      .mul(aoNode.mul(reflect.y.smoothstep(-0.1, 0.3)).add(float(0.15))),
  );
}
