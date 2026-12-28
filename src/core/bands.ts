// @ts-nocheck
import { cutsOf } from '../world/cuts.ts';
import { inGap } from '../places/gaps.ts';
import { makeYaw } from '../street/lanes.ts';
import { decksOf2 } from './decks.ts';
import { bandOf, doSolids, makeDecks } from './solids.ts';

const bandsNumber = 2.5;
const bandsNumber2 = 2;
const yaw = makeYaw();
export function bandsOf(cuts, graph, n, fn, fn2, rows) {
  const list = [];
  const s = [];
  const bands = [];
  for (const x of n) {
    const edge = graph.edges[x];
    if (!decksOf2(edge)) {
      continue;
    }
    const fn3 = (y) => {
      graph.at(x, y, 0, yaw);
      const r = cutsOf(cuts, yaw.x, yaw.z);
      return r === r && yaw.y > r + bandsNumber2 && !fn2(yaw.x, yaw.z, yaw.y);
    };
    const fn4 = (x, y, z) => {
      graph.at(x, y, z, yaw);
      return !Number.isNaN(cutsOf(cuts, yaw.x, yaw.z));
    };
    for (let i = 0; i <= edge.length; i++) {
      if (!fn3(i)) {
        continue;
      }
      const i2 = i;
      while (i <= edge.length && fn3(i)) {
        i++;
      }
      const walkLeft = Math.max(0.8, edge.walkLeft, edge.walkRight);
      const m = edge.width / 2 + walkLeft;
      if (
        !fn4(x, (i2 + i) / 2, m + 1.5) ||
        !fn4(x, (i2 + i) / 2, -m - 1.5) ||
        (graph.at(x, (i2 + i) / 2, 0, yaw), inGap(yaw.x, yaw.z, 'deck'))
      ) {
        continue;
      }
      const h = Math.max(0, i2 - bandsNumber);
      const count = Math.min(edge.length, i + bandsNumber);
      const _ = Math.max(2, Math.ceil((count - h) / 2));
      const from = new Float32Array((_ + 1) * 3);
      const fn2 = (y) => {
        graph.at(x, y, 0, yaw);
        return cutsOf(cuts, yaw.x, yaw.z) === cutsOf(cuts, yaw.x, yaw.z) ? yaw.y : fn(yaw.x, yaw.z);
      };
      const b = fn2(h);
      const x2 = fn2(count);
      for (let i = 0; i <= _; i++) {
        graph.at(x, h + ((count - h) * i) / _, 0, yaw);
        from.set([yaw.x, b + ((x2 - b) * i) / _ + 0.03, yaw.z], 3 * i);
      }
      const band = bandOf(from, m);
      bands.push({
        d: rows + x,
        band,
      });
      doSolids(list, s, rows + x + 1, band);
    }
  }
  return list.length
    ? {
        decks: makeDecks(Float32Array.from(list), Uint32Array.from(s)),
        bands,
      }
    : null;
}
