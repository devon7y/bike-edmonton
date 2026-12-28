// @ts-nocheck
import { campus, sides } from './kit.ts';
import { box, flat, louvre, pane } from './south-kit.ts';

const cream = { surface: 'panel.stone', tint: [250, 234, 206], wear: 0.12 };
const pier = { surface: 'concrete.precast', tint: [250, 238, 214], wear: 0.15 };
const joint = { surface: 'paint.matt', tint: [168, 162, 148] };
const brick = { surface: 'brick.painted', tint: [138, 78, 64], wear: 0.25 };
const green = { surface: 'panel.metal', tint: [44, 104, 88], wear: 0.12 };
const seam = { surface: 'panel.metal', tint: [30, 78, 66], wear: 0.12 };
const yellow = { surface: 'paint.matt', tint: [206, 160, 62] };
const pale = { surface: 'panel.metal', tint: [198, 196, 188], wear: 0.15 };

export const clareDrakeArena = campus({
  id: 'uofa-clare-drake-arena',
  name: 'Clare Drake Arena',
  at: [-2471, 2230.7],
  base: 72,
  radius: 42,
  height: 13,
  replaces: [88911],
  stop: [box(-2504.8, -2437.2, 2207.5, 2253.9)],
  build(out, lod) {
    const [x0, x1, z0, z1] = [-2504.8, -2437.2, 2207.5, 2253.9];
    const ridge = 0.75;
    sides(out, box(x0, x1, z0, z1), (wall, length, i) => {
      const long = i === 0 || i === 2;
      if (!long) {
        const rim = (y, z) => [
          [0, y, z],
          [length, y, z],
          [length, 82.15, z],
          [length / 2, 82.15 + ridge, z],
          [0, 82.15, z],
        ];
        wall.use(cream).face(rim(70.5, 0));
        for (const [a, b, s] of [
          [-0.6, length / 2, 1],
          [length / 2, length + 0.6, -1],
        ]) {
          const [p, q] = s > 0 ? [0, ridge] : [ridge, 0];
          wall.use(green).face([
            [a, 81.75 + p, 0.6],
            [b, 81.75 + q, 0.6],
            [b, 83 + q, 0.6],
            [a, 83 + p, 0.6],
          ]);
          wall.use(green).face([
            [a, 81.75 + p, 0],
            [b, 81.75 + q, 0],
            [b, 81.75 + q, 0.6],
            [a, 81.75 + p, 0.6],
          ]);
          if (lod === 0)
            for (const h of [0.42, 0.84])
              wall.use(seam).face([
                [a, 81.75 + p + h, 0.62],
                [b, 81.75 + q + h, 0.62],
                [b, 81.8 + q + h, 0.62],
                [a, 81.8 + p + h, 0.62],
              ]);
        }
        if (lod < 2) {
          for (const y of [76.4, 78.4, 80.4]) flat(wall.use(joint), 0, length, y, y + 0.05, 0.015);
          const n = Math.round(length / 3.1);
          for (let k = 1; k < n; k++)
            flat(wall.use(joint), (length * k) / n - 0.025, (length * k) / n + 0.025, 70.5, 81.8, 0.015);
        }
        if (i === 1 && lod < 2) {
          louvre(wall, length - 14.6, length - 12.4, 78.6, 81);
          flat(wall.use(pale), length - 18.4, length - 15, 78, 81.2, 0.05);
          flat(wall.use(joint), length - 17.8, length - 16.2, 78, 80.6, 0.08);
          wall.use(pale).box(length - 6.6, 78, 1.6, 5.4, 2.3, 1.8, ['bottom']);
        }
        return;
      }
      const n = 11;
      const step = length / n;
      for (let k = 0; k < n; k++) {
        const [a, b] = [step * k, step * (k + 1)];
        flat(wall.use(cream), a, b, 70.5, 82.2);
        pane(
          wall,
          a + 0.75,
          b - 0.75,
          78.05,
          79.45,
          (step - 1.5) / 5,
          { tint: [158, 156, 140], room: 'none' },
          { z: 0.05, frame: yellow, bars: lod ? [] : [78.1, 79.4], wide: 0.2, deep: 0.08 },
        );
        if (lod === 2) continue;
        pane(
          wall,
          a + 0.9,
          b - 0.9,
          73.4,
          74.7,
          1.2,
          { tint: [150, 158, 158], room: 'none' },
          { z: 0.03, frame: pier },
        );
        for (const y of [75.4, 77, 80.8]) flat(wall.use(joint), a + 0.6, b - 0.6, y, y + 0.05, 0.015);
        flat(wall.use(joint), (a + b) / 2 - 0.025, (a + b) / 2 + 0.025, 74.8, 82, 0.012);
      }
      for (let k = 0; k <= n; k++) {
        const x = Math.max(0.6, Math.min(length - 0.6, step * k));
        flat(wall.use(brick), x - 0.22, x + 0.22, 70.5, 82, 0.16);
        if (lod < 2)
          for (const s of [-1, 1])
            wall.use(pier).box(x + s * 0.41, 70.5, 0.12, 0.36, 11.6, 0.24, ['bottom', 'back', 'top']);
      }
      flat(wall.use(green), -0.6, length + 0.6, 81.75, 83, 0.6);
      wall.use(green).face([
        [-0.6, 81.75, 0],
        [length + 0.6, 81.75, 0],
        [length + 0.6, 81.75, 0.6],
        [-0.6, 81.75, 0.6],
      ]);
      if (lod === 0) for (const h of [0.42, 0.84]) flat(wall.use(seam), -0.6, length + 0.6, 81.75 + h, 81.8 + h, 0.62);
      if (i === 2 && lod < 2) flat(wall.use(green), step * 4 + 1.8, step * 4 + 3.4, 73.6, 76.2, 0.06);
    });
    const [e, zm] = [0.6, (z0 + z1) / 2];
    out.use('roof.gravel').face([
      [x0 - e, 83, z0 - e],
      [x0 - e, 83 + ridge, zm],
      [x1 + e, 83 + ridge, zm],
      [x1 + e, 83, z0 - e],
    ]);
    out.use('roof.gravel').face([
      [x0 - e, 83 + ridge, zm],
      [x0 - e, 83, z1 + e],
      [x1 + e, 83, z1 + e],
      [x1 + e, 83 + ridge, zm],
    ]);
  },
});
