// @ts-nocheck
export const makeFlightMaths = () => ({
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  pitch: 0,
  roll: 0,
  fov: 58,
});
export const flightMathsOf = (e, t) => Object.assign(t, e);
export const flightMathsOf2 = (from, to, at) => {
  const r = Math.min(1, Math.max(0, (at - from) / (to - from)));
  return r * r * r * (r * (6 * r - 15) + 10);
};
const flightMathsOf3 = (yaw, yaw2) => {
  const n = (yaw2 - yaw) % (2 * Math.PI);
  return n > Math.PI ? n - 2 * Math.PI : n < -Math.PI ? n + 2 * Math.PI : n;
};
const flightMathsNumber = 5;
const flightMathsOf4 = (at, y) => flightMathsNumber * (Math.exp(at * Math.log(1 + y / flightMathsNumber)) - 1);
export const flightMathsOf5 = (height, y) =>
  Math.log(1 + height / flightMathsNumber) / Math.log(1 + y / flightMathsNumber);
const flightMathsNumber2 = 1024;
const to = 0.85;
const flightMathsList = [2, 16];
const flightMathsNumber3 = 12;
const flightMathsNumber4 = 5;
const flightMathsNumber5 = 3.5;
const flightMathsNumber6 = 1;
const reach = 2500;
const flightMathsList2 = [1.5, 1.2, 0.95, 0.7, 0.5, 0.3, 0.12];
export class Square {
  sum = new Float64Array(1025);
  length = 1;
  plan(e, t, entry) {
    const r = makeFlightMaths();
    const i = makeFlightMaths();
    const sum = this.sum;
    const headings = (entry.headings = new Float64Array(1025).fill(e.yaw));
    for (let i = 1, yaw = e.yaw; i < flightMathsNumber2; i++) {
      flightMathsOf6(e, t, entry, i / flightMathsNumber2, r);
      headings[i] = yaw += flightMathsOf3(
        yaw,
        Math.atan2(e.x + Math.sin(e.yaw) * flightMathsNumber3 - r.x, r.z - e.z + Math.cos(e.yaw) * flightMathsNumber3),
      );
      headings.fill(yaw, i);
    }
    flightMathsOf6(e, t, entry, 0, r);
    for (let i2 = 1; i2 <= flightMathsNumber2; i2++) {
      flightMathsOf6(e, t, entry, i2 / flightMathsNumber2, i);
      const at = (r.y + i.y) / 2 - e.y + flightMathsNumber;
      sum[i2] =
        sum[i2 - 1] +
        ((1 + 0.5 * flightMathsOf2(220, 900, at)) * Math.hypot(i.x - r.x, (i.y - r.y) * 1.4, i.z - r.z)) / at +
        Math.hypot(flightMathsOf3(r.yaw, i.yaw), i.pitch - r.pitch) * 2.2;
      flightMathsOf(i, r);
    }
    this.length = sum[flightMathsNumber2];
    for (let i = 1; i <= flightMathsNumber2; i++) {
      sum[i] /= this.length;
    }
  }
  q(e) {
    if (e <= 0) {
      return 0;
    }
    if (e >= 1) {
      return 1;
    }
    const sum = this.sum;
    let n = 0;
    let r = flightMathsNumber2;
    while (r - n > 1) {
      const i = (n + r) >> 1;
      if (sum[i] <= e) {
        n = i;
      } else {
        r = i;
      }
    }
    return (n + (e - sum[n]) / (sum[r] - sum[n] || 1)) / flightMathsNumber2;
  }
  share(e) {
    const t = Math.min(1, Math.max(0, e)) * flightMathsNumber2;
    const n = Math.min(1023, Math.floor(t));
    return this.sum[n] + (this.sum[n + 1] - this.sum[n]) * (t - n);
  }
}
export class Span {
  at = 0;
  speed = 0;
  gather = 0.7;
  move(at, t, n, r = 0, i = 0) {
    const at2 = Math.abs(at - this.at);
    const o = at ? 1 : -1;
    if (at2 === 0) {
      this.speed = 0;
      return true;
    }
    const s = t * 0.62;
    const c = t * 0.025;
    let l = Math.min(t, Math.sqrt(2 * s * at2) + c);
    if (r > 0 && i > 0) {
      l = Math.min(l, Math.max(c * 0.08, (this.at - r) / i));
    } else if (r > 0) {
      l = Math.min(l, Math.max(c, Math.sqrt(2 * s * Math.max(0, this.at - r))));
    }
    const u = l * o;
    const d = (u > this.speed ? 1 : -1) * t * n * (Math.abs(u) < Math.abs(this.speed) ? 1.4 : this.gather);
    this.speed = Math.abs(u - this.speed) <= Math.abs(d) ? u : this.speed + d;
    this.at += this.speed * n;
    if (at ? this.at >= 1 : this.at <= 0) {
      this.at = at;
      this.speed = 0;
      return true;
    }
    this.at = Math.min(1, Math.max(0, this.at));
    return false;
  }
}
export function flightMathsOf6(e, t, entry, at, i) {
  if (at <= 0) {
    return flightMathsOf(e, i);
  }
  if (at >= 1) {
    return flightMathsOf(t, i);
  }
  const y = t.y - e.y;
  const at2 = flightMathsOf4(at, y);
  const s = (at2 / y) ** 1.9;
  const c = flightMathsOf2(0.5, 9, at2);
  const at3 = entry.reach * (1 - Math.exp((-entry.run * at2) / entry.reach)) * (1 - s);
  const u = entry.axis
    ? ((entry.axis.x - e.x) * Math.cos(entry.axis.yaw) + (entry.axis.z - e.z) * Math.sin(entry.axis.yaw)) * c * (1 - s)
    : 0;
  const x = e.x + (entry.axis ? Math.cos(entry.axis.yaw) * u : 0) + entry.bx * at3 + (t.x - e.x) * s;
  const z = e.z + (entry.axis ? Math.sin(entry.axis.yaw) * u : 0) + entry.bz * at3 + (t.z - e.z) * s;
  const y2 = e.y + at2 + (entry.over ?? 0) * flightMathsOf2(0, to, at3) * (1 - flightMathsOf2(...flightMathsList, at3));
  const m = e.x + Math.sin(e.yaw) * flightMathsNumber3 - x;
  const h = e.z - Math.cos(e.yaw) * flightMathsNumber3 - z;
  const distance = Math.hypot(m, h);
  let angle = Math.atan2(m, -h);
  if (entry.headings) {
    angle += 2 * Math.PI * Math.round((entry.headings[Math.round(at * flightMathsNumber2)] - angle) / (2 * Math.PI));
  } else {
    angle = e.yaw + flightMathsOf3(e.yaw, angle);
  }
  const angle2 = Math.atan2(e.y + Math.tan(e.pitch) * flightMathsNumber3 - y2, distance);
  const y3 = 1 - flightMathsOf2(0, 0.21, at);
  const b = flightMathsOf2(0.55, 1, at);
  let yaw = e.yaw + (angle - e.yaw) * (1 - y3);
  let pitch = e.pitch + (angle2 - e.pitch) * (1 - y3);
  yaw += flightMathsOf3(yaw, t.yaw) * b;
  pitch += (t.pitch - pitch) * b;
  i.x = x;
  i.y = y2;
  i.z = z;
  i.yaw = yaw;
  i.pitch = pitch;
  i.roll = e.roll * (1 - flightMathsOf2(0, 0.16, at));
  i.fov = e.fov + (t.fov - e.fov) * flightMathsOf2(0.1, 0.95, at);
  return i;
}
function flightMathsOf7(e, t, entry, at, i) {
  const y = t.y - e.y;
  let o = 0;
  for (let i2 = 3; i2 < Math.min(y, 620); i2 += i2 < 80 ? Math.min(2.5, 4 / entry.run) : 10) {
    flightMathsOf6(e, t, entry, flightMathsOf5(i2, y), i);
    for (let i3 = 0; i3 < 5; i3++) {
      if (
        at(
          i.x + (i3 === 1 ? flightMathsNumber5 : i3 === 2 ? -3.5 : 0),
          i.z + (i3 === 3 ? flightMathsNumber5 : i3 === 4 ? -3.5 : 0),
        ) +
          (i3 ? flightMathsNumber6 : flightMathsNumber4) >
        i.y
      ) {
        o = i2;
        break;
      }
    }
  }
  return o;
}
export function flightMathsOf8(e, t, axis, yaw, at, over = 0) {
  const yaw2 = Math.abs(flightMathsOf3(axis.yaw, yaw)) < Math.PI / 2 ? axis.yaw : axis.yaw + Math.PI;
  const s = makeFlightMaths();
  for (const run of [6, 5, 4, 3, 2.2]) {
    const entry = {
      bx: Math.sin(yaw2),
      bz: -Math.cos(yaw2),
      run,
      reach: 760,
      axis,
      over,
    };
    if (!flightMathsOf7(e, t, entry, at, s)) {
      return entry;
    }
  }
  return null;
}
export function flightMathsOf9(e, t, axis, at, over = 0) {
  const a = makeFlightMaths();
  const angle = Math.atan2(t.x - e.x, e.z - t.z);
  let entry = null;
  let c = Infinity;
  const l = over ? [e.yaw + Math.PI] : axis ? [axis.yaw, axis.yaw + Math.PI] : [e.yaw + Math.PI, angle];
  for (const yaw of l) {
    const bx = Math.sin(yaw);
    const bz = -Math.cos(yaw);
    const f = Math.abs(flightMathsOf3(yaw + Math.PI, e.yaw));
    const p = Math.abs(flightMathsOf3(yaw, angle));
    for (const run of flightMathsList2) {
      const entry2 = {
        bx,
        bz,
        run,
        reach,
        axis,
        over,
      };
      const m = f * 1.1 + p * 0.5 + (1.5 - run) * 1.1;
      if (m >= c) {
        break;
      }
      if (!flightMathsOf7(e, t, entry2, at, a)) {
        c = m;
        entry = entry2;
        break;
      }
    }
  }
  return (
    entry ?? {
      bx: Math.sin(angle),
      bz: -Math.cos(angle),
      run: 0.1,
      reach,
      axis,
      over,
    }
  );
}
