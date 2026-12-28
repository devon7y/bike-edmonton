// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, sheet, strips } from './facade.ts';
import { badge } from './engineering-kit.ts';

const buff = { surface: 'brick.white', tint: [178, 158, 132], wear: 0.15 };
const grey = { surface: 'brick.white', tint: [170, 162, 154], wear: 0.15 };
const silver = { surface: 'panel.metal', tint: [178, 186, 190], wear: 0.1 };
const groove = { surface: 'panel.metal', tint: [128, 138, 144] };
const roof = { surface: 'panel.metal', tint: [98, 106, 116], wear: 0.1 };
const concrete = { surface: 'concrete', tint: [255, 252, 244], wear: 0.3 };
const lilac = { surface: 'panel.metal', tint: [168, 168, 180], wear: 0.1 };
const light = { surface: 'steel.painted', tint: [190, 198, 200] };
const aqua = { tint: [84, 150, 156], mirror: 0.28, room: 'office' };
const blue = { tint: [86, 130, 160], mirror: 0.32, room: 'lobby' };

const foot = 69.6;
const up = (m) => 70 + m * 0.945;
const rows = [10, 14.5, 19, 23.4, 27.8].map((m) => [up(m) - 0.7, up(m) + 0.7]);
const belts = (wall, length, y0, y1) => {
  if (wall.lod === 0)
    for (let y = y0; y < y1; y += 2.1)
      wall
        .use({ surface: 'brick.white', tint: [138, 120, 98] })
        .box(length / 2, y, 0.004, length, 0.07, 0.02, ['back', 'left', 'right']);
};
const ribs = (wall, length, y0, y1) => {
  if (wall.lod === 0)
    for (let y = y0 + 0.9; y < y1; y += 0.9)
      wall.use(groove).box(length / 2, y, 0.004, length, 0.08, 0.03, ['back', 'left', 'right']);
};

export const nref = campus({
  id: 'uofa-nref',
  name: 'Natural Resources Engineering Facility',
  at: [-2552, 2002],
  base: 70.3,
  radius: 58,
  height: 49,
  replaces: [88900],
  stop: [
    [
      [-2596.5, 2032.8],
      [-2518.3, 2032.9],
      [-2518.4, 2000.2],
      [-2508.1, 2005],
      [-2504.5, 1992.8],
      [-2504.2, 1982.5],
      [-2508, 1969.3],
      [-2529.7, 1976.4],
      [-2537.4, 1972.5],
      [-2585.9, 1972.4],
      [-2586, 1991.8],
      [-2596.6, 1996],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2596.5, -2518.3, 1997, 2032.9];
    const [mid, high, low, back] = [up(33.4), 117.6, 112.8, 114.2];
    const under = (z) =>
      (z < 2021 ? high + ((low - high) * (z - n)) / (2021 - n) : low + ((back - low) * (z - 2021)) / (s - 2021)) - 0.5;
    side(w, s, e, s, (wall, length) => {
      clad(wall, buff, length, foot, mid);
      belts(wall, length, up(2), mid);
      const pale = wall.at(11.4, 0, 0.05);
      clad(pale, lilac, 15.6, up(1.6), mid);
      for (const [a, b] of [[up(4.4), up(6.6)], ...rows])
        strips(pale, 0.1, 15.5, [[a - 0.1, b + 0.1]], { step: 1.3, frame: light, glass: aqua });
      strips(wall, 30, 64.4, rows, { step: 1.4, frame: light, glass: aqua });
      clad(wall, silver, length, mid, under(s));
      ribs(wall, length, mid, under(s));
      if (lod < 2) for (const x of [1.4, 30, 39, 48]) wall.use(roof).louvres(x, x + 7.6, up(40.6), up(44), 0.05);
    });
    const gable = (wall, length, za, zb) => {
      const pts = [za, ...(Math.min(za, zb) < 2021 ? [2021] : []), zb];
      for (let i = 0; i + 1 < pts.length; i++) {
        const [a, b] = [Math.abs(pts[i] - za), Math.abs(pts[i + 1] - za)];
        wall.use(silver).face([
          [a, mid, 0],
          [b, mid, 0],
          [b, under(pts[i + 1]), 0],
          [a, under(pts[i]), 0],
        ]);
      }
      ribs(wall, length, mid, low - 1);
    };
    side(e, s, e, n, (wall, length) => {
      clad(wall, buff, length, foot, mid);
      belts(wall, length, up(2), mid);
      strips(wall, 13.4, 31, rows, { step: 1.4, frame: light, glass: aqua });
      gable(wall, length, s, n);
      badge(wall, 31.4, up(46), 1.3);
    });
    side(w, n, w, s, (wall, length) => {
      clad(wall, buff, length, foot, mid);
      belts(wall, length, up(2), mid);
      strips(wall, 2.6, 18.6, rows, { step: 1.4, frame: light, glass: aqua });
      panel(wall.at(0, 0, 0.05), {
        x: 31.6,
        y: up(3),
        w: 3,
        h: mid - up(3),
        cols: 2,
        rows: 12,
        frame: light,
        glass: blue,
        deep: 0,
      });
      gable(wall, length, n, s);
    });
    side(e, n, w, n, (wall, length) => {
      clad(wall, buff, length, foot, mid);
      strips(wall, 2, 13.6, rows.slice(2), { step: 1.4, frame: light, glass: aqua });
      panel(wall.at(0, 0, 0.3), {
        x: 65,
        y: up(8),
        w: 10.4,
        h: mid - up(8),
        cols: 7,
        rows: 13,
        frame: light,
        glass: blue,
        deep: 0,
      });
      clad(wall, silver, length, mid, under(n));
      ribs(wall, length, mid, under(n));
      if (lod < 2) for (const x of [2, 11, 58.6, 68]) wall.use(roof).louvres(x, x + 7.6, up(40.6), up(44.6), 0.05);
    });
    const [x0, x1] = [w - 2, e + 2.4];
    const [a, b, c] = [n - 3.4, 2021, s + 2.2];
    const [ya, yb, yc] = [high + 0.7, low, back + 0.3];
    sheet(out, roof, [
      [x0, ya, a],
      [x1, ya, a],
      [x1, yb, b],
      [x0, yb, b],
    ]);
    sheet(out, roof, [
      [x0, yb, b],
      [x1, yb, b],
      [x1, yc, c],
      [x0, yc, c],
    ]);
    out.use(roof).face([
      [x0, ya - 0.5, a],
      [x1, ya - 0.5, a],
      [x1, yb - 0.5, b],
      [x0, yb - 0.5, b],
    ]);
    out.use(roof).face([
      [x0, yb - 0.5, b],
      [x1, yb - 0.5, b],
      [x1, yc - 0.5, c],
      [x0, yc - 0.5, c],
    ]);
    for (const [x, way] of [
      [x0, 1],
      [x1, -1],
    ])
      for (const [p, q, yp, yq] of [
        [a, b, ya, yb],
        [b, c, yb, yc],
      ]) {
        const f = [
          [x, yp - 0.5, p],
          [x, yq - 0.5, q],
          [x, yq, q],
          [x, yp, p],
        ];
        out.use(roof).face(way > 0 ? f : f.reverse());
      }
    out.use(roof).face([
      [x0, yc - 0.5, c],
      [x1, yc - 0.5, c],
      [x1, yc, c],
      [x0, yc, c],
    ]);
    out.use(roof).face([
      [x1, ya - 0.5, a],
      [x0, ya - 0.5, a],
      [x0, ya, a],
      [x1, ya, a],
    ]);
    side(-2545, 1974.6, -2585.9, 1974.6, (wall, length) => {
      clad(wall, grey, length, up(8.4), 108.8);
      belts(wall, length, up(9), 108);
      strips(
        wall,
        2.4,
        30.6,
        [10.4, 14.8, 19.4, 24, 28.5, 33].map((m) => [up(m) - 0.7, up(m) + 0.7]),
        { step: 1.4, frame: light, glass: { ...aqua, tint: [86, 130, 160] } },
      );
      clad(wall.at(0, 0, -2), grey, length, foot, up(8.4));
      if (lod < 2) {
        wall
          .at(0, 0, -1.9)
          .use(light)
          .wall(2, 12, 70, 74, [
            { x: 2.4, y: 70.4, w: 3.4, h: 3, fill: 'steel', panes: [1, 6], frame: light, sill: false },
            { x: 7.4, y: 70.4, w: 3.4, h: 3, fill: 'steel', panes: [1, 6], frame: light, sill: false },
          ]);
        for (let x = 1; x <= length; x += 9.6) wall.use(concrete).box(x, foot, 0.4, 1.4, up(8.4) - foot + 0.5, 1.4);
        wall.use(roof).box(length / 2, up(7.6), 1.2, length + 2, 0.4, 3);
      }
    });
    side(-2585.9, 1974.6, -2585.9, 1994, (wall, length) => {
      clad(wall, grey, length, foot, 108.8);
      belts(wall, length, up(2), 108);
      if (lod < 2)
        for (const m of [9.6, 14.6, 19.6, 24.6, 29.6])
          strips(wall, 13.6, 17.8, [[up(m) - 0.4, up(m) + 0.4]], { step: 1.4, frame: light, glass: aqua });
      badge(wall, 2.4, up(35.6), 1);
    });
    side(-2587, 1994, -2587, n, (wall, length) =>
      panel(wall, { x: 0, y: foot, w: length, h: mid - foot, cols: 3, rows: 14, frame: light, glass: blue, deep: 0 }),
    );
    side(-2585, 1993.9, -2587, 1993.9, (wall, length) => clad(wall, grey, length, foot, mid));
    lid(
      out,
      [
        [-2585.9, n],
        [-2545, n],
        [-2545, 1974.6],
        [-2585.9, 1974.6],
      ],
      108.4,
    );
    coping(
      out,
      [
        [-2585.9, n],
        [-2545, n],
        [-2545, 1974.6],
        [-2585.9, 1974.6],
      ],
      108.8,
      light,
      { drop: 0.3 },
    );
    const stair = [
      [-2545, 1994.6],
      [-2534.4, 1994.6],
      [-2534.4, 1973],
      [-2545, 1973],
    ];
    stair.forEach((p, i) =>
      run(out, p, stair[(i + 1) % 4], (wall, length) => {
        clad(wall, grey, length, foot, 110.9);
        if (lod < 2)
          for (const m of [10.5, 15, 19.6, 24, 28.5, 33]) {
            wall.use(lilac).face([
              [0, up(m) - 0.75, 0.03],
              [length, up(m) - 0.75, 0.03],
              [length, up(m) + 0.75, 0.03],
              [0, up(m) + 0.75, 0.03],
            ]);
            if (i === 1 || i === 2)
              strips(wall, i === 1 ? 2 : length - 3.4, i === 1 ? 4 : length - 1, [[up(m) - 0.7, up(m) + 0.7]], {
                step: 1,
                frame: light,
                glass: blue,
                look: lilac,
                deep: 0.08,
              });
          }
      }),
    );
    lid(out, stair, 110.5);
    out.glass(
      [
        [-2582, 108.4, 1992.6],
        [-2546, 108.4, 1992.6],
        [-2546, 116, n - 0.1],
        [-2582, 116, n - 0.1],
      ].reverse(),
      blue,
    );
    side(-2534.4, 1994.6, -2534.4, n, (wall, length) =>
      panel(wall, { x: 0, y: 83, w: length, h: 25, cols: 2, rows: 12, frame: light, glass: blue, deep: 0 }),
    );
    lid(
      out,
      [
        [-2534.4, n],
        [-2524, n],
        [-2524, 1979.6],
        [-2534.4, 1984],
      ],
      83.1,
    );
    side(-2524, 1979.4, -2534.4, 1984, (wall, length) => {
      panel(wall, { x: 0, y: foot, w: length, h: 83.3 - foot, cols: 7, rows: 6, frame: light, glass: aqua, deep: 0 });
      if (lod < 2)
        wall
          .at(0, 0, 0.08)
          .use(light)
          .wall(
            2,
            7,
            70.2,
            73.4,
            [0, 1].map((i) => ({
              x: 2.3 + i * 2.2,
              y: 70.3,
              w: 2.1,
              h: 2.7,
              fill: 'doors',
              frame: light,
              glass: { room: 'lobby' },
              sill: false,
            })),
          );
    });
    const fan = [
      [-2518.4, 2000.2],
      [-2513.6, 2002.8],
      [-2508.1, 2005],
      [-2505.4, 1998],
      [-2504.4, 1992.8],
      [-2504.2, 1982.5],
      [-2505.1, 1977],
      [-2508, 1969.3],
      [-2518.1, 1973.7],
      [-2524, 1979.4],
    ];
    const y = (x) => 84.4 + ((x + 2524) / 20) * 2.2;
    fan.forEach((p, i) => {
      const q = fan[(i + 1) % fan.length];
      if (i === fan.length - 1) return;
      run(out, p, q, (wall, length) => {
        wall.use(concrete).face([
          [0, foot, 0],
          [length, foot, 0],
          [length, y(q[0]), 0],
          [0, y(p[0]), 0],
        ]);
        if (lod === 0) {
          for (let k = 1; k < 4; k++)
            wall.use(groove).box(length / 2, foot + k * 4, 0.004, length, 0.05, 0.02, ['back', 'left', 'right']);
          wall.use(groove).box(length / 2, foot, 0.004, 0.05, 14, 0.02, ['back']);
        }
        if (i === 7)
          panel(wall, {
            x: 5.6,
            y: foot,
            w: length - 5.6,
            h: 83.6 - foot,
            cols: 4,
            rows: 7,
            frame: light,
            glass: aqua,
            deep: -0.06,
          });
      });
    });
    out.use(roof).face([...fan].map(([x, z]) => [x, y(x), z]).concat([[-2524, y(-2524), 1998]]));
  },
});
