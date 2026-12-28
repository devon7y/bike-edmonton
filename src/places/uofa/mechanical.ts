// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, seams, sheet, strips } from './facade.ts';

const brick = { surface: 'brick.white', tint: [176, 88, 60], wear: 0.35 };
const dark = { surface: 'panel.metal', tint: [70, 71, 77], wear: 0.15 };
const rib = { surface: 'panel.metal', tint: [38, 38, 42], wear: 0.1 };
const tin = { surface: 'panel.metal', tint: [84, 88, 92], wear: 0.15 };
const concrete = { surface: 'panel.stone', tint: [184, 164, 128], wear: 0.3 };
const line = { surface: 'steel.painted', tint: [44, 44, 48] };
const smoke = { tint: [70, 78, 88], mirror: 0.3, room: 'office' };
const lobby = { tint: [150, 156, 140], mirror: 0.15, room: 'lobby' };

const foot = 72;
const up = (m) => 72.4 + m * 0.89;

function cladding(wall, length, y0, y1, lit = []) {
  clad(wall, dark, length, y0, y1);
  if (wall.lod === 2) return;
  for (const [x, w, y] of lit)
    panel(wall, { x, y, w, h: 1.7, cols: Math.round(w / 1.5), rows: 1, frame: line, glass: smoke, deep: -0.02 });
  seams(wall, rib, 0, length, y0, y1, 1.48, 0.2);
  if (wall.lod === 0)
    for (let y = y0 + 4.1; y < y1 - 1; y += 4.1) wall.use(rib).box(length / 2, y, 0.02, length, 0.1, 0.05, ['back']);
}

export const mechanical = campus({
  id: 'uofa-mechanical-engineering',
  name: 'Mechanical Engineering Building',
  at: [-2440, 1872],
  base: 72.7,
  radius: 50,
  height: 33,
  replaces: [88921],
  stop: [
    [
      [-2482.1, 1852],
      [-2482.9, 1876.4],
      [-2477.2, 1881.7],
      [-2477.3, 1893.1],
      [-2396, 1891.5],
      [-2396.1, 1856],
      [-2423.4, 1851.4],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const low = 81.2;
    side(-2464, 1892.6, -2396, 1892.2, (wall, length) => {
      clad(wall, brick, length, foot, low);
      wall.use(tin).box(length / 2, low - 0.1, 0.15, length, 0.25, 0.4);
    });
    side(-2396, 1892.2, -2396, 1856, (wall, length) => {
      const list =
        lod < 2
          ? [
              ...Array.from({ length: 8 }, (_, i) => ({
                x: 7.2 + i * 1.6,
                y: up(6.8),
                w: 1.1,
                h: 2.2,
                fill: 'fixed',
                frame: line,
                panes: [1, 2],
                sill: false,
                glass: smoke,
              })),
              {
                x: 23,
                y: up(6.8),
                w: 3.2,
                h: 2.2,
                fill: 'fixed',
                frame: line,
                panes: [3, 2],
                sill: false,
                glass: smoke,
              },
              { x: 7, y: 72.8, w: 1.9, h: 2.5, fill: 'doors', frame: rib, sill: false },
            ]
          : [];
      clad(wall, brick, length, foot, low, list);
      wall.use(tin).box(length / 2, low - 0.1, 0.15, length, 0.25, 0.4);
    });
    side(-2396, 1856, -2456, 1851.8, (wall, length) => {
      const list =
        lod < 2
          ? [
              {
                x: 12.5,
                y: up(7),
                w: 4.4,
                h: 2.7,
                fill: 'fixed',
                frame: line,
                panes: [4, 3],
                sill: false,
                glass: smoke,
              },
              { x: 15, y: 72.8, w: 1.4, h: 2.4, fill: 'door', frame: tin, sill: false },
              { x: 20, y: 72.8, w: 2, h: 2.4, fill: 'doors', frame: tin, sill: false },
            ]
          : [];
      clad(wall, brick, length, foot, low, list);
      wall.use(tin).box(length / 2, low - 0.1, 0.15, length, 0.25, 0.4);
    });
    sheet(out, tin, [
      [-2456, low, 1892.7],
      [-2396, low, 1892.4],
      [-2408, 84.6, 1881.2],
      [-2456, 84.6, 1881.2],
    ]);
    sheet(out, tin, [
      [-2456, 84.6, 1863.5],
      [-2408, 84.6, 1863.5],
      [-2396, low, 1855.8],
      [-2456, low, 1851.6],
    ]);
    sheet(out, tin, [
      [-2408, 84.6, 1881.2],
      [-2396, low, 1892.4],
      [-2396, low, 1855.8],
      [-2408, 84.6, 1863.5],
    ]);
    const mid = [
      [-2456, 1881.2],
      [-2431, 1881.2],
      [-2431, 1863.5],
      [-2456, 1863.5],
    ];
    side(...mid[0], ...mid[1], (wall, length) => {
      clad(wall, dark, length, 84, 91.2);
      strips(wall, 0, length, [[86.4, 90.2]], { step: 1.5, frame: line, glass: smoke });
      seams(wall, rib, 0, length, 86.2, 91, 1.5, 0.22);
    });
    side(...mid[2], ...mid[3], (wall, length) => {
      clad(wall, dark, length, 84, 91.2);
      strips(wall, 0, length, [[85.8, 90.4]], { step: 1.5, frame: line, glass: smoke });
    });
    lid(out, mid, 90.9);
    coping(out, mid, 91.2, rib, { drop: 0.3 });
    const w = [
      [-2482, 1892.9],
      [-2456, 1892.7],
      [-2456, 1852],
      [-2482, 1852],
    ];
    side(...w[0], ...w[1], (wall, length) => cladding(wall, length, up(6), 95.5));
    side(...w[1], ...w[2], (wall, length) => cladding(wall, length, 81, 95.5));
    side(...w[2], ...w[3], (wall, length) => cladding(wall, length, up(10.4), 95.5));
    side(...w[3], ...w[0], (wall, length) => cladding(wall, length, up(10.4), 95.5));
    out.use(concrete).face([
      [-2482, up(6), 1880],
      [-2456, up(6), 1880],
      [-2456, up(6), 1892.8],
      [-2482, up(6), 1892.8],
    ]);
    out.use(concrete).face([
      [-2482, up(10.4), 1852],
      [-2456, up(10.4), 1852],
      [-2456, up(10.4), 1880],
      [-2482, up(10.4), 1880],
    ]);
    side(-2477.3, 1890.5, -2464, 1890.5, (wall, length) => {
      panel(wall, { x: 0, y: foot, w: length, h: up(6) - foot, cols: 9, rows: 3, frame: line, glass: lobby, deep: 0 });
      if (lod < 2)
        wall
          .at(0, 0, 0.08)
          .use(line)
          .wall(
            4,
            8.4,
            72.7,
            75.6,
            [0, 1].map((i) => ({
              x: 4.1 + i * 2.1,
              y: 72.75,
              w: 2,
              h: 2.4,
              fill: 'doors',
              frame: line,
              glass: { room: 'lobby' },
              panes: [1, 1],
              sill: false,
            })),
          );
    });
    side(-2464, 1890.5, -2464, 1880, (wall, length) => clad(wall, brick, length, foot, up(6)));
    side(-2479.4, 1852.6, -2479.4, 1890.5, (wall, length) => {
      clad(wall, brick, length, foot, up(10.4));
      panel(wall, {
        x: 14.4,
        y: up(5.4),
        w: 8.4,
        h: up(10) - up(5.4),
        cols: 7,
        rows: 3,
        frame: line,
        glass: lobby,
        deep: -0.02,
      });
      panel(wall, {
        x: 20,
        y: foot,
        w: 6.5,
        h: up(5.2) - foot,
        cols: 5,
        rows: 2,
        frame: line,
        glass: lobby,
        deep: -0.02,
      });
      panel(wall, {
        x: 32.4,
        y: foot,
        w: 5.5,
        h: up(5.4) - foot,
        cols: 5,
        rows: 2,
        frame: line,
        glass: lobby,
        deep: -0.02,
      });
      if (lod < 2) {
        wall.use(concrete).box(7, up(4), 1, 14, 1.6, 2.4);
        wall.sign(7.4, up(8.6), 0.05, 12.6, 0.8, {
          text: 'MECHANICAL ENGINEERING',
          board: null,
          ink: [226, 218, 204],
          raised: true,
        });
      }
    });
    side(-2456, 1853.4, -2479.4, 1853.4, (wall, length) => {
      clad(wall, brick, length, foot, up(10.4));
      if (lod < 2) wall.use(concrete).box(length / 2 + 3, up(5.6), 0.8, length - 6, 2.4, 2);
      panel(wall, { x: 8, y: 72.6, w: 12, h: 2.4, cols: 9, rows: 1, frame: line, glass: lobby, deep: -0.05 });
    });
    const t = [
      [-2484.2, 1884.6],
      [-2480, 1884.6],
      [-2480, 1877.8],
      [-2484.2, 1877.8],
    ];
    t.forEach((a, i) =>
      run(out, a, t[(i + 1) % 4], (wall, length) => {
        const [h0, h1] = [i === 1 || i === 2 ? 1 : 0, i === 0 || i === 1 ? 0 : 0];
        clad(wall, concrete, length, foot, 96.4);
        if (lod === 0)
          for (let y = 76.6; y < 96; y += 4.1)
            wall
              .use({ surface: 'panel.stone', tint: [120, 106, 84] })
              .box(length / 2, y, 0.004, length, 0.06, 0.02, ['back']);
      }),
    );
    sheet(out, concrete, [
      [-2484.2, 96.4, 1884.6],
      [-2480, 96.4, 1884.6],
      [-2480, 99.6, 1877.8],
      [-2484.2, 99.6, 1877.8],
    ]);
    out.use(concrete).face([
      [-2480, 96.4, 1877.8],
      [-2484.2, 96.4, 1877.8],
      [-2484.2, 99.6, 1877.8],
      [-2480, 99.6, 1877.8],
    ]);
    out.use(concrete).face(
      [
        [-2484.2, 96.4, 1877.8],
        [-2484.2, 96.4, 1884.6],
        [-2484.2, 99.6, 1877.8],
      ].concat([[-2484.2, 99.6, 1877.8]]),
    );
    out.use(concrete).face(
      [
        [-2480, 96.4, 1884.6],
        [-2480, 96.4, 1877.8],
        [-2480, 99.6, 1877.8],
      ].concat([[-2480, 99.6, 1877.8]]),
    );
    lid(out, w, 95.3, tin);
    const slope = (q) => sheet(out, tin, q);
    slope([
      [-2479.5, 95.5, 1890],
      [-2458.5, 95.5, 1890],
      [-2463, 98.2, 1879.5],
      [-2470, 98.2, 1879.5],
    ]);
    slope([
      [-2458.5, 95.5, 1890],
      [-2458.5, 95.5, 1855],
      [-2465.5, 98.3, 1860],
      [-2465.5, 98.3, 1879.5],
    ]);
    slope([
      [-2458.5, 95.5, 1855],
      [-2479.5, 95.5, 1855],
      [-2472, 98.2, 1862],
      [-2465.5, 98.2, 1862],
    ]);
    for (const [a, b] of [
      [
        [-2465.5, 1879.5],
        [-2465.5, 1860],
      ],
    ])
      run(out, [b[0], b[1]], [a[0], a[1]], (wall, length) => clad(wall, dark, length, 95.3, 98.3));
    const [x0, x1, x2, z0, z1] = [-2431, -2420.5, -2403.4, 1855.6, 1886.6];
    const [h0, h1, h2] = [99.8, 102.8, 96.8];
    side(x0, z1, x2, z1, (wall, length) => {
      cladding(wall, length, 82, h2, [
        [1.4, 7.4, 96],
        [1.4, 7.4, 91.9],
        [1.4, 7.4, 87.4],
        [21, 6, 91.9],
      ]);
      wall.use(dark).face([
        [0, h2, 0],
        [length, h2, 0],
        [x1 - x0, h1, 0],
        [0, h0, 0],
      ]);
      if (lod < 2)
        panel(wall, { x: 18.9, y: 83.5, w: 0.8, h: 14, cols: 1, rows: 8, frame: line, glass: lobby, deep: -0.04 });
    });
    side(x2, z0, x0, z0, (wall, length) => {
      cladding(wall, length, 82, h2, [
        [14, 11, 96],
        [14, 11, 91.9],
        [14, 11, 87.8],
        [1.4, 6, 87.8],
      ]);
      wall.use(dark).face([
        [0, h2, 0],
        [length, h2, 0],
        [length, h0, 0],
        [length - (x1 - x0), h1, 0],
      ]);
      if (lod < 2)
        for (let i = 0; i < 4; i++) {
          wall.use(concrete).box(11.4, 82.6 + i * 4, 0.05, 4.4, 1.2, 0.12, ['back']);
          panel(wall, {
            x: 9.2,
            y: 83.8 + i * 4,
            w: 4.4,
            h: 2.4,
            cols: 4,
            rows: 2,
            frame: line,
            glass: lobby,
            deep: -0.05,
          });
        }
    });
    side(x2, z1, x2, z0, (wall, length) =>
      cladding(wall, length, 82, h2, [
        [0.6, 11, 90.6],
        [13, 9, 90.6],
      ]),
    );
    side(x0, z0, x0, z1, (wall, length) => cladding(wall, length, 84, h0));
    sheet(out, tin, [
      [x0, h0, z1],
      [x1, h1, z1],
      [x1, h1, z0],
      [x0, h0, z0],
    ]);
    sheet(out, tin, [
      [x1, h1, z1],
      [x2, h2, z1],
      [x2, h2, z0],
      [x1, h1, z0],
    ]);
  },
});
