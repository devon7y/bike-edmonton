// @ts-nocheck
export class Room {
  s0 = Infinity;
  s1 = -1 / 0;
  t0 = Infinity;
  t1 = -1 / 0;
  area;
  taken = [];
  ux;
  uz;
  rings;
  blocked;
  constructor(rings, yaw, blocked) {
    this.rings = rings;
    this.blocked = blocked;
    this.ux = Math.cos(yaw);
    this.uz = Math.sin(yaw);
    for (const point of rings[0]) {
      const [e, n] = this.own(point[0], point[1]);
      this.s0 = Math.min(this.s0, e);
      this.s1 = Math.max(this.s1, e);
      this.t0 = Math.min(this.t0, n);
      this.t1 = Math.max(this.t1, n);
    }
    let area = 0;
    for (const ring of rings) {
      area += areaOf(ring);
    }
    for (const ring of blocked) {
      area -= Math.abs(areaOf(ring));
    }
    this.area = area;
  }
  own(e, t) {
    return [e * this.ux + t * this.uz, e * this.uz - t * this.ux];
  }
  world(e, t) {
    return [e * this.ux + t * this.uz, e * this.uz - t * this.ux];
  }
  free(e, t, n, r, i) {
    const a = n / 2;
    const o = r / 2;
    for (const n of this.taken) {
      if (Math.abs(n[0] - e) < n[2] + a + 0.25 && Math.abs(n[1] - t) < n[3] + o + 0.25) {
        return false;
      }
    }
    const s = Math.max(1, Math.ceil(n / 3));
    const c = Math.max(1, Math.ceil(r / 3));
    for (let i2 = 0; i2 <= s; i2++) {
      for (let i3 = 0; i3 <= c; i3++) {
        if (i2 > 0 && i2 < s && i3 > 0 && i3 < c) {
          continue;
        }
        const [d, f] = this.world(e - a + (n * i2) / s, t - o + (r * i3) / c);
        if (roomOf2(this.rings, d, f) < i) {
          return false;
        }
        for (const e of this.blocked) {
          if (roomOf2([e], d, f) > -0.4) {
            return false;
          }
        }
      }
    }
    const [l, u] = this.world(e, t);
    for (const e of this.blocked) {
      if (roomOf2([e], l, u) > -Math.min(a, o)) {
        return false;
      }
    }
    return true;
  }
  take(e, t, n, r) {
    this.taken.push([e, t, n / 2, r / 2]);
  }
  find(fn, t, n, point, i = 0.5, a = 14) {
    let point2 = null;
    let distance = Infinity;
    const c = this.s1 - this.s0 - t - 2 * i;
    const l = this.t1 - this.t0 - n - 2 * i;
    if (c < 0 || l < 0) {
      return null;
    }
    for (let i2 = 0; i2 < a; i2++) {
      const d = fn();
      const f = fn();
      const p = point ? 0.25 + (i2 / a) * 0.75 : 1;
      const m = point ? point[0] + (d - point[0]) * p : d;
      const h = point ? point[1] + (f - point[1]) * p : f;
      const g = this.s0 + i + t / 2 + m * c;
      const _ = this.t0 + i + n / 2 + h * l;
      const distance2 = point ? Math.hypot((m - point[0]) * c, (h - point[1]) * l) : 0;
      if (
        !(distance2 >= distance || !this.free(g, _, t, n, i)) &&
        ((point2 = [g, _]), (distance = distance2), !point)
      ) {
        break;
      }
    }
    if (point2) {
      this.take(point2[0], point2[1], t, n);
    }
    return point2;
  }
}
export function roomOf(ring, list) {
  const count = ring.length;
  const list2 = [];
  const list3 = [];
  const list4 = [];
  for (let i = 0; i < count; i++) {
    const ring2 = ring[i];
    const ring3 = ring[(i + 1) % count];
    const distance = Math.hypot(ring3[0] - ring2[0], ring3[1] - ring2[1]) || 1;
    list2.push((ring3[1] - ring2[1]) / distance);
    list3.push(-(ring3[0] - ring2[0]) / distance);
    list4.push(distance);
  }
  const list5 = ring.map((point, index) => {
    const o = (index + count - 1) % count;
    const s = list2[o] * list3[index] - list3[o] * list2[index];
    const c = list[o];
    const l = list[index];
    let u;
    let d;
    if (Math.abs(s) < 0.08) {
      const e = Math.abs(c) > Math.abs(l) ? c : l;
      u = list2[index] * e;
      d = list3[index] * e;
    } else {
      u = (c * list3[index] - l * list3[o]) / s;
      d = (l * list2[o] - c * list2[index]) / s;
    }
    const distance = Math.hypot(u, d);
    const p = 2.5 * Math.max(Math.abs(c), Math.abs(l));
    return distance > p ? [point[0] + (u * p) / distance, point[1] + (d * p) / distance] : [point[0] + u, point[1] + d];
  });
  for (let i = 0; i < count; i++) {
    const t = (i + 1) % count;
    const point = list5[i];
    const point2 = list5[t];
    if ((point2[0] - point[0]) * -list3[i] + (point2[1] - point[1]) * list2[i] < 0 && list4[i] < 4) {
      const n = [(point[0] + point2[0]) / 2, (point[1] + point2[1]) / 2];
      list5[i] = n;
      list5[t] = n;
    }
  }
  return list5;
}
export function areaOf(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += ring[i][0] * ring[j][1] - ring[j][0] * ring[i][1];
  }
  return sum / 2;
}
export function roomOf2(inner, t, n) {
  let r = false;
  let i = Infinity;
  for (const list of inner) {
    for (let e = 0, count = list.length - 1; e < list.length; count = e++) {
      const [s, c] = list[count];
      const [l, u] = list[e];
      const d = l - s;
      const f = u - c;
      if (c > n != u > n && t < s + (d * (n - c)) / f) {
        r = !r;
      }
      const p = Math.max(0, Math.min(1, ((t - s) * d + (n - c) * f) / (d * d + f * f || 1)));
      i = Math.min(i, (s + d * p - t) ** 2 + (c + f * p - n) ** 2);
    }
  }
  return r ? Math.sqrt(i) : -Math.sqrt(i);
}
