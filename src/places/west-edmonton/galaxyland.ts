// @ts-nocheck

import { outward } from '../uofa/kit.ts';
import { run } from '../uofa/facade.ts';
import { RING } from './outline.ts';
import {
  beige,
  brick,
  char,
  entrance,
  flat,
  front,
  glaze,
  joints,
  look,
  mass,
  pale,
  part,
  piece,
  plant,
  raised,
  rect,
  silver,
  stadium,
  vault,
  words,
} from './kit.ts';

const rosy = look('panel.metal', [196, 172, 150], 0.3);
const rib = look('panel.metal', [172, 148, 128], 0.3);
const belt = look('panel.metal', [166, 142, 122], 0.3);
const bronze = look('panel.metal', [184, 148, 96], 0.3);
const lead = look('panel.metal', [92, 80, 70], 0.2);
const [N, S] = [
  [-8569.4, 2313.6],
  [-8574.6, 2393],
];
const axis = (z) => N[0] + ((S[0] - N[0]) * (z - N[1])) / (S[1] - N[1]);
const level = (x, z) => 105 + 0.745 * (x - axis(z)) + (z - 2350) * 0.012;

export const galaxyland = piece({
  id: 'galaxyland',
  name: 'Galaxyland',
  at: [-8577, 2356],
  radius: 74,
  height: 45,
  stops: [[13, 38]],
  build(out, lod) {
    const n = lod === 0 ? 12 : lod === 1 ? 8 : 4;
    const round = outward(stadium(N, S, 19, n));
    round.forEach((a, i) =>
      run(out, a, round[(i + 1) % round.length], (wall, long) => {
        const b = round[(i + 1) % round.length];
        const [h, k] = [level(...a), level(...b)];
        const steps = lod === 2 ? 1 : Math.max(1, Math.round(long / 20));
        for (let s = 0; s < steps; s++) {
          const [p, q] = [s / steps, (s + 1) / steps];
          const [y, z] = [h + (k - h) * p, h + (k - h) * q];
          wall.use(brick).face([
            [long * p, 74, 0],
            [long * q, 74, 0],
            [long * q, 78.6, 0],
            [long * p, 78.6, 0],
          ]);
          wall.use(rosy).face([
            [long * p, 78.6, 0],
            [long * q, 78.6, 0],
            [long * q, z, 0],
            [long * p, y, 0],
          ]);
        }
        if (lod === 2) return;
        wall.use(lead).face([
          [0, h - 0.7, 0.12],
          [long, k - 0.7, 0.12],
          [long, k + 0.25, 0.12],
          [0, h + 0.25, 0.12],
        ]);
        for (const y of [87.5, 96.5]) if (Math.min(h, k) > y + 1.5) flat(wall, belt, 0, long, y, y + 0.7, 0.04);
        const m = Math.round(long / (lod === 0 ? 1.2 : 4));
        for (let r = 0; r < m; r++) {
          const x = ((r + 0.5) * long) / m;
          flat(wall, rib, x - 0.07, x + 0.07, 78.6, h + ((k - h) * x) / long - 0.7, 0.03);
        }
      }),
    );
    out.use(bronze).face(round.map(([x, z]) => [x, level(x, z), z]));
    [
      [2315, 5.4, 8],
      [2327, 5, 10],
      [2339.6, 5.4, 10],
      [2352.6, 5.4, 10],
      [2366, 5.6, 10],
      [2377.6, 5, 8],
    ].forEach(([z, w, d]) => {
      const x = axis(z) - 1.2;
      const p = (u, v) => [x + u, level(x + u, z + v) + 0.25, z + v];
      glaze(out, [p(-w, d / 2), p(w, d / 2), p(w, -d / 2), p(-w, -d / 2)], { n: 5, m: 4 });
      if (lod < 2) out.use(lead).box(x + w + 1, level(x + w, z), z - d / 2 - 0.6, 2.8, 1.4, 1.5);
    });
    run(out, [S[0] + 19, S[1] - 1], [N[0] + 19, N[1] - 1], (wall, long) => {
      if (lod === 2) return;
      wall.use(look('paint.gloss', [28, 86, 158])).box(62, 107.4, 0.2, 10.5, 2.9, 0.4, ['back']);
      for (const [x, w] of [
        [56, 1.5],
        [68, 1.5],
      ])
        wall.use(look('paint.gloss', [88, 178, 92])).box(x, 107.4, 0.2, w, 2.9, 0.4, ['back']);
      words(wall, 62, 108.85, 0.42, 9.4, 1.8, 'OLD NAVY');
      words(wall, 35, 105.4, 0.1, 11.5, 2, 'The BRICK', [204, 34, 40], 'grotesk.heavy');
      words(wall, 38, 100.6, 0.1, 8.6, 2.2, 'ZARA', [246, 244, 238], 'serif.didone');
      for (const x of [12, 44, 70])
        wall.use(look('steel.painted', [112, 92, 80])).box(x, 75.6, 0.06, 2.4, 2.4, 0.12, ['back', 'bottom']);
    });

    mass(
      out,
      part([
        [-8573, 2424],
        [-8573, 2456],
        [-8508, 2452],
        [-8508, 2420],
      ]),
      74.5,
      83.3,
      brick,
    );
    plant(
      out,
      [
        [-8566, 2448, 3, 8, 2.4],
        [-8562, 2448, 3, 8, 2.4],
        [-8530, 2434, 5, 3],
        [-8522, 2443, 4, 3],
        [-8556, 2430, 5, 3],
      ],
      83,
    );
    mass(out, rect(-8552.5, -8539.5, 2436, 2449, 0), 82.9, 83.8, char, {
      cover: look('glass.dark', [92, 92, 88]),
      lip: 0.15,
    });
    run(out, RING[15], RING[16], (wall, long) => {
      if (lod === 2) return;
      for (const x of [4, 11, 18])
        wall.use(look('steel.painted', [168, 160, 146])).box(x, 76, 0.05, 4, 4, 0.1, ['back', 'bottom']);
      entrance(wall, 25.5, 5, 75.9, '');
    });
    const eight = Array.from({ length: 8 }, (_, i) => [
      -8595 + Math.cos(((i + 0.5) * Math.PI) / 4) * 8,
      2325.2 + Math.sin(((i + 0.5) * Math.PI) / 4) * 8,
    ]);
    mass(out, eight, 74.5, 113.5, rosy, { cover: pale });
    if (lod < 2)
      outward(eight).forEach((a, i, all) =>
        run(out, a, all[(i + 1) % 8], (wall, long) => {
          flat(wall, lead, 0, long, 112.6, 113.6, 0.08);
          flat(wall, belt, 0, long, 104, 104.8, 0.04);
          glaze(
            wall,
            [
              [0.8, 106, 0.06],
              [long - 0.8, 106, 0.06],
              [long - 0.8, 111, 0.06],
              [0.8, 111, 0.06],
            ],
            { n: 3, m: 3 },
          );
        }),
      );
  },
});

export const casino = piece({
  id: 'casino',
  name: 'Starlight Casino',
  at: [-8640, 2368],
  radius: 84,
  height: 30,
  stops: [
    [41, 43],
    [
      [-8617.2, 2322.8],
      [-8669.5, 2320.7],
    ],
    [46, 47],
    [38, 41],
  ],
  build(out, lod) {
    const skin = beige;
    mass(
      out,
      [
        [-8669.5, 2320.7],
        [-8686, 2352],
        [-8687, 2366],
        [-8656, 2370],
        [-8654.5, 2401],
        [-8592, 2398],
        [-8589, 2320],
        [-8602, 2323.6],
        [-8617.2, 2322.8],
      ],
      74.5,
      91.7,
      skin,
    );
    raised(
      out,
      [
        [-8617.2, 2322.9],
        [-8616.6, 2312.1],
        [-8668.5, 2308.3],
        [-8669.5, 2320.8],
      ],
      79.9,
      91.7,
      skin,
      [
        [-8618, 2312.9],
        [-8630, 2312],
        [-8642, 2311],
        [-8654, 2310.2],
        [-8666.5, 2309.4],
      ],
    );
    run(out, [-8616.6, 2312.1], [-8668.5, 2308.3], (wall, long) => {
      if (lod === 2) return;
      joints(wall, 0, long, 80, 91.6, 3);
      flat(wall, look('panel.metal', [120, 34, 40]), 0, long, 89.6, 90.6, 0.05);
      words(wall, 14, 87.3, 0.06, 17, 1.7, 'STARLIGHT CASINO', [196, 40, 48], 'grotesk.wide');
      front(wall, 20, 30, 80.9, 84.6, { bay: 1.7, rows: 2 });
      wall.use(char).box(25, 84.6, 1, 11, 0.5, 2, ['back']);
    });
    mass(
      out,
      [
        [-8687, 2366],
        [-8703, 2385],
        [-8697, 2402],
        [-8655, 2404],
        [-8656, 2370],
      ],
      74.5,
      87.2,
      pale,
    );
    vault(out, [-8683, 2363.4], [-8671.5, 2364.2], 3.4, 86.8, 89.6, { rings: 3 });
    mass(out, stadium([-8640, 2325.4], [-8613.4, 2327.4], 4.4, lod === 2 ? 2 : 6), 91.4, 104, rosy, {
      cover: look('stucco', [196, 184, 158]),
    });
    if (lod < 2)
      for (const [z, dz, t] of [
        [2329.9, 0, 0],
        [2322.9, 0, Math.PI],
      ]) {
        const w = out.at(-8626.7, 0, (2325.4 + 2327.4) / 2 + (t ? -4.45 : 4.45), Math.atan2(2, 26.6) + t);
        for (const y of [94, 97, 100]) flat(w, belt, -13, 13, y, y + 0.5, 0.05);
      }
    mass(out, rect(-8639, -8623, 2307.5, 2317), 91.4, 95.4, silver);
    mass(out, rect(-8628.4, -8602.4, 2345, 2371), 91.4, 92.4, char, { lip: 0.1, cover: char });
    if (lod < 2) {
      const step = lod === 0 ? 3.25 : 6.5;
      for (let x = 0; x < 26; x += step)
        for (let z = 0; z < 26; z += step) {
          if (x < 13 && z < 16.2) continue;
          const [u, v] = [-8628.4 + x + step / 2, 2345 + z + step / 2 + (x - 13) * 0.066];
          out.use(look('glass.dark', [120, 132, 136])).box(u, 92.3, v, step - 0.6, 0.35, step - 0.6, ['bottom']);
        }
      out.use(silver).box(-8621.9, 92.3, 2352.8, 12.4, 0.8, 15.6, ['bottom']);
    }
    plant(
      out,
      [
        [-8662, 2314, 3, 5],
        [-8662, 2338, 4, 3],
        [-8664, 2356, 4, 4],
        [-8628, 2337, 3, 5],
        [-8616, 2339, 3, 7],
        [-8633, 2358, 6, 3],
        [-8602, 2360, 6, 3],
        [-8616, 2376, 3, 7],
        [-8631, 2385, 3, 5],
        [-8604, 2387, 3, 5],
        [-8651, 2348, 5, 3],
      ],
      91.4,
    );
  },
});
