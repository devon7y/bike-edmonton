// @ts-nocheck
import { Line } from '../world/schema.ts';

const crownNumber = 0.09;
const crownNumber2 = 4;
const crownNumber3 = crownNumber * 1000;
const crownOf = (distance) =>
  distance >= crownNumber2
    ? crownNumber3
    : distance > 0
      ? crownNumber3 * (1 - (1 - distance / crownNumber2) ** 2)
      : Math.max(-120, (180 * distance) / crownNumber2);
export function crownOf2(edge, x0, z0, size) {
  const a = Math.round(size / 2) + 1;
  const list = new Float32Array(a * a).fill(crownNumber2);
  const list2 = new Int8Array(a * a).fill(crownNumber3);
  const { lines, linePoints } = edge;
  const list3 = [];
  const list4 = [];
  const fn = (e, t) => e < 0.06 || t < 0.06 || e > size - 0.06 || t > size - 0.06;
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] !== Line.Kerb) {
      continue;
    }
    list3.length = 0;
    for (let point = lines.point[i]; point < lines.point[i + 1]; point++) {
      const e = linePoints.xz[2 * point] / 100 - x0;
      const i = linePoints.xz[2 * point + 1] / 100 - z0;
      const count = list3.length;
      if (!count || Math.abs(list3[count - 2] - e) + Math.abs(list3[count - 1] - i) > 0.015) {
        list3.push(e, i);
      }
    }
    const count = list3.length / 2;
    if (count < 2) {
      continue;
    }
    const fn2 = (e, t) => {
      const n = list3[2 * e];
      const r = list3[2 * e + 1];
      if (!fn(n, r)) {
        return;
      }
      const i = n - list3[2 * t];
      const a = r - list3[2 * t + 1];
      const distance = Math.hypot(i, a);
      list3[2 * e] += (i / distance) * 2 * crownNumber2;
      list3[2 * e + 1] += (a / distance) * 2 * crownNumber2;
    };
    fn2(0, 1);
    fn2(count - 1, count - 2);
    const m = Math.hypot(list3[0] - list3[2 * count - 2], list3[1] - list3[2 * count - 1]) < 0.03;
    list4.length = 0;
    for (let i = 0; i < count; i++) {
      let t = 0;
      let n = 0;
      for (const i2 of [i - 1, i]) {
        const e = i2 < 0 ? (m ? count - 2 : -1) : i2 > count - 2 ? (m ? 0 : -1) : i2;
        if (e < 0) {
          continue;
        }
        const a = list3[2 * e + 2] - list3[2 * e];
        const o = list3[2 * e + 3] - list3[2 * e + 1];
        const distance = Math.hypot(a, o);
        t += o / distance;
        n -= a / distance;
      }
      list4.push(t, n);
    }
    for (let i = 0; i + 1 < count; i++) {
      const t = list3[2 * i];
      const n = list3[2 * i + 1];
      const r = list3[2 * i + 2] - t;
      const i2 = list3[2 * i + 3] - n;
      const c = r * r + i2 * i2;
      const l = Math.max(0, Math.ceil((Math.min(t, t + r) - crownNumber2) / 2));
      const f = Math.min(a - 1, Math.floor((Math.max(t, t + r) + crownNumber2) / 2));
      const p = Math.max(0, Math.ceil((Math.min(n, n + i2) - crownNumber2) / 2));
      const m = Math.min(a - 1, Math.floor((Math.max(n, n + i2) + crownNumber2) / 2));
      for (let u = p; u <= m; u++) {
        for (let p = l; p <= f; p++) {
          const l = p * 2 - t;
          const f = u * 2 - n;
          const m = Math.min(1, Math.max(0, (l * r + f * i2) / c));
          const h = l - r * m;
          const g = f - i2 * m;
          const distance = Math.hypot(h, g);
          const v = u * a + p;
          if (distance >= list[v]) {
            continue;
          }
          list[v] = distance;
          const y =
            m <= 0
              ? h * list4[2 * i] + g * list4[2 * i + 1]
              : m >= 1
                ? h * list4[2 * i + 2] + g * list4[2 * i + 3]
                : h * i2 - g * r;
          list2[v] = Math.round(crownOf(y < 0 ? -distance : distance));
        }
      }
    }
  }
  return list2;
}
export function crownOf3(crown, x, z) {
  const count = Math.round(Math.sqrt(crown.length));
  const i = x / 2;
  const a = z / 2;
  const o = i < 0 ? 0 : i >= count - 1 ? count - 2 : i | 0;
  const s = a < 0 ? 0 : a >= count - 1 ? count - 2 : a | 0;
  const c = i - o;
  const l = a - s;
  const u = s * count + o;
  const crown2 = crown[u];
  const crown3 = crown[u + count + 1];
  const crown4 = c > l ? crown[u + 1] : crown[u + count];
  return (
    (c > l
      ? crown2 + (crown4 - crown2) * c + (crown3 - crown4) * l
      : crown2 + (crown4 - crown2) * l + (crown3 - crown4) * c) / 1000
  );
}
export function crownOf4(crown, tx, tz) {
  const table = new Int8Array(4225);
  const i = (((tx % 8) + 8) % 8) * 64;
  const a = (((tz % 8) + 8) % 8) * 64;
  for (let i2 = 0; i2 <= 64; i2++) {
    table.set(crown.subarray((a + i2) * 513 + i, (a + i2) * 513 + i + 64 + 1), i2 * 65);
  }
  return table;
}
