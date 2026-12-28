// @ts-nocheck
import { grey, roundedRectangle } from './cafe.ts';

const tint = [232, 84, 20];
const ink = [226, 226, 220];
export const roadWorksTable = {
  cone: {
    to: [15, 45, 170],
    build: (out) => drawRoadWorks(out),
  },
  coneSmall: {
    to: [13, 40, 130],
    build: (out) => drawRoadWorks(out, 0, 0, 0.46),
  },
  cones: {
    to: [13, 40, 140],
    build(out) {
      drawRoadWorks(out);
      for (let i = 1; i < 4; i++) {
        out
          .at(0.01 * i, i * 0.09, 0.006 * i, i)
          .use({
            surface: 'plastic',
            tint,
            wear: 0.6,
          })
          .lathe(
            0,
            0,
            0,
            [
              [0.14, 0.03],
              [0.13, 0.06],
              [0.035, 0.72],
            ],
            14,
          );
      }
    },
  },
  barrier: {
    to: [18, 55, 200],
    build,
  },
  workSign: {
    to: [18, 60, 240],
    build: build2,
  },
  trestle: {
    to: [18, 55, 200],
    build: build3,
  },
  crowd: {
    to: [16, 55, 200],
    build: build4,
  },
  drum: {
    to: [17, 55, 220],
    build: build5,
  },
  jersey: {
    to: [25, 70, 260],
    build: build6,
  },
  skip: {
    to: [25, 75, 320],
    build: build7,
  },
  toilet: {
    to: [22, 70, 300],
    build: build8,
  },
};
function drawRoadWorks(out, x = 0, z = 0, r = 0.72, yaw = 0) {
  const out2 = out.at(x, 0, z, yaw);
  const o = r / 0.72;
  out2
    .use({
      surface: 'rubber',
      wear: 0.7,
    })
    .prism(roundedRectangle(0.37 * o, 0.37 * o, 0.05), 0, 0.035);
  const fn = (e) => 0.135 * o * (1 - (e / r) * 0.78);
  const l = {
    surface: 'plastic',
    tint,
    wear: 0.6,
  };
  const u = {
    surface: 'plastic',
    tint: [232, 232, 230],
    wear: 0.45,
    gloss: 0.1,
  };
  const fn2 = (e, t, n) =>
    out2.use(n).lathe(
      0,
      0,
      0,
      [
        [fn(e * r), e * r],
        [fn(t * r), t * r],
      ],
      16,
    );
  fn2(0.045, 0.42, l);
  fn2(0.42, 0.56, u);
  fn2(0.56, 0.68, l);
  fn2(0.68, 0.82, u);
  fn2(0.82, 1, l);
  out2
    .use({
      surface: 'plastic',
      tint: [60, 26, 12],
    })
    .lathe(
      0,
      0,
      0,
      [
        [fn(r), r],
        [0, r - 0.01],
      ],
      16,
    );
}
function drawRoadWorks2(out, t, n, y, i, z, tint2 = tint, tint3 = ink, depth = 0.02) {
  out
    .use({
      surface: 'plastic',
      tint: tint3,
      wear: 0.6,
    })
    .box((t + n) / 2, y, z, n - t, i - y, depth);
  const out2 = out.upTo(1);
  const u = i - y;
  const d = 0.3;
  if (out2) {
    for (const e of [1, -1]) {
      for (let s = t - u + d * 0.4; s < n; s += d) {
        const fn = (e) => Math.max(t, Math.min(n, e));
        const z2 = z + e * (depth / 2 + 0.002);
        const m = [
          [s, y],
          [s + d / 2, y],
          [s + d / 2 + u, i],
          [s + u, i],
        ].map(([e, a]) => [fn(e), e < t ? a + (t - e) * +(a === y) : e > n ? a - (e - n) * +(a === i) : a, z2]);
        if (!(m[1][0] - m[0][0] < 0.01 && m[2][0] - m[3][0] < 0.01)) {
          out2
            .use({
              surface: 'plastic',
              tint: tint2,
              wear: 0.6,
            })
            .face(e > 0 ? m : [...m].reverse());
        }
      }
    }
  }
}
function build(out) {
  for (const t of [-0.56, 0.56]) {
    for (const n of [-1, 1]) {
      out
        .use({
          surface: 'steel.galvanised',
          wear: 0.6,
        })
        .tube(
          [
            [t, 0, n * 0.3],
            [t, 1.02, n * 0.03],
          ],
          0.02,
          5,
        );
    }
  }
  drawRoadWorks2(out, -0.61, 0.61, 0.76, 0.97, 0.05);
  drawRoadWorks2(out, -0.61, 0.61, 0.36, 0.57, 0.15);
  const out2 = out.upTo(0);
  if (out2) {
    for (const x of [-0.56, 0.56]) {
      out2.use('steel.galvanised').box(x, 0.3, 0, 0.02, 0.02, 0.44);
    }
    out2
      .use({
        surface: 'plastic',
        tint: [46, 44, 40],
      })
      .box(-0.5, 1, 0.03, 0.1, 0.1, 0.09);
    out2
      .use({
        surface: 'plastic',
        tint: [240, 150, 20],
        gloss: 0.4,
      })
      .at(-0.5, 1.19, 0.03)
      .turn(0, Math.PI / 2)
      .lathe(
        0,
        -0.04,
        0,
        [
          [0, 0],
          [0.085, 0],
          [0.095, 0.02],
          [0.095, 0.06],
          [0.085, 0.08],
          [0, 0.085],
        ],
        12,
      );
    out2
      .use({
        surface: 'canvas',
        tint: [188, 176, 146],
        wear: 0.6,
      })
      .at(0.56, 0.3, 0.02, 0.2)
      .prism(roundedRectangle(0.3, 0.42, 0.1), 0.02, 0.1, {
        taper: 0.18,
      });
  }
}
function build2(out) {
  const out2 = out.use({
    surface: 'steel.galvanised',
    wear: 0.5,
  });
  for (const e of [-1, 1]) {
    for (const n of [-1, 1]) {
      out2.tube(
        [
          [0, 0.3, 0],
          [e * 0.5, 0.015, n * 0.42],
        ],
        0.014,
        5,
      );
    }
  }
  out2.tube(
    [
      [0, 0.26, 0],
      [0, 1.75, -0.02],
    ],
    0.017,
    6,
  );
  out.at(0, 1.12, 0.012).sign(0, 0, 0, 1.1, 1.1, {
    art: 'road.work',
    board: null,
  });
  const out3 = out.upTo(1);
  if (out3) {
    out3
      .at(0, 1.12, -0.012, 0)
      .turn(0, 0, Math.PI / 4)
      .use({
        surface: 'steel.galvanised',
      })
      .box(0, -0.38, 0, 0.76, 0.76, 0.004);
  }
}
function build3(out) {
  const out2 = out.use({
    surface: 'wood.painted',
    tint: [32, 62, 122],
    wear: 0.6,
  });
  out2.box(0, 0.78, 0, 3.4, 0.19, 0.05);
  for (const x of [-1.25, 1.25]) {
    for (const n of [-1, 1]) {
      out2
        .at(x, 0, n * 0.3)
        .turn(0, n * 0.3)
        .box(0, 0, 0, 0.09, 1.02, 0.04, ['bottom']);
    }
    out2.box(x, 0.3, 0, 0.08, 0.08, 0.44);
  }
  for (const yaw of [0, Math.PI]) {
    out.upTo(0)?.at(0, 0, 0, yaw).sign(0, 0.875, 0.0255, 2.7, 0.12, {
      text: 'PLEASE STAY BEHIND THE LINE',
      letters: 'grotesk.condensed',
      ink,
      board: null,
    });
  }
}
function build4(out) {
  const out2 = out.use({
    surface: 'steel.galvanised',
    wear: 0.5,
  });
  const n = 2.2;
  const r = 1.08;
  out2.tube(
    [
      [-2.2 / 2, 0.16, 0],
      [-2.2 / 2, 0.9800000000000001, 0],
      [-1, r, 0],
      [n / 2 - 0.1, r, 0],
      [n / 2, 0.9800000000000001, 0],
      [n / 2, 0.16, 0],
      [-2.2 / 2, 0.16, 0],
    ],
    0.019,
    6,
  );
  const out3 = out.upTo(1);
  for (let i = 1; out3 && i < 18; i++) {
    const t = -2.2 / 2 + (n * i) / 18;
    out3
      .upTo(0)
      ?.use('steel.galvanised')
      .tube(
        [
          [t, 0.16, 0],
          [t, r, 0],
        ],
        0.007,
        4,
      );
  }
  for (const e of [-0.8, 0.8]) {
    out2.tube(
      [
        [e, 0.17, 0],
        [e, 0.02, 0.02],
        [e, 0.015, 0.32],
      ],
      0.016,
      5,
    );
  }
  for (const e of [-0.8, 0.8]) {
    out2.tube(
      [
        [e, 0.03, 0.02],
        [e, 0.015, -0.32],
      ],
      0.016,
      5,
    );
  }
}
function build5(out) {
  const t = {
    surface: 'plastic',
    tint,
    wear: 0.6,
  };
  const n = {
    surface: 'plastic',
    tint: [232, 232, 230],
    wear: 0.5,
  };
  out
    .use({
      surface: 'rubber',
      wear: 0.7,
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.36, 0],
        [0.36, 0.05],
        [0.3, 0.07],
      ],
      20,
    );
  const r = [
    [0.07, 0.3, t, 0.29],
    [0.3, 0.42, n, 0.28],
    [0.42, 0.54, t, 0.275],
    [0.54, 0.66, n, 0.265],
    [0.66, 0.78, t, 0.26],
    [0.78, 0.88, n, 0.25],
  ];
  for (const [t, n, i, a] of r) {
    out.use(i).lathe(
      0,
      0,
      0,
      [
        [a + 0.004, t],
        [a, t + 0.01],
        [a, n - 0.01],
        [a - 0.005, n],
      ],
      20,
    );
  }
  out.use(t).lathe(
    0,
    0,
    0,
    [
      [0.245, 0.88],
      [0.235, 0.98],
      [0.2, 1.01],
      [0, 1.015],
    ],
    20,
  );
  out
    .upTo(0)
    ?.use(t)
    .tube(
      [
        [-0.08, 1.01, 0],
        [-0.08, 1.08, 0],
        [0.08, 1.08, 0],
        [0.08, 1.01, 0],
      ],
      0.018,
      5,
    );
}
function build6(out) {
  const list = [
    [0.3, 0],
    [0.3, 0.08],
    [0.16, 0.33],
    [0.09, 0.84],
    [0.08, 0.86],
  ];
  const out2 = out.use({
    surface: 'concrete',
    wear: 0.75,
  });
  const out3 = out2.pen('solid').surface('concrete', 0.75);
  for (const e of [1, -1]) {
    for (let i = 0; i + 1 < list.length; i++) {
      const [i2, y] = list[i];
      const [o, y2] = list[i + 1];
      const distance = Math.hypot(i2 - o, y2 - y) || 1;
      const nz = (e * (y2 - y)) / distance;
      const ny = (i2 - o) / distance;
      out3.shade(i < 2 ? 0.7 : 1);
      const d = [
        out3.vertex((-e * 3) / 2, y, e * i2, 0, ny, nz, 0, y),
        out3.vertex((e * 3) / 2, y, e * i2, 0, ny, nz, 3, y),
        out3.vertex((e * 3) / 2, y2, e * o, 0, ny, nz, 3, y2),
        out3.vertex((-e * 3) / 2, y2, e * o, 0, ny, nz, 0, y2),
      ];
      out3.quad(d[0], d[1], d[2], d[3]);
    }
  }
  out3.shade(1);
  const i = [
    out3.vertex(-3 / 2, 0.86, 0.08, 0, 1, 0, 0, 0),
    out3.vertex(3 / 2, 0.86, 0.08, 0, 1, 0, 3, 0),
    out3.vertex(3 / 2, 0.86, -0.08, 0, 1, 0, 3, 0.16),
    out3.vertex(-3 / 2, 0.86, -0.08, 0, 1, 0, 0, 0.16),
  ];
  out3.quad(i[0], i[1], i[2], i[3]);
  for (const e of [1, -1]) {
    const r = [
      ...list.map(([t, n]) => [(e * 3) / 2, n, t]),
      ...[...list].reverse().map(([t, n]) => [(e * 3) / 2, n, -t]),
    ];
    out2.face(e > 0 ? [...r].reverse() : r);
  }
}
function build7(out) {
  const width = 4.4;
  const out2 = out.use({
    surface: 'steel.painted',
    tint: [38, 92, 74],
    wear: 0.85,
  });
  for (const r of [-1, 1]) {
    out2.box(0, 0.16, (r * 2) / 2, width, 1.1900000000000002, 0.05);
    const out3 = out.upTo(1);
    for (let i = 0; out3 && i < 8; i++) {
      out3
        .use({
          surface: 'steel.painted',
          tint: [34, 82, 66],
          wear: 0.85,
        })
        .box(-4.4 / 2 + 0.25 + (i * 3.9000000000000004) / 7, 0.16, r * 1.055, 0.09, 1.1500000000000001, 0.07, [
          r > 0 ? 'back' : 'front',
        ]);
    }
    out2.box((r * width) / 2, 0.16, 0, 0.05, 1.1900000000000002, 2);
    out2.box(0, 1.3, r * 1.03, 4.5200000000000005, 0.1, 0.12);
    out2.box(0, 0, r * 0.6, width, 0.16, 0.16);
  }
  for (const e of [-1, 1]) {
    out2.box((e * width) / 2, 1.3, 0, 0.12, 0.1, 2);
  }
  out2.box(0, 0.14, 0, width, 0.05, 2);
  out
    .use({
      surface: 'ground.rock',
      wear: 0.6,
    })
    .box(0, 0.9500000000000001, 0, 4.340000000000001, 0.12, 1.94, ['bottom']);
  const out3 = out.upTo(1);
  for (let i = 0; out3 && i < 34; i++) {
    const x = (out3.random() - 0.5) * 3.5000000000000004;
    const z = (out3.random() - 0.5) * 1.3;
    const width = 0.16 + 0.4 * out3.random();
    const a = i % 5;
    const out = out3
      .at(x, 0.8900000000000001 + 0.22 * out3.random(), z, out3.random() * 3)
      .turn(0, (out3.random() - 0.5) * 0.8, (out3.random() - 0.5) * 0.8);
    if (a === 0) {
      out
        .use({
          surface: 'wood.planks',
          wear: 0.5,
        })
        .box(0, 0.1, 0, 1.3 * width + 0.7, 0.05, 0.11);
    } else if (a === 1) {
      out
        .use({
          surface: 'brick.red',
          wear: 0.6,
        })
        .box(0, 0, 0, width, width * 0.6, width * 0.8);
    } else if (a === 2) {
      out
        .use({
          surface: 'paint.matt',
          tint: [210, 206, 196],
          wear: 0.6,
        })
        .box(0, 0.14, 0, width * 1.6, 0.02, width * 1.4);
    } else if (a === 3) {
      out.use('concrete').box(0, 0, 0, width * 1.1, width * 0.5, width);
    } else {
      out.use('steel.rust').tube(
        [
          [-width, 0.2, 0],
          [width, 0.3, 0.1],
          [width * 1.4, 0.5, 0],
        ],
        0.025,
        5,
      );
    }
  }
}
function build8(out) {
  const out2 = out.use({
    surface: 'plastic',
    tint: [42, 92, 134],
    wear: 0.5,
  });
  const n = 1.12;
  const top = 2.1;
  out2.prism(roundedRectangle(n, n, 0.08), 0.08, top, {
    top: false,
  });
  out
    .use({
      surface: 'plastic',
      tint: grey(70),
    })
    .box(0, 0, 0, 1.1600000000000001, 0.09, 1.1800000000000002, ['bottom']);
  out
    .use({
      surface: 'plastic',
      tint: [214, 216, 214],
      wear: 0.4,
    })
    .prism(roundedRectangle(1.1600000000000001, 1.1600000000000001, 0.1), top, 2.34, {
      taper: 0.34,
    });
  const out3 = out.upTo(1);
  if (out3) {
    out3
      .use({
        surface: 'plastic',
        tint: [50, 106, 150],
        wear: 0.5,
      })
      .box(0, 0.2, n / 2, 0.72, 1.78, 0.03, ['back']);
    out3
      .upTo(0)
      ?.use({
        surface: 'plastic',
        tint: grey(40),
      })
      .box(0.28, 1.05, 0.5750000000000001, 0.08, 0.12, 0.03, ['back']);
    for (const e of [-1, 1]) {
      out3
        .upTo(0)
        ?.at((e * n) / 2, 0, 0, (-e * Math.PI) / 2)
        .use({
          surface: 'plastic',
          tint: grey(30),
        })
        .louvres(-0.36, 0.36, 1.74, 1.94, 0);
    }
  }
}
