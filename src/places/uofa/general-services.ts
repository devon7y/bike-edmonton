// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run } from './facade.ts';

const white = { surface: 'panel.stone', tint: [222, 222, 218], wear: 0.15 };
const seam = { surface: 'panel.stone', tint: [168, 164, 152] };
const brown = { surface: 'brick.white', tint: [116, 68, 48], wear: 0.25 };
const cream = { surface: 'panel.stone', tint: [220, 210, 184], wear: 0.1 };
const frame = { surface: 'steel.painted', tint: [214, 220, 222] };
const pane = { tint: [116, 140, 160], mirror: 0.28, room: 'office', blinds: 0.4 };
const foot = 69.6;
const top = 102.2;

function panels(wall, x0, x1) {
  if (wall.lod > 0) return;
  for (let x = x0 + 1.22; x < x1 - 0.3; x += 1.22)
    wall.use(seam).box(x, foot, 0.004, 0.05, top - foot, 0.02, ['back', 'top', 'bottom']);
  for (const y of [82.6, 94.2]) wall.use(seam).box((x0 + x1) / 2, y, 0.006, x1 - x0, 0.1, 0.03, ['back']);
}

function bays(wall, edges, y0, floors, h, low = 0) {
  const [a, b] = [edges[0], edges[edges.length - 1]];
  const at = wall.at(0, 0, 0.04);
  clad(at.at(a, 0, 0), brown, b - a, y0, top - 0.6);
  for (let i = 0; i < floors; i++) {
    const y = y0 + i * h;
    const small = i < low;
    if (wall.lod === 2)
      panel(at, {
        x: a,
        y: y + h * 0.48,
        w: b - a,
        h: h * (small ? 0.26 : 0.5),
        cols: 1,
        rows: 1,
        frame,
        glass: pane,
        deep: -0.03,
      });
    else
      for (let k = 0; k + 1 < edges.length; k++)
        panel(at, {
          x: edges[k] + 0.2,
          y: y + h * 0.48,
          w: edges[k + 1] - edges[k] - 0.4,
          h: h * (small ? 0.26 : 0.5),
          cols: 4,
          rows: 1,
          frame,
          glass: pane,
          deep: -0.03,
        });
  }
  for (const x of edges) if (wall.lod < 2) wall.use(cream).box(x, y0, 0.12, 0.34, top - 0.4 - y0, 0.24, ['back']);
}

export const general = campus({
  id: 'uofa-general-services',
  name: 'General Services Building',
  at: [-2541, 2063],
  base: 70.2,
  radius: 40,
  height: 38,
  replaces: [88901],
  stop: [
    [
      [-2510.1, 2075.4],
      [-2510.2, 2045.5],
      [-2572, 2045.6],
      [-2571.9, 2076.2],
      [-2565.8, 2085.6],
      [-2527.9, 2085.5],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2572, -2510.2, 2045.5, 2075.8];
    const five = (x) => [0, 1, 2, 3, 4, 5].map((i) => x + i * 2.88);
    for (const [a, b, north] of [
      [[w, s], [e, s], 0],
      [[e, n], [w, n], 1],
    ])
      run(out, a, b, (wall, length) => {
        clad(wall, white, length, foot, top);
        panels(wall, 0, 12.6);
        panels(wall, 49, length);
        const y0 = north ? 73.6 : 72;
        const h = (101.6 - y0) / 8;
        bays(wall, five(12.7), y0, 8, h);
        bays(wall, five(34.4), y0, 8, h);
        clad(wall.at(27.2, 0, 0.3), brown, 7.1, 70, top - 0.4);
        if (lod < 2) for (const x of [27.2, 34.3]) wall.use(cream).box(x, 70, 0.2, 0.34, top - 70.4, 0.4, ['back']);
        if (!north) return;
        panel(wall.at(0, 0, 0.36), {
          x: 24.4,
          y: 70,
          w: 12.4,
          h: 3,
          cols: 10,
          rows: 1,
          frame: { surface: 'steel.painted', tint: [70, 62, 52] },
          glass: { tint: [92, 100, 84], room: 'lobby' },
          deep: 0,
        });
        wall.use(white).box(30.6, 73.1, 1.9, 12.6, 0.9, 3.8);
        if (lod < 2)
          wall
            .at(0, 0, 0.42)
            .use(cream)
            .wall(
              28,
              33.2,
              70,
              72.8,
              [0, 1].map((i) => ({
                x: 28.4 + i * 2.4,
                y: 70.2,
                w: 2.2,
                h: 2.4,
                fill: 'doors',
                frame: cream,
                glass: { room: 'lobby' },
                sill: false,
              })),
            );
      });
    for (const [a, b, first] of [
      [[e, s], [e, n], 7.7],
      [[w, n], [w, s], 7.7],
    ])
      run(out, a, b, (wall, length) => {
        clad(wall, white, length, foot, top);
        panels(wall, 0, first);
        panels(wall, first + 14, length);
        bays(wall, [first, first + 2.7, first + 7, first + 11.2, first + 14], 70.4, 8, 3.9, 3);
      });
    const ring = [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
    ];
    lid(out, ring, 102);
    coping(out, ring, top, white, { drop: 0.3 });
    block(out, brown, -2545.2, -2536.6, 2048.2, 2059.2, 102, 107.6);
    side(-2565.8, 2085.6, -2527.9, 2085.6, (wall, length) => {
      const list =
        lod < 2
          ? [
              ...[3.2, 9.2, 15.4].map((x) => ({
                x,
                y: 71.2,
                w: 3.5,
                h: 1.9,
                fill: 'fixed',
                frame,
                panes: [4, 1],
                sill: false,
                glass: pane,
              })),
              ...[29.6, 33.6].map((x) => ({
                x,
                y: 70.2,
                w: 3,
                h: 2.8,
                fill: 'steel',
                panes: [1, 5],
                frame: white,
                sill: false,
              })),
            ]
          : [];
      clad(wall, brown, length, foot, 75.2, list);
    });
    side(-2527.9, 2085.6, -2527.9, s, (wall, length) =>
      clad(
        wall,
        brown,
        length,
        foot,
        75.2,
        lod < 2 ? [{ x: 0.7, y: 70.2, w: 1, h: 2.2, fill: 'door', frame: cream, sill: false }] : [],
      ),
    );
    side(-2565.8, s, -2565.8, 2085.6, (wall, length) => clad(wall, brown, length, foot, 75.2));
    const low = [
      [-2565.8, 2085.6],
      [-2527.9, 2085.6],
      [-2527.9, s],
      [-2565.8, s],
    ];
    lid(out, low, 74.9);
    coping(out, low, 75.2, cream, { drop: 0.15 });
  },
});
