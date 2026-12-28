// @ts-nocheck

import { run } from '../uofa/facade.ts';
import { RING } from './outline.ts';
import {
  beige,
  black,
  char,
  cone,
  dim,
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
  sidesOf,
  vault,
  words,
} from './kit.ts';

const brown = look('brick.painted', [176, 142, 114], 0.3);
const cap = look('panel.metal', [112, 92, 78], 0.25);
const earth = look('roof.gravel', [147, 125, 113], 0.4);
const cocoa = look('panel.metal', [62, 48, 42], 0.2);
const milk = look('stucco', [206, 200, 190], 0.25);
const snow = look('stucco', [228, 228, 224], 0.2);
const crimson = look('panel.metal', [196, 26, 48], 0.15);
const bay = look('stucco', [196, 180, 156], 0.3);
const poplar = look('cloth', [66, 88, 52], 0.5);

function bays(wall, long, top, step = 7.4) {
  if (wall.lod === 2) return;
  wall.use(cap).box(long / 2, top - 0.5, 0.08, long, 0.55, 0.16, ['back']);
  const n = Math.max(1, Math.round(long / step));
  for (let i = 0; i <= n; i++)
    wall
      .use(brown)
      .box(Math.max(0.35, Math.min(long - 0.35, (long * i) / n)), 74.6, 0.15, 0.7, top - 75.6, 0.3, ['back', 'bottom']);
  if (wall.lod === 0)
    for (const y of [78.2, 81.8]) flat(wall, look('brick.painted', [148, 116, 92], 0.3), 0, long, y, y + 0.22, 0.02);
}

export const northEast = piece({
  id: 'north-east',
  name: 'WEM Toyota and The Brick',
  at: [-8463, 2326],
  radius: 82,
  height: 14,
  stops: [
    [0, 9],
    [240, 0],
  ],
  build(out, lod, ground) {
    mass(out, [RING[0], RING[242], RING[241], RING[240], [-8513.8, 2387], [-8509.2, 2313]], 74.5, 87.2, brown, {
      cover: earth,
    });
    run(out, RING[241], RING[242], (w, long) => {
      bays(w, long, 87.2);
      if (lod === 2) return;
      front(w, 24, 48, 75.8, 80.6, { bay: 2, rows: 2, z: 0.34 });
      w.use(look('panel.metal', [232, 232, 230])).box(36, 80.6, 0.6, 25, 1.7, 1.2, ['back']);
      words(w, 33, 81.45, 1.22, 9, 1.05, 'TOYOTA', [206, 22, 38], 'grotesk.wide');
      words(w, 43, 81.45, 1.22, 6.4, 0.7, 'WEST EDMONTON', [40, 42, 46]);
      entrance(w, 12, 7, 75.8, '', { z: 0.34 });
      words(w, 58.5, 84.7, 0.4, 13.5, 2, 'The BRICK', [206, 34, 44], 'grotesk.heavy');
    });
    run(out, RING[242], RING[0], (w, long) => {
      bays(w, long, 87.2);
      if (lod === 2) return;
      words(w, 9.5, 84.7, 0.4, 13.5, 2, 'The BRICK', [206, 34, 44], 'grotesk.heavy');
      words(w, 33, 84.6, 0.4, 14, 1.7, 'TOYOTA', [206, 22, 38], 'grotesk.wide');
      for (const x of [7, 10.5, 14, 24, 27.5, 31]) {
        const y = ground(RING[242][0] - x, RING[242][1] - 1.6);
        w.use(look('wood.weathered', [110, 100, 88])).tube(
          [
            [x, y, 1.6],
            [x, y + 2, 1.6],
          ],
          0.09,
          5,
        );
        w.use(poplar).lathe(
          x,
          y + 1.1,
          1.6,
          [
            [0.1, 0],
            [0.75, 1.3],
            [0.85, 3.2],
            [0.55, 5.4],
            [0.02, 7.2],
          ],
          lod ? 5 : 8,
        );
      }
    });
    run(out, [-8509.2, 2313], [-8513.8, 2387], (w, long) => bays(w, long, 87.2));
    mass(
      out,
      [[-8509.3, 2313.2], RING[0], [-8461.4, 2279], [-8486.8, 2280.5], RING[5], RING[6], RING[7], RING[8]],
      74.5,
      82.7,
      brown,
    );
    run(out, RING[6], RING[7], (w, long) => {
      if (lod === 2) return;
      w.use(look('brick.painted', [150, 92, 74], 0.3)).wall(0, long, 74.6, 82.75, []);
      const dark = w.at(0, 0, 0.12);
      dark.use(look('brick.painted', [138, 84, 68], 0.35)).box(long / 2, 74.8, 0, long, 8, 0.2, ['back', 'bottom']);
      front(dark, 2, long - 2, 75.6, 79.2, { bay: 1.6, rows: 2, z: 0.14 });
      words(dark, long / 2, 81, 0.12, 8.2, 0.85, 'PIZZERIA', [240, 236, 226], 'serif');
      dark.use(black).box(long / 2, 79.2, 0.7, long - 2, 0.2, 1.3, ['back']);
    });
    run(out, RING[5], RING[6], (w, long) => lod < 2 && front(w, 1, long - 0.6, 75.6, 79.2, { bay: 1.6, rows: 2 }));
    mass(
      out,
      [[-8487, 2280.6], [-8461.5, 2279], RING[1], RING[2], [-8466.6, 2266.6], [-8486.2, 2267.6]],
      74.5,
      82.5,
      cocoa,
      { cover: earth },
    );
    mass(out, [[-8472.5, 2271.8], [-8466.8, 2271.4], RING[3], [-8472, 2263.8]], 74.5, 85.6, cocoa, { cover: earth });
    run(out, [-8462.4, 2293.5], RING[1], (w, long) => {
      if (lod === 2) return;
      w.use(cocoa).box(long / 2, 74.8, 0.12, long, 8, 0.24, ['back', 'bottom']);
      words(w, long / 2, 81.1, 0.26, long - 3.4, 1.15, 'CACTUS CLUB CAFE', [238, 234, 226], 'grotesk');
      flat(w, look('stucco', [150, 140, 128]), 0, long, 74.8, 75.7, 0.26);
    });
    if (lod < 2) {
      const [x0, x1, z0, z1] = [-8485.6, -8472.4, 2262.7, 2268.5];
      run(out, [x1, z0], [x0, z0], (w, long) =>
        front(w, 0, long, 75.6, 78.8, { bay: 1.5, rows: 2, frame: look('steel.painted', [30, 30, 32]) }),
      );
      run(out, [x0, z0], [x0, z1], (w, long) =>
        front(w, 0, long, 75.6, 78.8, { bay: 1.5, rows: 2, frame: look('steel.painted', [30, 30, 32]) }),
      );
      glaze(
        out,
        [
          [x0 - 0.4, 79.6, z1],
          [x1, 79.6, z1],
          [x1, 78.9, z0 - 0.4],
          [x0 - 0.4, 78.9, z0 - 0.4],
        ],
        {
          n: 6,
          m: 3,
          frame: look('steel.painted', [30, 30, 32]),
          glass: { tint: [120, 124, 120], mirror: 0.3, room: 'none' },
        },
      );
      for (const x of [x0, x0 + 4.4, x0 + 8.8, x1 - 0.2]) out.use(black).box(x, 74.6, z0, 0.22, 4.6, 0.22, ['bottom']);
      words(out.at(-8479, 0, z0 - 0.3, Math.PI), 0, 79.6, 0.1, 6.4, 0.5, 'CACTUS CLUB', [238, 234, 226], 'grotesk');
    }
    plant(
      out,
      [
        [-8492, 2317, 7, 3],
        [-8483, 2317, 3, 3],
        [-8468, 2316, 3, 4],
        [-8440, 2318, 3, 3],
        [-8421, 2321, 3, 5],
        [-8432, 2337, 3, 4],
        [-8422, 2339, 3, 5],
        [-8492, 2349, 3, 4],
        [-8477, 2350, 3, 5],
        [-8440, 2353, 3, 4],
        [-8424, 2351, 3, 4],
        [-8495, 2366, 3, 6],
        [-8476, 2369, 3, 5],
        [-8452, 2370, 3, 5],
        [-8443, 2369, 3, 5],
        [-8425, 2371, 4, 5],
      ],
      86.9,
    );
    plant(
      out,
      [
        [-8500, 2296, 4, 3],
        [-8488, 2300, 5, 4],
        [-8478, 2292, 6, 3],
        [-8470, 2300, 4, 4],
        [-8492, 2284, 4, 3],
      ],
      82.4,
    );
  },
});

function porch(out, x, z) {
  const half = Array.from({ length: 9 }, (_, i) => [
    x + Math.cos(Math.PI / 2 - (i * Math.PI) / 8) * 6.4,
    z + Math.sin(Math.PI / 2 - (i * Math.PI) / 8) * 6.4,
  ]);
  for (let i = 0; i < 8; i++)
    run(out, half[i], half[i + 1], (w, long) => {
      front(w, 0, long, 75.8, 79.6, { bay: 1.3, rows: 2, z: 0 });
      w.use(pale).wall(0, long, 79.6, 81.4, []);
      w.use(dim).wall(0, long, 74.4, 75.8, []);
    });
  out.use(look('stucco', [198, 190, 172])).prism(
    [...half, [x, z - 6.4]].map(([a, b]) => [x + (a - x) * 1.12, z + (b - z) * 1.12]),
    81.3,
    82.2,
  );
  if (out.lod === 2) return;
  const w = out.at(x + 7.2, 0, z, -Math.PI / 2);
  w.use(char).box(0, 80, 0, 5.6, 1.1, 0.3);
  words(w, 0, 80.55, 0.16, 4.8, 0.55, 'ENTRANCE');
}

export const spine = piece({
  id: 'east-mall',
  name: 'West Edmonton Mall, east',
  at: [-8474, 2512],
  radius: 138,
  height: 17,
  stops: [
    [9, 13],
    [169, 170],
    [176, 196],
    [221, 240],
  ],
  build(out, lod) {
    mass(
      out,
      part([
        [-8534, 2380],
        [-8534, 2455],
        [-8431, 2455],
        [-8425, 2380],
      ]),
      74.5,
      86.9,
      beige,
    );
    mass(
      out,
      part([
        [-8526.5, 2454.8],
        [-8526.5, 2546],
        [-8438.5, 2546],
        [-8431.8, 2454.8],
      ]),
      74.5,
      86.9,
      beige,
    );
    mass(
      out,
      part([
        [-8512.5, 2545.8],
        [-8512.5, 2566],
        [-8440, 2566],
        [-8438.6, 2545.8],
      ]),
      74.5,
      86.9,
      beige,
    );
    mass(
      out,
      part([
        [-8512.5, 2565.8],
        [-8512.5, 2608],
        [-8433, 2608],
        [-8436.4, 2565.8],
      ]),
      74.5,
      86.9,
      beige,
    );
    mass(
      out,
      part([
        [-8524, 2607.8],
        [-8524, 2645],
        [-8434, 2645],
        [-8434, 2607.8],
      ]),
      74.5,
      86.9,
      beige,
    );
    porch(out, -8427.6, 2396.8);
    porch(out, -8430, 2422.6);
    porch(out, -8441.6, 2596.2);
    porch(out, -8442.4, 2621.4);
    for (const [a, b] of [
      [
        [-8433.6, 2461],
        [-8430.4, 2429],
      ],
      [
        [-8428.8, 2416.4],
        [-8428, 2404],
      ],
      [
        [-8444, 2615],
        [-8443.6, 2602.6],
      ],
      [
        [-8443.4, 2589.8],
        [-8443.2, 2567.6],
      ],
    ])
      run(out, a, b, (w, long) => {
        if (lod === 2) return;
        joints(w, 0, long, 76.2, 86.4, 3);
        flat(w, dim, 0, long, 74.5, 76.2, 0.03);
        flat(w, cap, 0, long, 86.3, 86.9, 0.05);
        if (long > 20)
          w.use(look('steel.painted', [150, 140, 124])).box(long / 2, 75.8, 0.06, 2.4, 2.5, 0.12, ['back', 'bottom']);
      });
    sidesOf(out, 9, 13, (w, long) => lod < 2 && flat(w, dim, 0, long, 74.5, 76.2, 0.03));
    vault(out, [-8471, 2425], [-8475, 2486], 2.5, 86.8, 89.8, { rings: 3, bay: 9, bars: 6 });
    vault(out, [-8476.4, 2527.6], [-8480.4, 2585.8], 2.6, 86.8, 89.8, { rings: 3, bay: 9, bars: 6 });
    cone(out, -8464.6, 2395.3, 5.2, 86.8, 89.4);
    cone(out, -8472.2, 2507.4, 6.8, 86.8, 90.2);
    cone(out, -8480.2, 2617.4, 5.2, 86.8, 89.4);
    const rows = [];
    for (let i = 0; i < 24; i++) {
      const z = 2404 + i * 9.2;
      const x = -8466 - (z - 2400) * 0.068;
      if (i % 5 !== 3) rows.push([x - 28 + ((i * 7) % 5) * 0.8, z, 3 + (i % 3), 2.6]);
      if (i % 4 !== 2) rows.push([x + 24 + ((i * 3) % 5) * 0.8, z + 2, 3 + ((i + 1) % 3), 2.6]);
    }
    plant(out, rows, 86.6);
    mass(
      out,
      [
        [-8507, 2632],
        [-8507.6, 2641],
        [-8461, 2644],
        [-8460, 2635],
      ],
      86.6,
      91,
      pale,
    );
  },
});

export const formerBay = piece({
  id: 'former-bay',
  name: "Former Hudson's Bay",
  at: [-8396, 2516],
  radius: 68,
  height: 14,
  stops: [[196, 221]],
  build(out, lod) {
    mass(
      out,
      [
        [-8433, 2461.4],
        [-8440.2, 2566],
        ...RING.slice(197, 199),
        [-8364.4, 2534],
        [-8361.6, 2532],
        [-8358.6, 2466.4],
        [-8386, 2462.6],
      ],
      74.5,
      87.1,
      bay,
      { cover: look('roof.gravel', [205, 193, 164], 0.5) },
    );
    const side = (a, b, at) =>
      run(out, a, b, (w, long) => {
        if (lod === 2) return;
        flat(w, dim, 0, long, 74.5, 76.2, 0.03);
        w.use(look('stucco', [172, 154, 130])).box(long / 2, 86, 0.16, long, 1.1, 0.32, ['back']);
        const n = Math.round(long / 1.8);
        if (lod === 0)
          for (let i = 0; i <= n; i++)
            if (i % 7 < 5) w.use(bay).box((long * i) / n, 76.2, 0.12, 0.5, 9.8, 0.24, ['back', 'bottom', 'top']);
        entrance(w, long * at, 9, 75.9, '', { z: 0.27 });
        front(w, long * at - 4, long * at + 4, 81.3, 84.4, { bay: 2, rows: 1, z: 0.27 });
        flat(w, look('stucco', [208, 194, 172]), long * at + 9, long * at + 21, 83, 85.4, 0.26);
      });
    side(RING[197], RING[198], 0.3);
    side([-8361.6, 2532], [-8358.6, 2466.4], 0.25);
    side([-8386, 2462.6], [-8433, 2461.4], 0.14);
    plant(
      out,
      [
        [-8430, 2512, 6, 12, 4.4],
        [-8393, 2512, 5, 14, 3],
      ],
      86.7,
    );
  },
});

export const winners = piece({
  id: 'winners',
  name: 'Winners and HomeSense',
  at: [-8482, 2677],
  radius: 66,
  height: 17,
  stops: [[169, 177]],
  build(out, lod) {
    mass(
      out,
      [
        RING[170],
        RING[171],
        RING[172],
        RING[173],
        RING[174],
        RING[175],
        RING[176],
        [-8461, 2641],
        [-8462, 2648],
        [-8508, 2646],
        [-8508, 2636.5],
        [-8523, 2634],
      ],
      74.5,
      87,
      milk,
      { cover: snow },
    );
    if (lod < 2)
      sidesOf(out, 170, 176, (w, long) => {
        flat(w, look('stucco', [176, 170, 160]), 0, long, 74.5, 76, 0.03);
        joints(w, 0, long, 76, 86.4, 6, look('stucco', [180, 174, 164]));
        flat(w, look('panel.metal', [226, 222, 214]), 0, long, 86.5, 87, 0.05);
      });
    run(out, RING[172], RING[173], (w, long) => {
      if (lod === 2) return;
      w.use(black).box(33, 75, 0.9, 25, 9.6, 1.8, ['back', 'bottom']);
      front(w, 22.6, 31.6, 75.9, 79.4, { bay: 1.5, rows: 2, z: 1.84 });
      front(w, 34.4, 43.4, 75.9, 79.4, { bay: 1.5, rows: 2, z: 1.84 });
      words(w, 27, 82.6, 1.83, 9.6, 1.45, 'WINNERS', [246, 246, 246], 'grotesk');
      w.use(crimson).box(39, 81.4, 1.1, 13.2, 2.6, 1.7, ['back']);
      words(w, 39, 82.65, 1.97, 11.4, 1.3, 'HOMESENSE', [250, 246, 244], 'serif');
      for (const x of [60, 72])
        w.use(look('steel.painted', [168, 162, 152])).box(x, 75.6, 0.05, 2.4, 2.5, 0.1, ['back', 'bottom']);
    });
    const tower = [
      [-8442, 2716.6],
      [-8436.4, 2717],
      [-8432, 2712.4],
      [-8432.4, 2706],
      [-8441.4, 2706.6],
    ];
    mass(out, tower, 74.5, 87, char, { cover: black });
    mass(
      out,
      tower.map(([x, z]) => [x + (x + 8437) * 0.05, z + (z - 2712) * 0.05]),
      86.9,
      89,
      crimson,
      { cover: black, lip: 0.1 },
    );
    mass(
      out,
      tower.map(([x, z]) => [x + (x + 8437) * 0.05, z + (z - 2712) * 0.05]),
      88.9,
      91,
      black,
      { cover: black },
    );
    if (lod < 2)
      for (const [a, b] of [
        [tower[0], tower[1]],
        [tower[1], tower[2]],
        [tower[2], tower[3]],
      ])
        run(out, a, b, (w, long) => {
          if (lod === 0)
            for (let y = 76; y < 86.6; y += 0.55) w.use(char).box(long / 2, y, 0.05, long, 0.22, 0.1, ['back']);
          words(w, long / 2, 89.95, 0.32, long * 0.92, 0.95, 'WINNERS', [246, 246, 246], 'grotesk');
          words(w, long / 2, 87.95, 0.32, long * 0.92, 0.85, 'HOMESENSE', [250, 246, 244], 'serif');
        });
    plant(
      out,
      [
        [-8478, 2656, 5, 6],
        [-8513, 2662, 5, 9],
        [-8504, 2665, 4, 4],
        [-8480, 2673, 9, 7, 1],
        [-8462, 2652, 3, 3],
        [-8448, 2651, 4, 3],
        [-8462, 2670, 4, 4],
        [-8478, 2690, 4, 2],
        [-8462, 2690, 3, 4],
        [-8462, 2703, 3, 5],
        [-8520, 2700, 3, 3],
        [-8443, 2671, 3, 3],
      ],
      86.6,
    );
  },
});
