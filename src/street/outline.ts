// @ts-nocheck
import { earcutOf } from '../core/earcut.ts';

export const outlineOf = (grid, x0, z0) => (x0 * grid.cos + z0 * grid.sin - grid.p0) / grid.p;
export const outlineOf2 = (grid, x0, z0) => (z0 * grid.cos - x0 * grid.sin - grid.q0) / grid.q;
export const outlineOf3 = (grid, t, n) => (t * grid.p + grid.p0) * grid.cos - (n * grid.q + grid.q0) * grid.sin;
export const outlineOf4 = (grid, t, n) => (t * grid.p + grid.p0) * grid.sin + (n * grid.q + grid.q0) * grid.cos;
export const outlineOf5 = (grid, t) => (grid.bond && t & 1 ? 0.5 : 0);
const outlineNumber = 12800;
export function outlineOf6(outline, t, n, r) {
  const list = [];
  const count = outline.length;
  let outline2 = outline[count - 2];
  let outline3 = outline[count - 1];
  let c = t * outline2 + n * outline3 - r;
  for (let i = 0; i < count; i += 2) {
    const outline4 = outline[i];
    const outline5 = outline[i + 1];
    const d = t * outline4 + n * outline5 - r;
    if (c * d < 0) {
      const e = outline2 > outline4 || (outline2 === outline4 && outline3 > outline5);
      const t = e ? d / (d - c) : c / (c - d);
      if (e) {
        list.push(outline4 + (outline2 - outline4) * t, outline5 + (outline3 - outline5) * t);
      } else {
        list.push(outline2 + (outline4 - outline2) * t, outline3 + (outline5 - outline3) * t);
      }
    }
    if (d >= 0) {
      list.push(outline4, outline5);
    }
    outline2 = outline4;
    outline3 = outline5;
    c = d;
  }
  return list.length >= 6 ? list : [];
}
export function outlineOf7(list) {
  let t = 0;
  for (let n = 0, count = list.length - 2; n < list.length; count = n, n += 2) {
    t += list[n] * list[count + 1] - list[count] * list[n + 1];
  }
  return t;
}
export function outlineOf8(list) {
  if (outlineOf7(list) >= 0) {
    return list;
  }
  const list2 = [];
  for (let count = list.length - 2; count >= 0; count -= 2) {
    list2.push(list[count], list[count + 1]);
  }
  return list2;
}
export function outlineOf9(outline, outline2, list) {
  let outline3 = outline;
  for (let count = outline2.length - 2, i = 0; i < outline2.length && outline3.length; count = i, i += 2) {
    const a = outline2[i + 1] - outline2[count + 1];
    const o = outline2[count] - outline2[i];
    const s = a * outline2[count] + o * outline2[count + 1];
    const list2 = outlineOf6(outline3, -a, -o, -s);
    if (list2.length && outlineOf7(list2) > 0.00002) {
      list.push(list2);
    }
    outline3 = outlineOf6(outline3, a, o, s);
  }
  return outline3;
}
export function listOutline(list, p) {
  let n = 0;
  let r = 0;
  for (let i = 0; i < list.length; i += 2) {
    n += list[i];
    r += list[i + 1];
  }
  n /= list.length / 2;
  r /= list.length / 2;
  const i = 0.002 / p;
  return list.map((t, index) => {
    const o = list[index & -2] - n;
    const s = list[index | 1] - r;
    const distance = Math.hypot(o, s) || 1;
    return t + ((index & 1 ? s : o) / distance) * i;
  });
}
export function doOutline(flat, holes, grid, fn) {
  const count = flat.length / 2;
  const list = Array(flat.length);
  let o = Infinity;
  let s = -1 / 0;
  let c = Infinity;
  let l = -1 / 0;
  for (let i = 0; i < count; i++) {
    const r = (list[2 * i] = outlineOf(grid, flat[2 * i], flat[2 * i + 1]));
    const i2 = (list[2 * i + 1] = outlineOf2(grid, flat[2 * i], flat[2 * i + 1]));
    o = Math.min(o, r);
    s = Math.max(s, r);
    c = Math.min(c, i2);
    l = Math.max(l, i2);
  }
  const u = Math.floor(o - 0.000001);
  const d = Math.floor(c - 0.000001);
  const f = Math.floor(s + 0.000001) - u + 2;
  const length = Math.floor(l + 0.000001) - d + 1;
  const list2 = new Uint8Array(f * length);
  const from = Array.from(
    {
      length,
    },
    () => [],
  );
  for (let i = 0; i <= holes.length; i++) {
    const hole = i ? holes[i - 1] : 0;
    const hole2 = i < holes.length ? holes[i] : count;
    for (let hole3 = hole2 - 1, hole4 = hole; hole4 < hole2; hole3 = hole4++) {
      const r = list[2 * hole3] - u;
      const i = list[2 * hole3 + 1] - d;
      const o = list[2 * hole4] - u;
      const s = list[2 * hole4 + 1] - d;
      const c = s - i;
      const l = Math.min(i, s);
      const g = Math.max(i, s);
      for (let e = Math.max(0, Math.floor(l - 0.000001)); e <= Math.min(length - 1, Math.floor(g + 0.000001)); e++) {
        const t = Math.abs(c) < 1e-9 ? 0 : Math.min(1, Math.max(0, (e - i) / c));
        const a = Math.abs(c) < 1e-9 ? 1 : Math.min(1, Math.max(0, (e + 1 - i) / c));
        const l = outlineOf5(grid, e + d);
        const u = r + (o - r) * t + l;
        const p = r + (o - r) * a + l;
        for (
          let t = Math.max(0, Math.floor(Math.min(u, p) - 0.000001));
          t <= Math.min(f - 1, Math.floor(Math.max(u, p) + 0.000001));
          t++
        ) {
          list2[e * f + t] = 1;
        }
        const g = e + 0.5;
        if (i > g != s > g) {
          from[e].push(r + l + ((o - r) * (g - i)) / c);
        }
      }
    }
  }
  for (let i = 0; i < length; i++) {
    const from2 = from[i].sort((a, b) => a - b);
    for (let i2 = 0; i2 + 1 < from2.length; i2 += 2) {
      for (let i3 = Math.max(0, Math.ceil(from2[i2] - 0.5)); i3 < f && i3 + 0.5 < from2[i2 + 1]; i3++) {
        if (!list2[i * f + i3]) {
          fn(i3 + u, i + d, null);
        }
      }
    }
  }
  const list3 = earcutOf(list, holes);
  for (let i = 0; i < list3.length; i += 3) {
    const outline = outlineOf8([
      list[2 * list3[i]],
      list[2 * list3[i] + 1],
      list[2 * list3[i + 1]],
      list[2 * list3[i + 1] + 1],
      list[2 * list3[i + 2]],
      list[2 * list3[i + 2] + 1],
    ]);
    const i2 = Math.min(outline[1], outline[3], outline[5]);
    const o = Math.max(outline[1], outline[3], outline[5]);
    for (let e = Math.floor(i2); e < o; e++) {
      const outline2 = outlineOf6(outlineOf6(outline, 0, 1, e), 0, -1, -e - 1);
      if (!outline2.length) {
        continue;
      }
      const a = outlineOf5(grid, e);
      let o = Infinity;
      let s = -1 / 0;
      for (let i = 0; i < outline2.length; i += 2) {
        o = Math.min(o, outline2[i] + a);
        s = Math.max(s, outline2[i] + a);
      }
      for (let t = Math.floor(o); t < s; t++) {
        if (!list2[(e - d) * f + t - u]) {
          continue;
        }
        const list = outlineOf6(outlineOf6(outline2, 1, 0, t - a), -1, 0, a - t - 1);
        if (list.length && outlineOf7(list) > 0.000001) {
          fn(t, e, list);
        }
      }
    }
  }
}
export function outlineOf10(xz, point, ring, ring2, i) {
  let a = 0;
  let o = 0;
  for (let ring3 = ring; ring3 < ring2; ring3++) {
    for (let n = point[ring3 + 1] - 1, point2 = point[ring3]; point2 < point[ring3 + 1]; n = point2++) {
      const t = xz[2 * n];
      const s = xz[2 * n + 1];
      const c = xz[2 * point2];
      const l = xz[2 * point2 + 1];
      if ((t === c && t % outlineNumber === 0) || (s === l && s % outlineNumber === 0)) {
        continue;
      }
      const u = (c - t) / 100;
      const d = (l - s) / 100;
      const f = u * u + d * d;
      const angle = Math.atan2(d, u) * i;
      a += f * Math.cos(angle);
      o += f * Math.sin(angle);
    }
  }
  const s = Math.PI / 720;
  return Math.round(Math.atan2(o, a) / i / s) * s;
}
