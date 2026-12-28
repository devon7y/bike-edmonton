// @ts-nocheck

import { arch, canopy, plate } from '../lrt/kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { TAN, black, brick, cast, dim, flat, front, glaze, look, mass, piece, plant, silver, words } from './kit.ts';

const cream = look('stucco', [212, 204, 190], 0.25);
const slate = look('stucco', [104, 124, 150], 0.25);
const panelBlue = look('panel.metal', [116, 142, 172], 0.2);
const plum = look('paint.matt', [78, 72, 122]);
const buff = look('stucco', [176, 162, 138], 0.25);
const pine = look('panel.metal', [24, 66, 56], 0.2);
const green = look('panel.metal', [40, 116, 90], 0.25);
const teal = look('panel.metal', [98, 158, 136], 0.3);
const rose = look('stucco', [190, 104, 108], 0.25);
const lemon = look('stucco', [214, 196, 96], 0.2);
const red = [214, 30, 44];
const DECK = 80.9;

function bands(wall, long, top, frames) {
  wall.use(dim).wall(0, long, 74, DECK - 0.9, []);
  wall.use(cast).wall(0, long, DECK - 0.9, DECK + 1.3, []);
  wall.use(brick).wall(0, long, DECK + 1.3, 86.6, []);
  wall.use(cream).wall(0, long, 86.6, 90.4, []);
  wall.use(buff).wall(0, long, 90.4, 92, []);
  wall.use(slate).wall(0, long, 92, 96.7, []);
  wall.use(buff).wall(0, long, 96.7, 97.9, []);
  wall.use(cream).wall(0, long, 97.9, top - 0.8, []);
  wall.use(pine).wall(0, long, top - 0.8, top, []);
  if (wall.lod === 2) return;
  wall.use(pine).box(long / 2, top - 0.55, 0.3, long + 0.4, 0.6, 0.6, ['back']);
  for (const y of [90.4, 91.75, 96.65, 97.75]) wall.use(buff).box(long / 2, y, 0.14, long, 0.25, 0.28, ['back']);
  if (wall.lod === 0)
    for (let x = 0.7; x < long - 0.4; x += 1.5)
      for (const y of [91.05, 97.15]) flat(wall, look('stucco', [128, 116, 98]), x, x + 0.42, y, y + 0.42, 0.03);
  for (const x of frames) {
    wall.use(plum).box(x, 92.3, 0.12, 3.5, 4.1, 0.24, ['back', 'bottom']);
    flat(wall, panelBlue, x - 1.2, x + 1.2, 92.3, 95.7, 0.26);
    if (wall.lod === 0) flat(wall, look('stucco', [150, 148, 168]), x - 1.75, x + 1.75, 96, 96.25, 0.27);
  }
}

function scrolls(w) {
  const mid = 13;
  for (const s of [-1, 1]) {
    const at = (d, y, z = 0) => [mid + s * d, y, z];
    const put = (skin, pts) => w.use(skin).face(s > 0 ? pts : [...pts].reverse());
    put(
      green,
      [at(4.2, DECK), at(11, DECK), at(11, DECK + 3.4), at(4.2, DECK + 3.4)].map((p) => [p[0], p[1], 0.2]),
    );
    put(
      rose,
      [at(10.6, DECK + 1.6), at(11.6, DECK + 2.9), at(4.6, DECK + 7.3), at(3.6, DECK + 6)].map((p) => [
        p[0],
        p[1],
        0.9,
      ]),
    );
    put(
      rose,
      [at(4.4, DECK), at(7.6, DECK), at(7.6, DECK + 2.1), at(4.9, DECK + 2.1)].map((p) => [p[0], p[1], 1.5]),
    );
    put(look('stucco', [156, 80, 88]), [
      at(7.6, DECK, 1.5),
      at(7.6, DECK, 0.2),
      at(7.6, DECK + 2.1, 0.2),
      at(7.6, DECK + 2.1, 1.5),
    ]);
    const disc = (r, z, skin) =>
      w
        .use(skin)
        .face(
          Array.from({ length: 14 }, (_, i) => [
            mid + s * 3.6 + Math.cos((i * Math.PI) / 7) * r,
            DECK + 6.5 + Math.sin((i * Math.PI) / 7) * r,
            z,
          ]),
        );
    disc(1.75, 0.96, rose);
    disc(0.72, 1.02, look('paint.matt', [70, 74, 84]));
    if (w.lod === 0)
      for (let k = 0; k < 9; k++)
        w.use(cast).box(mid + s * (9.6 - k * 0.55), DECK, 2.2 - k * 0.02, 0.6, 0.35 + k * 0.42, 1.8, [
          'bottom',
          'back',
        ]);
  }
  w.use(look('tile.mosaic', [206, 202, 186])).face([
    [mid - 4.4, DECK, 0.5],
    [mid + 4.4, DECK, 0.5],
    [mid + 3, DECK + 5.4, 0.5],
    [mid - 3, DECK + 5.4, 0.5],
  ]);
  w.use(lemon).face([
    [mid - 2.1, DECK + 5.1, 0.85],
    [mid + 2.1, DECK + 5.1, 0.85],
    [mid + 2.4, DECK + 7.5, 0.85],
    [mid - 2.4, DECK + 7.5, 0.85],
  ]);
  if (w.lod === 0)
    for (let r = 0; r < 4; r++)
      for (let c = -3; c <= 3; c++) {
        if (Math.abs(c) < 1 && r > 0) continue;
        const [x, y] = [mid + c * 1.25 + (r % 2 ? 0.6 : 0), DECK + 0.8 + r * 1.1];
        if (Math.abs(x - mid) > 3.6 - r * 0.25) continue;
        w.use(look('tile.mosaic', (c + r) % 2 ? [84, 88, 88] : [140, 152, 148])).face([
          [x, y - 0.62, 0.53],
          [x + 0.6, y, 0.53],
          [x, y + 0.62, 0.53],
          [x - 0.6, y, 0.53],
        ]);
      }
}

export const cinema = piece({
  id: 'cinema',
  name: 'Scotiabank Theatre and IMAX',
  at: [-9096, 2490],
  radius: 90,
  height: 51,
  stops: [
    [77, 79],
    [
      [-9120.5, 2455.5],
      [-9121.3, 2466.4],
    ],
    [93, 96],
    [
      [-9130, 2546.8],
      [-9087.6, 2551],
    ],
  ],
  build(out, lod) {
    run(out, [-9119.3, 2421.5], [-9121.7, 2453.5], (wall, long) => {
      bands(wall, long, 102.9, [4.6, 21.5]);
      words(wall, 13, 95.2, 0.2, 9.4, 1.9, 'IMAX', [226, 228, 230], 'grotesk.heavy');
      words(wall, 13, 93.35, 0.2, 7.6, 0.8, 'THEATRE', [226, 228, 230], 'grotesk.spaced');
      if (lod < 2)
        [
          [204, 34, 42],
          [214, 216, 214],
          [40, 60, 40],
          [176, 206, 176],
          [28, 28, 28],
          [34, 34, 38],
        ].forEach((tint, i) => {
          wall.use(look('paint.gloss', [236, 236, 232])).box(2.6 + i * 5, 87.1, 0.1, 3.1, 2.5, 0.2, ['back']);
          flat(wall, look('paint.gloss', tint), 1.2 + i * 5, 4 + i * 5, 87.25, 89.45, 0.21);
        });
    });
    run(out, [-9122.3, 2476], [-9122.6, 2481.6], (wall, long) => bands(wall, long, 101.6, []));
    run(out, [-9125.3, 2481.5], [-9130, 2546.8], (wall, long) => {
      const frames = [3, 7.4, 11.8, 16.2, 20.6, 25, 31, 35.4, 39.8, 44.2];
      bands(wall, long, 101.6, frames);
      if (lod === 2) return;
      words(wall, 55.5, 95.1, 0.25, 11.5, 1.7, 'Scotiabank', red);
      words(wall, 58.4, 93.4, 0.25, 6.6, 1.5, 'Theatre', [222, 190, 214], 'script.bold');
      wall.use(look('paint.gloss', [246, 214, 40])).face([
        [51.5, 93, 0.3],
        [52.2, 93.5, 0.3],
        [52, 94.4, 0.3],
        [50.9, 94, 0.3],
      ]);
      for (let k = 0; k < 14; k++) wall.use(pine).box(26 + k * 0.75, 86.4 - k * 0.38, 1.1, 0.8, 0.16, 1.5);
      if (lod === 0)
        wall.use(pine).tube(
          [
            [25.6, 87.6, 1.8],
            [36.2, 82.1, 1.8],
          ],
          0.05,
          5,
        );
    });
    run(out, [-9122.6, 2481.6], [-9125.3, 2481.5], (wall, long) => bands(wall, long, 101.6, []));
    const side = (a, b, foot, top) =>
      run(out, a, b, (wall, long) => {
        wall.use(cream).wall(0, long, foot, top - 0.8, []);
        wall.use(pine).wall(0, long, top - 0.8, top, []);
        if (lod < 2) flat(wall, buff, 0, long, 96.7, 97.9, 0.04);
      });
    side([-9130, 2546.8], [-9063, 2552], 74, 101.6);
    side([-9063, 2552], [-9059.5, 2423.5], 74, 101.6);
    side([-9059.5, 2423.5], [-9119.3, 2421.5], 87, 102);
    lid(
      out,
      [
        [-9119.3, 2421.5],
        [-9121.7, 2453.5],
        [-9122.6, 2481.6],
        [-9125.3, 2481.5],
        [-9130, 2546.8],
        [-9063, 2552],
        [-9059.5, 2423.5],
      ],
      101.1,
      TAN,
    );
    mass(
      out,
      [
        [-9118.6, 2422],
        [-9120.6, 2461],
        [-9093, 2463],
        [-9091, 2423],
      ],
      101,
      102.9,
      cream,
    );
    mass(
      out,
      [
        [-9087, 2424],
        [-9086, 2447],
        [-9061, 2448.6],
        [-9060, 2425.5],
      ],
      101,
      109,
      cream,
    );
    mass(
      out,
      [
        [-9092, 2480],
        [-9093, 2499.5],
        [-9064.8, 2501],
        [-9063.8, 2482],
      ],
      101,
      102.9,
      cream,
    );
    mass(
      out,
      [
        [-9086.5, 2529.5],
        [-9088, 2551],
        [-9066, 2552.4],
        [-9065, 2531],
      ],
      101,
      102.9,
      cream,
    );
    plant(
      out,
      [
        [-9100, 2505, 3, 2],
        [-9104, 2516, 6, 2],
        [-9112, 2536, 3, 3],
        [-9094, 2524, 5, 2],
        [-9100, 2491, 3, 5],
      ],
      101.1,
    );

    const [px, pz] = [-9081, 2464.6];
    const square = (r) =>
      [
        [-r, r],
        [r, r],
        [r, -r],
        [-r, -r],
      ].map(([a, b]) => [px + a + b * -0.066, pz + b + a * 0.066]);
    const [low, mid] = [square(15.4), square(5.2)];
    low.forEach((a, i) => {
      const [b, c, d] = [low[(i + 1) % 4], mid[(i + 1) % 4], mid[i]];
      out.use(teal).face([
        [a[0], 102, a[1]],
        [b[0], 102, b[1]],
        [c[0], 117.2, c[1]],
        [d[0], 117.2, d[1]],
      ]);
      glaze(
        out,
        [
          [d[0], 117.2, d[1]],
          [c[0], 117.2, c[1]],
          [px, 125, pz],
          [px, 125, pz],
        ],
        {
          n: 5,
          m: 4,
          frame: look('steel.painted', [190, 200, 194]),
          glass: { tint: [140, 170, 164], mirror: 0.35, room: 'none' },
        },
      );
      if (lod === 0)
        for (let k = 1; k < 12; k++) {
          const t = k / 12;
          const p = (q, r) => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t];
          const [u, v] = [p(a, b), p(d, c)];
          out.use(green).tube(
            [
              [u[0], 102.1, u[1]],
              [v[0], 117.3, v[1]],
            ],
            0.07,
            4,
          );
        }
    });
    const wing = [
      [-9066, 102.4],
      [-9058, 99],
      [-9050, 94.6],
      [-9043, 90.2],
    ];
    for (let i = 0; i + 1 < wing.length; i++) {
      const [[a, h], [b, k]] = [wing[i], wing[i + 1]];
      plate(out, teal, [
        [a, h, 2448],
        [b, k, 2447],
        [b, k, 2471],
        [a, h, 2472],
      ]);
      out.use(teal).face([
        [a, 86.5, 2472],
        [b, 86.5, 2471],
        [b, k, 2471],
        [a, h, 2472],
      ]);
      out.use(teal).face([
        [b, 86.5, 2447],
        [a, 86.5, 2448],
        [a, h, 2448],
        [b, k, 2447],
      ]);
    }

    run(out, [-9121.7, 2453.5], [-9122.3, 2476], (wall, long) => {
      wall.use(dim).wall(0, long, 74, DECK - 0.9, []);
      wall.use(cream).wall(0, long, DECK - 0.9, 101, []);
      front(wall, 7.4, 15.2, DECK, 91, { bay: 1.9, rows: 4 });
      if (lod === 0)
        for (let y = 94; y < 100; y += 0.8)
          flat(wall, look('panel.metal', [120, 124, 124]), 7.4, 15.2, y, y + 0.3, 0.05);
      for (const [a, b, hi, lo] of [
        [0, 7, 104, 101.6],
        [15.6, 22.5, 105, 102.4],
      ]) {
        const deep = [
          [a, 0],
          [a, 3.4],
          [(a + b) / 2, 4.6],
          [b, 3.4],
          [b, 0],
        ];
        for (let i = 0; i + 1 < deep.length; i++) {
          const [[p, z], [q, v]] = [deep[i], deep[i + 1]];
          const y = (x) => (a ? hi - ((hi - lo) * (x - a)) / (b - a) : lo + ((hi - lo) * (x - a)) / (b - a));
          wall.use(green).face([
            [p, DECK, z],
            [q, DECK, v],
            [q, y(q), v],
            [p, y(p), z],
          ]);
          wall.use(silver).face([
            [p, y(p) - 0.6, z + 0.06],
            [q, y(q) - 0.6, v + 0.06],
            [q, y(q) + 0.1, v + 0.06],
            [p, y(p) + 0.1, z + 0.06],
          ]);
          if (lod === 0 && z !== 0 && v !== 0)
            for (let k = 0; k < 12; k++) {
              const t = (k + 0.5) / 12;
              wall
                .use(look('panel.metal', [28, 88, 68]))
                .box(p + (q - p) * t, 88, z + (v - z) * t + 0.04, 0.1, y(p + (q - p) * t) - 88.7, 0.1, [
                  'back',
                  'top',
                  'bottom',
                ]);
            }
        }
        wall
          .use(TAN)
          .face([[a, lo - 0.4, 0], ...deep.slice(1, 4).map(([x, z]) => [x, lo - 0.4, z]), [b, lo - 0.4, 0]].reverse());
        for (const x of [a, b])
          if (lod < 2)
            wall.use(silver).box(x, DECK, 3.4, 0.4, (x === a) === !a ? lo - DECK : hi - DECK, 0.4, ['bottom']);
      }
      if (lod < 2) scrolls(wall.at(-1.6, 0, 7.6));
    });
    const n = lod === 0 ? 12 : 6;
    canopy(
      out,
      [
        [-9139.5, arch(2453.5, 2472.5, 92.6, 95.4, n)],
        [-9136, arch(2447.5, 2477.5, 91.2, 95.9, n)],
        [-9122.4, arch(2447, 2477, 91.4, 96, n)],
      ],
      { skin: teal, soffit: look('panel.metal', [120, 124, 126]), rim: silver, thick: 0.6 },
    );
    for (const [z, dz] of [
      [2450.5, 0.8],
      [2474.5, -0.8],
    ])
      for (const x of [-9136, -9127])
        out.use(silver).tube(
          [
            [x, DECK - 0.4, z + dz],
            [x, 92.4, z],
          ],
          0.32,
          10,
        );
    if (lod < 2) {
      run(out, [-9133, 2453.5], [-9133, 2471.5], (wall, long) => {
        for (const x of [2.5, 9, 15.5]) wall.use(black).box(x, 95, -0.4, 0.14, 4.6, 0.14);
        wall.use(black).box(9.6, 97.1, -0.35, 13, 0.14, 0.14);
        words(wall, 10.4, 98.4, 0, 11.6, 1.9, 'Scotiabank', red);
        words(wall, 12, 96.5, 0, 7.4, 1.7, 'Theatre', red, 'script.bold');
        const s = Array.from({ length: 10 }, (_, i) => [
          2.4 + Math.cos((i * Math.PI) / 5) * 1.5,
          98.6 + Math.sin((i * Math.PI) / 5) * 1.5,
          0.05,
        ]);
        wall.use(look('paint.gloss', red)).face(s);
        for (const [x, r] of [
          [5.2, 0.62],
          [6.9, 0.45],
          [8.1, 0.32],
        ])
          wall.use(look('paint.gloss', [248, 216, 44])).face(
            Array.from({ length: 10 }, (_, i) => {
              const g = Math.PI / 2 + (i * Math.PI) / 5;
              return [x + Math.cos(g) * r * (i % 2 ? 0.45 : 1), 96.6 + Math.sin(g) * r * (i % 2 ? 0.45 : 1), 0.08];
            }),
          );
      });
    }

    mass(
      out,
      [
        [-9138.9, 2546],
        [-9140.4, 2565.6],
        [-9098.5, 2568.6],
        [-9097, 2549.4],
      ],
      80,
      88.3,
      brick,
    );
    if (lod < 2) {
      for (const [x0, x1] of [
        [-9104.5, -9097.5],
        [-9075, -9064.5],
      ])
        glaze(
          out,
          [
            [x0, 82.4, 2569],
            [x1, 82.4, 2569.6],
            [x1, 87, 2552.4],
            [x0, 87, 2551.8],
          ],
          { n: 6, m: 6 },
        );
    }
  },
});
