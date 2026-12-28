// @ts-nocheck
import { Thing } from '../world/schema.ts';
import { listLookup, lookupOf7 } from '../places/lookup.ts';
import { drawLawn } from './lawn.ts';
import '../street/ground-height.ts';
import { clamp, hashCell, smoothNoise, smoothstep } from './kit.ts';
import { inGap } from '../places/gaps.ts';
import { y } from '../street/kerb-height.ts';

export const rocksList = [0.42, 0.907];
const rocksNumber = (1 + Math.sqrt(5)) / 2;
const rocksNumber2 = 1 / Math.hypot(1, rocksNumber);
const rocksValue = [
  [-1, rocksNumber, 0],
  [1, rocksNumber, 0],
  [-1, -rocksNumber, 0],
  [1, -rocksNumber, 0],
  [0, -1, rocksNumber],
  [0, 1, rocksNumber],
  [0, -1, -rocksNumber],
  [0, 1, -rocksNumber],
  [rocksNumber, 0, -1],
  [rocksNumber, 0, 1],
  [-rocksNumber, 0, -1],
  [-rocksNumber, 0, 1],
].map(([e, t, n]) => [e * rocksNumber2, t * rocksNumber2, n * rocksNumber2]);
const rocksList2 = [
  [0, 11, 5],
  [0, 5, 1],
  [0, 1, 7],
  [0, 7, 10],
  [0, 10, 11],
  [1, 5, 9],
  [5, 11, 4],
  [11, 10, 2],
  [10, 7, 6],
  [7, 1, 8],
  [3, 9, 4],
  [3, 4, 2],
  [3, 2, 6],
  [3, 6, 8],
  [3, 8, 9],
  [4, 9, 5],
  [2, 4, 11],
  [6, 2, 10],
  [8, 6, 7],
  [9, 8, 1],
];
export function doRocks(pen, sheet) {
  const points = pen.data.t.points;
  const { x0, z0, size } = pen;
  const list = listLookup(x0 - 2, z0 - 2, x0 + size + 2, z0 + size + 2);
  for (const inlay of list) {
    drawLawn(pen, sheet, inlay.outline);
  }
  if (sheet.lod !== 2) {
    for (let i = 0; i < points.kind.length; i++) {
      if (
        points.kind[i] === Thing.Rock &&
        !list.some((pit) => lookupOf7(pit, points.xz[2 * i] / 100, points.xz[2 * i + 1] / 100)) &&
        !inGap(points.xz[2 * i] / 100, points.xz[2 * i + 1] / 100, 'rock')
      ) {
        doRocks2(
          pen,
          sheet,
          points.xz[2 * i] / 100,
          points.xz[2 * i + 1] / 100,
          clamp((points.a[i] || 200) / 100, 0.5, 16),
        );
      }
    }
  }
}
function doRocks2(front, sheet, n, r, clamp2, a = 0) {
  const o = sheet.lod === 0;
  const x0 = Math.round(n * 10) % 97;
  const z0 = Math.round(r * 10) % 89;
  const l = a || clamp2 * (0.26 + 0.2 * hashCell(x0, z0, 1)) * (clamp2 > 5 ? 0.8 : 1);
  const u = (hashCell(x0, z0, 2) - 0.5) * 0.5;
  const d = rocksList[0] * Math.cos(u) - rocksList[1] * Math.sin(u);
  const f = rocksList[1] * Math.cos(u) + rocksList[0] * Math.sin(u);
  const p = 1.1 + 0.45 * hashCell(x0, z0, 3);
  const m = 1 / Math.sqrt(p);
  const g = 0.22 + 0.2 * hashCell(x0, z0, 4);
  const fn = (e) =>
    1 +
    0.16 * Math.sin(2 * e + 6 * hashCell(x0, z0, 5)) +
    0.11 * Math.sin(3 * e + 6 * hashCell(x0, z0, 6)) +
    0.06 * Math.sin(5 * e + 6 * hashCell(x0, z0, 7));
  const fn2 = (e, t, a) => {
    const smoothstep2 = smoothstep(-0.1, 0.75, e);
    const s = (1 - a ** 2.2) ** (1.05 - 0.62 * smoothstep2);
    const x0 = n + e * clamp2;
    const z0 = r + t * clamp2;
    let d =
      s *
      (0.62 +
        0.55 *
          (smoothNoise(x0, z0, 1.7, 21) * 0.5 +
            smoothNoise(x0, z0, 0.6, 23) * 0.22 +
            smoothNoise(x0, z0, 4.3, 25) * 0.6));
    const f = (d * l + e * 0.25 * clamp2 * 0.3) / g;
    const p = Math.floor(f) + smoothstep(0.55, 0.95, f - Math.floor(f));
    d += ((p * g - e * 0.075 * clamp2) / l - d) * (0.3 + 0.6 * smoothstep2);
    d -= 0.035 * Math.abs(Math.sin(t * clamp2 * 3.1 + smoothNoise(x0, z0, 2, 31) * 3)) * (1 - smoothstep2);
    const m = Math.abs(smoothNoise(x0 + 40, z0, 2.3, 33) - 0.5);
    d -= 0.14 * smoothstep(0.035, 0, m);
    return Math.max(0, d) * l;
  };
  const clamp3 = o ? Math.round(clamp(clamp2 * 2.6, 5, 20)) : 4;
  const clamp4 = o ? Math.round(clamp(clamp2 * 9, 14, 56)) : 10;
  const pen = sheet.pen('solid');
  const list = [];
  const list2 = [];
  const list3 = [];
  const list4 = [];
  const list5 = new Float64Array((clamp3 + 1) * clamp4);
  for (let i = 0; i <= clamp3; i++) {
    for (let i2 = 0; i2 < clamp4; i2++) {
      const o = i / clamp3;
      const s = ((i2 + (i % 2) * 0.5) / clamp4) * Math.PI * 2;
      const c = o ** 0.85 * fn(s);
      const l = Math.cos(s) * c * p;
      const u = Math.sin(s) * c * m;
      const g = n + (d * l - f * u) * clamp2;
      const x = r + (f * l + d * u) * clamp2;
      list2.push(g);
      list4.push(x);
      list3.push(front.ground(g, x) + y + (i === clamp3 ? -0.35 : fn2(l, u, o) - 0.02 + 0.05 * (1 - o)));
    }
  }
  const fn3 = (e, t) => e * clamp4 + ((t + clamp4) % clamp4);
  for (let i = 0; i <= clamp3; i++) {
    for (let i2 = 0; i2 < clamp4; i2++) {
      const a = fn3(i, i2);
      const o = fn3(i, i2 + 1);
      const l = fn3(i, i2 - 1);
      const u = fn3(Math.min(clamp3, i + 1), i2);
      const p = fn3(Math.max(0, i - 1), i2);
      let nx = 0;
      let ny = 1;
      let nz = 0;
      if (i) {
        const e = list2[o] - list2[l];
        const t = list3[o] - list3[l];
        const n = list4[o] - list4[l];
        const r = list2[u] - list2[p];
        const i = list3[u] - list3[p];
        const a = list4[u] - list4[p];
        nx = i * n - a * t;
        ny = a * e - r * n;
        nz = r * t - i * e;
        const s = (ny < 0 ? -1 : 1) * (Math.hypot(nx, ny, nz) || 1);
        nx /= s;
        ny /= s;
        nz /= s;
      }
      const value = list3[a] - front.ground(list2[a], list4[a]) - y;
      const b = smoothNoise(list2[a], list4[a], 1.3, 41);
      const ee = 0.8 + 0.2 * smoothNoise(list2[a], list4[a], 2.7, 43);
      const smoothstep2 = smoothstep(0.5, 0.95, ny);
      const O = (0.66 + 0.34 * smoothstep2) * ee;
      const k = smoothstep(0.5, 0.85, b) * (1 - 0.6 * smoothstep2) * 0.5 + smoothstep(0.5, 0, value) * 0.4;
      pen
        .surface('stone.schist', 0.35)
        .tint(238 * O * (1 - 0.2 * k), 234 * O * (1 - 0.02 * k), 226 * O * (1 - 0.35 * k))
        .shade(i === clamp3 ? 0.5 : 0.6 + 0.4 * smoothstep(0, 0.5, value))
        .data(0, smoothstep(0.45, 0.05, value) * 0.7, 0, 0.5);
      const distance = Math.hypot(list2[a] - n, list4[a] - r) || 1;
      const ne = ((list2[a] - n) * d + (list4[a] - r) * f) / distance;
      const re = ((list4[a] - r) * d - (list2[a] - n) * f) / distance;
      if (i) {
        list5[a] = list5[p] + Math.hypot(list2[a] - list2[p], list3[a] - list3[p], list4[a] - list4[p]);
      }
      list.push(pen.vertex(list2[a], list3[a], list4[a], nx, ny, nz, re * list5[a] + x0, ne * list5[a] + z0));
    }
  }
  for (let i = 0; i < clamp3; i++) {
    for (let i2 = 0; i2 < clamp4; i2++) {
      const n = i % 2;
      const r = list[fn3(i, i2)];
      const i3 = list[fn3(i, i2 + 1)];
      const a = list[fn3(i + 1, i2)];
      const o = list[fn3(i + 1, i2 + 1)];
      if (n) {
        if (i) {
          pen.triangle(r, i3, o);
        }
        pen.triangle(r, o, a);
      } else {
        if (i) {
          pen.triangle(r, i3, a);
        }
        pen.triangle(i3, o, a);
      }
    }
  }
  if (!(!o || clamp2 < 0.6)) {
    for (let i = 0; i < 9; i++) {
      const [point, point2] = [i, i + 1].map((e) => {
        const t = (e / 9) * Math.PI * 2;
        const a = fn(t) * 0.72;
        const o = Math.cos(t) * a * p;
        const s = Math.sin(t) * a * m;
        return [n + (d * o - f * s) * clamp2, r + (f * o + d * s) * clamp2];
      });
      sheet.wall(point[0], point[1], point2[0], point2[1], 0.1, l * 0.6);
    }
  }
}
export function doRocks3(pen, x, z, y, i, x0, o = 1) {
  const s = hashCell(x0, 1) * 6.283;
  const cos = Math.cos(s);
  const sin = Math.sin(s);
  const u = 0.6 + 0.25 * hashCell(x0, 2);
  const d = 1.15 + 0.3 * hashCell(x0, 3);
  const list = rocksValue.map(([e, o, s], index) => {
    const p = i * (0.78 + 0.42 * hashCell(x0, 10 + index));
    const m = e * p * d;
    const h = s * p;
    return [x + m * cos - h * sin, z + o * p * u + m * 0.25 * (hashCell(x0, 4) - 0.5), y + m * sin + h * cos];
  });
  const p = (0.72 + 0.28 * hashCell(x0, 5)) * o;
  const m = hashCell(x0, 6);
  pen
    .surface('ground.rock', o < 0.9 ? 0.8 : 0.4, o < 0.9 ? 0.5 : 0)
    .tint(232 * p, (226 + 6 * (1 - m)) * p, (206 + 26 * (1 - m)) * p)
    .data(0, o < 0.9 ? 0.8 : 0.15, 0, hashCell(x0, 7));
  for (const [a, o, s] of rocksList2) {
    if (rocksValue[a][1] + rocksValue[o][1] + rocksValue[s][1] < -0.75) {
      continue;
    }
    const [point, point2, point3] = [list[a], list[o], list[s]];
    const d = point2[0] - point[0];
    const p = point2[1] - point[1];
    const m = point2[2] - point[2];
    const h = point3[0] - point[0];
    const g = point3[1] - point[1];
    const _ = point3[2] - point[2];
    let nx = p * _ - m * g;
    let ny = m * h - d * _;
    let nz = d * g - p * h;
    const distance = Math.hypot(nx, ny, nz) || 1;
    nx /= distance;
    ny /= distance;
    nz /= distance;
    const point4 = [point, point2, point3].map((point) =>
      pen
        .shade(clamp(0.75 + (point[1] - z) / i / 2.5, 0.4, 1))
        .vertex(
          point[0],
          point[1],
          point[2],
          nx,
          ny,
          nz,
          point[0] - x + (point[1] - z) * 0.5,
          point[2] - y + (point[1] - z) * 0.5,
        ),
    );
    pen.triangle(point4[0], point4[1], point4[2]);
  }
}
