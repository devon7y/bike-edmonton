// @ts-nocheck
import { EntranceKind, Thing } from '../world/schema.ts';
import '../places/lookup.ts';
import { spotOf7 } from './spot.ts';
import { survey } from './subway-shapes.ts';
import { inGap } from '../places/gaps.ts';
const byKey = new WeakMap();
export function subwayEntrancesOf(tile) {
  const t = byKey.get(tile.data);
  if (t) {
    return t;
  }
  const points = tile.data.t.points;
  const list = [];
  for (let i = 0; i < points.rows; i++) {
    if (points.kind[i] !== Thing.SubwayEntrance || points.sub[i] !== EntranceKind.Stair) {
      continue;
    }
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const yaw = (points.yaw[i] * Math.PI) / 32768;
    if (inGap(x, z, 'subwayentrance')) {
      continue;
    }
    const point = spotOf7(tile, x, z, yaw, 1.15);
    if (point) {
      list.push({
        x: point[0],
        z: point[1],
        yaw,
        name: tile.data.strings[points.name[i]],
      });
    }
  }
  byKey.set(tile.data, list);
  return list;
}
export function listSubwayEntrances(tile) {
  return subwayEntrancesOf(tile).map(({ x, z, yaw }) => {
    const sin = Math.sin(yaw);
    const cos = -Math.cos(yaw);
    const half = survey.half + 0.1;
    const fn = (n, a) => [x - cos * n + sin * a, z + sin * n + cos * a];
    return [fn(-half, -survey.top), fn(half, -survey.top), fn(half, survey.end), fn(-half, survey.end)];
  });
}
