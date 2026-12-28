// @ts-nocheck
import { Ground, Line, Thing } from '../world/schema.ts';
import { Spot, spotOf, spotOf2, spotOf3, spotOf5 } from './spot.ts';

const kerbSignsTable = {
  [Thing.Signal]: 9,
  [Thing.PedSignal]: 8,
  [Thing.StopSign]: 7,
  [Thing.Ramp]: 4,
  [Thing.Tree]: 0.9,
  [Thing.Lamp]: 1,
  [Thing.Hydrant]: 1,
  [Thing.SubwayEntrance]: 3.4,
  [Thing.BusStop]: 4,
  [Thing.Bin]: 0.8,
  [Thing.BikeRack]: 1.1,
  [Thing.Bench]: 1.6,
  [Thing.PostBox]: 0.9,
  [Thing.LinkKiosk]: 1.2,
  [Thing.Newsstand]: 3,
  [Thing.FoodCart]: 2.4,
  [Thing.TrashBags]: 1.6,
  [Thing.SignPost]: 3,
};
const kerbSignsNumber = 21;
const promise = new Set([
  Ground.Park,
  Ground.Lawn,
  Ground.Path,
  Ground.Water,
  Ground.Bed,
  Ground.Playground,
  Ground.Pitch,
]);
export function drawKerbSigns(tile, out) {
  drawKerbSigns2(tile, out);
  const { lines, linePoints, points } = tile.data.t;
  const list = [];
  for (let i = 0; i < points.rows; i++) {
    const t = kerbSignsTable[points.kind[i]];
    const n = points.xz[2 * i] / 100;
    const r = points.xz[2 * i + 1] / 100;
    if (t) {
      list.push([n, r, t]);
    }
    if (points.kind[i] === Thing.Dock) {
      const t = (points.yaw[i] * Math.PI) / 32768;
      const o = points.b[i] * 0.72 + 2;
      for (let e = -o / 2; e <= o / 2; e += 1.5) {
        list.push([n + Math.sin(t) * e, r - Math.cos(t) * e, 2.8]);
      }
    }
  }
  const list2 = [];
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] !== Line.Kerb) {
      continue;
    }
    let s = 6;
    for (let point = lines.point[i], l = 0; point + 1 < lines.point[i + 1]; point++) {
      const n = linePoints.xz[2 * point] / 100;
      const i = linePoints.xz[2 * point + 1] / 100;
      const u = linePoints.xz[2 * point + 2] / 100 - n;
      const d = linePoints.xz[2 * point + 3] / 100 - i;
      const distance = Math.hypot(u, d);
      while (s < l + distance) {
        const r = (s - l) / distance;
        const c = u / distance;
        const p = d / distance;
        const ax = n + u * r - p * 0.5;
        const az = i + d * r + c * 0.5;
        s += 4;
        if (
          distance < 5 ||
          !spotOf(tile, ax, az) ||
          list.some(([e, t, n]) => Math.hypot(e - ax, t - az) < n) ||
          list2.some(([e, t]) => Math.hypot(e - ax, t - az) < kerbSignsNumber * 0.8) ||
          spotOf3(tile, ax, az) ||
          spotOf3(tile, ax - p * 1.8, az + c * 1.8) ||
          !spotOf3(tile, ax + p * 3, az - c * 3) ||
          spotOf2(tile, ax, az) !== Ground.Pavement ||
          [4, 7, 10].some((t) => promise.has(spotOf2(tile, ax - p * t, az + c * t)))
        ) {
          continue;
        }
        const spot = new Spot(tile, out, ax, az, Math.atan2(p, c));
        const v = spot.r(3);
        if (v < 0.12) {
          spot.stand('meter.pay', 0, -0.1, 0, Math.PI);
          spot.bar(0.2, 0.2, 1.6, -0.1);
        } else {
          spot.stand(
            spotOf5(
              [
                ['sign.parking.a', 3],
                ['sign.parking.b', 4],
                ['sign.parking.c', 3],
                ['sign.parking.d', 2],
              ],
              spot.r(1),
            ),
            0,
            0,
            0,
            (spot.r(2) - 0.5) * 0.2,
          );
          spot.post(0.05);
        }
        list2.push([ax, az]);
        s += 17;
      }
      l += distance;
    }
  }
}
function drawKerbSigns2(tile, out) {
  const {
    lines,
    linePoints: { xz },
  } = tile.data.t;
  const fn = (t, n) => !spotOf(tile, t - 0.6, n - 0.6) || !spotOf(tile, t + 0.6, n + 0.6);
  for (let i = 0; i < lines.rows; i++) {
    if (lines.kind[i] !== Line.Buffer || lines.width[i] < 40) {
      continue;
    }
    const point = lines.point[i];
    const s = lines.point[i + 1] - 1;
    for (const [n, a] of [
      [point, point + 1],
      [s, s - 1],
    ]) {
      const o = xz[2 * n] / 100;
      const s = xz[2 * n + 1] / 100;
      const c = xz[2 * a] / 100 - o;
      const l = xz[2 * a + 1] / 100 - s;
      const distance = Math.hypot(c, l);
      if (!(distance < 9 || fn(o, s))) {
        for (const n of [0.7, 3.2, 5.7]) {
          const x = o + (c / distance) * n;
          const y = s + (l / distance) * n;
          if (spotOf(tile, x, y)) {
            out.stand('post.bendy', x, tile.street(x, y), y, 0, 1, 16777215);
          }
        }
      }
    }
  }
}
