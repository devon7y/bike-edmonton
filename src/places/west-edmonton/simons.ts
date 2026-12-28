// @ts-nocheck

import { run } from '../uofa/facade.ts';
import {
  beige,
  black,
  cast,
  column,
  cover,
  dim,
  front,
  look,
  mass,
  pale,
  piece,
  plant,
  rect,
  sidesOf,
  vault,
  words,
} from './kit.ts';

const bronze = look('panel.metal', [58, 44, 38], 0.15);
const sea = { tint: [128, 172, 160], mirror: 0.3, room: 'lobby' };
const thin = look('steel.brushed', [140, 146, 146]);
const DECK = 80.9;

const wave = (x, h) => 0.5 + 0.5 * Math.sin(x * 0.19 + Math.sin(x * 0.07) * 1.6 + h * 3.4 - 1);

function blades(wall, x0, x1, y0, y1) {
  wall.use(bronze).wall(x0, x1, y0, y1, []);
  if (wall.lod === 2) return;
  wall.use(bronze).box((x0 + x1) / 2, y1 - 0.35, 0.5, x1 - x0, 0.35, 1, ['back']);
  wall.use(bronze).box((x0 + x1) / 2, y0 - 0.1, 0.5, x1 - x0, 0.3, 1, ['back']);
  const step = wall.lod === 0 ? 0.72 : 2.4;
  const n = Math.round((x1 - x0) / step);
  const m = wall.lod === 0 ? 5 : 3;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    for (let k = 0; k < m; k++) {
      const [a, b] = [k / m, (k + 1) / m];
      const at = (h) => {
        const g = (1 - wave(x, h)) * 1.25;
        const w = wall.lod === 0 ? 0.33 : 1.15;
        return [Math.cos(g) * w, Math.sin(g) * (wall.lod === 0 ? 0.33 : 0.1), y0 + 0.2 + (y1 - y0 - 0.6) * h];
      };
      const [p, q] = [at(a), at(b)];
      const light = wave(x, (a + b) / 2);
      const tint = [72 + 150 * light ** 1.5, 66 + 146 * light ** 1.5, 66 + 144 * light ** 1.5];
      wall.use(look('panel.metal', tint, 0.1)).face([
        [x - p[0], p[2], 0.5 - p[1]],
        [x + p[0], p[2], 0.5 + p[1]],
        [x + q[0], q[2], 0.5 + q[1]],
        [x - q[0], q[2], 0.5 - q[1]],
      ]);
    }
  }
}

function shop(wall, x0, x1, head, open = 0) {
  if (x1 - x0 - open > 0.1) wall.use(dim).wall(x0 + open, x1, 74, DECK - 0.8, []);
  wall.use(cast).wall(x0, x1, DECK - 0.8, DECK + 0.25, []);
  wall.use(bronze).wall(x0, x1, DECK + 0.25, head, []);
  front(wall, x0 + 0.3, x1 - 0.3, DECK + 0.25, head - 0.2, { bay: 2.3, rows: 1, frame: thin, glass: sea });
  if (wall.lod < 2) wall.use(bronze).box((x0 + x1) / 2, head, 0.7, x1 - x0, 0.55, 1.4, ['back']);
}
const slot = (wall, x0, x1, y0, y1) =>
  front(wall, x0, x1, y0, y1, {
    bay: 1.4,
    rows: 4,
    z: 0.7,
    frame: thin,
    glass: { tint: [120, 160, 150], mirror: 0.35, room: 'office' },
  });

export const simons = piece({
  id: 'simons',
  name: 'Simons and Europa Boulevard',
  at: [-9056, 2378],
  radius: 82,
  height: 28,
  stops: [
    [69, 73],
    [
      [-9048, 2340.4],
      [-9047.6, 2337.4],
      [-9113.2, 2336.6],
    ],
    [76, 77],
  ],
  build(out, lod) {
    run(out, [-9112.7, 2323.9], [-9113.7, 2349.4], (wall, long) => {
      shop(wall, 0, long, 85.6, 12.6);
      wall.use(bronze).wall(0, 4.6, 86, 92.8, []);
      slot(wall, 0, 4.6, 86, 92.8);
      blades(wall, 4.6, long, 86.2, 92.8);
      words(wall, 11, 90.9, 1.1, 8.4, 1.5, 'simons', [196, 232, 214], 'grotesk');
    });
    run(out, [-9113.7, 2349.4], [-9118, 2404], (wall, long) => {
      shop(wall, 0, 14, 85.6);
      wall.use(dim).wall(14, long, 74, DECK, []);
      blades(wall, 0, 13.2, 86.2, 93.3);
      wall.use(bronze).wall(13.2, 20.6, DECK, 93.3, []);
      slot(wall, 13.2, 20.6, DECK + 0.3, 93.3);
      blades(wall, 20.6, long, DECK + 1, 93.3);
    });
    run(out, [-9118, 2404], [-9119.4, 2421.5], (wall, long) => {
      wall.use(dim).wall(0, long, 74, DECK, []);
      wall.use(black).wall(0, long, DECK, 87.6, []);
      if (lod === 2) return;
      const pine = look('steel.painted', [44, 66, 62]);
      for (let k = 0; k < 16; k++) wall.use(pine).box(3 + k * 0.62, DECK + k * 0.4, 2.2, 0.66, 0.2, 3);
      wall.use(pine).box(14.6, 87.1, 2.2, 3.4, 0.2, 3);
      if (lod === 0)
        for (const z of [0.8, 3.7])
          wall.use(pine).tube(
            [
              [2.6, DECK + 1, z],
              [12.8, 88.2, z],
              [16.3, 88.2, z],
            ],
            0.05,
            5,
          );
    });
    run(out, [-9047.2, 2328.5], [-9112.7, 2323.9], (wall, long) => {
      shop(wall, 0, long, 85.6, long);
      blades(wall, 0, long - 4.6, 86.2, 92.8);
      wall.use(bronze).wall(long - 4.6, long, 86, 92.8, []);
      slot(wall, long - 4.6, long, 86, 92.8);
      words(wall, long - 12, 90.9, 1.1, 8.4, 1.5, 'simons', [196, 232, 214], 'grotesk');
    });
    out.use(cast).face([
      [-9112.7, DECK - 0.8, 2323.9],
      [-9047.2, DECK - 0.8, 2328.5],
      [-9048, DECK - 0.8, 2340],
      [-9113.4, DECK - 0.8, 2336.6],
    ]);
    run(out, [-9047.8, 2337.4], [-9113.2, 2336.6], (wall, long) => {
      wall.use(dim).wall(0, long, 74, DECK - 0.8, []);
      if (lod === 2) return;
      for (let x = 8; x < long; x += 14)
        wall.use(look('steel.painted', [150, 144, 130])).box(x, 75, 0.05, 3.6, 3.6, 0.1, ['back', 'bottom']);
    });
    for (let x = -9110; x < -9048; x += 10) column(out, x, 2325 + (x + 9112) * 0.07, 74, DECK - 0.8);
    run(out, [-9048.2, 2340.5], [-9047.2, 2328.5], (wall, long) => {
      wall.use(bronze).wall(0, long, DECK, 92.8, []);
    });
    cover(out, rect(-9114, -9047, 2321, 2347), 92.3);
    cover(
      out,
      [
        [-9122, 2347],
        [-9122, 2404],
        [-9085, 2402],
        [-9085, 2347],
      ],
      92.9,
    );
    cover(
      out,
      [
        [-9125, 2404],
        [-9125, 2422],
        [-9046, 2426],
        [-9046, 2345],
        [-9085, 2345],
        [-9085, 2404],
      ],
      87.1,
    );
    run(out, [-9084.8, 2347], [-9084.8, 2402], (wall, long) =>
      wall.at(long, 0, 0, Math.PI).use(beige).wall(0, long, 87, 92.9, []),
    );
    plant(
      out,
      [
        [-9073, 2336, 9, 3, 2.4],
        [-9092, 2337, 5, 3],
        [-9091, 2341, 3, 3],
        [-9102, 2371, 3, 9],
        [-9096, 2387, 9, 3],
        [-9062, 2352, 7, 3],
      ],
      92.4,
    );
    plant(
      out,
      [
        [-9064, 2381, 8, 3],
        [-9076, 2407, 7, 3],
        [-9076, 2413, 7, 3],
        [-9110, 2408, 4, 2],
      ],
      87.1,
    );

    sidesOf(out, 69, 73, (wall, long) => {
      wall.use(dim).wall(0, long, 74, DECK, []);
      wall.use(beige).wall(0, long, DECK, 91.6, []);
      if (lod < 2 && long > 20) {
        front(wall, 5, 19, DECK, DECK + 4.6, { bay: 1.75, rows: 2 });
        wall.use(black).box(12, DECK + 4.6, 1, 15, 0.7, 2, ['back']);
      }
    });
    mass(
      out,
      [
        [-9047.5, 2341],
        [-9046, 2430.5],
        [-9038, 2432],
        [-9037, 2384],
        [-9020, 2384],
        [-9020, 2345],
        [-9000, 2345],
        [-9000, 2388],
        [-8985.8, 2388],
        [-8984.5, 2343.5],
      ],
      74.5,
      91.5,
      beige,
    );
    mass(
      out,
      [
        [-9037.5, 2383.5],
        [-9040, 2429.5],
        [-8987, 2433.5],
        [-8986, 2388],
        [-8999.5, 2388],
        [-9000, 2416],
        [-9021, 2414.5],
        [-9020.5, 2383.5],
      ],
      86.8,
      96.7,
      beige,
    );
    mass(
      out,
      [
        [-9020, 2350],
        [-9021.5, 2416],
        [-9001, 2417],
        [-9000, 2351],
      ],
      86.8,
      92,
      pale,
    );
    vault(out, [-9010, 2359.4], [-9011.5, 2407.6], 8.6, 91.7, 101.4, { rings: 5, bay: 8, bars: 5, base: 0.6 });
    plant(
      out,
      [
        [-9031, 2417, 9, 3],
        [-8994, 2420, 9, 3],
      ],
      96.4,
    );
  },
});
