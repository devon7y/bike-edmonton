// @ts-nocheck
import { Thing } from '../../world/schema.ts';
import { groundSurfacesOf } from '../ground-surfaces.ts';
import { doKerbs } from './kerbs.ts';
import { Footing } from './footing.ts';

function guttersOf(line, t, n) {
  const point = [0, 0, 0, 0];
  const list = [];
  doKerbs(line, t, point);
  list.push(point[0], point[1]);
  for (let i = 0; i < line.at.length; i++) {
    if (line.at[i] > t + 0.15 && line.at[i] < n - 0.15) {
      list.push(line.xz[2 * i], line.xz[2 * i + 1]);
    }
  }
  doKerbs(line, n, point);
  list.push(point[0], point[1]);
  return list;
}
export function doGutters(bus) {
  const { points } = bus.tile.data.t;
  const list = [];
  for (let i = 0; i < points.rows; i++) {
    if (points.kind[i] === Thing.Tree) {
      list.push(points.xz[2 * i] / 100, points.xz[2 * i + 1] / 100);
    }
  }
  const fn = (e, t) => {
    let r = 0;
    for (let i = 0; i < list.length; i += 2) {
      const a = Math.abs(list[i] - e) + Math.abs(list[i + 1] - t);
      if (a < 14) {
        r += 1 - a / 14;
      }
    }
    return r;
  };
  const i = [0, 0, 0, 0];
  for (const line of bus.kerbs.lines) {
    const n = line.at[line.at.length - 1];
    const random = bus.tile.random(Math.round(line.xz[0] * 100) * 7919 + Math.round(line.xz[1] * 100));
    if (n < 0.6) {
      continue;
    }
    doKerbs(line, Math.min(n / 2, 1), i);
    const o = bus.on(i[0] + i[3] * 0.3, i[1] - i[2] * 0.3);
    if (o === Footing.Road || o === Footing.Stone) {
      for (let i2 = 0; i2 < n; i2 += 14) {
        const a = Math.min(n, i2 + 14);
        if (a - i2 > 0.3) {
          bus.strip(
            'grime',
            guttersOf(line, i2, a),
            0.004,
            0.45 + 0.45 * groundSurfacesOf(i[0] + i2, i[1], 9, 61),
            2.4,
            o,
            {
              phase: (i2 % 2.4) / 2.4,
              strength: 1,
            },
          );
        }
      }
      if (!bus.lod) {
        for (let s = random.between(0, 2); s < n - 0.5;) {
          doKerbs(line, s, i);
          const c = fn(i[0], i[1]);
          const l = Math.min(n - s, random.between(1, 3 + 5 * Math.min(1, c)));
          const u = random() < 0.1 + 0.75 * Math.min(1, c);
          const d = random.between(0.5, 1);
          const chance = random.chance(0.5);
          const p = guttersOf(line, s, s + l);
          if (u || random() < 0.45 + 0.5 * bus.rough(i[0], i[1])) {
            bus.strip(u ? 'driftLeaves' : 'driftLitter', p, 0.006, u ? d : d * 0.8, chance ? -1.8 : 1.8, o, {
              phase: random(),
              fade: 0.5,
              strength: u ? 1 : random.between(0.7, 1),
              lift: 0.002,
            });
          }
          s += l + random.between(0.2, 9 - 7 * Math.min(1, c));
        }
        for (let r = random.between(4, 24); r < n - 2; r += random.between(14, 46)) {
          doKerbs(line, r, i);
          const [x, z, c, l] = i;
          const u = random.between(1, 3.6);
          const d = u * random.between(0.24, 0.42);
          if (
            groundSurfacesOf(x, z, 17, 67) > 0.42 &&
            bus.fits(x + l * (d / 2 + 0.03), z - c * (d / 2 + 0.03), l, -c, u, d, o)
          ) {
            bus.mark('puddle', x + l * d * 0.42, z - c * d * 0.42, l, -c, u, d, o, {
              strength: random.between(0.85, 1),
              lift: 0.003,
            });
          }
        }
      }
    }
  }
}
