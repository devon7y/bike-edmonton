// @ts-nocheck
import { earcutOf } from '../core/earcut.ts';
import { Ground, Line, Thing } from '../world/schema.ts';
import '../places/lookup.ts';
import { listSubwayEntrances } from '../props/subway-entrances.ts';
import { parkWallsValue2 } from './park-walls.ts';
import { groundHeight, groundHeightNumber2, groundHeightOf, makeGroundHeight } from './ground-height.ts';
import { facesOf2 } from '../world/faces.ts';
import { outlineOf8, outlineOf9 } from './outline.ts';
import { hashCell } from './ground-surfaces.ts';
import { data } from '../places/all-data.ts';
import { deep } from './kerb-height.ts';
import { inGap } from '../places/gaps.ts';

const groundNumber = (Math.PI * 2) / 65536;
function outlineOf(x, z, fx, fz, half, deep, deep2) {
  const fn = (i, a) => [x - fz * i + fx * a, z + fx * i + fz * a];
  return outlineOf8([...fn(-half, deep), ...fn(half, deep), ...fn(half, deep2), ...fn(-half, deep2)]);
}
function groundOf(list, x, z, r) {
  let distance = r;
  let nx = 0;
  let nz = 0;
  for (let i = 0; i < list.length; i += 4) {
    const s = list[i];
    const c = list[i + 1];
    const l = list[i + 2] - s;
    const u = list[i + 3] - c;
    const d = Math.min(1, Math.max(0, ((x - s) * l + (z - c) * u) / (l * l + u * u)));
    const f = s + l * d - x;
    const p = c + u * d - z;
    const distance2 = Math.hypot(f, p);
    if (distance2 < distance && distance2 > 0.01) {
      distance = distance2;
      nx = f / distance2;
      nz = p / distance2;
    }
  }
  return distance < r
    ? {
        nx,
        nz,
        d: distance,
      }
    : null;
}
function groundOf2({ lines, linePoints }) {
  const list = [];
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] === Line.Kerb) {
      for (let point = lines.point[i]; point + 1 < lines.point[i + 1]; point++) {
        const xz = linePoints.xz.subarray(2 * point, 2 * point + 4);
        if (xz[0] !== xz[2] || xz[1] !== xz[3]) {
          list.push(xz[0] / 100, xz[1] / 100, xz[2] / 100, xz[3] / 100);
        }
      }
    }
  }
  return list;
}
export function makeGround(tile) {
  const t = groundOf2(tile.data.t);
  const { points } = tile.data.t;
  const inlays = [];
  const fn = (t) => Math.min(tile.size, Math.max(0, t));
  const a = parkWallsValue2
    .filter(
      (t) =>
        Math.abs(t.x - tile.x0 - 64) < 90 &&
        Math.abs(t.z - tile.z0 - 64) < 90 &&
        t.y - groundHeightOf(tile.data.t.terrain.y, 0, fn(t.x - tile.x0), fn(t.z - tile.z0)) < 1.5,
    )
    .map((inlay) => inlay.outline);
  for (const t of [
    ...data.flatMap((e) => e.pits ?? []).map((inlay) => inlay.outline),
    ...listSubwayEntrances(tile),
    ...a,
  ]) {
    const n = t.map((e) => e[0]);
    const i = t.map((point) => point[1]);
    if (
      Math.min(...n) > tile.x0 + tile.size ||
      Math.max(...n) < tile.x0 ||
      Math.min(...i) > tile.z0 + tile.size ||
      Math.max(...i) < tile.z0
    ) {
      continue;
    }
    const list = t.flat();
    const list2 = earcutOf(list);
    for (let i = 0; i < list2.length; i += 3) {
      const outline = outlineOf8([list2[i], list2[i + 1], list2[i + 2]].flatMap((e) => [list[2 * e], list[2 * e + 1]]));
      inlays.push({
        what: 'gap',
        outline,
        x: 0,
        z: 0,
        fx: 0,
        fz: 0,
        half: 0,
        deep: 0,
      });
    }
  }
  for (let i = 0; i < points.rows; i++) {
    const a = points.kind[i] === Thing.Ramp;
    if (!a && (points.kind[i] !== Thing.Tree || points.sub[i] >= 128)) {
      continue;
    }
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const c = points.yaw[i] * groundNumber;
    const fx = Math.sin(c);
    const fz = -Math.cos(c);
    if (a) {
      const half = (points.a[i] || 150) / 200;
      inlays.push({
        what: 'ramp',
        outline: outlineOf(x, z, fx, fz, half + groundHeightNumber2, -deep, 0.6),
        x,
        z,
        fx,
        fz,
        half,
        deep,
      });
    } else {
      const a = groundHeight(tile.data, x, z);
      if (a < 0 || tile.data.t.areas.kind[a] !== Ground.Pavement || inGap(x, z, 'tree')) {
        continue;
      }
      const side = groundOf(t, x, z, 6);
      const half = 0.75 + 0.45 * Math.round(hashCell(points.xz[2 * i], points.xz[2 * i + 1], 5) * 1.4);
      const deep = 0.6;
      const fx2 = side ? side.nx : fx;
      const fz2 = side ? side.nz : fz;
      const deep2 = side ? Math.min(deep, side.d - 0.22) : deep;
      if (deep2 < 0.15) {
        continue;
      }
      inlays.push({
        what: 'pit',
        outline: outlineOf(x, z, fx2, fz2, half, -0.6, deep2),
        x,
        z,
        fx: fx2,
        fz: fz2,
        half,
        deep,
      });
    }
  }
  const inlays2 = inlays.filter((inlay) => inlay.what === 'ramp');
  for (const inlay of inlays2) {
    for (const inlay2 of inlays2) {
      if (
        inlay !== inlay2 &&
        Math.hypot(inlay.x - inlay2.x, inlay.z - inlay2.z) < inlay.half + inlay2.half + 1.8 + 1 &&
        outlineOf9(inlay.outline, inlay2.outline, []).length
      ) {
        inlay.meets = true;
        break;
      }
    }
  }
  const { crown, kerb } = makeGroundHeight(tile.data);
  const fn2 = (bare) => ({
    bare,
    road: (t, n) => bare(t, n) + crown(t, n),
    walk: (t, n) => bare(t, n) + kerb(t, n),
  });
  const y = tile.data.t.terrain.y;
  const open = fn2((t, n) => groundHeightOf(y, 0, t - tile.x0, n - tile.z0));
  const list = groundOf3(tile.data.t);
  const open2 = list.length ? fn2((e, t) => groundOf4(list, e, t)) : open;
  const { cut } = tile.data.t.areas;
  const faces = tile.data.faces ?? facesOf2(tile.data.t);
  const fn3 = (t) => Math.min(tile.size, Math.max(0, t));
  return {
    tile,
    inlays,
    faces,
    open,
    around: fn2((t, n) => groundHeightOf(y, 0, fn3(t - tile.x0), fn3(n - tile.z0))),
    through: list.length
      ? fn2((t, n) =>
          list.some((edge) => {
            const bx = edge.bx - edge.ax;
            const bz = edge.bz - edge.az;
            const a = Math.min(1, Math.max(0, ((t - edge.ax) * bx + (n - edge.az) * bz) / (bx * bx + bz * bz)));
            return Math.hypot(t - edge.ax - bx * a, n - edge.az - bz * a) < edge.half + 0.2;
          })
            ? groundOf4(list, t, n)
            : groundHeightOf(y, 0, t - tile.x0, n - tile.z0),
        )
      : open,
    level: (e) => (cut?.[e] ? open2 : open),
  };
}
export function groundOf3(t) {
  const list = [];
  const { cuts, cutPoints } = t;
  if (!cuts || !cutPoints) {
    return list;
  }
  for (let cut = 0; cut < cuts.rows; cut++) {
    const list2 = [];
    for (let point = cuts.point[cut]; point < cuts.point[cut + 1]; point++) {
      const from = Array.from(cutPoints.xyz.subarray(3 * point, 3 * point + 3), (_) => _ / 100);
      const point2 = list2[list2.length - 1];
      if (!point2 || Math.hypot(from[0] - point2[0], from[2] - point2[2]) > 0.01) {
        list2.push(from);
      }
    }
    const list3 = list2.slice(1).map((point, index) => {
      const n = point[0] - list2[index][0];
      const r = point[2] - list2[index][2];
      const distance = Math.hypot(n, r);
      return [-r / distance, n / distance];
    });
    const fn = (e) => {
      const point = list3[Math.max(0, e - 1)];
      const point2 = list3[Math.min(list3.length - 1, e)];
      const r = 1 / Math.max(0.5, 1 + point[0] * point2[0] + point[1] * point2[1]);
      return [(point[0] + point2[0]) * r, (point[1] + point2[1]) * r];
    };
    for (let i = 0; i + 1 < list2.length; i++) {
      const [ax, ay, az] = list2[i];
      const [bx, by, bz] = list2[i + 1];
      list.push({
        ax,
        ay,
        az,
        bx,
        by,
        bz,
        half: cuts.half[cut] / 100,
        cut,
        k: i,
        na: fn(i),
        nb: fn(i + 1),
      });
    }
  }
  return list;
}
function groundOf4(e, t, n) {
  let r = Infinity;
  let ay = 0;
  for (const edge of e) {
    const bx = edge.bx - edge.ax;
    const bz = edge.bz - edge.az;
    const s = Math.min(1, Math.max(0, ((t - edge.ax) * bx + (n - edge.az) * bz) / (bx * bx + bz * bz)));
    const c = t - edge.ax - bx * s;
    const l = n - edge.az - bz * s;
    const u = c * c + l * l;
    if (u < r) {
      r = u;
      ay = edge.ay + (edge.by - edge.ay) * s;
    }
  }
  return ay;
}
export function listGround(hand, t, n) {
  const { areas, areaRings, areaPoints } = hand.tile.data.t;
  const changed = [];
  for (const face of hand.faces) {
    const e = (face.bx - face.ax) / face.long;
    const c = (face.bz - face.az) / face.long;
    let l = 0;
    for (let ring = areas.ring[t]; ring < areas.ring[t + 1]; ring++) {
      for (
        let t = areaRings.point[ring + 1] - 1, point = areaRings.point[ring];
        point < areaRings.point[ring + 1];
        t = point++
      ) {
        const i = areaPoints.xz[2 * t] / 100 - face.ax;
        const o = areaPoints.xz[2 * t + 1] / 100 - face.az;
        const u = areaPoints.xz[2 * point] / 100 - face.ax;
        const d = areaPoints.xz[2 * point + 1] / 100 - face.az;
        if (Math.abs(o * e - i * c) > 0.3 || Math.abs(d * e - u * c) > 0.3) {
          continue;
        }
        const f = (i * e + o * c) * n;
        const p = (u * e + d * c) * n;
        const long = n > 0 ? 0 : -face.long;
        l += Math.max(0, Math.min(p, long + face.long) - Math.max(f, long));
      }
    }
    if (l > 0.5) {
      changed.push([face, l]);
    }
  }
  return changed.sort((a, b) => b[0].long - a[0].long || a[0].ax - b[0].ax).map(([e]) => e);
}
export function makeGround2(tile, t) {
  const { areas, areaRings, areaPoints } = tile.data.t;
  const flat = [];
  const holes = [];
  for (let ring = areas.ring[t]; ring < areas.ring[t + 1]; ring++) {
    if (!(areaRings.point[ring + 1] - areaRings.point[ring] < 3)) {
      if (flat.length) {
        holes.push(flat.length / 2);
      }
      for (let point = areaRings.point[ring]; point < areaRings.point[ring + 1]; point++) {
        flat.push(areaPoints.xz[2 * point] / 100, areaPoints.xz[2 * point + 1] / 100);
      }
    }
  }
  return {
    flat,
    holes,
  };
}
export function backendOf(ground, fn, fn2, fn3, i = 0) {
  const byKey = new Map();
  for (const inlay of ground.inlays) {
    if (!fn3(inlay)) {
      continue;
    }
    let e = Infinity;
    let s = -1 / 0;
    let c = Infinity;
    let l = -1 / 0;
    for (let i = 0; i < inlay.outline.length; i += 2) {
      const i2 = fn(inlay.outline[i], inlay.outline[i + 1]);
      const a = fn2(inlay.outline[i], inlay.outline[i + 1]);
      e = Math.min(e, i2);
      s = Math.max(s, i2);
      c = Math.min(c, a);
      l = Math.max(l, a);
    }
    for (let t = Math.floor(e); t <= Math.floor(s + i); t++) {
      for (let e = Math.floor(c); e <= Math.floor(l); e++) {
        const n = t + ',' + e;
        const list = byKey.get(n);
        if (list) {
          list.push(inlay);
        } else {
          byKey.set(n, [inlay]);
        }
      }
    }
  }
  return byKey;
}
