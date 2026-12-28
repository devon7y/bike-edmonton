// @ts-nocheck
import { campus } from '../uofa/kit.ts';
import { spread } from './kit.ts';

const concrete = { surface: 'concrete.precast', tint: [240, 238, 230], wear: 0.35 };
const dark = { surface: 'stone.rusticated', tint: [112, 106, 100], wear: 0.4 };
const steel = { surface: 'steel.brushed' };
const bronze = { surface: 'bronze', tint: [120, 116, 104], wear: 0.3 };
const pink = { surface: 'panel.stone', tint: [186, 116, 98], wear: 0.15 };
const grey = { surface: 'panel.stone', tint: [92, 94, 98], wear: 0.15 };
const round = (r, n, x, z, y) =>
  Array.from({ length: n }, (_, i) => [
    x + Math.sin((i * 2 * Math.PI) / n) * r,
    y,
    z + Math.cos((i * 2 * Math.PI) / n) * r,
  ]);

function figure(out, x, z, y, high, wide = 0.3) {
  const h = high / 1.8;
  out.lathe(
    x,
    y,
    z,
    [
      [wide * h, 0],
      [wide * 0.85 * h, 0.5 * h],
      [wide * 0.62 * h, 1.0 * h],
      [wide * 0.8 * h, 1.36 * h],
      [wide * 0.3 * h, 1.5 * h],
      [0.11 * h, 1.56 * h],
      [0.13 * h, 1.68 * h],
      [0.08 * h, 1.8 * h],
      [0, 1.82 * h],
    ],
    out.lod ? 6 : 9,
  );
}

const X = -1031.4;
const flame = campus({
  id: 'leg-flame',
  name: 'Centennial Flame and south stairs',
  at: [X, 1300],
  base: 55,
  radius: 38,
  height: 12,
  replaces: [],
  stop: [
    [
      [X - 12, 1326.6],
      [X + 12, 1326.6],
      [X + 12, 1327.6],
      [X - 12, 1327.6],
    ],
  ],
  build(b, lod, base, ground) {
    const [z0, z1] = [1268, 1322];
    const n = lod === 0 ? 42 : 12;
    const at = (z) => ground(X, z) + 0.2;
    const s = b.use(concrete);
    const step = (z1 - z0) / n;
    if (lod < 2)
      for (let i = 0; i < n; i++) {
        const [a, c] = [z0 + i * step, z0 + (i + 1) * step];
        const [y, below] = [at(a + step / 2), at(c + step / 2)];
        s.face([
          [X - 2.6, y, c],
          [X + 2.6, y, c],
          [X + 2.6, y, a],
          [X - 2.6, y, a],
        ]);
        if (y > below)
          s.face([
            [X - 2.6, below, c],
            [X + 2.6, below, c],
            [X + 2.6, y, c],
            [X - 2.6, y, c],
          ]);
      }
    const parts = lod === 0 ? 9 : 4;
    for (const d of [-1, 1]) {
      const rail = [];
      for (let i = 0; i < parts && lod < 2; i++) {
        const [a, c] = [z0 + ((z1 - z0) * i) / parts, z0 + ((z1 - z0) * (i + 1)) / parts];
        const y = at(a) + 0.35;
        s.box(X + d * 2.85, at(c) - 1, (a + c) / 2, 0.45, y - at(c) + 1, c - a, ['bottom']);
        rail.push([X + d * 2.85, at(a) + 1.15, a]);
      }
      rail.push([X + d * 2.85, at(z1) + 1.15, z1]);
      if (!lod) {
        b.use(steel).tube(rail, 0.03, 5);
        for (const [x, y, z] of rail) b.use(steel).box(x, y - 1, z, 0.05, 1, 0.05, ['bottom', 'top']);
      }
      const [x0, x1] = [X + d * 3.2, X + d * 8];
      spread(
        b.use({ surface: 'ground.mulch' }),
        ground,
        [
          [x0, 1280],
          [x1, 1280],
          [x1, 1318],
          [x0, 1318],
        ],
        0.14,
        lod ? 40 : 8,
      );
      if (lod < 2) {
        const colours = [
          [236, 132, 34],
          [70, 110, 48],
          [196, 44, 36],
          [240, 186, 48],
          [206, 214, 200],
        ];
        const count = lod ? 12 : 60;
        for (let i = 0; i < count; i++) {
          const z = 1281 + (i * 36) / count;
          const x = X + d * (3.9 + ((i * 7) % 5) * 0.85);
          b.use({ surface: 'ground.leaves', tint: colours[(i * 3) % 5] }).lathe(
            x,
            ground(x, z) + 0.1,
            z,
            [
              [lod ? 1 : 0.55, 0],
              [lod ? 0.8 : 0.42, 0.32],
              [0, 0.45],
            ],
            5,
          );
        }
      }
      if (lod < 2)
        for (const z of [1270, 1300]) {
          const x = X + d * 4.4;
          const y = ground(x, z);
          b.use({ surface: 'steel.painted', tint: [120, 150, 138] }).lathe(
            x,
            y,
            z,
            [
              [0.09, 0],
              [0.07, 4.6],
            ],
            6,
          );
          b.use({ surface: 'plastic', tint: [236, 236, 228] }).lathe(
            x,
            y + 4.6,
            z,
            [
              [0.12, 0],
              [0.24, 0.1],
              [0.24, 1.0],
              [0, 1.1],
            ],
            7,
          );
        }
    }
    const g = Math.min(ground(X - 10, 1328), ground(X + 10, 1328), ground(X, 1328));
    const w = b.use(dark);
    w.box(X, g - 0.8, 1327.1, 23, 2.6, 1.0, ['bottom']);
    b.use(concrete).box(X, g + 1.8, 1327.1, 23.4, 0.16, 1.3);
    w.box(X, g - 0.8, 1327.3, 7.4, 2.7, 1.5, ['bottom']);
    if (lod < 2) for (const d of [-1, 1]) b.use(bronze).box(X + d * 7.4, g + 0.55, 1327.65, 1.5, 0.75, 0.2, ['back']);
    const y = g + 1.9;
    for (let k = 0; k < 4; k++) {
      b.use(grey).box(X, y + k * 1.15, 1327, 0.95, 0.8, 0.95, ['bottom']);
      b.use(steel).box(X, y + k * 1.15 + 0.8, 1327, 0.8, 0.35, 0.8, ['bottom', 'top']);
    }
    b.use(bronze).lathe(
      X,
      y + 4.6,
      1327,
      [
        [0.3, 0],
        [0.75, 0.35],
        [0.8, 0.5],
        [0.6, 0.45],
        [0, 0.4],
      ],
      lod ? 7 : 12,
    );
    if (lod < 2) {
      for (const [dx, dz, h, r] of [
        [0, 0, 1.0, 0.26],
        [0.2, 0.1, 0.65, 0.18],
        [-0.2, -0.05, 0.75, 0.18],
      ])
        b.use({ surface: 'paint.gloss', tint: [255, 150, 40], wear: 0 }).lathe(
          X + dx,
          y + 5.0,
          1327 + dz,
          [
            [r * 0.6, 0],
            [r, h * 0.3],
            [r * 0.4, h * 0.7],
            [0, h],
          ],
          6,
        );
      b.lamp(X, y + 5.35, 1327, 0.2, [255, 168, 70], 1.2);
    }
  },
});

const monument = (id, name, x, z, radius, high, stop, build) =>
  campus({
    id,
    name,
    at: [x, z],
    base: 60,
    radius,
    height: high,
    replaces: [],
    stop: [
      [
        [x - stop, z - stop],
        [x + stop, z - stop],
        [x + stop, z + stop],
        [x - stop, z + stop],
      ],
    ],
    build: (b, lod, base, ground) => lod < 2 && build(b.at(x, ground(x, z), z), lod),
  });

const italian = monument('leg-italian', 'Italian Monument', -1109.4, 1020.3, 5, 7, 0.9, (b, lod) => {
  b.use({ surface: 'ground.flags', tint: [255, 214, 196] }).face(round(4.4, 16, 0, 0, 0.16));
  b.use(concrete).lathe(
    0,
    0,
    0,
    [
      [4.5, -0.3],
      [4.5, 0.17],
      [4.2, 0.17],
    ],
    16,
  );
  b.use(grey).box(0, 0.1, 0, 1.9, 0.35, 1.9, ['bottom']);
  b.use(grey).box(0, 0.4, 0, 1.45, 1.35, 1.45, ['bottom']);
  b.use(pink).lathe(
    0,
    1.75,
    0,
    [
      [0.46, 0],
      [0.42, 3.5],
    ],
    lod ? 8 : 16,
  );
  b.use(grey).lathe(
    0,
    5.2,
    0,
    [
      [0.44, 0],
      [0.5, 0.05],
      [0.5, 0.45],
      [0.4, 0.5],
      [0, 0.5],
    ],
    lod ? 8 : 16,
  );
});

const totem = monument('leg-totem', 'Kwakiutl Totem Pole', -1067.7, 1359, 2, 9, 0.6, (b, lod) => {
  const wood = { surface: 'wood.weathered', tint: [214, 200, 184] };
  const paint = (tint) => ({ surface: 'wood.painted', tint, wear: 0.4 });
  const n = lod ? 7 : 12;
  b.use(concrete).lathe(
    0,
    -0.3,
    0,
    [
      [0.9, 0],
      [0.9, 0.4],
      [0, 0.4],
    ],
    10,
  );
  b.use(wood).lathe(
    0,
    0,
    0,
    [
      [0.5, 0],
      [0.48, 1.9],
      [0.38, 2.0],
      [0.46, 2.15],
      [0.44, 3.9],
      [0.34, 4.0],
      [0.43, 4.15],
      [0.4, 5.9],
      [0.3, 6.0],
      [0.42, 6.2],
      [0.44, 7.2],
      [0.34, 7.8],
      [0, 7.9],
    ],
    n,
  );
  if (lod) return;
  for (const [y, k] of [
    [6.35, 1],
    [4.35, 0.9],
    [2.3, 0.95],
  ]) {
    b.use(paint([36, 34, 34])).box(0, y + 0.72 * k, 0.4, 0.72, 0.16, 0.2, ['back']);
    b.use(paint([196, 58, 42])).box(0, y, 0.44, 0.52, 0.2, 0.22, ['back']);
    b.use(paint([226, 190, 74])).box(0, y + 0.25, 0.52, 0.22, 0.42, 0.34, ['back']);
    for (const d of [-1, 1]) {
      b.use(paint([236, 232, 220])).box(d * 0.22, y + 0.46, 0.42, 0.2, 0.18, 0.1, ['back']);
      b.use(paint([30, 30, 32])).box(d * 0.22, y + 0.49, 0.47, 0.1, 0.11, 0.06, ['back']);
      b.use(paint([52, 92, 86])).box(d * 0.44, y - 0.5, 0.08, 0.16, 1.2, 0.5);
    }
  }
});

const pioneers = monument('leg-pioneers', 'Ukrainian Centennial Pioneer Monument', -1055.8, 1086.3, 4, 4, 1.8, (b) => {
  const p = b.at(0, 0, 0, -Math.PI / 2);
  p.use(concrete).box(0, -0.4, 0, 5.6, 0.75, 2.4, ['bottom']);
  for (const [x, turn] of [
    [-1.75, -0.4],
    [0, 0],
    [1.75, 0.4],
  ])
    p.use(bronze)
      .at(x, 0.35, -0.6 + Math.abs(x) * 0.18, turn)
      .box(0, 0, 0, 1.8, 1.9, 0.16, ['bottom']);
  const s = p.use(bronze);
  for (const [x, z, h] of [
    [-0.75, 0.35, 1.75],
    [0.35, 0.3, 2.0],
    [-0.35, 0.7, 1.05],
    [0.85, 0.6, 1.25],
  ])
    figure(s, x, z, 0.35, h);
});

const sisters = monument(
  'leg-sisters',
  "Catholic Sisters' Legacy Recognition Monument",
  -1005.8,
  1154.6,
  3,
  4,
  0.9,
  (b, lod) => {
    const p = b.at(0, 0, 0, Math.PI);
    p.use(grey).box(0, -0.4, 0, 2.2, 1.0, 1.6, ['bottom']);
    figure(p.use(bronze), 0, -0.25, 0.6, 2.0, 0.34);
    const n = lod ? 8 : 12;
    const colours = [
      [236, 160, 60],
      [206, 66, 40],
      [170, 200, 214],
      [240, 200, 120],
    ];
    for (let i = 0; i < n; i++) {
      const [a, c] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n];
      const q = (t) => [Math.cos(t) * 0.72, 1.75 + Math.sin(t) * 0.72, 0.42];
      p.use({ surface: 'paint.gloss', tint: colours[(i * 3) % 4], wear: 0 }).face([[0, 1.75, 0.42], q(a), q(c)]);
      p.use({ surface: 'paint.gloss', tint: colours[(i * 3) % 4], wear: 0 }).face([
        [0, 1.75, 0.4],
        [q(c)[0], q(c)[1], 0.4],
        [q(a)[0], q(a)[1], 0.4],
      ]);
    }
    p.use(bronze).tube(
      Array.from({ length: n + 1 }, (_, i) => [
        Math.cos((i * 2 * Math.PI) / n) * 0.74,
        1.75 + Math.sin((i * 2 * Math.PI) / n) * 0.74,
        0.41,
      ]),
      0.035,
      4,
    );
  },
);

const veterans = monument('leg-veterans', "Aboriginal Veterans' Monument", -1056.2, 1152, 2, 2, 0.6, (b) => {
  const p = b.at(0, 0, 0, -Math.PI / 2);
  p.use(pink).box(0, -0.3, -0.1, 1.5, 0.75, 1.0, ['bottom', 'top']);
  p.use(pink).face([
    [-0.75, 0.45, 0.4],
    [0.75, 0.45, 0.4],
    [0.75, 0.85, -0.6],
    [-0.75, 0.85, -0.6],
  ]);
  p.use(pink).face([
    [0.75, 0.45, -0.6],
    [-0.75, 0.45, -0.6],
    [-0.75, 0.85, -0.6],
    [0.75, 0.85, -0.6],
  ]);
  for (const d of [-1, 1]) {
    const q = [
      [d * 0.75, 0.45, 0.4],
      [d * 0.75, 0.45, -0.6],
      [d * 0.75, 0.85, -0.6],
    ];
    p.use(pink).face(d > 0 ? q : [...q].reverse());
  }
  p.use(bronze).face([
    [-0.55, 0.55, 0.22],
    [0.55, 0.55, 0.22],
    [0.55, 0.81, -0.43],
    [-0.55, 0.81, -0.43],
  ]);
});

export const monuments = [flame, italian, totem, pioneers, sisters, veterans];
