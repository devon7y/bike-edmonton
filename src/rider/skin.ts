// @ts-nocheck
import {
  Fn,
  attribute,
  buffer,
  cos,
  float,
  normalGeometry,
  normalLocal,
  positionGeometry,
  positionLocal,
  positionPrevious,
  sin,
  uint,
  uniform,
  vec3,
  vec4,
} from 'three/tsl';
import { Vector4 } from 'three/webgpu';
import { figureGeometryNumber } from './figure-geometry.ts';

const skinNumber = 3;
export const skinOf = (point, vec4) => vec3(point[0].dot(vec4), point[1].dot(vec4), point[2].dot(vec4));
export const bones = {
  rows(e, t = false) {
    return t ? skinValue2 : skinValue;
  },
};
const skinOf2 = (e, t) => uniform(new Vector4()).onObjectUpdate((n, r) => n.object.userData.bones.first(e, t, r.value));
const skinValue = [0, 1, 2].map((e) => skinOf2(e, false));
const skinValue2 = [0, 1, 2].map((e) => skinOf2(e, true));
export class Skin {
  bones;
  rest;
  now;
  was;
  nowNode;
  wasNode;
  bent;
  bentNode;
  fresh = true;
  loose = uniform(0).onObjectUpdate((e) => +!!e.object.userData.loose);
  constructor(bones, rest) {
    this.bones = bones;
    this.rest = rest;
    const count = bones.length * skinNumber;
    this.now = new Float32Array(count * 4);
    this.was = new Float32Array(count * 4);
    this.bent = new Float32Array(bones.length * 4);
    this.bentNode = buffer(this.bent, 'vec4', bones.length);
    this.nowNode = buffer(this.now, 'vec4', count);
    this.wasNode = buffer(this.was, 'vec4', count);
  }
  take() {
    if (!this.fresh) {
      this.was.set(this.now);
    }
    for (let i = 0; i < this.bent.length; i += 4) {
      this.bent[i + 2] = this.bent[i];
      this.bent[i + 3] = this.bent[i + 1];
    }
    for (let i = 0, t = 0; i < this.bones.length; i++) {
      const elements = this.bones[i].matrixWorld.elements;
      const { x, y, z } = this.rest[i];
      for (let e = 0; e < skinNumber; e++, t += 4) {
        const element = elements[e];
        const element2 = elements[4 + e];
        const element3 = elements[8 + e];
        this.now[t] = element;
        this.now[t + 1] = element2;
        this.now[t + 2] = element3;
        this.now[t + 3] = elements[12 + e] - element * x - element2 * y - element3 * z;
      }
    }
    this.fresh &&= (this.was.set(this.now), false);
  }
  bend(e, t, n) {
    this.bent[e * 4] = t;
    this.bent[e * 4 + 1] = n;
  }
  jump() {
    this.fresh = true;
  }
  rows(e, t = false) {
    const wasNode = t ? this.wasNode : this.nowNode;
    return [0, 1, 2].map((t) => wasNode.element(e.mul(skinNumber).add(t)));
  }
  first(e, t, n) {
    return n.fromArray(t ? this.was : this.now, e * 4);
  }
  air = uniform(new Vector4());
  blow(e, t) {
    const air = this.air.value;
    air.set(e, (air.y + t * (5 + 15 * e)) % 628.3185, air.x, air.y);
  }
  position(e = 0) {
    const fn = (e) => uint(this.bones.findIndex((bone) => bone.name === e));
    const fn2 = (e) => {
      const uint = attribute('bone', 'uvec4')[e].toUint();
      const r = uint
        .lessThan(fn('lowerarm_l'))
        .or(uint.greaterThanEqual(fn('clavicle_r')).and(uint.lessThan(fn('lowerarm_r'))));
      const i = positionGeometry.x.lessThan(0).select(fn('lowerarm_l'), fn('lowerarm_r'));
      return r.and(this.loose.greaterThan(0.5)).select(i, uint);
    };
    const fn3 = (e) => {
      const attribute2 = attribute('share', 'vec4');
      const r = e;
      return [0, 1, 2].map((e) => {
        const fn = (i) => r.element(fn2(i).mul(skinNumber).add(e)).mul(attribute2[i]);
        return fn('x').add(fn('y')).add(fn('z')).add(fn('w')).toVar();
      });
    };
    return Fn((t) => {
      const attribute2 = attribute('share', 'vec4');
      const bentNode = this.bentNode;
      const fn = (e) => bentNode.element(fn2(e)).mul(attribute2[e]);
      const frame = fn('x').add(fn('y')).add(fn('z')).add(fn('w')).toVar();
      const [c, depth, look] = [0, 1, 2].map((e) => attribute('crease' + e, 'vec4'));
      const point = [c.xyz.mul(figureGeometryNumber), vec3(depth.zw, look.x).mul(figureGeometryNumber)];
      const point2 = [vec3(c.w, depth.xy), look.yzw];
      const attribute3 = attribute('made', 'uvec4');
      const m = attribute3.y.equal(2).select(attribute3.w.toFloat().div(255), float(0));
      const positionGeometry2 = positionGeometry;
      const fn4 = (e) => [
        positionGeometry2.y
          .mul(34)
          .add(e)
          .add(sin(positionGeometry2.x.mul(19).add(e.mul(0.61))).mul(1.4)),
        positionGeometry2.y.mul(71).sub(positionGeometry2.x.mul(40)).add(e.mul(1.7)).add(1.3),
      ];
      const fn5 = (e, t) => {
        const [n, r] = fn4(t);
        return sin(n).mul(0.0085).add(sin(r).mul(0.0028)).add(0.006).mul(e).mul(m);
      };
      const fn6 = (e, t) => {
        const [n, r] = fn4(t);
        return vec3(0, cos(n).mul(-0.29).sub(cos(r).mul(0.2)), 0)
          .mul(e)
          .mul(m);
      };
      const { air } = this;
      const fn7 = (e, t, n) =>
        vec4(
          positionGeometry2
            .add(point[0].mul(e.x))
            .add(point[1].mul(e.y))
            .add(normalGeometry.mul(fn5(t, n))),
          1,
        );
      const x = fn3(this.nowNode);
      if (t.needsPreviousData()) {
        positionPrevious.assign(skinOf(fn3(this.wasNode), fn7(frame.zw, air.z, air.w)));
      }
      const S = frame.x.add(frame.y).oneMinus().max(0);
      normalLocal.assign(
        skinOf(
          x,
          vec4(normalGeometry.mul(S).add(point2[0].mul(frame.x)).add(point2[1].mul(frame.y)).add(fn6(air.x, air.y)), 0),
        ).normalize(),
      );
      const points = skinOf(x, fn7(frame.xy, air.x, air.y));
      positionLocal.assign(e ? points.sub(normalLocal.mul(e)) : points);
      return positionLocal;
    })();
  }
}
