// @ts-nocheck
import { AttributeNode, StorageBufferAttribute, Vector2 } from 'three/webgpu';
import {
  cos,
  float,
  floor,
  length,
  min,
  saturate,
  sin,
  storage,
  uint,
  uintBitsToFloat,
  uniform,
  unpackSnorm4x8,
  unpackUnorm2x16,
  unpackUnorm4x8,
  uvec2,
  uvec3,
  uvec4,
  varying,
  vec2,
  vec3,
  vec4,
  vertexIndex,
} from 'three/tsl';
import { nodeFunctionsNumber3 } from '../node-functions.ts';
import { propNodesOf2, propNodesValue, propNodesValue2, vector3, vector3_2 } from '../props/prop-nodes.ts';
import { layout, layout2 } from './view.ts';
import { size, viewShaderNumber2, viewShaderNumber4 } from './view-shader.ts';
import { formatsNumber3, formatsValue2 } from './formats.ts';
import { limitsOf2 } from './limits.ts';

const prototype = AttributeNode.prototype;
const generate = prototype.generate;
prototype.generate = function (e) {
  const { object: object2, shaderStage } = e;
  const pulled = object2?.userData.pulled?.[this.getAttributeName(e)];
  if (!pulled) {
    return generate.call(this, e);
  }
  const nodeType = this.getNodeType(e);
  return shaderStage === 'vertex' ? pulled.build(e, nodeType) : varying(this).build(e, nodeType);
};
export class Looks {
  node;
  backend;
  kind;
  now;
  constructor(backend, kind, now) {
    this.backend = backend;
    this.kind = kind;
    this.now = now;
    const r = this.of(now);
    this.node = storage(r, kind, r.count).toReadOnly();
  }
  of(buffer) {
    const t = this.kind === 'uvec4' ? 4 : this.kind === 'vec2' ? 2 : 1;
    const storageBufferAttribute = new StorageBufferAttribute(
      this.kind.startsWith('u') ? new Uint32Array() : new Float32Array(),
      t,
    );
    storageBufferAttribute.count = Math.floor(buffer.size / 4 / t);
    this.backend.get(storageBufferAttribute).buffer = buffer;
    return storageBufferAttribute;
  }
  set buffer(now) {
    if (now !== this.now) {
      this.now = now;
      this.node.value = this.of(now);
    }
  }
  at(e) {
    return this.node.element(e);
  }
}
export const vector2 = uniform(new Vector2());
const looksOf = (from) =>
  from.length === 1
    ? from[0]
    : from.length === 2
      ? vec2(from[0], from[1])
      : from.length === 3
        ? vec3(from[0], from[1], from[2])
        : vec4(from[0], from[1], from[2], from[3]);
const looksOf2 = (from) =>
  from.length === 1
    ? from[0]
    : from.length === 2
      ? uvec2(from[0], from[1])
      : from.length === 3
        ? uvec3(from[0], from[1], from[2])
        : uvec4(from[0], from[1], from[2], from[3]);
function looksOf3(field, fn) {
  const { size, bytes, normalized, real, signed } = field;
  if (real) {
    return looksOf(
      Array.from(
        {
          length: size,
        },
        (_, index) => uintBitsToFloat(fn(index)),
      ),
    );
  }
  if (bytes === 4) {
    return looksOf2(
      Array.from(
        {
          length: size,
        },
        (_, index) => fn(index),
      ),
    );
  }
  if (normalized && bytes === 1 && size === 4) {
    return signed ? unpackSnorm4x8(fn(0)) : unpackUnorm4x8(fn(0));
  }
  if (normalized && bytes === 2 && size === 2 && !signed) {
    return unpackUnorm2x16(fn(0));
  }
  const bytes2 = bytes * 8;
  const c = 4 / bytes;
  const l = 2 ** (bytes2 - +!!signed) - 1;
  const fn2 = (e) =>
    fn(Math.floor(e / c))
      .shiftRight((e % c) * bytes2)
      .bitAnd(2 ** bytes2 - 1);
  return !normalized && !signed
    ? looksOf2(
        Array.from(
          {
            length: size,
          },
          (_, index) => fn2(index),
        ),
      )
    : looksOf(
        Array.from(
          {
            length: size,
          },
          (_, index) => {
            const float2 = float(fn2(index));
            const float3 = signed ? float2.sub(float2.greaterThan(l).select(float(2 ** bytes2), float(0))) : float2;
            return normalized ? float3.div(l).max(-1) : float3;
          },
        ),
      );
}
export function pulledOf(sources, layout3, layout4) {
  const vertexIndex2 = vertexIndex;
  const i = sources.shown.at(vertexIndex2.shiftRight(8));
  const bitAnd = vertexIndex2.bitAnd(255);
  const w = i.w.add(bitAnd).mul(formatsValue2);
  const x = i.x.add(bitAnd.mul(layout3.stride));
  const fn = (t) => sources.words.at(t);
  const fn2 = (t) => sources.shapes.at(w.add(t));
  const fn3 = (e) => float(e);
  const attributes = {
    position:
      formatsValue2 === 2
        ? vec3(
            fn3(fn2(0).bitAnd(2097151)),
            fn3(fn2(0).shiftRight(21).bitOr(fn2(1).bitAnd(1023).shiftLeft(11))),
            fn3(fn2(1).shiftRight(10)),
          )
            .mul(formatsNumber3)
            .sub(256)
        : vec3(sources.shapes.at(w), sources.shapes.at(w.add(1)), sources.shapes.at(w.add(2))),
  };
  let x2 = x;
  if (layout3.row) {
    const vertexIndex = fn(x.add(1));
    const vertexIndex2 = fn(x);
    const x3 = i.x.add(vertexIndex2);
    x2 = i.x.add(vertexIndex.bitAnd(16777215));
    attributes.uv = limitsOf2(vertexIndex.shiftRight(24), vertexIndex2, () =>
      vec2(uintBitsToFloat(fn(x3)), uintBitsToFloat(fn(x3.add(1)))),
    );
  }
  for (const field of layout3.fields) {
    attributes[field.name] = looksOf3(field, (t) => sources.words.at(x2.add(field.at + t)));
  }
  const bitAnd2 = i.z.bitAnd((1 << 20) - 1);
  const shiftRight = i.z.shiftRight(20);
  const bitAnd3 = bitAnd2.mul(8);
  const fn4 = (t) => sources.standing.at(bitAnd3.add(t));
  const _ = vec2(floor(fn4(6).div(2 * viewShaderNumber4)), fn4(6).mod(2 * viewShaderNumber4))
    .sub(viewShaderNumber4)
    .mul(128)
    .sub(vector2);
  const vec3_2 = vec3(fn4(0).add(_.x), fn4(1), fn4(2).add(_.y));
  const y = fn4(3);
  const b = fn4(4);
  const x3 = fn4(5);
  const S = sources.table.at(shiftRight);
  const iTime = sources.table.at(uint(fn4(7)).add(viewShaderNumber2));
  if (layout4 === layout) {
    attributes.iAt = vec4(vec3_2, y);
    attributes.iLook = vec4(b, x3, S.x, S.y);
    attributes.iTime = iTime;
    return attributes;
  }
  const bitAnd4 = bitAnd2.mul(layout2.stride);
  const fn5 = (t) => looksOf([0, 1, 2, 3].map((n) => sources.moving.at(bitAnd4.add(t * 4 + n))));
  if (layout4) {
    layout2.fields.forEach(([e], index) => {
      attributes[e] = fn5(index);
    });
    return attributes;
  }
  const lessThanEqual = shiftRight.equal(size);
  const sin2 = sin(y).mul(b);
  const cos2 = cos(y).mul(b);
  const float2 = float(0);
  const fn6 = (e) => [
    vec4(cos2, float2, sin2.negate(), e.x),
    vec4(float2, b, float2, e.y),
    vec4(sin2, float2, cos2, e.z),
  ];
  fn6(vec3_2).forEach((e, index) => {
    attributes['iRow' + index] = lessThanEqual.select(fn5(index), e);
  });
  fn6(vec3_2.add(vector3_2)).forEach((e, index) => {
    attributes['iWas' + index] = lessThanEqual.select(fn5(3 + index), e);
  });
  const points = length(vec3_2.sub(vector3)).mul(propNodesValue);
  const points2 = propNodesValue2;
  const min2 = min(
    S.x.lessThanEqual(0).select(float(1), propNodesOf2(S.x, points)),
    min(
      saturate(points2.sub(iTime.x).div(nodeFunctionsNumber3)),
      saturate(iTime.y.sub(points2).div(nodeFunctionsNumber3)),
    ),
  );
  attributes.iLook = lessThanEqual.select(
    fn5(6),
    vec4(x3, float2, float2, min2.lessThan(1).select(min2.sub(1), propNodesOf2(S.y, points))),
  );
  return attributes;
}
