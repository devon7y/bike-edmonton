// @ts-nocheck
import { Matrix4, OrthographicCamera, Vector3 } from 'three/webgpu';

const shadowFrameList = [-8000, 13000, -23000, 9000, -60, 620];
const shadowFrameNumber = 420;
const shadowFrameNumber2 = 160;
const shadowFrameNumber3 = 560;
export class Frame {
  side = new Vector3(1, 0, 0);
  rise = new Vector3(0, 0, -1);
  sun = new Vector3(0, 1, 0);
  into = new Matrix4();
  top = 0;
  range = 1;
  window = false;
  up = 0;
  set(e) {
    const { side, rise, sun } = this;
    sun.copy(e).normalize();
    side.set(sun.z, 0, -sun.x);
    if (side.lengthSq() < 1e-8) {
      side.set(1, 0, 0);
    }
    side.normalize();
    rise.crossVectors(sun, side);
    this.into.makeBasis(side, rise, sun).transpose();
    const fn = (e, t, n) => Math.max(e * t, e * n);
    const [a, o, s, c, l, u] = shadowFrameList;
    this.top = Math.ceil(fn(sun.x, a, o) + fn(sun.y, l, u) + fn(sun.z, s, c));
    this.range = this.top + Math.ceil(fn(-sun.x, a, o) + fn(-sun.y, l, u) + fn(-sun.z, s, c));
    if (this.window) {
      this.up = Math.min(4000, Math.ceil(shadowFrameNumber / Math.max(0.05, sun.y)) + shadowFrameNumber2 + 240);
      this.range = this.up + shadowFrameNumber3;
    }
  }
}
const shadowFrameOf = (rect, rect2) =>
  rect.u0 < rect2.u1 && rect2.u0 < rect.u1 && rect.v0 < rect2.v1 && rect2.v0 < rect.v1;
const shadowFrameOf2 = (rect) => (rect.u1 - rect.u0) * (rect.v1 - rect.v0);
export class Camera extends OrthographicCamera {
  basis = new Matrix4();
  constructor() {
    super();
    this.near = 0;
    this.matrixAutoUpdate = false;
    this.layers.disableAll();
  }
  aim({ side, rise, sun, range }, i, rect, o) {
    const s = ((rect.u0 + rect.u1) / 2) * o;
    const c = (-(rect.v0 + rect.v1) / 2) * o;
    this.right = ((rect.u1 - rect.u0) / 2) * o;
    this.left = -this.right;
    this.top = ((rect.v1 - rect.v0) / 2) * o;
    this.bottom = -this.top;
    this.far = range;
    this.updateProjectionMatrix();
    this.basis.makeBasis(side, rise, sun);
    this.matrix
      .copy(this.basis)
      .setPosition(
        side.x * s + rise.x * c + sun.x * i,
        side.y * s + rise.y * c + sun.y * i,
        side.z * s + rise.z * c + sun.z * i,
      );
    this.matrix.decompose(this.position, this.quaternion, this.scale);
    this.updateMatrixWorld(true);
  }
}
const shadowFrameNumber4 = 32;
const shadowFrameNumber5 = 40;
const shadowFrameNumber6 = 5;
const vector3 = new Vector3();
export class ShadowFrame {
  plan;
  size;
  texel;
  strip;
  sure;
  stale = true;
  idle = true;
  u = 0;
  v = 0;
  u0 = 0;
  v0 = 0;
  cu = 0;
  cv = 0;
  top = 0;
  moved = false;
  due = [];
  dirty = [];
  constructor(plan, size) {
    this.plan = plan;
    this.size = size;
    this.texel = (2 * plan.half) / size;
    this.strip = size / shadowFrameNumber4;
    this.sure = plan.half - (this.strip + 2) * this.texel;
  }
  follow(plan, t, n, r) {
    const { texel, size, strip, due } = this;
    for (const make of this.dirty) {
      make.age++;
      make.still++;
    }
    vector3.copy(t).addScaledVector(n, this.plan.ahead + r);
    this.cu = vector3.dot(plan.side) / texel;
    this.cv = -vector3.dot(plan.rise) / texel;
    const cu = this.cu - size / 2;
    const cv = this.cv - size / 2;
    let u = 0;
    let d = 0;
    this.moved = false;
    if (plan.window) {
      if (this.stale || Math.abs(vector3.dot(plan.sun) + plan.up - this.top) > shadowFrameNumber2) {
        this.top = Math.round(vector3.dot(plan.sun) + plan.up);
        this.stale = this.moved = true;
      }
    } else {
      this.top = plan.top;
    }
    if (!this.stale) {
      if (Math.abs(cu - this.u) > strip) {
        u = Math.round((cu - this.u) / strip) * strip;
      }
      if (Math.abs(cv - this.v) > strip) {
        d = Math.round((cv - this.v) / strip) * strip;
      }
      if (Math.abs(u) > size / 2 || Math.abs(d) > size / 2) {
        this.stale = true;
      }
    }
    if (this.stale) {
      this.u = this.u0 = Math.round(cu / strip) * strip;
      this.v = this.v0 = Math.round(cv / strip) * strip;
      due.length = this.dirty.length = 0;
      due.push(this.whole());
      this.stale = false;
    } else {
      if (u) {
        this.u += u;
        this.draw(
          u > 0
            ? {
                u0: this.u + size - u,
                u1: this.u + size,
                v0: this.v,
                v1: this.v + size,
              }
            : {
                u0: this.u,
                u1: this.u - u,
                v0: this.v,
                v1: this.v + size,
              },
        );
      }
      if (d) {
        this.v += d;
        this.draw(
          d > 0
            ? {
                v0: this.v + size - d,
                v1: this.v + size,
                u0: this.u,
                u1: this.u + size,
              }
            : {
                v0: this.v,
                v1: this.v - d,
                u0: this.u,
                u1: this.u + size,
              },
        );
      }
    }
  }
  corner() {
    this.due.push({
      u0: this.u,
      v0: this.v,
      u1: this.u + 16,
      v1: this.v + 16,
    });
  }
  whole() {
    return {
      u0: this.u,
      v0: this.v,
      u1: this.u + this.size,
      v1: this.v + this.size,
    };
  }
  isWhole(rect) {
    return (
      rect.u1 - rect.u0 === this.size && rect.v1 - rect.v0 === this.size && rect.u0 === this.u0 && rect.v0 === this.v0
    );
  }
  touch(e) {
    const clip = this.clip(e);
    if (clip) {
      for (let count = this.dirty.length - 1; count >= 0; count--) {
        const rect = this.dirty[count];
        const rect2 = {
          u0: Math.min(rect.u0, clip.u0),
          v0: Math.min(rect.v0, clip.v0),
          u1: Math.max(rect.u1, clip.u1),
          v1: Math.max(rect.v1, clip.v1),
        };
        if (!(
          shadowFrameOf2(rect2) > 1.25 * (shadowFrameOf2(rect) + shadowFrameOf2(clip)) &&
          !(shadowFrameOf(rect, clip) && this.dirty.length > 4)
        )) {
          Object.assign(rect, rect2, {
            still: 0,
          });
          return;
        }
      }
      this.dirty.push({
        ...clip,
        age: 0,
        still: 0,
      });
    }
  }
  change(e) {
    let t = -1;
    for (let i = 0; i < this.dirty.length; i++) {
      const dirty = this.dirty[i];
      if (
        (e || dirty.still > shadowFrameNumber6 || dirty.age > shadowFrameNumber5) &&
        (t < 0 || dirty.age > this.dirty[t].age)
      ) {
        t = i;
      }
    }
    if (t < 0) {
      return false;
    }
    const [n] = this.dirty.splice(t, 1);
    const clip = this.clip(n);
    if (clip) {
      this.draw(clip);
    }
    return clip !== null;
  }
  get waiting() {
    return this.dirty.length > 0;
  }
  get waits() {
    for (const slot of this.dirty) {
      if (slot.age > shadowFrameNumber5) {
        return true;
      }
    }
    return false;
  }
  get crowded() {
    if (this.due.length < 2) {
      return false;
    }
    let e = 0;
    for (const rect of this.due) {
      e += shadowFrameOf2(rect);
    }
    return this.due.length > 5 || e > this.size * this.size * 0.7;
  }
  clip(rect) {
    const { u, v, size } = this;
    const rect2 = {
      u0: Math.max(u, Math.floor(rect.u0 / 16) * 16 - 16),
      v0: Math.max(v, Math.floor(rect.v0 / 16) * 16 - 16),
      u1: Math.min(u + size, Math.ceil(rect.u1 / 16) * 16 + 16),
      v1: Math.min(v + size, Math.ceil(rect.v1 / 16) * 16 + 16),
    };
    return rect2.u1 > rect2.u0 && rect2.v1 > rect2.v0 ? rect2 : null;
  }
  draw(rect) {
    const { size, u0, v0 } = this;
    const fn = (e, n, r) => {
      const i = r + Math.ceil((e + 1 - r) / size) * size;
      return i < n ? [e, i, n] : [e, n];
    };
    const list = fn(rect.u0, rect.u1, u0);
    const list2 = fn(rect.v0, rect.v1, v0);
    for (let i = 0; i + 1 < list.length; i++) {
      for (let i2 = 0; i2 + 1 < list2.length; i2++) {
        this.due.push({
          u0: list[i],
          u1: list[i + 1],
          v0: list2[i2],
          v1: list2[i2 + 1],
        });
      }
    }
  }
  column(e) {
    const t = (e - this.u0) % this.size;
    return t < 0 ? t + this.size : t;
  }
  row(e) {
    const t = (e - this.v0) % this.size;
    return t < 0 ? t + this.size : t;
  }
}
