// @ts-nocheck
import { campus, facing, pane, roof, sides } from './kit.ts';

const brick = { surface: 'brick.red', tint: [214, 214, 218], wear: 0.3 };
const stone = { surface: 'stone.limestone', tint: [248, 248, 236], wear: 0.35 };
const mottled = { surface: 'brick.old', tint: [236, 242, 214], wear: 0.25 };
const cast = { surface: 'concrete.precast', tint: [226, 222, 214], wear: 0.3 };
const white = { surface: 'paint.matt', tint: [226, 226, 220], wear: 0.2 };
const black = { surface: 'paint.matt', tint: [36, 34, 32], wear: 0.3 };
const bronze = { surface: 'paint.matt', tint: [58, 52, 46], wear: 0.3 };
const oak = { surface: 'paint.matt', tint: [176, 104, 48], wear: 0.3 };
const G = 72.1;

const north = [
  [-2061.2, 2071.5],
  [-1995.5, 2071.5],
  [-1995.6, 2030.9],
  [-2061.2, 2030.9],
];
const top = 91.95;

function modern(wall, long, from = 0) {
  const lod = wall.lod;
  const n = Math.round((long - from - 3) / 6.25);
  const end = (long - from - n * 6.25) / 2;
  const x0 = from + end;
  const deep = 1.7;
  wall.use(mottled).wall(0, long, 85, top, []);
  if (lod === 2) {
    wall.use(mottled).wall(0, long, 70.6, 85, []);
    for (const [a, b] of [
      [72.3, 74],
      [76.2, 78],
      [80, 81],
      [83.7, 85],
    ])
      wall
        .at(0, 0, 0.06)
        .use({ surface: 'glass.dark', tint: [120, 124, 130] })
        .wall(x0, long - end, a, b, []);
    return;
  }
  for (const [a, b] of [
    [0, x0],
    [long - end, long],
  ])
    wall.use(mottled).wall(a, b, 70.6, 85, []);
  const back = wall.at(0, 0, -deep);
  for (let i = 0; i < n; i++) {
    const a = x0 + i * 6.25;
    const b = a + 6.25;
    const [p, q] = [a + 0.36, b - 0.36];
    wall.use(mottled).wall(p, q, 79.15, 79.95, []);
    wall.use(mottled).wall(p, q, 81, 83.6, []);
    for (const [y0, y1, y2] of [
      [79.95, 80.36, 81],
      [83.6, 84.25, 85],
    ]) {
      wall.use(black).face([
        [p, y0, 0],
        [q, y0, 0],
        [q, y1, -0.42],
        [p, y1, -0.42],
      ]);
      pane(wall, p, q, y1, y2, -0.42, { n: 6, frame: bronze, glass: { room: 'office', mirror: 0.05 } });
      if (lod === 0) {
        wall.use(black).face([
          [p, y2, -0.42],
          [q, y2, -0.42],
          [q, y2, 0],
          [p, y2, 0],
        ]);
        wall
          .at(p, 0, 0, -Math.PI / 2 + Math.PI)
          .use(mottled)
          .wall(0, 0.42, y0, y2, []);
        wall
          .at(q, 0, 0, -Math.PI / 2)
          .use(mottled)
          .wall(0, 0.42, y0, y2, []);
      }
    }
    wall.use(cast).face(
      [
        [p, 78.98, 0],
        [p, 78.05, -deep],
        [q, 78.05, -deep],
        [q, 78.98, 0],
      ].reverse(),
    );
    wall.use(cast).wall(p, q, 78.98, 79.15, []);
    back.use(mottled).wall(p, q, 70.6, 71.95, []);
    back.use(mottled).wall(p, q, 74.45, 75.7, []);
    for (const [y0, y1, z] of [
      [71.95, 72.28, 0.12],
      [74.0, 74.45, 0.1],
      [75.7, 76.15, 0.12],
    ])
      if (lod === 0) back.use(cast).box((p + q) / 2, y0, z / 2, q - p, y1 - y0, z, ['back']);
      else back.use(cast).wall(p, q, y0, y1, []);
    const m = p + (q - p) * 0.36;
    for (const [y0, y1, room] of [
      [72.28, 74, 'office'],
      [76.15, 78.05, 'books'],
    ]) {
      pane(back, p, m, y0, y1, 0, { frame: bronze, glass: { room, mirror: 0.1 } });
      pane(back, m, q, y0, y1, 0, { n: 2, frame: bronze, glass: { room, mirror: 0.1 } });
      if (lod === 0) back.use(cast).box(m, y0, 0.09, 0.24, y1 - y0, 0.18, ['back', 'bottom', 'top']);
    }
  }
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * 6.25;
    wall.use(mottled).wall(Math.max(x - 0.36, x0), Math.min(x + 0.36, long - end), 70.6, 85, []);
    if (i < n)
      wall
        .at(x + 0.36, 0, -deep, Math.PI / 2)
        .at(0, 0, 0, Math.PI)
        .use(mottled)
        .wall(-deep, 0, 70.6, 79, []);
    if (i > 0)
      wall
        .at(x - 0.36, 0, 0, -Math.PI / 2)
        .at(0, 0, 0, Math.PI)
        .use(mottled)
        .wall(-deep, 0, 70.6, 79, []);
  }
}

const kinds = [
  { y: 73.45, w: 1.45, h: 2.35, n: 4, m: 3, f: [0.3, 0.42, 0.36] },
  { y: 78.5, w: 1.45, h: 2.75, n: 4, m: 4, f: [0.3, 0.94, 0.5] },
  { y: 83.15, w: 1.45, h: 1.6, n: 4, m: 2, f: [0.26, 0.26, 0.3] },
];
const old = (x, k) => ({
  x: x - kinds[k].w / 2,
  y: kinds[k].y,
  w: kinds[k].w,
  h: kinds[k].h,
  fill: 'sash',
  panes: [kinds[k].n, kinds[k].m],
  sill: false,
  depth: 0.22,
  frame: white,
  glass: { room: k === 1 ? 'books' : 'office' },
});

function classic(wall, long, xs, hi, { from = 71.6, quoins = [true, true], floors = [0, 1, 2], extra = [] } = {}) {
  const lod = wall.lod;
  wall.use(brick).wall(0, long, from, 85.45, [...xs.flatMap((x) => floors.map((k) => old(x, k))), ...extra]);
  wall.use(stone).wall(0, long, 85.45, 86.55, []);
  wall.use(brick).wall(0, long, 86.55, hi, []);
  if (lod === 2) return;
  wall.use(stone).box(long / 2, hi - 0.14, -0.1, long, 0.16, 0.42);
  wall.use(stone).box(long / 2, 86.4, 0.1, long + 0.2, 0.22, 0.2, ['back']);
  if (from < 73) wall.use(cast).box(long / 2, from, 0.05, long + 0.1, 72.55 - from, 0.1, ['back', 'bottom']);
  if (floors.includes(1)) wall.use(stone).box(long / 2, 77.14, 0.05, long + 0.1, 0.42, 0.1, ['back']);
  for (const x of xs)
    for (const k of floors) {
      const {
        y,
        w,
        h,
        f: [side, below, above],
      } = kinds[k];
      const s = wall.use(stone);
      const z = 0.05;
      for (const e of [-1, 1]) s.box(x + e * (w / 2 + side / 2), y, z, side, h, 0.1, ['back', 'top', 'bottom']);
      s.box(x, y + h, z, w + side * 2, above, 0.1, ['back']);
      s.box(x, y - below, z, w + side * 2, below, 0.1, ['back']);
      if (lod === 0 && k === 1) s.box(x, y + h + above - 0.16, 0.14, w + side * 2 + 0.3, 0.16, 0.28, ['back']);
      if (lod === 0) s.box(x, y - 0.1, 0.1, w + 0.2, 0.1, 0.2, ['back']);
    }
  if (lod === 0)
    quoins.forEach((on, e) => {
      if (!on) return;
      for (let y = Math.max(from, 72.6), i = 0; y < 85; y += 0.46, i++) {
        const w = i % 2 ? 0.75 : 0.42;
        wall.use(stone).box(e ? long - w / 2 : w / 2, y, 0.025, w, 0.44, 0.05, ['back']);
      }
    });
}

function stack(wall, long) {
  wall.use(brick).wall(0, long, 71.6, 82.5, []);
  const block = { surface: 'glass.block', tint: [160, 172, 152], wear: 0.2 };
  const pitch = 1.33;
  const first = long / 2 - 8 * pitch;
  for (let i = 0; i < 17; i++) {
    const x = first + i * pitch;
    if (wall.lod === 2) {
      if (i % 2 === 0)
        wall
          .at(0, 0, 0.05)
          .use({ surface: 'glass.dark', tint: [150, 168, 150] })
          .wall(x - 0.4, x + 0.4, 73.8, 81.3, []);
      continue;
    }
    const w = 0.31;
    for (const [a, b] of [
      [73.8, 76.95],
      [78.35, 81.35],
    ]) {
      wall
        .at(0, 0, 0.012)
        .use(black)
        .wall(x - w, x + w, a, b, []);
      wall
        .at(0, 0, 0.02)
        .use(block)
        .wall(x - w + 0.03, x + w - 0.03, a, b - 0.03, []);
    }
    wall.use(stone).box(x, 76.95, 0.02, w * 2, 1.4, 0.04, ['back']);
  }
  if (wall.lod === 2) return;
  wall.use(stone).box(long / 2, 81.35, 0.04, long, 0.2, 0.1, ['back']);
  wall.use(stone).box(long / 2, 73.5, 0.05, long, 0.3, 0.12, ['back']);
  wall.use(cast).box(long / 2, 71.6, 0.06, long + 0.1, 0.95, 0.12, ['back', 'bottom']);
  wall.use(stone).box(long / 2, 82.42, -0.1, long + 0.1, 0.16, 0.5);
}

const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const spread = (long, n) => Array.from({ length: n }, (_, i) => (long * (i + 0.5)) / n);

function classicHalf(out) {
  const lod = out.lod;
  const T = 86.9;
  const wall = (a, b, xs, hi, more) => {
    const [w, long] = run(out, a, b);
    classic(w, long, xs, hi, more);
    return [w, long];
  };
  wall([-2052.1, 2083.7], [-2052.2, 2094.5], spread(10.8, 2), T);
  wall([-2050.05, 2096.9], [-2050.1, 2115.7], spread(18.8, 4), T, { quoins: [false, false] });
  wall([-2051.15, 2115.65], [-2051.1, 2122], spread(6.35, 1), T);
  const door = { x: 9.85, y: 72.55, w: 0.95, h: 2.35, fill: 'door', frame: oak, depth: 0.25, sill: false };
  const [sw] = wall([-2051.1, 2122], [-2039.9, 2122], [3.3, 8.2], 87.9, { extra: lod < 2 ? [door] : [] });
  wall([-2016.6, 2121.8], [-2005.1, 2121.7], [3.2, 8.2], 87.9);
  wall([-2005.1, 2121.7], [-2005.05, 2115.25], spread(6.4, 1), T);
  wall([-2006.3, 2115.25], [-2006.4, 2096], spread(19.2, 4), T, { quoins: [false, false] });
  wall([-2004.45, 2093.95], [-2004.5, 2083.4], spread(10.5, 2), T);
  for (const [a, b] of [
    [
      [-2050.05, 2083.7],
      [-2052.1, 2083.7],
    ],
    [
      [-2052.2, 2094.5],
      [-2050.05, 2094.5],
    ],
    [
      [-2050.05, 2094.5],
      [-2050.05, 2096.9],
    ],
    [
      [-2050.1, 2115.65],
      [-2051.15, 2115.65],
    ],
    [
      [-2005.05, 2115.25],
      [-2006.3, 2115.25],
    ],
    [
      [-2006.4, 2096],
      [-2006.4, 2093.95],
    ],
    [
      [-2006.4, 2093.95],
      [-2004.45, 2093.95],
    ],
    [
      [-2004.5, 2083.4],
      [-2006.5, 2083.4],
    ],
  ])
    wall(a, b, [], T, { quoins: [false, false] });
  const court = { from: 82.3, floors: [2], quoins: [true, false] };
  wall([-2039.9, 2122], [-2039.9, 2112.4], [2.6, 7], T, court);
  wall([-2039.9, 2112.4], [-2016.6, 2112.4], [11.5, 14.8, 18.1, 21.2], T, {
    from: 82.3,
    floors: [2],
    quoins: [false, false],
  });
  wall([-2016.6, 2112.4], [-2016.6, 2121.8], [2.6, 7], T, { from: 82.3, floors: [2], quoins: [false, true] });
  if (lod === 0) {
    sw.use(stone).box(10.33, 72.5, 0.06, 1.35, 2.75, 0.1, ['back']);
    sw.use(oak).box(10.33, 72.55, 0.1, 0.95, 2.35, 0.06, ['back']);
    sw.use(cast).box(9.6, 71.6, 1, 2.6, 0.8, 2);
    sw.use(cast).box(8.2, 71.6, 1, 0.45, 1.25, 2);
    sw.use(white).lathe(
      8.2,
      72.9,
      1.6,
      [
        [0, 0],
        [0.16, 0.05],
        [0.2, 0.2],
        [0.14, 0.36],
        [0, 0.4],
      ],
      10,
    );
  }
  const ring = [
    [-2039.9, 2112.4],
    [-2039.9, 2124.05],
    [-2016.6, 2124],
    [-2016.6, 2112.4],
  ];
  stack(...run(out, ring[1], ring[2]));
  for (const [a, b] of [
    [
      [-2039.9, 2122],
      [-2039.9, 2124.05],
    ],
    [
      [-2016.6, 2124],
      [-2016.6, 2121.8],
    ],
  ])
    run(out, a, b)[0].use(brick).wall(0, 2.1, 71.6, 82.5, []);
  roof(out.use(brick), ring, 82.45, { parapet: 0 });
  for (const [x0, z0, x1, z1, y] of [
    [-2038.4, 2112, -2035.4, 2117, 89.8],
    [-2035.4, 2112, -2030.5, 2116.5, 88.65],
  ]) {
    const r = [
      [x0, z0],
      [x0, z1],
      [x1, z1],
      [x1, z0],
    ];
    sides(out, r, (w, long) => {
      w.use(brick).wall(0, long, 82.4, 85.5, []);
      w.use(stone).wall(0, long, 85.5, 86.7, []);
      w.use(brick).wall(0, long, 86.7, y, []);
    });
    out.use('roof.gravel').face([...r].reverse().map(([x, z]) => [x, y, z]));
  }
  const flat = 86.75;
  const face = (list) => out.face(list);
  out.use('roof.gravel');
  face([
    [-2051.5, flat, 2094],
    [-2051.5, flat, 2112.4],
    [-2005, flat, 2112.4],
    [-2005, flat, 2094],
  ]);
  face([
    [-2051.1, flat, 2112.4],
    [-2051.1, flat, 2122],
    [-2039.9, flat, 2122],
    [-2039.9, flat, 2112.4],
  ]);
  face([
    [-2016.6, flat, 2112.4],
    [-2016.6, flat, 2121.8],
    [-2005.1, flat, 2121.8],
    [-2005.1, flat, 2112.4],
  ]);
  const slate = { surface: 'roof.shingle', tint: [118, 112, 106], wear: 0.4 };
  const [e, r, x0, x1, z0, z1] = [86.3, 90.95, -2051.8, -2004.8, 2081, 2096.8];
  const [a, b] = [
    [-2043.6, r, 2088.9],
    [-2012.6, r, 2088.9],
  ];
  out.use(slate);
  face([a, [x0, e, z1], [x1, e, z1], b]);
  face([b, [x1, e, z0], [x0, e, z0], a]);
  face([a, [x0, e, z0], [x0, e, z1]]);
  face([b, [x1, e, z1], [x1, e, z0]]);
  for (const x of [-2043.7, -2013]) {
    out.use(brick).box(x, 88.5, 2088.6, 2.1, 5.6, 1.5);
    out.use(stone).box(x, 94.05, 2088.6, 2.3, 0.25, 1.7);
  }
  const [g0, g1] = [-2036.6, -2025.9];
  out.use(brick);
  sides(
    out,
    [
      [g0, 2095.5],
      [g0, 2101.3],
      [g1, 2101.3],
      [g1, 2095.5],
    ],
    (w, long) => w.wall(0, long, 86.7, 89.6, []),
  );
  out.use(slate);
  face([
    [g0, 91, 2098.4],
    [g0, 89.6, 2101.3],
    [g1, 89.6, 2101.3],
    [g1, 91, 2098.4],
  ]);
  face([
    [g1, 91, 2098.4],
    [g1, 89.6, 2095.5],
    [g0, 89.6, 2095.5],
    [g0, 91, 2098.4],
  ]);
}

function hall(out) {
  const lod = out.lod;
  const [x0, x1, z0, z1] = [-2052.2, -2004.5, 2071.5, 2083.5];
  const y = (z) => 94.3 - (z - z0) * 0.518;
  for (const [a, b, look] of [
    [x0, -2046.2, 'roof.gravel'],
    [-2011.2, x1, 'roof.gravel'],
  ])
    out.use(look).face([
      [a, y(z0), z0],
      [a, y(z1), z1],
      [b, y(z1), z1],
      [b, y(z0), z0],
    ]);
  const cells = lod === 2 ? 1 : 14;
  const [g0, g1] = [-2046.2, -2011.2];
  for (let i = 0; i < cells; i++) {
    const [a, b] = [g0 + ((g1 - g0) * i) / cells, g0 + ((g1 - g0) * (i + 1)) / cells];
    out.use({ surface: 'glass.dark', tint: [180, 196, 200] }).face([
      [a, y(z0), z0],
      [a, y(z1), z1],
      [b, y(z1), z1],
      [b, y(z0), z0],
    ]);
    if (lod === 0)
      out.use(bronze).face([
        [a - 0.08, y(z0) + 0.06, z0],
        [a - 0.08, y(z1) + 0.06, z1],
        [a + 0.08, y(z1) + 0.06, z1],
        [a + 0.08, y(z0) + 0.06, z0],
      ]);
  }
  run(out, [x1, z0], [x0, z0])[0]
    .use(mottled)
    .wall(0, x1 - x0, 91.5, y(z0), []);
  for (const [a, b] of [
    [
      [x0, 2072.3],
      [x0, 2079.2],
    ],
    [
      [x1, 2079.2],
      [x1, 2072.3],
    ],
  ]) {
    const west = a[0] === x0;
    const [w, long] = run(out, a, b);
    const hole = { x: 1, y: 72, w: long - 2, h: 7, fill: 'none', depth: 1.2 };
    w.use(mottled).wall(0, long, 71, 90, lod < 2 ? [hole] : []);
    w.use(mottled).face([
      [0, 90, 0],
      [long, 90, 0],
      [long, y(west ? 2079.2 : 2072.3), 0],
      [0, y(west ? 2072.3 : 2079.2), 0],
    ]);
    if (lod < 2) {
      const d = w.at(0, 0, -1.2);
      pane(d, 1, long - 1, 74.6, 79, 0, { n: 4, m: 2, frame: bronze, glass: { room: 'hall' } });
      pane(d, 1, long - 1, 72, 74.4, 0, { n: 4, m: 1, frame: bronze, glass: { room: 'lobby' } });
      d.use(cast).box(long / 2, 74.4, 0.3, long - 2, 0.25, 0.6, ['back']);
    } else
      w.at(0, 0, 0.06)
        .use('glass.dark')
        .wall(1, long - 1, 72, 79, []);
    const [p, q] = west
      ? [
          [-2050, 2079.2],
          [-2050, 2083.7],
        ]
      : [
          [-2006.6, 2083.4],
          [-2006.6, 2079.2],
        ];
    run(out, p, q)[0].use(mottled).wall(0, 4.4, 71, 88.3, []);
    const s = west
      ? [
          [x0, 2079.2],
          [-2050, 2079.2],
        ]
      : [
          [-2006.6, 2079.2],
          [x1, 2079.2],
        ];
    run(out, ...s)[0]
      .use(mottled)
      .wall(0, 2.2, 71, 90.3, []);
    const t = west
      ? [
          [x0, 2071.4],
          [x0, 2072.3],
        ]
      : [
          [x1, 2072.3],
          [x1, 2071.4],
        ];
    run(out, ...t)[0]
      .use(mottled)
      .wall(0, 0.9, 71, 93.9, []);
  }
}

export const rutherford = campus({
  id: 'uofa-rutherford-library',
  name: 'Rutherford Library',
  at: [-2028.3, 2077.4],
  base: G,
  radius: 60,
  height: 23,
  replaces: [227330],
  stop: [
    north,
    [
      [-2052.2, 2071.5],
      [-2052.2, 2094.5],
      [-2050.1, 2097],
      [-2050.1, 2115.7],
      [-2051.1, 2122],
      [-2039.9, 2122],
      [-2039.9, 2124],
      [-2016.6, 2124],
      [-2016.6, 2121.8],
      [-2005.1, 2121.7],
      [-2006.4, 2096],
      [-2004.5, 2094],
      [-2004.5, 2071.5],
    ],
  ],
  build(out, lod) {
    sides(out, north, (wall, long, i, a, b) => {
      if (facing(a, b) !== 's') return modern(wall, long);
      wall.use(mottled).wall(0, 9, 70.6, top, []);
      wall.use(mottled).wall(long - 9, long, 70.6, top, []);
      wall.use(mottled).wall(9, long - 9, 86, top, []);
    });
    roof(out.use(mottled), north, top - 0.25, { parapet: 0.3 });
    for (const [x, z, w, d, h] of [
      [-2030.8, 2059.6, 5.5, 4.2, 1.7],
      [-2046.9, 2041, 4.2, 5.6, 1.25],
      [-2021.5, 2056.9, 5.3, 1.9, 1.4],
    ])
      out.use({ surface: 'panel.metal', tint: [190, 190, 186] }).box(x, top - 0.3, z, w, h, d);
    hall(out);
    classicHalf(out);
    if (lod < 2) {
      const s = out.at(-2027.6, 0, 2140.8, 0.7);
      s.use(black).box(0, 71.8, 0, 0.5, 3.05, 0.22);
      for (const yaw of [0, Math.PI])
        s.at(0, 0, 0, yaw)
          .at(-0.02, 73.9, 0.115)
          .turn(0, 0, Math.PI / 2)
          .sign(0, 0, 0, 1.55, 0.3, {
            text: 'Rutherford Library',
            letters: 'grotesk',
            board: null,
            ink: [240, 240, 240],
            raised: 0.004,
          });
    }
  },
});
