// @ts-nocheck

import { run } from '../uofa/facade.ts';
import {
  beige,
  black,
  cast,
  char,
  cone,
  dim,
  entrance,
  flat,
  front,
  look,
  mark,
  mass,
  part,
  piece,
  plant,
  raised,
  rect,
  sidesOf,
  silver,
  vault,
  words,
} from './kit.ts';

const chalk = look('brick.painted', [206, 204, 196], 0.3);
const grey = look('brick.painted', [98, 92, 86], 0.35);
const steelblue = look('panel.metal', [52, 58, 66], 0.12);
const redline = look('paint.gloss', [196, 40, 48], 0.15);
const mixed = look('brick.painted', [116, 78, 70], 0.4);
const cocoa = look('panel.metal', [92, 74, 62], 0.2);

export const north = piece({
  id: 'north',
  name: 'West Edmonton Mall, north side (T&T, London Drugs)',
  at: [-8880, 2392],
  radius: 118,
  height: 24,
  stops: [
    [47, 51],
    [
      [-8911.4, 2350.5],
      [-8938.3, 2348.4],
      [-8973.6, 2346.2],
      [-8985.3, 2345.3],
    ],
    [67, 70],
  ],
  build(out, lod) {
    mass(out, part(rect(-8985.2, -8929, 2349.5, 2433)), 74.5, 87.3, beige);
    mass(
      out,
      part([
        [-8929, 2349],
        [-8929, 2437],
        [-8848, 2441],
        [-8848, 2345],
      ]),
      74.5,
      91.9,
      beige,
    );
    mass(
      out,
      part([
        [-8848, 2340],
        [-8848, 2374],
        [-8776, 2369],
        [-8776, 2340],
      ]),
      74.5,
      92.3,
      chalk,
    );
    mass(
      out,
      part([
        [-8848, 2373.8],
        [-8848, 2441],
        [-8778, 2437],
        [-8778, 2369],
      ]),
      74.5,
      88,
      beige,
    );
    raised(
      out,
      [
        [-8973.4, 2346.2],
        [-8959, 2347.2],
        [-8958.8, 2334.6],
        [-8972.8, 2333.7],
      ],
      79.9,
      86,
      chalk,
      [
        [-8972, 2334.4],
        [-8960, 2335.2],
      ],
    );
    raised(
      out,
      [
        [-8959, 2347.2],
        [-8938.3, 2348.4],
        [-8937.4, 2336.2],
        [-8940.7, 2333.6],
        [-8958.8, 2332.3],
      ],
      79.9,
      82.7,
      cast,
      [
        [-8958, 2333.2],
        [-8948, 2334],
        [-8938.6, 2336.8],
      ],
      { cover: look('stucco', [176, 172, 160]) },
    );
    raised(
      out,
      [
        [-8928.4, 2349.2],
        [-8920.4, 2349.9],
        [-8919.7, 2336.8],
        [-8928, 2342],
      ],
      79.9,
      82.7,
      cast,
    );
    raised(
      out,
      [
        [-8920.4, 2349.9],
        [-8911.4, 2350.5],
        [-8910.3, 2337.4],
        [-8919.7, 2336.8],
      ],
      79.9,
      92.2,
      steelblue,
      [
        [-8911, 2338],
        [-8919, 2337.5],
      ],
    );
    run(out, [-8911.4, 2350.5], [-8910.3, 2337.4], (wall, long) => {
      wall.use(look('panel.stone', [142, 132, 122], 0.35)).box(long * 0.72, 80.6, 0.1, long * 0.5, 9.4, 0.2, ['back']);
      wall.use(redline).box(long / 2, 90.2, 0.3, long, 0.45, 0.6, ['back']);
      wall.use(cast).box(long / 2, 79.9, 0.9, long, 0.7, 1.8, ['back']);
      if (lod === 0) {
        wall.use(black).railing(
          [
            [0, 80.6, 1.7],
            [long, 80.6, 1.7],
          ],
          1.1,
          'picket',
        );
        for (let y = 82; y < 90; y += 1.6) flat(wall, black, 0, long * 0.47, y, y + 0.05, 0.02);
        for (const x of [1.6, 3.3, 5]) flat(wall, black, x, x + 0.05, 80.6, 90, 0.02);
      }
    });

    run(out, [-8778.2, 2359.4], [-8911.4, 2350.5], (wall, long) => {
      if (lod === 2) return;
      front(wall, 4, 9, 75.2, 81, { bay: 1.25, rows: 3 });
      wall.use(char).box(6.5, 81, 1, 6.4, 1.3, 2, ['back']);
      words(wall, 6.5, 81.65, 2.03, 4.6, 0.7, 'BRBN ST.', [250, 196, 84]);
      const [a, b] = [9.8, 24.4];
      flat(wall, mixed, a, b, 75, 78.2, 0.1);
      wall.use(black).box((a + b) / 2, 78.2, 0.35, b - a + 0.6, 1.9, 0.7, ['back']);
      wall.use(look('paint.gloss', [28, 28, 30])).box((a + b) / 2, 80.1, 0.5, b - a + 1, 0.25, 1, ['back']);
      words(wall, (a + b) / 2, 79.15, 0.72, b - a - 2.6, 0.85, 'HUDSONS CANADIAN TAP HOUSE', [226, 44, 44], 'serif');
      for (const x of [a + 0.6, a + 5.3, a + 10, b - 0.6])
        wall.use(black).box(x, 75, 0.22, 1.1, 3.2, 0.44, ['back', 'bottom']);
      for (const x of [a + 3, a + 12.2])
        flat(wall, look('paint.gloss', [24, 24, 26]), x - 0.6, x + 0.6, 75.2, 77.5, 0.13);
      if (lod === 0)
        for (let k = 0; k < 90; k++) {
          const [x, y] = [a + 1.2 + ((k * 37) % 100) * 0.123, 75.2 + ((k * 53) % 38) * 0.078];
          flat(wall, look('brick.painted', k % 3 ? [196, 190, 184] : [70, 74, 84]), x, x + 0.28, y, y + 0.08, 0.115);
        }
      wall.use(char).box(18.5, 82.3, 0.1, 9.6, 5, 0.2, ['back']);
      if (lod === 0) for (const x of [16.9, 20.1]) flat(wall, silver, x - 0.05, x + 0.05, 82.3, 87.3, 0.22);
      flat(wall, look('brick.painted', [150, 148, 140]), 25, 74, 75, 77.2, 0.04);
      for (const y of [81.2, 81.7]) wall.use(chalk).box(50, y, 0.08, 48, 0.18, 0.16, ['back']);
      wall.use(cocoa).box(52, 82.4, 0.2, 21, 5.6, 0.4, ['back']);
      wall.use(look('panel.metal', [52, 132, 74])).box(52, 88, 0.35, 21.6, 0.9, 0.7, ['back']);
      words(wall, 45.8, 85.2, 0.43, 5.6, 2.6, 'T&T', [226, 40, 44], 'grotesk.heavy');
      words(wall, 55.4, 85.3, 0.43, 11.2, 1.4, 'SUPERMARKET', [248, 248, 244]);
      entrance(wall, 52, 9, 75.3, '', { high: 3.6 });
      const [s0, s1] = [76, long - 0.2];
      flat(wall, grey, s0, s1, 74.6, 80.4, 0.06);
      flat(wall, steelblue, s0, s1, 80.4, 91.5, 0.06);
      for (const y of [81.4, 82.9, 84.4, 85.9, 87.4, 88.9])
        flat(wall, look('panel.metal', [196, 200, 200]), s0, s1, y, y + 0.45, 0.09);
      for (const [x0, x1, y0, y1] of [
        [96, 97, 84.4, 91.8],
        [116, 117, 84.4, 91.8],
        [96, 117, 83.4, 84.4],
      ])
        wall.use(redline).box((x0 + x1) / 2, y0, 0.3, x1 - x0, y1 - y0, 0.6, ['back']);
      flat(wall, black, 97, 116, 84.4, 91.4, 0.12);
      for (const x of [84, 90, 122]) flat(wall, look('steel.painted', [176, 164, 142]), x, x + 2.9, 75, 78.3, 0.08);
    });
    run(out, [-8958.8, 2334.6], [-8972.8, 2333.7], (wall, long) => {
      front(wall, 1.5, long - 1.5, 81, 84, { bay: 1.8, rows: 1 });
      wall.use(look('panel.metal', [28, 58, 140])).box(long / 2, 84, 0.3, long - 1, 1.5, 0.6, ['back']);
      words(wall, long / 2, 84.75, 0.62, long - 3, 0.9, 'LONDON DRUGS');
    });
    sidesOf(out, 67, 69, (wall, long) => lod < 2 && flat(wall, dim, 0, long, 74, 80, 0.05));

    mass(
      out,
      [
        [-8844, 2433],
        [-8844, 2440],
        [-8800, 2441],
        [-8800, 2434],
      ],
      87.6,
      88.6,
      silver,
    );
    if (lod < 2)
      for (let i = 0; i < 6; i++) {
        out.use(silver).box(-8832 + i * 6.2, 88.4, 2436.6 + i * 0.3, 5.2, 5.6, 5.4, ['bottom']);
        out.use(char).lathe(
          -8832 + i * 6.2,
          94,
          2436.6 + i * 0.3,
          [
            [2, 0],
            [2, 0.6],
            [1.8, 0.6],
          ],
          14,
        );
      }
    cone(out, -8875, 2387, 3.6, 91.4, 93.4);
    cone(out, -8924, 2424, 5, 87, 89.6);
    mass(out, rect(-8980, -8955.5, 2413.5, 2427.5, 0.02), 86.8, 87.8, char, { cover: char, lip: 0.1 });
    if (lod === 0)
      for (let i = 0; i < 9; i++)
        for (let k = 0; k < 5; k++)
          out
            .use(look('glass.dark', [104, 100, 92]))
            .dome(-8978.6 + i * 2.7, 87.7, 2415 + k * 2.75, 1.25, 0.6, { sides: 6 });
    plant(
      out,
      [
        [-8963, 2362, 3, 3],
        [-8942, 2361, 3, 3],
        [-8966, 2388, 3, 3],
        [-8942, 2389, 2, 3],
        [-8952, 2399, 3, 3],
        [-8945, 2396, 6, 2],
      ],
      87,
    );
    plant(
      out,
      [
        [-8903, 2357, 3, 8],
        [-8881, 2363, 9, 3],
        [-8862, 2358, 3, 8],
        [-8900, 2391, 6, 4],
        [-8888, 2415, 9, 3],
        [-8866, 2394, 4, 3],
        [-8866, 2419, 6, 3],
        [-8857, 2437, 3, 9],
        [-8884, 2437, 5, 3],
      ],
      91.6,
    );
    plant(
      out,
      [
        [-8815, 2375, 3, 3],
        [-8797, 2376, 3, 3],
        [-8816, 2387, 3, 3],
        [-8816, 2395, 4, 3],
        [-8792, 2404, 6, 4],
        [-8816, 2412, 3, 4],
        [-8784, 2375, 5, 3],
        [-8780, 2415, 7, 3],
      ],
      87.7,
    );
  },
});

export const phase3 = piece({
  id: 'phase3',
  name: 'West Edmonton Mall, western roofs',
  at: [-8905, 2478],
  radius: 146,
  height: 26,
  replaces: [53393],
  stops: [[117, 121]],
  build(out, lod) {
    for (const shape of [
      [
        [-9060, 2430],
        [-9060, 2502],
        [-8999, 2507],
        [-8999, 2431],
      ],
      [
        [-8999.2, 2431],
        [-8999.2, 2519],
        [-8848, 2521],
        [-8848, 2440],
      ],
      [
        [-8848.2, 2440],
        [-8848.2, 2524],
        [-8757, 2530],
        [-8757, 2434],
      ],
    ])
      mass(out, part(shape), 74.5, 87.1, look('stucco', [204, 196, 180], 0.25));
    run(out, [-8832.6, 2522.1], [-8758.1, 2527.3], (w, long) => {
      if (lod === 2) return;
      flat(w, look('stucco', [150, 142, 126]), 0, long, 74.5, 76.6, 0.05);
      w.use(look('panel.metal', [160, 154, 142])).box(long / 2, 86.4, 0.1, long, 0.3, 0.2, ['back']);
      if (lod === 0)
        for (let x = 3; x < long; x += 3.05) flat(w, look('stucco', [176, 168, 152]), x, x + 0.05, 76.6, 86.4, 0.02);
      entrance(w, 31.5, 13, 75.7, 50, { high: 3.6, deep: 3 });
      w.use(look('plastic', [64, 164, 214])).box(31.5, 81.6, 0.2, 13.6, 5.4, 0.4, ['back']);
      w.use(look('plastic', [240, 244, 246])).box(26.9, 81.9, 0.42, 3, 4.8, 0.1, ['back']);
      mark(w, 26.9, 84.7, 0.49, 1.1, black);
      words(w, 26.9, 83.6, 0.48, 2, 0.32, 'MYWEM', [40, 40, 44]);
      words(w, 33.2, 85.7, 0.42, 7.8, 0.75, 'Download MyWEM');
      words(w, 32.6, 84.7, 0.42, 6.6, 0.75, 'Rewards today!');
      words(w, 32.6, 83.6, 0.42, 6.4, 0.42, 'Your loyalty, rewarded.');
      for (const x of [8, 56, 68])
        w.use(look('steel.painted', [170, 164, 150])).box(x, 75.6, 0.05, 2, 2.4, 0.1, ['back', 'bottom']);
    });
    run(out, [-8837.2, 2524.6], [-8832.7, 2524.6], (w) =>
      w.use(look('stucco', [186, 176, 156])).box(3, 80, 0.4, 5.6, 5, 2.2),
    );
    mass(
      out,
      [
        [-8873, 2496.5],
        [-8874, 2520],
        [-8838.5, 2521.4],
        [-8837.5, 2498.8],
      ],
      86.8,
      92,
      look('stucco', [206, 184, 150], 0.25),
    );
    mass(
      out,
      [
        [-8838, 2499],
        [-8838.8, 2518.4],
        [-8800.5, 2520],
        [-8800, 2501.4],
      ],
      86.8,
      91.8,
      look('stucco', [206, 184, 150], 0.25),
    );
    mass(
      out,
      [
        [-9008, 2492],
        [-9009, 2515],
        [-8955.5, 2516.5],
        [-8954.5, 2495.5],
      ],
      86.8,
      92.5,
      beige,
    );
    mass(
      out,
      [
        [-8980.5, 2433.5],
        [-8981, 2445],
        [-8943, 2446.5],
        [-8942.5, 2436],
      ],
      86.8,
      92.6,
      beige,
    );
    mass(
      out,
      [
        [-8889, 2440],
        [-8889.5, 2466],
        [-8850.5, 2468.5],
        [-8850, 2442.5],
      ],
      86.8,
      91.7,
      beige,
    );
    mass(
      out,
      [
        [-9058, 2470.5],
        [-9059, 2500],
        [-9039, 2501],
        [-9038, 2471],
      ],
      86.8,
      92.3,
      beige,
    );
    const duct = look('panel.metal', [222, 206, 176], 0.25);
    for (const [a, b, y] of [
      [[-9026, 2430], [-9034, 2467], 90],
      [[-9036, 2467], [-9038, 2500], 90],
      [[-8918, 2487], [-8920, 2516], 96],
    ])
      run(out, a, b, (w, long) => w.use(duct).box(long / 2, 87, 0, long, y - 87, 5, ['bottom']));
    vault(out, [-9006.3, 2467.2], [-8946.8, 2471.4], 15.4, 86.8, 95.1, { rings: 5, bay: 7.5, bars: 6, base: 0.8 });
    vault(out, [-8906.5, 2477.2], [-8773.5, 2486.8], 2.3, 86.8, 89.8, { rings: 3, bay: 9, bars: 6 });
    vault(out, [-8925, 2443.4], [-8926, 2454], 2.7, 86.8, 90.3, { rings: 3 });
    vault(out, [-8814, 2456.6], [-8815, 2470], 2.7, 86.8, 90.2, { rings: 3 });
    cone(out, -9015, 2438.6, 5.2, 86.8, 90);
    cone(out, -8930, 2504.8, 5, 86.8, 90);
    plant(
      out,
      [
        [-8975, 2505, 3, 12],
        [-8875, 2456, 4, 18],
      ],
      92.1,
    );
    plant(
      out,
      [
        [-8785, 2459, 3, 3],
        [-8784, 2505, 4, 2],
        [-8790, 2508, 3, 3],
      ],
      86.8,
    );
  },
});
