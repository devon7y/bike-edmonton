// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run, seams, sheet, strips } from './facade.ts';

const brick = { surface: 'brick.white', tint: [128, 74, 58], wear: 0.35 };
const ribbed = { surface: 'panel.metal', tint: [196, 204, 202], wear: 0.15 };
const shade = { surface: 'panel.metal', tint: [150, 158, 158], wear: 0.15 };
const pale = { surface: 'panel.metal', tint: [214, 212, 200], wear: 0.15 };
const frame = { surface: 'steel.painted', tint: [198, 204, 204] };
const blue = { tint: [132, 166, 184], mirror: 0.3, room: 'office' };
const house = { tint: [196, 212, 214], mirror: 0.25, room: 'lobby' };

const foot = 69.6;
const up = (m) => 67.5 + 1.1 * m;
const roof = 90;
const rows = [
  [up(6.2), up(7.4)],
  [up(10.9), up(12.1)],
  [up(15.6), up(16.8)],
];

const bands = (wall, length, floors = rows, x0 = 0.4, x1 = length - 0.4) => {
  strips(wall, x0, x1, floors, { step: 1.55, frame, glass: blue, solid: 6, look: pale });
  if (wall.lod === 0)
    for (const y of [up(9), up(13.6), up(18.3)])
      wall.use({ ...brick, tint: [84, 48, 40] }).box(length / 2, y, 0.004, length, 0.07, 0.02, ['back']);
};

function rib(out, x0, x1, z0, z1, y1, y2, slit) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    run(out, a, b, (wall, length) => {
      const [h0, h1] = [a[1] === z0 ? y1 : y2, b[1] === z0 ? y1 : y2];
      wall.use(ribbed).face([
        [0, foot, 0],
        [length, foot, 0],
        [length, h1, 0],
        [0, h0, 0],
      ]);
      seams(wall, shade, 0, length, foot, Math.min(h0, h1), 0.45, 0.1);
      if (slit === i)
        panel(wall, {
          x: length - 1.8,
          y: up(6),
          w: 0.9,
          h: Math.min(h0, h1) - up(6) - 1.4,
          cols: 1,
          rows: 9,
          frame,
          glass: blue,
          deep: -0.09,
        });
    });
  });
  sheet(out, ribbed, [
    [x0, y2, z1],
    [x1, y2, z1],
    [x1, y1, z0],
    [x0, y1, z0],
  ]);
}

function greenhouse(out, x0, x1, z0, z1, y0, eave, ridge) {
  const m = (z0 + z1) / 2;
  const { lod } = out;
  const pane = (q) => out.glass(q, house);
  const n = lod === 0 ? Math.round((x1 - x0) / 2.4) : 1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    pane([
      [a, y0, z1],
      [b, y0, z1],
      [b, eave, z1],
      [a, eave, z1],
    ]);
    pane([
      [b, y0, z0],
      [a, y0, z0],
      [a, eave, z0],
      [b, eave, z0],
    ]);
    pane([
      [a, eave, z1],
      [b, eave, z1],
      [b, ridge, m],
      [a, ridge, m],
    ]);
    pane([
      [b, eave, z0],
      [a, eave, z0],
      [a, ridge, m],
      [b, ridge, m],
    ]);
  }
  pane([
    [x1, y0, z1],
    [x1, y0, z0],
    [x1, eave, z0],
    [x1, ridge, m],
    [x1, eave, z1],
  ]);
  pane([
    [x0, y0, z0],
    [x0, y0, z1],
    [x0, eave, z1],
    [x0, ridge, m],
    [x0, eave, z0],
  ]);
  if (lod === 2) return;
  const bar = out.use(frame);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    bar.tube(
      [
        [x, y0, z1],
        [x, eave, z1],
        [x, ridge, m],
        [x, eave, z0],
        [x, y0, z0],
      ],
      0.06,
      4,
    );
  }
  for (const [y, z] of [
    [eave, z0],
    [eave, z1],
    [ridge, m],
  ])
    bar.tube(
      [
        [x0, y, z],
        [x1, y, z],
      ],
      0.08,
      4,
    );
}

export const agriculture = campus({
  id: 'uofa-agriculture-forestry',
  name: 'Agriculture/Forestry Centre',
  at: [-2448, 2050],
  base: 71,
  radius: 56,
  height: 30,
  replaces: [88910],
  stop: [
    [
      [-2491.6, 2068.5],
      [-2483.1, 2071.3],
      [-2460.7, 2071.6],
      [-2460.8, 2082],
      [-2448.2, 2082.2],
      [-2412.4, 2081.1],
      [-2412.3, 2072.8],
      [-2404.2, 2072.9],
      [-2404, 2059.8],
      [-2410.5, 2054.2],
      [-2416.3, 2054.1],
      [-2416, 2021.2],
      [-2444.6, 2017.6],
      [-2453.4, 2017.5],
      [-2481.5, 2021.6],
      [-2484.4, 2035.2],
      [-2487.8, 2044.8],
      [-2491.3, 2050.4],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    side(-2416.2, 2022, -2444.6, 2022, (wall, length) => {
      clad(wall, brick, length, foot, roof);
      bands(wall, length);
      wall.use(ribbed).box(7.6, 77.5, 1.4, 15.2, 1.4, 2.8);
      if (lod < 2) wall.use(pale).box(7.6, 77.35, 1.4, 15.3, 0.15, 2.9);
    });
    side(-2453.4, 2022, -2481.6, 2022, (wall, length) => {
      clad(wall, brick, length, foot, roof);
      bands(wall, length);
    });
    rib(out, -2453.4, -2444.6, 2017.6, 2031, 98.6, 92, -1);
    side(-2481.6, 2022, -2481.6, 2070.6, (wall, length) => {
      clad(wall, brick, length, foot, roof);
      bands(wall, length, [[up(2.2), up(3.4)], ...rows], 0.4, 22);
      for (let i = 0; i < 2; i++) wall.use(pale).box(2.6 + i * 3.4, foot, 0.02, 2.8, up(3.4) - foot, 0.06, ['back']);
    });
    rib(out, -2484.4, -2481.6, 2031, 2035.3, up(20.6), up(20.6), -1);
    rib(out, -2487.8, -2481.6, 2044.8, 2050.5, up(23.6), up(21), 3);
    rib(out, -2491.4, -2481.6, 2053.6, 2060, up(22.4), up(20.6), 3);
    side(-2484.5, 2050.5, -2484.5, 2053.6, (wall, length) =>
      panel(wall, { x: 0, y: foot, w: length, h: up(21) - foot, cols: 2, rows: 10, frame, glass: blue, deep: 0 }),
    );
    block(out, brick, -2491.5, -2477, 2060, 2068.4, foot, 80.9);
    side(-2481.6, 2071.4, -2416.2, 2071.4, (wall, length) => {
      clad(wall, brick, length, foot, up(16.2));
      bands(wall, length, [
        [up(2.4), up(3.4)],
        [up(6.2), up(7.3)],
        [up(10.9), up(12.1)],
      ]);
      if (lod < 2) wall.use({ surface: 'panel.metal', tint: [104, 150, 112] }).box(9, up(8.6), 0.6, 17, 0.8, 1.2);
    });
    side(-2477.6, 2068, -2420, 2068, (wall, length) => {
      clad(wall, brick, length, up(15.4), roof);
      bands(wall, length, [rows[2]]);
    });
    lid(
      out,
      [
        [-2481.6, 2071.4],
        [-2416.2, 2071.4],
        [-2416.2, 2066],
        [-2481.6, 2066],
      ],
      85.3,
    );
    const [a, b, s, m] = [-2460.8, -2448.2, 2082, 2070.8];
    const yard = [
      [a, s],
      [b, s],
      [b, m],
      [a, m],
    ];
    for (let i = 0; i < 4; i++)
      if (i !== 2)
        run(out, yard[i], yard[(i + 1) % 4], (wall, length) => {
          clad(wall, brick, length, foot, up(5.4));
          if (i === 0)
            panel(wall, {
              x: 0,
              y: up(5.4),
              w: length,
              h: up(12) - up(5.4),
              cols: 9,
              rows: 4,
              frame,
              glass: house,
              deep: 0,
            });
          else {
            const [h0, h1] = i === 1 ? [up(12), up(19)] : [up(19), up(12)];
            wall.glass(
              [
                [0, up(5.4), 0],
                [length, up(5.4), 0],
                [length, h1, 0],
                [0, h0, 0],
              ],
              house,
            );
            if (lod < 2)
              for (let k = 0; k <= 6; k++)
                wall.use(frame).tube(
                  [
                    [(length * k) / 6, up(5.4), 0.03],
                    [(length * k) / 6, h0 + ((h1 - h0) * k) / 6, 0.03],
                  ],
                  0.05,
                  4,
                );
          }
        });
    sheet(out, ribbed, [
      [a, up(12), s],
      [b, up(12), s],
      [b, up(19), m],
      [a, up(19), m],
    ]);
    side(-2448.2, 2081, -2412.4, 2081, (wall, length) => {
      clad(wall, brick, length, foot, up(6));
      if (lod < 2) {
        for (let i = 0; i <= 10; i++) wall.use(pale).box((length * i) / 10, up(6), -0.4, 0.2, 2.6, 0.2);
        for (const z of [-0.4, -2.2, -4]) wall.use(pale).box(length / 2, up(8.3), z, length, 0.25, 0.14);
        if (lod === 0)
          for (let i = 0; i <= 30; i++) wall.use(pale).box((length * i) / 30, up(8.5), -2.2, 0.1, 0.2, 4.4);
      }
    });
    side(-2412.4, 2081, -2412.4, 2072.8, (wall, length) => clad(wall, brick, length, foot, up(6)));
    lid(
      out,
      [
        [-2448.2, 2081],
        [-2412.4, 2081],
        [-2412.4, 2071],
        [-2448.2, 2071],
      ],
      up(6),
      'roof.green',
    );
    side(-2416.2, 2071.4, -2416.2, 2022, (wall, length) => {
      clad(wall, brick, length, foot, roof);
      bands(wall, length, rows, 20, length - 0.4);
    });
    rib(out, -2416.2, -2404.2, 2064, 2072.8, up(24.4), up(20.8), 1);
    rib(out, -2416.2, -2406, 2054.1, 2060, up(23.6), up(21), 1);
    side(-2409.6, 2064, -2409.6, 2060, (wall, length) => {
      panel(wall, { x: 0, y: foot, w: length, h: up(20.6) - foot, cols: 3, rows: 10, frame, glass: blue, deep: 0 });
      if (lod < 2)
        for (const y of [up(8.6), up(12.6), up(16.6)])
          wall.use(ribbed).box(length / 2, y, 0.03, length, 1.3, 0.06, ['back']);
    });
    rib(out, -2416.2, -2413.6, 2031, 2036, up(20.4), up(20), -1);
    const ring = [
      [-2481.6, 2068],
      [-2416.2, 2068],
      [-2416.2, 2022],
      [-2481.6, 2022],
    ];
    lid(out, ring, 89.6);
    coping(out, ring, roof, pale, { drop: 0.4, wide: 0.3 });
    greenhouse(out, -2479.5, -2455, 2023.4, 2037, 89.6, 92.6, 96.8);
    greenhouse(out, -2443, -2419, 2023.4, 2037, 89.6, 92.6, 96.8);
    greenhouse(out, -2443, -2419, 2041, 2050.5, 89.6, 92.4, 95.2);
    greenhouse(out, -2443, -2419, 2052, 2065.6, 89.6, 92.6, 97);
    block(out, brick, -2476, -2444.4, 2043, 2053, 89.6, 93.2);
    block(out, brick, -2459, -2449.6, 2031, 2043, 89.6, 93.4);
    side(-2476.2, 2067, -2444.4, 2067, (wall, length) => {
      clad(wall, brick, length, 89.6, 92);
      strips(wall, 0.5, length - 0.5, [[90.2, 91.6]], { step: 1.6, frame, glass: blue });
      if (lod < 2) wall.use({ surface: 'panel.metal', tint: [196, 72, 58] }).box(9.6, 91.7, 0.2, 18, 0.3, 0.5);
    });
    sheet(out, ribbed, [
      [-2476.4, 91.8, 2067.3],
      [-2444.2, 91.8, 2067.3],
      [-2444.2, 97, 2058.6],
      [-2476.4, 97, 2058.6],
    ]);
    sheet(out, ribbed, [
      [-2476.4, 97, 2058.6],
      [-2444.2, 97, 2058.6],
      [-2444.2, 93.4, 2052.8],
      [-2476.4, 93.4, 2052.8],
    ]);
    for (const [x, way] of [
      [-2476.2, -1],
      [-2444.4, 1],
    ]) {
      const q = [
        [x, 89.6, 2067],
        [x, 89.6, 2053],
        [x, 93.4, 2053],
        [x, 97, 2058.6],
        [x, 91.8, 2067],
      ];
      out.use(brick).face(way > 0 ? q : q.reverse());
    }
  },
});
