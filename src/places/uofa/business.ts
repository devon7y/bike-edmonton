// @ts-nocheck
import { campus, pane, roof } from './kit.ts';

const brick = { surface: 'brick.buff', tint: [218, 166, 150], wear: 0.1 };
const cream = { surface: 'paint.matt', tint: [232, 220, 192], wear: 0.12 };
const cast = { surface: 'concrete', tint: [240, 234, 220], wear: 0.25 };
const black = { surface: 'paint.matt', tint: [44, 42, 42], wear: 0.15 };
const coping = { surface: 'paint.matt', tint: [206, 202, 194], wear: 0.2 };
const soffit = { surface: 'paint.matt', tint: [120, 92, 74], wear: 0.2 };
const glass = { room: 'office', mirror: 0.12 };
const far = { surface: 'glass.dark', tint: [140, 150, 164] };
const gravel = { surface: 'roof.gravel', tint: [226, 224, 220] };
const G = 71.1;
const TOP = 91;
const [W, E, S] = [-2085.3, -2003.1, 1922.4];
const bay = 3.03;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const [A, B, C] = [85.4, 81.1, 76.8];

function wallOf(wall, x0, x1, y0, y1, rows) {
  const list = rows.flatMap(([y, xs]) => xs.map((x) => ({ x, y, w: 2.45, h: 2.08 })));
  if (wall.lod === 2) {
    wall.use(brick).wall(x0, x1, y0, y1, []);
    for (const h of list)
      wall
        .at(0, 0, 0.04)
        .use(far)
        .wall(h.x, h.x + h.w, h.y, h.y + h.h, []);
    return;
  }
  wall.use(brick).wall(
    x0,
    x1,
    y0,
    y1,
    list.map((h) => ({ ...h, fill: 'fixed', panes: [2, 1], sill: false, depth: 0.55, frame: black, glass })),
  );
}
const spread = (long, from = 0.9) => {
  const n = Math.max(1, Math.floor((long - from * 2 + 0.6) / bay));
  const start = (long - n * bay + bay - 2.45) / 2;
  return Array.from({ length: n }, (_, i) => start + i * bay);
};
const flat = (out, look, x0, x1, z0, z1, y, up = true) =>
  out.use(look).face(
    up
      ? [
          [x0, y, z1],
          [x1, y, z1],
          [x1, y, z0],
          [x0, y, z0],
        ]
      : [
          [x0, y, z0],
          [x1, y, z0],
          [x1, y, z1],
          [x0, y, z1],
        ],
  );

function column(out, x, z, y1) {
  if (out.lod === 2) out.use(cast).box(x, G - 0.8, z, 0.8, y1 - G + 0.8, 0.8, ['top', 'bottom']);
  else
    out.use(cast).tube(
      [
        [x, G - 0.8, z],
        [x, y1, z],
      ],
      0.42,
      out.lod ? 8 : 14,
    );
}

function south(out) {
  const lod = out.lod;
  const s = out.at(W, 0, S);
  const X = (x) => x - W;
  const xs = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => X(-2051.15 + (from + i) * bay));
  const split = X(-2052.05);
  wallOf(s, 0, split, 83.3, TOP, [[A, xs(-11, -1)]]);
  wallOf(s, split, E - W, 74.2, TOP, [
    [A, xs(0, 14)],
    [B, xs(0, 14)],
    [C, xs(2, 14)],
  ]);
  s.at(0, 0, 0.06)
    .use(coping)
    .wall(-0.06, E - W + 0.06, TOP - 0.16, TOP + 0.05, []);
  const z1 = S - 2.5;
  flat(out, soffit, W, -2057.6, z1, S, 83.3, false);
  flat(out, soffit, -2057.6, -2052.05, S - 7, S, 83.3, false);
  run(out, [W, z1], [-2057.6, z1])[0]
    .use(brick)
    .wall(0, -2057.6 - W, G - 0.8, 83.3, []);
  out.use(brick).box(W + 0.25, G - 0.8, (S + z1) / 2, 0.5, 83.3 - G + 0.8, S - z1, ['top', 'bottom']);
  for (const x of [-2060.6, -2066.5, -2072.4, -2078.3]) column(out, x, S - 0.55, 83.3);
  const b = S - 1;
  const line = [
    [-2079.5, z1],
    [-2078.2, b],
    [-2059, b],
    [-2057.6, z1],
  ];
  for (let i = 0; i < 3; i++) {
    const [w, long] = run(out, line[i], line[i + 1]);
    w.use(cast).wall(0, long, 74.9, 77, []);
    if (lod === 2) w.use(far).wall(0, long, 77, 79.4, []);
    else {
      const n = Math.max(1, Math.round(long / 1.95));
      for (let k = 0; k < n; k++) {
        pane(w, (k * long) / n, ((k + 1) * long) / n, 77, 78.15, -0.05, { frame: black, glass });
        pane(w, (k * long) / n, ((k + 1) * long) / n, 78.25, 79.4, -0.05, { frame: black, glass });
        if (lod === 0) w.use(cast).box((k * long) / n, 77, 0, 0.12, 2.4, 0.12, ['top', 'bottom']);
      }
      w.use(cast).box(long / 2, 78.12, 0, long, 0.16, 0.14);
    }
  }
  const lid = [
    [-2079.5, z1],
    [-2057.6, z1],
    [-2059, b],
    [-2078.2, b],
  ];
  out.use(black).face([...lid].reverse().map(([x, z]) => [x, 79.4, z]));
  out.use(cast).face(lid.map(([x, z]) => [x, 74.9, z]));
  if (lod < 2) {
    const w = s.at(0, 0, -2.5);
    for (const x of [-2068.5, -2062.2])
      pane(w, X(x), X(x) + 2.6, G, 74.4, 0.04, { n: 2, m: 2, frame: black, glass: { room: 'lobby' } });
    pane(w, X(-2058.9), X(-2057.7), 79.9, 83, 0.04, { m: 2, frame: black, glass });
  }
  const d = S - 6.5;
  run(out, [-2057.6, S - 0.4], [-2057.6, d])[0]
    .use(brick)
    .wall(0, S - 0.4 - d, G - 0.8, 83.3, []);
  out.use(brick).box(-2057.9, G - 0.8, (z1 + S - 0.4) / 2, 0.6, 83.3 - G + 0.8, S - 0.4 - z1, ['top', 'bottom']);
  run(out, [-2052.05, d], [-2052.05, S])[0]
    .use(brick)
    .wall(0, S - d, G - 0.8, 83.3, []);
  const g = out.at(-2057.6, 0, d);
  const wide = 5.55;
  g.use(black).wall(0, wide, G - 0.8, 83.3, []);
  if (lod === 2)
    return g
      .at(0, 0, 0.03)
      .use(far)
      .wall(0.1, wide - 0.1, 75, 83.1, []);
  for (let k = 0; k < 6; k++)
    for (let j = 0; j < 4; j++)
      pane(
        g,
        0.06 + (k * (wide - 0.1)) / 6,
        0.02 + ((k + 1) * (wide - 0.1)) / 6,
        74.95 + j * 2.05,
        74.95 + (j + 1) * 2.05,
        0.03,
        { frame: black, glass: { room: 'lobby', mirror: 0.4, lit: 0.6 } },
      );
  const f = g.at(0, 0, 0.05);
  const put = (x, y, w, h, tint) => f.use({ surface: 'paint.matt', tint, wear: 0 }).wall(x, x + w, y, y + h, []);
  put(0.98, 81.15, 0.86, 1.95, [228, 178, 24]);
  put(0.1, 79.05, 0.6, 0.85, [228, 178, 24]);
  put(0.98, 79.1, 0.8, 1.95, [92, 140, 84]);
  if (lod === 0) {
    const lime = { surface: 'paint.matt', tint: [164, 206, 50], wear: 0 };
    for (const [p, q] of [
      [
        [3.85, 79],
        [4.4, 75.3],
      ],
      [
        [3.75, 78.9],
        [3.75, 76.4],
      ],
      [
        [4.6, 79],
        [4.6, 76],
      ],
      [
        [3.75, 76.4],
        [4.6, 75.1],
      ],
      [
        [3.75, 78],
        [4.6, 77],
      ],
      [
        [3.75, 77],
        [4.6, 78.4],
      ],
      [
        [4.6, 76],
        [5.35, 75.8],
      ],
      [
        [4.4, 75.3],
        [5.35, 75.1],
      ],
    ])
      f.use(lime).tube(
        [
          [p[0], p[1], 0.01],
          [q[0], q[1], 0.01],
        ],
        0.045,
        4,
      );
    ['Alberta', 'School', 'of', 'Business'].forEach((t, i) =>
      f.sign([1.68, 1.63, 1.16, 1.92][i], 78.4 - i * 0.7, 0.012, [1.6, 1.5, 0.5, 2.1][i], 0.66, {
        text: t,
        letters: 'grotesk.bold',
        board: null,
        ink: [245, 245, 245],
        raised: 0.004,
      }),
    );
  }
  g.use(black).box(wide / 2, 73.75, 0.6, wide, 0.55, 1.2, ['back']);
  g.use(black).face([
    [0, 74.3, 1.2],
    [wide, 74.3, 1.2],
    [wide, 74.95, 0.04],
    [0, 74.95, 0.04],
  ]);
  const q = g.at(0, 0, 1.12);
  const doors = [0, 0.75, 1.76, 2.77, 3.78, 4.8, wide];
  for (let k = 0; k < 6; k++) {
    pane(q, doors[k] + 0.03, doors[k + 1] - 0.03, G - 0.1, 73.75, 0.02, {
      m: k % 5 ? 2 : 1,
      frame: black,
      glass: { room: 'lobby', lit: 0.6 },
    });
    if (lod === 0) {
      const dots = q.use({ surface: 'paint.matt', tint: [206, 204, 60], wear: 0 });
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 9; j++)
          dots.box(doors[k] + 0.17 + i * 0.19, G + 0.15 + j * 0.26 + (i % 2) * 0.13, 0.026, 0.045, 0.045, 0.005, [
            'back',
            'top',
            'bottom',
            'left',
            'right',
          ]);
    }
  }
}

function ground(out) {
  const lod = out.lod;
  const z = S - 2.2;
  const [w, long] = run(out, [-2052.05, z], [E - 0.0, z]);
  flat(out, soffit, -2052.05, E, z, S, 74.2, false);
  w.use(brick).wall(0, long, G - 1.4, 74.2, []);
  for (const [p, q, n] of [
    [0.6, 5.6, 4],
    [12, 46.5, 17],
  ]) {
    if (lod === 2)
      w.at(0, 0, 0.03)
        .use(far)
        .wall(p, q, G - 0.4, 74.1, []);
    else
      for (let i = 0; i < n; i++)
        pane(w, p + ((q - p) * i) / n, p + ((q - p) * (i + 1)) / n, G - 0.5, 74.1, 0.03, {
          m: 1,
          frame: black,
          glass: { room: 'cafe', mirror: 0.25, lit: 0.4 },
        });
  }
  for (const x of [-2051.75, -2046, -2040, -2034, -2027.9, -2021.6, -2015.4, -2009.2])
    column(out, x, S - 0.6, x < -2051 ? 77 : 74.2);
  const line = [
    [-2051.3, S + 0.02],
    [-2050.3, S + 0.75],
    [-2046.9, S + 0.75],
    [-2045.9, S + 0.02],
  ];
  for (let i = 0; i < 3; i++) {
    const [v, l] = run(out, line[i], line[i + 1]);
    v.use(cast).wall(0, l, 74.2, 76.75, []);
    if (lod === 2) v.use(far).wall(0, l, 76.75, 78.9, []);
    else
      for (let k = 0; k < (i === 1 ? 2 : 1); k++)
        pane(v, i === 1 ? (k * l) / 2 : 0, i === 1 ? ((k + 1) * l) / 2 : l, 76.75, 78.9, -0.03, {
          frame: black,
          glass,
        });
  }
  out.use(cast).face(line.map(([x, y]) => [x, 74.2, y]));
  out.use(brick).face([...line].reverse().map(([x, y]) => [x, 78.9, y]));
}

function rest(out) {
  const lod = out.lod;
  const rows = (long, list) => list.map((y) => [y, spread(long)]);
  const all = [A, B, C];
  for (const [a, b, top, y] of [
    [[E, S], [E, 1900.9], TOP, all],
    [[-2003.2, 1900.9], [-1997.7, 1900.9], TOP, []],
    [[-1997.7, 1900.9], [-1997.7, 1893.7], TOP, [B, C]],
    [[-1997.7, 1893.7], [-2006.6, 1893.7], TOP, []],
    [[-2067.5, 1894.45], [-2082.65, 1894.45], TOP, all],
    [[-2082.65, 1894.5], [-2082.65, 1900.85], TOP, all],
    [[-2082.65, 1900.85], [-2091.8, 1900.85], TOP, all],
    [[-2091.8, 1900.85], [-2091.8, 1907.4], TOP, all],
    [[-2091.8, 1907.4], [-2088.7, 1907.4], TOP, []],
    [[-2088.7, 1907.4], [-2088.7, 1910.9], TOP, []],
    [[-2088.7, 1910.9], [-2091.4, 1910.9], TOP, []],
    [[-2091.4, 1910.9], [-2091.4, 1916.3], TOP, all],
    [[-2091.4, 1916.3], [W, 1916.3], TOP, []],
    [[W, 1916.3], [W, S], TOP, []],
  ]) {
    const [w, long] = run(out, a, b);
    wallOf(w, 0, long, G - 1.2, top, rows(long, y));
    if (lod < 2)
      w.at(0, 0, 0.06)
        .use(coping)
        .wall(-0.06, long + 0.06, top - 0.16, top + 0.05, []);
  }
  for (const [a, b] of [
    [
      [-2006.6, 1893.7],
      [-2006.7, 1882.3],
    ],
    [
      [-2006.7, 1882.3],
      [-2067.6, 1882.5],
    ],
    [
      [-2067.6, 1882.5],
      [-2067.6, 1894.5],
    ],
  ]) {
    const [w, long] = run(out, a, b);
    w.use(brick).wall(0, long, G - 1.2, 89.9, []);
  }
  flat(out, gravel, -2067.5, -2003.3, 1892.4, 1894.6, 88.15);
  run(out, [-2003.3, 1894.5], [-2067.5, 1894.5])[0].use(brick).wall(0, 64.2, 88, 89.85, []);
  const low = 89.8;
  flat(out, gravel, W, E, 1916, S, low);
  flat(out, gravel, -2091.6, E, 1900.9, 1916.2, low);
  flat(out, gravel, -2082.6, -1997.8, 1894.5, 1901, low);
  for (const [a, b] of [
    [
      [E, S - 0.35],
      [W, S - 0.35],
    ],
    [
      [E - 0.35, 1901],
      [E - 0.35, S],
    ],
  ]) {
    const [w, long] = run(out, a, b);
    w.use(brick).wall(0, long, low, TOP, []);
  }
  const roofs = (ring, y, look, parapet = 0.4) =>
    roof(out.use(look), ring, y, { parapet, cover: 'roof.gravel', coping });
  const top = (a, b, y1, holes = []) => {
    const [w, long] = run(out, a, b);
    w.use(cream).wall(
      0,
      long,
      low,
      y1,
      lod === 2
        ? []
        : holes.map(([x, y, wide, h, n = 2, m = 1]) => ({
            x,
            y,
            w: wide,
            h,
            fill: 'fixed',
            panes: [n, m],
            sill: false,
            depth: 0.12,
            frame: black,
            glass: { ...glass, mirror: 0.35 },
          })),
    );
    if (lod === 2)
      for (const [x, y, wide, h] of holes)
        w.at(0, 0, 0.04)
          .use(far)
          .wall(x, x + wide, y, y + h, []);
  };
  const T = 94.55;
  const zf = S - 0.35;
  const ring = [
    [-2058.2, zf],
    [-2051.6, zf],
    [-2051.6, zf - 0.5],
    [-2024.3, zf - 0.5],
    [-2024.3, 1899.9],
    [-2044.4, 1899.9],
    [-2044.4, 1894.6],
    [-2060.2, 1894.6],
    [-2060.2, 1901.4],
    [-2091.4, 1901.4],
    [-2091.4, 1907.2],
    [-2088.4, 1907.2],
    [-2088.4, 1911],
    [-2091, 1911],
    [-2091, 1916.1],
    [-2058.2, 1916.1],
  ];
  const squares = (n, from, step) => Array.from({ length: n }, (_, i) => [from + i * step, 91, 2.6, 2.3]);
  const holes = {
    0: [[0.95, 90.95, 5.45, 3.05, 5, 2]],
    2: [
      [10.1, 91, 5.4, 1.5, 4],
      [15.9, 91, 6.8, 1.5, 5],
    ],
    3: [],
    4: squares(4, 2, 4.6),
    6: squares(3, 1.5, 4.8),
    8: squares(6, 2, 4.9),
    14: squares(6, 2.4, 5),
  };
  ring.forEach((p, i) => top(p, ring[(i + 1) % ring.length], T, holes[i] ?? []));
  roofs(ring, 94.15, cream, 0.4);
  const plant = [
    [-2050.2, 1914],
    [-2040.1, 1914],
    [-2040.1, 1904.6],
    [-2050.2, 1904.6],
  ];
  for (let i = 0; i < 4; i++) {
    const [w, long] = run(out, plant[i], plant[(i + 1) % 4]);
    w.use(brick).wall(0, long, 94.1, 97.8, []);
  }
  roofs(plant, 97.5, brick, 0.3);
  const [x0, x1, z0, z1] = [-2032.2, -2024.2, 1902.6, 1910.4];
  const sq = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  sq.forEach((p, i) => {
    const q = sq[(i + 1) % 4];
    const [w, long] = run(out, p, q);
    w.at(0, 0, 0.05)
      .use(cream)
      .wall(-0.05, long + 0.05, low, 95.1, []);
    const slope = { surface: 'glass.dark', tint: [120, 138, 150] };
    out.use(slope).face([
      [p[0], 95.1, p[1]],
      [q[0], 95.1, q[1]],
      [(x0 + x1) / 2, 98.05, (z0 + z1) / 2],
    ]);
    if (lod < 2)
      out.use(coping).tube(
        [
          [p[0], 95.1, p[1]],
          [(x0 + x1) / 2, 98.05, (z0 + z1) / 2],
        ],
        0.07,
        4,
      );
  });
  const n = lod === 2 ? 6 : 20;
  const [p, q] = [-2067.2, -2007];
  for (let i = 0; i < n; i++) {
    const [a, b] = [p + ((q - p) * i) / n, p + ((q - p) * (i + 1)) / n];
    const m = a + (b - a) * 0.72;
    const pale = { surface: 'glass.dark', tint: [150, 166, 178] };
    out.use(pale).face(
      [
        [a, 88.2, 1892.6],
        [a, 88.2, 1882.8],
        [m, 89.6, 1882.8],
        [m, 89.6, 1892.6],
      ].reverse(),
    );
    out.use(coping).face(
      [
        [m, 89.6, 1892.6],
        [m, 89.6, 1882.8],
        [b, 88.2, 1882.8],
        [b, 88.2, 1892.6],
      ].reverse(),
    );
  }
  for (const [a, b] of [
    [-2067.4, -2059.8],
    [-2044.4, -2003.3],
  ]) {
    const [w, long] = run(out, [b, 1892.6], [a, 1892.6]);
    w.use(cream).wall(0, long, 88.1, 92.1, []);
    out.use({ surface: 'glass.dark', tint: [150, 166, 178] }).face([
      [a, 89.75, 1896.3],
      [b, 89.75, 1896.3],
      [b, 92.1, 1892.6],
      [a, 92.1, 1892.6],
    ]);
    for (const [x, s] of [
      [a, -1],
      [b, 1],
    ])
      out.use(cream).face(
        (s > 0 ? (v) => v : (v) => v.reverse())([
          [x, 89.7, 1896.3],
          [x, 89.7, 1892.6],
          [x, 92.1, 1892.6],
        ]),
      );
    if (lod < 2)
      for (let x = a; x <= b + 0.1; x += (b - a) / Math.round((b - a) / 2))
        out.use(coping).tube(
          [
            [x, 89.8, 1896.3],
            [x, 92.15, 1892.6],
          ],
          0.05,
          4,
        );
  }
}

export const business = campus({
  id: 'uofa-school-of-business',
  name: 'Alberta School of Business',
  at: [-2045, 1903],
  base: G,
  radius: 54,
  height: 28,
  replaces: [227352],
  stop: [
    [
      [-2067.6, 1882.4],
      [-2006.7, 1882.4],
      [-2006.6, 1893.7],
      [-1997.7, 1893.7],
      [-1997.7, 1900.9],
      [E, 1900.9],
      [E, 1920.2],
      [-2052, 1920.2],
      [-2052, 1916],
      [-2057.6, 1916],
      [-2057.6, 1919.9],
      [W, 1919.9],
      [W, 1916.2],
      [-2091.4, 1916.2],
      [-2091.8, 1900.9],
      [-2082.6, 1900.9],
      [-2082.6, 1894.5],
      [-2067.5, 1894.5],
    ],
  ],
  build(out) {
    south(out);
    ground(out);
    rest(out);
  },
});
