// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run } from './facade.ts';
import {
  aqua,
  badge,
  buff,
  crown,
  cool,
  door,
  doors,
  eave,
  granite,
  light,
  mint,
  pale,
  red,
  storeys,
} from './engineering-kit.ts';

const foot = 70.8;
const up = (m) => 71.5 + (m - 2) * 1.11;
const top = up(30.6);

export const ecerf = campus({
  id: 'uofa-ecerf',
  name: 'Electrical and Computer Engineering Research Facility',
  at: [-2579, 1912],
  base: 71.5,
  radius: 42,
  height: 38,
  replaces: [88899],
  stop: [
    [
      [-2599.1, 1946.1],
      [-2559.2, 1946.2],
      [-2558.4, 1877.3],
      [-2594, 1877.5],
      [-2594, 1906.8],
      [-2599.3, 1906.9],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    side(-2599.2, 1946.2, -2594.3, 1946.2, (wall, length) => {
      clad(wall, buff, length, foot, up(8));
      storeys(wall, length, up(8), up(29), 6, { cols: 3, bands: 0.25 });
      clad(wall, pale, length, up(29), top);
    });
    side(-2594.3, 1946.2, -2590.2, 1946.2, (wall, length) => {
      clad(
        wall,
        buff,
        length,
        foot,
        up(6),
        lod < 2 ? [{ x: 0.6, y: 71.5, w: 2.9, h: 2.8, fill: 'louvre', sill: false }] : [],
      );
      clad(
        wall,
        granite,
        length,
        up(6),
        top,
        aqua(
          [2.05],
          1.35,
          [7.9, 11.7, 15.5, 19.2, 23].map((m) => [up(m), up(m + 1.35)]),
          [1, 1],
        ),
      );
      badge(wall, 2.05, up(28.1), 1.1);
    });
    side(-2590.2, 1946.2, -2567.6, 1946.2, (wall, length) => {
      clad(wall, red, length, foot, up(7.4));
      panel(wall, {
        x: 0,
        y: up(7.4),
        w: length,
        h: up(9.2) - up(7.4),
        cols: 12,
        rows: 1,
        frame: light,
        glass: mint,
        deep: 0.05,
      });
      clad(
        wall,
        buff,
        length,
        up(9.2),
        up(26.6),
        aqua([2.9, 6.7, 12.1, 15.9, 21], 2.9, [
          [up(11.1), up(12.9)],
          [up(14.8), up(16.8)],
          [up(18.6), up(20.6)],
          [up(22.4), up(24.4)],
        ]),
      );
      crown(wall, length, up(26.6), top);
    });
    const tower = [
      [-2567.6, 1946.6],
      [-2558.8, 1946.6],
      [-2558.8, 1936],
      [-2567.6, 1936],
    ];
    tower.forEach((a, i) =>
      run(out, a, tower[(i + 1) % 4], (wall, length) => {
        clad(wall, red, length, i < 1 || i === 3 ? foot : 82, 108.6);
        if (lod === 0)
          for (const y of [up(10), up(15), up(20), up(25)])
            wall.use(pale).box(length / 2, y, 0.01, length, 0.06, 0.03, ['back']);
      }),
    );
    lid(out, tower, 108.3);
    side(-2599.2, 1924, -2599.2, 1946.2, (wall, length) => {
      clad(wall, buff, 10.6, foot, top);
      badge(wall, 3.2, up(28.2), 1.15);
      panel(wall, { x: 0.6, y: up(9), w: 5, h: 1, cols: 5, rows: 1, frame: light, glass: mint, deep: -0.03 });
      const rest = wall.at(10.6, 0, 0);
      clad(rest, granite, length - 10.6, foot, up(7.8));
      storeys(rest, length - 10.6, up(7.8), up(29.3), 6, { cols: 9, bands: 0.28 });
      clad(rest, pale, length - 10.6, up(29.3), top);
      if (lod < 2) wall.use(eave).box(length / 2, top, 0.4, length, 0.35, 0.9);
    });
    side(-2582, 1924, -2599.2, 1924, (wall, length) =>
      clad(
        wall,
        buff,
        length,
        foot,
        top,
        aqua(
          [length - 4],
          1.8,
          [
            [up(12), up(13.6)],
            [up(15.8), up(17.4)],
            [up(19.6), up(21.2)],
            [up(23.4), up(25)],
          ],
          [2, 2],
        ),
      ),
    );
    side(-2582, 1877.4, -2582, 1924, (wall, length) => {
      clad(
        wall,
        buff,
        length,
        77,
        up(28.4),
        aqua([2.9, 6.7, 11.4, 17.3, 21.1, 25.8, 31.7, 35.5, 40.2, 45], 2.7, [
          [up(14.6), up(16.6)],
          [up(18), up(20)],
          [up(21.6), up(23.4)],
          [up(25.2), up(26.9)],
        ]),
      );
      crown(wall, length, up(28.4) - 0.6, top);
    });
    side(-2592.9, 1889, -2592.9, 1924, (wall, length) => {
      storeys(wall, length, foot, up(20), 5, {
        cols: 24,
        bands: 0.34,
        look: { surface: 'panel.metal', tint: [112, 140, 136] },
      });
      storeys(wall, length, up(20), 92, 1, { cols: 24, bands: 0.5, look: pale });
      if (lod < 2) for (const x of [9, 17.7, 26.2]) wall.use(light).box(x, foot, 0.12, 0.35, 92 - foot, 0.3, ['back']);
    });
    side(-2582, 1889, -2592.9, 1889, (wall, length) => storeys(wall, length, foot, 92, 6, { cols: 7, bands: 0.3 }));
    lid(
      out,
      [
        [-2592.9, 1924],
        [-2582, 1924],
        [-2582, 1889],
        [-2592.9, 1889],
      ],
      91,
    );
    coping(
      out,
      [
        [-2592.9, 1924],
        [-2582, 1924],
        [-2582, 1889],
        [-2592.9, 1889],
      ],
      92,
      pale,
      { drop: 0.9 },
    );
    side(-2596.6, 1886.6, -2596.6, 1906.8, (wall, length) => {
      clad(wall, granite, length, foot, 75.4, aqua([1.6, 7.2, 12.6, 18.2], 1.6, [[72.6, 74.2]], [1, 1]));
      panel(wall, { x: 0, y: 75.4, w: length, h: 2.3, cols: 10, rows: 1, frame: light, glass: cool, deep: 0 });
      if (lod < 2) wall.use(eave).box(length / 2, 77.7, 0.4, length + 0.6, 0.35, 1.2);
    });
    side(-2592.9, 1886.6, -2596.6, 1886.6, (wall, length) => clad(wall, granite, length, foot, 77.7));
    side(-2596.6, 1906.8, -2592.9, 1906.8, (wall, length) => clad(wall, granite, length, foot, 77.7));
    lid(
      out,
      [
        [-2596.6, 1906.8],
        [-2592.9, 1906.8],
        [-2592.9, 1886.6],
        [-2596.6, 1886.6],
      ],
      77.9,
    );
    side(-2594, 1877.4, -2594, 1886.6, (wall, length) => {
      storeys(wall, length, foot, 77.7, 2, { cols: 6, bands: 0.04, glass: door });
      doors(wall, 3.4, 71.4, 2);
      if (lod < 2) wall.use(granite).box(length - 0.4, foot, 1.2, 0.8, 7, 0.9);
    });
    lid(
      out,
      [
        [-2594, 1889],
        [-2582, 1889],
        [-2582, 1877.4],
        [-2594, 1877.4],
      ],
      78,
    );
    side(-2582, 1877.4, -2594, 1877.4, (wall, length) => {
      storeys(wall, length, foot, 77.7, 2, { cols: 8, bands: 0.04, glass: door });
      if (lod < 2) wall.use(eave).box(length / 2, 77.7, 0.5, length + 0.8, 0.35, 1.4);
    });
    side(-2566.2, 1877.4, -2582, 1877.4, (wall, length) => {
      clad(wall, granite, length * 0.47, foot, up(12.6), aqua([3.2], 3.6, [[up(10.4), up(11.8)]], [1, 1]));
      storeys(wall, length * 0.53, foot, up(12.2), 3, { x: length * 0.47, cols: 6, bands: 0.06 });
      clad(
        wall,
        buff,
        length,
        up(12.6),
        up(28.4),
        aqua([3.4, 9.2, 13.4], 3, [
          [up(14.6), up(16.4)],
          [up(18), up(19.8)],
          [up(21.6), up(23.4)],
          [up(25.2), up(26.9)],
        ]),
      );
      crown(wall, length, up(28.4) - 0.6, top);
    });
    const n = lod === 0 ? 8 : lod === 1 ? 4 : 2;
    const bow = Array.from({ length: n + 1 }, (_, i) => {
      const t = -1 + (2 * i) / n;
      return [-2561.6 - 4 * t, 1877.6 - 1.1 * (1 - t * t)];
    });
    for (let i = 0; i < n; i++)
      run(out, bow[i], bow[i + 1], (wall, length) =>
        storeys(wall, length, foot, up(29.2), 8, { cols: 1, bands: 0.06, glass: cool }),
      );
    for (const x of [-2557.2, -2566]) out.use(red).box(x, foot, 1877.6, 0.8, top - foot, 1.8);
    const roof = [
      [-2599.2, 1946.2],
      [-2567.6, 1946.2],
      [-2567.6, 1936],
      [-2559, 1936],
      [-2559, 1877.6],
      [-2582, 1877.4],
      [-2582, 1924],
      [-2599.2, 1924],
    ];
    lid(out, roof, 102.9);
    coping(out, roof, top, eave, { drop: 0.5 });
    side(-2559, 1936, -2559, 1920, (wall, length) => clad(wall, buff, length, 99, top));
    side(-2559, 1901, -2559, 1877.6, (wall, length) => clad(wall, buff, length, 82, top));
    block(out, pale, -2588, -2580, 1934.8, 1940.2, 102.8, 104.7);
  },
});
