// @ts-nocheck
import { clamp, headingOf, smoothstep, wrapAngle } from '../core/maths.ts';

const turningNumber = 40;
export class Turning {
  x = 0;
  z = 0;
  yaw = 0;
  speed = 0;
  bend = 0;
  px = new Float64Array(41);
  pz = new Float64Array(41);
  far = new Float64Array(41);
  gone = 0;
  long = 1;
  end = 0;
  start(e, t, n) {
    const distance = Math.hypot(t.x - e.x, t.z - e.z);
    const i = clamp(distance * 0.42, 0.4, 5);
    const x = e.x + Math.sin(e.yaw) * i;
    const z = e.z - Math.cos(e.yaw) * i;
    const x2 = t.x - Math.sin(t.yaw) * i;
    const z2 = t.z + Math.cos(t.yaw) * i;
    for (let i = 0; i <= turningNumber; i++) {
      const r = i / turningNumber;
      const i2 = 1 - r;
      const l = i2 * i2 * i2;
      const u = 3 * i2 * i2 * r;
      const d = 3 * i2 * r * r;
      const f = r * r * r;
      this.px[i] = l * e.x + u * x + d * x2 + f * t.x;
      this.pz[i] = l * e.z + u * z + d * z2 + f * t.z;
      this.far[i] = i ? this.far[i - 1] + Math.hypot(this.px[i] - this.px[i - 1], this.pz[i] - this.pz[i - 1]) : 0;
    }
    this.long = Math.max(0.01, this.far[turningNumber]);
    this.gone = 0;
    this.end = t.yaw;
    this.x = e.x;
    this.z = e.z;
    this.yaw = e.yaw;
    this.speed = clamp(n, 0.6, 4);
  }
  step(e) {
    const long = this.long - this.gone;
    const n = Math.min(2.6, Math.sqrt(2.2 * long) + 0.12);
    this.speed += clamp(n - this.speed, -3 * e, 1.6 * e);
    this.gone = Math.min(this.long, this.gone + this.speed * e);
    let r = 1;
    while (r < turningNumber && this.far[r] < this.gone) {
      r++;
    }
    const i = (this.gone - this.far[r - 1]) / Math.max(0.000001, this.far[r] - this.far[r - 1]);
    this.x = this.px[r - 1] + (this.px[r] - this.px[r - 1]) * i;
    this.z = this.pz[r - 1] + (this.pz[r] - this.pz[r - 1]) * i;
    const yaw = this.yaw;
    const o = headingOf(this.px[r] - this.px[r - 1], this.pz[r] - this.pz[r - 1]);
    const s = wrapAngle(
      o +
        wrapAngle(
          (r < turningNumber ? headingOf(this.px[r + 1] - this.px[r], this.pz[r + 1] - this.pz[r]) : this.end) - o,
        ) *
          i *
          0.5 +
        wrapAngle(this.end - o) * smoothstep(0.94, 1, this.gone / this.long),
    );
    this.yaw = wrapAngle(yaw + wrapAngle(s - yaw) * Math.min(1, e * 14));
    this.bend = this.speed > 0.05 ? wrapAngle(this.yaw - yaw) / (this.speed * e) : 0;
    return long < 0.02;
  }
}
