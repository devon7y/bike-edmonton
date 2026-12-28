// @ts-nocheck
import { drawFigure, loft, pose, slab } from '../../places/live/figure.ts';
import { drawQuad, wallQuad } from '../../buildings/quads.ts';

const flowersTable = {
  shadow: 'near',
};
const flowersTable2 = {
  shadow: 'none',
};
const flowersList = [
  [206, 40, 60],
  [240, 196, 206],
  [246, 240, 226],
  [240, 190, 50],
  [150, 90, 170],
  [236, 120, 60],
  [220, 90, 140],
  [250, 220, 120],
];
export const flowersValue = flowersList;
export function drawFlowers(out, t, n, r, i, a, o, s, point, random) {
  const out2 = out
    .use({
      surface: 'plastic',
      wear: 0.05,
      gloss: 0.1,
    })
    .pen('solid', flowersTable2);
  for (let i2 = 0; i2 < (out.lod === 0 ? i : Math.ceil(i / 2)); i2++) {
    const i = i2 * 2.4 + random() * 0.6;
    const sin = Math.sin(i);
    const cos = Math.cos(i);
    const m = a * random.between(0.65, 1.1);
    const h = s * random.between(0.6, 1.1);
    const g = o * (out.lod === 0 ? 1 : 1.5);
    const _ = random.between(0.75, 1.15);
    out2.tint(point[0] * _, point[1] * _, point[2] * _);
    const fn = (e, i) => [
      t + sin * m * e + cos * g * i,
      n + h * Math.sin(Math.min(1, e * 1.15) * 2.1) * 0.95,
      r + cos * m * e - sin * g * i,
    ];
    const nx = sin * 0.45;
    const nz = cos * 0.45;
    const fn2 = (point) => out2.vertex(point[0], point[1], point[2], nx, 0.89, nz, point[0], point[2]);
    const a2 = fn2(fn(0, -0.15));
    const b = fn2(fn(0, 0.15));
    const d = fn2(fn(0.5, -0.5));
    const c = fn2(fn(0.5, 0.5));
    const E = fn2(fn(1, 0));
    out2.quad(a2, b, c, d);
    out2.triangle(d, c, E);
    out2.quad(b, a2, d, c);
    out2.triangle(c, d, E);
  }
}
function drawFlowers2(out, t, n, choose, surface = 'terracotta') {
  out
    .use({
      surface,
      tint: choose,
      wear: 0.3,
    })
    .lathe(
      0,
      0,
      0,
      [
        [t * 0.72, 0],
        [t, n * 0.9],
        [t * 1.06, n * 0.9],
        [t * 1.06, n],
        [t * 0.92, n],
        [t * 0.9, n * 0.88],
        [0, n * 0.88],
      ],
      out.lod === 0 ? 14 : 7,
    );
}
export function drawFlowers3(out, t, random) {
  const tint = random.choose([
    [206, 116, 78],
    [236, 232, 222],
    [60, 62, 64],
    [120, 140, 130],
  ]);
  if (t === 0) {
    drawFlowers2(out, 0.16, 0.3, tint);
    drawFlowers(out, 0, 0.27, 0, 26, 0.42, 0.075, 0.62, [58, 96, 46], random);
  } else if (t === 1) {
    drawFlowers2(out, 0.12, 0.22, tint);
    drawFlowers(out, 0, 0.2, 0, 22, 0.12, 0.05, 0.85, [72, 104, 60], random);
  } else if (t === 2) {
    drawFlowers2(out, 0.2, 0.36, tint);
    out.use('bark.rough').tube(
      [
        [0, 0.3, 0],
        [0.03, 0.8, 0.02],
        [0, 1.3, 0],
      ],
      0.022,
      6,
    );
    drawFlowers(out, 0, 1.2, 0, 26, 0.34, 0.11, 0.42, [44, 84, 40], random);
    drawFlowers(out, 0.02, 0.85, 0, 14, 0.3, 0.1, 0.3, [52, 92, 46], random);
  } else {
    drawFlowers2(out, 0.13, 0.16, tint);
    for (let i = 0; i < 3; i++) {
      drawFlowers(
        out,
        random.between(-0.05, 0.05),
        0.14,
        random.between(-0.05, 0.05),
        16,
        0.2,
        0.05,
        0.25,
        [84, 120, 58],
        random,
      );
    }
  }
}
export function drawFlowers4(out, point, random) {
  out
    .use(
      random.chance(0.5)
        ? {
            surface: 'steel.galvanised',
            wear: 0.4,
          }
        : {
            surface: 'plastic',
            tint: [36, 38, 42],
            wear: 0.3,
          },
    )
    .lathe(
      0,
      0,
      0,
      [
        [0.11, 0],
        [0.145, 0.32],
        [0.15, 0.32],
        [0.135, 0.3],
        [0, 0.3],
      ],
      out.lod === 0 ? 14 : 7,
    );
  drawFlowers(out, 0, 0.28, 0, 16, 0.2, 0.05, 0.24, [70, 108, 56], random);
  const pen = out
    .use({
      surface: 'cloth',
      wear: 0,
    })
    .pen('solid', flowersTable2);
  for (let i = 0; i < (out.lod === 0 ? 30 : 9); i++) {
    const a = i * 2.4;
    const o = 0.036 * Math.sqrt(i);
    const s = random.between(0.82, 1.08);
    pen.tint(point[0] * s, point[1] * s, point[2] * s);
    drawFigure(
      pen,
      Math.sin(a) * o,
      0.5 + random.between(-0.03, 0.05) - o * 0.55,
      Math.cos(a) * o,
      out.lod === 0 ? 0.034 : 0.06,
      6,
      0.9,
    );
  }
}
export function draw(out, random) {
  out
    .use({
      surface: 'plastic',
      tint: random.choose([
        [190, 214, 214],
        [40, 70, 80],
        [236, 230, 220],
      ]),
      gloss: 0.7,
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.05, 0],
        [0.07, 0.12],
        [0.045, 0.24],
        [0.055, 0.27],
      ],
      12,
    );
  drawFlowers(out, 0, 0.24, 0, 10, 0.18, 0.03, 0.2, [80, 116, 62], random);
  const pen = out
    .use({
      surface: 'cloth',
      wear: 0,
    })
    .pen('solid', flowersTable2);
  const choose = random.choose(flowersList);
  const choose2 = random.choose(flowersList);
  for (let i = 0; i < (out.lod === 0 ? 20 : 7); i++) {
    const e = i * 2.4;
    const o = 0.04 * Math.sqrt(i);
    const choose3 = i % 3 ? choose : choose2;
    pen.tint(...choose3);
    drawFigure(
      pen,
      Math.sin(e) * o,
      0.5 + random.between(-0.06, 0.08) - o * 0.4,
      Math.cos(e) * o,
      random.between(0.025, 0.045),
      6,
    );
  }
}
export function drawFlowers5(out, t, tint) {
  if (t === 0) {
    const out2 = out.use({
      surface: 'steel.painted',
      tint,
      wear: 0.3,
    });
    for (const e of [-0.18, 0.18]) {
      out2.tube(
        [
          [e, 0, 0.19],
          [e * 0.95, 0.45, 0.17],
        ],
        0.01,
        5,
      );
      out2.tube(
        [
          [e, 0, -0.22],
          [e * 0.95, 0.45, -0.17],
          [e * 0.9, 0.86, -0.25],
        ],
        0.01,
        5,
      );
    }
    const pen = out
      .use({
        surface: 'wood.varnished',
        wear: 0.3,
      })
      .pen('solid', flowersTable);
    for (let i = 0; i < 4; i++) {
      slab(pen, 0, 0.44, -0.14 + i * 0.1, 0.38, 0.016, 0.08);
    }
    for (const long of [0.64, 0.76]) {
      slab(pen, 0, long, -0.235, 0.36, 0.07, 0.014, true);
    }
    return;
  }
  const out2 = out.use({
    surface: 'wood.varnished',
    wear: 0.1,
  });
  const pen = out
    .use({
      surface: 'cloth',
      tint,
      wear: 0.05,
    })
    .pen('solid', flowersTable);
  const a = out.lod === 0 ? 12 : 6;
  const rx = t === 2 ? 0.95 : 0.36;
  for (const e of [-rx + 0.06, rx - 0.06]) {
    for (const t of [-0.28, 0.28]) {
      out2.tube(
        [
          [e, 0.2, t],
          [e * 1.05, 0, t * 1.08],
        ],
        0.016,
        6,
      );
    }
  }
  loft(
    pen,
    [pose(0.18, rx, 0.36, 0, 0, 0.35), pose(0.42, rx, 0.37, 0, 0, 0.35), pose(0.46, rx - 0.05, 0.33, 0, 0, 0.4)],
    a,
    {
      top: true,
    },
  );
  loft(
    pen,
    [
      pose(0.4, rx, 0.09, 0, -0.3, 0.4),
      pose(0.8, rx * 0.97, 0.08, 0, -0.36, 0.4),
      pose(0.84, rx * 0.9, 0.04, 0, -0.37, 0.5),
    ],
    a,
    {
      top: true,
    },
  );
  for (const e of [-1, 1]) {
    loft(
      pen,
      [
        pose(0.3, 0.07, 0.32, e * (rx - 0.03), 0.02, 0.4),
        pose(0.6, 0.07, 0.31, e * (rx - 0.03), 0.01, 0.4),
        pose(0.63, 0.04, 0.28, e * (rx - 0.03), 0.01, 0.5),
      ],
      8,
      {
        top: true,
      },
    );
  }
}
export function drawFlowers6(out, random, n = false) {
  const choose = random.choose([
    {
      surface: 'stone.marble',
    },
    {
      surface: 'wood.varnished',
    },
    {
      surface: 'zinc',
    },
  ]);
  out
    .use({
      surface: 'iron.painted',
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.21, 0],
        [0.2, 0.02],
        [0.03, 0.05],
        [0.025, 0.72],
      ],
      12,
    );
  if (n) {
    loft(
      out
        .use({
          surface: 'cloth',
          tint: [244, 242, 236],
        })
        .pen('solid', flowersTable),
      [pose(0.46, 0.4, 0.4, 0, 0, 0.7), pose(0.745, 0.36, 0.36, 0, 0, 0.7)],
      16,
      {
        top: true,
      },
      0.05,
    );
  } else {
    out.use(choose).lathe(
      0,
      0.72,
      0,
      [
        [0.33, 0],
        [0.34, 0.01],
        [0.34, 0.026],
        [0, 0.026],
      ],
      out.lod === 0 ? 20 : 8,
    );
  }
  if (out.lod > 0) {
    return;
  }
  const pen = out
    .use({
      surface: 'plastic',
      gloss: 0.6,
    })
    .pen('solid', flowersTable2);
  const long = 0.747;
  for (const e of [-1, 1]) {
    pen.tint(240, 240, 236);
    loft(pen, [pose(long, 0.05, 0.05, e * 0.17, 0.03), pose(0.757, 0.095, 0.095, e * 0.17, 0.03)], 12, {
      top: true,
    });
    pen.tint(210, 220, 222);
    loft(pen, [pose(long, 0.025, 0.025, e * 0.13, -0.15), pose(0.857, 0.032, 0.032, e * 0.13, -0.15)], 8);
  }
  out.lamp(0, 0.797, 0, 0.025, [255, 196, 120], 0.5);
}
export function drawFlowers7(out, t, random) {
  const tint = random.choose([
    [244, 232, 206],
    [226, 206, 170],
    [206, 90, 60],
    [60, 90, 90],
  ]);
  if (t === 0) {
    out.use('bronze').lathe(
      0,
      0,
      0,
      [
        [0.14, 0],
        [0.14, 0.02],
        [0.014, 0.04],
        [0.014, 1.35],
      ],
      12,
    );
    out
      .use({
        surface: 'cloth',
        tint,
      })
      .lathe(
        0,
        1.3,
        0,
        [
          [0.24, 0],
          [0.16, 0.28],
        ],
        16,
      );
    out.lamp(0, 1.4, 0, 0.08, [255, 214, 150], 0.8);
  } else if (t === 1) {
    out
      .use(
        random.choose([
          {
            surface: 'terracotta',
            tint: [60, 100, 110],
          },
          {
            surface: 'bronze',
          },
          {
            surface: 'terracotta',
            tint: [236, 230, 216],
          },
        ]),
      )
      .lathe(
        0,
        0,
        0,
        [
          [0.07, 0],
          [0.11, 0.1],
          [0.05, 0.24],
          [0.015, 0.3],
          [0.012, 0.4],
        ],
        14,
      );
    out
      .use({
        surface: 'cloth',
        tint,
      })
      .lathe(
        0,
        0.36,
        0,
        [
          [0.17, 0],
          [0.11, 0.2],
        ],
        16,
      );
    out.lamp(0, 0.44, 0, 0.05, [255, 214, 150], 0.8);
  } else {
    out
      .use({
        surface: 'iron.painted',
      })
      .tube(
        [
          [0, 0, 0],
          [0, -0.75, 0],
        ],
        0.006,
        4,
      );
    out
      .use(
        random.choose([
          {
            surface: 'bronze',
          },
          {
            surface: 'steel.painted',
            tint: [30, 32, 34],
          },
          {
            surface: 'steel.painted',
            tint: [226, 222, 210],
          },
        ]),
      )
      .lathe(
        0,
        -1,
        0,
        [
          [0.19, 0],
          [0.17, 0.08],
          [0.06, 0.2],
          [0.03, 0.27],
        ],
        16,
      );
    out.lamp(0, -0.97, 0, 0.055, [255, 216, 160], 1);
  }
}
export function drawFlowers8(out) {
  out
    .use({
      surface: 'cloth',
      tint: [196, 30, 30],
    })
    .lathe(
      0,
      -0.55,
      0,
      [
        [0.07, 0],
        [0.15, 0.06],
        [0.19, 0.16],
        [0.15, 0.27],
        [0.07, 0.32],
      ],
      out.lod === 0 ? 16 : 8,
    );
  const out2 = out.use('gold');
  out2.lathe(
    0,
    -0.57,
    0,
    [
      [0.07, 0],
      [0.075, 0.03],
    ],
    12,
  );
  out2.lathe(
    0,
    -0.24,
    0,
    [
      [0.075, 0],
      [0.07, 0.03],
    ],
    12,
  );
  if (!(out.lod > 0)) {
    out2.tube(
      [
        [0, -0.21, 0],
        [0, 0, 0],
      ],
      0.004,
      4,
    );
    out
      .use({
        surface: 'cloth',
        tint: [206, 150, 40],
      })
      .tube(
        [
          [0, -0.57, 0],
          [0, -0.82, 0],
        ],
        0.014,
        6,
      );
  }
}
export function drawFlowers9(out) {
  const out2 = out
    .use({
      surface: 'gold',
      wear: 0,
    })
    .pen('solid', flowersTable2);
  const n = out.lod === 0 ? 12 : 6;
  loft(out2, [pose(0, 0.075, 0.06), pose(0.05, 0.085, 0.07), pose(0.13, 0.06, 0.052), pose(0.15, 0.055, 0.05)], n);
  loft(out2, [pose(0.145, 0.05, 0.045), pose(0.19, 0.075, 0.06), pose(0.24, 0.06, 0.05), pose(0.26, 0.03, 0.03)], n, {
    top: true,
  });
  for (const e of [-1, 1]) {
    loft(out2, [pose(0.235, 0.024, 0.014, e * 0.045, 0), pose(0.285, 0.003, 0.003, e * 0.052, 0)], 5);
  }
  loft(
    out2,
    [pose(0.11, 0.018, 0.018, 0.085, 0.02), pose(0.24, 0.018, 0.018, 0.1, 0.035), pose(0.27, 0.022, 0.022, 0.1, 0.04)],
    7,
    {
      top: true,
    },
  );
  if (!(out.lod > 0)) {
    out2.surface('plastic', 0).tint(196, 30, 30);
    loft(out2, [pose(0.142, 0.06, 0.054), pose(0.155, 0.06, 0.054)], 12);
    out2.tint(20, 20, 22);
    for (const e of [-1, 1]) {
      drawFigure(out2, e * 0.025, 0.2, 0.055, 0.007, 5);
    }
  }
}
export function drawFlowers10(out) {
  for (let i = 0; i < 2; i++) {
    const x = (i - 0.5) * 0.7;
    const pen = out
      .use({
        surface: 'panel.metal',
        tint: [226, 228, 230],
        wear: 0.15,
      })
      .pen('solid', flowersTable2);
    slab(pen, x, 0, 0, 0.66, 1.05, 0.6);
    pen.tint(60, 90, 130);
    wallQuad(pen, x - 0.32, x + 0.32, 0.88, 1.03, 0.302);
    const out2 = out.at(x, 0.5, 0.3).turn(0, -Math.PI / 2);
    out2
      .use({
        surface: 'chrome',
      })
      .lathe(
        0,
        0,
        0,
        [
          [0.24, 0],
          [0.24, 0.05],
          [0.19, 0.06],
          [0.18, 0.02],
        ],
        out.lod === 0 ? 24 : 8,
      );
    out2
      .use({
        surface: 'glass.dark',
      })
      .lathe(
        0,
        0,
        0,
        [
          [0.18, 0.022],
          [0.1, 0.012],
          [0, 0.008],
        ],
        16,
      );
  }
}
export function drawFlowers11(out) {
  slab(
    out
      .use({
        surface: 'wood.varnished',
      })
      .pen('solid', flowersTable2),
    0,
    0,
    0,
    1.1,
    0.92,
    0.5,
  );
  out.use('stone.marble').box(0, 0.92, 0, 1.16, 0.04, 0.56);
  const pen = out
    .use({
      surface: 'steel.brushed',
      wear: 0.1,
    })
    .pen('solid', flowersTable2);
  slab(pen, 0, 1, 0, 0.72, 0.16, 0.4);
  slab(pen, 0, 1.3, 0, 0.74, 0.12, 0.42);
  slab(pen, 0, 1.16, -0.12, 0.66, 0.14, 0.16);
  pen.tint(30, 30, 32);
  for (const x of [-0.2, 0.08]) {
    slab(pen, x, 1.22, 0.1, 0.07, 0.06, 0.12);
    slab(pen, x, 1.22, 0.2, 0.03, 0.025, 0.1);
  }
  const pen2 = out
    .use({
      surface: 'plastic',
      tint: [240, 238, 232],
      gloss: 0.5,
    })
    .pen('solid', flowersTable2);
  if (out.lod === 0) {
    for (let i = 0; i < 14; i++) {
      loft(
        pen2,
        [
          pose(1.42, 0.022, 0.022, -0.3 + (i % 7) * 0.1, i < 7 ? 0.08 : -0.06),
          pose(1.48, 0.034, 0.034, -0.3 + (i % 7) * 0.1, i < 7 ? 0.08 : -0.06),
        ],
        7,
      );
    }
  }
}
export function doFlowers(edge) {
  const out = edge.use({
    surface: 'wood.varnished',
    wear: 0.2,
  });
  out.box(0, 1.02, 0.22, 1.3, 0.045, 0.32);
  const out2 = edge.use({
    surface: 'iron.painted',
  });
  for (const x of [-0.35, 0.35]) {
    out.lathe(
      x,
      0.72,
      -0.2,
      [
        [0.15, 0],
        [0.16, 0.03],
        [0, 0.045],
      ],
      14,
    );
    for (let i = 0; i < 4; i++) {
      const r = i * 1.57 + 0.78;
      out2.tube(
        [
          [x + Math.sin(r) * 0.1, 0.72, -0.2 + Math.cos(r) * 0.1],
          [x + Math.sin(r) * 0.18, 0, -0.2 + Math.cos(r) * 0.18],
        ],
        0.011,
        5,
      );
    }
  }
}
export function doFlowers2(edge) {
  const out = edge.use({
    surface: 'chrome',
  });
  const pen = edge
    .use({
      surface: 'paint.gloss',
      tint: [110, 28, 30],
      gloss: -0.1,
    })
    .pen('solid', flowersTable2);
  out.lathe(
    0,
    0,
    0,
    [
      [0.26, 0],
      [0.25, 0.04],
      [0.06, 0.07],
      [0.055, 0.4],
    ],
    16,
  );
  loft(pen, [pose(0.4, 0.27, 0.27, 0, 0, 0.4), pose(0.54, 0.27, 0.27, 0, 0, 0.4)], 12, {
    top: true,
  });
  loft(pen, [pose(0.52, 0.25, 0.06, 0, -0.26, 0.4), pose(1.05, 0.23, 0.05, 0, -0.34, 0.4)], 12, {
    top: true,
  });
  loft(pen, [pose(1.08, 0.12, 0.05, 0, -0.35, 0.4), pose(1.24, 0.12, 0.045, 0, -0.37, 0.4)], 10, {
    top: true,
  });
  const pen2 = out.pen('solid', flowersTable2);
  for (const e of [-1, 1]) {
    slab(pen2, e * 0.3, 0.68, -0.02, 0.06, 0.05, 0.4);
    slab(pen2, e * 0.3, 0.5, 0, 0.03, 0.18, 0.05);
  }
}
export function drawFlowers12(out) {
  const pen = out
    .use({
      surface: 'plastic',
      tint: [22, 22, 24],
      gloss: 0.4,
    })
    .pen('solid', flowersTable2);
  for (const [x, long, list, foot, point] of [
    [-0.22, 0.95, 0.75, 0.43, [60, 130, 190]],
    [0.28, 0.42, 0.62, 0.36, [190, 110, 60]],
    [-0.34, 0.38, 0.5, 0.3, [90, 160, 90]],
  ]) {
    slab(pen, x, long, 0, list, foot, 0.06);
    const pen2 = out
      .pen('glow', flowersTable2)
      .tint(point[0], point[1], point[2])
      .data(0.35, 0.5, 0.1, x + 1);
    wallQuad(pen2, x - list / 2 + 0.02, x + list / 2 - 0.02, long + 0.03, long + foot - 0.02, 0.032);
  }
  out
    .use({
      surface: 'paint.matt',
      tint: [206, 204, 200],
    })
    .box(0, 0, 0, 1.2, 0.36, 0.4, ['back']);
}
export function doFlowers3(edge) {
  const pen = edge
    .use({
      surface: 'iron.painted',
      tint: [36, 36, 38],
    })
    .pen('solid', flowersTable2);
  for (const long of [0.35, 0.7]) {
    slab(pen, 0, long, 0, 1.2, 0.04, 0.3);
    for (let i = 0; i < 5; i++) {
      for (const r of [-1, 1]) {
        loft(
          pen,
          [
            pose(long + 0.04, 0.035, 0.055, -0.46 + i * 0.23 + r * 0.055, 0, 0.7),
            pose(long + 0.15, 0.035, 0.055, -0.46 + i * 0.23 + r * 0.055, 0, 0.7),
          ],
          8,
          {
            top: true,
          },
        );
      }
    }
  }
  for (const x of [-0.6, 0.6]) {
    slab(pen, x, 0, 0, 0.05, 0.74, 0.3);
  }
}
export function draw2(out, random) {
  for (let i = 0; i < 4; i++) {
    const x = -0.54 + i * 0.36;
    const tint = random.choose([
      [176, 96, 40],
      [206, 160, 92],
      [120, 24, 26],
      [30, 32, 36],
      [60, 120, 120],
    ]);
    const pen = out
      .use({
        surface: 'paint.gloss',
        tint,
        wear: 0.05,
      })
      .pen('solid', flowersTable2);
    loft(
      pen,
      [
        pose(-1.02, 0.08, 0.04, x, 0),
        pose(-0.95, 0.15, 0.045, x, 0),
        pose(-0.84, 0.16, 0.045, x, 0),
        pose(-0.74, 0.105, 0.045, x, 0),
        pose(-0.64, 0.125, 0.045, x, 0),
        pose(-0.57, 0.07, 0.042, x, 0),
      ],
      out.lod === 0 ? 16 : 8,
      {
        top: true,
        foot: true,
      },
    );
    pen.tint(60, 38, 26);
    slab(pen, x, -0.74, 0.045, 0.045, 0.62, 0.02);
    slab(pen, x, -0.14, 0.04, 0.07, 0.14, 0.02);
    pen.tint(24, 20, 18);
    loft(pen, [pose(-0.78, 0.038, 0.004, x, 0.045), pose(-0.72, 0.038, 0.004, x, 0.045)], 10);
    pen.tint(226, 214, 180);
    slab(pen, x, -0.9, 0.046, 0.08, 0.015, 0.01);
  }
}
export function draw3(out, random) {
  let n = -0.5;
  for (const [r, head] of [
    [0.42, 0.72],
    [0.34, 0.55],
    [0.3, 0.45],
  ]) {
    const tint = random.choose([
      [30, 34, 44],
      [150, 30, 36],
      [40, 90, 110],
      [196, 170, 130],
      [60, 60, 64],
    ]);
    const pen = out
      .use({
        surface: 'plastic',
        tint,
        wear: 0.05,
        gloss: 0.2,
      })
      .pen('solid', flowersTable2);
    const x = n + r / 2;
    loft(pen, [pose(0.05, r / 2 - 0.01, 0.11, x, 0, 0.35), pose(0.05 + head, r / 2 - 0.01, 0.11, x, 0, 0.35)], 16, {
      top: true,
    });
    pen.shade(0.7);
    for (let i = 0; i < 5; i++) {
      wallQuad(pen, x - r * 0.34 + i * r * 0.155, x - r * 0.34 + i * r * 0.155 + 0.012, 0.12, head, 0.114);
    }
    pen.shade(1);
    out.use('chrome').tube(
      [
        [x - 0.08, 0.05 + head, -0.05],
        [x - 0.08, 0.35 + head, -0.05],
        [x + 0.08, 0.35 + head, -0.05],
        [x + 0.08, 0.05 + head, -0.05],
      ],
      0.007,
      5,
    );
    n += r + 0.03;
  }
}
export function draw4(out, random) {
  const pen = out
    .use({
      surface: 'plastic',
      wear: 0.05,
    })
    .pen('solid', flowersTable2);
  slab(
    out
      .use({
        surface: 'steel.painted',
        tint: [40, 40, 44],
      })
      .pen('solid', flowersTable2),
    0,
    0,
    0,
    1.1,
    0.06,
    0.5,
  );
  for (let i = 0; i < 9; i++) {
    const i2 = i % 3 ? 0.11 : 0.12;
    const x = -0.42 + (i % 5) * 0.21;
    const o = i < 5 ? 0.17 : 0.35;
    const z = i < 5 ? 0.05 : -0.02;
    pen.tint(
      ...random.choose([
        [206, 110, 44],
        [240, 240, 236],
        [214, 220, 70],
        [40, 80, 150],
      ]),
    );
    const c = out.lod === 0 ? 12 : 6;
    loft(
      pen,
      [0, 0.5, 0.87, 1, 0.87, 0.5, 0.05].map((e, index) =>
        pose(o - i2 * Math.cos((index / 6) * Math.PI), Math.max(0.004, i2 * e), Math.max(0.004, i2 * e), x, z),
      ),
      c,
    );
  }
}
export function draw5(out, random) {
  for (let i = 0; i < 3; i++) {
    const tint = random.choose([
      [120, 34, 34],
      [40, 56, 84],
      [170, 130, 80],
      [90, 60, 44],
    ]);
    const i2 = -0.55 + i * 0.55;
    const pen = out
      .use({
        surface: 'cloth',
        tint,
      })
      .pen('solid', flowersTable2);
    wallQuad(pen, i2 - 0.24, i2 + 0.24, 0.1, 1.9, -0.1 + i * 0.03);
    pen.tint(222, 200, 160);
    for (const e of [0.2, 0.15]) {
      for (const [x0, x1, foot, head] of [
        [i2 - e, i2 + e, 0.3 - e, 0.32 - e],
        [i2 - e, i2 + e, 1.68 + e, 1.7 + e],
        [i2 - e, i2 - e + 0.015, 0.32 - e, 1.68 + e],
        [i2 + e - 0.015, i2 + e, 0.32 - e, 1.68 + e],
      ]) {
        wallQuad(pen, x0, x1, foot, head, -0.097 + i * 0.03);
      }
    }
    pen.tint(180, 70, 50);
    for (let i3 = 0; i3 < 5; i3++) {
      const t = 0.45 + i3 * 0.27;
      drawQuad(
        pen,
        [i2, t - 0.1, -0.096 + i * 0.03],
        [i2 + 0.09, t, -0.096 + i * 0.03],
        [i2, t + 0.1, -0.096 + i * 0.03],
        [i2 - 0.09, t, -0.096 + i * 0.03],
      );
    }
  }
}
export function doFlowers4(edge) {
  const out = edge
    .use({
      surface: 'cloth',
      tint: [240, 240, 236],
    })
    .pen('solid', flowersTable2);
  edge.use('wood.varnished').box(0, 0.08, 0, 1.5, 0.22, 0.8);
  loft(
    out,
    [pose(0.3, 0.74, 0.39, 0, 0, 0.2), pose(0.55, 0.74, 0.39, 0, 0, 0.2), pose(0.58, 0.7, 0.35, 0, 0, 0.25)],
    16,
    {
      top: true,
    },
  );
  out.tint(120, 140, 160);
  loft(out, [pose(0.57, 0.75, 0.26, 0, 0.14, 0.2), pose(0.62, 0.73, 0.24, 0, 0.14, 0.25)], 16, {
    top: true,
  });
  out.tint(250, 250, 248);
  for (const x of [-0.35, 0.35]) {
    loft(out, [pose(0.57, 0.28, 0.14, x, -0.22, 0.5), pose(0.68, 0.24, 0.1, x, -0.24, 0.6)], 12, {
      top: true,
    });
  }
}
export function doFlowers5(edge, list, foot, random) {
  slab(
    edge
      .use(
        random.choose([
          {
            surface: 'wood.painted',
            tint: [24, 24, 26],
          },
          {
            surface: 'wood.painted',
            tint: [240, 238, 232],
          },
          {
            surface: 'gold',
            wear: 0.3,
          },
          {
            surface: 'wood.varnished',
          },
        ]),
      )
      .pen('solid', flowersTable2),
    0,
    0,
    0,
    list,
    foot,
    0.04,
  );
  const pen = edge
    .use({
      surface: 'paint.matt',
      wear: 0,
    })
    .pen('solid', flowersTable2);
  const choose = random.choose([
    [236, 230, 214],
    [30, 50, 80],
    [196, 70, 44],
    [230, 180, 70],
    [70, 100, 80],
  ]);
  const x1 = list / 2 - 0.035;
  const foot2 = 0.035;
  const head = foot - 0.035;
  pen.tint(...choose);
  wallQuad(pen, -x1, x1, foot2, head, 0.022);
  const whole = random.whole(3);
  for (let i = 0; i < 6; i++) {
    pen.tint(
      ...random.choose([
        [30, 30, 34],
        [220, 80, 50],
        [240, 220, 170],
        [60, 110, 130],
        [150, 160, 90],
        [230, 160, 170],
      ]),
    );
    const z = 0.0225 + i * 0.0008;
    if (whole === 0) {
      const foot = foot2 + ((head - foot2) * i) / 6;
      wallQuad(pen, -x1 * 0.86, x1 * 0.86, foot + 0.01, foot + (head - foot2) * random.between(0.06, 0.16), z);
    } else if (whole === 1) {
      const x = random.between(-x1 * 0.6, x1 * 0.6);
      const y = random.between(foot2 + foot * 0.2, head - foot * 0.2);
      const u = random.between(0.08, 0.24) * Math.min(list, foot);
      const vertex = pen.vertex(x, y, z, 0, 0, 1, 0, 0);
      const from = Array.from(
        {
          length: 13,
        },
        (_, index) =>
          pen.vertex(x + Math.cos((index / 12) * 6.283) * u, y + Math.sin((index / 12) * 6.283) * u, z, 0, 0, 1, 0, 0),
      );
      for (let i = 0; i < 12; i++) {
        pen.triangle(vertex, from[i], from[i + 1]);
      }
    } else {
      const list2 = [random.between(-x1 * 0.9, x1 * 0.9), random.between(foot2, head), z];
      const list3 = [Math.min(x1, list2[0] + list * random.between(0.1, 0.5)), list2[1], z];
      drawQuad(
        pen,
        list2,
        list3,
        [list3[0], Math.min(head, list3[1] + foot * 0.3), z],
        [list2[0], Math.min(head, list2[1] + foot * random.between(0.05, 0.4)), z],
      );
    }
  }
}
export function draw6(out, random) {
  out
    .use({
      surface: 'paint.matt',
      tint: [240, 240, 238],
    })
    .box(0, 0, 0, 0.34, 0.95, 0.34);
  loft(
    out
      .use(
        random.choose([
          {
            surface: 'bronze',
          },
          {
            surface: 'stone.marble',
          },
          {
            surface: 'steel.brushed',
          },
        ]),
      )
      .pen('solid', flowersTable2),
    Array.from(
      {
        length: 9,
      },
      (_, index) => {
        const n = index / 8;
        return pose(
          0.95 + n * 0.55,
          0.09 + 0.07 * Math.sin(n * 5 + 1),
          0.06 + 0.05 * Math.cos(n * 4),
          Math.sin(n * 4) * 0.07,
          Math.cos(n * 3) * 0.03,
        );
      },
    ),
    out.lod === 0 ? 16 : 8,
    {
      top: true,
    },
  );
}
export function draw7(out, random) {
  const out2 = out.use({
    surface: 'wood.planks',
    wear: 0.1,
  });
  for (let i = 0; i < 7; i++) {
    const x = -0.55 + i * 0.14;
    const a = random.between(1.2, 1.5);
    out2.tube(
      [
        [x, 0.15, 0.12],
        [x + 0.02, a, -0.12],
      ],
      0.013,
      5,
    );
    slab(
      out
        .use(
          i % 2
            ? {
                surface: 'steel.painted',
                tint: random.choose([
                  [180, 40, 36],
                  [40, 90, 60],
                  [40, 60, 110],
                ]),
              }
            : {
                surface: 'cloth',
                tint: [206, 170, 90],
              },
        )
        .pen('solid', flowersTable2),
      x,
      0,
      0.13,
      0.11,
      0.24,
      0.045,
    );
  }
  const out3 = out.use({
    surface: 'steel.brushed',
  });
  for (const e of [0.42, 0.72]) {
    out3.tube(
      [
        [e, 0, 0.2],
        [e + 0.02, 1.7, -0.14],
      ],
      0.018,
      4,
    );
  }
  for (let i = 1; i < 7; i++) {
    out3.tube(
      [
        [0.42, i * 0.25, 0.2 - i * 0.05],
        [0.73, i * 0.25, 0.2 - i * 0.05],
      ],
      0.012,
      4,
    );
  }
}
export function draw8(out, random) {
  for (let i = 0; i < 3; i++) {
    const r = -0.4 + i * 0.4;
    const pen = out
      .use({
        surface: random.choose(['tile.subway', 'tile.mosaic', 'stone.marble']),
        tint: random.choose([
          [236, 234, 226],
          [60, 110, 110],
          [196, 170, 140],
          [30, 40, 60],
        ]),
        wear: 0,
      })
      .pen('solid', flowersTable2);
    drawQuad(pen, [r - 0.18, 0, 0.15], [r + 0.18, 0, 0.15], [r + 0.18, 1.2, -0.1], [r - 0.18, 1.2, -0.1]);
  }
}
export function drawFlowers13(out) {
  const pen = out
    .use({
      surface: 'panel.metal',
      tint: [60, 76, 110],
      wear: 0.1,
    })
    .pen('solid', flowersTable2);
  slab(pen, 0, 0, 0, 0.62, 1.55, 0.55);
  pen.tint(30, 32, 36);
  slab(pen, 0, 0.95, 0.2, 0.5, 0.1, 0.2);
  const pen2 = out.pen('glow', flowersTable2).tint(90, 160, 220).data(0.3, 0.45, 0, 0.3);
  wallQuad(pen2, -0.17, 0.17, 1.13, 1.38, 0.28);
  out.sign(0, 1.47, 0.277, 0.4, 0.1, {
    text: 'ATM',
    letters: 'grotesk.wide',
    ink: [246, 246, 246],
    board: null,
    raised: 0.004,
  });
}
