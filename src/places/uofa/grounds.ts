// @ts-nocheck
import { campus, pedway } from './kit.ts';

const bronze = { surface: 'bronze', tint: [86, 74, 62], wear: 0.3 };
const dusk = { surface: 'bronze', tint: [66, 68, 66], wear: 0.3 };
const cast = { surface: 'concrete', tint: [172, 168, 160], wear: 0.25 };
const pale = { surface: 'concrete', tint: [196, 188, 176], wear: 0.2 };
const speckled = { surface: 'stone.granite', tint: [176, 170, 158], wear: 0.1 };
const polished = { surface: 'stone.graniteDark', tint: [70, 68, 70], wear: 0.05 };
const block = { surface: 'stone.ashlar', tint: [120, 120, 126], wear: 0.3 };
const zinc = 'steel.galvanised';
const white = { surface: 'panel.metal', tint: [222, 226, 230] };
const rust = { surface: 'steel.painted', tint: [74, 46, 42], wear: 0.4 };

const thing = (id, name, at, yaw, height, draw, radius = 8) =>
  campus({
    id: 'uofa-' + id,
    name,
    at,
    base: 74,
    radius,
    height,
    replaces: [],
    stop: [],
    build(out, lod, base, ground) {
      if (lod === 2 && height < 5) return;
      const y = ground(...at);
      draw(out.at(at[0], y, at[1], yaw), lod, (x, z) => ground(x, z) - y);
    },
  });

const ball = (o, x, y, z, r, up = r) =>
  o.lathe(
    x,
    y - up,
    z,
    [
      [0, 0],
      [r * 0.72, up * 0.3],
      [r, up],
      [r * 0.72, up * 1.7],
      [0, up * 2],
    ],
    o.lod === 0 ? 9 : 6,
  );
const limb = (o, path, r) => o.tube(path, r, o.lod === 0 ? 7 : 4);

function bear(o, s, coat, bare = coat) {
  const P = (x, y, z) => [x * s, y * s, z * s];
  const trunk = o.at(-0.95 * s, 0.98 * s, 0).turn(0, 0, -Math.PI / 2);
  trunk.use(coat).lathe(
    0,
    0,
    0,
    [
      [0, 0],
      [0.33, 0.08],
      [0.44, 0.35],
      [0.43, 0.75],
      [0.46, 1.15],
      [0.36, 1.5],
      [0, 1.72],
    ].map(([r, h]) => [r * s, h * s]),
    o.lod === 0 ? 12 : 7,
  );
  ball(o.use(coat), 0.86 * s, 1.12 * s, 0, 0.29 * s);
  limb(o.use(bare), [P(1, 1.08, 0), P(1.34, 1, 0)], 0.13 * s);
  for (const z of [-1, 1]) {
    ball(o.use(coat), 0.8 * s, 1.4 * s, z * 0.18 * s, 0.09 * s);
    limb(o.use(bare), [P(0.42, 0.9, z * 0.27), P(0.5, 0.1, z * 0.27)], 0.17 * s);
    limb(o.use(bare), [P(-0.62, 0.9, z * 0.27), P(-0.58, 0.1, z * 0.27)], 0.18 * s);
    o.use(bare).box(0.58 * s, 0, z * 0.27 * s, 0.42 * s, 0.13 * s, 0.32 * s, ['bottom']);
    o.use(bare).box(-0.5 * s, 0, z * 0.27 * s, 0.42 * s, 0.13 * s, 0.32 * s, ['bottom']);
  }
}

const visionaries = thing('the-visionaries', 'The Visionaries: Rutherford and Tory', [-2250, 2171], 0, 3, (o, lod) => {
  const n = lod === 0 ? 24 : 12;
  o.use(cast).lathe(
    0,
    -0.3,
    0,
    [
      [2, 0],
      [2, 0.66],
      [0, 0.66],
    ],
    n,
  );
  const y = 0.36;
  o.use(dusk).box(-0.62, y, -0.1, 0.62, 0.62, 0.6, ['bottom']);
  const sit = o.at(-0.62, y, 0);
  sit.use(bronze).lathe(
    0,
    0.6,
    -0.05,
    [
      [0.24, 0],
      [0.27, 0.35],
      [0.29, 0.62],
      [0.12, 0.78],
      [0, 0.8],
    ],
    9,
  );
  ball(sit.use(bronze), 0, 1.58, 0, 0.13, 0.17);
  for (const s of [-1, 1]) {
    limb(
      sit.use(bronze),
      [
        [s * 0.14, 0.72, 0],
        [s * 0.17, 0.72, 0.5],
        [s * 0.2, 0.08, 0.6],
      ],
      0.095,
    );
    limb(
      sit.use(bronze),
      [
        [s * 0.3, 1.28, -0.02],
        [s * 0.36, 0.98, 0.14],
        [s * 0.18, 0.86, 0.4],
      ],
      0.07,
    );
    sit.use(bronze).box(s * 0.2, 0, 0.7, 0.13, 0.1, 0.32, ['bottom']);
  }
  sit.use(bronze).box(0, 0.83, 0.36, 0.66, 0.02, 0.42);
  const up = o.at(0.42, y, 0.05);
  up.use(bronze).lathe(
    0,
    0.42,
    0,
    [
      [0.35, 0],
      [0.33, 0.5],
      [0.27, 0.95],
      [0.31, 1.25],
      [0.12, 1.46],
      [0, 1.48],
    ],
    10,
  );
  ball(up.use(bronze), 0, 2.05, 0, 0.14, 0.18);
  for (const s of [-1, 1]) {
    limb(
      up.use(bronze),
      [
        [s * 0.13, 0.5, 0],
        [s * 0.13, 0.05, 0],
      ],
      0.08,
    );
    up.use(bronze).box(s * 0.13, 0, 0.1, 0.13, 0.1, 0.34, ['bottom']);
  }
  limb(
    up.use(bronze),
    [
      [-0.27, 1.68, 0],
      [-0.62, 1.45, 0.02],
      [-0.86, 1.4, 0],
    ],
    0.08,
  );
  limb(
    up.use(bronze),
    [
      [0.27, 1.68, 0],
      [0.52, 1.72, 0.16],
      [0.72, 2.2, 0.3],
    ],
    0.085,
  );
  up.use(bronze).face([
    [0.3, 1.66, 0.02],
    [0.36, 0.95, 0.04],
    [0.62, 1.05, 0.16],
    [0.6, 1.84, 0.2],
  ]);
  up.use(bronze).face([
    [0.6, 1.84, 0.18],
    [0.62, 1.05, 0.14],
    [0.36, 0.95, 0.02],
    [0.3, 1.66, 0],
  ]);
});

const sweetgrass = thing('sweetgrass-bear', 'Sweetgrass Bear', [-2283, 2079], 2.4, 2, (o) => {
  const [a, b, h] = [[0.72, 0.42], [1, 0.58], 0.86];
  const c = ([x, z], y) => [
    [-x, y, z],
    [x, y, z],
    [x, y, -z],
    [-x, y, -z],
  ];
  const [low, top] = [c(a, -0.1), c(b, h)];
  for (let i = 0; i < 4; i++) o.use(speckled).face([low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i]]);
  o.use(speckled).face(top);
  bear(o.at(-0.05, h, 0), 0.68, polished, speckled);
});

const albertaBear = thing('alberta-bear', 'Alberta Bear', [-2306, 2371], -0.95, 3, (o) => {
  o.use(block).box(0, -0.4, 0, 3, 1.35, 3, ['bottom']);
  o.use(dusk).lathe(
    0,
    0.92,
    0,
    [
      [1.1, 0],
      [1.2, 0.12],
      [0.95, 0.32],
      [0, 0.34],
    ],
    9,
  );
  bear(o.at(0, 1.24, 0), 1.12, dusk);
  o.use(pale).box(-1.2, -0.4, -2.4, 7, 1.9, 0.3, ['bottom']);
});

const dove = [
  [-0.62, 0],
  [0.62, 0],
  [0.58, 3.1],
  [0.85, 3.9],
  [1.4, 4.75],
  [2.1, 5.45],
  [2.9, 5.75],
  [3.35, 6.2],
  [3.15, 6.42],
  [2.25, 6.36],
  [1.75, 6.85],
  [1.15, 7.65],
  [0.4, 8.0],
  [-0.5, 8.05],
  [-1.6, 7.9],
  [-0.65, 7.55],
  [0.05, 6.95],
  [0.5, 6.15],
  [0.6, 5.45],
  [0.05, 4.9],
  [-0.35, 4.2],
  [-0.5, 3.3],
];
const peaceDove = thing(
  'peace-dove',
  'Peace Dove',
  [-2315, 2201],
  0.35,
  8.2,
  (o, lod) => {
    const t = (y) => 0.55 - Math.max(0, y - 4) * 0.09;
    const face = o.use(cast);
    const pts = lod === 2 ? dove.filter((_, i) => i % 2 === 0) : dove;
    face.face(pts.map(([x, y]) => [x, y - (y ? 0 : 0.2), t(y)]));
    face.face([...pts].reverse().map(([x, y]) => [x, y - (y ? 0 : 0.2), -t(y)]));
    pts.forEach(([x, y], i) => {
      const [x2, y2] = pts[(i + 1) % pts.length];
      if (y || y2)
        face.face([
          [x, y, t(y)],
          [x, y, -t(y)],
          [x2, y2, -t(y2)],
          [x2, y2, t(y2)],
        ]);
    });
    if (lod === 0) o.use(bronze).box(0.35, 0.9, 0.56, 0.24, 0.42, 0.03, ['back']);
  },
  10,
);

const inScope = thing(
  'inscope',
  'InScope',
  [-1988, 2426],
  0.4,
  7,
  (o, lod) => {
    o.use(cast).lathe(
      0.5,
      -0.3,
      0,
      [
        [3.1, 0],
        [3.1, 0.78],
        [0, 0.78],
      ],
      lod === 0 ? 28 : 12,
    );
    const y = 0.48;
    o.use(dusk).box(0, y, 0, 2.3, 0.12, 1.5, ['bottom']);
    for (const s of [-1, 1]) {
      limb(
        o.use(bronze),
        [
          [s * 0.42, y + 0.2, 0],
          [s * 0.4, y + 1, 0.05],
          [s * 0.36, y + 1.8, 0],
        ],
        0.21,
      );
      o.use(bronze).box(s * 0.44, y + 0.12, 0.18, 0.32, 0.2, 0.8, ['bottom']);
      o.use(white).box(s * 1.1, y + 1.7, 0, 0.2, 4, 0.5);
    }
    for (const h of [1.7, 5.5]) o.use(white).box(0, y + h, 0, 2, 0.2, 0.5, ['left', 'right']);
    o.use(bronze).lathe(
      0,
      y + 5.65,
      0,
      [
        [0.62, 0],
        [0.55, 0.16],
        [0.24, 0.3],
        [0.2, 0.52],
      ],
      9,
    );
    ball(o.use(bronze), 0, y + 6.5, 0.02, 0.31, 0.42);
    const man = o.at(-3.4, 0.05, 1.6, 0.6);
    man.use(bronze).lathe(
      0,
      0.82,
      0,
      [
        [0.15, 0],
        [0.16, 0.2],
        [0.21, 0.55],
        [0.08, 0.68],
        [0, 0.7],
      ],
      7,
    );
    ball(man.use(bronze), 0, 1.62, -0.03, 0.1, 0.13);
    for (const s of [-1, 1]) {
      limb(
        man.use(bronze),
        [
          [s * 0.09, 0.9, 0],
          [s * 0.1, 0.05, 0],
        ],
        0.075,
      );
      limb(
        man.use(bronze),
        [
          [s * 0.22, 1.4, 0],
          [s * 0.27, 1.1, 0.04],
          [s * 0.26, 0.88, 0.16],
        ],
        0.045,
      );
    }
  },
  9,
);

const steelSculpture = thing('quad-steel', 'Steel sculpture, Main Quad', [-2276, 1962], 0.1, 3.4, (o) => {
  for (const [x, z, yaw, w, w2, h] of [
    [-0.35, 0, 0.5, 1.15, 0.5, 2.5],
    [0.25, 0.15, -0.35, 1.2, 0.22, 3.2],
    [0.1, -0.5, 1.5, 0.9, 0.35, 2.9],
  ]) {
    const p = o.at(x, -0.1, z, yaw);
    for (const [d, turn] of [
      [0.09, 0],
      [-0.09, 1],
    ]) {
      const q = [
        [-w / 2, 0, d],
        [w / 2, 0, d],
        [w2 / 2, h, d],
        [-w2 / 2, h, d],
      ];
      p.use(rust).face(turn ? q.reverse() : q);
    }
    for (const s of [-1, 1]) {
      const q = [
        [(s * w) / 2, 0, 0.09],
        [(s * w) / 2, 0, -0.09],
        [(s * w2) / 2, h, -0.09],
        [(s * w2) / 2, h, 0.09],
      ];
      p.use(rust).face(s > 0 ? q : q.reverse());
    }
    p.use(rust).face([
      [-w2 / 2, h, 0.09],
      [w2 / 2, h, 0.09],
      [w2 / 2, h, -0.09],
      [-w2 / 2, h, -0.09],
    ]);
  }
});

const memorial = thing(
  'ps752-bench',
  'Flight PS752 memorial bench',
  [-2091, 2043],
  0,
  1.2,
  (o) => {
    for (const x of [-0.7, 0.7]) o.use(cast).box(x, -0.2, 0, 0.18, 0.62, 0.5, ['bottom']);
    o.use('wood.planks').box(0, 0.42, 0, 1.9, 0.08, 0.5);
    o.use('wood.planks').box(0, 0.62, -0.24, 1.9, 0.36, 0.06);
    o.use(speckled).box(1.7, -0.2, 0.1, 0.6, 0.62, 0.35, ['bottom']);
    o.use(polished).box(1.7, 0.42, 0.1, 0.5, 0.03, 0.28, ['bottom']);
  },
  5,
);

const flagpole = thing(
  'flagpole',
  'Flagpole, 87 Avenue',
  [-2486, 2452],
  0,
  11,
  (o, lod) => {
    o.use({ surface: 'steel.painted', tint: [226, 228, 228] }).tube(
      [
        [0, -0.2, 0],
        [0, 10.4, 0],
      ],
      0.07,
      lod === 0 ? 8 : 4,
    );
    if (lod === 2) return;
    o.use(cast).lathe(
      0,
      -0.2,
      0,
      [
        [0.5, 0],
        [0.5, 0.35],
        [0, 0.35],
      ],
      10,
    );
    ball(o.use('gold'), 0, 10.46, 0, 0.1);
    o.flag(0.08, 8.9, 0, 2.7, 1.35, 'flag.canada');
  },
  6,
);

const entrance = thing(
  'entrance-89-avenue',
  'University of Alberta entrance, 89 Avenue',
  [-2069.5, 2162],
  0,
  7,
  (o, lod) => {
    const red = { surface: 'brick.white', tint: [158, 84, 66], wear: 0.25 };
    o.use(red).box(0, -0.4, 0, 8.4, 1.2, 1.5, ['bottom']);
    o.use(pale).box(0, 0.8, 0, 8.8, 0.18, 1.9);
    if (lod < 2)
      o.sign(0, 0.42, 0.76, 6.3, 0.36, {
        text: 'UNIVERSITY OF ALBERTA',
        letters: 'grotesk.bold',
        board: null,
        ink: [40, 34, 32],
        raised: 0.03,
      });
    const cloth = { surface: 'cloth', wear: 0.1 };
    [-1.8, 0, 1.8, 3.5].forEach((x, i) => {
      o.use({ surface: 'steel.painted', tint: [234, 236, 236] }).tube(
        [
          [x, 0.9, -0.3],
          [x, 6, -0.3],
        ],
        0.055,
        lod === 0 ? 7 : 4,
      );
      if (lod === 2) return;
      o.use(cast).box(x, 0.95, -0.3, 0.32, 0.2, 0.32, ['bottom']);
      ball(o.use('steel.painted'), x, 6.05, -0.3, 0.13, 0.08);
      if (i === 1) o.at(0, 0, -0.3).flag(x + 0.07, 4.9, 0, 1.6, 0.8, 'flag.canada');
      if (i < 2) return;
      const q = [
        [x - 0.06, 5.7, -0.3],
        [x - 0.06, 4.8, -0.3],
        [x - 0.75, 4.05, -0.22],
        [x - 0.6, 4.5, -0.36],
      ];
      for (const f of [q, [...q].reverse()])
        o.use({ ...cloth, tint: i === 2 ? [46, 74, 140] : [240, 206, 60] }).face(f);
    });
    if (lod === 2) return;
    const t = o.at(2.4, 0, -3.6);
    t.use({ surface: 'panel.metal', tint: [92, 96, 100] }).box(0, -0.2, 0, 1, 2.3, 0.14, ['bottom']);
    t.use({ surface: 'panel.metal', tint: [24, 110, 72] }).box(0, 1.8, 0, 1.02, 0.3, 0.16, ['bottom']);
  },
  9,
);

function plate(o, look, outline, deep) {
  o.use(look).face(outline.map(([x, y]) => [x, y, deep / 2]));
  o.use(look).face([...outline].reverse().map(([x, y]) => [x, y, -deep / 2]));
  outline.forEach(([x, y], i) => {
    const [x2, y2] = outline[(i + 1) % outline.length];
    if (y > 0 || y2 > 0)
      o.use(look).face([
        [x, y, deep / 2],
        [x, y, -deep / 2],
        [x2, y2, -deep / 2],
        [x2, y2, deep / 2],
      ]);
  });
}

const rustyArch = thing('rusty-arch', 'Steel arch, 87 Avenue', [-2465, 2398.8], 0, 3, (o) => {
  const look = { surface: 'steel.painted', tint: [112, 66, 54], wear: 0.45 };
  o.use(cast).box(0, -0.3, 0, 4.8, 0.36, 2, ['bottom']);
  plate(
    o.at(0, 0.04, 0),
    look,
    [
      [-1.3, 0],
      [-0.85, 0],
      [-0.55, 1.6],
      [0.9, 1.15],
      [0.2, 0.02],
      [0.95, 0.02],
      [1.9, 1],
      [1.9, 1.5],
      [-1, 2.55],
      [-1.35, 2.3],
    ],
    0.9,
  );
  o.use(look).face([
    [-2.2, 0.04, -0.7],
    [-1.3, 0.04, 0.45],
    [-1.35, 2.34, 0.45],
    [-1.35, 2.34, -0.45],
  ]);
  o.use(look).face([
    [-1.3, 0.04, -0.45],
    [-2.2, 0.04, -0.7],
    [-1.35, 2.34, -0.45],
  ]);
});

const blueSteel = thing('blue-steel', 'Blue steel sculpture, Lister Centre', [-2595.3, 2488.1], 2.32, 2.4, (o) => {
  const look = { surface: 'steel.painted', tint: [62, 86, 122], wear: 0.35 };
  o.use({ surface: 'concrete', tint: [92, 92, 94] }).box(0.2, -0.3, 0, 2.2, 0.34, 1.6, ['bottom']);
  o.use(look).box(-0.6, 0, 0, 0.34, 2.15, 0.34, ['bottom']);
  plate(
    o.at(0.1, 0.02, 0, -0.2),
    look,
    [
      [-0.5, 0],
      [0.62, 0],
      [1.05, 0.95],
      [0.8, 1.15],
      [1.2, 1.7],
      [0.95, 2],
      [0.5, 2.15],
      [0, 1.95],
      [-0.5, 1.8],
    ],
    0.26,
  );
  plate(
    o.at(0.25, 0.02, 0.24, 0.25),
    look,
    [
      [-0.35, 0],
      [0.5, 0],
      [0.9, 0.9],
      [0.55, 1.1],
    ],
    0.16,
  );
});

const racks = (id, at, rows, cover) =>
  campus({
    id: 'uofa-racks-' + id,
    name: 'Bicycle racks',
    at,
    base: 74,
    radius: 14,
    height: 3,
    replaces: [],
    stop: [],
    build(out, lod, base, ground) {
      if (lod === 2) return;
      for (const [x0, z0, x1, z1, n] of rows) {
        const [ya, yb] = [ground(x0, z0) + 0.06, ground(x1, z1) + 0.06];
        const long = Math.hypot(x1 - x0, z1 - z0);
        const o = out.at(x0, 0, z0, Math.atan2(z1 - z0, x1 - x0)).use(zinc);
        const Y = (x, h) => ya + ((yb - ya) * x) / long + h;
        o.tube(
          [
            [0, Y(0, 0), 0],
            [0.12, Y(0, 0.84), 0],
            [long - 0.12, Y(long, 0.84), 0],
            [long, Y(long, 0), 0],
          ],
          0.028,
          lod === 0 ? 5 : 3,
        );
        if (lod > 0) continue;
        o.tube(
          [
            [0.05, Y(0, 0.16), 0],
            [long - 0.05, Y(long, 0.16), 0],
          ],
          0.02,
          3,
        );
        for (let i = 0; i < n; i++) {
          const x = 0.35 + ((long - 0.9) * i) / Math.max(1, n - 1);
          o.tube(
            [
              [x, Y(x, 0.16), 0],
              [x + 0.22, Y(x, 0.84), 0],
            ],
            0.014,
            3,
          );
        }
      }
      if (!cover) return;
      const [x0, x1, z0, z1] = cover;
      const y = ground((x0 + x1) / 2, (z0 + z1) / 2);
      const steel = out.use({ surface: 'steel.painted', tint: [70, 74, 78] });
      for (const x of [x0 + 0.3, x1 - 0.3])
        for (const z of [z0 + 0.4, (z0 + z1) / 2, z1 - 0.4]) steel.box(x, y - 0.2, z, 0.12, 2.6, 0.12, ['bottom']);
      out
        .use({ surface: 'panel.metal', tint: [170, 174, 176] })
        .box((x0 + x1) / 2, y + 2.4, (z0 + z1) / 2, x1 - x0 + 0.5, 0.14, z1 - z0 + 0.5);
    },
  });
const side = (x0, z0, long, count, gap, n, along = 'x') =>
  Array.from({ length: count }, (_, i) =>
    along === 'x' ? [x0, z0 + i * gap, x0 + long, z0 + i * gap, n] : [x0 + i * gap, z0, x0 + i * gap, z0 + long, n],
  );

const bicycles = [
  racks('biology-west', [-2362, 1779], side(-2368.6, 1778.2, 13, 2, 2.6, 24)),
  racks(
    'biology-east',
    [-2260, 1702],
    [
      [-2265.4, 1699.6, -2257.4, 1706.8, 16],
      [-2263.4, 1697.4, -2255.4, 1704.6, 16],
      [-2261.4, 1695.2, -2253.4, 1702.4, 16],
    ],
  ),
  racks('ccis-east', [-2252.6, 1851], side(-2252.6, 1846, 10.6, 1, 2, 24, 'z')),
  racks('quad-north', [-2262, 1982], [...side(-2264, 1974, 4, 2, 2.2, 8), ...side(-2264, 1988, 4, 2, 2.2, 8)]),
  racks('quad-east', [-2249, 2057], side(-2252, 2056, 6, 2, 2.4, 16)),
  racks('engineering', [-2424, 1978], side(-2427.5, 1977.4, 7, 2, 2.4, 15)),
  racks('students-union', [-2412, 2050], side(-2417.5, 2045.6, 11, 4, 2.6, 27)),
  racks(
    'students-union-south',
    [-2334, 2157],
    side(-2335.2, 2150.6, 13, 2, 2.4, 27, 'z'),
    [-2336.4, -2331.9, 2150, 2164.2],
  ),
  racks('tory', [-2059, 1927], side(-2063, 1925.8, 8, 2, 2.4, 25)),
  racks('hub-south', [-1985, 2162], side(-1986.6, 2157.4, 8.6, 2, 3, 16, 'z')),
  racks('donadeo', [-2572, 2033.4], side(-2584, 2033.4, 24, 1, 2, 28)),
  racks('jubilee', [-2303, 2488], side(-2308, 2483, 10.6, 3, 4.2, 16)),
];

const grey = { surface: 'panel.metal', tint: [158, 162, 164], wear: 0.15 };
const smoke = { tint: [70, 78, 84], mirror: 0.4, room: 'none' };
const bridge = (id, name, a, b, top, wide, piers = []) =>
  campus({
    id: 'uofa-pedway-' + id,
    name,
    at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
    base: 72,
    radius: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 6,
    height: 13,
    replaces: [],
    stop: [],
    build(out, lod, base, ground) {
      const y1 = top - 0.18;
      const y0 = y1 - 3.3;
      pedway(out, a, b, {
        wide,
        y0,
        y1,
        bay: lod === 0 ? 1.8 : 6,
        panes: lod === 0 ? [1, 2] : [3, 1],
        metal: grey,
        slab: pale,
        thick: 0.5,
        glass: smoke,
        frame: { surface: 'steel.painted', tint: [96, 100, 104] },
      });
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (const d of piers) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * d) / long, a[1] + ((b[1] - a[1]) * d) / long];
        const foot = ground(x, z) - 0.4;
        out
          .at(x, foot, z, Math.atan2(b[1] - a[1], b[0] - a[0]))
          .use(pale)
          .box(0, 0, 0, 0.7, y0 - 0.5 - foot, wide * 0.6, ['top', 'bottom']);
      }
    },
  });

const bridges = [
  bridge('nref-west', 'Footbridge west of the engineering quad', [-2491.6, 2063], [-2510.6, 2063], 80.9, 3.6),
  bridge('donadeo-north', 'Footbridge north of Donadeo', [-2530, 1980.6], [-2545.4, 1945.2], 81.3, 3.8, [19]),
  bridge('donadeo-south', 'Footbridge south of Donadeo', [-2523.6, 2046.6], [-2523.6, 2032.4], 81.2, 3.6),
  bridge(
    'students-union-north',
    'Footbridge to the Students’ Union',
    [-2447, 2080.4],
    [-2439.8, 2103.4],
    83.4,
    3.6,
    [11],
  ),
  bridge('education-west', 'Footbridge to Education', [-2224.6, 2364.6], [-2207.8, 2364.6], 83.7, 3.8),
  bridge('law', 'Footbridge to the Law Centre', [-1845.8, 2229.2], [-1869.6, 2229.2], 81.8, 3, [12]),
  bridge('hub-business', 'Footbridge from HUB to Rutherford Library', [-1978.8, 2066.2], [-1995.8, 2066.2], 81.2, 4.8),
  bridge('chemistry', 'Link from Chemistry', [-2214, 1978.8], [-2193.8, 1978.8], 79.4, 12, [10]),
  bridge('business', 'Link from Business', [-1951, 1912.2], [-1936.6, 1912.2], 79.6, 7),
  bridge('li-ka-shing', 'Footbridge at Heritage Medical', [-2087.4, 2550.3], [-2068.6, 2548.3], 83.3, 4),
  bridge('corbett-north', 'Footbridge over 83 Avenue', [-2120.5, 2778.6], [-2120.5, 2818.4], 78.9, 3.6, [9, 30]),
  bridge('corbett-west', 'Footbridge west of Corbett Hall', [-2206.4, 2828], [-2164.6, 2823.8], 80.1, 3.8, [9, 32]),
];

const boulders = campus({
  id: 'uofa-geoscience-garden',
  name: 'Geoscience Garden',
  at: [-2222, 1712],
  base: 71,
  radius: 50,
  height: 2.4,
  replaces: [],
  stop: [],
  build(out, lod, base, ground) {
    if (lod === 2) return;
    const kinds = [
      ['stone.granite', [172, 140, 128]],
      ['stone.schist', [120, 124, 122]],
      ['stone.sandstone', [186, 166, 130]],
      ['stone.graniteDark', [92, 92, 96]],
      ['stone.limestone', [196, 190, 174]],
    ];
    const list = [
      [-2241, 1702, 0.9],
      [-2238, 1721, 1.3],
      [-2232, 1709, 0.7],
      [-2229, 1732, 1.1],
      [-2222, 1698, 1.4],
      [-2219, 1716, 0.8],
      [-2214, 1727, 1],
      [-2208, 1704, 1.2],
      [-2204, 1719, 0.7],
      [-2196, 1711, 1],
      [-2190, 1700, 0.9],
      [-2187, 1722, 1.2],
    ];
    list.forEach(([x, z, r], i) => {
      const [surface, tint] = kinds[i % kinds.length];
      const h = r * (0.9 + (i % 3) * 0.25);
      out
        .at(x, ground(x, z) - 0.15, z, i)
        .use({ surface, tint, wear: 0.4 })
        .lathe(
          0,
          0,
          0,
          [
            [r * 0.85, 0],
            [r, h * 0.35],
            [r * 0.7, h * 0.85],
            [r * 0.2, h],
          ],
          5 + (i % 3),
        );
    });
  },
});

export const grounds = [
  visionaries,
  sweetgrass,
  albertaBear,
  peaceDove,
  inScope,
  steelSculpture,
  memorial,
  flagpole,
  entrance,
  rustyArch,
  blueSteel,
  boulders,
  ...bicycles,
  ...bridges,
];
