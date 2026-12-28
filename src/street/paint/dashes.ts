// @ts-nocheck

import { makeWear, rgb } from './wear.ts';
import { pointAlong } from './lines.ts';
import { Line } from '../../world/schema.ts';

const dashesList = [[40, 165]];
const dashesNumber = 20;
const dashesNumber2 = 0.7;
export function doDashes(yaw, awning) {
  const { x0, z0, size } = yaw.tile;
  for (const [a, o] of dashesList) {
    if (a < x0 || a >= x0 + size || o < z0 || o >= z0 + size) {
      continue;
    }
    const list = yaw
      .of(Line.Crossing)
      .flatMap((line) => {
        const t = pointAlong(line, line.length / 2);
        const n = (t.x - a) * t.rx + (t.z - o) * t.rz < 0 ? -1 : 1;
        if (Math.hypot(t.x - a, t.z - o) > dashesNumber) {
          return [];
        }
        const nx = t.rx * n;
        const nz = t.rz * n;
        return [
          {
            nx,
            nz,
            c: nx * t.x + nz * t.z - line.width / 2 - dashesNumber2,
            round: Math.atan2(nz, nx),
          },
        ];
      })
      .sort((a, b) => a.round - b.round);
    if (list.length !== 4) {
      continue;
    }
    const list2 = list.map((side, index) => {
      const side2 = list[(index + 1) % 4];
      const r = side.nx * side2.nz - side.nz * side2.nx;
      return [(side.c * side2.nz - side2.c * side.nz) / r, (side.nx * side2.c - side2.nx * side.c) / r];
    });
    const l = makeWear(rgb, {
      more: 0.08,
    });
    const fn = (e, n) => awning.bar(...list2[e % 4], ...list2[n % 4], 0.16, l);
    for (let i = 0; i < 4; i++) {
      fn(i, i + 1);
    }
    fn(0, 2);
    fn(1, 3);
  }
}
