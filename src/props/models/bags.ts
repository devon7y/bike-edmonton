// @ts-nocheck
import { drawPaints4, ironPainted, steelPainted } from './paints.ts';

const bagsTable = {
  surface: 'bag.clear',
  tint: [238, 240, 240],
  wear: 0.3,
};
const bagsList = [
  ['cardboard', 0.16, 0.05, 0.11],
  ['plastic', 0.05, 0.13, 0.05],
  ['bag.black', 0.17, 0.1, 0.14],
  ['cardboard', 0.09, 0.1, 0.09],
  ['plastic', 0.08, 0.1, 0.08],
  ['bag.clear', 0.15, 0.08, 0.12],
];
const makeDraw = (e) => (out, n) => {
  const out2 = out.use(ironPainted([34, 78, 58], 0.5));
  const i = 0.225;
  const a = 0.86;
  const sides = n === 0 ? 26 : n === 1 ? 14 : 8;
  const out3 = out.use(bagsTable);
  out3.lathe(
    0,
    0,
    0,
    [
      [0.20900000000000002, 0.05],
      [0.27499999999999997, 0.84],
    ],
    sides,
  );
  out3.lathe(
    0,
    0,
    0,
    n === 2
      ? [
          [0.301, 0.69],
          [0.307, a],
        ]
      : [
          [0.287, 0.6599999999999999],
          [0.301, 0.69],
          [0.311, 0.84],
          [0.299, 0.868],
          [0.27499999999999997, a],
        ],
    sides,
  );
  out
    .use({
      surface: 'bag.clear',
      tint: [120, 124, 124],
      wear: 0.4,
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.27299999999999996, a],
        [i, 0.45999999999999996],
      ],
      sides,
    );
  if (e) {
    drawBags(out, 0.88, 0.265, n);
  } else {
    out.use('bag.black').lathe(
      0,
      0.5,
      0,
      [
        [0.255, 0],
        [i * 0.5, 0.05],
        [0, 0.03],
      ],
      n ? 6 : 10,
    );
  }
  if (n === 2) {
    for (const y of [0.06, 0.44]) {
      out2.lathe(
        0,
        y,
        0,
        [
          [0.245 + y * 0.08, 0],
          [0.247 + y * 0.08, 0.04],
        ],
        sides,
      );
    }
    return;
  }
  for (const [y, t] of [
    [0.03, 0.045],
    [0.3, 0.022],
    [0.56, 0.022],
  ]) {
    const n = i + (0.06999999999999998 * y) / a + 0.006;
    out2.lathe(
      0,
      y,
      0,
      [
        [n, 0],
        [n + 0.003, t],
      ],
      sides,
    );
  }
  const c = n ? 14 : 28;
  const radius = n ? 0.0065 : 0.0042;
  for (let i = 0; i < c; i++) {
    const fn = (e, t, n) => [Math.sin(e) * t, n, Math.cos(e) * t];
    const n = (i / c) * Math.PI * 2;
    out2.tube([fn(n, 0.229, 0.03), fn(n, 0.289, 0.7)], radius, 3);
  }
  if (!n) {
    for (const e of [0.5, 2.6, 4.7]) {
      out2.box(Math.sin(e) * i * 0.9, 0, Math.cos(e) * i * 0.9, 0.03, 0.04, 0.03, ['bottom']);
    }
  }
};
const makeDraw2 = (tint, t) => (out, r) => {
  const out2 = out.use(steelPainted(tint, 0.35));
  const a = 0.31;
  const y = 0.92;
  const s = r === 0 ? 28 : 16;
  out
    .use({
      surface: 'paint.matt',
      tint: [26, 27, 27],
    })
    .lathe(
      0,
      0.08,
      0,
      [
        [0.265, 0],
        [0.265, 0.8],
      ],
      r === 2 ? 7 : 12,
    );
  const fn = (y, t, n) =>
    out2.lathe(
      0,
      y,
      0,
      [
        [a + n, 0],
        [a + n, t],
        [0.26, t],
      ],
      r === 0 ? 28 : r === 1 ? 14 : 8,
    );
  if (r === 2) {
    out2.lathe(
      0,
      0.06,
      0,
      [
        [a, 0],
        [a, y],
      ],
      8,
    );
  } else {
    for (let i = 0; i < s; i++) {
      const i2 = (i / s) * Math.PI * 2;
      out
        .at(Math.sin(i2) * a, 0, Math.cos(i2) * a, -i2)
        .use(steelPainted(tint, 0.35))
        .box(0, 0.07, 0, r ? 0.07 : 0.042, 0.8500000000000001, 0.008, ['bottom', 'top']);
    }
    fn(0.05, 0.04, 0.008);
    fn(0.87, 0.05, 0.01);
    out2.lathe(
      0,
      0,
      0,
      [
        [0.16, 0],
        [0.16, 0.02],
        [0.1, 0.05],
      ],
      12,
    );
    if (t) {
      out2.lathe(
        0,
        y,
        0,
        [
          [0.325, 0],
          [0.325, 0.03],
          [0.25, 0.12],
          [0.19, 0.135],
          [0.18, 0.1],
        ],
        r ? 12 : 24,
      );
    }
    out.use('bag.black').lathe(
      0,
      0.8200000000000001,
      0,
      [
        [0.26, 0.06],
        [a * 0.5, 0.03],
        [0, 0.05],
      ],
      r ? 6 : 12,
    );
  }
};
export const bagsTable2 = {
  'bin.wire': {
    to: [14, 46, 300],
    draw: makeDraw(false),
  },
  'bin.wire.full': {
    to: [14, 46, 300],
    draw: makeDraw(true),
  },
  'bin.slat': {
    to: [14, 46, 300],
    draw: makeDraw2([34, 36, 38], true),
  },
  'bin.slat.grey': {
    to: [14, 46, 300],
    draw: makeDraw2([112, 116, 116], false),
  },
  'bin.bars': {
    to: [14, 46, 300],
    draw: makeDraw2([32, 62, 50], false),
  },
  'bin.park': {
    to: [14, 46, 300],
    draw,
  },
};
function drawBags(out, t, n, r) {
  out.use('bag.black').lathe(
    0,
    t - 0.1,
    0,
    [
      [n, 0],
      [n * 0.8, 0.06],
      [n * 0.3, 0.1],
      [0, 0.11],
    ],
    r ? 6 : 11,
  );
  if (r === 2) {
    return;
  }
  const list = [
    [255, 255, 255],
    [196, 40, 40],
    [255, 255, 255],
    [240, 238, 230],
    [66, 104, 160],
    [255, 255, 255],
  ];
  bagsList.forEach(([surface, width, height, depth], index) => {
    const l = index * 2.4 + out.random() * 0.6;
    const u = n * (0.25 + 0.42 * out.random());
    out
      .at(Math.sin(l) * u, t - 0.06 + (index % 3) * 0.02, Math.cos(l) * u, out.random() * 6)
      .turn(0, out.random() * 0.7 - 0.35, out.random() * 0.8 - 0.4)
      .use({
        surface,
        tint: list[index],
        wear: 0.3,
      })
      .box(0, 0, 0, width, height, depth, ['bottom']);
  });
}
function draw(out, t) {
  const out2 = out.use(ironPainted([26, 50, 40], 0.4));
  const r = 0.52;
  out
    .use({
      surface: 'bag.black',
      tint: [150, 156, 152],
      wear: 0.4,
    })
    .box(0, 0.06, 0, 0.45, 0.78, 0.45, ['bottom', 'top']);
  out.use('bag.black').box(0, 0.72, 0, 0.46, 0.04, 0.46, ['bottom', 'left', 'right', 'front', 'back']);
  for (const y of t === 2 ? [0.83] : [0.04, 0.84]) {
    for (let i = 0; i < 4; i++) {
      out
        .at(0, 0, 0, (i * Math.PI) / 2)
        .use(ironPainted([26, 50, 40], 0.4))
        .box(0, y, r / 2, 0.55, 0.04, 0.03);
    }
  }
  for (const e of [-1, 1]) {
    for (const t of [-1, 1]) {
      out2.box((e * r) / 2, 0, (t * r) / 2, 0.035, 0.92, 0.035, ['bottom']);
    }
  }
  if (t === 2) {
    return;
  }
  const i = t ? 4 : 7;
  for (let i2 = 0; i2 < 4; i2++) {
    for (let i3 = 1; i3 < i; i3++) {
      drawPaints4(
        out.at(0, 0, 0, (i2 * Math.PI) / 2).use(ironPainted([26, 50, 40], 0.4)),
        [-0.52 / 2 + (r * i3) / i, 0.07, r / 2],
        [-0.52 / 2 + (r * i3) / i, 0.85, r / 2],
        0.016,
        0.01,
      );
    }
  }
}
