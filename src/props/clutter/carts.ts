// @ts-nocheck
import { drawCafe, drawCafe2, drawCafe3, grey, roundedRectangle } from './cafe.ts';
import { drawBags4 } from './bags.ts';

const cartsTable = {
  surface: 'steel.brushed',
  wear: 0.35,
};
const ink = [196, 36, 30];
const tint = [240, 190, 40];
const ink2 = [34, 110, 62];
const cartsList = [
  {
    c: [
      [206, 36, 30],
      [190, 48, 34],
      [214, 70, 40],
    ],
    size: 0.085,
  },
  {
    c: [
      [238, 134, 28],
      [242, 148, 40],
    ],
    size: 0.085,
  },
  {
    c: [
      [240, 206, 56],
      [236, 198, 48],
    ],
    size: 0.075,
  },
  {
    c: [
      [116, 168, 58],
      [132, 182, 70],
    ],
    size: 0.085,
  },
  {
    c: [
      [92, 34, 60],
      [74, 28, 52],
    ],
    size: 0.045,
  },
  {
    c: [
      [222, 60, 44],
      [206, 44, 36],
    ],
    size: 0.05,
  },
  {
    c: [
      [86, 120, 44],
      [104, 138, 52],
    ],
    size: 0.06,
  },
  {
    c: [
      [236, 178, 110],
      [228, 150, 88],
    ],
    size: 0.08,
  },
  {
    c: [
      [64, 56, 40],
      [72, 88, 44],
    ],
    size: 0.085,
  },
  {
    c: [
      [44, 60, 120],
      [36, 48, 100],
    ],
    size: 0.035,
  },
];
const to = [18, 55, 300];
export const cartsTable2 = {
  cartHalal: {
    to,
    build: (out) => drawCarts6(out, ink, tint),
  },
  cartGyro: {
    to,
    build: (out) => drawCarts6(out, ink2, [236, 232, 220]),
  },
  cartDogs: {
    to,
    build: (out) =>
      drawCarts7(
        out,
        [
          [30, 76, 150],
          [240, 196, 50],
        ],
        false,
      ),
  },
  cartDogsRed: {
    to,
    build: (out) =>
      drawCarts7(
        out,
        [
          [196, 40, 34],
          [238, 232, 220],
        ],
        false,
      ),
  },
  cartNuts: {
    to,
    build: (out) =>
      drawCarts7(
        out,
        [
          [34, 66, 130],
          [34, 66, 130],
          [232, 230, 222],
          [232, 230, 222],
        ],
        true,
      ),
  },
  cartCoffee: {
    to,
    build,
  },
  cartFruit: {
    to,
    build(out) {
      drawCarts8(out, 2.1, 3);
      drawCafe2(out.at(-0.5, 0, 0), 0, -0.55, 1.3, 2.45, [
        [40, 116, 66],
        [226, 226, 214],
      ]);
      drawCafe2(out.at(0.75, 0, 0.05), 0, -0.55, 1.2, 2.3, [
        [40, 116, 66],
        [226, 226, 214],
      ]);
      drawBags4(out, 1.3, 0, 0, 0.2, [34, 66, 130]);
      drawBags4(out, 1.3, 0.28, 0, 0.05, [150, 34, 34]);
    },
  },
  produce: {
    to: [16, 45, 140],
    build: (out) => drawCarts8(out, 2.1, 2),
  },
  flowers: {
    to: [16, 45, 140],
    build: (out) => drawCarts9(out, 1.7),
  },
};
function drawCarts(out, x, x2, y, z, z2, point, s, c) {
  const out2 = out
    .pen('glow', {
      shadow: 'none',
    })
    .tint(point[0], point[1], point[2])
    .data(s, c, 0, 0.3);
  out2.quad(
    out2.vertex(x, y, z, 0, -1, 0, 0, 0),
    out2.vertex(x2, y, z, 0, -1, 0, 1, 0),
    out2.vertex(x2, y, z2, 0, -1, 0, 1, 1),
    out2.vertex(x, y, z2, 0, -1, 0, 0, 1),
  );
}
function drawCarts2(out, t, n, y, i, a, o, tint) {
  out
    .use({
      surface: 'paint.gloss',
      tint,
      wear: 0.3,
    })
    .box((t + n) / 2, y, 0, n - t, i - y, 0.008, ['back']);
  const out2 = out.upTo(0);
  const l = (n - t) / a;
  const u = (i - y) / o;
  if (!out2) {
    return;
  }
  const d = [
    [226, 182, 84],
    [232, 218, 186],
    [204, 146, 72],
  ];
  const f = [
    [122, 68, 38],
    [154, 86, 44],
    [182, 108, 58],
    [100, 54, 34],
  ];
  const p = [
    [88, 128, 56],
    [188, 54, 42],
    [232, 230, 216],
    [120, 150, 70],
  ];
  const surface = out2
    .pen('solid', {
      shadow: 'none',
    })
    .surface('paint.gloss', 0.15);
  const fn = (e, t, n, z, point, length, o = 0) => {
    const s = 0.86 + 0.24 * out2.random();
    surface.tint(point[0] * s, point[1] * s, point[2] * s);
    const from = Array.from(
      {
        length,
      },
      (_, index) => {
        const l = o + (index / length) * Math.PI * 2;
        const u = n * (length < 9 ? 0.75 + 0.4 * out2.random() : 1);
        return surface.vertex(
          e + Math.cos(l) * u,
          t + Math.sin(l) * u * 0.8,
          z,
          0,
          0,
          1,
          Math.cos(l) * u,
          Math.sin(l) * u,
        );
      },
    );
    for (let i = 1; i + 1 < length; i++) {
      surface.triangle(from[0], from[i], from[i + 1]);
    }
  };
  for (let i = 0; i < a; i++) {
    for (let i2 = 0; i2 < o; i2++) {
      const x = t + (i + 0.5) * l;
      const y2 = y + (i2 + 0.54) * u;
      const fn2 = (list) => list[Math.floor(out2.random() * list.length)];
      const s = Math.min(l, u * 1.1) * 0.42;
      const random = out2.random() * 6;
      const g = fn2(d);
      const _ = fn2(f);
      out2
        .use({
          surface: 'paint.gloss',
          tint: [
            [38, 33, 30],
            [104, 34, 28],
            [54, 44, 34],
          ][(i + i2) % 3],
          wear: 0.25,
        })
        .box(x, y2 - u * 0.5, 0.008, l * 0.95, u * 0.92, 0.002, ['back']);
      fn(x, y2, s, 0.0108, [196, 196, 192], 16);
      fn(x, y2, s * 0.93, 0.0114, [226, 226, 222], 16);
      fn(x, y2, s * 0.7, 0.012, [206, 204, 198], 16);
      for (let i = 0; i < 26; i++) {
        const random2 = random + out2.random() * 6.283;
        const n = s * 0.74 * Math.sqrt(out2.random());
        const sin = Math.sin(random2 - random);
        const l = 0.0126 + i * 0.00012;
        fn(
          x + Math.cos(random2) * n,
          y2 + Math.sin(random2) * n * 0.8,
          s * (sin > 0.75 ? 0.13 : 0.19),
          l,
          sin > 0.72 ? fn2(p) : sin > 0 ? _ : g,
          6,
          random2,
        );
      }
      out2
        .use({
          surface: 'paint.gloss',
          tint: [236, 190, 60],
          wear: 0.2,
        })
        .box(x, y2 - u * 0.46, 0.0105, l * 0.62, u * 0.075, 0.001, ['back']);
    }
  }
}
function drawCarts3(out, t, y, r) {
  const out2 = out.upTo(0);
  if (out2) {
    [
      [206, 40, 30],
      [236, 194, 44],
      [232, 232, 226],
      [60, 120, 50],
    ].forEach((tint, index) =>
      out2
        .use({
          surface: 'plastic',
          tint,
          wear: 0.2,
        })
        .lathe(
          t + index * 0.085,
          y,
          r + (index % 2) * 0.03,
          [
            [0.03, 0],
            [0.03, 0.14],
            [0.012, 0.17],
            [0.005, 0.21],
          ],
          7,
        ),
    );
  }
}
function drawCarts4(out, t, n, y, i, a = 2) {
  const out2 = out.upTo(0);
  const list = [
    [196, 30, 34],
    [220, 220, 224],
    [28, 80, 160],
    [36, 130, 70],
    [238, 150, 40],
    [110, 190, 220],
  ];
  if (out2) {
    for (let i2 = 0; i2 < a; i2++) {
      for (let a = 0, x = t; x < n; x += 0.078, a++) {
        out2
          .use({
            surface: 'paint.gloss',
            tint: list[Math.floor(a / 3 + i2) % list.length],
            wear: 0.1,
          })
          .lathe(
            x,
            y,
            i - i2 * 0.085,
            [
              [0.031, 0],
              [0.033, 0.01],
              [0.033, 0.1],
              [0.027, 0.118],
              [0, 0.116],
            ],
            7,
          );
      }
    }
  }
}
function drawCarts5(out, x, y, z) {
  out
    .use({
      surface: 'steel.painted',
      tint: [206, 206, 200],
      wear: 0.6,
    })
    .lathe(
      x,
      y,
      z,
      [
        [0.12, 0],
        [0.15, 0.06],
        [0.15, 0.3],
        [0.09, 0.38],
        [0.06, 0.38],
        [0.06, 0.44],
        [0, 0.44],
      ],
      10,
    );
}
function drawCarts6(out, tint2, tint3) {
  const width = 2.7;
  const out2 = out.use(cartsTable);
  out2.box(0, 0.42, 0, width, 0.64, 1.4);
  out
    .use({
      surface: 'iron.worn',
    })
    .box(0, 0.34, 0, 2.4000000000000004, 0.08, 0.9999999999999999);
  out2.box(0, 1.06, -0.7 + 0.03, width, 1.2199999999999998, 0.05);
  for (const e of [-1, 1]) {
    out2.box((e * width) / 2 - e * 0.025, 1.06, -0.3, 0.05, 1.2199999999999998, 0.7999999999999999);
    out2.box((e * width) / 2 - e * 0.04, 1.06, 0.6599999999999999, 0.08, 1.2199999999999998, 0.08);
  }
  out2.prism(roundedRectangle(2.8200000000000003, 1.52, 0.1), 2.28, 2.3699999999999997, {
    bottom: true,
  });
  out
    .use({
      surface: 'steel.brushed',
      wear: 0.7,
    })
    .lathe(
      -0.7,
      2.3699999999999997,
      -0.2,
      [
        [0.14, 0],
        [0.14, 0.22],
        [0.24, 0.24],
        [0.24, 0.32],
        [0, 0.36],
      ],
      10,
    );
  for (const t of [-1, 1]) {
    for (const x of [-0.44, 0.1]) {
      drawCafe(out, x, 0.22, t * 0.5599999999999999, 0.22, 0.15, {
        side: true,
        rim: [120, 122, 124],
      });
    }
  }
  out
    .use({
      surface: 'steel.painted',
      tint: grey(46),
      wear: 0.7,
    })
    .box(1.6500000000000001, 0.36, 0, 0.62, 0.06, 0.08);
  drawCarts5(out, 1.57, 0.42, 0.16);
  drawCarts5(out, 1.57, 0.42, -0.18);
  const out3 = out.at(0, 0, 0.7);
  out2.box(0, 1.05, 0.82, 2.6, 0.03, 0.3);
  out3
    .use({
      surface: 'paint.gloss',
      tint: tint2,
      wear: 0.3,
    })
    .box(0, 1.9399999999999997, 0, width, 0.34, 0.05);
  const u = out.use({
    surface: 'canvas',
    tint: tint3,
    wear: 0.3,
  });
  for (let i = 0; i < 10; i++) {
    const x = -2.7 / 2 + (i * width) / 10;
    const x2 = x + width / 10;
    const out2 =
      i % 2
        ? u
        : out.use({
            surface: 'canvas',
            tint: tint2,
            wear: 0.3,
          });
    out2.face([
      [x, 1.8599999999999999, 1.44],
      [x2, 1.8599999999999999, 1.44],
      [x2, 2.3, 0.75],
      [x, 2.3, 0.75],
    ]);
    out2.face([
      [x, 1.7199999999999998, 1.44],
      [x2, 1.7199999999999998, 1.44],
      [x2, 1.8599999999999999, 1.44],
      [x, 1.8599999999999999, 1.44],
    ]);
    const out3 = out2
      .pen('solid', {
        shadow: 'none',
      })
      .surface('canvas', 0.3)
      .tint(...(i % 2 ? tint3 : tint2))
      .shade(0.5);
    out3.quad(
      out3.vertex(x2, 1.8539999999999999, 1.44, 0, -1, 0, 0, 0),
      out3.vertex(x, 1.8539999999999999, 1.44, 0, -1, 0, 1, 0),
      out3.vertex(x, 2.2939999999999996, 0.75, 0, -1, 0, 1, 1),
      out3.vertex(x2, 2.2939999999999996, 0.75, 0, -1, 0, 0, 1),
    );
  }
  if (out.lod < 2) {
    drawCarts2(out3.at(0, 0, 0.002), -1.29, width / 2 - 0.06, 0.47, 1.03, 6, 1, tint);
    const out2 = out.at(0, 0, -0.7, Math.PI);
    const out4 = out2.upTo(0);
    out2
      .use({
        surface: 'paint.gloss',
        tint: tint2,
        wear: 0.4,
      })
      .box(0, 1.98, 0, width, 0.24, 0.012, ['back']);
    out2
      .use({
        surface: 'paint.gloss',
        tint: tint3,
        wear: 0.4,
      })
      .box(0, 1.94, 0, width, 0.04, 0.014, ['back']);
    out2.sign(0, 2.1, 0.013, width * 0.8, 0.17, {
      text: 'CHICKEN  LAMB  FALAFEL',
      letters: 'slab',
      ink: tint2 === ink ? [250, 214, 60] : [240, 236, 222],
      board: null,
    });
    if (out4) {
      for (let i = 0; i <= 4; i++) {
        out4
          .use({
            surface: 'steel.brushed',
            wear: 0.6,
          })
          .box(-1.33 + (i * 2.66) / 4, 0.42, 0, 0.03, 1.52, 0.008, ['back']);
      }
      drawCarts2(out4.at(-0.66, 0, 0.004), -0.62, 0.62, 1.16, 1.84, 3, 1, tint);
      out4
        .use({
          surface: 'steel.painted',
          tint: grey(70),
        })
        .louvres(0.35, 1.1, 0.55, 0.9, 0.004);
      out4.use('rubber').box(0, 0.4, 0, 2.72, 0.05, 0.03, ['back']);
      for (const e of [-1, 1]) {
        out4
          .use({
            surface: 'plastic',
            tint: [190, 30, 24],
            gloss: 0.3,
          })
          .box(e * (width / 2 - 0.1), 0.47, 0.004, 0.1, 0.06, 0.02, ['back']);
      }
    }
    for (const t of [-1, 1]) {
      const out2 = out.at((t * width) / 2, 0, 0, (-t * Math.PI) / 2);
      out2.sign(t * 0.1, 1.76, 0.004, 0.62, 0.34, {
        art: 'w.halal',
        ink: ink2,
        board: null,
      });
      out2.sign(t * 0.1, 1.42, 0.004, 1.1, 0.2, {
        text: 'GYRO & RICE',
        letters: 'slab',
        ink,
        board: null,
      });
    }
  }
  const out4 = out.upTo(0);
  if (out4) {
    out3.sign(-1, 2.11, 0.053, 0.5, 0.26, {
      art: 'w.halal',
      board: null,
      ink: tint2 === ink ? [250, 214, 60] : [200, 30, 26],
    });
    out3.sign(0.26, 2.11, 0.052, width * 0.7, 0.26, {
      text: 'HALAL FOOD',
      letters: 'slab',
      ink: tint2 === ink ? [250, 214, 60] : [200, 30, 26],
      board: null,
    });
    out4
      .use({
        surface: 'steel.brushed',
        wear: 0.7,
      })
      .box(-0.5, 1.06, -0.2, 1.2, 0.1, 0.6);
    out4
      .use({
        surface: 'iron.worn',
      })
      .box(-0.5, 1.16, -0.2, 1.1, 0.02, 0.5);
    drawCafe3(
      out4,
      -0.95,
      -0.5,
      -0.35,
      0,
      () => 1.18,
      0.05,
      [
        [150, 84, 40],
        [176, 104, 52],
      ],
      'paint.matt',
    );
    drawCafe3(
      out4,
      -0.4,
      0,
      -0.35,
      0,
      () => 1.18,
      0.045,
      [
        [230, 180, 70],
        [238, 200, 96],
      ],
      'paint.matt',
    );
    out4
      .use({
        surface: 'steel.brushed',
        wear: 0.8,
      })
      .box(-0.5, 1.86, -0.34, 1.4, 0.3, 0.6, ['top']);
    for (let i = 0; i < 4; i++) {
      out4.use(cartsTable).box(0.45 + (i % 2) * 0.32, 1.07, -0.2 + Math.floor(i / 2) * 0.3, 0.3, 0.06, 0.27);
      drawCafe3(
        out4,
        0.32 + (i % 2) * 0.32,
        0.58 + (i % 2) * 0.32,
        -0.31 + Math.floor(i / 2) * 0.3,
        -0.09 + Math.floor(i / 2) * 0.3,
        () => 1.12,
        0.05,
        [
          [
            [96, 150, 60],
            [206, 60, 44],
            [236, 232, 214],
            [214, 180, 120],
          ][i],
        ],
        'paint.matt',
      );
    }
    drawCarts3(out, 0.3, 1.08, 0.86);
    drawCarts4(out, -1.2, -0.2, 1.08, 0.8999999999999999);
    out4
      .use({
        surface: 'paint.gloss',
        tint: [236, 236, 232],
      })
      .box(0.95, 1.08, 0.84, 0.16, 0.13, 0.12);
    out4
      .use({
        surface: 'paint.matt',
        tint: [222, 196, 150],
      })
      .lathe(
        1.16,
        1.08,
        0.82,
        [
          [0.035, 0],
          [0.045, 0.2],
          [0, 0.2],
        ],
        8,
      );
    drawCarts(out4, -1.1, 1.1, 2.275, 0.1, 0.2, [255, 236, 206], 0.3, 0.9);
    for (let i = 0; i < 9; i++) {
      out4.lamp(
        -2.7 / 2 + 0.15 + i * 0.3,
        1.6799999999999997,
        1.42,
        0.03,
        [
          [255, 70, 50],
          [255, 210, 80],
          [90, 230, 120],
        ][i % 3],
        0.5,
      );
    }
  }
}
function drawCarts7(out, r, a) {
  const o = a ? 1.25 : 1.75;
  const out2 = out.use(cartsTable);
  out2.prism(roundedRectangle(o, 0.78, 0.05), 0.34, 0.94);
  out2.box(0, 0.94, 0, o + 0.06, 0.03, 0.8400000000000001);
  for (const t of [-1, 1]) {
    drawCafe(out, o * 0.2, 0.3, t * 0.45, 0.3, 0.07, {
      side: true,
    });
  }
  drawCafe(out, -o * 0.38, 0.12, 0, 0.12, 0.06, {
    side: true,
  });
  out.use('steel.galvanised').box(-o * 0.38, 0.2, 0, 0.05, 0.15, 0.05);
  out2.tube(
    [
      [o / 2, 0.8, -0.26],
      [o / 2 + 0.22, 0.86, -0.26],
      [o / 2 + 0.22, 0.86, 0.26],
      [o / 2, 0.8, 0.26],
    ],
    0.018,
    6,
  );
  drawCafe2(out, -o * 0.22, -0.1, 1.15, 2.5, r);
  const out3 = out.at(0, 0, 0.39);
  if (out.lod < 2) {
    drawCarts2(out3.at(0, 0, 0.002), -o / 2 + 0.08, o / 2 - 0.08, 0.42, 0.88, a ? 3 : 5, 1, a ? [40, 70, 140] : tint);
  }
  const out4 = out.upTo(0);
  if (!out4) {
    return;
  }
  if (a) {
    out4.use('copper.brown').lathe(
      0.22,
      0.97,
      0,
      [
        [0.1, 0],
        [0.2, 0.06],
        [0.24, 0.14],
        [0.23, 0.14],
        [0.18, 0.07],
        [0, 0.06],
      ],
      14,
    );
    drawCafe3(
      out4,
      0.08,
      0.36,
      -0.14,
      0.14,
      () => 1.05,
      0.035,
      [
        [150, 88, 40],
        [120, 66, 30],
        [176, 112, 58],
      ],
      'paint.matt',
    );
    const out = out4.use({
      surface: 'paint.gloss',
      tint: [240, 236, 226],
    });
    for (let i = 0; i < 12; i++) {
      out.at(-0.5 + (i % 6) * 0.09, 0.97, 0.06 + Math.floor(i / 6) * 0.12).lathe(
        0,
        0,
        0,
        [
          [0.02, 0],
          [0.038, 0.14],
          [0, 0.13],
        ],
        6,
      );
    }
    out4
      .use({
        surface: 'glass.dark',
      })
      .box(-0.28, 0.97, -0.2, 0.5, 0.26, 0.16);
    return;
  }
  for (const x of [-0.02, 0.32]) {
    out2.box(x, 0.97, -0.06, 0.31, 0.03, 0.42);
    out2.tube(
      [
        [x - 0.07, 1, 0],
        [x - 0.07, 1.04, 0],
        [x + 0.07, 1.04, 0],
        [x + 0.07, 1, 0],
      ],
      0.008,
      5,
    );
  }
  const out5 = out4.use(cartsTable);
  for (const [e, t] of [
    [0.54, -0.2],
    [0.8, -0.2],
    [0.54, 0.12],
    [0.8, 0.12],
  ]) {
    out5.tube(
      [
        [e, 0.97, t],
        [e, 1.52, t],
      ],
      0.008,
      4,
    );
  }
  for (let i = 0; i < 3; i++) {
    out5.box(0.67, 1.1 + i * 0.18, -0.04, 0.3, 0.008, 0.36);
    for (let i2 = 0; i2 < 5; i2++) {
      out4
        .use({
          surface: 'paint.gloss',
          tint: [150, 84, 38],
          wear: 0.2,
        })
        .at(0.67 + (i2 % 2 ? 0.06 : -0.06), 1.115 + i * 0.18, -0.16 + i2 * 0.065)
        .turn(0, 0.3)
        .tube(
          [
            [-0.05, 0, 0],
            [-0.035, 0.05, 0],
            [0.035, 0.05, 0],
            [0.05, 0, 0],
            [0, 0.02, 0],
            [-0.05, 0, 0],
          ],
          0.012,
          5,
        );
    }
  }
  drawCarts4(out, -0.82, -0.34, 0.97, 0.3, 3);
  drawCarts3(out, -0.24, 0.97, 0.28);
  out4
    .use({
      surface: 'steel.painted',
      tint: [150, 34, 30],
      wear: 0.5,
    })
    .box(-o / 2 - 0.24, 0, -0.05, 0.4, 0.42, 0.5);
  out4
    .use({
      surface: 'plastic',
      tint: [232, 232, 230],
    })
    .box(-o / 2 - 0.24, 0.42, -0.05, 0.42, 0.05, 0.52);
  drawCarts5(out, o / 2 + 0.1, 0.36, -0.05);
}
function build(out) {
  const width = 2.3;
  const depth = 1.35;
  const out2 = out.use(cartsTable);
  const z = depth / 2;
  out2.box(0, 0.4, 0, width, 0.64, depth);
  out2.prism(roundedRectangle(2.4, 1.4500000000000002, 0.08), 2.1, 2.2, {
    bottom: true,
  });
  for (const x of [-1.115, width / 2 - 0.035]) {
    for (const t of [-1, 1]) {
      out2.box(x, 1.04, t * 0.64, 0.07, 1.0600000000000003, 0.07, ['bottom', 'top']);
    }
  }
  out2.box(-0.1, 1.04, 0.645, 0.05, 1.0600000000000003, 0.05, ['bottom', 'top']);
  for (const t of [-1, 1]) {
    drawCafe(out, 0.15, 0.24, t * 0.555, 0.24, 0.15, {
      side: true,
      rim: [120, 122, 124],
    });
  }
  out2.box(0.55, 1.03, 0.805, 1.1, 0.03, 0.28);
  out
    .use({
      surface: 'steel.painted',
      tint: [70, 44, 30],
      wear: 0.3,
    })
    .box(0, 1.86, z, width, 0.24, 0.04);
  out
    .use({
      surface: 'paint.gloss',
      tint: [70, 44, 30],
      wear: 0.3,
    })
    .box(0, 0.46, z, 2.0999999999999996, 0.34, 0.01, ['back']);
  out.use(cartsTable).box(0, 1.04, -0.655, width, 1.0600000000000003, 0.04);
  const out3 = out.upTo(0);
  if (!out3) {
    out
      .use({
        surface: 'paint.matt',
        tint: [150, 120, 86],
      })
      .box(0, 1.06, 0, 2.0999999999999996, 0.7, 1.05);
    return;
  }
  out3.sign(0, 1.9800000000000002, 0.7150000000000001, width * 0.8, 0.19, {
    text: 'COFFEE  TEA  BAGELS',
    letters: 'grotesk.condensed',
    ink: [244, 232, 208],
    board: null,
  });
  out3.sign(0, 0.63, 0.685, width * 0.66, 0.22, {
    text: 'GOOD MORNING',
    letters: 'script.bold',
    ink: [244, 232, 208],
    board: null,
  });
  const list = [
    [196, 136, 74],
    [214, 160, 98],
    [120, 70, 40],
    [232, 190, 200],
    [238, 226, 206],
  ];
  for (let i = 0; i < 4; i++) {
    const y = 1.08 + i * 0.22;
    out3.use(cartsTable).box(-0.62, y, 0.34, 0.96, 0.01, 0.42);
    for (let i2 = 0; i2 < 7; i2++) {
      for (let i3 = 0; i3 < 3; i3++) {
        out3
          .use({
            surface: 'paint.matt',
            tint: list[(i * 2 + (i2 >> 1)) % 5],
            wear: 0.1,
          })
          .lathe(
            -1.04 + i2 * 0.14,
            y + 0.01,
            0.2 + i3 * 0.14,
            i % 2
              ? [
                  [0.018, 0.012],
                  [0.03, 0],
                  [0.058, 0.01],
                  [0.058, 0.03],
                  [0.035, 0.044],
                  [0.018, 0.03],
                ]
              : [
                  [0.05, 0],
                  [0.06, 0.02],
                  [0.045, 0.05],
                  [0, 0.058],
                ],
            7,
          );
      }
    }
  }
  out3.use(cartsTable).lathe(
    0.35,
    1.05,
    -0.2,
    [
      [0.17, 0],
      [0.17, 0.5],
      [0.12, 0.56],
      [0, 0.6],
    ],
    12,
  );
  out3.use(cartsTable).lathe(
    0.78,
    1.05,
    -0.2,
    [
      [0.17, 0],
      [0.17, 0.5],
      [0.12, 0.56],
      [0, 0.6],
    ],
    12,
  );
  for (let i = 0; i < 5; i++) {
    out3
      .use({
        surface: 'paint.gloss',
        tint: i % 2 ? [36, 84, 150] : [236, 236, 230],
      })
      .lathe(
        0.95,
        1.06,
        0.47500000000000003 - i * 0.1,
        [
          [0.032, 0],
          [0.045, 0.26],
          [0, 0.26],
        ],
        7,
      );
  }
  drawCafe3(out3, 0.1, 0.34, 0.24, 0.5, () => 1.05, 0.08, [
    [226, 170, 40],
    [200, 40, 34],
    [238, 150, 40],
  ]);
  drawCarts(out3, -1, 1, 2.096, -0.1, 0, [255, 238, 210], 0.3, 0.9);
}
function drawCarts8(out, width, r) {
  const width2 = Math.round(width / 0.42);
  const width3 = width / width2;
  const depth = 0.36;
  out
    .use({
      surface: 'wood.painted',
      tint: [40, 92, 60],
      wear: 0.6,
    })
    .box(0, 0, -0.1, width, 0.42, 0.72, ['bottom']);
  out
    .use({
      surface: 'canvas',
      tint: [50, 120, 74],
      wear: 0.3,
    })
    .box(0, 0.05, 0.275, width, 0.37, 0.01, ['back']);
  for (let i = 0; i < r; i++) {
    const y = 0.44 + i * 0.24;
    const c = 0.3 - i * depth * 0.86;
    const l = c - depth;
    out
      .use({
        surface: 'wood.planks',
        wear: 0.5,
      })
      .box(0, 0.4, (l + c) / 2, width, y - 0.4 + 0.02, depth, ['bottom']);
    for (let i = 0; i < width2; i++) {
      const x = -width / 2 + (i + 0.5) * width3;
      const u = cartsList[Math.floor(out.random() * cartsList.length)];
      const out2 = out.use({
        surface: 'wood.planks',
        wear: 0.3,
        tint: [255, 240, 214],
      });
      out2.box(x, y, c - 0.01, width3 - 0.02, 0.09, 0.014);
      if (out.lod === 0) {
        out2
          .at(x - width3 / 2 + 0.012, y, (l + c) / 2)
          .turn(0, 0.32)
          .box(0, 0, 0, 0.012, 0.1, depth);
      }
      drawCafe3(
        out,
        x - width3 / 2 + 0.03,
        x + width3 / 2 - 0.03,
        l + 0.03,
        c - 0.03,
        (e, t) => y + 0.05 + ((c - t) / depth) * 0.13,
        u.size,
        u.c,
        'paint.gloss',
      );
      const out3 = out.upTo(0);
      if (out3 && out.random() < 0.7) {
        const out = out3.at(x, y + 0.2 + 0.05 * out3.random(), l + 0.08);
        out
          .use({
            surface: 'paint.matt',
            tint: out3.random() < 0.5 ? [244, 240, 226] : [250, 220, 70],
            wear: 0.1,
          })
          .box(0, 0, 0, 0.15, 0.1, 0.003);
        out
          .use({
            surface: 'paint.matt',
            tint: [190, 30, 26],
          })
          .box(0.01, 0.025, 0.002, 0.08, 0.045, 0.001, ['back']);
      }
    }
  }
}
function drawCarts9(out, width) {
  const list = [
    [
      [214, 40, 60],
      [190, 24, 44],
    ],
    [
      [244, 196, 210],
      [236, 160, 184],
    ],
    [
      [250, 210, 60],
      [244, 188, 40],
    ],
    [[244, 242, 234]],
    [
      [150, 84, 170],
      [176, 110, 190],
    ],
    [
      [238, 124, 50],
      [246, 150, 70],
    ],
  ];
  for (let i = 0; i < 2; i++) {
    out
      .use({
        surface: 'wood.painted',
        tint: [52, 54, 52],
        wear: 0.5,
      })
      .box(0, 0, 0.22 - i * 0.42, width, i ? 0.36 : 0.06, 0.4, ['bottom']);
    const width2 = Math.round(width / 0.34);
    for (let i2 = 0; i2 < width2; i2++) {
      const x = -width / 2 + ((i2 + 0.5) * width) / width2;
      const y = i ? 0.36 : 0.06;
      const z = 0.22 - i * 0.42;
      const c = list[Math.floor(out.random() * list.length)];
      const f = 0.34 + 0.12 * out.random();
      out
        .use({
          surface: 'plastic',
          tint: grey(38),
          wear: 0.4,
        })
        .lathe(
          x,
          y,
          z,
          [
            [0.1, 0],
            [0.135, 0.3],
            [0, 0.28],
          ],
          9,
        );
      out
        .use({
          surface: 'cloth',
          tint: [66, 100, 50],
          wear: 0.1,
        })
        .lathe(
          x,
          y + 0.26,
          z,
          [
            [0.09, 0],
            [0.17, f * 0.6],
            [0, f * 0.72],
          ],
          8,
        );
      drawCafe3(
        out,
        x - 0.15,
        x + 0.15,
        z - 0.15,
        z + 0.15,
        (e, t) => y + 0.26 + f * 0.62 - 2.4 * ((e - x) ** 2 + (t - z) ** 2),
        0.065,
        c,
        'cloth',
      );
    }
  }
}
