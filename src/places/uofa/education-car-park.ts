// @ts-nocheck
import { campus, sides } from './kit.ts';
import { box, flat, soffit } from './south-kit.ts';

const rough = { surface: 'concrete', tint: [128, 112, 98], wear: 0.4 };
const rail = { surface: 'concrete.precast', tint: [186, 170, 136], wear: 0.25 };
const deck = { surface: 'concrete', tint: [138, 132, 122], wear: 0.5 };
const white = { surface: 'paint.gloss', tint: [222, 226, 224] };
const night = { surface: 'paint.matt', tint: [34, 32, 30] };

export const educationCarPark = campus({
  id: 'uofa-education-car-park',
  name: 'Education Car Park',
  at: [-2248, 2335.6],
  base: 74.6,
  radius: 44,
  height: 18,
  replaces: [88931],
  stop: [box(-2271.5, -2224.6, 2299.5, 2371.6)],
  build(out, lod) {
    const ring = box(-2271.4, -2224.6, 2299.6, 2371.4);
    const levels = [75.4, 78.6, 81.8, 85, 88.2];
    sides(out, ring, (wall, length) => {
      flat(wall.use(night), 0, length, 74.4, 86.6, -2.4);
      for (const y of levels) {
        const [a, b] = [y - 1.15, y + 0.05];
        flat(wall.use(rough), 0, length, a, b);
        if (lod < 2) {
          flat(wall.use(rail), 0, length, b, b + 0.22, 0.08);
          wall.use(deck).face([
            [0, a, -2.4],
            [length, a, -2.4],
            [length, a, 0],
            [0, a, 0],
          ]);
          wall.use(deck).face([
            [0, b, 0],
            [length, b, 0],
            [length, b, -0.3],
            [0, b, -0.3],
          ]);
        }
      }
      if (lod === 2) return;
      const n = Math.round(length / 9);
      for (let i = 0; i <= n; i++)
        wall
          .use(rail)
          .box(Math.max(0.4, Math.min(length - 0.4, (length * i) / n)), 74.4, -0.1, 0.8, 13.9, 0.9, ['bottom', 'back']);
    });
    out.use(deck).face([
      [-2271.4, 87.1, 2371.4],
      [-2224.6, 87.1, 2371.4],
      [-2224.6, 87.1, 2299.6],
      [-2271.4, 87.1, 2299.6],
    ]);
    soffit(out.use(deck), ring, 74.4);
    for (const [x, z] of [
      [-2265, 2330],
      [-2248, 2318],
      [-2248, 2352],
      [-2231, 2340],
    ])
      out.use(night).tube(
        [
          [x, 87, z],
          [x, 93.4, z],
        ],
        0.07,
        5,
      );
    const stair = box(-2273.6, -2267.6, 2365.4, 2372.8);
    sides(out, stair, (wall, length, i) => {
      const [p, q] = [i === 0 || i === 3 ? 89 : 91.4, i === 0 || i === 1 ? 91.4 : 89];
      wall.glass(
        [
          [0, 74.6, 0],
          [length, 74.6, 0],
          [length, i === 2 ? 89 : i === 0 ? 91.4 : q, 0],
          [0, i === 2 ? 91.4 : p, 0],
        ],
        { tint: [150, 176, 174], mirror: 0.35, room: 'none' },
      );
      if (lod === 2) return;
      const n = Math.round(length / 1.5);
      const tall = (t) => (i === 1 ? 91.4 : i === 3 ? 89 : i === 0 ? 89 + 2.4 * t : 91.4 - 2.4 * t);
      for (let k = 0; k <= n; k++)
        wall
          .use(white)
          .box((length * k) / n, 74.6, 0.03, k % n ? 0.09 : 0.2, tall(k / n) - 74.6, 0.1, ['bottom', 'back']);
      for (let y = 76.6; y < 88.9; y += 2) flat(wall.use(white), 0, length, y, y + 0.09, 0.06);
    });
    out.glass(
      [
        [-2273.6, 89, 2372.8],
        [-2267.6, 91.4, 2372.8],
        [-2267.6, 91.4, 2365.4],
        [-2273.6, 89, 2365.4],
      ],
      { tint: [170, 190, 190], mirror: 0.4, room: 'none' },
    );
    if (lod === 0)
      for (let k = 0; k <= 4; k++)
        out.use(white).tube(
          [
            [-2273.6, 89.03, 2365.4 + k * 1.85],
            [-2267.6, 91.43, 2365.4 + k * 1.85],
          ],
          0.06,
          4,
        );
  },
});
