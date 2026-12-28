// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run } from './facade.ts';
import {
  aqua,
  badge,
  buff,
  cool,
  crown,
  door,
  eave,
  granite,
  light,
  mint,
  pale,
  red,
  slate,
  storeys,
} from './engineering-kit.ts';

const foot = 71;
const up = (m) => 72 + (m - 2) * 1.086;
const top = up(30);
const rows = [
  [up(11.4), up(13.4)],
  [up(15.3), up(17.6)],
  [up(19.4), up(21.2)],
  [up(23.1), up(24.9)],
];

function bridge(out, a, b, width, y0, y1, y2, base = red) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(-(b[1] - a[1]) / l) * (width / 2), ((b[0] - a[0]) / l) * (width / 2)];
  const [p, q, r, s] = [
    [a[0] + nx, a[1] + nz],
    [b[0] + nx, b[1] + nz],
    [b[0] - nx, b[1] - nz],
    [a[0] - nx, a[1] - nz],
  ];
  for (const [u, v] of [
    [p, q],
    [r, s],
  ])
    run(out, u, v, (wall, length) => {
      clad(wall, base, length, y0, y1);
      panel(wall, {
        x: 0,
        y: y1,
        w: length,
        h: y2 - y1,
        cols: Math.max(1, Math.round(length / 1.6)),
        rows: 2,
        frame: light,
        glass: { ...mint, room: 'lobby' },
        deep: 0,
      });
      if (out.lod < 2) wall.use(pale).box(length / 2, y2, 0, length, 0.35, 0.4);
    });
  lid(out, [p, q, r, s], y2 + 0.3);
  out.use(slate).face([p, q, r, s].map(([x, z]) => [x, y0, z]).reverse());
}

function vestibule(wall, length, bays) {
  const y = 72.53;
  const panels = bays.map(([x, pairs]) => ({
    x,
    y,
    w: 1.6 + 2.2 * pairs,
    h: 5.15,
    cols: pairs * 2 + 2,
    rows: 2,
    frame: light,
    glass: { ...door, mirror: 0.24 },
    deep: 0.16,
  }));
  clad(wall, red, length, foot, up(8), [], panels);
  if (wall.lod === 2) return;
  const trim = wall.use(light);
  for (const { x, w, cols } of panels) {
    const step = w / cols;
    trim.box(x + w / 2, y - 0.12, 0, w, 0.13, 0.41);
    trim.box(x + w / 2, y + 2.47, -0.065, w, 0.14, 0.14);
    trim.box(x + w / 2, y + 3.36, -0.075, w, 0.08, 0.12);
    for (let i = 1; i < cols - 1; i++) {
      const start = x + step * i;
      trim.box(start, y, -0.055, 0.085, 2.48, 0.16);
      trim.box(start + step / 2, y, -0.06, step, 0.18, 0.14);
      trim.box(start + step / 2, y + 0.94, -0.06, step, 0.09, 0.14);
      if (!wall.lod) {
        const grip = start + (i % 2 ? step - 0.12 : 0.12);
        wall.use('steel.galvanised').tube(
          [
            [grip, 0.84 + y, -0.1],
            [grip, 0.84 + y, 0.09],
            [grip, 1.43 + y, 0.09],
            [grip, 1.43 + y, -0.1],
          ],
          0.022,
          6,
        );
        wall.use(slate).box(start + step / 2, y + 1.49, -0.08, 0.24, 0.16, 0.03);
      }
    }
    trim.box(x + w - step, y, -0.055, 0.085, 2.48, 0.16);
  }
}

export const etlc = campus({
  id: 'uofa-etlc',
  name: 'Engineering Teaching and Learning Complex',
  at: [-2522, 1912],
  base: 72,
  radius: 58,
  height: 37,
  replaces: [88902, 88908],
  stop: [
    [
      [-2559, 1877],
      [-2513.6, 1876],
      [-2493.4, 1878.5],
      [-2493.4, 1890],
      [-2487.3, 1890.1],
      [-2487.3, 1902],
      [-2483, 1905.5],
      [-2487.8, 1911],
      [-2487.8, 1917.4],
      [-2493.2, 1917.4],
      [-2493.2, 1944.8],
      [-2513.5, 1947.3],
      [-2559, 1946.4],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    side(-2557, 1947, -2513.5, 1947.3, (wall, length) => {
      const holes =
        lod < 2
          ? [6, 12.7, 19.2].map((x) => ({ x, y: 72.2, w: 5.4, h: 4.2, fill: 'none', depth: 1.6, sill: false }))
          : [];
      clad(wall, red, length, foot, 78.8, holes);
      storeys(wall, length, 78.8, 82.8, 1, { cols: 29, bands: 0.06 });
      clad(wall, pale, length, 82.8, 83.7);
      if (lod < 2) wall.use(eave).box(length / 2, 83.6, 0.3, length, 0.25, 0.9);
    });
    side(-2513.5, 1947.3, -2513.5, 1944.8, (wall, length) => clad(wall, red, length, foot, 83.7));
    side(-2513.5, 1944.8, -2493.2, 1944.8, (wall, length) => {
      clad(wall, red, length, foot, 78.8, [
        {
          x: length - 3.4,
          y: 74.5,
          w: 1.1,
          h: 1.6,
          fill: 'fixed',
          frame: light,
          panes: [1, 1],
          sill: false,
          glass: mint,
        },
      ]);
      storeys(wall, length, 78.8, 82.8, 1, { cols: 13, bands: 0.06 });
      clad(wall, pale, length, 82.8, 83.7);
      if (lod < 2) wall.use(eave).box(length / 2, 83.6, 0.3, length, 0.25, 0.9);
    });
    if (lod < 2)
      for (const [x0, way] of [
        [-2527, 1],
        [-2497, -1],
      ]) {
        const z = 1949.2;
        const n = 12;
        for (let i = 0; i < n; i++) {
          const x = x0 + way * (i * 0.95 + 0.5);
          const y = 78.8 - (i * 6.6) / n;
          out.use(red).box(x, foot, z + 0.95, 0.98, y + 1 - foot, 0.25);
          if (lod === 0) out.use({ surface: 'panel.stone', tint: [150, 148, 142] }).box(x, y - 1.2, z, 0.98, 1.2, 1.7);
        }
        out.use(red).box(x0 - way * 1.2, foot, z, 2.2, 8.7, 2.2);
      }
    side(-2493.2, 1944.8, -2493.2, 1933, (wall, length) => {
      clad(wall, red, length, foot, 79.5);
      storeys(wall, 4, 79.5, 82.8, 1, { cols: 3, bands: 0 });
      clad(wall.at(4, 0, 0), red, length - 4, 79.5, 82.8);
      clad(wall, pale, length, 82.8, 83.7);
      if (lod < 2) for (let i = 0; i < 6; i++) wall.vines(2.5 + i * 1.6, 3.7 + i * 1.6, foot + 1, 83 - (i % 3), 0.6, 1);
    });
    lid(
      out,
      [
        [-2557, 1947],
        [-2513.5, 1947.3],
        [-2513.5, 1944.8],
        [-2493.2, 1944.8],
        [-2493.2, 1933],
        [-2557, 1933],
      ],
      83.1,
    );
    side(-2531.5, 1933, -2493.2, 1933, (wall, length) => {
      clad(wall, buff, length, 83, up(26.3), aqua([4.5, 12.8, 16.9, 22.8, 26.9, 35.3], 3.1, rows.slice(1)));
      crown(wall, length, up(26.3), top);
      if (lod < 2)
        wall.sign(length - 3.2, up(25.4), 0.06, 3, 0.8, {
          text: 'ETLC',
          board: null,
          ink: [214, 214, 206],
          raised: true,
        });
    });
    side(-2546.5, 1933, -2531.5, 1933, (wall, length) =>
      clad(
        wall,
        red,
        length,
        83,
        top,
        aqua(
          [6],
          1.9,
          [
            [up(18), up(19.6)],
            [up(21.9), up(23.5)],
            [up(25.7), up(27.3)],
          ],
          [2, 2],
        ),
      ),
    );
    side(-2557, 1941.6, -2546.5, 1933, (wall, length) => {
      storeys(wall, length, 83, up(28.8), 4, { glass: cool, bands: 0.05 });
      clad(wall, pale, length, up(28.8), up(29.3));
      if (lod < 2) wall.use(red).box(length - 3.4, 83, 0.1, 0.9, up(29.3) - 83, 0.9);
    });
    lid(
      out,
      [
        [-2557, 1941.6],
        [-2546.5, 1933],
        [-2546.5, 1924],
        [-2557, 1924],
      ],
      100.6,
    );
    side(-2493.2, 1933, -2493.2, 1917.4, (wall, length) => {
      clad(wall, red, length, foot, up(10.4));
      clad(wall, buff, length, up(10.4), up(26.6), aqua([4.2], 2.9, rows.slice(1)));
      crown(wall, length, up(26.6), top);
      if (lod < 2) {
        wall.sign(2.9, up(25.6), 0.06, 3, 0.8, { text: 'ETLC', board: null, ink: [214, 214, 206], raised: true });
        wall.sign(5.4, up(9), 0.06, 8.4, 0.62, {
          text: 'MAIER LEARNING CENTRE',
          board: null,
          ink: [206, 206, 200],
          raised: true,
        });
      }
    });
    side(-2493.2, 1917.4, -2484.2, 1906.8, (wall, length) => {
      storeys(wall, length, up(10.4), up(28.2), 5, {
        cols: 11,
        bands: 0.3,
        look: { surface: 'panel.metal', tint: [120, 158, 152] },
      });
      clad(wall, pale, length, up(28.2), top);
      if (lod < 2) wall.use(eave).box(length / 2, top, 0.5, length + 1, 0.35, 1.1);
      clad(wall, red, length, up(7.8), up(10.4));
    });
    out.use(pale).face([
      [-2493.2, up(7.8), 1917.4],
      [-2493.2, up(7.8), 1905.5],
      [-2484.2, up(7.8), 1905.5],
      [-2484.2, up(7.8), 1906.8],
    ]);
    side(-2493.2, 1917.4, -2487.8, 1917.4, (wall, length) => vestibule(wall, length, [[0.8, 1]]));
    side(-2487.8, 1917.4, -2487.8, 1905.4, (wall, length) => {
      vestibule(wall, length, [
        [0.8, 2],
        [7.6, 1],
      ]);
      if (lod === 2) return;
      wall.use(slate).box(3.8, 76, 1.3, 6.4, 0.2, 2.6);
      wall.use(eave).box(3.8, 75.9, 2.57, 6.45, 0.34, 0.14);
      for (const x of [0.9, 6.7])
        wall.use(slate).tube(
          [
            [x, 77.6, 0],
            [x, 76.2, 2.4],
          ],
          0.05,
          6,
        );
      if (!lod) {
        for (let i = 0; i <= 6; i++) {
          wall.use(slate).box(0.8 + i, 75.88, 1.25, 0.085, 0.12, 2.5);
          if (i % 2) wall.use(light).box(1.3 + i, 75.96, 1.45, 0.24, 0.04, 0.24);
        }
        wall.sign(3.8, 76.07, 2.65, 5.8, 0.19, {
          text: 'Engineering Teaching and Learning Complex',
          board: null,
          ink: [236, 234, 219],
        });
      }
    });
    lid(
      out,
      [
        [-2493.2, 1917.4],
        [-2487.8, 1917.4],
        [-2487.8, 1905.4],
        [-2493.2, 1905.4],
      ],
      up(8),
      red,
    );
    const blade = [
      [-2484.6, 1907.4],
      [-2482.2, 1905.4],
      [-2482.2, 1904.6],
      [-2490, 1904.6],
      [-2490, 1906],
    ];
    for (let i = 0; i < 5; i++)
      run(out, blade[i], blade[(i + 1) % 5], (wall, length) => clad(wall, granite, length, foot, up(30.5)));
    lid(out, blade, up(30.5), granite);
    side(-2488.5, 1904.8, -2488.5, 1901.6, (wall, length) =>
      storeys(wall, length, foot, top - 0.8, 7, { cols: 2, bands: 0.2 }),
    );
    side(-2487.3, 1901.6, -2487.3, 1890.6, (wall, length) => {
      clad(
        wall,
        red,
        length,
        foot,
        top,
        aqua(
          [8.4],
          1.7,
          [
            [up(18), up(19.6)],
            [up(21.9), up(23.5)],
            [up(25.7), up(27.3)],
          ],
          [2, 2],
        ),
      );
      badge(wall, 8.3, up(28.7), 1.1);
    });
    side(-2488.5, 1901.6, -2487.3, 1901.6, (wall, length) => clad(wall, red, length, foot, top));
    side(-2487.3, 1890.6, -2492.6, 1890.6, (wall, length) => {
      clad(wall, red, 0.8, foot, top);
      storeys(wall, length - 0.8, up(1), up(28), 6, { x: 0.8, glass: cool, bands: 0.1 });
      clad(wall, pale, length, up(28), top);
    });
    side(-2492.6, 1890.6, -2532.5, 1890.6, (wall, length) => {
      clad(
        wall,
        buff,
        length,
        78,
        up(25.6),
        aqua([6, 13.3, 17.2, 24.2, 28.1, 34.8], 3.2, [
          [up(10.5), up(12.8)],
          ...rows.slice(1).map(([a, b]) => [a + 0.2, b + 0.4]),
        ]),
      );
      crown(wall, length, up(25.6), top);
      if (lod < 2)
        wall.sign(2.6, up(24), 0.06, 3, 0.8, { text: 'ETLC', board: null, ink: [214, 214, 206], raised: true });
    });
    side(-2532.5, 1890.6, -2547.5, 1890.6, (wall, length) => clad(wall, red, length, 82, top));
    side(-2547.5, 1890.6, -2557, 1882, (wall, length) => {
      storeys(wall, length, 82, up(28.8), 5, { glass: cool, bands: 0.05 });
      clad(wall, pale, length, up(28.8), up(29.3));
      if (lod < 2) wall.use(red).box(3.2, 82, 0.1, 0.9, up(29.3) - 82, 0.9);
    });
    lid(
      out,
      [
        [-2547.5, 1890.6],
        [-2557, 1882],
        [-2557, 1901],
        [-2547.5, 1901],
      ],
      100.6,
    );
    const north = [
      [-2502, 1890.6],
      [-2502, 1876.8],
      [-2513.6, 1876.4],
      [-2558.5, 1877.2],
    ];
    side(-2493.4, 1890.4, -2493.4, 1878.5, (wall, length) => clad(wall, red, length, foot, 78.9));
    side(-2493.4, 1878.5, -2502, 1878.5, (wall, length) => {
      clad(wall, red, length, foot, 78.9);
      if (lod < 2)
        wall.sign(4.6, 77.6, 0.06, 7, 0.55, {
          text: 'MAIER LEARNING CENTRE',
          board: null,
          ink: [206, 206, 200],
          raised: true,
        });
    });
    lid(
      out,
      [
        [-2493.4, 1890.4],
        [-2493.4, 1878.5],
        [-2502, 1878.5],
        [-2502, 1890.4],
      ],
      78.5,
    );
    side(...north[0], ...north[1], (wall, length) => clad(wall, buff, length, foot, 83.6));
    side(...north[1], ...north[2], (wall, length) => {
      clad(wall, red, length, foot, 78.2);
      clad(wall, buff, length, 78.2, 83.6, aqua([3, 8.6], 1.9, [[78.8, 80.6]], [2, 2]));
    });
    side(...north[2], ...north[3], (wall, length) => {
      clad(wall, red, 8, foot, 83.6);
      const rest = wall.at(8, 0, 0);
      const vents =
        lod < 2
          ? Array.from({ length: 13 }, (_, i) => ({ x: 9 + i * 1.9, y: 73.6, w: 1, h: 1, fill: 'louvre', sill: false }))
          : [];
      clad(rest, granite, length - 8, foot, 75.6, vents);
      clad(rest, red, length - 8, 75.6, 83.6);
      panel(rest, { x: 8, y: 75.7, w: 17, h: 1.1, cols: 12, rows: 1, frame: light, glass: cool, deep: -0.02 });
    });
    lid(out, [...north, [-2558.5, 1890.6]], 83.1);
    const roof = [
      [-2546.5, 1933],
      [-2493.2, 1933],
      [-2493.2, 1917.4],
      [-2484.2, 1906.8],
      [-2488.5, 1904.8],
      [-2487.3, 1901.6],
      [-2487.3, 1890.6],
      [-2547.5, 1890.6],
    ];
    lid(out, roof, 101.7);
    coping(out, roof, top, eave, { drop: 0.6 });
    lid(
      out,
      [
        [-2546.5, 1924],
        [-2547.5, 1901],
        [-2559, 1901],
        [-2559, 1924],
      ],
      101.9,
    );
    block(out, pale, -2530.7, -2494, 1906, 1918.8, 101.5, 104.2);
    block(out, pale, -2558.5, -2543.2, 1900.5, 1921, 100, 104.3);
    block(out, pale, -2541, -2531.2, 1897, 1907.3, 101.5, 106.8);
    block(out, pale, -2539.8, -2531.2, 1917.4, 1926, 101.5, 106.8);
    side(-2558.8, 1946.8, -2557, 1947, (wall, length) => clad(wall, red, length, foot, 83.7));
    bridge(out, [-2485.6, 1903.6], [-2474.4, 1893.1], 4.6, 78, 79.2, 82.7);
    bridge(out, [-2527, 1876.8], [-2527, 1859], 5.2, 75.8, 77.5, 80.7);
    for (const [x, z, a] of [
      [-2480, 1898.4, -0.753],
      [-2527, 1867.5, 1.5708],
    ]) {
      const frame = out.at(x, 0, z, a);
      const h = x > -2500 ? 84.2 : 82;
      for (const e of [-3.4, 3.4]) frame.use(red).box(0, foot, e, 1.6, h - foot, 1.1);
      frame.use(red).box(0, h - 1.2, 0, 1.6, 1.2, 7.9);
    }
  },
});
