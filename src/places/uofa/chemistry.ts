// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run, seams } from './facade.ts';

const brick = { surface: 'brick.white', tint: [138, 72, 56], wear: 0.5 };
const sand = { surface: 'panel.stone', tint: [190, 170, 134], wear: 0.3 };
const grey = { surface: 'panel.metal', tint: [140, 142, 142], wear: 0.3 };
const seam = { surface: 'panel.metal', tint: [112, 112, 110] };
const cap = { surface: 'panel.metal', tint: [96, 88, 82], wear: 0.2 };
const black = { surface: 'steel.painted', tint: [34, 36, 42] };
const alu = { surface: 'steel.painted', tint: [168, 176, 182] };
const blue = { tint: [112, 142, 164], mirror: 0.3, room: 'office' };
const deep = { tint: [58, 70, 86], mirror: 0.35, room: 'lobby' };
const redPipe = { surface: 'steel.painted', tint: [206, 58, 36] };

const foot = 69.2;
const up = (m) => 70.2 + (m - 0.6) * 1.105;
const wide = (x, w, y0, y1) => ({
  x: x - w / 2,
  y: y0,
  w,
  h: y1 - y0,
  fill: 'fixed',
  frame: alu,
  panes: [2, 1],
  sill: false,
  depth: 0.18,
  glass: { ...blue, blinds: 0.3 },
});
const joints = (wall, length, step, y0, y1) => {
  if (wall.lod === 0)
    for (let x = step; x < length - 0.5; x += step)
      wall.use(alu).box(x, y0, 0.004, 0.07, y1 - y0, 0.02, ['back', 'top', 'bottom']);
};

export const chemistry = campus({
  id: 'uofa-chemistry',
  name: 'Gunning/Lemieux Chemistry Centre',
  at: [-2224, 1907],
  base: 70,
  radius: 72,
  height: 32,
  replaces: [227348],
  stop: [
    [
      [-2245.3, 1972.3],
      [-2220.1, 1972.3],
      [-2220.1, 1958.5],
      [-2205, 1958.5],
      [-2201.9, 1954.5],
      [-2202.2, 1855.4],
      [-2213.9, 1855.4],
      [-2213.9, 1852.1],
      [-2223.2, 1852.1],
      [-2227.8, 1858.8],
      [-2227.8, 1841.1],
      [-2245.7, 1841.3],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, top] = [-2245.5, 94];
    const rows = [
      [up(3), up(4.2)],
      [up(7), up(8.1)],
      [up(11), up(12.2)],
      [up(15), up(16.2)],
      [up(19), up(20.2)],
    ];
    side(w, 1841.2, w, 1972.3, (wall, length) => {
      const xs = [
        ...Array.from({ length: 17 }, (_, i) => 2 + i * 4),
        ...Array.from({ length: 15 }, (_, i) => 74.8 + i * 3.95),
      ].filter((x) => x < length - 1);
      const list = [];
      for (const [a, b] of rows) for (const x of xs) if (a > up(6.4) || x < 48 || x > 82) list.push(wide(x, 2.1, a, b));
      clad(wall, brick, length, foot, top, list);
      joints(wall, length, 4, foot, top);
      for (const [a, b] of rows.slice(1)) if (lod < 2) wall.use(black).louvres(67.6, 72.4, a, b + 0.1, 0.03);
      const low = wall.at(0, 0, 0.4);
      clad(low.at(49, 0, 0), grey, 32, foot, up(6.4));
      seams(low, seam, 49, 81, foot, up(6.4), 1.1);
      if (lod < 2) wall.use(grey).box(65, up(6.4), 0.2, 32, 0.12, 0.5);
    });
    side(-2227.8, 1841.2, w, 1841.2, (wall, length) => {
      clad(wall, brick, length, foot, top);
      joints(wall, length, 6, foot, top);
    });
    side(-2227.8, 1859, -2227.8, 1841.2, (wall, length) =>
      clad(
        wall,
        brick,
        length,
        foot,
        top,
        rows.flatMap(([a, b]) => [4, 8.4, 13].map((x) => wide(x, 2, a, b))),
      ),
    );
    side(w, 1972.3, -2227.8, 1972.3, (wall, length) => {
      clad(wall, brick, length, foot, top);
      joints(wall, length, 6, foot, top);
    });
    side(-2227.8, 1972.3, -2227.8, 1955, (wall, length) =>
      clad(
        wall,
        brick,
        length,
        foot,
        top,
        rows.flatMap(([a, b]) => [4, 8.4, 13].map((x) => wide(x, 2, a, b))),
      ),
    );
    const west = [
      [w, 1972.3],
      [-2227.8, 1972.3],
      [-2227.8, 1841.2],
      [w, 1841.2],
    ];
    lid(out, west, 93.4);
    coping(out, west, top, cap, { drop: 0.6 });
    const e = -2202;
    side(e, 1954.5, e, 1855.4, (wall, length) => {
      const xs = [7, 14.6, 22.2, 29.6, 37, 44.6];
      const list = rows.flatMap(([a, b], i) => [
        ...xs.map((x) => wide(x, 3.3, a, b)),
        ...(i > 1 ? [51.4, 55.6, 59.8] : i ? [52] : []).map((x) => wide(x, 4.1, a, b)),
        ...[67.6, 74, ...(i > 1 ? [80.4, 86.8, 93] : [])].map((x) => wide(x, 3.3, a, b)),
      ]);
      clad(wall, sand, length, foot, up(2.2));
      clad(wall, brick, length, up(2.2), top, list);
      joints(wall, length, 7.4, up(2.2), top);
      for (const x of [0.6, length - 4])
        if (x > 0.6)
          panel(wall, {
            x,
            y: up(10),
            w: 2.4,
            h: up(22.4) - up(10),
            cols: 3,
            rows: 8,
            frame: black,
            glass: deep,
            deep: -0.05,
          });
      if (lod === 2) return;
      wall.use(cap).box(length / 2, top - 1, 0.05, length, 0.7, 0.1, ['back']);
      wall
        .at(0, 0, 0.06)
        .use(black)
        .wall(49.8, 54.8, 70.4, 74.4, [
          { x: 50, y: 70.5, w: 2.2, h: 2.6, fill: 'doors', frame: black, glass: { room: 'lobby' }, sill: false },
          { x: 52.4, y: 70.5, w: 2.2, h: 2.6, fill: 'doors', frame: black, glass: { room: 'lobby' }, sill: false },
        ]);
      wall.use(sand).box(52.3, 74.4, 0.9, 6, 0.4, 1.9);
      if (lod === 0)
        for (const z of [1, 2.6])
          wall.use(alu).railing(
            [
              [55, 71.6, z],
              [74, 70.4, z],
            ],
            1.05,
            'pipe',
          );
    });
    side(e, 1855.4, -2213.9, 1855.4, (wall, length) => clad(wall, brick, length, foot, top));
    side(-2213.9, 1855.4, -2213.9, 1852.1, (wall, length) => clad(wall, brick, length, foot, top));
    side(-2213.9, 1852.1, -2220.4, 1852.1, (wall, length) => {
      clad(wall, brick, length, foot, top);
      panel(wall, {
        x: 0.8,
        y: up(10),
        w: 2.8,
        h: up(23) - up(10),
        cols: 4,
        rows: 8,
        frame: black,
        glass: deep,
        deep: -0.4,
      });
    });
    side(-2220.4, 1958.5, -2205, 1958.5, (wall, length) => {
      clad(wall, brick, length, 78.6, top);
      const back = wall.at(0, 0, -1.6);
      clad(back, brick, length, foot, 78.6);
      wall.use(sand).box(length / 2, 78.3, -0.8, length, 0.32, 1.7);
      joints(wall, length, 4.2, 78.6, top);
      const [a, b] = [6.2, 8.8];
      const bay = wall.at(0, 0, 1.3);
      for (const [f, x, l] of [[bay, a, b - a]])
        panel(f, { x, y: 81.4, w: l, h: 12, cols: 4, rows: 7, frame: black, glass: deep, deep: 0 });
      if (lod < 2) {
        for (const x of [a, b]) wall.use(black).box(x, 81.2, 0.65, 0.12, 12.4, 1.35);
        for (let i = 0; i <= 4; i++) bay.use(black).box(a + ((b - a) * i) / 4, 81.2, 0.06, 0.09, 12.5, 0.14);
        wall.use(sand).box((a + b) / 2, 80.9, 0.65, b - a, 0.3, 1.3);
        wall.use(black).box((a + b) / 2, 93.5, 0.65, b - a + 0.1, 0.2, 1.4);
        wall.use(redPipe).tube(
          [
            [length - 0.2, 81, -0.2],
            [length - 0.2, 79.4, 0.1],
            [length - 0.9, 77.9, 0.1],
            [11.6, 77.7, 0.1],
            [10.7, 76.9, 0.1],
            [10.6, 70, 0.1],
          ],
          0.2,
          lod === 0 ? 10 : 5,
        );
      }
      const box = wall.at(0, 0, 3.6);
      clad(box.at(3.4, 0, 0), grey, 6.8, foot, 78.2);
      seams(box, seam, 3.4, 10.2, foot, 78.2, 0.62, 0.04);
      wall.use(grey).box(6.8, 78.1, 1.8, 6.8, 0.12, 3.6);
      for (const x of [3.42, 10.18]) wall.use(grey).box(x, foot, 1.8, 0.04, 78.2 - foot, 3.58);
    });
    side(-2205, 1958.5, e, 1954.5, (wall, length) => {
      clad(wall, brick, length, 78.6, top);
      clad(wall.at(0, 0, -1), brick, length, foot, 78.6);
    });
    out.use(sand).face([
      [-2205, 78.6, 1956.6],
      [e, 78.6, 1952.8],
      [e, 78.6, 1954.5],
      [-2205, 78.6, 1958.5],
    ]);
    side(-2220.4, 1953, -2220.4, 1958.5, (wall, length) => clad(wall, brick, length, foot, top));
    const east = [
      [-2220.4, 1958.5],
      [-2205, 1958.5],
      [e, 1954.5],
      [e, 1855.4],
      [-2213.9, 1855.4],
      [-2213.9, 1852.1],
      [-2220.4, 1852.1],
    ];
    lid(out, east, 93.5);
    coping(out, east, top, cap, { drop: 0.6 });
    const n = lod === 0 ? 34 : lod === 1 ? 8 : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [1953 - (94 * i) / n, 1953 - (94 * (i + 1)) / n];
      out.glass(
        [
          [-2227.8, 93.4, a],
          [-2221.3, 95.9, a],
          [-2221.3, 95.9, b],
          [-2227.8, 93.4, b],
        ],
        deep,
      );
      if (lod === 0)
        out.use(black).tube(
          [
            [-2227.8, 93.5, a],
            [-2221.3, 96, a],
          ],
          0.07,
          4,
        );
    }
    out.use(cap).box(-2220.8, 93.4, 1906, 1.1, 2.5, 94);
    for (const [z, way] of [
      [1953, 1],
      [1859, -1],
    ])
      run(out, way > 0 ? [-2227.8, z] : [-2220.4, z], way > 0 ? [-2220.4, z] : [-2227.8, z], (wall, length) =>
        panel(wall, { x: 0, y: foot, w: length, h: 24.8, cols: 5, rows: 9, frame: black, glass: deep, deep: 0 }),
      );
    clad(out.at(-2227.8, 0, 1972, 0), brick, 7.7, foot, 79);
    side(-2220.1, 1972, -2220.1, 1958.5, (wall, length) => clad(wall, brick, length, foot, 79));
    lid(
      out,
      [
        [-2227.8, 1972],
        [-2220.1, 1972],
        [-2220.1, 1953],
        [-2227.8, 1953],
      ],
      78.6,
    );
    block(out, brick, -2245.2, -2236, 1885, 1934.5, 93.4, 98);
    block(out, brick, -2238, -2225.8, 1900, 1912.4, 93.4, 101);
    block(out, brick, -2219, -2212, 1900, 1911.6, 93.4, 98.9);
  },
});
