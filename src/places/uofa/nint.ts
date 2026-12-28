// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, run } from './facade.ts';

const red = { surface: 'brick.white', tint: [152, 78, 62], wear: 0.15 };
const metal = { surface: 'panel.metal', tint: [82, 82, 76], wear: 0.1 };
const groove = { surface: 'panel.metal', tint: [46, 46, 42] };
const pale = { surface: 'panel.stone', tint: [168, 160, 142], wear: 0.15 };
const cream = { surface: 'panel.stone', tint: [220, 206, 172], wear: 0.15 };
const line = { surface: 'steel.painted', tint: [52, 54, 54] };
const light = { surface: 'steel.painted', tint: [176, 182, 184] };
const pane = { tint: [98, 110, 118], mirror: 0.3, room: 'office', blinds: 0.3 };
const hall = { tint: [124, 138, 146], mirror: 0.32, room: 'lobby' };
const timber = { surface: 'panel.metal', tint: [206, 148, 60] };

const foot = 71.2;
const up = (m) => 71.4 + m * 0.974;
const top = 108.6;

function ribbed(wall, length, y0, y1) {
  clad(wall, metal, length, y0, y1);
  if (wall.lod === 0)
    for (let y = y0 + 0.6; y < y1; y += 0.62)
      wall.use(groove).box(length / 2, y, 0.004, length, 0.1, 0.03, ['back', 'left', 'right']);
}
const row = (wall, x0, x1, a, b, bays) => {
  panel(wall, {
    x: x0,
    y: a,
    w: x1 - x0,
    h: b - a,
    cols: bays * 3,
    rows: 1,
    frame: line,
    glass: pane,
    deep: wall.lod === 2 ? 0 : -0.03,
  });
  if (wall.lod === 0)
    for (let i = 1; i < bays; i++) wall.use(line).box(x0 + ((x1 - x0) * i) / bays, a, 0.05, 0.4, b - a, 0.14);
};
const floors = [
  [6, 8.1],
  [10.4, 12.5],
  [15.1, 17.1],
  [19.8, 21.9],
  [24.4, 26.7],
].map((f) => f.map(up));

export const nint = campus({
  id: 'uofa-nint',
  name: 'National Institute for Nanotechnology',
  at: [-2450, 1790],
  base: 72,
  radius: 56,
  height: 42,
  replaces: [88922],
  stop: [
    [
      [-2473.7, 1832.9],
      [-2429.4, 1833.4],
      [-2429.2, 1812.1],
      [-2422.5, 1811.9],
      [-2422.5, 1777.9],
      [-2439.9, 1762.7],
      [-2434.9, 1762.7],
      [-2434.9, 1734.5],
      [-2464.7, 1734.5],
      [-2464.7, 1749.9],
      [-2471.2, 1749.9],
      [-2473.8, 1763],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2473.8, -2429.4, 1763, 1833];
    side(w, n, w, s, (wall, length) => {
      clad(wall, red, length, foot, top);
      const [a, b] = [3.6, 66];
      clad(wall.at(a, 0, 0.03), cream, b - a, up(2), up(7));
      for (const [y0, y1] of [
        [7.1, 8.9],
        [11.6, 13.4],
        [16.2, 18],
        [20.8, 22.6],
        [25.3, 27],
      ])
        row(wall.at(0, 0, 0.03), a, b, up(y0), up(y1), 6);
      const t = wall.at(a, 0, 0.03);
      ribbed(t, b - a, up(30), up(35.4));
      if (lod < 2)
        for (let i = 0; i <= 6; i++)
          t.use(line).box(((b - a) * i) / 6, up(30), 0.02, 0.3, up(35.4) - up(30), 0.08, ['back']);
    });
    side(w, s, e, s, (wall, length) => {
      ribbed(wall, length, foot, top);
      clad(wall.at(0, 0, 0.02), red, 0.7, foot, top);
      panel(wall.at(0, 0, 0.05), {
        x: 0.7,
        y: foot,
        w: 6.5,
        h: top - 0.4 - foot,
        cols: 4,
        rows: 24,
        frame: light,
        glass: hall,
        deep: 0,
      });
      const r = wall.at(13.4, 0, 0.12);
      clad(r, red, length - 13.4, up(8.2), up(29.5));
      clad(wall.at(7.2, 0, 0.1), cream, length - 9, foot, up(6));
      for (const [a, b] of floors.slice(0, 5)) row(r, 3.6, length - 13.4, a, b, 3);
      if (lod < 2)
        wall
          .at(0, 0, 0.18)
          .use(cream)
          .wall(24, 34.6, 72, 75.4, [
            { x: 24.6, y: 72.1, w: 4, h: 3, fill: 'steel', panes: [4, 3], frame: cream, sill: false },
            { x: 29.6, y: 72.1, w: 4, h: 3, fill: 'steel', panes: [4, 3], frame: cream, sill: false },
          ]);
    });
    side(e, s, e, 1783, (wall, length) => {
      ribbed(wall, length, foot, top);
      const r = wall.at(0, 0, 0.12);
      clad(r, red, 46, up(7.7), up(29));
      clad(wall.at(0, 0, 0.1), cream, 12, foot, up(6));
      for (const [a, b] of [
        [24.7, 26.5],
        [20, 21.8],
        [15.3, 17],
        [10.7, 12.4],
      ])
        row(r, 0, 42.6, up(a), up(b), 4);
      row(wall.at(0, 0, 0.1), 0, 42.6, up(6.2), up(7.6), 4);
      if (lod < 2) wall.use(pale).box(42, up(29), 0.06, 1.8, top - up(29), 0.12, ['back']);
    });
    const t = [
      [-2440.6, 1783],
      [-2430.6, 1783],
      [-2430.6, 1778],
      [-2440.6, 1778],
    ];
    t.forEach((a, i) =>
      run(out, a, t[(i + 1) % 4], (wall, length) => {
        clad(wall, pale, length, foot, 112.6);
        if (lod === 0)
          for (let y = 74; y < 112; y += 1.2)
            wall
              .use({ surface: 'panel.stone', tint: [130, 122, 106] })
              .box(length / 2, y, 0.004, length, 0.04, 0.015, ['back', 'left', 'right']);
        if (i === 2 && lod < 2)
          panel(wall, { x: 0.2, y: up(7), w: 1, h: 34, cols: 1, rows: 18, frame: line, glass: hall, deep: -0.05 });
      }),
    );
    lid(out, t, 112.3);
    side(e, 1783, e, 1778, (wall, length) => clad(wall.at(0, 0, -1.3), pale, length, foot, 90));
    side(-2439.9, 1778, -2439.9, n, (wall, length) => {
      ribbed(wall, length, up(28.4), top);
      panel(wall, {
        x: 0,
        y: foot,
        w: length,
        h: up(28.4) - foot,
        cols: 10,
        rows: 18,
        frame: light,
        glass: hall,
        deep: 0,
      });
      if (lod < 2)
        wall
          .at(0, 0, 0.08)
          .use(line)
          .wall(
            1,
            5.6,
            72,
            75.2,
            [0, 1].map((i) => ({
              x: 1.2 + i * 2.2,
              y: 72.1,
              w: 2,
              h: 2.6,
              fill: 'doors',
              frame: light,
              glass: { room: 'lobby' },
              sill: false,
            })),
          );
    });
    side(-2439.9, n, w, n, (wall, length) => {
      ribbed(wall, length, foot, top);
      clad(wall.at(length - 3.4, 0, 0.05), red, 3.4, foot, top);
      if (lod < 2)
        for (const [a, b] of [...floors.slice(1), [30.5, 35.4].map(up)])
          panel(wall, {
            x: length - 3,
            y: a,
            w: 2.6,
            h: b - a,
            cols: 2,
            rows: 1,
            frame: line,
            glass: pane,
            deep: -0.08,
          });
      const g = wall.at(0, 0, 0.35);
      panel(g, {
        x: 0,
        y: up(7.5),
        w: 23,
        h: up(29) - up(7.5),
        cols: 14,
        rows: 16,
        frame: light,
        glass: hall,
        deep: 0,
      });
      if (lod < 2) {
        wall.use(light).box(23, up(7.5), 0.18, 0.1, up(29) - up(7.5), 0.36);
        wall.use(light).box(11.5, up(29), 0.18, 23, 0.15, 0.36);
        const ink = [26, 26, 26];
        wall.sign(4.6, up(30.4), 0.06, 8, 0.75, { text: 'National Institute for Nanotechnology', board: null, ink });
        wall.sign(15, up(30.4), 0.06, 8, 0.75, { text: 'Institut national de nanotechnologie', board: null, ink });
        wall.sign(26.5, up(36.4), 0.06, 5.6, 0.9, { text: 'NRC-CNRC', board: null, ink, raised: true });
      }
    });
    const ring = [
      [w, s],
      [e, s],
      [e, 1778],
      [-2439.9, 1778],
      [-2439.9, n],
      [w, n],
    ];
    lid(out, ring, 108.4);
    coping(out, ring, top, metal, { drop: 0.3 });
    const north = [
      [-2471.2, n],
      [-2434.9, n],
      [-2434.9, 1734.5],
      [-2464.7, 1734.5],
      [-2464.7, 1749.9],
      [-2471.2, 1749.9],
    ];
    north.forEach(
      (a, i) =>
        i &&
        run(out, a, north[(i + 1) % 6], (wall, length) => {
          clad(wall, i === 5 || i === 4 ? metal : pale, length, foot, 78.2);
          if (i === 1 && lod < 2) wall.use(timber).box(length / 2 + 2, 74.9, 0.3, length - 6, 0.35, 0.7);
        }),
    );
    side(-2439.9, n, -2434.9, n, (wall, length) => clad(wall, pale, length, foot, 78.2));
    lid(out, north, 77.9);
    coping(out, north, 78.2, pale, { drop: 0.3 });
    block(out, pale, -2429.4, -2422.5, 1779, 1812, foot, 76.6);
    block(out, red, -2429.4, -2423.4, 1779, 1812, 76.6, 77.8);
  },
});
