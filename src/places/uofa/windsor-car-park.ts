// @ts-nocheck
import { campus, sides } from './kit.ts';
import { flat, soffit } from './south-kit.ts';

const board = { surface: 'panel.stone', tint: [228, 224, 213], wear: 0.4 };
const line = { surface: 'paint.matt', tint: [176, 172, 162] };
const lip = { surface: 'panel.stone', tint: [190, 186, 176], wear: 0.45 };
const post = { surface: 'panel.stone', tint: [206, 202, 192], wear: 0.4 };
const deck = { surface: 'concrete', tint: [140, 136, 130], wear: 0.5 };
const night = { surface: 'paint.matt', tint: [32, 32, 34] };
const lamp = { surface: 'paint.gloss', tint: [244, 246, 240] };

const ring = [
  [-2587.7, 1694.6],
  [-2505.9, 1694.2],
  [-2505.9, 1807],
  [-2586.4, 1807.2],
];

export const windsorCarPark = campus({
  id: 'uofa-windsor-car-park',
  name: 'Windsor Car Park',
  at: [-2546.8, 1750.7],
  base: 72,
  radius: 72,
  height: 15,
  replaces: [88906],
  stop: [ring],
  build(out, lod) {
    const tops = [75.4, 78.7, 82, 85.3];
    sides(out, ring, (wall, length) => {
      flat(wall.use(night), 0, length, 70, 84.2, -3.5);
      const n = Math.round(length / 5.9);
      for (const y of tops) {
        const y0 = y - 2.3;
        flat(wall.use(board), 0, length, y0 + 0.35, y);
        flat(wall.use(lip), 0, length, y0, y0 + 0.35, 0.12);
        if (lod === 2) continue;
        wall.use(deck).face([
          [0, y0, -3.5],
          [length, y0, -3.5],
          [length, y0, 0.12],
          [0, y0, 0.12],
        ]);
        wall.use(lip).face([
          [0, y0 + 0.35, 0.12],
          [length, y0 + 0.35, 0.12],
          [length, y0 + 0.35, 0],
          [0, y0 + 0.35, 0],
        ]);
        wall.use(board).face([
          [0, y, 0],
          [length, y, 0],
          [length, y, -0.25],
          [0, y, -0.25],
        ]);
        if (lod > 0) continue;
        for (let h = 0.65; h < 2.25; h += 0.3) flat(wall.use(line), 0, length, y0 + h, y0 + h + 0.025, 0.01);
        for (let k = 0; k < n; k++)
          flat(wall.use(line), (length * (k + 0.5)) / n - 0.05, (length * (k + 0.5)) / n + 0.05, y0 + 0.35, y, 0.012);
        for (let k = 0; k < n; k += 1)
          flat(wall.use(lamp), (length * (k + 0.35)) / n, (length * (k + 0.35)) / n + 1.2, y0 - 0.3, y0 - 0.22, -3.2);
      }
      if (lod < 2)
        for (let k = 0; k <= n; k++)
          wall
            .use(post)
            .box(Math.max(0.4, Math.min(length - 0.4, (length * k) / n)), 70, -0.42, 0.75, 13.3, 0.7, [
              'bottom',
              'top',
              'back',
            ]);
    });
    out.use(deck).face(ring.map(([x, z]) => [x, 84.2, z]).reverse());
    soffit(out.use(deck), ring, 70);
    if (lod < 2)
      for (const x of [-2566, -2527])
        for (const z of [1715, 1745, 1776])
          out.use(night).tube(
            [
              [x, 84.2, z],
              [x, 91.5, z],
            ],
            0.08,
            5,
          );
  },
});
