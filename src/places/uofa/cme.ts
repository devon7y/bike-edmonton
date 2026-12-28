// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, seams } from './facade.ts';

const brown = { surface: 'brick.white', tint: [136, 100, 78], wear: 0.3 };
const stone = { surface: 'panel.stone', tint: [198, 184, 156], wear: 0.25 };
const joint = { surface: 'panel.stone', tint: [120, 108, 88] };
const cap = { surface: 'panel.metal', tint: [92, 82, 72], wear: 0.2 };
const white = { surface: 'panel.metal', tint: [214, 210, 200], wear: 0.2 };
const dark = { surface: 'steel.painted', tint: [60, 58, 56] };
const pane = { tint: [116, 132, 138], mirror: 0.25, room: 'office', blinds: 0.4 };
const foot = 71.2;

function upright(wall, length, y0, y1, n, edge = 2.2) {
  clad(wall, brown, length, y0, y1);
  for (let i = 0; i < n; i++) {
    const x = n === 1 ? length / 2 : edge + ((length - 2 * edge) * i) / (n - 1);
    const floors = Math.round((y1 - y0 - 3) / 4);
    const h = (y1 - y0 - 3) / floors;
    wall.use(white).face([
      [x - 0.7, y0 + 0.6, 0.02],
      [x + 0.7, y0 + 0.6, 0.02],
      [x + 0.7, y1 - 1.6, 0.02],
      [x - 0.7, y1 - 1.6, 0.02],
    ]);
    if (wall.lod < 2)
      for (let k = 0; k < floors; k++)
        panel(wall, {
          x: x - 0.6,
          y: y0 + 1.4 + k * h,
          w: 1.2,
          h: h - 1.3,
          cols: 1,
          rows: 2,
          frame: dark,
          glass: pane,
          deep: -0.04,
        });
  }
}

function slabs(wall, length, y0, y1) {
  clad(wall, stone, length, y0, y1);
  if (wall.lod > 0) return;
  for (let y = y0 + 2.4, r = 0; y < y1; y += 2.4, r++) {
    wall.use(joint).box(length / 2, y, 0.004, length, 0.05, 0.02, ['back']);
    for (let x = (r % 2) * 1.1 + 1.2; x < length; x += 2.3)
      wall.use(joint).box(x, y - 1.6, 0.004, 0.05, 1.6, 0.02, ['back']);
  }
}

export const cme = campus({
  id: 'uofa-chemical-materials',
  name: 'Chemical Materials Engineering',
  at: [-2550, 1845],
  base: 72,
  radius: 54,
  height: 41,
  replaces: [88905, 88907],
  stop: [
    [
      [-2598.7, 1833.3],
      [-2598.6, 1851.1],
      [-2586.9, 1859],
      [-2526.3, 1858.6],
      [-2501.5, 1852],
      [-2501.3, 1828.9],
      [-2551.7, 1829.2],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const way = [
      [-2501.3, 1835.9],
      [-2501.3, 1839.5],
      [-2464.2, 1836.4],
      [-2462.9, 1851.7],
      [-2458.6, 1851.7],
      [-2460.7, 1833],
      [-2473.7, 1832.9],
    ];
    way.forEach((p, i) =>
      run(out, p, way[(i + 1) % way.length], (wall, length) => {
        clad(wall, dark, length, 78.2, 82.7);
        if (length > 5)
          panel(wall, {
            x: 0.4,
            y: 79.4,
            w: length - 0.8,
            h: 2.1,
            cols: Math.round(length / 1.6),
            rows: 1,
            frame: dark,
            glass: { room: 'office' },
            deep: -0.03,
          });
      }),
    );
    lid(out, way, 82.7);
    out.use(dark).face(way.map(([x, z]) => [x, 78.2, z]).reverse());
    for (const [x, z] of [
      [-2489, 1836.6],
      [-2476, 1835.4],
      [-2462.2, 1843],
    ])
      out.use('concrete').box(x, 71.5, z, 0.7, 6.8, 0.7);
    side(-2598.7, 1839.9, -2598.7, 1851.1, (wall, length) => slabs(wall, length, foot, 108.9));
    side(-2570, 1839.9, -2598.7, 1839.9, (wall, length) => slabs(wall, length, foot, 108.9));
    side(-2598.7, 1851.1, -2570, 1851.1, (wall, length) => upright(wall, length, foot, 108.9, 5, 2.6));
    side(-2570, 1851.1, -2570, 1833.4, (wall, length) => clad(wall, brown, length, 100, 108.9));
    side(-2586.9, 1851, -2586.9, 1859, (wall, length) => slabs(wall, length, foot, 100.4));
    side(-2586.9, 1859, -2541, 1859, (wall, length) => {
      upright(wall, length, foot, 100.4, 9);
      if (lod < 2)
        wall
          .at(0, 0, 0.08)
          .use(dark)
          .wall(39.4, 42.4, 72, 74.8, [
            { x: 39.6, y: 72.1, w: 2.6, h: 2.5, fill: 'doors', frame: dark, glass: { room: 'lobby' }, sill: false },
          ]);
    });
    side(-2541, 1858.7, -2526.3, 1858.7, (wall, length) => upright(wall, length, foot, 104.7, 3));
    side(-2541, 1849.8, -2541, 1858.7, (wall, length) => clad(wall, brown, length, 100, 104.7));
    side(-2526.3, 1858.7, -2526.3, 1849, (wall, length) => clad(wall, brown, length, foot, 104.7));
    side(-2570, 1850, -2546, 1850, (wall, length) => clad(wall, brown, length, 100, 104.7));
    side(-2546, 1850, -2520, 1850, (wall, length) => clad(wall, brown, length, 83, 108.9));
    side(-2546, 1833.4, -2546, 1850, (wall, length) => clad(wall, brown, length, 104.4, 108.9));
    side(-2520, 1850, -2520, 1833.4, (wall, length) => slabs(wall, length, 83, 108.9));
    side(-2526.3, 1852, -2501.4, 1852, (wall, length) => {
      clad(wall, stone, length, foot, 83.4);
      if (lod < 2) seams(wall, joint, 0, length, foot + 0.4, 83, 1.2, 0.12);
    });
    side(-2501.4, 1852, -2501.4, 1829, (wall, length) => {
      clad(wall, stone, length, foot, 83.4);
      if (lod < 2) {
        seams(wall, joint, 0, length, foot + 0.4, 83, 1.2, 0.12);
        panel(wall, { x: 9, y: 76.6, w: 3, h: 3.4, cols: 2, rows: 2, frame: dark, glass: pane, deep: -0.08 });
      }
    });
    const cover = (ring, y, look) => {
      lid(out, ring, y);
      coping(out, ring, y + 0.3, look, { drop: 0.5 });
    };
    cover(
      [
        [-2598.7, 1851.1],
        [-2570, 1851.1],
        [-2570, 1839.9],
        [-2598.7, 1839.9],
      ],
      108.6,
      cap,
    );
    lid(
      out,
      [
        [-2594, 1839.9],
        [-2570, 1839.9],
        [-2570, 1832],
        [-2594, 1832],
      ],
      108.6,
    );
    cover(
      [
        [-2586.9, 1859],
        [-2541, 1859],
        [-2541, 1849.8],
        [-2586.9, 1849.8],
      ],
      100.1,
      cap,
    );
    cover(
      [
        [-2541, 1858.7],
        [-2526.3, 1858.7],
        [-2526.3, 1849.8],
        [-2541, 1849.8],
      ],
      104.4,
      cap,
    );
    lid(
      out,
      [
        [-2570, 1850],
        [-2546, 1850],
        [-2546, 1832],
        [-2570, 1832],
      ],
      104.4,
    );
    cover(
      [
        [-2546, 1850],
        [-2520, 1850],
        [-2520, 1831],
        [-2546, 1831],
      ],
      108.6,
      cap,
    );
    cover(
      [
        [-2526.3, 1852],
        [-2501.4, 1852],
        [-2501.4, 1829],
        [-2526.3, 1829],
      ],
      83.1,
      cap,
    );
    const boxes = [
      [-2564, -2549, 1833, 1838.6, 104.4, 111.5],
      [-2535, -2526, 1841.4, 1847.6, 108.6, 110.4],
      [-2520, -2511.8, 1839, 1849, 83.1, 85.6],
    ];
    for (const [a, b, c, d, y0, y1] of boxes) {
      const ring = [
        [a, d],
        [b, d],
        [b, c],
        [a, c],
      ];
      ring.forEach((p, i) => run(out, p, ring[(i + 1) % 4], (wall, length) => clad(wall, white, length, y0, y1)));
      lid(out, ring, y1);
    }
  },
});
