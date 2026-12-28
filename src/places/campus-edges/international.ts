// @ts-nocheck
import { band, house } from '../uofa/kit.ts';
import { bays, box, even, flat, lights, look, mass, site } from './kit.ts';

const brick = look('brick.face', [146, 72, 50], 0.3);
const block = look('stone.ashlar', [218, 200, 156], 0.2);
const stucco = look('paint.matt', [206, 188, 156], 0.25);
const white = look('paint.gloss', [240, 240, 236], 0.05);
const cap = look('steel.painted', [214, 204, 180], 0.1);
const room = { tint: [132, 150, 160], mirror: 0.3, room: 'home' };

export const internationalHouse = site(227323, 'international-house', 'International House', 95, (out, lod) => {
  const rows = [78.2, 81, 83.7, 86.4, 89.1].map((y) => [y, y + 1.35]);
  const ring = [
    [-1741.3, 2239.7],
    [-1754, 2239.9],
    [-1755.7, 2247.3],
    [-1755.4, 2280],
    [-1751, 2287.9],
    [-1706.4, 2287.2],
    [-1706.6, 2277.9],
    [-1709.3, 2277.9],
    [-1709.4, 2271.8],
    [-1739.6, 2272.3],
    [-1739.9, 2249.7],
  ];
  mass(
    out,
    ring,
    72.8,
    91.6,
    brick,
    (w, long, i, a, b) => {
      if (long > 8) {
        const end = long > 25 ? 6.4 : 2.6;
        flat(w, stucco, end, long - end, 80.4, 91.9, 0.04);
        const xs = bays(end, long - end, 3.3);
        lights(w, xs, 1.35, rows, { frame: white, glass: room, trim: white, edge: 0.07 });
        lights(w, [end - 1.6, long - end + 1.6], 1.35, rows, { frame: white, glass: room, trim: white, edge: 0.07 });
        lights(w, bays(1.5, long - 1.5, 3.3), 1.25, [[74, 76.3]], {
          frame: white,
          glass: room,
          m: 2,
          trim: white,
          edge: 0.07,
        });
        flat(w, block, end, long - end, 79.9, 80.6, 0.08);
      } else if (long > 5) lights(w, [long / 2], 1.35, [...rows, [74, 76.3]], { frame: white, glass: room });
      for (const y of [76.8, 79.5]) flat(w, block, 0, long, y, y + 0.5, 0.07);
      if (lod < 2) for (const y of [77.05, 79.75]) if (lod === 0) flat(w, brick, 0, long, y, y + 0.03, 0.08);
      band(w, 0, long, 91.9, 92.3, 0.2);
    },
    { parapet: 0.7, coping: cap },
  );
  house(out, box(-1750, -1741.5, 2262, 2271), 91.6, 94.9, brick);
  const door = box(-1759.4, -1747, 2281.5, 2291.4);
  mass(
    out,
    door,
    72.8,
    78,
    block,
    (w, long) => {
      flat(w, brick, long * 0.12, long * 0.32, 75.6, 77, 0.05);
      lights(w, even(long * 0.36, long * 0.94, 3), 1.7, [[73.6, 76.6]], {
        frame: white,
        glass: { tint: [170, 184, 180], mirror: 0.2, room: 'lobby' },
        n: 2,
        m: 3,
        trim: white,
        edge: 0.05,
      });
      if (lod < 2) {
        w.use(cap).box(long * 0.62, 76.75, 0.9, long * 0.72, 0.16, 1.8, ['back']);
        for (const x of [0.3, 0.94])
          w.use(white).tube(
            [
              [long * x, 73, 1.6],
              [long * x, 76.75, 1.6],
            ],
            0.07,
            6,
          );
      }
    },
    { parapet: 0.6, coping: cap },
  );
});
