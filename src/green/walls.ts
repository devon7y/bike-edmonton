// @ts-nocheck
import { groundHeight } from '../street/ground-height.ts';
import { hashCell, kitOf8, makeKit } from './kit.ts';
import { wallDataText } from './wall-data.ts';
import { doRocks3 } from './rocks.ts';
import { doRailings2, drawRailings2, out, railingsOf, railingsOf3 } from './railings.ts';
import { y } from '../street/kerb-height.ts';

const wallsNumber = -2.5;
const wallsList = [
  [-500, -9400, 2600, -4700],
  [2300, -17400, 5400, -9400],
  [4800, -17400, 7400, -15200],
];
const wallsOf = (e, t) => wallsList.some(([n, r, i, a]) => e > n && e < i && t > r && t < a);
const seen = new Set();
{
  let e = 0;
  for (const t of wallDataText.split(' ')) {
    seen.add((e += Number(t)));
  }
}
const wallsOf2 = (e, t) => seen.has(Math.floor(e / 8) * 4096 + Math.floor(t / 8) + 3000);
function drawWalls(out, t, list, r, i, a) {
  const pen = out.pen('solid');
  const s = out.lod === 0;
  const fn = (e, fn, s, fn2, fn3, u, d) => {
    let vertex = -1;
    let vertex2 = -1;
    for (let m = i; m <= a; m++) {
      const [nx, ny, nz] = fn3(m);
      const u2 = r + t.s[m];
      const vertex3 = pen.shade(u).vertex(t.x[m] + t.rx[m] * e, fn(m), t.z[m] + t.rz[m] * e, nx, ny, nz, u2, fn(m));
      const vertex4 = pen
        .shade(d)
        .vertex(t.x[m] + t.rx[m] * s, fn2(m), t.z[m] + t.rz[m] * s, nx, ny, nz, u2, fn2(m) + s - e);
      if (m > i) {
        pen.quad(vertex, vertex3, vertex4, vertex2);
      }
      vertex = vertex3;
      vertex2 = vertex4;
    }
  };
  const l = (e) => {
    const distance = Math.hypot(t.rx[e], t.rz[e]) || 1;
    return [t.rx[e] / distance, 0, t.rz[e] / distance];
  };
  const fn2 = (e) => Math.max(0.3, list[e] - 0.22 - 0.95);
  pen.surface('concrete', 0.8).tint(205, 202, 194).data(0.7, 0.25, 0, 0.5);
  fn(0, fn2, 0, (e) => list[e] - 0.22, l, 0.75, 1);
  pen.tint(60, 60, 58).data(0, 0.6, 0, 0.5);
  fn(
    -2.2,
    () => wallsNumber,
    -2.2,
    (e) => fn2(e) + 0.02,
    l,
    0.06,
    0.16,
  );
  if (!s) {
    return;
  }
  fn(-2.2, fn2, 0, fn2, () => [0, -1, 0], 0.1, 0.3);
  let d = Math.ceil(t.s[i] / 2.9) * 2.9;
  for (let e = i; e < a; e++) {
    for (; d < t.s[e + 1]; d += 2.9) {
      const n = (d - t.s[e]) / (t.s[e + 1] - t.s[e] || 1);
      for (const r of [-0.35, -1.5]) {
        const i = t.x[e] + (t.x[e + 1] - t.x[e]) * n + t.rx[e] * r;
        const a = t.z[e] + (t.z[e + 1] - t.z[e]) * n + t.rz[e] * r;
        const s = 0.19;
        const count = pen.count;
        const l = fn2(e) + 0.05;
        for (let i2 = 0; i2 <= 7; i2++) {
          const t = (i2 / 7) * Math.PI * 2;
          const cos = Math.cos(t);
          const sin = Math.sin(t);
          for (const [v, red, d] of [
            [wallsNumber, 60, 0.3],
            [0.7, 84, 0.5],
            [1, 170, 0.6],
            [Math.max(1.05, l), 190, 0.3],
          ]) {
            pen
              .surface('wood.weathered', 0.8)
              .tint(red, red * 0.97, red * 0.9)
              .shade(r < -1 ? d * 0.6 : d)
              .data(0, v < 0.9 ? 1 : 0.2, 0, 0.3)
              .vertex(i + cos * s, Math.min(v, l), a + sin * s, cos, 0, sin, (i2 / 7) * s * 6.283, v);
          }
        }
        for (let i = 0; i < 7; i++) {
          for (let i2 = 0; i2 < 3; i2++) {
            const a = count + i * 4 + i2;
            const d = a + 4;
            pen.quad(a, a + 1, d + 1, d);
          }
        }
      }
    }
  }
}
function wallsOf3(pen, list) {
  let n = 0;
  for (let i = 0; i + 3 < list.length; i += 2) {
    const i2 = list[i + 2] - list[i];
    const a = list[i + 3] - list[i + 1];
    const distance = Math.hypot(i2, a);
    if (distance < 0.5) {
      continue;
    }
    const s = (list[i] + list[i + 2]) / 2;
    const c = (list[i + 1] + list[i + 3]) / 2;
    const l = 0.8 / distance;
    const fn = (t) => (groundHeight(pen.data, s - a * l * t, c + i2 * l * t) >= 0 ? distance : 0);
    n += fn(1) - fn(-1);
  }
  if (n <= 0) {
    return list;
  }
  const list2 = [];
  for (let count = list.length - 2; count >= 0; count -= 2) {
    list2.push(list[count], list[count + 1]);
  }
  return list2;
}
export function drawWalls2(front, out2, n, closed) {
  const i = wallsOf3(front, n);
  const a = out2.lod === 0;
  const o = makeKit(i, closed, a ? 3 : 16);
  const count = o.x.length;
  const out3 = out2.pen('solid');
  if (count < 2) {
    return;
  }
  const l = count >> 1;
  const u = wallsOf(o.x[l], o.z[l]);
  const d = railingsOf3(o);
  const list = o.x.map((t, index) =>
    Math.max(0.5, front.ground(t - o.rx[index] * 0.3, o.z[index] - o.rz[index] * 0.3) + y),
  );
  if (u) {
    return drawWalls3(front, out2, o, list, d);
  }
  const list2 = o.x.map(
    (e, index) => index + 1 < count && wallsOf2((e + o.x[index + 1]) / 2, (o.z[index] + o.z[index + 1]) / 2),
  );
  for (let e = 0; e + 1 < count;) {
    let n = e;
    while (n + 1 < count && list2[n] === list2[e]) {
      n++;
    }
    if (list2[e]) {
      drawWalls(out2, o, list, d, e, n);
    }
    e = n;
  }
  out3.surface('stone.ashlar', 0.75).tint(190, 186, 180).shade(1);
  const list3 = a
    ? [
        [wallsNumber, 0.35, 1, 0.35],
        [0.15, 0.4, 1, 0.45],
        [0.75, 0.5, 0.7, 0.7],
        [1.3, 0.9, 0.15, 1],
      ]
    : [
        [wallsNumber, 0.4, 1, 0.5],
        [1, 0.8, 0.3, 0.9],
      ];
  for (let i = 0; i <= list3.length; i++) {
    if (i === 0) {
      continue;
    }
    const t = list3[i - 1];
    const n = list3[i];
    let vertex = -1;
    let vertex2 = -1;
    for (let i = 0; i < count; i++) {
      const x = o.x[i];
      const z = o.z[i];
      const distance = Math.hypot(o.rx[i], o.rz[i]) || 1;
      const nx = o.rx[i] / distance;
      const nz = o.rz[i] / distance;
      const h = list[i] - 0.22;
      const y = Math.min(t[0], h);
      const y2 = n ? Math.min(n[0], h) : h;
      out3
        .shade(t[1])
        .tint(190 * t[3], 188 * t[3], 176 * t[3])
        .data(0.5, t[2], 0, 0.5);
      const vertex3 = out3.vertex(x, y, z, nx, 0, nz, d + o.s[i], y);
      const y3 = n ?? t;
      out3
        .shade(y3[1])
        .tint(190 * y3[3], 188 * y3[3], 176 * y3[3])
        .data(0.5, y3[2], 0, 0.5);
      const vertex4 = out3.vertex(x, y2, z, nx, 0, nz, d + o.s[i], y2);
      if (i && !list2[i - 1]) {
        out3.quad(vertex, vertex3, vertex4, vertex2);
      }
      vertex = vertex3;
      vertex2 = vertex4;
    }
  }
  out3.surface('stone.granite', 0.5).tint(235, 232, 226).data(0.2, 0, 0, 0.5);
  drawRailings2(
    out3,
    o,
    a
      ? [
          [-0.62, 0.012],
          [-0.6, 0.045],
          [0.04, 0.045],
          [0.07, 0.015],
          [0.07, -0.24],
          [0, -0.24],
        ]
      : [
          [-0.6, 0.045],
          [0.07, 0.045],
          [0.07, -0.24],
        ],
    (e) => list[e],
    d,
    a ? [1, 1, 1, 1, 0.9, 0.6] : undefined,
  );
  if (out2.lod === 2) {
    return;
  }
  const list4 = [];
  for (let i = 0; i < count - +!!closed; i++) {
    list4.push(o.x[i] - o.rx[i] * 0.3, o.z[i] - o.rz[i] * 0.3);
  }
  const list5 = wallsOf4(list4, closed);
  if (closed) {
    list5.push(list5[0], list5[1]);
  }
  for (const n of railingsOf(list5, 'quay', [])) {
    doRailings2(front, out2, n, false, 'green.river', out.river, 1, 1.15, 0.03);
  }
}
function wallsOf4(list, closed) {
  if (closed) {
    return list;
  }
  const list2 = list.slice(0, 2);
  for (let i = 2; i + 2 < list.length; i += 2) {
    const count = list2.length;
    const i2 = list[i] - list2[count - 2];
    const a = list[i + 1] - list2[count - 1];
    const o = list[i + 2] - list[i];
    const s = list[i + 3] - list[i + 1];
    if (Math.abs(i2 * s - a * o) > 0.02 * Math.hypot(i2, a) * Math.hypot(o, s)) {
      list2.push(list[i], list[i + 1]);
    }
  }
  list2.push(list[list.length - 2], list[list.length - 1]);
  return list2;
}
function drawWalls3(pen, out, n, list, i) {
  const a = out.lod === 0;
  const out2 = out.pen('solid');
  const count = n.x.length;
  out2
    .surface('ground.rock', 0.6)
    .tint(a ? 120 : 205, a ? 116 : 200, a ? 108 : 190)
    .shade(a ? 0.6 : 0.85)
    .data(0, 0.2, 0, 0.5);
  const fn = (e) => Math.min(6, Math.max(1.8, list[e] * 1.5));
  for (const [e, t] of a
    ? [
        [-0.1, 0.5],
        [0.5, 1.15],
      ]
    : [[-0.05, 1.15]]) {
    let d = -1;
    let a = -1;
    for (let i2 = 0; i2 < count; i2++) {
      const fn2 = (e) => {
        const v = fn(i2) * e;
        return out2.vertex(
          n.x[i2] + n.rx[i2] * v,
          e < 0 ? list[i2] + 0.01 : list[i2] * (1 - e) + -0.25 * e,
          n.z[i2] + n.rz[i2] * v,
          n.rx[i2] * 0.5,
          0.8,
          n.rz[i2] * 0.5,
          i + n.s[i2],
          v,
        );
      };
      const c = fn2(e);
      const b = fn2(t);
      if (i2) {
        out2.quad(a, b, c, d);
      }
      d = c;
      a = b;
    }
  }
  if (a) {
    for (let i = 0; i + 1 < count; i++) {
      if (kitOf8(pen, n.x[i], n.z[i], n.x[i + 1], n.z[i + 1])) {
        continue;
      }
      out.wall(n.x[i], n.z[i], n.x[i + 1], n.z[i + 1], 0.3, 1.3);
      const a = n.s[i + 1] - n.s[i];
      for (let i2 = 0.45; i2 < a; i2 += 0.95) {
        const t = i2 / a;
        const s = fn(i) * (1 - t) + fn(i + 1) * t;
        const l = list[i] * (1 - t) + list[i + 1] * t;
        const u = n.rx[i] * (1 - t) + n.rx[i + 1] * t;
        const d = n.rz[i] * (1 - t) + n.rz[i + 1] * t;
        const f = n.x[i] + (n.x[i + 1] - n.x[i]) * t;
        const p = n.z[i] + (n.z[i + 1] - n.z[i]) * t;
        const x0 = Math.round(f * 10);
        const z0 = Math.round(p * 10);
        const g = Math.ceil(s / 0.85);
        for (let i = 0; i <= g; i++) {
          const t = (s * (i + hashCell(x0, z0, i) * 0.6)) / g - 0.1;
          const n = (hashCell(x0, z0, i + 40) - 0.5) * 0.6;
          const r = l * (1 - t / s) + (t / s) * -0.25;
          const i2 = 0.38 + 0.34 * hashCell(x0, z0, i + 80) ** 2;
          const a = r < 0.55 ? 0.5 : r < 0.95 ? 0.75 : 1;
          doRocks3(out2, f + u * t - d * n, r - i2 * 0.1, p + d * t + u * n, i2, x0 * 31 + z0 * 17 + i, a);
        }
      }
    }
  }
}
