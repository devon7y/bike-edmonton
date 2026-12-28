// @ts-nocheck

import { campus, look } from './kit.ts';
import { site } from './kit.ts';
import { special } from './special.ts';
import { SITES, TANKS } from './survey.ts';

const white = look('steel.painted', [222, 222, 214], 0.3);
const lid = look('steel.painted', [196, 196, 188], 0.4);

function tanks(list, index) {
  const at = [list.reduce((t, q) => t + q[1], 0) / list.length, list.reduce((t, q) => t + q[2], 0) / list.length];
  const base = Math.min(...list.map((q) => q[4]));
  const circle = (r, x, z) =>
    Array.from({ length: 12 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 6), z - r * Math.sin((i * Math.PI) / 6)]);
  return campus({
    id: `north-tanks-${index}`,
    name: 'Tanks',
    at,
    base,
    radius: Math.max(...list.map((q) => Math.hypot(q[1] - at[0], q[2] - at[1]) + q[3])) + 4,
    height: Math.max(...list.map((q) => q[4] + q[5])) - base + 3,
    replaces: list.map((q) => q[0]),
    stop: list.map((q) => circle(q[3], q[1], q[2])),
    build(out, lod) {
      for (const [, x, z, r, g, h] of list) {
        const sides = lod === 2 ? 8 : lod === 1 ? 14 : r > 12 ? 32 : 20;
        out.use(white).lathe(
          x,
          g,
          z,
          [
            [r, -1],
            [r, h],
          ],
          sides,
        );
        out.use(lid).lathe(
          x,
          g + h,
          z,
          [
            [r, 0],
            [0, Math.min(1.6, r * 0.12)],
          ],
          sides,
        );
        if (lod === 0)
          out.use(lid).lathe(
            x,
            g + h - 0.5,
            z,
            [
              [r + 0.12, 0],
              [r + 0.12, 0.3],
            ],
            sides,
          );
      }
    },
  });
}

export const place = {
  id: 'city-north',
  name: 'North of the river',
  landmarks: [...Object.entries(SITES).map(([key, s]) => site(key, s, special[key])), ...TANKS.map(tanks)],
};
