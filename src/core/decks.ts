// @ts-nocheck
import { Line } from '../world/schema.ts';
import { inGap } from '../places/gaps.ts';
import { runToEnd } from './work.ts';
import { makeYaw } from '../street/lanes.ts';
import { makeSolids } from './solids.ts';

const yaw = makeYaw();
const decksNumber = 1;
const decksOf = (edge) => edge.bikes && !edge.tunnel;
export const decksOf2 = (edge) => edge.bikes && !edge.tunnel && !edge.bridge;
export const decksOf3 = (solids, graph, n, r) => runToEnd(decksOf4(solids, graph, n, r));
export function* decksOf4(solids, graph, n = decksOf, fn) {
  const wall = solids.wall;
  const list = [];
  for (let i = 0, s = 0; i < wall.length; i += 8) {
    if (wall[i + 7] || (fn && wall[i + 5] > fn(wall[i], wall[i + 1]) + 2.5)) {
      continue;
    }
    const text = Line[solids.owner[i / 8]] ?? '';
    const wall2 = wall[i];
    const wall3 = wall[i + 1];
    const d = wall[i + 2] - wall2;
    const f = wall[i + 3] - wall3;
    const p = Math.max(1, Math.ceil(Math.hypot(d, f) / decksNumber));
    if ((s += p) > 60) {
      s = 0;
      yield;
    }
    let m = -1;
    let h = false;
    const count = list.length;
    for (let i2 = 0; i2 <= p; i2++) {
      let nearest = i2 === p;
      if (!nearest) {
        const a = (i2 + 0.5) / p;
        nearest =
          inGap(wall2 + d * a, wall3 + f * a, text) ||
          (graph.nearest(wall2 + d * a, wall3 + f * a, 9, yaw, n) &&
            yaw.distance < graph.edges[yaw.edge].width / 2 - 0.3 &&
            yaw.y + 0.4 < wall[i + 6] &&
            yaw.y + 1.5 > wall[i + 5]);
        if (nearest) {
          h = true;
        }
      }
      if (!nearest && m < 0) {
        m = i2;
      }
      if (nearest && m >= 0) {
        list.push(
          wall2 + (d * m) / p,
          wall3 + (f * m) / p,
          wall2 + (d * i2) / p,
          wall3 + (f * i2) / p,
          wall[i + 4],
          wall[i + 5],
          wall[i + 6],
          0,
        );
        m = -1;
      }
    }
    if (h) {
      wall[i + 6] = -1 / 0;
    } else {
      list.length = count;
    }
  }
  return list.length ? makeSolids(Float32Array.from(list), new Uint32Array(list.length / 8)) : null;
}
