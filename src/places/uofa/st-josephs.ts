// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, sheet } from './facade.ts';

const brick = { surface: 'brick.white', tint: [174, 118, 90], wear: 0.4 };
const stone = { surface: 'panel.stone', tint: [212, 200, 174], wear: 0.25 };
const frame = { surface: 'wood.painted', tint: [244, 243, 238] };
const metal = { surface: 'steel.painted', tint: [150, 152, 150] };
const slate = { surface: 'roof.slate', tint: [132, 136, 130] };
const g = 74.9;
const foot = 74.1;
const rows = [
  [0.3, 1.6],
  [3.1, 4.9],
  [6.4, 8.1],
  [9.6, 11.2],
].map((r) => r.map((y) => y + g));
const top = g + 12.5;

const sashes = (wall, xs, floors, w = 1.05) =>
  floors.flatMap(([a, b]) =>
    xs.map((x) => {
      if (wall.lod === 0) {
        wall
          .use({ surface: 'brick.white', tint: [120, 74, 58] })
          .box(x, a - 0.12, 0.05, w + 0.16, 0.12, 0.12, ['back']);
        wall.use({ surface: 'brick.white', tint: [136, 82, 62] }).box(x, b, 0.02, w + 0.3, 0.3, 0.04, ['back']);
      }
      return {
        x: x - w / 2,
        y: a,
        w,
        h: b - a,
        fill: 'sash',
        frame,
        panes: [1, 2],
        sill: false,
        glass: { room: 'office', blinds: 0.35 },
      };
    }),
  );

function oriel(wall, x) {
  const line = [
    [-1.55, 0],
    [-0.9, 0.75],
    [0.9, 0.75],
    [1.55, 0],
  ];
  const head = rows[2][1] + 0.55;
  for (let i = 0; i < 3; i++) {
    const [a, b] = [line[i], line[i + 1]];
    run(wall, [x + a[0], a[1]], [x + b[0], b[1]], (f, l) => {
      const xs = i === 1 ? [l / 2 - 0.42, l / 2 + 0.42] : [l / 2];
      clad(
        f,
        stone,
        l,
        foot,
        head,
        wall.lod === 2
          ? []
          : rows
              .slice(0, 3)
              .flatMap(([p, q]) =>
                xs.map((c) => ({
                  x: c - 0.31,
                  y: p,
                  w: 0.62,
                  h: q - p,
                  fill: 'sash',
                  frame,
                  panes: [1, 2],
                  sill: false,
                  glass: { room: 'office', blinds: 0.35 },
                })),
              ),
      );
      if (i === 1 && wall.lod < 2) f.use(brick).box(l / 2, rows[1][1] + 0.35, 0.02, 1.3, 0.8, 0.03, ['back']);
    });
  }
  for (let i = 0; i < 3; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const q = [
      [x + a[0], head, a[1]],
      [x + b[0], head, b[1]],
      [x + b[0] * 0.7, head + 0.6, 0],
      [x + a[0] * 0.7, head + 0.6, 0],
    ];
    wall.use(stone).face(q);
  }
}

export const josephs = campus({
  id: 'uofa-st-josephs',
  name: "St. Joseph's College",
  at: [-2219, 2240],
  base: g,
  radius: 42,
  height: 21,
  replaces: [227342],
  stop: [
    [
      [-2185.3, 2237.9],
      [-2187, 2224.8],
      [-2214.8, 2223.3],
      [-2223, 2223.3],
      [-2250.6, 2225],
      [-2254.4, 2235.9],
      [-2253.7, 2241.3],
      [-2253.6, 2259.1],
      [-2243.5, 2259],
      [-2243.6, 2241.3],
      [-2217.2, 2241.9],
      [-2217.1, 2251.8],
      [-2209.8, 2251.8],
      [-2201.6, 2240],
      [-2201.5, 2253.2],
      [-2185.2, 2253],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2250.4, -2187.2, 2225.7, 2237.4];
    const centres = [-2191.2, -2218.9, -2246.2];
    const spans = [
      [-2195.2, -2214.9],
      [-2222.9, -2242.2],
    ];
    for (const [a, b] of spans)
      side(a, n, b, n, (wall, length) => {
        const from = (u) => (a === -2222.9 ? u - 4 : length - (u - 4));
        const xs = [5.2, 7.9, 13.1, 15.8, 20.6, 22.6].map(from);
        for (const u of [10.8, 18.1]) oriel(wall, from(u));
        clad(wall, brick, length, foot, top, sashes(wall, xs, rows));
        if (lod < 2) wall.use(stone).box(length / 2, top - 0.25, 0.06, length, 0.25, 0.16, ['back']);
      });
    centres.forEach((c, i) => {
      const main = i === 1;
      const z = main ? 2223.9 : 2224.9;
      side(c + 4, z, c - 4, z, (wall, length) => {
        const m = length / 2;
        const list = sashes(wall, [m - 2.95, m + 2.95], rows);
        if (!main) {
          list.push(...sashes(wall, [m], rows.slice(3)));
          oriel(wall, m);
        }
        clad(wall, brick, length, foot, top, list);
        wall.use(brick).face([
          [0, top, 0],
          [length, top, 0],
          [length, top + 0.5, 0],
          [m + 2.9, top + 0.5, 0],
          [m + 2.9, top + 1.1, 0],
          [m, g + 16.4, 0],
          [m - 2.9, top + 1.1, 0],
          [m - 2.9, top + 0.5, 0],
          [0, top + 0.5, 0],
        ]);
        if (lod === 2) return;
        for (const d of [-1, 1]) {
          wall.use(stone).tube(
            [
              [m + d * 2.95, top + 1.2, -0.05],
              [m, g + 16.5, -0.05],
            ],
            0.16,
            4,
          );
          wall.use(stone).box(m + d * 3, top - 0.3, 0, 0.5, 1.6, 0.5);
          wall.use(stone).box(m + d * 3.8, top - 0.5, 0, 0.44, 1.3, 0.5);
          if (lod === 0) {
            wall.use(stone).spire(m + d * 3, top + 1.3, 0, 0.36, 0.36, 0.6, 4);
            wall.use(stone).lathe(
              m + d * 3.8,
              top + 0.8,
              0,
              [
                [0.16, 0],
                [0.2, 0.2],
                [0.12, 0.4],
                [0, 0.46],
              ],
              8,
            );
          }
        }
        if (!main) return;
        wall.use(stone).box(m, g + 15.6, 0.02, 0.4, 1.1, 0.5);
        wall.use(stone).box(m, g + 16.5, 0, 0.22, 2, 0.22);
        wall.use(stone).box(m, g + 17.5, 0, 1, 0.22, 0.2);
        if (lod === 0)
          wall.use(stone).tube(
            Array.from({ length: 13 }, (_, k) => [
              m + 0.36 * Math.cos((k * Math.PI) / 6),
              g + 17.6 + 0.36 * Math.sin((k * Math.PI) / 6),
              0,
            ]),
            0.05,
            5,
          );
        wall.use(stone).box(m, g + 12.4, 0.04, 0.8, 1, 0.1, ['back']);
        wall.use(stone).box(m, g + 9.5, 0.05, 1.5, 2, 0.12, ['back']);
        panel(wall, {
          x: m - 0.5,
          y: g + 9.7,
          w: 1,
          h: 1.5,
          cols: 1,
          rows: 2,
          frame,
          glass: { room: 'office' },
          deep: -0.13,
        });
        const p = wall.at(0, 0, 0.7);
        p.use(stone).wall(m - 2.5, m + 2.5, foot, g + 5.4, [
          {
            x: m - 1.05,
            y: g + 0.9,
            w: 2.1,
            h: 3.7,
            fill: 'doors',
            frame: metal,
            head: 'arch',
            sill: false,
            glass: { room: 'lobby' },
          },
        ]);
        for (const d of [-2.45, 2.45]) wall.use(stone).box(m + d, foot, 0.35, 0.1, g + 5.4 - foot, 0.7);
        wall.use(stone).box(m, g + 5.4, 0.45, 5.3, 0.35, 1);
        if (lod === 0) for (const d of [-1.95, 1.95]) p.use(stone).box(m + d, g + 0.2, 0.08, 0.5, 4.4, 0.16, ['back']);
        p.sign(m, g + 5.05, 0.05, 3.9, 0.4, { text: "ST JOSEPH'S COLLEGE", board: null, ink: [70, 66, 60] });
        panel(wall, {
          x: m - 0.95,
          y: g + 6.5,
          w: 1.9,
          h: 1.7,
          cols: 2,
          rows: 2,
          frame,
          glass: { room: 'office' },
          deep: -0.1,
        });
        wall.use(stone).box(m, g + 5.8, 0.1, 2.3, 0.7, 0.2, ['back']);
        for (const d of [-2.1, 2.1]) wall.use(stone).column(m + d, g + 5.75, 0.55, 2.6, 0.17, 'plain');
        wall.use(stone).box(m, g + 8.35, 0.45, 5.1, 0.3, 1);
        wall.use(stone).box(m, g + 8.65, 0.4, 4.8, 0.75, 0.8);
        wall.use('concrete').steps(m, foot + 0.6, 0.75, 4.6, 5, 0.17, 0.34);
        for (const d of [-6.4, 6.4]) {
          const s = wall.at(m + d, foot + 0.55, 1.9);
          s.use({ surface: 'wood.painted', tint: [176, 164, 146] }).box(0, 0.42, 0, 1.9, 0.07, 0.45);
          s.use({ surface: 'wood.painted', tint: [176, 164, 146] }).box(0, 0.55, -0.24, 1.9, 0.38, 0.05);
          for (const x of [-0.8, 0.8]) s.use('iron.painted').box(x, 0, -0.03, 0.06, 0.62, 0.5);
        }
        for (const d of [-2.6, 2.6]) {
          wall.use(stone).box(m + d, foot, 1.5, 0.5, 1.5, 2);
          if (lod === 0) {
            const r = (d * 1.35) / 2.6;
            wall.use('iron.painted').tube(
              [
                [m + r, g + 1.9, 0.9],
                [m + r, g + 1.8, 1.1],
                [m + r, g + 0.9, 2.5],
                [m + r, foot + 0.6, 2.5],
              ],
              0.035,
              5,
            );
          }
        }
      });
      for (const d of [1, -1])
        side(c + d * 4, d > 0 ? n + 0.1 : z, c + d * 4, d > 0 ? z : n + 0.1, (wall, length) =>
          clad(wall, brick, length, foot, top + 0.5),
        );
      const back = main ? 2230.8 : 2235.8;
      const [low, high] = [top - 0.2, g + 16.2];
      sheet(out, slate, [
        [c - 3.7, low, z + 0.3],
        [c - 3.7, low, back],
        [c, high, back],
        [c, high, z + 0.3],
      ]);
      sheet(out, slate, [
        [c + 3.7, low, back],
        [c + 3.7, low, z + 0.3],
        [c, high, z + 0.3],
        [c, high, back],
      ]);
      if (!main)
        out.use(brick).face([
          [c - 3.7, low, back],
          [c + 3.7, low, back],
          [c, high, back],
        ]);
    });
    const [a, b, ridge] = [-2229, -2210.4, 2230.8];
    sheet(out, slate, [
      [a, top, 2235.2],
      [b, top, 2235.2],
      [b, g + 16.4, ridge],
      [a, g + 16.4, ridge],
    ]);
    sheet(out, slate, [
      [a, g + 16.4, ridge],
      [b, g + 16.4, ridge],
      [b, top, 2226.6],
      [a, top, 2226.6],
    ]);
    out.use(brick).face([
      [b, top - 0.4, 2235.2],
      [b, top - 0.4, 2226.6],
      [b, top, 2226.6],
      [b, g + 16.6, ridge],
      [b, top, 2235.2],
    ]);
    out.use(brick).face([
      [a, top - 0.4, 2226.6],
      [a, top - 0.4, 2235.2],
      [a, top, 2235.2],
      [a, g + 16.6, ridge],
      [a, top, 2226.6],
    ]);
    side(e, s, e, n, (wall, length) => clad(wall, brick, length, foot, top, sashes(wall, [2, 4.6, 7.2, 9.8], rows)));
    side(w, n, w, s, (wall, length) => clad(wall, brick, length, foot, top, sashes(wall, [2, 4.6, 7.2, 9.8], rows)));
    side(w, s, e, s, (wall, length) =>
      clad(
        wall,
        brick,
        length,
        foot,
        top,
        sashes(
          wall,
          Array.from({ length: 20 }, (_, i) => 1.9 + i * 3.12),
          rows.slice(1),
        ),
      ),
    );
    const ring = [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
    ];
    lid(out, ring, g + 12.1);
    coping(out, ring, top, stone, { drop: 0.3 });
    const [cw, ce, cs, cm] = [-2253.7, -2243.6, 2259, -2248];
    const nave = (wall, length, from, eaves) => {
      const step = (length - from - 1) / 5;
      const mid = Array.from({ length: 5 }, (_, i) => from + 0.5 + step * (i + 0.5));
      const list =
        lod < 2
          ? mid.flatMap((x) => [
              {
                x: x - 0.65,
                y: g + 2.7,
                w: 1.3,
                h: 2.5,
                fill: 'fixed',
                head: 'arch',
                frame,
                panes: [2, 3],
                sill: false,
                glass: { room: 'lobby', tint: [150, 168, 176] },
              },
              {
                x: x - 0.45,
                y: g + 0.2,
                w: 0.9,
                h: 1.4,
                fill: 'fixed',
                frame,
                panes: [1, 2],
                sill: false,
                glass: { room: 'office' },
              },
            ])
          : [];
      clad(wall, brick, length, foot, eaves, list);
      if (lod === 2) return;
      for (let i = 0; i <= 5; i++) {
        const x = from + 0.5 + step * i;
        const wide = i % 5 ? 0.6 : 1.1;
        wall.use(brick).box(x, foot, 0.35, wide, g + 2.6 - foot, 0.7);
        wall.use(stone).box(x, foot, 0.38, wide + 0.1, 1.3, 0.8);
        wall.use(stone).box(x, g + 2.6, 0.32, wide + 0.06, 0.3, 0.68);
        wall.use(brick).box(x, g + 2.9, 0.2, wide, 2.2, 0.4);
        wall.use(stone).box(x, g + 5.1, 0.18, wide + 0.06, 0.3, 0.4);
      }
    };
    side(cw, 2236, cw, cs, (wall, length) => {
      nave(wall, length, 5.4, g + 6);
      if (lod < 2)
        for (const x of [1.4, 3.8])
          for (const [a, b] of [
            [0.2, 1.6],
            [3, 4.9],
          ])
            panel(wall, {
              x: x - 0.5,
              y: g + a,
              w: 1,
              h: b - a,
              cols: 1,
              rows: 2,
              frame,
              glass: { room: 'office' },
              deep: -0.04,
            });
    });
    side(ce, cs, ce, s, (wall, length) => nave(wall.at(0, 0, 0), length, 4, g + 7));
    side(cw, cs, ce, cs, (wall, length) => {
      clad(wall, brick, length, foot, g + 6);
      wall.use(brick).face([
        [0, g + 6, 0],
        [length, g + 6, 0],
        [length, g + 7.4, 0],
        [cm - cw, g + 12, 0],
        [0, g + 6.4, 0],
      ]);
      if (lod < 2)
        wall.use(stone).tube(
          [
            [0, g + 6.4, -0.1],
            [cm - cw, g + 12.05, -0.1],
            [length, g + 7.4, -0.1],
          ],
          0.17,
          4,
        );
    });
    if (lod < 2) {
      const copper = { surface: 'panel.metal', tint: [186, 180, 152], wear: 0.3 };
      out.use(copper).box(cm, g + 10.6, 2250, 1.5, 2.2, 1.5);
      out.use(copper).box(cm, g + 12.8, 2250, 1.1, 1.8, 1.1);
      if (lod === 0)
        for (const t of [0, 1, 2, 3])
          out
            .at(cm, 0, 2250, (t * Math.PI) / 2)
            .at(0, 0, 0.56)
            .use({ surface: 'panel.metal', tint: [110, 104, 88] })
            .louvres(-0.35, 0.35, g + 13, g + 14.3, 0.02);
      out.use(copper).box(cm, g + 14.6, 2250, 1.3, 0.2, 1.3);
      out.use(copper).spire(cm, g + 14.8, 2250, 1, 1, 3.6, 8);
      if (lod === 0)
        for (const a of [-0.55, 0.55])
          for (const b of [-0.55, 0.55]) out.use(copper).spire(cm + a, g + 14.8, 2250 + b, 0.24, 0.24, 0.9, 4);
      out.use('iron.painted').box(cm, g + 18.3, 2250, 0.09, 1, 0.09);
      out.use('iron.painted').box(cm, g + 18.8, 2250, 0.09, 0.09, 0.6);
    }
    sheet(out, slate, [
      [cw - 0.2, g + 5.8, cs + 0.2],
      [cm, g + 11.5, cs + 0.2],
      [cm, g + 11.5, 2241.4],
      [cw - 0.2, g + 5.8, 2241.4],
    ]);
    sheet(out, slate, [
      [cm, g + 11.5, cs + 0.2],
      [ce + 0.2, g + 7, cs + 0.2],
      [ce + 0.2, g + 7, 2241.4],
      [cm, g + 11.5, 2241.4],
    ]);
    out.use(brick).face([
      [ce, g + 6, 2241.4],
      [cw, g + 6, 2241.4],
      [cm, g + 11.5, 2241.4],
    ]);
    lid(
      out,
      [
        [cw, 2241.4],
        [ce, 2241.4],
        [ce, s],
        [cw, s],
      ],
      g + 6.1,
    );
    const wing = (x0, x1, z0, z1, y) => {
      side(x0, z1, x1, z1, (wall, length) => clad(wall, brick, length, foot, y));
      side(x1, z1, x1, z0, (wall, length) => clad(wall, brick, length, foot, y));
      side(x0, z0, x0, z1, (wall, length) => clad(wall, brick, length, foot, y));
      lid(
        out,
        [
          [x0, z1],
          [x1, z1],
          [x1, z0],
          [x0, z0],
        ],
        y - 0.2,
      );
    };
    wing(-2201.5, -2185.2, s, 2253, g + 7.1);
    wing(-2217.2, -2209.8, s, 2251.8, g + 4.6);
    wing(-2225.6, -2217.2, s, 2241.8, g + 6.1);
  },
});
