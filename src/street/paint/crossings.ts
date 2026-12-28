// @ts-nocheck

import { clamp, noiseOf2 } from './noise.ts';
import { makeWear, rgb } from './wear.ts';
import { makeArrows } from './arrows.ts';
import { markOf } from '../marks.ts';
import { linesOf2, makeLine, pointAlong } from './lines.ts';
import { CrossingKind, Line } from '../../world/schema.ts';

const crossingsNumber = 1.22;
const crossingsNumber2 = 0.5;
export function doCrossings(yaw, awning) {
  const list = yaw
    .of(Line.Crossing)
    .filter((points) => points.sub !== CrossingKind.Unmarked && points.sub !== CrossingKind.TwoLines)
    .map((l) => ({
      l,
      o: pointAlong(l, 0),
      half: l.width / 2,
    }));
  for (const line of yaw.of(Line.Crossing)) {
    if (line.sub === CrossingKind.Unmarked) {
      continue;
    }
    const width = line.width / 2;
    const fn = makeArrows(yaw, line);
    const o = pointAlong(line, 0);
    const fn2 = (e, t) => clamp((e - o.x) * o.ux + (t - o.z) * o.uz, 0, line.length);
    const c = makeWear(rgb, {
      tread: (e, t) => fn(fn2(e, t)),
    });
    if (awning.near) {
      for (const n of [0, 1]) {
        const i = pointAlong(line, n ? line.length - 0.62 : 0.62);
        const a = n ? -1 : 1;
        if (!(
          noiseOf2(i.x, i.z, 33, 3) > 0.14 ||
          line.length < 8 ||
          (n ? line.cutAtEnd : line.cutAtStart) ||
          !yaw.road(i.x - i.ux * a * 0.3, i.z - i.uz * a * 0.3)
        )) {
          awning.picture(i.x, i.z, i.ux * a, i.uz * a, 1.5, 0.56, {
            ...makeWear(rgb),
            mark: markOf('wordLook'),
          });
        }
      }
    }
    if (line.sub === CrossingKind.TwoLines) {
      for (const n of [-width, width]) {
        for (const [i, a] of yaw.stretches(line, 0, line.length, n - 0.15, n + 0.15)) {
          awning.stripe(line, i, a, n - 0.15, n + 0.15, c, 0.5);
        }
      }
      continue;
    }
    const l = noiseOf2(line.a, line.sub, 34) < 0.3 ? 0.16 + noiseOf2(line.a, 1, 35) * 0.2 : 0;
    const u = makeWear(rgb, {
      more: 0.42,
      strength: 0.7,
    });
    const list2 = list.filter(
      (block) =>
        block.l !== line &&
        (block.l.a < line.a || (block.l.a === line.a && (block.o.x < o.x || (block.o.x === o.x && block.o.z < o.z)))),
    );
    const fn3 = (e, t) =>
      list2.some((block) => {
        const r = e - block.o.x;
        const i = t - block.o.z;
        const a = r * block.o.ux + i * block.o.uz;
        return a > 0 && a < block.l.length && Math.abs(r * block.o.rx + i * block.o.rz) < block.half;
      });
    for (const count of linesOf2(line, crossingsNumber, 0.5)) {
      const a = pointAlong(line, count);
      const x = a.x;
      const z = a.z;
      if ([-0.6, 0, 0.6].some((e) => fn3(x + a.rx * width * e, z + a.rz * width * e))) {
        continue;
      }
      const width2 = width + (noiseOf2(x, z, 31, 0.1) - 0.5) * 0.1;
      const p = (noiseOf2(x, z, 32, 0.1) - 0.5) * 0.05;
      const list = makeLine(
        x - a.rx * width2 - a.ux * p,
        z - a.rz * width2 - a.uz * p,
        x + a.rx * width2 + a.ux * p,
        z + a.rz * width2 + a.uz * p,
      );
      if (l && yaw.on(line, count + l)) {
        awning.bar(
          x + a.ux * l - a.rx * width * 0.93,
          z + a.uz * l - a.rz * width * 0.93,
          x + a.ux * l + a.rx * width * 1.06,
          z + a.uz * l + a.rz * width * 1.06,
          crossingsNumber2 * 0.9,
          u,
        );
      }
      for (const [n, r] of yaw.stretches(list, 0, list.length, -0.5 / 2, crossingsNumber2 / 2)) {
        if (r - n > 0.6) {
          awning.stripe(list, n, r, -0.5 / 2, crossingsNumber2 / 2, c);
        }
      }
    }
  }
}
