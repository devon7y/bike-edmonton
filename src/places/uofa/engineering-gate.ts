// @ts-nocheck
import { campus } from './kit.ts';
import { badge } from './engineering-kit.ts';

const black = { surface: 'steel.painted', tint: [22, 23, 25], gloss: 0.4 };
const planter = { surface: 'panel.stone', tint: [92, 94, 98] };

function post(out, x, z, yaw, y, h) {
  const at = out.at(x, y, z, yaw);
  at.use(black).box(0, -0.4, 0, 0.42, h + 0.4, 0.14);
  at.use(black).box(-0.2, -0.4, -0.2, 0.14, h + 0.4, 0.42);
  if (out.lod < 2) {
    at.use(planter).box(0, -0.4, -0.1, 0.8, 0.63, 0.7);
    at.stop(
      [
        [-0.13, -0.1],
        [0.13, -0.1],
      ],
      h,
      0.25,
    );
    badge(at.at(0, 0, 0.06), 0, h - 1.3, 0.19);
  }
}

export const gate = campus({
  id: 'uofa-engineering-gate',
  name: 'Faculty of Engineering gateway',
  at: [-2408, 1934],
  base: 74,
  radius: 46,
  height: 9,
  replaces: [],
  build(out, lod, base, ground) {
    const [ax, az, bx, bz] = [-2390.6, 1932.6, -2387.6, 1926.6];
    const y = Math.min(ground(ax, az), ground(bx, bz));
    const length = Math.hypot(bx - ax, bz - az);
    const wall = out.at(ax, y, az, Math.atan2(bz - az, bx - ax));
    const black2 = wall.use(black);
    const deep = (x) => -1.5 * (1 - (2 * (x / length) - 1) ** 2);
    for (const x of [0, length]) {
      black2.box(x, -0.4, 0, 0.44, 5.9, 0.34);
      if (lod < 2) {
        wall.use(planter).box(x, -0.4, 0, 1, 1.05, 0.8);
        badge(wall.at(0, 0, 0.12), x, 4.5, 0.2);
      }
    }
    for (const x of [length * 0.16, length * 0.5, length * 0.83]) black2.box(x, -0.4, deep(x), 0.26, 5.2, 0.26);
    if (!lod)
      wall.stop(
        Array.from({ length: 9 }, (_, i) => [(i * length) / 8, deep((i * length) / 8)]),
        0.65,
        0.36,
      );
    const legend = 'FACULTY OF ENGINEERING';
    const n = lod === 0 ? legend.length / 2 : lod === 1 ? 6 : 3;
    for (let i = 0; i < n; i++) {
      const [x0, x1] = [(length * i) / n, (length * (i + 1)) / n];
      const [z0, z1] = [deep(x0) + 0.2, deep(x1) + 0.2];
      const part = wall.at(x0, 0, z0, Math.atan2(z1 - z0, x1 - x0));
      const l = Math.hypot(x1 - x0, z1 - z0);
      part.use(black).box(l / 2, 4.6, 0, l + 0.03, 0.55, 0.12);
      if (lod === 0) {
        for (let j = 0; j < 2; j++) {
          const text = legend[2 * i + j];
          if (text !== ' ')
            part.sign(l * (0.25 + 0.5 * j), 4.88, 0.078, l * 0.44, 0.32, { text, board: null, ink: [238, 235, 217] });
        }
      }
      if (lod < 2) {
        part.use(black).tube(
          [
            [0, 0.51, 0],
            [l, 0.51, 0],
          ],
          0.04,
          5,
        );
        part.use(planter).box(l / 2, -0.24, -0.2, l + 0.06, 0.52, 0.74);
        part.use(black).box(l / 2, 5.13, 0, l + 0.04, 0.06, 0.25);
      }
    }
    if (lod < 2) for (let i = 0; i < 6; i++) black2.box(length - 0.4, 5.55, -1 + i * 0.4, 1.9, 0.08, 0.1);
    for (const [x, z, yaw, h] of [
      [-2426.2, 1942.8, 0.9, 5.6],
      [-2413.4, 1934.6, 1.4, 5.4],
      [-2429.7, 1929.75, 1.5, 5.4],
      [-2448, 1920.6, 1.5, 5.4],
      [-2427.4, 1953.4, 0.6, 5.4],
    ])
      post(out, x, z, yaw, ground(x, z), h);
  },
});
