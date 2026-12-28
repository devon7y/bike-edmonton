// @ts-nocheck
const eyeCoverNumber = Math.PI * 2;
const many = 2048;
const many2 = many / eyeCoverNumber;
const eyeCoverList = [10, 16, 24, 34, 48, 66, 90, 120, 170, 250];
const count = eyeCoverList.length;
const eyeCoverNumber2 = -1000000000;
const eyeCoverArray = new Float64Array(many);
const eyeCoverArray2 = new Float64Array(many);
for (let i = 0; i < many; i++) {
  eyeCoverArray[i] = Math.cos(i / many2);
  eyeCoverArray2[i] = Math.sin(i / many2);
}
const eyeCoverArray3 = new Uint8Array(eyeCoverList[count - 1] + 1);
for (let i = 0, t = 0; i < eyeCoverArray3.length; i++) {
  while (eyeCoverList[t] < i + 1 && t < count - 1) {
    t++;
  }
  eyeCoverArray3[i] = t;
}
export class Eye {
  steep = new Float32Array(many * count).fill(eyeCoverNumber2);
  ex = 0;
  ey = 0;
  ez = 0;
  from = 0;
  many = 0;
  open(ex, ey, ez, r, i) {
    this.ex = ex;
    this.ey = ey;
    this.ez = ez;
    if (i >= Math.PI * 0.98) {
      this.from = 0;
      this.many = many;
    } else {
      this.from = Math.floor((r - i) * many2) & 2047;
      this.many = Math.min(many, Math.ceil(2 * i * many2) + 2);
    }
    const { steep } = this;
    for (let i = 0; i < this.many; i++) {
      const t = ((this.from + i) & 2047) * count;
      for (let i = 0; i < count; i++) {
        steep[t + i] = eyeCoverNumber2;
      }
    }
  }
  add(list) {
    const { ex, ey, ez, steep, from, many: many3 } = this;
    const s = eyeCoverList[count - 1];
    for (let i = 0; i < list.length; i += 5) {
      const l = list[i] - ex;
      const u = list[i + 1] - ez;
      const d = list[i + 2] - ex - l;
      const f = list[i + 3] - ez - u;
      const p = l * -f + u * d;
      if (p >= 0) {
        continue;
      }
      const m = Math.max(0, Math.min(1, -(l * d + u * f) / (d * d + f * f)));
      const h = l + d * m;
      const g = u + f * m;
      if (h * h + g * g > s * s) {
        continue;
      }
      const _ = list[i + 4] - ey;
      const angle = Math.atan2(u, l) * many2;
      let y = Math.atan2(u + f, l + d) * many2 - angle;
      if (y < 0) {
        y += many;
      }
      const angle2 = Math.ceil(angle);
      const angle3 = Math.floor(angle + y);
      for (let angle = angle2; angle <= angle3; angle++) {
        const t = angle & 2047;
        if (((t - from) & 2047) >= many3) {
          continue;
        }
        const n = p / (eyeCoverArray[t] * -f + eyeCoverArray2[t] * d);
        if (!(n > 0 && n < s)) {
          continue;
        }
        const r = t * count + eyeCoverArray3[n | 0];
        const c = _ / n;
        if (c > steep[r]) {
          steep[r] = c;
        }
      }
    }
  }
  close() {
    const { steep } = this;
    for (let i = 0; i < this.many; i++) {
      const n = ((this.from + i) & 2047) * count;
      for (let i = 1; i < count; i++) {
        if (steep[n + i] < steep[n + i - 1]) {
          steep[n + i] = steep[n + i - 1];
        }
      }
    }
  }
  hidesBox(e, t, n, r, i) {
    const { ex, ez } = this;
    const s = (e + t) / 2 - ex;
    const c = (r + i) / 2 - ez;
    const l = (t - e) / 2;
    const u = (i - r) / 2;
    const distance = Math.hypot(Math.max(0, Math.abs(s) - l), Math.max(0, Math.abs(c) - u));
    if (distance < eyeCoverList[0]) {
      return false;
    }
    let angle = 0;
    let angle2 = 0;
    for (let i = 0; i < 4; i++) {
      const t = s + (i & 1 ? l : -l);
      const n = c + (i & 2 ? u : -u);
      const angle3 = Math.atan2(s * n - c * t, s * t + c * n);
      if (angle3 < angle) {
        angle = angle3;
      }
      if (angle3 > angle2) {
        angle2 = angle3;
      }
    }
    const angle3 = Math.atan2(c, s);
    return this.covers(
      (angle3 + angle) * many2,
      (angle3 + angle2) * many2,
      distance,
      Math.hypot(Math.abs(s) + l, Math.abs(c) + u),
      n,
    );
  }
  hidesRound(e, t, n, r) {
    const i = e - this.ex;
    const a = t - this.ez;
    const distance = Math.hypot(i, a);
    const distance2 = distance - n;
    if (distance2 < eyeCoverList[0]) {
      return false;
    }
    const angle = Math.atan2(a, i);
    const l = Math.asin(n / distance);
    return this.covers((angle - l) * many2, (angle + l) * many2, distance2, distance + n, r);
  }
  covers(e, t, n, r, i) {
    const a = i - this.ey;
    const o = a > 0 ? a / n : a / r;
    const { steep, from, many } = this;
    let count2 = count - 1;
    while (eyeCoverList[count2] > n) {
      count2--;
    }
    const d = Math.floor(e);
    const f = Math.ceil(t);
    for (let e = d; e <= f; e++) {
      const t = e & 2047;
      if (((t - from) & 2047) >= many || steep[t * count + count2] < o) {
        return false;
      }
    }
    return true;
  }
}
