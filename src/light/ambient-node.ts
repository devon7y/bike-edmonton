// @ts-nocheck
import {
  cameraPosition,
  float,
  normalWorld,
  positionWorld,
  smoothstep,
  step,
  texture,
  vec2 as vec2_3,
} from 'three/tsl';
import {
  DataTexture,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  RedFormat,
  UnsignedByteType,
} from 'three/webgpu';
import { textureOf } from '../core/textures.ts';
import { numbersTable, numbersValue2 } from '../far/numbers.ts';

const ambientNodeNumber = 61440;
const vec2 = vec2_3(numbersTable.w * numbersTable.step, numbersTable.h * numbersTable.step);
const vec2_2 = vec2_3(numbersTable.x, numbersTable.z);
const getGeometry = () => ambientNodeOf3(numbersValue2 ? Uint8Array.of(0) : Uint16Array.of(ambientNodeNumber), 1, 1);
const ambientNodeOf = (r) => (numbersValue2 ? r.mul(255 * numbersValue2.step).add(numbersValue2.low) : r);
const ambientNodeList = [];
const ambientNodeList2 = [];
let geometry = getGeometry();
let geometry2 = getGeometry();
export const ambientNodeOf2 = () => {
  const points = positionWorld.xz
    .add(normalWorld.xz.mul(numbersTable.step * 1.3))
    .sub(vec2_2)
    .div(vec2);
  const texture2 = texture(geometry, points);
  ambientNodeList.push(texture2);
  const n = cameraPosition.distance(positionWorld).mul(0.0012).add(1.2);
  const r = points.sub(0.5).abs();
  const step2 = step(0.499, r.x.max(r.y));
  return smoothstep(n.negate(), n, positionWorld.y.add(1).sub(ambientNodeOf(texture2.r))).max(step2);
};
export const getAoNode = () => {
  const texture2 = texture(geometry2, positionWorld.xz.add(normalWorld.xz.mul(8)).sub(vec2_2).div(vec2));
  ambientNodeList2.push(texture2);
  const t = positionWorld.xz.sub(vec2_2).div(vec2).sub(0.5).abs();
  return float(1)
    .div(ambientNodeOf(texture2.r).sub(positionWorld.y).max(0).mul(0.045).add(1))
    .max(step(0.499, t.x.max(t.y)));
};
function ambientNodeOf3(shade, w, h) {
  const dataTexture = new DataTexture(shade, w, h, RedFormat, numbersValue2 ? UnsignedByteType : HalfFloatType);
  dataTexture.unpackAlignment = 1;
  dataTexture.magFilter = LinearFilter;
  dataTexture.generateMipmaps = w > 1;
  dataTexture.minFilter = w > 1 ? LinearMipmapLinearFilter : LinearFilter;
  dataTexture.needsUpdate = true;
  return textureOf(dataTexture);
}
function ambientNodeOf4(e, geometry, value) {
  for (const t of e) {
    t.value = value;
  }
  geometry.dispose();
  return value;
}
export function doAmbientNode(shade) {
  const image = geometry.image;
  if (image.width === numbersTable.w) {
    image.data = shade;
    geometry.needsUpdate = true;
  } else {
    geometry = ambientNodeOf4(ambientNodeList, geometry, ambientNodeOf3(shade, numbersTable.w, numbersTable.h));
  }
}
export function doAmbientNode2(soft) {
  geometry2 = ambientNodeOf4(
    ambientNodeList2,
    geometry2,
    ambientNodeOf3(soft, numbersTable.w / numbersTable.soft, numbersTable.h / numbersTable.soft),
  );
}
