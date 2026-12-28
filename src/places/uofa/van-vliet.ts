// @ts-nocheck
import { campus, roof, sides } from './kit.ts';
import { box, flat, pane } from './south-kit.ts';

const brick = { surface: 'brick.painted', tint: [142, 94, 80], wear: 0.25 };
const cream = { surface: 'concrete.precast', tint: [238, 233, 220], wear: 0.3 };
const tan = { surface: 'panel.stone', tint: [204, 188, 164], wear: 0.25 };
const shade = { surface: 'paint.matt', tint: [112, 102, 88] };
const black = { surface: 'paint.matt', tint: [34, 34, 36] };
const white = { surface: 'paint.gloss', tint: [216, 214, 206] };
const dark = { tint: [66, 72, 78], mirror: 0.35, room: 'gym' };
const sash = { tint: [140, 150, 152], mirror: 0.35, room: 'office' };

function skin(wall, length, top, low, from = 73, stone = false) {
  if (stone) {
    flat(wall.use(tan), 0, length, from, top);
    if (wall.lod === 2 || top < 84 || length < 12) return;
    flat(wall.use(shade), 0, length, top - 3.4, top - 1.3, 0.02);
    const n = Math.round(length / (wall.lod ? 1.2 : 0.6));
    for (let k = 0; k <= n; k++)
      flat(
        wall.use(tan),
        Math.max(0, (length * k) / n - 0.14),
        Math.min(length, (length * k) / n + 0.14),
        top - 3.4,
        top - 1.3,
        0.12,
      );
    return;
  }
  flat(wall.use(brick), 0, length, from, top);
  if (wall.lod < 2) flat(wall.use(black), 0, length, top - 0.2, top, 0.05);
  if (!low) {
    const n = Math.max(1, Math.round(length / 7.5));
    if (wall.lod < 2 && length > 12 && top > 80)
      for (let k = 0; k <= n; k++)
        flat(
          wall.use(cream),
          Math.max(0, (length * k) / n - 0.25),
          Math.min(length, (length * k) / n + 0.25),
          from,
          top - 0.2,
          0.05,
        );
    return;
  }
  const n = Math.round(length / 4.6);
  for (let k = 0; k < n; k++) {
    const x = (length * (k + 0.5)) / n;
    pane(wall, x - 1.3, x + 1.3, 76.95, 79.15, 1.3, sash, {
      z: 0.03,
      frame: white,
      bars: wall.lod ? [] : [77.6],
      wide: 0.13,
    });
    if (wall.lod < 2) flat(wall.use(cream), x - 1.4, x + 1.4, 76.75, 76.95, 0.08);
  }
}

export const vanVliet = campus({
  id: 'uofa-van-vliet',
  name: 'Van Vliet Complex',
  at: [-2386, 2275],
  base: 74,
  radius: 100,
  height: 21,
  replaces: [88917],
  stop: [
    box(-2459.6, -2366, 2261.3, 2312.2),
    box(-2368.5, -2313.2, 2265.6, 2320),
    box(-2361.9, -2316.4, 2319, 2341.4),
    box(-2437.3, -2368.2, 2226.4, 2262),
    box(-2399.9, -2368.2, 2210.4, 2227),
    box(-2437.4, -2433.9, 2208.4, 2227),
  ],
  build(out, lod) {
    const blocks = [
      [
        [
          [-2459.6, 2261.3],
          [-2437.1, 2261.3],
          [-2437.1, 2239.9],
          [-2376.2, 2239.9],
          [-2376.2, 2255.2],
          [-2417.8, 2255.2],
          [-2417.8, 2312.1],
          [-2459.6, 2312.1],
        ],
        82.4,
        false,
      ],
      [box(-2417.8, -2376.3, 2255.2, 2312.3), 88.4, false],
      [box(-2368.4, -2313.4, 2287.4, 2320), 88.1, false],
      [box(-2362.7, -2318.9, 2265.6, 2287.4), 83.1, true],
      [box(-2359, -2316.5, 2319.9, 2341.4), 83.1, true],
      [box(-2361.9, -2358.4, 2319.9, 2341.5), 93.4, false],
      [box(-2433.9, -2376.6, 2226.5, 2239.9), 81.05, true],
      [box(-2399.9, -2376.6, 2210.4, 2226.5), 80.2, true],
      [box(-2376.6, -2368.2, 2210.4, 2255), 83.6, false],
      [box(-2437.4, -2433.9, 2208.4, 2239.9), 78.1, false],
      [box(-2403.5, -2386.4, 2239.3, 2255), 85.5, false],
      [box(-2368, -2357.3, 2254.1, 2265.6), 86, false],
    ];
    for (const [ring, top, low] of blocks) {
      const stone = top > 82.6 && top !== 83.6 && top !== 85.5;
      sides(out, ring, (wall, length) => skin(wall, length, top, low, top > 90 ? 82 : 72.5, stone));
      roof(out.use(stone ? tan : brick), ring, top - 0.3, { parapet: 0.3 });
    }
    const [a, b] = [-2376.4, -2366];
    const ridge = [
      [2254.2, 90.8],
      [2275, 93.7],
      [2292, 93.7],
      [2315.6, 90.8],
    ];
    for (const [x, s] of [
      [a, 1],
      [b, -1],
    ]) {
      const line = ridge.map(([z, y]) => [x, y, z]);
      const foot = [
        [x, 72.5, 2315.6],
        [x, 72.5, 2254.2],
      ];
      const face = [...line, ...foot];
      out.use(tan).face(s > 0 ? face.reverse() : face);
    }
    for (let i = 0; i < 3; i++) {
      const [[z, y], [z2, y2]] = [ridge[i], ridge[i + 1]];
      out.use('roof.gravel').face([
        [a, y2, z2],
        [b, y2, z2],
        [b, y, z],
        [a, y, z],
      ]);
    }
    out.use(tan).face([
      [a, 72.5, 2315.6],
      [b, 72.5, 2315.6],
      [b, 90.8, 2315.6],
      [a, 90.8, 2315.6],
    ]);
    out.use(tan).face([
      [b, 72.5, 2254.2],
      [a, 72.5, 2254.2],
      [a, 90.8, 2254.2],
      [b, 90.8, 2254.2],
    ]);
    const north = out.at(-2399.9, 0, 2226.4, Math.PI);
    flat(north.use(cream), 23.7, 34, 73.4, 79.05, 0.04);
    flat(north.use(black), 24.9, 30.5, 76.2, 77.4, 0.3);
    flat(north.use(black), 24.9, 30.5, 73.4, 76.2, 0.08);
    pane(north, 25.2, 30.2, 73.8, 76.1, 1, dark, { z: 0.12, frame: black });
    if (lod < 2) {
      north.use(black).box(27.7, 76.2, 0.17, 5.6, 1.2, 0.26, ['front', 'back']);
      north
        .use(white)
        .sign(27.7, 76.98, 0.33, 4.1, 0.42, { text: 'VAN VLIET COMPLEX', board: null, ink: [232, 232, 228] });
      north
        .use(white)
        .sign(27.7, 76.5, 0.33, 2.7, 0.32, { text: 'Clare Drake Arena', board: null, ink: [232, 232, 228] });
    }
    if (lod === 0)
      for (const h of [78.5, 78.95])
        out.use(white).tube(
          [
            [-2437.1, h, 2208.6],
            [-2434.1, h, 2208.6],
            [-2434.1, h, 2226.4],
          ],
          0.035,
          5,
        );
    if (lod === 0)
      for (let z = 2208.6; z < 2226.5; z += 1.6)
        out.use(white).tube(
          [
            [-2434.1, 78, z],
            [-2434.1, 78.95, z],
          ],
          0.03,
          4,
        );
  },
});
