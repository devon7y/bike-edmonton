// @ts-nocheck
import { letGo } from './let-go.ts';
import { runToEnd } from './work.ts';

export const gridOf = (from, cell, n) => runToEnd(gridOf2(from, cell, n));
function startOf(mean) {
  for (let i = 0; i < mean.length; i++) {
    if (mean[i] > 65535) {
      return mean instanceof Uint32Array ? mean : Uint32Array.from(mean);
    }
  }
  return Uint16Array.from(mean);
}
export function* gridOf2(from, cell, fn) {
  const count = from.length / 4;
  let x0 = Infinity;
  let z0 = Infinity;
  let from2 = -1 / 0;
  let from3 = -1 / 0;
  for (let i = 0; i < from.length; i += 4) {
    if (from[i] < x0) {
      x0 = from[i];
    }
    if (from[i + 1] < z0) {
      z0 = from[i + 1];
    }
    if (from[i + 2] > from2) {
      from2 = from[i + 2];
    }
    if (from[i + 3] > from3) {
      from3 = from[i + 3];
    }
  }
  if (!count) {
    x0 = z0 = 0;
    from2 = from3 = 0;
  }
  x0 = Math.floor(x0 / cell) * cell;
  z0 = Math.floor(z0 / cell) * cell;
  const cols = Math.floor((from2 - x0) / cell) + 1;
  const rows = Math.floor((from3 - z0) / cell) + 1;
  const mean = new Uint32Array(cols * rows + 1);
  let mean2 = new Uint32Array();
  for (let i = 0; i < 2; i++) {
    for (let i2 = 0; i2 < count; i2++) {
      if ((i2 & 1023) == 1023) {
        yield;
      }
      const r = Math.floor((from[4 * i2] - x0) / cell);
      const l = Math.floor((from[4 * i2 + 2] - x0) / cell);
      const f = Math.floor((from[4 * i2 + 1] - z0) / cell);
      const p = Math.floor((from[4 * i2 + 3] - z0) / cell);
      for (let e = f; e <= p; e++) {
        for (let f = r; f <= l; f++) {
          if (!fn || fn(i2, x0 + f * cell, z0 + e * cell, cell)) {
            if (i) {
              mean2[mean[e * cols + f]++] = i2;
            } else {
              mean[e * cols + f]++;
            }
          }
        }
      }
    }
    if (i) {
      mean.copyWithin(1, 0);
      mean[0] = 0;
      break;
    }
    let s = 0;
    for (let i = 0; i <= cols * rows; i++) {
      const mean2 = mean[i];
      mean[i] = s;
      s += mean2;
    }
    mean2 = new Uint32Array(s);
  }
  const grid = {
    x0,
    z0,
    cell,
    cols,
    rows,
    start: startOf(mean),
    items: startOf(mean2),
  };
  if (grid.start !== mean) {
    letGo(mean);
  }
  if (grid.items !== mean2) {
    letGo(mean2);
  }
  return grid;
}
export function isGrid(point, point2, point3, point4, wall, a, o, s) {
  const point5 = point3 - point;
  const point6 = point4 - point2;
  const u = s / 2;
  return (
    Math.abs(point5 * (o + u - point2) - point6 * (a + u - point)) <=
    u * (Math.abs(point5) + Math.abs(point6)) + wall * Math.hypot(point5, point6) + 0.000001
  );
}
