// @ts-nocheck
import { BuildingFlag, Ground, LampKind, Material, Paving, Side, Thing, Trade } from '../../world/schema.ts';

const blockersNumber = 0.38;
export const blockersNumber2 = 129;
const from = Float32Array.from(
  {
    length: 256,
  },
  (e, t) => (t <= 10 ? t / 3294.6 : ((t / 255 + 0.055) / 1.055) ** 2.4),
);
const blockersNumber3 = 0.28;
const blockersList = [0.1, 0.11, 0.125];
const blockersNumber4 = 0.25;
const blockersNumber5 = 0.42;
const blockersNumber6 = 0.5;
const blockersTable = {
  [Ground.Roadway]: [0.11, 0.11, 0.112],
  [Ground.Parking]: [0.1, 0.1, 0.1],
  [Ground.BusLane]: [0.16, 0.07, 0.06],
  [Ground.BikeLane]: [0.07, 0.12, 0.08],
  [Ground.Water]: [0.025, 0.035, 0.04],
  [Ground.Park]: [0.075, 0.085, 0.035],
  [Ground.Lawn]: [0.07, 0.09, 0.03],
  [Ground.Pitch]: [0.07, 0.1, 0.04],
  [Ground.Bed]: [0.06, 0.055, 0.035],
  [Ground.Path]: [0.12, 0.115, 0.105],
  [Ground.Pier]: [0.15, 0.13, 0.11],
  [Ground.Rail]: [0.09, 0.08, 0.07],
  [Ground.Yard]: [0.13, 0.125, 0.115],
};
const blockersList2 = [0.27, 0.265, 0.25];
const blockersList3 = [0.14, 0.138, 0.135];
export function makeBlockers(file, bare = []) {
  const { buildings, rings, ringPoints, areas, areaRings, areaPoints, points, shops } = file.t;
  const list = [0];
  const list2 = [0];
  const list3 = [];
  const list4 = [];
  const list5 = [];
  const list6 = [];
  const byKey = new Map();
  for (let i = 0; i < buildings.rows; i++) {
    if (!buildings.parent[i]) {
      byKey.set(buildings.id[i], i);
    }
    if (buildings.flags[i] & BuildingFlag.HasParts) {
      continue;
    }
    for (let ring = buildings.ring[i]; ring < buildings.ring[i + 1]; ring++) {
      for (let point = rings.point[ring]; point < rings.point[ring + 1]; point++) {
        list3.push(ringPoints.xz[2 * point] / 100, ringPoints.xz[2 * point + 1] / 100);
      }
      list2.push(list3.length / 2);
    }
    list.push(list2.length - 1);
    const t = buildings.baseY[i] / 100;
    list4.push(buildings.bottom[i] > 250 ? t + buildings.bottom[i] / 100 : -10000);
    list5.push(t + (buildings.top[i] + buildings.roofH[i] * 0.5) / 100);
    const i2 = buildings.wall[i] === Material.Glass ? 0.75 : blockersNumber3;
    const list7 = [0, 1, 2].map((t) => Math.min(0.7, from[buildings.wallRGB[3 * i + t]]));
    const c = 0.2126 * list7[0] + 0.7152 * list7[1] + 0.0722 * list7[2];
    for (let i = 0; i < 3; i++) {
      const t = c + (list7[i] - c) * blockersNumber6;
      list6.push((t + (blockersNumber5 - t) * blockersNumber4) * (1 - i2) + blockersList[i] * i2);
    }
  }
  const list7 = [0];
  const list8 = [0];
  const list9 = [];
  const list10 = [];
  for (let i = 0; i < 2; i++) {
    for (let i2 = 0; i2 < areas.rows; i2++) {
      if (+!!areas.layer[i2] === i) {
        for (let ring = areas.ring[i2]; ring < areas.ring[i2 + 1]; ring++) {
          for (let point = areaRings.point[ring]; point < areaRings.point[ring + 1]; point++) {
            list9.push(areaPoints.xz[2 * point] / 100, areaPoints.xz[2 * point + 1] / 100);
          }
          list8.push(list9.length / 2);
        }
        list7.push(list8.length - 1);
        list10.push(
          ...(areas.surface[i2] === Paving.Setts ? blockersList3 : (blockersTable[areas.kind[i2]] ?? blockersList2)),
        );
      }
    }
  }
  const list11 = [];
  for (let i = 0; i < shops.rows; i++) {
    const t = byKey.get(shops.building[i]);
    if (t === undefined || shops.kind[i] >= Trade.Loading) {
      continue;
    }
    const point = rings.point[buildings.ring[t]];
    const point2 = rings.point[buildings.ring[t] + 1];
    const point3 = point + shops.edge[i];
    const point4 = point3 + 1 < point2 ? point3 + 1 : point;
    if (point3 >= point2 || ringPoints.edge[point3] === Side.Party) {
      continue;
    }
    const d = ringPoints.xz[2 * point3] / 100;
    const f = ringPoints.xz[2 * point3 + 1] / 100;
    const p = ringPoints.xz[2 * point4] / 100 - d;
    const m = ringPoints.xz[2 * point4 + 1] / 100 - f;
    const distance = Math.hypot(p, m) || 1;
    const _ = (shops.from[i] + shops.to[i]) / 200;
    list11.push(
      d + (p / distance) * _,
      f + (m / distance) * _,
      -m / distance,
      p / distance,
      (shops.to[i] - shops.from[i]) / 100,
      shops.kind[i],
    );
  }
  const terrain = new Float32Array(blockersNumber2 * blockersNumber2);
  const y = file.t.terrain.y;
  for (let i = 0; i < 8; i++) {
    for (let i2 = 0; i2 < 8; i2++) {
      for (let i3 = 0; i3 < 17; i3++) {
        for (let i4 = 0; i4 < 17; i4++) {
          terrain[(i * 16 + i3) * blockersNumber2 + i2 * 16 + i4] = y[((i * 8 + i2) * 17 + i3) * 17 + i4] / 100;
        }
      }
    }
  }
  const le = file.header.px * 8 * 128;
  const ue = file.header.pz * 8 * 128;
  const list12 = [];
  const list13 = [];
  const list14 = [];
  const fn = (e, t) => {
    const n = Math.min(blockersNumber2 - 1, Math.max(0, Math.round((e - le) / 8)));
    const r = Math.min(blockersNumber2 - 1, Math.max(0, Math.round((t - ue) / 8)));
    return terrain[r * blockersNumber2 + n];
  };
  for (let i = 0; i < points.rows; i++) {
    const n = points.xz[2 * i] / 100;
    const r = points.xz[2 * i + 1] / 100;
    if (points.kind[i] === Thing.Tree) {
      const t = points.a[i] / 100;
      if (t > 4) {
        list13.push(n, r, Math.min(6, t * 0.27), Math.max(2.4, t * 0.32), t * 0.95);
      }
    }
    if (points.kind[i] === Thing.Lamp) {
      const t = (points.yaw[i] / 65536) * 2 * Math.PI;
      const i2 = points.a[i] / 100 || 9;
      const a = fn(n, r) + i2;
      const sub = points.sub[i];
      const s = sub === LampKind.Park ? 0 : sub === LampKind.Bishop ? 1.4 : 2.3;
      if (sub === LampKind.Park) {
        list14.push(n, a, r, blockersNumber * 0.7 * i2 * i2, 1);
      } else {
        for (const e of sub === LampKind.DoubleCobra ? [1, -1] : [1]) {
          list14.push(n + Math.sin(t) * s * e, a, r - Math.cos(t) * s * e, blockersNumber * i2 * i2, 0);
        }
      }
      continue;
    }
    if (points.kind[i] !== Thing.Shed) {
      continue;
    }
    let a = false;
    for (let i = 0; i < bare.length; i += 3) {
      a ||= Math.hypot(bare[i] - n, bare[i + 1] - r) <= bare[i + 2];
    }
    if (a) {
      continue;
    }
    const o = (points.yaw[i] / 65536) * 2 * Math.PI;
    const s = points.a[i] / 200;
    const c = Math.max(1.5, points.b[i] / 100);
    const sin = Math.sin(o);
    const cos = -Math.cos(o);
    const f = n + (sin * c) / 2;
    const p = r + (cos * c) / 2;
    const m = fn(n, r);
    list12.push(f + cos * s, p - sin * s, f - cos * s, p + sin * s, c / 2, m + 2.7, m + 3.6);
  }
  return {
    ring: Uint32Array.from(list),
    point: Uint32Array.from(list2),
    xz: Float32Array.from(list3),
    low: Float32Array.from(list4),
    high: Float32Array.from(list5),
    colour: Float32Array.from(list6),
    patchRing: Uint32Array.from(list7),
    patchPoint: Uint32Array.from(list8),
    patchXZ: Float32Array.from(list9),
    patchColour: Float32Array.from(list10),
    shops: Float32Array.from(list11),
    roofs: Float32Array.from(list12),
    crowns: Float32Array.from(list13),
    lamps: Float32Array.from(list14),
    terrain,
  };
}
