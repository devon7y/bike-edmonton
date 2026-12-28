// @ts-nocheck
import { Control, Ground, RoadFlag, Strip } from '../world/schema.ts';
import { gridOf, isGrid } from '../core/grid.ts';
import { surfaceOf } from './ground-height.ts';

const cell = 32;
export const makeYaw = () => ({
  edge: -1,
  s: 0,
  offset: 0,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  distance: 0,
});
function makeLanes(strips) {
  const index = strips.findIndex((strip) => strip.kind === Strip.Bike);
  if (index < 0) {
    return {
      bike: 'none',
      side: 0,
    };
  }
  const strip = strips[index];
  const strips2 = strips.filter((strip) => strip.kind !== Strip.Bike);
  const strips3 = strips2.filter((strip) => strip.kind === Strip.Travel || strip.kind === Strip.Bus);
  let a = Infinity;
  let out = null;
  for (const out2 of strips3) {
    if (Math.abs(out2.at - strip.at) < a) {
      a = Math.abs(out2.at - strip.at);
      out = out2;
    }
  }
  const at = out ? Math.min(out.at, strip.at) : 0;
  const at2 = out ? Math.max(out.at, strip.at) : 0;
  const strips4 = out ? strips2.filter((strip) => strip.at > at && strip.at < at2) : [];
  return {
    bike:
      !out || strips4.some((e) => e.kind === Strip.Parking)
        ? 'protected'
        : strips4.some((e) => e.kind === Strip.Buffer)
          ? 'buffered'
          : 'painted',
    side: Math.sign(strip.at),
  };
}
export function makeLanes2(city) {
  const { nodes, edges, edgePoints, strips } = city.t;
  const edges2 = [];
  const from = Array.from(
    {
      length: nodes.rows,
    },
    () => [],
  );
  const list = new Float32Array(edgePoints.xyz.length / 3);
  const list2 = [];
  const list3 = [];
  for (let i = 0; i < edges.rows; i++) {
    const point = edges.point[i];
    const point2 = edges.point[i + 1];
    const points = new Float32Array((point2 - point) * 3);
    for (let i = 0; i < points.length; i++) {
      points[i] = edgePoints.xyz[3 * point + i] / 100;
    }
    for (let i2 = 1; i2 < point2 - point; i2++) {
      const point2 = points[3 * i2 - 3];
      const point3 = points[3 * i2 - 1];
      const point4 = points[3 * i2];
      const point5 = points[3 * i2 + 2];
      list[point + i2] = list[point + i2 - 1] + Math.hypot(point4 - point2, point5 - point3);
      list2.push(i, i2 - 1);
      list3.push(
        Math.min(point2, point4),
        Math.min(point3, point5),
        Math.max(point2, point4),
        Math.max(point3, point5),
      );
    }
    const strips2 = [];
    for (let strip = edges.strip[i]; strip < edges.strip[i + 1]; strip++) {
      strips2.push({
        kind: strips.kind[strip],
        dir: Math.sign(strips.dir[strip]),
        width: strips.width[strip] / 100,
        at: strips.at[strip] / 100,
      });
    }
    const fn = (e) =>
      strips2.filter((strip) => (strip.kind === Strip.Travel || strip.kind === Strip.Bus) && strip.dir === e).length;
    const fn2 = (e, t) => strips2.reduce((sum, r) => (r.kind === e && Math.sign(r.at) === t ? sum + r.width : sum), 0);
    const { bike, side } = makeLanes(strips2);
    const flag = edges.flags[i];
    edges2.push({
      index: i,
      from: edges.from[i],
      to: edges.to[i],
      name: city.strings[edges.name[i]],
      cls: edges.cls[i],
      width: edges.width[i] / 100,
      length: point2 > point ? list[point2 - 1] : 0,
      lanesForward: fn(1),
      lanesBack: fn(-1),
      bike,
      bikeSide: side,
      parkLeft: fn2(Strip.Parking, -1),
      parkRight: fn2(Strip.Parking, 1),
      walkLeft: fn2(Strip.Pavement, -1),
      walkRight: fn2(Strip.Pavement, 1),
      surface: surfaceOf(Ground.Roadway, edges.surface[i]),
      bridge: (flag & RoadFlag.Bridge) !== 0,
      tunnel: (flag & RoadFlag.Tunnel) !== 0,
      bikes: (flag & RoadFlag.NoBikes) === 0,
      bus: (flag & RoadFlag.Busway) !== 0 || strips2.some((strip) => strip.kind === Strip.Bus),
      cars: edges.traffic[i] / 255,
      feet: edges.foot[i] / 255,
      strips: strips2,
      points,
    });
    from[edges.from[i]].push(i);
    if (edges.to[i] !== edges.from[i]) {
      from[edges.to[i]].push(i);
    }
  }
  const nodes2 = from.map((edges, index) => ({
    x: nodes.xz[2 * index] / 100,
    y: nodes.y[index] / 100,
    z: nodes.xz[2 * index + 1] / 100,
    signal: (nodes.flags[index] & Control.Signal) !== 0,
    edges,
  }));
  const from2 = Uint32Array.from(list2);
  const from3 = Float32Array.from(list3);
  const grid = gridOf(from3, cell, (e, t, n, r) => {
    const points = edges2[from2[2 * e]].points;
    const o = 3 * from2[2 * e + 1];
    return isGrid(points[o], points[o + 2], points[o + 3], points[o + 5], 0.1, t, n, r);
  });
  const list4 = new Uint32Array(edges2.length);
  let h = 0;
  const fn = (e) => Math.min(grid.cols - 1, Math.max(0, Math.floor((e - grid.x0) / cell)));
  const fn2 = (e) => Math.min(grid.rows - 1, Math.max(0, Math.floor((e - grid.z0) / cell)));
  const fn3 = (e, t) => Math.atan2(e, -t);
  return {
    edges: edges2,
    nodes: nodes2,
    nearest(x, z, r, yaw, fn4) {
      let c = r * r;
      let edge = -1;
      let u = 0;
      let f = 0;
      const m = fn(x);
      const h = fn2(z);
      const y = Math.ceil(r / cell) + 1;
      for (let i = 0; i <= y; i++) {
        const r = (i - 1) * cell;
        if (edge >= 0 && r > 0 && r * r > c) {
          break;
        }
        for (let r = Math.max(0, h - i); r <= Math.min(grid.rows - 1, h + i); r++) {
          const i2 = r === h - i || r === h + i;
          for (let s = m - i; s <= m + i; s += i2 || !i ? 1 : 2 * i) {
            if (!(s < 0 || s >= grid.cols)) {
              for (
                let start = grid.start[r * grid.cols + s], start2 = grid.start[r * grid.cols + s + 1];
                start < start2;
                start++
              ) {
                const item = grid.items[start];
                const from = from2[2 * item];
                const points = edges2[from].points;
                const m = 3 * from2[2 * item + 1];
                const point = points[m + 3] - points[m];
                const point2 = points[m + 5] - points[m + 2];
                const x2 = x - points[m];
                const z2 = z - points[m + 2];
                const y = point * point + point2 * point2;
                let b = y > 0 ? (x2 * point + z2 * point2) / y : 0;
                b = b < 0 ? 0 : b > 1 ? 1 : b;
                const x3 = x2 - point * b;
                const z3 = z2 - point2 * b;
                const C = x3 * x3 + z3 * z3;
                if (!(C >= c || (fn4 && !fn4(edges2[from])))) {
                  c = C;
                  edge = from;
                  u = m;
                  f = b;
                }
              }
            }
          }
        }
      }
      if (edge < 0) {
        return false;
      }
      const points = edges2[edge].points;
      const point = points[u + 3] - points[u];
      const point2 = points[u + 5] - points[u + 2];
      const C = edges.point[edge] + u / 3;
      yaw.edge = edge;
      yaw.distance = Math.sqrt(c);
      yaw.s = list[C] + (list[C + 1] - list[C]) * f;
      yaw.x = points[u] + point * f;
      yaw.y = points[u + 1] + (points[u + 4] - points[u + 1]) * f;
      yaw.z = points[u + 2] + point2 * f;
      yaw.offset = (z - yaw.z) * point - (x - yaw.x) * point2 >= 0 ? yaw.distance : -yaw.distance;
      yaw.yaw = fn3(point, point2);
      return true;
    },
    at(x, y, z, yaw) {
      const points = edges2[x].points;
      const point = edges.point[x];
      const l = edges.point[x + 1] - 1;
      let point2 = point;
      let d = l;
      while (d - point2 > 1) {
        const e = (point2 + d) >> 1;
        if (list[e] <= y) {
          point2 = e;
        } else {
          d = e;
        }
      }
      const f = 3 * (point2 - point);
      const p = 3 * (d - point);
      const m = list[d] - list[point2];
      let h = m > 0 ? (y - list[point2]) / m : 0;
      h = h < 0 ? 0 : h > 1 ? 1 : h;
      const point3 = points[p] - points[f];
      const point4 = points[p + 2] - points[f + 2];
      const distance = Math.hypot(point3, point4) || 1;
      yaw.edge = x;
      yaw.s = y;
      yaw.offset = z;
      yaw.distance = Math.abs(z);
      yaw.yaw = fn3(point3, point4);
      yaw.x = points[f] + point3 * h - (point4 / distance) * z;
      yaw.y = points[f + 1] + (points[p + 1] - points[f + 1]) * h;
      yaw.z = points[f + 2] + point4 * h + (point3 / distance) * z;
      return yaw;
    },
    within(e, t, n, list) {
      h++;
      let i = 0;
      for (let o = fn2(t - n); o <= fn2(t + n); o++) {
        for (let s = fn(e - n); s <= fn(e + n); s++) {
          for (
            let start = grid.start[o * grid.cols + s], start2 = grid.start[o * grid.cols + s + 1];
            start < start2;
            start++
          ) {
            const item = grid.items[start];
            const from = from2[2 * item];
            if (
              list4[from] === h ||
              from3[4 * item] > e + n ||
              from3[4 * item + 2] < e - n ||
              from3[4 * item + 1] > t + n ||
              from3[4 * item + 3] < t - n
            ) {
              continue;
            }
            const points = edges2[from].points;
            const u = 3 * from2[2 * item + 1];
            const point = points[u + 3] - points[u];
            const point2 = points[u + 5] - points[u + 2];
            const v = e - points[u];
            const y = t - points[u + 2];
            const b = point * point + point2 * point2;
            let x = b > 0 ? (v * point + y * point2) / b : 0;
            x = x < 0 ? 0 : x > 1 ? 1 : x;
            if (!((v - point * x) ** 2 + (y - point2 * x) ** 2 > n * n)) {
              list4[from] = h;
              list[i++] = from;
            }
          }
        }
      }
      return i;
    },
  };
}
