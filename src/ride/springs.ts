// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';

export const vector3 = new Vector3(1, 0, 0);
export const vector3_2 = new Vector3(0, 1, 0);
const vector3_3 = new Vector3(0, 0, 1);
export const clamp = (value, low = 0, high = 1) => (value < low ? low : value > high ? high : value);
export const mix = (from, to, share) => from + (to - from) * share;
export const smoothstep = (from, to, value) => {
  const share = clamp((value - from) / (to - from));
  return share * share * (3 - 2 * share);
};
export const shareOf = (e, t, off) => {
  const clamp2 = clamp((off - e) / (t - e));
  return clamp2 * clamp2 * clamp2 * (clamp2 * (clamp2 * 6 - 15) + 10);
};
export const springsOf = (e, t) => 1 - Math.exp(-e / t);
export class Spring {
  hz;
  damping;
  x = 0;
  v = 0;
  constructor(hz, damping) {
    this.hz = hz;
    this.damping = damping;
  }
  to(e, t) {
    const n = 2 * Math.PI * this.hz;
    const damping = this.damping;
    const x = this.x - e;
    if (damping < 0.999) {
      const a = n * Math.sqrt(1 - damping * damping);
      const o = Math.exp(-damping * n * t);
      const cos = Math.cos(a * t);
      const sin = Math.sin(a * t);
      const l = (this.v + damping * n * x) / a;
      this.x = e + o * (x * cos + l * sin);
      this.v = o * (this.v * cos - ((damping * n * this.v + n * n * x) / a) * sin);
    } else {
      const r = Math.exp(-n * t);
      const v = this.v + n * x;
      this.x = e + r * (x + v * t);
      this.v = r * (this.v - n * v * t);
    }
    return this.x;
  }
  rest(x = 0) {
    this.x = x;
    this.v = 0;
  }
}
export class Thrown {
  most;
  spring;
  last = NaN;
  speed = 0;
  constructor(hz, damping, most) {
    this.most = most;
    this.spring = new Spring(hz, damping);
  }
  to(last, t) {
    if (t <= 0) {
      return this.spring.x;
    }
    const speed = (last - this.last) / t;
    if (Math.abs(speed) < 12) {
      this.spring.v -= speed - this.speed;
      this.speed = speed;
    } else {
      this.spring.rest();
      this.speed = 0;
    }
    this.last = last;
    const to = this.spring.to(0, t);
    if (Math.abs(to) > this.most) {
      this.spring.x = Math.sign(to) * this.most;
      if (this.spring.v * to > 0) {
        this.spring.v *= 0.5;
      }
    }
    return this.spring.x;
  }
}
export const springsOf2 = (time, t) =>
  0.5 * Math.sin(time * 0.83 + t * 12.9) +
  0.3 * Math.sin(time * 1.91 + t * 7.1) +
  0.2 * Math.sin(time * 3.37 + t * 3.3);
const quaternion = new Quaternion();
export const springsOf3 = (quaternion2, t, n, r = 0) =>
  quaternion2
    .setFromAxisAngle(vector3_2, -t)
    .multiply(quaternion.setFromAxisAngle(vector3, -n))
    .multiply(quaternion.setFromAxisAngle(vector3_3, -r));
