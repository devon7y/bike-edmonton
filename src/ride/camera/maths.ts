// @ts-nocheck
export const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
export const mix = (from, to, share) => from + (to - from) * share;
export const smoothstep = (from, to, value) => {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
};
export const leanOf = (lean, lean2, mix, r) => lean2 + (lean - lean2) * Math.exp(-r / mix);
export const mathsOf = (heading) => heading - 2 * Math.PI * Math.round(heading / (2 * Math.PI));
export const yawOf = (yaw, heading, loose, r) => heading + mathsOf(yaw - heading) * Math.exp(-r / loose);
export class Chest {
  rate;
  damping;
  most;
  off = 0;
  speed = 0;
  last = NaN;
  lastSpeed = 0;
  constructor(rate, damping, most) {
    this.rate = rate;
    this.damping = damping;
    this.most = most;
  }
  rest() {
    this.off = 0;
    this.speed = 0;
    this.last = NaN;
    this.lastSpeed = 0;
  }
  follow(last, t) {
    if (!(t > 0)) {
      return this.give();
    }
    const last2 = last - this.last;
    if (!(Math.abs(last2) < 2)) {
      this.rest();
      this.last = last;
      return 0;
    }
    const lastSpeed = last2 / t;
    const i = this.rate * 2 * Math.PI;
    const a = Math.ceil(t / 0.004);
    const o = t / a;
    this.speed -= lastSpeed - this.lastSpeed;
    this.last = last;
    this.lastSpeed = lastSpeed;
    for (let i2 = 0; i2 < a; i2++) {
      this.speed += (-i * i * this.off - 2 * this.damping * i * this.speed) * o;
      this.off += this.speed * o;
    }
    return this.give();
  }
  give() {
    return this.most * Math.tanh(this.off / this.most);
  }
}
export class Yaw {
  value = 0;
  speed = 0;
  set(value) {
    this.value = value;
    this.speed = 0;
  }
  to(e, t, n) {
    const r = this.value - e;
    const i = Math.exp(-t * n);
    const speed = this.speed + t * r;
    this.value = e + (r + speed * n) * i;
    this.speed = (this.speed - t * speed * n) * i;
    return this.value;
  }
}
export function smoothNoise(now, t, n) {
  const r = now * t + n * 17.13;
  const i = Math.floor(r);
  const a = r - i;
  return mix(mathsOf2(i, n), mathsOf2(i + 1, n), a * a * a * (a * (6 * a - 15) + 10));
}
function mathsOf2(e, t) {
  let n = Math.imul(e ^ Math.imul(t + 11, 668265263), 374761393);
  n = Math.imul(n ^ (n >>> 15), 739982445);
  return ((n ^ (n >>> 13)) >>> 0) / 2147483648 - 1;
}
