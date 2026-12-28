// @ts-nocheck
import { earcutOf } from '../core/earcut.ts';

export const outlineOf = (outline, t = true) => (areaOf(outline) > 0 === t ? outline : [...outline].reverse());
const outlinesOf = (list, t, n, r) =>
  (list[n * 2] - list[t * 2]) * (list[r * 2 + 1] - list[t * 2 + 1]) -
  (list[r * 2] - list[t * 2]) * (list[n * 2 + 1] - list[t * 2 + 1]);
export function rectangle(width, depth, x = 0, z = 0) {
  return [
    [x - width / 2, z + depth / 2],
    [x + width / 2, z + depth / 2],
    [x + width / 2, z - depth / 2],
    [x - width / 2, z - depth / 2],
  ];
}
function areaOf(ring) {
  let sum = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    sum += ring[i][0] * ring[j][1] - ring[j][0] * ring[i][1];
  }
  return sum / 2;
}
export function listOutlines(hole) {
  let t = Infinity;
  let n = -1 / 0;
  let r = Infinity;
  let i = -1 / 0;
  for (const [a, o] of hole) {
    t = Math.min(t, a);
    n = Math.max(n, a);
    r = Math.min(r, o);
    i = Math.max(i, o);
  }
  return [(t + n) / 2, (r + i) / 2];
}
export function outlinesOf2(ring, closed) {
  const count = ring.length;
  const list = [];
  const fn = (t, n) => {
    const r = ring[n][0] - ring[t][0];
    const i = ring[n][1] - ring[t][1];
    const distance = Math.hypot(r, i);
    return distance < 1e-9 ? null : [-i / distance, r / distance];
  };
  for (let i = 0; i < count; i++) {
    const a = i > 0 || closed ? fn((i + count - 1) % count, i) : null;
    const o = i < count - 1 || closed ? fn(i, (i + 1) % count) : null;
    const point = a ?? o ?? [0, 1];
    const point2 = o ?? point;
    const l = Math.max(0.25, 1 + point[0] * point2[0] + point[1] * point2[1]);
    list.push([(point[0] + point2[0]) / l, (point[1] + point2[1]) / l]);
  }
  return list;
}
export function growRing(outline, heart) {
  const list = outlinesOf2(outline, true);
  return outline.map((point, index) => [point[0] + list[index][0] * heart, point[1] + list[index][1] * heart]);
}
export function outlinesOf3(from, t, closed) {
  if (from.length < 5 || t <= 0) {
    return from;
  }
  const list = new Uint8Array(from.length);
  const fn = (n, a) => {
    const [o, s] = from[n];
    const [c, l] = from[a % from.length];
    const u = c - o;
    const d = l - s;
    const distance = Math.hypot(u, d);
    let distance2 = t;
    let m = -1;
    for (let t = n + 1; t < a; t++) {
      const n = from[t][0] - o;
      const r = from[t][1] - s;
      const distance3 = distance < 0.000001 ? Math.hypot(n, r) : Math.abs(n * d - r * u) / distance;
      if (distance3 > distance2) {
        distance2 = distance3;
        m = t;
      }
    }
    if (m >= 0) {
      list[m] = 1;
      fn(n, m);
      fn(m, a);
    }
  };
  list[0] = 1;
  if (closed) {
    fn(0, from.length);
  } else {
    list[from.length - 1] = 1;
    fn(0, from.length - 1);
  }
  const profile = from.filter((e, index) => list[index]);
  return profile.length < (closed ? 3 : 2) ? from : profile;
}
export function outlinesOf4(list) {
  const list2 = [];
  const list3 = [];
  list.forEach((e, index) => {
    if (index) {
      list3.push(list2.length / 2);
    }
    for (const point of e) {
      list2.push(point[0], point[1]);
    }
  });
  if (list.length === 1 && list[0].length === 4 && isOutlines(list[0])) {
    return outlinesOf(list2, 0, 1, 2) > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2];
  }
  const list4 = earcutOf(list2, list3.length ? list3 : undefined);
  for (let i = 0; i < list4.length; i += 3) {
    if (outlinesOf(list2, list4[i], list4[i + 1], list4[i + 2]) < 0) {
      const t = list4[i + 1];
      list4[i + 1] = list4[i + 2];
      list4[i + 2] = t;
    }
  }
  return list4;
}
function isOutlines(list) {
  let t = 0;
  for (let i = 0; i < list.length; i++) {
    const point = list[i];
    const point2 = list[(i + 1) % list.length];
    const point3 = list[(i + 2) % list.length];
    const o = Math.sign(
      (point2[0] - point[0]) * (point3[1] - point2[1]) - (point3[0] - point2[0]) * (point2[1] - point[1]),
    );
    if (o && t && o !== t) {
      return false;
    }
    t ||= o;
  }
  return true;
}
