// @ts-nocheck
import { Ground, Side, Thing, Trade } from '../world/schema.ts';
import { randomOf2 } from '../core/random.ts';
import '../places/lookup.ts';
import { groundHeight } from './ground-height.ts';
import { inGap } from '../places/gaps.ts';

export enum KerbUse {
  Car = 0,
  Dining = 1,
  Skip = 2,
  Works = 3,
}
const pickOf = (property) => randomOf2(property) / 4294967296;
const kerbUseNumber = (Math.PI * 2) / 65536;
const promise = new Set([Trade.Restaurant, Trade.Bar, Trade.Cafe, Trade.Pizza]);
const byKey = new WeakMap();
export const kerbUseOf = (city, t) => kerbUseOf3(city).get(t)?.use ?? 0;
function kerbUseOf2(city) {
  const { shops, buildings, rings, ringPoints } = city.t;
  const byKey = new Map();
  const list = [];
  for (let i = 0; i < buildings.rows; i++) {
    byKey.set(buildings.id[i], i);
  }
  for (let row = 0; row < shops.rows; row++) {
    const s = byKey.get(shops.building[row]);
    if (s === undefined) {
      continue;
    }
    const ring = buildings.ring[s];
    const point = rings.point[ring];
    const u = rings.point[ring + 1] - point;
    const point2 = point + (shops.edge[row] % u);
    const point3 = point + ((shops.edge[row] + 1) % u);
    if (ringPoints.edge[point2] !== Side.Street && ringPoints.edge[point2] !== Side.Open) {
      continue;
    }
    const p = ringPoints.xz[2 * point2] / 100;
    const h = ringPoints.xz[2 * point2 + 1] / 100;
    const g = ringPoints.xz[2 * point3] / 100 - p;
    const _ = ringPoints.xz[2 * point3 + 1] / 100 - h;
    const distance = Math.hypot(g, _) || 1;
    const y = (shops.from[row] + shops.to[row]) / 200;
    list.push({
      x: p + (g / distance) * y,
      z: h + (_ / distance) * y,
      nx: -_ / distance,
      nz: g / distance,
      width: (shops.to[row] - shops.from[row]) / 100,
      kind: shops.kind[row],
      row,
      room: ringPoints.setback[point2] / 10,
    });
  }
  return list;
}
function kerbUseOf3(city) {
  const t = byKey.get(city);
  if (t) {
    return t;
  }
  const byKey2 = new Map();
  const points = city.t.points;
  const list = kerbUseOf2(city).filter((e) => promise.has(e.kind));
  byKey.set(city, byKey2);
  const list2 = [];
  for (let i = 0; i < points.rows; i++) {
    if (
      points.kind[i] === Thing.Dock ||
      points.kind[i] === Thing.Hydrant ||
      points.kind[i] === Thing.BusStop ||
      points.kind[i] === Thing.Ramp
    ) {
      list2.push(
        points.xz[2 * i] / 100,
        points.xz[2 * i + 1] / 100,
        points.kind[i] === Thing.Dock ? 8 + points.b[i] * 0.5 : points.kind[i] === Thing.BusStop ? 14 : 4.5,
      );
    }
  }
  for (let row = 0; row < points.rows; row++) {
    if (points.kind[row] !== Thing.ParkedCar || points.sub[row] !== 0 || points.a[row] < 480) {
      continue;
    }
    const x = points.xz[2 * row] / 100;
    const z = points.xz[2 * row + 1] / 100;
    const pick = pickOf('slot' + points.xz[2 * row] + ',' + points.xz[2 * row + 1]);
    let use = 0;
    if (pick < 0.009) {
      use = 2;
    } else if (pick < 0.02) {
      use = 3;
    } else {
      const e = list.find(
        (side) => Math.hypot(side.x + side.nx * (side.room + 1.2) - x, side.z + side.nz * (side.room + 1.2) - z) < 2.9,
      );
      if (e && !inGap(x, z, 'dining') && pickOf('dine' + Math.round(e.x) + ',' + Math.round(e.z)) < 0.14) {
        use = 1;
      }
    }
    if (use === 0 || (use !== 1 && inGap(x, z, 'Works'))) {
      continue;
    }
    let d = true;
    for (let i = 0; d && i < list2.length; i += 3) {
      d = Math.hypot(list2[i] - x, list2[i + 1] - z) > list2[i + 2];
    }
    if (!d) {
      continue;
    }
    const f = points.yaw[row] * kerbUseNumber;
    const p = [Math.PI / 2, -Math.PI / 2].find((t) => {
      const n = groundHeight(city, x + Math.sin(f + t) * 2.2, z - Math.cos(f + t) * 2.2);
      return n >= 0 && city.t.areas.kind[n] === Ground.Pavement;
    });
    if (p !== undefined) {
      byKey2.set(row, {
        row,
        use,
        x,
        z,
        yaw: f + p,
        length: points.a[row] / 100,
        pick: pickOf('pick' + row + pick),
      });
    }
  }
  return byKey2;
}
