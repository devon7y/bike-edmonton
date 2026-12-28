// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, sheet } from './facade.ts';

const brick = { surface: 'brick.white', tint: [180, 102, 84], wear: 0.3 };
const stone = { surface: 'panel.stone', tint: [212, 206, 190], wear: 0.2 };
const base = { surface: 'panel.stone', tint: [178, 174, 164], wear: 0.4 };
const slate = { surface: 'roof.slate', tint: [104, 108, 122] };
const frame = { surface: 'wood.painted', tint: [236, 234, 226] };
const wood = { surface: 'wood.painted', tint: [122, 72, 40] };
const foot = 73;
const g = 73.9;
const rows = [
  [2.7, 4.9],
  [6.8, 9],
  [10.2, 12.4],
  [13.6, 15.8],
].map((r) => r.map((y) => y + g));

const pairs = (wall, xs, floors, w = 2.3) => {
  const list = [];
  for (const [y0, y1] of floors)
    for (const x of xs) {
      list.push(
        {
          x: x - w / 2 + 0.2,
          y: y0,
          w: w / 2 - 0.28,
          h: y1 - y0,
          fill: 'sash',
          frame,
          panes: [1, 2],
          sill: false,
          glass: { room: 'office', blinds: 0.35 },
        },
        {
          x: x + 0.08,
          y: y0,
          w: w / 2 - 0.28,
          h: y1 - y0,
          fill: 'sash',
          frame,
          panes: [1, 2],
          sill: false,
          glass: { room: 'office', blinds: 0.35 },
        },
      );
      if (wall.lod === 2) continue;
      const bars = [
        [x, y1, w + 0.1, 0.24],
        [x, y0 - 0.22, w + 0.1, 0.22],
        ...(wall.lod === 0
          ? [
              [x - w / 2 + 0.1, y0, 0.2, y1 - y0],
              [x + w / 2 - 0.1, y0, 0.2, y1 - y0],
              [x, y0, 0.16, y1 - y0],
            ]
          : []),
      ];
      for (const [a, b, c, d] of bars) wall.use(stone).box(a, b, 0.04, c, d, 0.08, ['back']);
    }
  return list;
};
const belts = (wall, length) => {
  wall.use(base).face([
    [0, foot, 0.05],
    [length, foot, 0.05],
    [length, g + 1.5, 0.05],
    [0, g + 1.5, 0.05],
  ]);
  if (wall.lod === 2) return;
  for (const [y, h] of [
    [g + 6.1, 0.35],
    [g + 16.2, 0.45],
  ])
    wall.use(stone).box(length / 2, y, 0.06, length, h, 0.14, ['back']);
};
const cellar = (wall, xs) => {
  if (wall.lod === 0)
    for (const x of xs)
      for (const d of [-0.6, 0.6])
        panel(wall, {
          x: x + d - 0.45,
          y: g + 0.4,
          w: 0.9,
          h: 0.7,
          cols: 1,
          rows: 1,
          frame,
          glass: { room: 'office' },
          deep: -0.08,
        });
};

export const stephens = campus({
  id: 'uofa-old-st-stephens',
  name: "Old St. Stephen's College",
  at: [-2030, 2244],
  base: g,
  radius: 38,
  height: 27,
  replaces: [227336],
  stop: [
    [
      [-2022.2, 2216.9],
      [-2026, 2216.8],
      [-2030.4, 2218.9],
      [-2031, 2237.4],
      [-2054.6, 2237.6],
      [-2054.2, 2251],
      [-2029.2, 2250.7],
      [-2029, 2269.6],
      [-2016.7, 2269.5],
      [-2014.6, 2252.3],
      [-2014.6, 2238],
      [-2017.4, 2219.4],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [e, w, s, n] = [-2016.9, -2030.6, 2269.6, 2219.1];
    const top = g + 17.6;
    const [ts, tn, tx] = [2252.2, 2238.1, -2017];
    const wing = (a, b, xs) =>
      side(e, a, e, b, (wall, length) => {
        clad(wall, brick, length, foot, top, pairs(wall, xs, rows));
        belts(wall, length);
        cellar(wall, xs);
      });
    wing(s, ts, [2.5, 6.4, 10.4, 14.3]);
    wing(tn, n, [4.7, 8.6, 12.6, 16.5]);
    for (const [x, z, x2, z2] of [
      [w, s, e, s],
      [e, n, w, n],
    ])
      side(x, z, x2, z2, (wall, length) => {
        const list = pairs(wall, z === s ? [2.6, length - 2.4] : [2.4, length - 2.6], [rows[0]]);
        if (lod < 2)
          for (const [y0, y1] of rows.slice(1))
            list.push({
              x: length / 2 - 1.2,
              y: y0 - 0.4,
              w: 2.4,
              h: y1 - y0 + 0.4,
              fill: 'fixed',
              panes: [3, 2],
              frame,
              sill: false,
              glass: { room: 'office' },
            });
        clad(wall, brick, length, foot, top, list);
        belts(wall, length);
        if (lod === 2) return;
        const x0 = z === s ? length - 6.2 : 6.2;
        const p = wall.at(0, 0, 2.2);
        p.use(brick).wall(x0 - 2, x0 + 2, foot, g + 5.4, [
          { x: x0 - 0.75, y: g + 0.9, w: 1.5, h: 2.6, fill: 'door', frame: wood, sill: false },
        ]);
        for (const x of [x0 - 1.9, x0 + 1.9]) wall.use(brick).box(x, foot, 1.05, 0.2, g + 5.4 - foot, 2.1);
        wall.use(stone).box(x0, g + 5.4, 1.1, 4.3, 0.3, 2.5);
      });
    side(w, 2250.8, w, s, (wall, length) => {
      const xs = [3.2, 7.1, 11, 14.9];
      clad(wall, brick, length, foot, top, pairs(wall, xs, rows));
      belts(wall, length);
    });
    side(w, n, w, 2237.5, (wall, length) => {
      const xs = [3.2, 7.1, 11, 14.9];
      clad(wall, brick, length, foot, top, pairs(wall, xs, rows));
      belts(wall, length);
    });
    for (const [a, b] of [
      [s, 2251],
      [2237.4, n],
    ]) {
      const ring = [
        [w, a],
        [e, a],
        [e, b],
        [w, b],
      ];
      lid(out, ring, g + 17.2);
      coping(out, ring, top, stone, { drop: 0.35 });
    }
    side(e, ts, e, tn, (wall, length) => {
      const m = length / 2;
      const list = [];
      for (const d of [-3, 3])
        for (const [y0, y1] of rows.slice(1))
          list.push({
            x: m + d - 0.45,
            y: y0,
            w: 0.9,
            h: y1 - y0,
            fill: 'sash',
            frame,
            panes: [1, 2],
            sill: false,
            glass: { room: 'office' },
          });
      clad(wall, brick, length, foot, g + 23.9, list);
      if (lod === 2) return;
      wall.use(stone).box(m, g + 5.6, 0.06, 3.7, 10.3, 0.12, ['back']);
      for (const [y0, y1] of rows.slice(1))
        panel(wall, {
          x: m - 1.5,
          y: y0,
          w: 3,
          h: y1 - y0,
          cols: 3,
          rows: 2,
          frame,
          glass: { room: 'office' },
          deep: -0.14,
        });
      for (const d of [-2.9, 2.9]) {
        wall.use(stone).box(m + d, g + 2.5, 0.05, 2.1, 2.5, 0.1, ['back']);
        panel(wall, {
          x: m + d - 0.9,
          y: g + 2.7,
          w: 1.8,
          h: 2,
          cols: 3,
          rows: 2,
          frame,
          glass: { room: 'office' },
          deep: -0.12,
        });
      }
      wall.use(stone).box(m, foot, 0.4, 3.8, g + 5.4 - foot, 0.8);
      wall.use(stone).prism(
        [
          [m - 2, 0.9],
          [m + 2, 0.9],
          [m + 2, 0],
          [m - 2, 0],
        ],
        g + 5.4,
        g + 6.4,
      );
      wall
        .at(0, 0, 0.82)
        .use(stone)
        .wall(m - 1.4, m + 1.4, g + 0.8, g + 4.4, [
          { x: m - 1, y: g + 0.8, w: 2, h: 3.2, fill: 'doors', frame: wood, head: 'arch', sill: false },
        ]);
      wall.use('concrete').steps(m, foot + 0.4, 0.8, 4.4, 4, 0.17, 0.34);
      wall.use(stone).box(m, g + 17.4, 0.06, 5.2, 3.3, 0.12, ['back']);
      panel(wall, {
        x: m - 2.35,
        y: g + 17.7,
        w: 4.7,
        h: 2.7,
        cols: 5,
        rows: 2,
        frame,
        glass: { room: 'lobby' },
        deep: -0.14,
      });
      if (lod === 0)
        for (let i = 1; i < 5; i++) wall.use(stone).box(m - 2.35 + i * 0.94, g + 17.7, 0.14, 0.13, 2.7, 0.1, ['back']);
      for (const [y, h] of [
        [g + 16.3, 0.4],
        [g + 21.6, 0.3],
        [g + 23.7, 0.3],
      ])
        wall.use(stone).box(m, y, 0.07, length, h, 0.18, ['back']);
      wall.use(brick).box(m, g + 23.7, -0.2, 3, 1.3, 0.5);
      wall.use(stone).box(m, g + 25, -0.2, 3.2, 0.22, 0.6);
      wall.use(stone).face([
        [m, g + 22.3, 0.12],
        [m + 0.9, g + 23.2, 0.12],
        [m + 0.95, g + 24.6, 0.12],
        [m - 0.95, g + 24.6, 0.12],
        [m - 0.9, g + 23.2, 0.12],
      ]);
    });
    for (const z of [ts, tn]) {
      const r = 2.65;
      const oct = Array.from({ length: 8 }, (_, i) => {
        const t = Math.PI / 8 - (Math.PI * i) / 4;
        return [tx + 0.4 + r * Math.cos(t), z + r * Math.sin(t)];
      });
      const wide = oct.map(([x, y]) => [tx + 0.4 + (x - tx - 0.4) * 1.07, z + (y - z) * 1.07]);
      oct.forEach((a, i) =>
        run(out, a, oct[(i + 1) % 8], (wall, length) => {
          clad(wall, brick, length, foot, g + 23);
          wall.use(base).face([
            [0, foot, 0.04],
            [length, foot, 0.04],
            [length, g + 1.5, 0.04],
            [0, g + 1.5, 0.04],
          ]);
          if (lod === 2) return;
          for (const [y, h] of [
            [g + 6.1, 0.35],
            [g + 16.2, 0.4],
            [g + 20.6, 0.3],
          ])
            wall.use(stone).box(length / 2, y, 0.06, length + 0.06, h, 0.16, ['back']);
          if (i % 2 === 0)
            for (const y of [2.8, 7.4, 11, 14.4, 18]) {
              panel(wall, {
                x: length / 2 - 0.36,
                y: g + y,
                w: 0.72,
                h: 1.5,
                cols: 1,
                rows: 2,
                frame,
                glass: { room: 'office' },
                deep: -0.05,
              });
              if (lod === 0) wall.use(stone).box(length / 2, g + y - 0.2, 0.08, 1, 0.2, 0.14, ['back']);
            }
        }),
      );
      wide.forEach((a, i) =>
        run(out, a, wide[(i + 1) % 8], (wall, length) => {
          clad(wall, brick, length, g + 22.7, g + 24.6);
          if (lod === 2) return;
          wall.use(stone).box(length / 2, g + 22.6, 0.05, length + 0.08, 0.25, 0.2, ['back']);
          for (const x of [length * 0.2, length * 0.8]) {
            wall.use(brick).box(x, g + 24.6, -0.18, length * 0.4, 0.8, 0.36);
            wall.use(stone).box(x, g + 25.4, -0.18, length * 0.42, 0.18, 0.46);
          }
          wall.use(stone).box(length / 2, g + 24.55, -0.18, length * 0.24, 0.12, 0.46);
        }),
      );
      lid(out, wide, g + 24.3);
      out.use(stone).face(wide.map(([x, q]) => [x, g + 22.7, q]).reverse());
    }
    const [rz0, rz1, ridge] = [2237.4, 2251, 2244.3];
    sheet(out, slate, [
      [-2031, g + 20.4, rz1 + 2.4],
      [e - 1, g + 20.4, rz1 + 2.4],
      [e - 1, g + 25.4, ridge + 0.8],
      [-2031, g + 25.4, ridge + 0.8],
    ]);
    sheet(out, slate, [
      [-2031, g + 25.4, ridge + 0.8],
      [e - 1, g + 25.4, ridge + 0.8],
      [e - 1, g + 20.4, rz0 - 1.2],
      [-2031, g + 20.4, rz0 - 1.2],
    ]);
    for (const [z, way] of [
      [rz1 + 2.4, 1],
      [rz0 - 1.2, -1],
    ])
      run(out, way > 0 ? [-2031, z] : [e - 0.4, z], way > 0 ? [e - 0.4, z] : [-2031, z], (wall, length) =>
        clad(wall, brick, length, g + 17, g + 20.5),
      );
    side(-2031, rz0 - 1.2, -2031, rz1 + 2.4, (wall, length) => {
      clad(wall, brick, length, g + 15, g + 20.4);
      const m = ridge + 0.8 - rz0 + 1.2;
      wall.use(brick).face([
        [0, g + 20.4, 0],
        [length, g + 20.4, 0],
        [m, g + 25.5, 0],
      ]);
      if (lod < 2)
        for (const d of [-7, 7])
          panel(wall, {
            x: m + d - 0.5,
            y: g + 18,
            w: 1,
            h: 2,
            cols: 1,
            rows: 2,
            frame,
            glass: { room: 'office' },
            deep: -0.05,
          });
    });
    const [x0, x1] = [-2054.4, -2031];
    const eave = g + 16.6;
    const xs = [2.8, 6.6, 10.4, 14.2, 18, 21.8];
    for (const [z, way] of [
      [rz1, 1],
      [rz0, -1],
    ]) {
      run(out, way > 0 ? [x0, z] : [x1 + 0.4, z], way > 0 ? [x1 + 0.4, z] : [x0, z], (wall, length) => {
        clad(
          wall,
          brick,
          length,
          foot,
          eave,
          pairs(
            wall,
            xs.map((x) => (way > 0 ? x : length - x)),
            rows,
          ),
        );
        belts(wall, length);
      });
      sheet(out, slate, [
        [x0, eave - 0.2, z + way * 0.4],
        [x1, eave - 0.2, z + way * 0.4],
        [x1, g + 21.9, ridge],
        [x0, g + 21.9, ridge],
      ]);
      if (lod < 2)
        for (const x of xs) {
          const d = out.at(x0 + x, 0, z - way * 1.6, way > 0 ? 0 : Math.PI);
          panel(d, {
            x: -0.9,
            y: eave + 1.1,
            w: 1.8,
            h: 1.3,
            cols: 2,
            rows: 1,
            frame,
            glass: { room: 'office' },
            deep: 0,
          });
          d.use(slate).box(0, eave + 2.4, -1, 2.3, 0.18, 2.4);
          for (const q of [-1, 1]) d.use(slate).box(q, eave + 0.6, -1, 0.14, 1.9, 2);
        }
    }
    side(x0, rz0, x0, rz1, (wall, length) => {
      const m = ridge - rz0;
      const list =
        lod < 2
          ? rows.map(([a, b]) => ({ x: m - 0.6, y: a - 0.3, w: 1.2, h: b - a + 0.3, fill: 'door', frame, sill: false }))
          : [];
      clad(wall, brick, length, foot, eave, list);
      belts(wall, length);
      wall.use(brick).face([
        [0, eave, 0],
        [length, eave, 0],
        [length, eave + 0.7, 0],
        [m, g + 22.6, 0],
        [0, eave + 0.7, 0],
      ]);
      if (lod < 2) {
        wall.use(stone).tube(
          [
            [0, eave + 0.7, -0.1],
            [m, g + 22.6, -0.1],
            [length, eave + 0.7, -0.1],
          ],
          0.16,
          4,
        );
        wall.use(stone).box(m, g + 22.4, -0.1, 0.9, 0.9, 0.5);
        if (lod === 0) {
          for (let k = 0; k < 3; k++) wall.use('iron.painted').box(m, g + 6.4 + k * 3.4, 0.7, 5, 0.1, 1.4);
          for (let k = 0; k < 2; k++)
            wall.use('iron.painted').tube(
              [
                [m - 2.4, g + 6.4 + k * 3.4, 1],
                [m + 2.4, g + 9.8 + k * 3.4, 1],
              ],
              0.07,
              4,
            );
          for (let k = 0; k < 3; k++)
            wall.use('iron.painted').railing(
              [
                [m - 2.5, g + 6.5 + k * 3.4, 1.4],
                [m + 2.5, g + 6.5 + k * 3.4, 1.4],
              ],
              1.05,
              'pipe',
            );
        }
      }
    });
    lid(
      out,
      [
        [x0, rz1],
        [x1, rz1],
        [x1, rz0],
        [x0, rz0],
      ],
      eave - 0.6,
    );
  },
});
