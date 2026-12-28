// @ts-nocheck
import { house, sides } from '../uofa/kit.ts';
import { box, decks, drum, flat, look, night, site } from './kit.ts';

const brown = look('brick.brown', [124, 88, 76], 0.25);
const lip = look('concrete.precast', [186, 174, 154], 0.35);
const post = look('concrete.precast', [204, 196, 178], 0.35);
const round = look('concrete.precast', [184, 176, 160], 0.4);
const blue = look('paint.gloss', [38, 70, 168], 0.05);
const board = look('panel.stone', [206, 202, 190], 0.45);

export const westParkade = site(
  214120,
  'west-parkade',
  'West Parkade',
  92.5,
  (out, lod) => {
    const ring = [
      [-2083.7, 2817.7],
      [-2165.2, 2818.4],
      [-2164.7, 2871.6],
      [-2083.2, 2871],
    ];
    const bands = Array.from({ length: 6 }, (_, i) => [72.6 + i * 3.18, 74.6 + i * 3.18]);
    decks(out, ring, 70.6, bands, 88.4, { band: brown, lip, post, bay: 9, wide: 0.75, deep: 5 });
    for (const [x, z] of [
      [-2088.7, 2817.3],
      [-2160, 2818],
      [-2159.2, 2872],
      [-2087.9, 2871.4],
    ])
      drum(out, x, z, 2.35, 70.6, 92.2, round, 24);
    house(out, box(-2124, -2118, 2828, 2837), 88.4, 93, round);
    if (lod < 2)
      sides(out, ring, (w, long, i, a, b) => {
        if (a[1] > 2830 || b[1] > 2830) return;
        flat(w, night, 11, 27, 70.8, 73.1, 0.24);
        flat(w, blue, 10, 28, 73.1, 74, 0.26);
        w.sign(14, 73.35, 0.3, 5, 0.45, {
          text: 'Staff Entry Only',
          letters: 'sans',
          board: null,
          ink: [240, 242, 246],
        });
        w.sign(23, 73.35, 0.3, 5, 0.45, {
          text: 'Staff Entry Only',
          letters: 'sans',
          board: null,
          ink: [240, 242, 246],
        });
      });
  },
  { radius: 60 },
);

export const eastParkade = site(
  214121,
  'east-parkade',
  'East Parkade',
  88,
  (out) => {
    const ring = [
      [-1985.2, 2767.5],
      [-2022.5, 2767.5],
      [-2022.6, 2761],
      [-2073.6, 2808.6],
      [-2073.4, 2871],
      [-1983, 2871],
    ];
    const bands = Array.from({ length: 4 }, (_, i) => [73 + i * 3.1, 75 + i * 3.1]);
    decks(out, ring, 70.4, bands, 82.4, { band: brown, lip, post, bay: 9, wide: 0.75, deep: 5 });
    decks(
      out,
      [
        [-1984.8, 2751.9],
        [-2012.8, 2751.9],
        [-2022.4, 2761],
        [-2022.4, 2767.4],
        [-1984.8, 2767.4],
      ],
      70.4,
      [[73, 75]],
      74.2,
      { band: brown, lip, post, bay: 9, deep: 4 },
    );
    house(out, box(-1986.5, -1982.4, 2814, 2823), 70.4, 86.4, round);
    house(out, box(-2075.4, -2072, 2813, 2821), 70.4, 85.4, round);
    house(out, box(-2044, -2038, 2817, 2827), 82.4, 87.8, round);
    for (const x of [-2064, -2029, -1995]) drum(out, x, 2871, 2.2, 70.4, 85.6, round, 18);
  },
  { radius: 78 },
);

export const stadiumParkade = site(
  88913,
  'stadium-car-park',
  'Stadium Car Park',
  85,
  (out, lod) => {
    const ring = [
      [-2576.2, 2108.5],
      [-2575.9, 2175.4],
      [-2504.3, 2175.1],
      [-2504.6, 2108.1],
    ];
    const bands = [
      [69.2, 71.6],
      [73.9, 75.1],
      [77.3, 78.5],
      [79.8, 81],
    ];
    decks(out, ring, 69.2, bands.slice(0, 3), 77.8, { band: board, post: board, bay: 8.6, wide: 0.7, deep: 7 });
    sides(out, box(-2574.5, -2538, 2124.5, 2160), (w, long) => {
      flat(w, night, 0, long, 78, 80.4, -2);
      flat(w, board, 0, long, 79.9, 81.8, 0);
    });
    out.use(look('concrete', [140, 136, 130], 0.5)).face([
      [-2574.5, 81.2, 2160],
      [-2538, 81.2, 2160],
      [-2538, 81.2, 2124.5],
      [-2574.5, 81.2, 2124.5],
    ]);
    if (lod === 0)
      sides(out, ring, (w, long) => {
        for (const [a, b] of bands.slice(0, 3))
          for (let y = a + 0.3; y < b - 0.1; y += 0.3)
            flat(w, look('paint.matt', [170, 166, 156]), 0, long, y, y + 0.025, 0.01);
      });
    for (const [x, z] of [
      [-2505, 2106],
      [-2502, 2167.5],
    ])
      house(out, box(x - 2.4, x + 2.4, z - 3.4, z + 3.4), 69.2, 82.2, board);
    if (lod < 2)
      for (const x of [-2552, -2522.5])
        for (const z of [2126, 2158])
          out.use(look('steel.painted', [150, 152, 150])).tube(
            [
              [x, 78, z],
              [x, 87, z],
            ],
            0.09,
            5,
          );
  },
  { radius: 62 },
);
