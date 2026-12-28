// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { box, flat, louvre, pane } from './south-kit.ts';

const brick = { surface: 'brick.painted', tint: [118, 76, 66], wear: 0.25 };
const pale = { surface: 'panel.stone', tint: [206, 197, 182], wear: 0.25 };
const joint = { surface: 'paint.matt', tint: [146, 136, 122] };
const brown = { surface: 'steel.painted', tint: [84, 72, 62], wear: 0.15 };
const khaki = { surface: 'panel.metal', tint: [146, 132, 108], wear: 0.15 };
const letter = { surface: 'paint.matt', tint: [58, 48, 40] };
const lamp = { surface: 'paint.gloss', tint: [255, 236, 190] };
const glass = { tint: [118, 132, 140], mirror: 0.5, room: 'hall' };
const door = { tint: [96, 92, 84], mirror: 0.3, room: 'hall' };
const [cx, cz, R] = [-2492.3, 2581.9, 84.4];
const [west, east] = [-0.379, 0.379];
const arc = (t, r = R) => [cx + r * Math.sin(t), cz - r * Math.cos(t)];

function stoneWall(wall, length, y0, y1, bay = 2.6) {
  flat(wall.use(pale), 0, length, y0, y1);
  if (wall.lod > 0) return;
  const n = Math.max(1, Math.round(length / bay));
  for (let i = 1; i < n; i++) flat(wall.use(joint), (length * i) / n - 0.025, (length * i) / n + 0.025, y0, y1, 0.012);
  for (let y = y1 - 3.2; y > y0 + 1; y -= 3.6) flat(wall.use(joint), 0, length, y, y + 0.05, 0.012);
}
const brickWall = (wall, length, y0, y1) => {
  flat(wall.use(brick), 0, length, y0, y1);
  flat(wall.use(pale), 0, length, y1 - 0.18, y1, 0.05);
};

export const jubileeAuditorium = campus({
  id: 'uofa-jubilee-auditorium',
  name: 'Northern Alberta Jubilee Auditorium',
  at: [-2488, 2533],
  base: 73,
  radius: 72,
  height: 35,
  replaces: [88850],
  stop: [
    box(-2520.4, -2437.2, 2484.8, 2506),
    [arc(west), arc(0), arc(east), [-2473.6, 2553], [-2510, 2553]],
    box(-2535.5, -2456.5, 2550, 2574),
    box(-2465.6, -2434.1, 2505, 2526.6),
  ],
  build(out, lod) {
    const base = [
      [-2447.53, 2484.75],
      [-2510.55, 2485.07],
      [-2510.53, 2487.5],
      [-2520.39, 2487.55],
      [-2520.31, 2508],
      [-2437.2, 2508],
      [-2437.18, 2489.71],
      [-2447.5, 2489.68],
    ];
    sides(out, base, (wall, length, i, a, b) => {
      brickWall(wall, length, 71.5, 79.6);
      if (length > 60 && a[1] < 2490) {
        flat(wall.use(pale), 18.1, 32, 73, 77.6, 0.08);
        wall
          .use(letter)
          .sign(25, 76.1, 0.12, 12.2, 0.75, {
            text: 'NORTHERN  ALBERTA  JUBILEE  AUDITORIUM',
            board: null,
            ink: [58, 48, 40],
            raised: 0.04,
          });
        pane(wall, 32, 46, 73.2, 77.4, 1.15, door, { z: 0.06, frame: khaki, bars: lod ? [] : [76], wide: 0.14 });
        flat(wall.use(pale), 46, 50, 73, 77.6, 0.08);
        if (lod === 0)
          for (let k = 0; k < 7; k++)
            flat(wall.use(letter), 47, 47.9 + ((k * 7) % 5) * 0.4, 76.6 - k * 0.32, 76.7 - k * 0.32, 0.1);
        const can = wall.at(35.5, 0, 0);
        can.use(brown).box(0, 77.7, 2.7, 35.4, 0.75, 5.4, ['back']);
        flat(can.use(khaki), -17.7, 17.7, 77.75, 78.35, 5.43);
        if (lod === 0)
          for (let k = 0; k < 60; k++)
            can
              .use(lamp)
              .box(
                -14 + (k % 20) * 1.5 + (Math.floor(k / 20) % 2) * 0.7,
                77.6,
                1 + Math.floor(k / 20) * 1.8,
                0.14,
                0.1,
                0.14,
                ['top'],
              );
      }
      if (Math.abs(a[0] + 2437.2) < 0.1 && Math.abs(length - 5) > 14 && lod < 2)
        flat(wall.use(brown), length - 3.6, length - 1.4, 73.2, 76, 0.05);
    });
    roof(out.use(brick), base, 79.25, { parapet: 0.35 });
    const n = lod === 2 ? 6 : 18;
    const front = Array.from({ length: n + 1 }, (_, k) => arc(west + ((east - west) * k) / n));
    for (let k = 0; k < n; k++) {
      const [a, b] = [front[k + 1], front[k]];
      const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      flat(wall.use(pale), 0, length, 93, 95.6);
      if (lod === 0) flat(wall.use(joint), -0.025, 0.025, 93, 95.6, 0.012);
      flat(wall.use(pale), 0, length, 79, 79.9);
      const [s, e] = [k === n - 1 ? 2.6 : 0, k === 0 ? length - 2.6 : length];
      if (k === n - 1) flat(wall.use(pale), 0, 2.6, 79, 93);
      if (k === 0) flat(wall.use(pale), length - 2.6, length, 79, 93);
      const inner = wall.at(0, 0, -0.75);
      pane(inner, s, e, 79.9, 92, 1.65, glass, {
        frame: brown,
        bars: lod ? [] : [81.9, 85.2, 86.7, 90.3],
        wide: 0.1,
        deep: 0.12,
      });
      if (lod < 2) {
        flat(inner.use(khaki), s, e, 85.2, 86.7, 0.03);
        flat(inner.use(khaki), s, e, 90.9, 92, 0.03);
        flat(inner.use(brown), s, e, 92, 93, 0.02);
        inner.use(brown).face([
          [s, 93, 0],
          [e, 93, 0],
          [e, 93, 0.75],
          [s, 93, 0.75],
        ]);
      }
      if (k % 2 === 1 || lod === 2) wall.use(brown).box(0, 79.6, -0.35, 0.55, 13.4, 0.75, ['bottom', 'top', 'back']);
    }
    const back = [
      [-2510, 2553.2],
      [-2474.4, 2553.2],
    ];
    for (const [a, b] of [
      [front[0], back[0]],
      [back[1], front[n]],
    ]) {
      const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      stoneWall(wall, length, 73, 95.6);
      if (lod < 2) flat(wall.use(brick), 0, length, 73, 79.6, 0.05);
    }
    const crown = [...front, back[1], back[0]];
    roof(out.use(pale), crown, 93.7, { parapet: 1.9 });
    const upper = [
      arc(-0.35, R - 12),
      arc(-0.17, R - 12),
      arc(0, R - 12),
      arc(0.17, R - 12),
      arc(0.35, R - 12),
      [-2475.4, 2553.2],
      [-2509, 2553.2],
    ];
    house(out.use(pale), upper, 93.6, 97.4, 'roof.gravel');
    for (const x of [-2511, -2472.6])
      house(out.use(pale), box(x - 5.5, x + 5.5, 2503.6, 2507.4), 93.6, 97, 'roof.gravel');
    const stage = box(-2510.2, -2475, 2552.8, 2571);
    sides(out, stage, (wall, length, i) => {
      stoneWall(wall, length, 73, 103.6);
      if (i === 2) flat(wall.use(brick), 0.7, length - 0.7, 97.4, 102.9, 0.03);
    });
    roof(out.use(pale), stage, 103, { parapet: 0.6 });
    house(out.use(pale), box(-2501.8, -2482.8, 2556.2, 2567.2), 103, 106.7, 'roof.gravel');
    const wing = [
      [-2465, 2506.4],
      [-2434.04, 2506.4],
      [-2434.09, 2523.51],
      [-2441.94, 2523.48],
      [-2441.95, 2526.7],
      [-2466, 2526.7],
    ];
    sides(out, wing, (wall, length) => {
      brickWall(wall, length, 71.5, 79.6);
      stoneWall(wall, length, 79.6, 85.3);
    });
    roof(out.use(pale), wing, 85, { parapet: 0.3 });
    const lows = [
      [
        [
          [-2520.31, 2502.09],
          [-2528.22, 2504.91],
          [-2532.16, 2493.9],
          [-2540.71, 2496.95],
          [-2531.02, 2524.06],
          [-2520, 2520],
        ],
        78.7,
      ],
      [
        [
          [-2522.25, 2530],
          [-2521.71, 2549.76],
          [-2508, 2549.8],
          [-2508, 2530],
        ],
        79.6,
      ],
      [
        [
          [-2535.72, 2549.5],
          [-2534.59, 2581.79],
          [-2496.08, 2580.43],
          [-2496.44, 2570.35],
          [-2509, 2570],
          [-2509, 2549.5],
        ],
        81,
      ],
      [
        [
          [-2476, 2551.3],
          [-2456.98, 2553.92],
          [-2456.28, 2573.62],
          [-2477.1, 2576.3],
          [-2491, 2576.8],
          [-2491, 2570],
          [-2476, 2570],
        ],
        81.2,
      ],
    ];
    for (const [ring, y] of lows) {
      sides(out, ring, (wall, length) => brickWall(wall, length, 71.5, y));
      roof(out.use(brick), ring, y - 0.3, { parapet: 0.3 });
    }
    for (const [ring, y] of [
      [box(-2471.2, -2459.6, 2551.9, 2566), 88.7],
      [box(-2525.8, -2512.6, 2558.2, 2569.9), 85.7],
    ]) {
      sides(out, ring, (wall, length) => {
        stoneWall(wall, length, 79, y);
        if (length > 12) louvre(wall, 2, 5, y - 2.4, y - 1);
      });
      roof(out.use(pale), ring, y - 0.2, { parapet: 0.3 });
    }
  },
});
