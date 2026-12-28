// @ts-nocheck
import { RoadClass } from '../world/schema.ts';
import './solids.ts';

const waysNumber = 1.2;
export function drawWays(edge, out, list) {
  if (edge.tunnel || edge.cls === RoadClass.Steps) {
    return;
  }
  const points = edge.points;
  const wall = out.wall;
  const grid = out.grid;
  const seen = new Set();
  const changed = [];
  const list2 = [];
  let l = 0;
  for (let i = 0; i + 5 < points.length; i += 3) {
    const point = points[i];
    const point2 = points[i + 2];
    const point3 = points[i + 3] - point;
    const point4 = points[i + 5] - point2;
    const f = (points[i + 1] + points[i + 4]) / 2 + 0.8;
    const distance = Math.hypot(point3, point4);
    list2.push(l);
    if (distance < 0.001) {
      continue;
    }
    seen.clear();
    const distance2 = Math.ceil(distance / 2);
    for (let i = 0; i <= distance2; i++) {
      const r = Math.floor((point + (point3 * i) / distance2 - grid.x0) / grid.cell);
      const c = Math.floor((point2 + (point4 * i) / distance2 - grid.z0) / grid.cell);
      for (let e = c - 1; e <= c + 1; e++) {
        for (let c = r - 1; c <= r + 1; c++) {
          if (!(c < 0 || e < 0 || c >= grid.cols || e >= grid.rows)) {
            for (let start = grid.start[e * grid.cols + c]; start < grid.start[e * grid.cols + c + 1]; start++) {
              const item = grid.items[start];
              const c = item * 8;
              if (!wall[c + 7] || seen.has(item) || f >= wall[c + 6] || f <= wall[c + 5]) {
                continue;
              }
              seen.add(item);
              const m = wall[c + 2] - wall[c];
              const h = wall[c + 3] - wall[c + 1];
              const g = point3 * h - point4 * m;
              if (Math.abs(g) < 0.000001) {
                continue;
              }
              const _ = wall[c] - point;
              const v = wall[c + 1] - point2;
              const y = (_ * h - v * m) / g;
              const b = (_ * point4 - v * point3) / g;
              if (b >= 0 && b < 1 && y >= 0 && y < 1) {
                changed.push({
                  s: l + y * distance,
                  way: g > 0 ? 1 : -1,
                });
              }
            }
          }
        }
      }
    }
    l += distance;
  }
  if (!changed.length) {
    return;
  }
  changed.sort((a, b) => a.s - b.s);
  let u = 0;
  let d = 0;
  for (const out of changed) {
    u += out.way;
    d = Math.min(d, u);
  }
  u = -d;
  const list3 = u > 0 ? [0] : [];
  for (const leader of changed) {
    const t = u;
    u += leader.way;
    if (t <= 0 != u <= 0) {
      list3.push(leader.s);
    }
  }
  if (list3.length % 2) {
    list3.push(l);
  }
  for (let i = 0; i < list3.length; i += 2) {
    const i2 = list3[i] - waysNumber;
    const a = list3[i + 1] + waysNumber;
    for (let i = 0; i < list2.length; i++) {
      const o = list2[i];
      const s = (list2[i + 1] ?? l) - o;
      const u = 3 * i;
      if (s < 0.05 || o > a || o + s < i2) {
        continue;
      }
      const d = Math.max(i ? -0.3 : -1.2, i2 - o) / s;
      const f = Math.min(i + 1 < list2.length ? s + 0.3 : s + waysNumber, a - o) / s;
      const point = points[u + 3] - points[u];
      const point2 = points[u + 5] - points[u + 2];
      if (f > d) {
        list.push({
          x0: points[u] + point * d,
          z0: points[u + 2] + point2 * d,
          x1: points[u] + point * f,
          z1: points[u + 2] + point2 * f,
          y: (points[u + 1] + points[u + 4]) / 2,
          half: Math.max(1.5, edge.width / 2),
        });
      }
    }
  }
}
export function waysOf(passages, t, n, r) {
  let i = 0.8;
  let a = 0;
  let o = 0;
  let s = false;
  for (let i2 = 0; i2 < passages.length; i2++) {
    const passage = passages[i2];
    const x1 = passage.x1 - passage.x0;
    const z1 = passage.z1 - passage.z0;
    const distance = Math.hypot(x1, z1);
    const x = t.x - passage.x0;
    const z = t.z - passage.z0;
    const h = (x * x1 + z * z1) / distance;
    if (h < 0 || h > distance || Math.abs(t.y - passage.y) > 3) {
      continue;
    }
    const g = (z * x1 - x * z1) / distance;
    const _ = Math.abs(g) - Math.max(0.2, passage.half - n);
    if (_ <= 0) {
      return true;
    }
    if (!r || _ >= i) {
      continue;
    }
    const v = g > 0 ? -_ : _;
    i = _;
    a = (-z1 / distance) * v;
    o = (x1 / distance) * v;
    s = true;
  }
  t.x += a;
  t.z += o;
  return s;
}
