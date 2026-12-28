// @ts-nocheck
import { FenceKind, Ground, Line, WallKind } from '../world/schema.ts';
import '../places/lookup.ts';
import { parkWallsOf2 } from '../street/park-walls.ts';
import { groundHeight, isGroundHeight } from '../street/ground-height.ts';
import { kitOf5, kitOf7, makeKit } from './kit.ts';
import { drawWalls2 } from './walls.ts';
import { inGap } from '../places/gaps.ts';
import { y } from '../street/kerb-height.ts';

const promise = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane]);
const railingsList = ['stone.schist', 'stone.granite'];
const railingsTable = {
  [WallKind.Stone]: railingsList,
  [WallKind.Brick]: ['brick.old', 'stone.limestone'],
  [WallKind.Concrete]: ['concrete', 'concrete'],
};
export const out = {
  iron: 2.4,
  chain: 3,
  low: 1.5,
  river: 2.4,
};
export function drawRailings(tile, out, ground = tile.ground) {
  const pen = {
    ...tile,
    ground,
  };
  const a = kitOf5(tile.x0, tile.z0, tile.x0 + tile.size, tile.z0 + tile.size);
  const { lines, linePoints } = tile.data.t;
  for (let i = 0; i < lines.kind.length; i++) {
    const c = lines.kind[i];
    if (c !== Line.Wall && c !== Line.Fence && c !== Line.Quay && c !== Line.Barrier) {
      continue;
    }
    const list = [];
    for (let point = lines.point[i]; point < lines.point[i + 1]; point++) {
      list.push(linePoints.xz[2 * point] / 100, linePoints.xz[2 * point + 1] / 100);
    }
    const u =
      c === Line.Quay || c === Line.Barrier
        ? (x, z) => parkWallsOf2(x, tile.ground(x, z), z)
        : (x, z) => isRailings(tile, x, z) || parkWallsOf2(x, tile.ground(x, z), z);
    for (const list2 of railingsOf(
      list,
      c === Line.Quay ? 'shore' : c === Line.Wall ? 'wall' : c === Line.Barrier ? 'barrier' : 'fence',
      a,
      u,
    )) {
      if (list2.length < 4) {
        continue;
      }
      const count = list2.length;
      const closed = count > 6 && Math.hypot(list2[0] - list2[count - 2], list2[1] - list2[count - 1]) < 0.02;
      const u = closed ? list2.slice(0, count - 2) : list2;
      if (c === Line.Quay) {
        drawWalls2(pen, out, u, closed);
      } else if (c === Line.Barrier) {
        drawRailings4(tile, out, u, closed, (lines.a[i] || 81) / 100);
      } else if (c === Line.Wall) {
        drawRailings3(tile, out, u, closed, lines.sub[i], (lines.a[i] || 110) / 100, (lines.width[i] || 45) / 100);
      } else {
        doRailings(tile, out, u, closed, lines.sub[i], (lines.a[i] || 0) / 100);
      }
    }
  }
}
function isRailings(front, t, n) {
  for (const [r, i] of [
    [0.45, 0],
    [-0.45, 0],
    [0, 0.45],
    [0, -0.45],
  ]) {
    const a = groundHeight(front.data, t + r, n + i);
    if (a < 0 || !promise.has(front.data.t.areas.kind[a])) {
      return false;
    }
  }
  return true;
}
export function railingsOf(list, text, list2, fn = () => false) {
  const list3 = [];
  let list4 = null;
  for (let i = 0; i + 3 < list.length; i += 2) {
    const s = list[i];
    const l = list[i + 1];
    const u = list[i + 2] - s;
    const d = list[i + 3] - l;
    const f = Math.max(1, Math.ceil(Math.hypot(u, d) / 0.5));
    for (let i = 0; i < f; i++) {
      const x0 = s + (u * (i + 0.5)) / f;
      const z0 = l + (d * (i + 0.5)) / f;
      if (inGap(x0, z0, text) || fn(x0, z0) || list2.some((e) => kitOf7(e, x0, z0))) {
        if (list4 && i) {
          list4.push(s + (u * i) / f, l + (d * i) / f);
        }
        list4 = null;
      } else if (!list4) {
        list3.push((list4 = [s + (u * i) / f, l + (d * i) / f]));
      }
    }
    list4?.push(s + u, l + d);
  }
  return list3;
}
function railingsOf2(front, ax, az) {
  const r = groundHeight(front.data, ax, az);
  return front.ground(ax, az) + (r < 0 || isGroundHeight(front.data.t.areas.kind[r]) ? y : 0);
}
export function railingsOf3(e) {
  const count = e.x.length - 1;
  const n = e.x[count] - e.x[0];
  const r = e.z[count] - e.z[0];
  const distance = Math.hypot(n, r) || 1;
  const a = (e.x[0] * n + e.z[0] * r) / distance;
  return a - Math.floor(a / 96) * 96;
}
export function drawRailings2(out, t, list, fn, i, list2) {
  let v = 0;
  for (let i2 = 0; i2 + 1 < list.length; i2++) {
    const [point, point2] = [list[i2], list[i2 + 1]];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    if (distance < 0.0001) {
      continue;
    }
    const d = -(point2[1] - point[1]) / distance;
    const ny = (point2[0] - point[0]) / distance;
    let vertex = -1;
    let vertex2 = -1;
    for (let i3 = 0; i3 < t.x.length; i3++) {
      const h = fn(i3);
      const distance2 = Math.hypot(t.rx[i3], t.rz[i3]) || 1;
      const nx = (t.rx[i3] / distance2) * d;
      const nz = (t.rz[i3] / distance2) * d;
      if (list2) {
        out.shade(list2[i2]);
      }
      const vertex3 = out.vertex(
        t.x[i3] + t.rx[i3] * point[0],
        h + point[1],
        t.z[i3] + t.rz[i3] * point[0],
        nx,
        ny,
        nz,
        i + t.s[i3],
        v,
      );
      if (list2) {
        out.shade(list2[i2 + 1]);
      }
      const vertex4 = out.vertex(
        t.x[i3] + t.rx[i3] * point2[0],
        h + point2[1],
        t.z[i3] + t.rz[i3] * point2[0],
        nx,
        ny,
        nz,
        i + t.s[i3],
        v + distance,
      );
      if (i3) {
        out.quad(vertex2, vertex4, vertex3, vertex);
      }
      vertex = vertex3;
      vertex2 = vertex4;
    }
    v += distance;
  }
}
function drawRailings3(front, out, n, closed, sub, o, s) {
  if (out.lod === 2) {
    return;
  }
  const c = out.lod === 0;
  const l = Math.max(0.15, Math.min(0.6, s / 2));
  const u = sub === WallKind.Concrete ? 0 : 0.13;
  const d = u ? 0.05 : 0;
  const f = makeKit(n, closed, c ? 3 : 12);
  const [p, m] = railingsTable[sub] ?? railingsList;
  const h = railingsOf3(f);
  const out2 = out.pen('solid');
  const list = f.x.map((t, index) =>
    Math.min(
      railingsOf2(front, t + f.rx[index] * (l + 0.2), f.z[index] + f.rz[index] * (l + 0.2)),
      railingsOf2(front, t - f.rx[index] * (l + 0.2), f.z[index] - f.rz[index] * (l + 0.2)),
    ),
  );
  const list2 = f.x.map(
    (t, index) =>
      Math.max(
        railingsOf2(front, t + f.rx[index] * (l + 0.2), f.z[index] + f.rz[index] * (l + 0.2)),
        railingsOf2(front, t - f.rx[index] * (l + 0.2), f.z[index] - f.rz[index] * (l + 0.2)),
      ) + o,
  );
  for (let i = 0; i < 2; i++) {
    for (let i = 1; i + 1 < list2.length; i++) {
      list2[i] = (list2[i - 1] + list2[i] * 2 + list2[i + 1]) / 4;
    }
  }
  out2.surface(p, 0.55).tint(236, 230, 220).data(0.35, 0.25, 0, 0.5);
  for (const e of [-1, 1]) {
    let vertex = -1;
    let vertex2 = -1;
    let vertex3 = -1;
    for (let i = 0; i < f.x.length; i++) {
      const x = f.x[i] + f.rx[i] * l * e;
      const z = f.z[i] + f.rz[i] * l * e;
      const y = list[i] - 0.5;
      const y2 = list2[i] - u;
      const distance = Math.hypot(f.rx[i], f.rz[i]) || 1;
      const nx = (f.rx[i] / distance) * e;
      const nz = (f.rz[i] / distance) * e;
      const y3 = h + f.s[i];
      const vertex4 = out2
        .shade(0.6)
        .data(0.2, 0.6, 0, 0.5)
        .vertex(x, y, z, nx, 0, nz, y3 * e, y);
      const vertex5 = out2
        .shade(0.95)
        .data(0.4, 0.1, 0, 0.5)
        .vertex(x, Math.min(y2, y + 1.1), z, nx, 0, nz, y3 * e, Math.min(y2, y + 1.1));
      const vertex6 = out2.shade(0.9).vertex(x, y2, z, nx, 0, nz, y3 * e, y2);
      if (i) {
        if (e > 0) {
          out2.quad(vertex, vertex4, vertex5, vertex2);
          out2.quad(vertex2, vertex5, vertex6, vertex3);
        } else {
          out2.quad(vertex4, vertex, vertex2, vertex5);
          out2.quad(vertex5, vertex2, vertex3, vertex6);
        }
      }
      vertex = vertex4;
      vertex2 = vertex5;
      vertex3 = vertex6;
    }
  }
  const y = l + d;
  out2.surface(m, 0.6).tint(214, 208, 196).shade(1).data(0, 0, 0, 0.5);
  if (u) {
    drawRailings2(
      out2,
      f,
      c
        ? [
            [-l, -u],
            [-y, -u],
            [-y, -0.015],
            [-y + 0.02, 0],
            [y - 0.02, 0],
            [y, -0.015],
            [y, -u],
            [l, -u],
          ]
        : [
            [-y, -u],
            [-y, 0],
            [y, 0],
            [y, -u],
          ],
      (e) => list2[e],
      h,
    );
  } else {
    drawRailings2(
      out2,
      f,
      [
        [-l, 0],
        [l, 0],
      ],
      (e) => list2[e],
      h,
    );
  }
  if (!closed) {
    drawRailings5(out2, f, l, list, list2, p);
  }
  if (c) {
    for (let i = 0; i + 1 < f.x.length; i++) {
      out.wall(f.x[i], f.z[i], f.x[i + 1], f.z[i + 1], y, o + 0.1);
    }
  }
}
function drawRailings4(front, out, n, closed, i) {
  if (out.lod === 2) {
    return;
  }
  const a = makeKit(n, closed, out.lod ? 16 : 5);
  const list = a.x.map((t, index) => front.ground(t, a.z[index]));
  const out2 = out.pen('solid');
  out2.surface('concrete', 0.75).tint(222, 218, 208).data(0.5, 0.2, 0, 0.5);
  drawRailings2(
    out2,
    a,
    out.lod
      ? [
          [-0.3, -0.3],
          [-0.11, i],
          [0.11, i],
          [0.3, -0.3],
        ]
      : [
          [-0.3, -0.3],
          [-0.3, 0.08],
          [-0.14, 0.33],
          [-0.085, i - 0.02],
          [-0.065, i],
          [0.065, i],
          [0.085, i - 0.02],
          [0.14, 0.33],
          [0.3, 0.08],
          [0.3, -0.3],
        ],
    (e) => list[e],
    railingsOf3(a),
    out.lod ? undefined : [0.5, 0.6, 0.9, 1, 1, 1, 1, 0.9, 0.6, 0.5],
  );
  if (closed) {
    return;
  }
  const count = a.x.length - 1;
  for (const [e, t] of [
    [0, 1],
    [count, count - 1],
  ]) {
    const n = a.x[e] - a.x[t];
    const r = a.z[e] - a.z[t];
    const distance = Math.hypot(n, r) || 1;
    const fn = (u, v) =>
      out2.vertex(
        a.x[e] + (r / distance) * u,
        list[e] + v,
        a.z[e] - (n / distance) * u,
        n / distance,
        0,
        r / distance,
        u,
        v,
      );
    const list2 = [
      [0.3, -0.3],
      [0.3, 0.08],
      [0.14, 0.33],
      [0.075, i],
    ].map(([e, t]) => [fn(-e, t), fn(e, t)]);
    for (let i = 0; i < 3; i++) {
      out2.quad(list2[i][0], list2[i][1], list2[i + 1][1], list2[i + 1][0]);
    }
  }
}
function drawRailings5(out, t, n, list, list2, a) {
  out.surface(a, 0.55).tint(236, 230, 220).shade(0.9).data(0.3, 0.3, 0, 0.5);
  const count = t.x.length - 1;
  for (const [a, s] of [
    [0, 1],
    [count, count - 1],
  ]) {
    const o = t.x[a] - t.x[s];
    const c = t.z[a] - t.z[s];
    const distance = Math.hypot(o, c) || 1;
    const nx = o / distance;
    const nz = c / distance;
    const nz2 = nz;
    const nx2 = -nx;
    const m = list[a] - 0.5;
    const h = list2[a] - 0.01;
    const fn = (r, y) => out.vertex(t.x[a] + nz2 * n * r, y, t.z[a] + nx2 * n * r, nx, 0, nz, n * r, y);
    out.quad(fn(-1, m), fn(1, m), fn(1, h), fn(-1, h));
  }
}
function doRailings(front, kit, n, closed, sub, o) {
  const s = o || (sub === FenceKind.Low ? 0.45 : sub === FenceKind.Chain ? 2.4 : 1.2);
  const c = sub === FenceKind.Low || s < 0.7 ? 'low' : sub === FenceKind.Chain ? 'chain' : 'iron';
  if (kit.lod !== 2) {
    doRailings2(
      front,
      kit,
      n,
      closed,
      'green.' + c + (c === 'chain' && s > 2.8 ? 'Tall' : ''),
      out[c],
      c === 'iron' ? Math.max(0.75, Math.min(1.6, s / 1.2)) : 1,
      s,
    );
  }
}
export function doRailings2(pen, sheet, list, r, thing, river, o, s, c = 0) {
  const l = list.length / 2 - !r;
  for (let i = 0; i < l; i++) {
    const l = (i + 1) % (list.length / 2);
    const u = list[2 * i];
    const d = list[2 * i + 1];
    const f = list[2 * l];
    const p = list[2 * l + 1];
    const distance = Math.hypot(f - u, p - d);
    if (distance < 0.1) {
      continue;
    }
    const h = Math.max(1, Math.round(distance / (river * o)));
    const yaw = Math.atan2(f - u, -(p - d)) - Math.PI / 2;
    const _ = distance / h / river;
    for (let i = 0; i < h; i++) {
      const r = (i + 0.5) / h;
      const x = u + (f - u) * r;
      const y = d + (p - d) * r;
      sheet.stand(thing, x, railingsOf2(pen, x, y) + c, y, yaw, _);
    }
    if (sheet.lod === 0) {
      sheet.wall(u, d, f, p, 0.05, s);
    }
  }
}
