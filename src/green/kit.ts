// @ts-nocheck
import { earcutOf } from '../core/earcut.ts';
import '../places/lookup.ts';
import { data } from '../places/all-data.ts';

export const clamp = (value, low = 0, high = 1) => (value < low ? low : value > high ? high : value);
export const smoothstep = (from, to, value) => {
  const share = clamp((value - from) / (to - from));
  return share * share * (3 - 2 * share);
};
export function kitOf(tile, t) {
  const { areas, areaRings, areaPoints } = tile.data.t;
  const list = [];
  for (let ring = areas.ring[t]; ring < areas.ring[t + 1]; ring++) {
    const list2 = [];
    for (let point = areaRings.point[ring]; point < areaRings.point[ring + 1]; point++) {
      const e = areaPoints.xz[2 * point] / 100;
      const n = areaPoints.xz[2 * point + 1] / 100;
      const count = list2.length;
      if (!(count && Math.abs(list2[count - 2] - e) + Math.abs(list2[count - 1] - n) < 0.005)) {
        list2.push(e, n);
      }
    }
    if (list2.length >= 6) {
      list.push(list2);
    } else if (ring === areas.ring[t]) {
      return [];
    }
  }
  return list;
}
export function kitOf2(list) {
  let t = 0;
  for (let n = 0, count = list.length - 2; n < list.length; count = n, n += 2) {
    t += (list[count] - list[0]) * (list[n + 1] - list[1]) - (list[n] - list[0]) * (list[count + 1] - list[1]);
  }
  return -t / 2;
}
export function kitOf3(list) {
  const list2 = [];
  const holes = [];
  list.forEach((e, index) => {
    if (index) {
      holes.push(list2.length / 2);
    }
    for (const n of e) {
      list2.push(n);
    }
  });
  const list3 = earcutOf(list2, holes);
  const list4 = [];
  for (let i = 0; i < list3.length; i += 3) {
    const [n, a, o] = [list3[i], list3[i + 1], list3[i + 2]];
    const s = [list2[2 * n], list2[2 * n + 1], list2[2 * a], list2[2 * a + 1], list2[2 * o], list2[2 * o + 1]];
    list4.push(kitOf2(s) >= 0 ? s : [s[0], s[1], s[4], s[5], s[2], s[3]]);
  }
  return list4;
}
function kitOf4(list, t, n, r) {
  const list2 = [];
  const count = list.length;
  for (let o = 0, count2 = count - 2; o < count; count2 = o, o += 2) {
    const a = list[count2];
    const c = list[count2 + 1];
    const l = list[o];
    const u = list[o + 1];
    const d = t * a + n * c - r;
    const f = t * l + n * u - r;
    if (d >= 0 != f >= 0) {
      const e = d / (d - f);
      list2.push(a + (l - a) * e, c + (u - c) * e);
    }
    if (f >= 0) {
      list2.push(l, u);
    }
  }
  return list2.length >= 6 ? list2 : [];
}
export function doKit(list, list2, fn) {
  let r = Infinity;
  let i = -1 / 0;
  let a = Infinity;
  let o = -1 / 0;
  for (let i2 = 0; i2 < list.length; i2 += 2) {
    r = Math.min(r, list[i2]);
    i = Math.max(i, list[i2]);
    a = Math.min(a, list[i2 + 1]);
    o = Math.max(o, list[i2 + 1]);
  }
  for (let s = Math.floor(r / list2 + 0.000001); s * list2 < i - 0.000001; s++) {
    let list3 = s * list2 > r ? kitOf4(list, 1, 0, s * list2) : list;
    if (list3.length && (s + 1) * list2 < i) {
      list3 = kitOf4(list3, -1, 0, -(s + 1) * list2);
    }
    if (list3.length) {
      for (let e = Math.floor(a / list2 + 0.000001); e * list2 < o - 0.000001; e++) {
        let list = kitOf4(list3, 0, 1, e * list2);
        if (list.length) {
          list = kitOf4(list, 0, -1, -(e + 1) * list2);
        }
        if (list.length) {
          fn(list);
        }
      }
    }
  }
}
export function kitOf5(x0, z0, x0_2, z0_2) {
  const list = [];
  for (const a of data) {
    for (const { outline } of a.pits ?? []) {
      if (!(
        outline.every(([t]) => t < x0) ||
        outline.every(([e]) => e > x0_2) ||
        outline.every(([, e]) => e < z0) ||
        outline.every(([, e]) => e > z0_2)
      )) {
        list.push(...kitOf3([outline.flatMap(([e, t]) => [e, t])]));
      }
    }
  }
  return list;
}
export function kitOf6(e, t) {
  let n = [e];
  for (const list of t) {
    const list2 = [];
    for (const r of n) {
      let list3 = r;
      const list4 = [];
      for (let t = 0, r = 4; t < 6 && list3.length; r = t, t += 2) {
        const a = list[t] - list[r];
        const o = list[t + 1] - list[r + 1];
        const s = -a;
        const c = o * list[r] + s * list[r + 1];
        const list2 = kitOf4(list3, -o, -s, -c);
        if (list2.length && Math.abs(kitOf2(list2)) > 0.0001) {
          list4.push(list2);
        }
        list3 = kitOf4(list3, o, s, c);
      }
      if (list3.length && Math.abs(kitOf2(list3)) > 0.0001) {
        list2.push(...list4);
      } else {
        list2.push(r);
      }
    }
    n = list2;
  }
  return n;
}
export function kitOf7(list, x0, z0) {
  let r = false;
  for (let i = 0, count = list.length - 2; i < list.length; count = i, i += 2) {
    const o = list[i + 1];
    const s = list[count + 1];
    if (o > z0 != s > z0 && x0 < ((list[count] - list[i]) * (z0 - o)) / (s - o) + list[i]) {
      r = !r;
    }
  }
  return r;
}
export function kitOf8(front, t, n, r, i) {
  const { x0, z0, size } = front;
  const fn = (e, t) => Math.abs(e - t) < 0.011;
  return (
    (fn(t, x0) && fn(r, x0)) ||
    (fn(t, x0 + size) && fn(r, x0 + size)) ||
    (fn(n, z0) && fn(i, z0)) ||
    (fn(n, z0 + size) && fn(i, z0 + size))
  );
}
export function hashCell(i, z0, n = 0) {
  let r = Math.imul(i, 2654435761) ^ Math.imul(z0, 2246822507) ^ Math.imul(n + 17, 3266489909);
  r = Math.imul(r ^ (r >>> 15), 739982445);
  r = Math.imul(r ^ (r >>> 12), 695872825);
  return ((r ^ (r >>> 15)) >>> 0) / 4294967296;
}
export function smoothNoise(x, z, n, r = 0) {
  const x0 = x / n;
  const z0 = z / n;
  const x0_2 = Math.floor(x0);
  const z0_2 = Math.floor(z0);
  const x2 = x0 - x0_2;
  const z2 = z0 - z0_2;
  const u = x2 * x2 * (3 - 2 * x2);
  const d = z2 * z2 * (3 - 2 * z2);
  return (
    (hashCell(x0_2, z0_2, r) * (1 - u) + hashCell(x0_2 + 1, z0_2, r) * u) * (1 - d) +
    (hashCell(x0_2, z0_2 + 1, r) * (1 - u) + hashCell(x0_2 + 1, z0_2 + 1, r) * u) * d
  );
}
export function makeKit(list, closed = false, n = Infinity) {
  const x = [];
  const z = [];
  const count = list.length / 2;
  const count2 = closed ? count : count - 1;
  for (let i = 0; i < count2; i++) {
    const o = list[2 * i];
    const s = list[2 * i + 1];
    const c = (i + 1) % count;
    const l = list[2 * c];
    const u = list[2 * c + 1];
    const distance = Math.hypot(l - o, u - s);
    if (distance < 0.02) {
      continue;
    }
    const f = Math.max(1, Math.ceil(distance / n));
    for (let i = 0; i < f; i++) {
      x.push(o + ((l - o) * i) / f);
      z.push(s + ((u - s) * i) / f);
    }
  }
  if (!closed && count) {
    x.push(list[2 * count - 2]);
    z.push(list[2 * count - 1]);
  } else if (x.length) {
    x.push(x[0]);
    z.push(z[0]);
  }
  const s = [0];
  const rx = [];
  const rz = [];
  const count3 = x.length;
  for (let i = 1; i < count3; i++) {
    s.push(s[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]));
  }
  const fn = (e) => {
    const t = s[e + 1] - s[e] || 1;
    return [-(z[e + 1] - z[e]) / t, (x[e + 1] - x[e]) / t];
  };
  for (let i = 0; i < count3; i++) {
    const n = i > 0 ? fn(i - 1) : closed && count3 > 2 ? fn(count3 - 2) : null;
    const r = i < count3 - 1 ? fn(i) : closed && count3 > 2 ? fn(0) : null;
    const point = n ?? r ?? [1, 0];
    const point2 = r ?? n ?? [1, 0];
    let o = point[0] + point2[0];
    let s = point[1] + point2[1];
    const distance = Math.hypot(o, s);
    if (distance < 0.1) {
      o = point2[0];
      s = point2[1];
    } else {
      o /= distance;
      s /= distance;
    }
    const p = 1 / Math.max(0.45, o * point2[0] + s * point2[1]);
    rx.push(o * p);
    rz.push(s * p);
  }
  return {
    x,
    z,
    s,
    rx,
    rz,
    length: s[count3 - 1] ?? 0,
    closed,
  };
}
