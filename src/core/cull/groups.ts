// @ts-nocheck
import { StorageBufferAttribute, Vector3 } from 'three/webgpu';
import {
  Fn,
  attribute as attribute2,
  bool,
  positionLocal,
  positionPrevious,
  select,
  storage,
  uint,
  uintBitsToFloat,
  uniform,
  unpackSnorm4x8,
  varying,
  vec3,
  vertexIndex,
} from 'three/tsl';
import { xyz } from '../swizzles.ts';
import { byKey as byKey2 } from './pipeline-keys.ts';
import { formatsNumber2 } from './formats.ts';
import { limitsOf2 } from './limits.ts';

export const size = 4096;
export const storageBufferAttribute = new StorageBufferAttribute(new Float32Array(), 4);
Object.defineProperty(storageBufferAttribute, 'count', {
  value: size * 2,
});
storageBufferAttribute.name = 'city.groups';
export const vector3 = uniform(new Vector3());
const attribute = attribute2('key', 'uint');
let shiftRight = attribute.shiftRight(20).mul(2);
const groupsOf = (e) =>
  storage(storageBufferAttribute, 'vec4', size * 2)
    .toReadOnly()
    .element(e ? shiftRight.add(e) : shiftRight);
let groupsValue = null;
const byKey = new Map();
function groupsOf2() {
  if (groupsValue) {
    return groupsValue;
  }
  const setInterpolation = varying(groupsOf(0).w, 'vShare').setInterpolation('flat');
  return (groupsValue = setInterpolation
    .greaterThanEqual(0)
    .select(xyz.lessThan(setInterpolation), xyz.greaterThanEqual(setInterpolation.negate())));
}
export function groupsOf3(material, one) {
  const uuid = material.uuid + one;
  const r = byKey.get(uuid);
  if (r) {
    return r;
  }
  const material2 = material.clone();
  byKey.set(uuid, material2);
  material2.name = material.name + (one ? '.fade' : '');
  const positionNode = material2.positionNode ?? positionLocal;
  const o = material.userData.animated === true;
  const maskNode = material2.maskNode;
  material2.positionNode = Fn((e) => {
    const xyz = groupsOf(0).xyz.toVar();
    const vec3_2 = vec3(positionNode).toVar();
    if (e.needsPreviousData()) {
      positionPrevious.assign((o ? positionPrevious : vec3_2).add(xyz).add(vector3));
    }
    positionLocal.assign(vec3_2.add(xyz));
    return positionLocal;
  })();
  if (one) {
    material2.maskNode = maskNode ? bool(maskNode).and(groupsOf2()) : groupsOf2();
    byKey2.set(material2, material2.maskShadowNode ?? maskNode);
  }
  return material2;
}
export function makeGroups(looks) {
  const attribute3 = attribute2('place', 'uvec2');
  const n = groupsOf(1);
  const r = 2 ** 20 - 1;
  const vec3_2 = vec3(
    attribute3.x.bitAnd(r),
    attribute3.x.shiftRight(20).bitOr(attribute3.y.shiftRight(20).shiftLeft(12)),
    attribute3.y.bitAnd(r),
  );
  const uint = n.x.toUint();
  const look = looks.at(uint.add(attribute.bitAnd(r)));
  return {
    position: vec3_2
      .mul(formatsNumber2)
      .sub(vec3(64, 256, 64))
      .mul(n.y),
    normal: unpackSnorm4x8(look.x),
    look: look.yzw,
  };
}
export function makeGroups2(looks, corners, clusters, shown) {
  const vertexIndex2 = vertexIndex;
  const a = shown.at(vertexIndex2.shiftRight(8));
  const x = a.x.mul(4);
  shiftRight = clusters.at(x.add(2)).z.mul(2);
  const cluster = clusters.at(x.add(3));
  const c = groupsOf(1);
  const w = a.w.add(vertexIndex2.bitAnd(255)).mul(3);
  const fn = (e) => corners.at(w.add(e));
  const shiftRight2 = cluster.x.shiftRight(24);
  const shiftRight3 = cluster.z.shiftRight(24);
  const bitAnd = cluster.w.shiftRight(20).bitAnd(31);
  const shiftRight4 = cluster.w.shiftRight(25);
  const fn2 = (e) => uint(1).shiftLeft(e).sub(1);
  const fn3 = (vertexIndex, t) => vertexIndex.bitAnd(16777215).add(t.shiftLeft(cluster.y.shiftRight(24)));
  const bitOr = fn(0)
    .shiftLeft(shiftRight4)
    .shiftRight(shiftRight4)
    .shiftRight(shiftRight2)
    .bitOr(fn(1).shiftRight(shiftRight3).bitAnd(fn2(bitAnd)).shiftLeft(uint(32).sub(shiftRight2)));
  const vec3_2 = vec3(
    fn3(cluster.x, fn(0).bitAnd(fn2(shiftRight2))),
    fn3(cluster.y, bitOr),
    fn3(cluster.z, fn(1).bitAnd(fn2(shiftRight3))),
  );
  const uint2 = c.x.toUint();
  const look = looks.at(
    uint2.add(cluster.w.bitAnd(2 ** 20 - 1)).add(
      fn(1)
        .shiftRight(shiftRight3.add(bitAnd))
        .shiftLeft(shiftRight4)
        .bitOr(fn(0).shiftRight(1).shiftRight(uint(31).sub(shiftRight4))),
    ),
  );
  const vertexIndex3 = fn(2);
  const fn4 = () => looks.at(uint2.add(vertexIndex3.shiftRight(1)));
  return {
    position: vec3_2
      .mul(formatsNumber2)
      .sub(vec3(64, 256, 64))
      .mul(c.y),
    normal: unpackSnorm4x8(look.x),
    look: look.yzw,
    uv: limitsOf2(look.x.shiftRight(24), vertexIndex3, () =>
      uintBitsToFloat(select(vertexIndex3.bitAnd(1).equal(0), fn4().xy, fn4().zw)),
    ),
  };
}
