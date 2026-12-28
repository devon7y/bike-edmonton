// @ts-nocheck
import {
  Fn,
  attribute,
  bool,
  cos,
  float,
  floor,
  length,
  materialColor,
  max,
  min,
  normalLocal,
  positionLocal,
  positionPrevious,
  sRGBTransferEOTF,
  saturate,
  sin,
  step,
  uniform,
  varyingProperty,
  vec2 as vec2_4,
  vec3 as vec3_2,
  vec4,
} from 'three/tsl';
import { Vector3 } from 'three/webgpu';
import { xyz } from '../swizzles.ts';
import { byKey } from '../cull/pipeline-keys.ts';
import { nodeFunctionsNumber, nodeFunctionsNumber2, nodeFunctionsNumber3 } from '../node-functions.ts';

export const vector3 = uniform(new Vector3());
export const propNodesValue = uniform(1);
export const propNodesValue2 = uniform(0);
export const vector3_2 = uniform(new Vector3());
const vec3 = varyingProperty('vec3', 'vPropTint');
const vec2 = varyingProperty('vec2', 'vPropNumbers');
const vec2_2 = varyingProperty('vec2', 'vPropShown');
const vec2_3 = varyingProperty('vec2', 'vPropBorders');
export const x = vec2.x;
export const y = vec2.y;
export const propNodesOf = () => attribute('iLook', 'vec4').xyz;
export const propNodesOf2 = (x, points) =>
  saturate(points.sub(x).div(max(x.mul(nodeFunctionsNumber), min(nodeFunctionsNumber2, x.mul(0.35)))));
const propNodesOf3 = (e) => e.needsPreviousData();
const propNodesList = [new WeakMap(), new WeakMap()];
const propNodesList2 = [new WeakMap(), new WeakMap()];
export const wrap = (attribute2, t) =>
  propNodesOf5(attribute2, propNodesList, t, (n, r, i) => {
    const attribute3 = attribute('iAt', 'vec4');
    const attribute4 = attribute('iLook', 'vec4');
    const sin2 = sin(attribute3.w).toVar();
    const cos2 = cos(attribute3.w).toVar();
    const fn = (e) => vec3_2(e.x.mul(cos2).sub(e.z.mul(sin2)), e.y, e.x.mul(sin2).add(e.z.mul(cos2)));
    let x = attribute4.x;
    if (t) {
      const attribute5 = attribute('iTime', 'vec2');
      const points = length(attribute3.xyz.sub(vector3)).mul(propNodesValue).toVar();
      const r = attribute4.z.lessThanEqual(0).select(float(1), propNodesOf2(attribute4.z, points));
      const min2 = min(
        saturate(propNodesValue2.sub(attribute5.x).div(nodeFunctionsNumber3)),
        saturate(attribute5.y.sub(propNodesValue2).div(nodeFunctionsNumber3)),
      );
      const vec2 = vec2_4(propNodesOf2(attribute4.w, points), min(r, min2)).toVar();
      x = attribute4.x.mul(step(vec2.x.add(0.002), vec2.y)).toVar();
      vec2_2.assign(vec2);
      if (attribute2.userData.pattern) {
        vec2_3.assign(attribute4.zw);
      }
    }
    const vec3_3 = vec3_2(n).toVar();
    if (propNodesOf3(i)) {
      positionPrevious.assign(
        fn((r ? positionPrevious : vec3_3).mul(x))
          .add(attribute3.xyz)
          .add(vector3_2),
      );
    }
    positionLocal.assign(fn(vec3_3.mul(x)).add(attribute3.xyz));
    normalLocal.assign(fn(normalLocal));
    vec3.assign(propNodesOf4(attribute4.y));
    vec2.assign(vec2_4(0));
    return positionLocal;
  });
export const wrap2 = (attribute2, t) =>
  propNodesOf5(attribute2, propNodesList2, t, (e, n, r) => {
    const fn = (e) => [0, 1, 2].map((t) => attribute(e + t, 'vec4'));
    const fn2 = (point, t) => vec3_2(point[0].dot(t), point[1].dot(t), point[2].dot(t));
    const o = fn('iRow');
    const attribute2 = attribute('iLook', 'vec4');
    const vec3_3 = vec3_2(e).toVar();
    if (propNodesOf3(r)) {
      positionPrevious.assign(fn2(fn('iWas'), vec4(n ? positionPrevious : vec3_3, 1)));
    }
    positionLocal.assign(fn2(o, vec4(vec3_3, 1)));
    normalLocal.assign(fn2(o, vec4(normalLocal, 0)).normalize());
    vec3.assign(propNodesOf4(attribute2.x));
    vec2.assign(attribute2.yz);
    if (t) {
      vec2_2.assign(vec2_4(max(attribute2.w, 0), min(attribute2.w, 0).add(1)));
    }
    return positionLocal;
  });
function propNodesOf4(y) {
  const floor2 = floor(y.div(65536));
  const floor3 = floor(y.div(256)).sub(floor2.mul(256));
  const y2 = y.sub(floor(y.div(256)).mul(256));
  return sRGBTransferEOTF(vec3_2(floor2, floor3, y2).div(255));
}
function propNodesOf5(attribute, [t, n], r, fn) {
  const table = r ? n : t;
  const o = table.get(attribute);
  if (o) {
    return o;
  }
  const attribute2 = attribute.clone();
  attribute2.name = attribute.name;
  const positionNode = attribute2.positionNode;
  const colorNode = attribute2.colorNode;
  const maskNode = attribute2.maskNode;
  const f = attribute.userData.animated === true;
  attribute2.positionNode = Fn((e) => fn(positionNode ?? positionLocal, f, e))();
  if (!attribute.userData.untinted) {
    attribute2.colorNode = vec4(colorNode ?? materialColor).mul(vec4(vec3, 1));
  }
  if (r) {
    const pattern = attribute.userData.pattern;
    const [n, r] = pattern ? pattern.at(vec2_3) : [xyz, xyz];
    const i = n.greaterThanEqual(vec2_2.x).and(r.lessThan(vec2_2.y));
    attribute2.maskNode = maskNode ? bool(maskNode).and(i) : i;
  }
  if (byKey.has(attribute)) {
    byKey.set(attribute2, byKey.get(attribute));
  } else if (r) {
    byKey.set(attribute2, attribute2.maskShadowNode ?? maskNode);
  }
  table.set(attribute, attribute2);
  return attribute2;
}
