// @ts-nocheck
import { campus, creeper, pane } from './kit.ts';

const brick = { surface: 'brick.buff', tint: [236, 184, 174], wear: 0.2 };
const stone = { surface: 'stone.limestone', tint: [252, 252, 244], wear: 0.4 };
const white = { surface: 'paint.matt', tint: [232, 232, 226], wear: 0.2 };
const slate = { surface: 'roof.slate', tint: [170, 158, 146], wear: 0.4 };
const lead = { surface: 'paint.matt', tint: [112, 116, 112], wear: 0.4 };
const oak = { surface: 'wood.varnished', tint: [150, 104, 64] };
const lampGlass = { surface: 'paint.matt', tint: [250, 248, 240] };

const [E, W, N, S] = [-2074, -2095.2, 1937.35, 2028.1];
const G = 71.6;
const top = 89.25;
const back = 86.95;
const mid = 45.4;

const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const light = (x, y, w, h, more = {}) => ({
  x: x - w / 2,
  y,
  w,
  h,
  fill: 'sash',
  panes: [2, 1],
  sill: false,
  depth: 0.22,
  frame: white,
  glass: { room: 'office', mirror: 0.2 },
  ...more,
});

function surround(wall, x, y, w, h, [side, below, above], deep = 0.09) {
  if (wall.lod === 2) return;
  const s = wall.use(stone);
  for (const e of [-1, 1])
    s.box(x + e * (w / 2 + side / 2), y - below, deep / 2, side, h + below + above, deep, ['back']);
  s.box(x, y + h, deep / 2, w, above, deep, ['back']);
  if (below > 0.02) s.box(x, y - below, deep / 2, w, below, deep, ['back']);
}

function crown(wall, long, posts, urns = [], gaps = []) {
  const lod = wall.lod;
  const clear = (x) => !gaps.some(([a, b]) => x > a && x < b);
  const spans = (list) => {
    let at = 0;
    const out = [];
    for (const [a, b] of [...list, [long, long]]) {
      if (a > at) out.push([at, a]);
      at = b;
    }
    return out;
  };
  wall.use(brick).wall(0, long, 87.15, 88.05, []);
  for (const [a, b] of spans(gaps)) {
    const s = wall.use(stone);
    if (lod === 2) {
      s.box((a + b) / 2, 86.5, 0.15, b - a, 0.65, 0.3, ['back']);
      s.box((a + b) / 2, top - 0.2, -0.15, b - a, 0.2, 0.45);
      wall.use(brick).wall(a, b, 88.05, top - 0.2, []);
      continue;
    }
    s.box((a + b) / 2, 86.5, 0.04, b - a, 0.3, 0.08, ['back']);
    s.box((a + b) / 2, 86.8, 0.13, b - a, 0.16, 0.26, ['back']);
    s.box((a + b) / 2, 86.96, 0.22, b - a, 0.2, 0.44, ['back']);
    s.box((a + b) / 2, 87.95, 0.05, b - a, 0.16, 0.1, ['back']);
    s.box((a + b) / 2, top - 0.18, -0.16, b - a, 0.18, 0.5);
  }
  if (lod === 2) return;
  const free = posts.filter(clear);
  const edges = [...new Set([0, ...posts, long])].sort((p, q) => p - q);
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i], edges[i + 1]];
    const c = (a + b) / 2;
    if (!clear(c)) continue;
    const half = b - a > 2.6 && posts.includes(a) && posts.includes(b) ? 0.92 : 0;
    for (const [p, q] of half
      ? [
          [a, c - half],
          [c + half, b],
        ]
      : [[a, b]])
      wall.use(brick).box((p + q) / 2, 88.05, -0.17, q - p, top - 0.18 - 88.05, 0.34, ['bottom', 'top']);
    if (!half) continue;
    if (lod === 0)
      for (let k = 0; k < 7; k++)
        wall.use(stone).lathe(
          c - half + ((k + 0.5) * half * 2) / 7,
          88.1,
          -0.16,
          [
            [0.06, 0],
            [0.1, 0.25],
            [0.05, 0.6],
            [0.08, 0.95],
          ],
          5,
        );
    else
      wall
        .at(0, 0, -0.16)
        .use({ ...stone, tint: [200, 200, 196] })
        .wall(c - half, c + half, 88.1, 89.05, []);
  }
  for (const x of free) {
    if (lod === 0) wall.use(brick).box(x, 87.15, 0.03, 0.75, top - 0.18 - 87.15, 0.1, ['back']);
    wall.use(stone).box(x, top, -0.16, 0.62, 0.22, 0.5, ['bottom']);
    if (urns.includes(x))
      wall.use(stone).lathe(
        x,
        top + 0.22,
        -0.16,
        [
          [0.2, 0],
          [0.1, 0.18],
          [0.27, 0.5],
          [0.34, 0.85],
          [0.3, 0.98],
          [0.12, 1.12],
          [0.05, 1.35],
          [0, 1.4],
        ],
        lod === 0 ? 10 : 5,
      );
    else
      wall.use(stone).lathe(
        x,
        top + 0.22,
        -0.16,
        [
          [0.13, 0],
          [0.1, 0.12],
          [0.26, 0.3],
          [0.29, 0.45],
          [0.2, 0.65],
          [0, 0.74],
        ],
        lod === 0 ? 9 : 5,
      );
  }
}

function oriel(wall, x, crest) {
  const lod = wall.lod;
  const [h, f, d] = [1.95, 1.3, 0.85];
  const plan = [
    [x - h, 0],
    [x - f, d],
    [x + f, d],
    [x + h, 0],
  ];
  const at = (y) => plan.map(([a, z]) => [a, y, z]);
  for (let i = 0; i < 3; i++) {
    const [[a, za], [b, zb]] = [plan[i], plan[i + 1]];
    const long = Math.hypot(b - a, zb - za);
    const w = wall.at(a, 0, za, Math.atan2(zb - za, b - a));
    w.use(brick).wall(0, long, 77.45, 78.6, []);
    w.use(brick).wall(0, long, 82.4, 83.75, []);
    w.use(stone).wall(
      0,
      long,
      78.6,
      82.4,
      lod < 2
        ? [
            i === 1
              ? light(long / 2, 78.85, 1.9, 2.9, { depth: 0.15 })
              : light(long / 2, 78.85, 0.62, 2.9, { depth: 0.12, panes: [1, 1] }),
          ]
        : [],
    );
    if (lod === 2)
      w.at(0, 0, 0.05)
        .use('glass.dark')
        .wall(long * 0.2, long * 0.8, 78.85, 81.7, []);
  }
  wall.use(stone).face(at(77.45).reverse());
  wall.use(stone).face(at(83.75));
  if (lod === 2) return;
  const lip = (y, t, o) => {
    const p = [
      [x - h - o, 0],
      [x - f - o * 0.5, d + o],
      [x + f + o * 0.5, d + o],
      [x + h + o, 0],
    ];
    for (let i = 0; i < 3; i++)
      wall.use(stone).face([
        [p[i][0], y, p[i][1]],
        [p[i + 1][0], y, p[i + 1][1]],
        [p[i + 1][0], y + t, p[i + 1][1]],
        [p[i][0], y + t, p[i][1]],
      ]);
    wall.use(stone).face(p.map(([a, z]) => [a, y + t, z]));
    wall.use(stone).face(p.map(([a, z]) => [a, y, z]).reverse());
  };
  lip(77.2, 0.28, 0.12);
  lip(78.6, 0.12, 0.06);
  lip(82.3, 0.14, 0.12);
  lip(83.72, 0.1, 0.08);
  if (crest) {
    wall.use(stone).box(x, 82.6, d + 0.05, 0.75, 1.1, 0.12, ['back']);
    if (lod === 0)
      wall.use(stone).lathe(
        x,
        83.05,
        d + 0.1,
        [
          [0, -0.35],
          [0.26, -0.2],
          [0.3, 0],
          [0.2, 0.3],
          [0, 0.4],
        ],
        8,
      );
    wall
      .at(0, 0, d - 0.1)
      .use(stone)
      .pediment(x, 83.7, 1.2, 0.35, 0.28, { round: true });
  }
}

function blocks(wall, x, w) {
  if (wall.lod > 0) return;
  for (let k = 0; k < 6; k++)
    for (const e of [-1, 1])
      wall.use(stone).box(x + e * (w / 2 + 0.3), 73.7 + k * 0.62, 0.06, 0.42, 0.32, 0.12, ['back']);
}

function joints(wall, x0, x1, y0, y1, z = 0.012) {
  if (wall.lod > 0) return;
  for (let y = y0; y < y1; y += 0.42)
    wall
      .at(0, 0, z)
      .use({ ...stone, tint: [150, 142, 130] })
      .wall(x0, x1, y, y + 0.045, []);
}

function lampPost(wall, x, y, z) {
  if (wall.lod > 0) return;
  wall.use(lead).box(x, y - 0.35, z / 2, 0.1, 0.4, z, ['back']);
  wall.use(lampGlass).lathe(
    x,
    y,
    z,
    [
      [0, 0],
      [0.14, 0.06],
      [0.17, 0.18],
      [0.12, 0.31],
      [0, 0.35],
    ],
    9,
  );
}

function pavilion(wall, x) {
  const lod = wall.lod;
  const f = wall.at(x, 0, 0);
  const g = f.at(0, 0, 0.35);
  g.use(stone).wall(
    -3.55,
    3.55,
    G - 0.6,
    77.25,
    lod < 2 ? [{ x: -0.95, y: 72.75, w: 1.9, h: 3.45, fill: 'none', depth: 0.7, sill: false }] : [],
  );
  for (const e of [-1, 1])
    f.at(e * 3.55, 0, e > 0 ? 0.35 : 0, (e * -Math.PI) / 2 + 0)
      .use(stone)
      .wall(e > 0 ? 0 : -0.35, e > 0 ? 0.35 : 0, G - 0.6, 77.25, []);
  g.use(stone).face([
    [-3.55, 77.25, 0],
    [3.55, 77.25, 0],
    [3.55, 77.25, -0.35],
    [-3.55, 77.25, -0.35],
  ]);
  if (lod === 2) {
    g.at(0, 0, 0.05).use('glass.dark').wall(-0.9, 0.9, 72.8, 76.2, []);
    f.at(0, 0, 0.06).use('glass.dark').wall(-0.8, 0.8, 78.9, 81.4, []);
    f.at(0, 0, 0.06).use('glass.dark').wall(-0.7, 0.7, 82.9, 84.7, []);
    for (const e of [-1, 1]) f.use(stone).box(e * 2.45, 77.25, 0.45, 0.7, 9.2, 0.7, ['back']);
    f.use(stone).pediment(0, 86.4, 6.7, 2.4, 0.5);
    return;
  }
  joints(g, -3.55, -1.35, 73.4, 76.6);
  joints(g, 1.35, 3.55, 73.4, 76.6);
  g.use(stone).box(0, 77.1, 0.12, 7.4, 0.22, 0.26, ['back']);
  surround(g, 0, 72.75, 1.9, 3.45, [0.3, 0, 0.55], 0.14);
  const d = g.at(0, 0, -0.65);
  d.use(white).wall(-0.95, 0.95, 72.75, 73.7, []);
  pane(d, -0.95, 0.95, 73.7, 75.4, 0.01, { n: 2, frame: white, glass: { room: 'lobby' } });
  pane(d, -0.95, 0.95, 75.4, 76.2, 0.01, { n: 2, frame: white, glass: { room: 'lobby' } });
  for (let k = 0; k < 6; k++)
    f.use(stone).box(0, G - 0.4, 0.35 + (2.6 - k * 0.36) / 2, 5.6 - k * 0.12, 0.6 + k * 0.16, 2.6 - k * 0.36, [
      'back',
      'bottom',
    ]);
  for (const e of [-1, 1]) lampPost(g, e * 1.9, 75.55, 0.4);
  for (const e of [-1, 1]) {
    f.use(stone).box(e * 2.45, 77.25, 0.45, 1, 1.5, 0.9, ['back', 'bottom']);
    f.use(stone).column(e * 2.45, 78.75, 0.5, 6.65, 0.34, 'ionic');
    f.use(stone).box(e * 2.45, 85.4, 0.4, 0.8, 1, 0.8, ['back']);
    f.use(stone).box(e * 2.45, 86.4, 0.46, 1.15, 0.22, 0.95, ['back']);
    f.use(brick).box(e * 3.1, 77.25, 0.08, 0.3, 9.1, 0.16, ['back', 'bottom']);
  }
  f.at(0, 0, 0.05).use(brick).wall(-2.7, 2.7, 86.4, 87.2, []);
  const n = lod === 0 ? 16 : 8;
  const arc = (r, i) => [-r * Math.cos((i / n) * Math.PI), 86.6 + r * 0.74 * Math.sin((i / n) * Math.PI)];
  for (let i = 0; i < n; i++) {
    const [a, b, c, e] = [arc(2.75, i), arc(2.75, i + 1), arc(3.35, i + 1), arc(3.35, i)];
    f.use(stone).face([
      [...a, 0.85],
      [...b, 0.85],
      [...c, 0.85],
      [...e, 0.85],
    ]);
    f.use(stone).face([
      [...e, 0.85],
      [...c, 0.85],
      [...c, 0],
      [...e, 0],
    ]);
    f.use(stone).face([
      [...a, 0.06],
      [...b, 0.06],
      [...b, 0.85],
      [...a, 0.85],
    ]);
    f.use(brick).face([
      [0, 86.6, 0.05],
      [...b, 0.05],
      [...a, 0.05],
    ]);
  }
  round(f.at(0, 0, 0.06), 0, 87, 0.55, 0.95);
  surround(f, 0, 78.75, 1.35, 2.75, [0.42, 0, 0.5], 0.16);
  f.use(stone).pediment(0, 82, 2.6, 0.8, 0.4);
  surround(f, 0, 82.95, 1.35, 1.75, [0.32, 0.25, 0.4], 0.14);
  f.use(lead).railing(
    [
      [-1.4, 77.3, 0.75],
      [1.4, 77.3, 0.75],
    ],
    0.85,
  );
}

function round(wall, x, y, r, ro) {
  if (wall.lod === 2) return;
  const n = wall.lod === 0 ? 16 : 8;
  const at = (q, i, z) => [x + q * Math.cos((i / n) * Math.PI * 2), y + q * Math.sin((i / n) * Math.PI * 2), z];
  for (let i = 0; i < n; i++) {
    wall.use(stone).face([at(r, i, 0.1), at(ro, i, 0.1), at(ro, i + 1, 0.1), at(r, i + 1, 0.1)]);
    wall.use({ surface: 'glass.dark', tint: [150, 160, 170] }).face([[x, y, 0.03], at(r, i, 0.03), at(r, i + 1, 0.03)]);
  }
  if (wall.lod === 0)
    for (const [w, h] of [
      [0.06, r * 2],
      [r * 2, 0.06],
    ])
      wall.use(white).box(x, y - h / 2, 0.05, w, h, 0.04, ['back']);
}

function centre(wall) {
  const lod = wall.lod;
  const f = wall.at(mid, 0, 0.9);
  const half = 4.85;
  const door = { x: -1.1, y: 72.7, w: 2.2, h: 3.75, head: 'arch', fill: 'none', depth: 0.6, sill: false };
  const small = [-3.85, 3.85].map((x) => light(x, 74.05, 0.75, 1.5, { panes: [1, 1] }));
  f.at(0, 0, 0.35)
    .use(stone)
    .wall(-5.6, 5.6, G - 0.6, 77.25, lod < 2 ? [door, ...small] : []);
  for (const e of [-1, 1]) {
    f.at(e * 5.6, 0, e > 0 ? 0.35 : -0.95, (-e * Math.PI) / 2)
      .use(stone)
      .wall(e > 0 ? 0 : -1.3, e > 0 ? 1.3 : 0, G - 0.6, 77.25, []);
    f.at(e * half, 0, e > 0 ? 0 : -1, (-e * Math.PI) / 2)
      .use(brick)
      .wall(e > 0 ? 0 : -1, e > 0 ? 1 : 0, 77.25, top, []);
  }
  f.use(stone).face([
    [-5.6, 77.25, 0.35],
    [5.6, 77.25, 0.35],
    [5.6, 77.25, -0.95],
    [-5.6, 77.25, -0.95],
  ]);
  const lunette = {
    x: -1.35,
    y: 85.75,
    w: 2.7,
    h: 2.1,
    head: 'arch',
    rise: 0.9,
    fill: 'fixed',
    panes: [5, 3],
    sill: false,
    depth: 0.2,
    frame: white,
    glass: { room: 'office' },
  };
  const three = [
    light(0, 78.95, 1.6, 2.9),
    light(-1.7, 78.95, 0.95, 2.9, { panes: [1, 1] }),
    light(1.7, 78.95, 0.95, 2.9, { panes: [1, 1] }),
  ];
  f.use(brick).wall(-half, half, 77.25, 87.2, lod < 2 ? [{ ...lunette, h: 1.45, head: undefined }, ...three] : []);
  const [foot, apex] = [87.2, 90.4];
  f.use(brick).face([
    [-half, foot, 0],
    [half, foot, 0],
    [0, apex, 0],
  ]);
  for (const e of [-1, 1]) {
    const [a, b] = [
      [e * 5.5, 86.85],
      [0, 90.95],
    ];
    const list = [
      [a[0], a[1], 0.75],
      [b[0], b[1], 0.75],
      [b[0], b[1] - 0.62, 0.75],
      [a[0], a[1] - 0.45, 0.75],
    ];
    f.use(stone).face(e < 0 ? list.slice().reverse() : list);
    const topSide = [
      [a[0], a[1], 0.75],
      [a[0], a[1], -3],
      [b[0], b[1], -3],
      [b[0], b[1], 0.75],
    ];
    f.use(stone).face(e < 0 ? topSide.slice().reverse() : topSide);
    const under = [
      [a[0], a[1] - 0.45, 0.75],
      [b[0], b[1] - 0.62, 0.75],
      [b[0], b[1] - 0.62, 0],
      [a[0], a[1] - 0.45, 0],
    ];
    f.use(stone).face(e < 0 ? under.slice().reverse() : under);
    if (lod === 0)
      for (let k = 1; k < 10; k++)
        f.use(stone).box(a[0] * (1 - k / 10), a[1] + ((b[1] - a[1]) * k) / 10 - 0.68, 0.45, 0.2, 0.2, 0.4, ['back']);
  }
  if (lod === 2) {
    f.at(0, 0, 0.4).use('glass.dark').wall(-1.1, 1.1, 72.7, 76.4, []);
    f.at(0, 0, 0.06).use(stone).wall(-2.6, 2.6, 78.8, 82.4, []);
    f.at(0, 0, 0.1).use('glass.dark').wall(-2.1, 2.1, 79, 81.8, []);
    f.at(0, 0, 0.08).use('glass.dark').wall(-1.3, 1.3, 85.8, 87.8, []);
    for (const e of [-1, 1]) f.use(stone).box(e * 3.8, 77.25, 0.35, 2, 9.4, 0.6, ['back']);
    return;
  }
  const n = lod === 0 ? 14 : 7;
  const arc = (r, i, z) => [-r * Math.cos((i / n) * Math.PI), 87.2 + r * 0.7 * Math.sin((i / n) * Math.PI), z];
  for (let i = 0; i < n; i++) {
    f.use({ surface: 'glass.dark', tint: [170, 180, 190] }).face([
      [0, 87.2, 0.02],
      arc(1.35, i + 1, 0.02),
      arc(1.35, i, 0.02),
    ]);
    f.use(stone).face([arc(1.35, i, 0.12), arc(1.35, i + 1, 0.12), arc(1.75, i + 1, 0.12), arc(1.75, i, 0.12)]);
  }
  surround(f, 0, 85.75, 2.7, 1.45, [0.4, 0.3, 0], 0.12);
  for (const e of [-1, 1]) {
    f.use(stone).box(e * 3.8, 77.25, 0.5, 2.1, 1.5, 1, ['back', 'bottom']);
    for (const x of [3.15, 4.45]) f.use(stone).column(e * x, 78.75, 0.52, 6.65, 0.35, 'ionic');
    f.use(stone).box(e * 3.8, 85.4, 0.42, 2, 1.1, 0.84, ['back']);
    f.use(stone).box(e * 3.8, 86.5, 0.55, 2.3, 0.35, 1.1, ['back']);
  }
  for (const x of [-2.45, -1.0, 1.0, 2.45]) f.use(stone).column(x, 78.75, 0.18, 3.3, 0.16);
  f.use(stone).box(0, 82.05, 0.16, 5.3, 0.4, 0.32, ['back']);
  f.use(stone).pediment(0, 82.45, 2.5, 0.75, 0.36);
  for (const [w, y, h] of [
    [4.3, 82.45, 0.75],
    [3.2, 83.2, 0.75],
    [1.9, 83.95, 1],
  ])
    f.use(stone).box(0, y, 0.06, w, h, 0.12, ['back']);
  if (lod === 0)
    f.use(stone).lathe(
      0,
      84,
      0.12,
      [
        [0, -0.6],
        [0.35, -0.4],
        [0.5, 0.1],
        [0.35, 0.5],
        [0, 0.7],
      ],
      8,
    );
  const g = f.at(0, 0, 0.35);
  joints(g, -5.6, -2.7, 73.4, 76.8);
  joints(g, 2.7, 5.6, 73.4, 76.8);
  g.use(stone).box(-4.1, 77.08, 0.12, 3, 0.24, 0.26, ['back']);
  g.use(stone).box(4.1, 77.08, 0.12, 3, 0.24, 0.26, ['back']);
  for (const s of [-1, 1]) {
    g.use(stone).column(s * 1.95, 72.7, 0.3, 3.7, 0.25);
    g.use(stone).box(s * 1.95, 76.4, 0.3, 0.8, 0.65, 0.7, ['back']);
    g.use(stone).box(s * 1.95, 77.02, 0.34, 1.15, 0.14, 0.86, ['back']);
    surround(g, s * 3.85, 74.05, 0.75, 1.5, [0.28, 0.35, 0.3], 0.1);
  }
  g.at(0, 0, 0).use(stone).pediment(0, 77.1, 5.1, 1.35, 0.8, { round: true });
  if (lod === 0) {
    g.use(stone).lathe(
      0,
      77.5,
      0.2,
      [
        [0, -0.45],
        [0.35, -0.3],
        [0.45, 0],
        [0.3, 0.4],
        [0, 0.55],
      ],
      8,
    );
    for (const e of [-1, 1]) g.use(stone).box(e * 0.75, 77.2, 0.1, 0.7, 0.55, 0.2, ['back']);
    for (const e of [-1, 1])
      for (const [dx, dy] of [
        [-0.28, 0],
        [0, 0.2],
        [0.28, 0],
      ])
        lampPost(g, e * 3.55 + dx, 78 + dy, 0.5);
  }
  const d = g.at(0, 0, -0.58);
  d.use(oak).wall(-1.1, 1.1, 72.7, 73.5, []);
  pane(d, -1.1, 1.1, 73.5, 74.95, 0.01, { n: 2, frame: oak, glass: { room: 'lobby' } });
  d.use(oak).wall(-1.1, 1.1, 74.95, 75.15, []);
  pane(d, -1.1, 1.1, 75.15, 76.45, 0.01, { n: 5, m: 2, frame: oak, glass: { room: 'lobby' } });
  for (let k = 0; k < 6; k++)
    f.use(stone).box(0, G - 0.4, 0.35 + (2.8 - k * 0.38) / 2, 6.2, 0.6 + k * 0.17, 2.8 - k * 0.38, ['back', 'bottom']);
  for (const e of [-1, 1]) {
    f.use(stone).box(e * 3.6, G - 0.4, 1.75, 1, 1.75, 2.8, ['back', 'bottom']);
    if (lod === 0)
      f.use(stone).lathe(
        e * 3.6,
        72.95,
        2.5,
        [
          [0.25, 0],
          [0.12, 0.2],
          [0.42, 0.5],
          [0.45, 0.75],
          [0.3, 0.85],
          [0.1, 1.1],
          [0, 1.3],
        ],
        10,
      );
  }
}

function front(out) {
  const [wall, long] = run(out, [E, S], [E, N]);
  const lod = wall.lod;
  const half = [8.85, 12.45, 16.05, 19.7, 23.3, 26.95, 30.55, 34.2, 37.85];
  const xs = [...half, ...half.map((x) => long - x)];
  const oriels = [half[2], half[6], long - half[6], long - half[2]];
  const ends = [3.6, long - 3.6];
  const holes = [];
  for (const x of xs) {
    holes.push(light(x, 84.1, 1.8, 1.8), light(x, 74.45, 1.8, 2.3), light(x, 72.05, 1.5, 0.85, { fill: 'fixed' }));
    if (!oriels.includes(x)) holes.push(light(x, 78.85, 1.8, 2.85));
  }
  for (const x of ends) holes.push(light(x, 78.85, 1.35, 2.65), light(x, 82.95, 1.35, 1.75, { head: 'segment' }));
  const low = holes.filter((h) => h.y < 73);
  wall
    .at(0, 0, 0.08)
    .use(stone)
    .wall(0, long, G - 0.6, 73.35, lod < 2 ? low : []);
  wall.use(brick).wall(
    0,
    long,
    73.35,
    86.5,
    holes.filter((h) => h.y > 73),
  );
  if (lod < 2) {
    for (const [a, b] of [
      [7.2, mid - 5.6],
      [mid + 5.6, long - 7.2],
    ]) {
      wall.use(stone).box((a + b) / 2, 73.25, 0.1, b - a, 0.18, 0.2, ['back']);
      wall.use(stone).box((a + b) / 2, 78.6, 0.06, b - a, 0.16, 0.12, ['back']);
    }
    for (const x of xs) {
      surround(wall, x, 84.1, 1.8, 1.8, [0.22, 0.28, 0.28]);
      surround(wall, x, 74.45, 1.8, 2.3, [0.24, 1, 0.42]);
      blocks(wall, x, 1.8);
      if (lod === 0) wall.use(stone).box(x, 76.75, 0.09, 0.42, 0.55, 0.18, ['back']);
      if (oriels.includes(x)) continue;
      surround(wall, x, 78.85, 1.8, 2.85, [0.24, 0.1, 0.6]);
      wall.use(stone).box(x, 82.3, 0.12, 2.5, 0.16, 0.24, ['back']);
    }
  }
  for (const x of oriels) oriel(wall, x, true);
  for (const x of ends) pavilion(wall, x);
  centre(wall);
  const posts = half.slice(0, -1).map((x, i) => (x + half[i + 1]) / 2);
  const all = [7.05, ...posts, 39.65].flatMap((x) => [x, long - x]).sort((a, b) => a - b);
  crown(wall, long, [1, ...all, long - 1], [1, 7.05, 39.65, long - 39.65, long - 7.05, long - 1], [[mid - 5, mid + 5]]);
  const clear = (x, y) =>
    !holes.some((h) => x > h.x - 0.45 && x < h.x + h.w + 0.45 && y > h.y - 0.35 && y < h.y + h.h + 0.45) &&
    !oriels.some((o) => Math.abs(x - o) < 2.3 && y > 77 && y < 84);
  creeper(wall, 52, 83.5, 73.8, 88.2, {
    z: 0.12,
    tint: [186, 44, 54],
    keep: clear,
    cover: (x, y) => 1.05 - Math.abs(x - 71) / 38 + (y > 86.4 ? -0.1 : 0.05) - (y < 77 ? 0.15 : 0),
  });
  creeper(wall, 52, 83.5, 71.4, 73.4, { z: 0.26, tint: [186, 44, 54], keep: clear, cover: () => 0.5 });
}

function end(out, a, b) {
  const [wall, long] = run(out, a, b);
  const lod = wall.lod;
  const xs = [-8, -4, 0, 4, 8].map((d) => long / 2 + d);
  const one = { panes: [1, 1] };
  const holes = xs.flatMap((x, i) => [
    light(x - 0.68, 83.75, 0.85, 1.75, one),
    light(x + 0.68, 83.75, 0.85, 1.75, one),
    ...(i === 2
      ? [light(x, 74.35, 1.1, 2.5, one), light(x - 0.95, 74.35, 0.5, 2.5, one), light(x + 0.95, 74.35, 0.5, 2.5, one)]
      : [light(x, 78.85, 1.1, 2.55, one), light(x, 74.35, 1.1, 2.35, one)]),
  ]);
  wall
    .at(0, 0, 0.08)
    .use(stone)
    .wall(0, long, G - 0.6, 73.35, lod < 2 ? xs.map((x) => light(x, 72.05, 1.3, 0.85, { fill: 'fixed' })) : []);
  wall.use(brick).wall(0, long, 73.35, 86.5, holes);
  oriel(wall, long / 2, false);
  if (lod < 2) {
    wall.use(stone).box(long / 2, 73.25, 0.1, long, 0.18, 0.2, ['back']);
    wall.use(stone).box(long / 2, 78.6, 0.06, long, 0.16, 0.12, ['back']);
    xs.forEach((x, i) => {
      wall.use(stone).box(x, 83.58, 0.06, 2.4, 0.17, 0.12, ['back']);
      if (lod === 0) for (const e of [-0.68, 0.68]) wall.use(stone).box(x + e, 85.5, 0.04, 0.24, 0.45, 0.08, ['back']);
      if (i === 2) return surround(wall, x, 74.35, 2.4, 2.5, [0.3, 0.8, 0.3]);
      surround(wall, x, 78.85, 1.1, 2.55, [0.28, 0.1, 0.55]);
      wall.use(stone).box(x, 81.95, 0.1, 1.85, 0.14, 0.2, ['back']);
      surround(wall, x, 74.35, 1.1, 2.35, [0.28, 0.35, 0.35]);
      if (lod === 0) wall.use(stone).box(x, 76.7, 0.09, 0.35, 0.5, 0.18, ['back']);
    });
  }
  const posts = [
    0.55,
    ...[-8, -4, 0, 4, 8].map((d) => long / 2 + d + 2).filter((x) => x < long - 1.5),
    long / 2 - 10 + 0.01,
    long - 0.55,
  ]
    .filter((x) => x > 0.5)
    .sort((p, q) => p - q);
  crown(wall, long, posts, posts);
}

function rear(out, mirror) {
  const lod = out.lod;
  const [wall, long] = mirror ? run(out, [W, 1992.4], [W, S]) : run(out, [W, N], [W, 1973.5]);
  const X = (x) => (mirror ? long - x : x);
  const holes = [light(X(3.4), 78.85, 1.3, 2.5), light(X(3.4), 74.35, 1.3, 2.35)];
  const stair = [
    light(X(8.6), 81.9, 1.5, 2.5, { head: 'segment', panes: [3, 1] }),
    light(X(8.6), 77.4, 1.5, 2.6, { head: 'segment', panes: [3, 1] }),
  ];
  const n = 7;
  const xs = Array.from({ length: n }, (_, i) => 12 + ((i + 0.5) * (long - 12.4)) / n);
  const plain = xs.flatMap((x) => [
    light(X(x), 84, 1.35, 1.75),
    light(X(x), 78.75, 1.35, 2.75),
    light(X(x), 74.3, 1.35, 2.35),
    light(X(x), 71.75, 1.35, 1.1),
  ]);
  const S2 = (a, b) => (mirror ? [long - b, long - a] : [a, b]);
  wall
    .at(0, 0, 0.08)
    .use(stone)
    .wall(...S2(0, 7), G - 0.6, 73.35, lod < 2 ? [light(X(3.4), 71.85, 1.3, 0.95)] : []);
  wall.use(brick).wall(...S2(0, 7), 73.35, 86.5, holes);
  wall
    .use(brick)
    .wall(...S2(7, 10.4), G - 0.6, 86.5, [
      ...stair,
      ...(lod < 2
        ? [{ x: X(8.6) - 0.7, y: 72.3, w: 1.4, h: 3, fill: 'door', frame: oak, sill: false, depth: 0.3 }]
        : []),
    ]);
  wall.use(brick).wall(...S2(10.4, long), G - 0.6, back, plain);
  const [p, q] = S2(0, 10.4);
  const pav = wall.at(p, 0, 0);
  crown(pav, q - p, [], []);
  const s = wall.at(mirror ? p : q, 0, mirror ? -10 : 0, mirror ? Math.PI / 2 : -Math.PI / 2);
  s.use(brick).wall(0, 10, back - 0.4, top, []);
  if (lod === 2) return;
  const [c, d] = S2(10.4, long);
  wall.use(stone).box((c + d) / 2, 73.25, 0.05, d - c, 0.16, 0.1, ['back']);
  wall.use(stone).box((c + d) / 2, back - 0.02, -0.12, d - c, 0.14, 0.42);
  round(wall, X(3.4), 84.7, 0.6, 1);
  surround(wall, X(3.4), 78.85, 1.3, 2.5, [0.28, 0.1, 0.5]);
  surround(wall, X(3.4), 74.35, 1.3, 2.35, [0.28, 0.35, 0.35]);
  surround(wall, X(8.6), 72.3, 1.4, 3, [0.35, 0, 0.45], 0.12);
  for (let k = 0; k < 4; k++)
    wall
      .use(stone)
      .box(X(8.6), G - 0.4, (1.9 - k * 0.35) / 2, 2.2, 0.55 + k * 0.17, 1.9 - k * 0.35, ['back', 'bottom']);
  for (const h of plain) wall.use(stone).box(h.x + h.w / 2, h.y - 0.13, 0.06, h.w + 0.3, 0.13, 0.12, ['back']);
}

function hall(out) {
  const lod = out.lod;
  const [x0, x1, z0, z1] = [-2129.45, W, 1973.55, 1992.45];
  const [eave, ridge] = [83.2, 88.2];
  const c = (z0 + z1) / 2;
  for (const south of [false, true]) {
    const [wall, long] = south ? run(out, [x0, z1], [x1, z1]) : run(out, [x1, z0], [x0, z0]);
    const X = (x) => (south ? long - x : x);
    const holes = [];
    for (let i = 0; i < 5; i++) {
      const x = 5.6 + i * 4.2;
      holes.push({
        x: X(x) - 0.95,
        y: 77.6,
        w: 1.9,
        h: 3.95,
        head: 'arch',
        fill: 'fixed',
        panes: [5, 7],
        sill: false,
        depth: 0.25,
        frame: white,
        glass: { room: 'hall', mirror: 0.2 },
      });
      holes.push(
        light(X(x), 74.85, 1.5, 1.25, { head: 'segment' }),
        light(X(x) - 0.65, 71.8, 0.75, 1.15, { panes: [1, 1] }),
        light(X(x) + 0.65, 71.8, 0.75, 1.15, { panes: [1, 1] }),
      );
    }
    for (const y of [74.9, 78]) holes.push(light(X(29), y, 0.95, 1.5, { panes: [2, 1] }));
    wall.use(brick).wall(0, long, G - 0.6, eave, holes);
    if (lod === 2) continue;
    for (let i = 0; i <= 5; i++) {
      wall.use(brick).box(X(3.5 + i * 4.2), G - 0.6, 0.18, 0.6, 81.9 - G + 0.6, 0.36, ['back', 'bottom']);
      wall.use(stone).box(X(3.5 + i * 4.2), 81.9, 0.15, 0.75, 0.75, 0.3, ['back']);
    }
    wall.use(stone).box(long / 2, 82.75, 0.08, long, 0.2, 0.16, ['back']);
    wall.use(stone).box(X(14), 77.38, 0.05, 22, 0.16, 0.1, ['back']);
    wall.use(lead).box(long / 2, 83.05, 0.25, long, 0.2, 0.5, ['back']);
    if (lod === 0)
      for (let i = 0; i < 5; i++)
        for (const [y, h] of [
          [81.45, 0.5],
          [76.05, 0.35],
        ])
          wall.use(stone).box(X(5.6 + i * 4.2), y, 0.05, 0.32, h, 0.1, ['back']);
  }
  const [g, wide] = run(out, [x0, z0], [x0, z1]);
  const m = wide / 2;
  const cols = [-6.6, -3.3, 0, 3.3, 6.6].map((d) => m + d);
  const holes = cols.flatMap((x, i) => [
    light(x, 80.65, 1.25, 1.55),
    { ...light(x, 77.4, 1.25, 2.6), head: 'arch' },
    ...(i === 2 ? [] : [light(x, 73.4, 1.25, 1.9)]),
  ]);
  if (lod < 2)
    holes.push({
      x: m - 0.65,
      y: 71.75,
      w: 1.3,
      h: 2.9,
      head: 'arch',
      fill: 'door',
      frame: oak,
      sill: false,
      depth: 0.35,
    });
  g.use(brick).wall(0, wide, G - 0.6, 83.8, holes);
  const apex = 89;
  g.use(brick).face([
    [0, 83.8, 0],
    [wide, 83.8, 0],
    [m, apex, 0],
  ]);
  g.at(0, 0, -0.5)
    .use(brick)
    .face([
      [wide, 83.8, 0],
      [0, 83.8, 0],
      [m, apex, 0],
    ]);
  for (const e of [-1, 1]) {
    const a = [m + e * (m + 0.1), 83.85];
    const list = [
      [a[0], a[1], 0.08],
      [m, apex + 0.05, 0.08],
      [m, apex + 0.05, -0.55],
      [a[0], a[1], -0.55],
    ];
    g.use(stone).face(e < 0 ? list.slice().reverse() : list);
    if (lod < 2) {
      g.use(stone).box(m + e * (m - 0.35), 83.7, -0.25, 0.8, 0.8, 0.8);
      g.use(stone).lathe(
        m + e * (m - 0.35),
        84.5,
        -0.25,
        [
          [0.2, 0],
          [0.1, 0.15],
          [0.28, 0.4],
          [0.3, 0.7],
          [0.1, 1],
          [0, 1.05],
        ],
        8,
      );
    }
  }
  if (lod < 2) {
    g.use(stone).box(m, 83.45, 0.07, wide, 0.38, 0.14, ['back']);
    g.use(stone).box(m, 76.35, 0.2, 4.4, 0.18, 0.4, ['back']);
    g.use(stone).box(m, G - 0.6, 0.06, wide + 0.1, 0.85, 0.12, ['back', 'bottom']);
    const n = lod === 0 ? 14 : 8;
    const at = (r, i, z) => [m - r * Math.cos((i / n) * Math.PI), 83.9 + r * Math.sin((i / n) * Math.PI), z];
    for (let i = 0; i < n; i++) {
      g.use({ surface: 'glass.dark', tint: [170, 180, 190] }).face([
        [m, 83.9, 0.03],
        at(2.45, i + 1, 0.03),
        at(2.45, i, 0.03),
      ]);
      g.use(white).face([at(2.35, i, 0.05), at(2.35, i + 1, 0.05), at(2.5, i + 1, 0.05), at(2.5, i, 0.05)]);
    }
    for (const x of [-1.05, 1.05]) g.use(white).box(m + x, 83.85, 0.06, 0.28, 2.2, 0.08, ['back']);
    g.use(white).box(m, 84.75, 0.05, 4.4, 0.07, 0.06, ['back']);
    surround(g, m, 71.75, 1.3, 2.3, [0.28, 0, 0], 0.1);
  }
  out.use(slate).face([
    [x0 + 0.5, ridge, c],
    [x0 + 0.5, eave, z1 + 0.35],
    [x1 + 8, eave, z1 + 0.35],
    [x1 + 8, ridge, c],
  ]);
  out.use(slate).face([
    [x1 + 8, ridge, c],
    [x1 + 8, eave, z0 - 0.35],
    [x0 + 0.5, eave, z0 - 0.35],
    [x0 + 0.5, ridge, c],
  ]);
  const k = out.at(-2120.9, 0, c);
  k.use(brick).box(0, 87, 0, 2.3, 2.6, 2.3, ['bottom']);
  k.use(stone).box(0, 89.6, 0, 2.6, 0.35, 2.6);
  const octagon = (y, r, h) =>
    k.use(white).lathe(
      0,
      y,
      0,
      [
        [r, 0],
        [r, h],
      ],
      8,
    );
  if (lod === 2) return k.use(white).box(0, 89.9, 0, 1.6, 4.4, 1.6);
  octagon(89.95, 1.05, 0.7);
  octagon(90.65, 0.9, 2.1);
  if (lod === 0)
    for (let i = 0; i < 8; i++)
      k.at(0, 0, 0, (i * Math.PI) / 4)
        .at(0, 0, 0.84)
        .use({ surface: 'paint.matt', tint: [70, 72, 70] })
        .wall(-0.2, 0.2, 90.9, 92.4, []);
  k.use(white).lathe(
    0,
    92.75,
    0,
    [
      [1.15, 0],
      [1.2, 0.2],
      [0.75, 0.45],
      [0.6, 0.9],
      [0.3, 1.15],
      [0.1, 1.35],
      [0.05, 2.4],
      [0, 2.45],
    ],
    lod === 0 ? 12 : 6,
  );
}

function roofs(out) {
  const lod = out.lod;
  const flat = 86.6;
  out.use('roof.gravel').face([
    [W + 0.2, flat, N + 0.2],
    [W + 0.2, flat, S - 0.2],
    [E - 0.2, flat, S - 0.2],
    [E - 0.2, flat, N + 0.2],
  ]);
  for (const [a, b] of [
    [
      [E - 0.35, N],
      [E - 0.35, S],
    ],
    [
      [E, N + 0.35],
      [W, N + 0.35],
    ]
      .reverse()
      .reverse(),
    [
      [W, S - 0.35],
      [E, S - 0.35],
    ],
  ]) {
    const [w, long] = run(out, b, a);
    w.at(0, 0, 0).use(brick).wall(0, long, flat, 88.05, []);
    const [v] = run(out, a, b);
    v.use(brick).wall(0, long, flat, 88.05, []);
  }
  const hip = (x0, x1, z0, z1, y0, y1, r) => {
    const c = (z0 + z1) / 2;
    const [a, b] = [
      [x0 + r, y1, c],
      [x1 - r, y1, c],
    ];
    out.use(slate);
    out.face([a, [x0, y0, z1], [x1, y0, z1], b]);
    out.face([b, [x1, y0, z0], [x0, y0, z0], a]);
    out.face([a, [x0, y0, z0], [x0, y0, z1]]);
    out.face([b, [x1, y0, z1], [x1, y0, z0]]);
  };
  hip(W + 0.6, E - 0.6, N + 0.6, 1949.4, 87.4, 91.3, 6);
  hip(W + 0.6, E - 0.6, 2017.4, S - 0.6, 87.4, 91.3, 6);
  for (const [z0, z1] of [
    [1949, 1974.5],
    [1992, 2018],
  ]) {
    const r = 90;
    out.use(slate).face([
      [-2083.5, r, z0],
      [-2086.3, 88, z0],
      [-2086.3, 88, z1],
      [-2083.5, r, z1],
    ]);
    out.use(slate).face([
      [-2083.5, r, z1],
      [-2080.7, 88, z1],
      [-2080.7, 88, z0],
      [-2083.5, r, z0],
    ]);
    run(out, [-2086.3, z0], [-2086.3, z1])[0]
      .use(brick)
      .wall(0, z1 - z0, flat, 88, []);
    run(out, [-2080.7, z1], [-2080.7, z0])[0]
      .use(brick)
      .wall(0, z1 - z0, flat, 88, []);
  }
  const c = 1982.72;
  out.use(slate).face([
    [-2095, 90.6, c],
    [-2095, 87, c + 5],
    [-2073.6, 87, c + 5],
    [-2073.6, 90.6, c],
  ]);
  out.use(slate).face([
    [-2073.6, 90.6, c],
    [-2073.6, 87, c - 5],
    [-2095, 87, c - 5],
    [-2095, 90.6, c],
  ]);
  const [bw, bl] = run(out, [W, c - 9.2], [W, c + 9.2]);
  bw.use(brick).wall(0, bl, 82, 88, []);
  bw.use(brick).face([
    [bl / 2 - 5, 88, 0],
    [bl / 2 + 5, 88, 0],
    [bl / 2, 90.9, 0],
  ]);
  hip(-2089.6, -2081, 1974, 1992.8, 87.4, 90.1, 4);
  for (const z of [1949.3, 1974, 1992.6, 2017.6]) {
    const k = out.at(-2084.1, 0, z);
    k.use(brick).box(0, 87, 0, 3.4, 6, 1.75, ['bottom']);
    k.use(stone).box(0, 93, 0, 3.6, 0.22, 1.95);
    k.use(stone).box(0, 93.22, 0, 3.3, 1.2, 1.65);
    k.use(stone).box(0, 94.42, 0, 3.75, 0.3, 2.1);
    if (lod < 2)
      for (const yaw of [0, Math.PI])
        for (const x of [-1, 0, 1])
          k.at(0, 0, 0, yaw)
            .at(x, 0, 0.835)
            .use({ surface: 'paint.matt', tint: [40, 36, 34] })
            .wall(-0.32, 0.32, 93.35, 94.25, []);
  }
}

export const arts = campus({
  id: 'uofa-arts-building',
  name: 'Arts Building and Convocation Hall',
  at: [-2094, 1982.7],
  base: G,
  radius: 62,
  height: 24,
  replaces: [227350],
  stop: [
    [
      [W, N],
      [E, N],
      [E, S],
      [W, S],
    ],
    [
      [-2129.4, 1973.5],
      [W, 1973.5],
      [W, 1992.4],
      [-2129.4, 1992.4],
    ],
  ],
  build(out) {
    front(out);
    end(out, [W, S], [E, S]);
    end(out, [E, N], [W, N]);
    rear(out, false);
    rear(out, true);
    hall(out);
    roofs(out);
  },
});
