// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, seams } from './facade.ts';

const brick = { surface: 'brick.white', tint: [178, 94, 66], wear: 0.3 };
const band = { surface: 'panel.metal', tint: [150, 136, 114], wear: 0.2 };
const rib = { surface: 'panel.metal', tint: [116, 104, 86] };
const grid = { surface: 'panel.metal', tint: [152, 96, 48], wear: 0.15 };
const yellow = { surface: 'panel.metal', tint: [222, 190, 120], wear: 0.1 };
const frame = { surface: 'steel.painted', tint: [120, 122, 118] };
const pane = { tint: [82, 128, 158], mirror: 0.3, room: 'office' };
const orange = { surface: 'steel.painted', tint: [226, 142, 34] };
const foot = 72.2;

export const morrison = campus({
  id: 'uofa-morrison-lab',
  name: 'Morrison Structural Engineering Lab',
  at: [-2466, 1998],
  base: 72.9,
  radius: 28,
  height: 15,
  replaces: [88909],
  stop: [
    [
      [-2446.9, 2016.7],
      [-2447.1, 1983.8],
      [-2454.3, 1978.7],
      [-2484.2, 1978.9],
      [-2484.1, 2013.2],
      [-2476.4, 2016.9],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, m, e, n, s] = [-2484.2, -2475.6, -2454.3, 1978.8, 2016.4];
    side(w, s, e, s, (wall, length) => clad(wall, brick, length, foot, 84));
    side(e, s, e, n, (wall, length) => clad(wall, brick, length, foot, 84));
    side(e, n, w, n, (wall, length) => {
      clad(
        wall,
        brick,
        length,
        foot,
        84,
        lod < 2 ? [{ x: 14.6, y: 72.8, w: 4, h: 4.3, fill: 'steel', panes: [1, 6], frame, sill: false }] : [],
      );
      panel(wall, { x: 20.8, y: 72.7, w: 8.2, h: 11, cols: 9, rows: 11, frame, glass: pane, deep: -0.05 });
    });
    side(w, n, w, s, (wall, length) => {
      clad(wall, brick, length, foot, 84);
      panel(wall, { x: 0.3, y: 72.7, w: 3.8, h: 11, cols: 4, rows: 11, frame, glass: pane, deep: -0.05 });
      const u = wall.at(9.2, 0, 0.05);
      clad(u, yellow, 26, 79.2, 83.4);
      if (lod < 2)
        for (let i = 0; i < 4; i++) {
          panel(u, { x: 1.6 + i * 6.2, y: 80, w: 1.4, h: 2.8, cols: 1, rows: 1, frame, glass: pane, deep: -0.05 });
          panel(u, { x: 3.4 + i * 6.2, y: 80, w: 2.8, h: 2.8, cols: 2, rows: 1, frame, glass: pane, deep: -0.05 });
          u.use(frame).box(3.2 + i * 6.2, 79.2, 0.06, 0.16, 4.2, 0.12, ['back']);
        }
      clad(u, grid, 26, 72.8, 77.8);
      if (lod === 0) {
        seams(u, { surface: 'panel.metal', tint: [104, 62, 30] }, 0, 26, 72.8, 77.8, 1.3, 0.04);
        for (let y = 73.4; y < 77.8; y += 0.62)
          u.use({ surface: 'panel.metal', tint: [104, 62, 30] }).box(13, y, 0.004, 26, 0.04, 0.03, ['back']);
      }
      if (lod < 2) u.use(frame).louvres(1.1, 4, 75.6, 77, 0.06);
      wall.use(frame).box(length / 2, 83.8, 0.1, length, 0.24, 0.3);
    });
    const low = [
      [w, s],
      [m, s],
      [m, n],
      [w, n],
    ];
    lid(out, low, 83.8);
    coping(out, low, 84.05, frame, { drop: 0.3 });
    const hall = [
      [m, s],
      [e, s],
      [e, n],
      [m, n],
    ];
    hall.forEach((a, i) =>
      run(out, a, hall[(i + 1) % 4], (wall, length) => {
        clad(wall, band, length, i === 3 ? 83.6 : 84, 87.4);
        if (lod < 2) seams(wall, rib, 0, length, 84, 87.4, 0.6, 0.14);
      }),
    );
    lid(out, hall, 86.8);
    coping(out, hall, 87.4, band, { drop: 0.6 });
    side(e, 2016.6, -2447, 2016.6, (wall, length) => clad(wall, brick, length, foot, 76.2));
    side(-2447, 2016.6, -2447, 1983.8, (wall, length) => clad(wall, brick, length, foot, 76.2));
    side(-2447, 1983.8, e, 1983.8, (wall, length) => clad(wall, brick, length, foot, 76.2));
    lid(
      out,
      [
        [e, 2016.6],
        [-2447, 2016.6],
        [-2447, 1983.8],
        [e, 1983.8],
      ],
      76,
    );
    if (lod === 2) return;
    const t = out.at(-2479.6, 0, 1975.2, 0.3);
    t.use(orange).box(0, 72.4, 0, 0.36, 5.8, 0.36);
    for (const [y, l] of [
      [73.4, 3.4],
      [75.4, 4.6],
      [76.6, 2.8],
    ])
      t.use(orange).box(0, y, 0.05, l, 0.32, 0.26);
    t.use(orange).box(0, 74.2, 0, 0.3, 0.3, 2.6);
    t.use(orange).tube(
      [
        [-1.6, 73.6, 0],
        [0, 75.4, 0],
        [1.6, 73.6, 0],
      ],
      0.1,
      6,
    );
    t.use(orange).tube(
      [
        [0, 77.8, 0],
        [-0.5, 78.7, 0],
      ],
      0.12,
      6,
    );
  },
});
