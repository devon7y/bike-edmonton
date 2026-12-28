// @ts-nocheck
import { BuildingFlag, Side, Thing, Trade } from '../world/schema.ts';
import { lookupOf3 } from '../places/lookup.ts';
import { stepOf } from './ways.ts';
import { Pose } from './pose.ts';
import { inGap } from '../places/gaps.ts';

const seatsNumber = (Math.PI * 2) / 65536;
const seatsTable = {
  sit: Pose.Sit,
  stand: Pose.Stand,
  talk: Pose.Talk,
  look: Pose.Look,
  phone: Pose.Phone,
  film: Pose.Film,
  eat: Pose.Eat,
  play: Pose.Play,
  dance: Pose.Dance,
  cheer: Pose.Cheer,
};
const seatsList = [Trade.Vacant, Trade.HomesDoor, Trade.Loading, Trade.GarageDoor, Trade.Blank];
export function seatsOf(keeper, keeper2, keeper3) {
  const sin = Math.sin(keeper3);
  const cos = Math.cos(keeper3);
  const seed = Math.round(keeper * 10);
  const fn = (e) => stepOf(seed, Math.round(keeper2 * 10) + e * 7919);
  const s = Math.floor(fn(1) * 4.5);
  const list = [];
  const fn2 = (a, o, s, doing, leaves) =>
    list.push({
      x: keeper + sin * a + cos * o,
      z: keeper2 - cos * a + sin * o,
      yaw: keeper3 + Math.PI + s,
      doing,
      seat: 0,
      with: null,
      leaves,
      taken: false,
      live: true,
    });
  for (let i = 0; i < s; i++) {
    fn2(1.75 + i * 0.1, i * 0.8, i ? 1 + fn(i) * 0.5 : 0, i && fn(i + 20) < 0.45 ? Pose.Phone : Pose.Stand, false);
  }
  if (fn(7) < 0.6) {
    fn2(2, -1.5, 2.4, Pose.Eat, true);
  }
  return list;
}
export function seatsOf2(tileData) {
  const { points, shops, buildings, rings, ringPoints } = tileData.t;
  const list = [];
  const fn = (e, t, n, r, i, a, doing, seat = 0, leaves = false) => {
    const sin = Math.sin(n);
    const cos = Math.cos(n);
    const f = {
      x: e + sin * r + cos * i,
      z: t - cos * r + sin * i,
      yaw: n + a,
      doing,
      seat,
      with: null,
      leaves,
      taken: false,
      live: true,
    };
    list.push(f);
    return f;
  };
  for (let i = 0; i < points.rows; i++) {
    const n = points.kind[i];
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const a = points.yaw[i] * seatsNumber;
    const seed = points.xz[2 * i] ^ (points.xz[2 * i + 1] << 8);
    const fn2 = (seed2) => stepOf(seed, seed2);
    if (n === Thing.Bench && !inGap(x, z, 'Bench')) {
      const n = Math.max(1.4, (points.a[i] || 180) / 100);
      const o = Math.min(3, Math.floor(n / 0.62));
      for (let i = 0; i < o; i++) {
        if (fn2(i) < 0.42) {
          fn(
            x,
            z,
            a,
            0.02,
            (i - (o - 1) / 2) * 0.62 + (fn2(i + 9) - 0.5) * 0.12,
            (fn2(i + 5) - 0.5) * 0.3,
            fn2(i + 20) < 0.4 ? Pose.Phone : Pose.Sit,
            0.45,
          );
        }
      }
    } else if (n === Thing.BusStop) {
      for (let i = 0; i < 4; i++) {
        fn(
          x,
          z,
          a,
          fn2(i) * 0.9 - 0.9,
          (i - 1.5) * 1.15 + fn2(i + 9) * 0.4,
          (fn2(i + 5) - 0.5) * 1.9,
          fn2(i + 20) < 0.45 ? Pose.Phone : Pose.Stand,
          0,
          true,
        );
      }
    } else if (n === Thing.Newsstand && fn2(3) < 0.6) {
      fn(x, z, a, -1.6, (fn2(4) - 0.5) * 1.6, 0, Pose.Look, 0, true);
    }
  }
  for (const spot of lookupOf3(tileData.tx, tileData.tz)) {
    const spot2 = fn(spot.x, spot.z, spot.yaw, 0, 0, 0, seatsTable[spot.doing], spot.seat ?? 0);
    if (spot.y !== undefined) {
      spot2.post = spot.y;
    }
    if (spot.regular) {
      spot2.regular = true;
    }
  }
  const byKey = new Map();
  for (let i = 0; i < buildings.rows; i++) {
    byKey.set(buildings.id[i], i);
  }
  for (let i = 0; i < shops.rows; i++) {
    const t = byKey.get(shops.building[i]);
    if (t === undefined || seatsList.includes(shops.kind[i])) {
      continue;
    }
    const point = rings.point[buildings.ring[t]];
    const point2 = rings.point[buildings.ring[t] + 1];
    const point3 = point + shops.edge[i];
    const point4 = point3 + 1 < point2 ? point3 + 1 : point;
    if (point3 >= point2 || ringPoints.edge[point3] !== Side.Street) {
      continue;
    }
    const f = ringPoints.xz[2 * point3] / 100;
    const p = ringPoints.xz[2 * point3 + 1] / 100;
    const m = ringPoints.xz[2 * point4] / 100 - f;
    const h = ringPoints.xz[2 * point4 + 1] / 100 - p;
    const distance = Math.hypot(m, h);
    if (distance < 2) {
      continue;
    }
    const angle = Math.atan2(-h / distance, -m / distance);
    const fn2 = (t) => stepOf(shops.building[i] + shops.from[i], t + shops.edge[i] * 64);
    const y = (shops.from[i] + (shops.to[i] - shops.from[i]) * (0.25 + 0.5 * fn2(1))) / 100;
    const b = f + (m / distance) * y;
    const x = p + (h / distance) * y;
    const S = fn2(2);
    if (S < 0.13) {
      const with2 = fn(b, x, angle, 0.85, 0, Math.PI + (fn2(3) - 0.5) * 0.8, Pose.Look, 0, true);
      if (fn2(4) < 0.4) {
        const walker = fn(b, x, angle, 0.95, 0.72, Math.PI - 0.5, Pose.Look, 0, true);
        walker.with = with2;
      }
    } else if (S < 0.2) {
      const with2 = fn(b, x, angle, 0.75, -0.42, Math.PI / 2, Pose.Talk);
      const with3 = fn(b, x, angle, 0.8, 0.4, -Math.PI / 2, Pose.Talk);
      with2.with = with3;
      with3.with = with2;
      if (fn2(5) < 0.35) {
        fn(b, x, angle, 1.45, 0.05, Math.PI, Pose.Talk).with = with2;
      }
    } else if (S < 0.235) {
      fn(b, x, angle, 0.24, 0, (fn2(3) - 0.5) * 0.2, fn2(4) < 0.7 ? Pose.Phone : Pose.Lean);
    } else if (S < 0.26) {
      fn(b, x, angle, 0.7, 0, (fn2(3) - 0.5) * 1.4, Pose.Call, 0, true);
    }
  }
  for (let i = 0; i < buildings.rows; i++) {
    if (!(buildings.flags[i] & BuildingFlag.Stoop) || stepOf(buildings.id[i], 5) > 0.1) {
      continue;
    }
    const point = rings.point[buildings.ring[i]];
    const point2 = rings.point[buildings.ring[i] + 1];
    for (let point3 = point; point3 < point2; point3++) {
      if (ringPoints.edge[point3] !== Side.Street) {
        continue;
      }
      const point4 = point3 + 1 < point2 ? point3 + 1 : point;
      const i = ringPoints.xz[2 * point3] / 100;
      const o = ringPoints.xz[2 * point3 + 1] / 100;
      const c = ringPoints.xz[2 * point4] / 100 - i;
      const l = ringPoints.xz[2 * point4 + 1] / 100 - o;
      const distance = Math.hypot(c, l) || 1;
      const angle = Math.atan2(-l / distance, -c / distance);
      const with2 = fn(i + c * 0.8, o + l * 0.8, angle, 2.6, -0.4, Math.PI / 2, Pose.Talk);
      const with3 = fn(i + c * 0.8, o + l * 0.8, angle, 2.6, 0.4, -Math.PI / 2, Pose.Talk);
      with2.with = with3;
      with3.with = with2;
      break;
    }
  }
  return list;
}
