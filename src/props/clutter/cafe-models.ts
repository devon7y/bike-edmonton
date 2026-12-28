// @ts-nocheck
import { drawCafe2, grey, roundedRectangle } from './cafe.ts';
const listCafeModels = (e, t, n, r) =>
  Array.from(
    {
      length: r + 1,
    },
    (_, index) => {
      const o = (index / r) * Math.PI * 2;
      return [e + Math.sin(o) * n, t + Math.cos(o) * n, 0];
    },
  );
const to = [14, 40, 120];
const to2 = [11, 32, 130];
export const cafeModelsTable = {
  cafeCane: {
    to,
    build: (out) => drawCafeModels3(out, 'cane', [150, 44, 40]),
  },
  cafeGreen: {
    to,
    build: (out) => drawCafeModels3(out, 'cane', [44, 92, 70]),
  },
  cafeMetal: {
    to,
    build: (out) => drawCafeModels3(out, 'metal', [62, 66, 70]),
  },
  cafeShade: {
    to: [16, 45, 180],
    build: (out) => drawCafeModels3(out, 'metal', [206, 206, 200], [[226, 216, 194]]),
  },
  cafeShadeRed: {
    to: [16, 45, 180],
    build: (out) => drawCafeModels3(out, 'cane', [160, 50, 44], [[160, 40, 38]]),
  },
  chalkboard: {
    to,
    build: (out) => drawCafeModels4(out, [120, 84, 52]),
  },
  chalkboardDark: {
    to,
    build: (out) => drawCafeModels4(out, [34, 36, 38]),
  },
  potClay: {
    to: [16, 45, 150],
    build: (out) => doCafeModels(out, [176, 104, 74], false),
  },
  potZinc: {
    to: [16, 45, 150],
    build: (out) => doCafeModels(out, [255, 255, 255], true),
  },
  diningRed: {
    to: [18, 60, 300],
    build: (out) => drawCafeModels5(out, [112, 46, 40], true),
  },
  diningGreen: {
    to: [18, 60, 300],
    build: (out) => drawCafeModels5(out, [42, 74, 60], true),
  },
  diningOpen: {
    to: [18, 60, 260],
    build: (out) => drawCafeModels5(out, [156, 120, 84], false),
  },
  bikeBlack: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [34, 36, 40],
      }),
  },
  bikeRed: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [150, 34, 34],
        drop: true,
      }),
  },
  bikeBlue: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [52, 96, 130],
        basket: true,
      }),
  },
  bikeGreen: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [90, 120, 92],
        drop: true,
      }),
  },
  courierOrange: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [38, 40, 44],
        fat: true,
        box: [206, 88, 32],
        basket: true,
      }),
  },
  courierTeal: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [52, 54, 58],
        fat: true,
        box: [28, 120, 116],
      }),
  },
  courierBlack: {
    to: to2,
    lods: [0, 1, 1],
    build: (out) =>
      drawCafeModels6(out, {
        frame: [60, 34, 34],
        fat: true,
        box: [36, 38, 42],
        basket: true,
      }),
  },
};
function drawCafeModels(out, x, z, yaw, a, tint) {
  const out2 = out.at(x, 0, z, yaw);
  const out3 = out2.use({
    surface: 'steel.painted',
    tint: a === 'cane' ? [150, 112, 70] : tint,
    wear: 0.4,
  });
  if (out.lod === 2) {
    out2
      .use({
        surface: 'cloth',
        tint,
      })
      .box(0, 0.42, 0, 0.42, 0.05, 0.42);
    out2
      .use({
        surface: 'cloth',
        tint,
      })
      .box(0, 0.47, -0.2, 0.42, 0.4, 0.04);
    return;
  }
  const radius = 0.012;
  const sides = out.lod ? 4 : 5;
  for (const e of [-1, 1]) {
    out3.tube(
      [
        [e * 0.2, 0, 0.21],
        [e * 0.18, 0.45, 0.17],
      ],
      radius,
      sides,
    );
    out3.tube(
      [
        [e * 0.2, 0, -0.24],
        [e * 0.18, 0.45, -0.18],
        [e * 0.19, 0.86, -0.26],
      ],
      radius,
      sides,
    );
  }
  if (out.lod === 0) {
    out3.tube(
      [
        [-0.19, 0.2, 0.19],
        [0.19, 0.2, 0.19],
      ],
      0.008,
      4,
    );
    out3.tube(
      [
        [-0.19, 0.2, -0.21],
        [0.19, 0.2, -0.21],
      ],
      0.008,
      4,
    );
  }
  if (a === 'cane') {
    const out = out2.use({
      surface: 'cloth',
      tint,
      wear: 0.3,
    });
    out.prism(roundedRectangle(0.42, 0.4, 0.08), 0.44, 0.465, {
      bottom: true,
    });
    out.at(0, 0.6, -0.215).turn(0, 0.19).box(0, 0, 0, 0.4, 0.27, 0.016);
    const out4 = out2
      .upTo(0)
      ?.at(0, 0.6, -0.215)
      .turn(0, 0.19)
      .use({
        surface: 'cloth',
        tint: [236, 230, 214],
      });
    for (let i = 0; out4 && i < 4; i++) {
      out4.box(0, 0.03 + i * 0.06, 0, 0.4, 0.022, 0.0185, ['left', 'right', 'top', 'bottom']);
    }
    out3.tube(
      [
        [-0.19, 0.86, -0.26],
        [-0.1, 0.9, -0.265],
        [0.1, 0.9, -0.265],
        [0.19, 0.86, -0.26],
      ],
      radius,
      sides,
    );
  } else {
    for (let i = 0; i < (out.lod ? 1 : 5); i++) {
      out3.box(0, 0.445, out.lod ? 0 : -0.15 + i * 0.078, 0.4, 0.014, out.lod ? 0.38 : 0.055);
    }
    for (let i = 0; i < 3; i++) {
      out3
        .at(0, 0.58 + i * 0.1, -0.205 - i * 0.018)
        .turn(0, 0.19)
        .box(0, 0, 0, 0.38, 0.055, 0.012);
    }
  }
}
function drawCafeModels2(out, x, z, tint, i = true) {
  const out2 = out.at(x, 0, z);
  const out3 = out2.use({
    surface: 'iron.painted',
    tint: grey(34),
    wear: 0.4,
  });
  out3.tube(
    [
      [0, 0.03, 0],
      [0, 0.72, 0],
    ],
    0.028,
    7,
  );
  out3.box(0, 0, 0, 0.46, 0.03, 0.05);
  out3.box(0, 0, 0, 0.05, 0.03, 0.46);
  const out4 = out2.use({
    surface: 'stone.marble',
    tint,
    wear: 0.2,
  });
  if (i) {
    out4.lathe(
      0,
      0.72,
      0,
      [
        [0, 0],
        [0.31, 0],
        [0.32, 0.012],
        [0.31, 0.025],
        [0, 0.026],
      ],
      18,
    );
  } else {
    out4.box(0, 0.72, 0, 0.62, 0.025, 0.62);
  }
  const out5 = out2.upTo(0);
  if (!out5) {
    return;
  }
  const out6 = out5.use({
    surface: 'paint.gloss',
    tint: [238, 238, 232],
    wear: 0.05,
  });
  for (const [x, z] of [
    [0.12, 0.1],
    [-0.13, -0.08],
  ]) {
    out6.lathe(
      x,
      0.746,
      z,
      [
        [0, 0.002],
        [0.062, 0.004],
        [0.075, 0.014],
        [0.06, 0.008],
        [0, 0.006],
      ],
      10,
    );
    out6.lathe(
      x,
      0.752,
      z,
      [
        [0.02, 0],
        [0.036, 0.05],
        [0.033, 0.05],
        [0, 0.04],
      ],
      9,
    );
  }
  out5.use('chrome').box(0, 0.746, -0.14, 0.1, 0.07, 0.05);
  out5
    .use({
      surface: 'paint.matt',
      tint: [60, 34, 30],
      wear: 0.2,
    })
    .at(-0.1, 0.748, 0.15, 0.4)
    .box(0, 0, 0, 0.14, 0.006, 0.2);
}
function drawCafeModels3(out, t, tint, i) {
  drawCafeModels2(out, 0, 0, t === 'cane' ? [255, 255, 255] : [150, 150, 150], t === 'cane');
  drawCafeModels(out, -0.62, 0.02, Math.PI / 2 - 0.1 + Math.PI, t, tint);
  drawCafeModels(out, 0.64, -0.03, -Math.PI / 2 + 0.16 + Math.PI, t, tint);
  if (i) {
    drawCafe2(out, 0, 0, 1.2, 2.45, i, {
      valance: 0.16,
    });
  }
}
function drawCafeModels4(out, tint) {
  for (const n of [1, -1]) {
    const out2 = out.at(0, 0, n * 0.24, n > 0 ? 0 : Math.PI).turn(0, 0.24);
    out2
      .use({
        surface: 'wood.painted',
        tint,
        wear: 0.5,
      })
      .box(0, 0, 0, 0.6, 0.98, 0.025);
    const out3 = out2.upTo(1);
    if (!out3) {
      continue;
    }
    out3
      .use({
        surface: 'paint.matt',
        tint: [36, 38, 40],
        wear: 0.4,
      })
      .box(0, 0.16, 0.0125, 0.5, 0.76, 0.004, ['back']);
    const out4 = out3.upTo(0);
    if (out4) {
      out4.sign(0, 0.54, 0.0168, 0.47, 0.71, {
        art: 'menu.chalk',
        board: null,
      });
    }
  }
}
function drawCafeModels5(out, tint, n, width = 5.2) {
  const depth = 2.1;
  const out2 = out.use({
    surface: 'wood.painted',
    tint,
    wear: 0.62,
  });
  out
    .use({
      surface: 'wood.weathered',
      wear: 0.5,
    })
    .box(0, 0, 0, width, 0.15, depth, ['bottom']);
  const fn = (x, z, width, depth) => {
    out2.box(x, 0.15, z, width, 0.82, depth, ['bottom']);
    out
      .use({
        surface: 'wood.planks',
        wear: 0.3,
      })
      .box(x, 0.97, z, width + 0.04, 0.035, depth + 0.04);
  };
  fn(0, -0.93, width, 0.24);
  fn(-width / 2 + 0.1, 0.1, 0.2, 1.7000000000000002);
  fn(width / 2 - 0.1, 0.1, 0.2, 1.7000000000000002);
  const out3 = out.upTo(1);
  const out4 = out.upTo(0)?.use({
    surface: 'wood.painted',
    tint: [tint[0] * 0.82, tint[1] * 0.82, tint[2] * 0.82],
    wear: 0.7,
  });
  if (out4) {
    for (let x = -width / 2 + 0.12; x < width / 2; x += 0.24) {
      out4.box(x, 0.17, -2.1 / 2 - 0.004, 0.012, 0.78, 0.012, ['front', 'bottom', 'top']);
    }
    for (const e of [-1, 1]) {
      for (let z = -2.1 / 2 + 0.2; z < depth / 2 - 0.35; z += 0.24) {
        out4.box(e * (width / 2 + 0.004), 0.17, z, 0.012, 0.78, 0.012, ['bottom', 'top']);
      }
    }
    for (const t of [-1, 1]) {
      out
        .at(t * (width / 2 + 0.012), 0, -0.89, (-t * Math.PI) / 2)
        .use({
          surface: 'plastic',
          tint: [236, 196, 40],
          gloss: 0.3,
        })
        .box(0, 0.3, 0, 0.1, 0.6, 0.006, ['back']);
    }
  }
  if (n) {
    for (const x of [-width / 2 + 0.08, 0, width / 2 - 0.08]) {
      for (const z of [-2.1 / 2 + 0.08, depth / 2 - 0.08]) {
        out2.box(x, 0.15, z, 0.09, 2.35, 0.09, ['bottom', 'top']);
      }
    }
    for (const z of [-2.1 / 2 + 0.08, depth / 2 - 0.08]) {
      out2.box(0, 2.36, z, width, 0.14, 0.05);
    }
    out
      .at(0, 2.5, 0)
      .turn(0, -0.07)
      .use({
        surface: 'roof.tar',
        wear: 0.5,
      })
      .box(0, 0.04, 0, width + 0.3, 0.05, 2.4);
    for (let x = -width / 2 + 0.4; out3 && x < width / 2; x += 0.6) {
      out3
        .use({
          surface: 'wood.planks',
        })
        .box(x, 2.42, 0, 0.045, 0.09, depth);
    }
    const out4 = out.upTo(0);
    for (let i = 0; out4 && i < 12; i++) {
      out4.lamp(
        -width / 2 + 0.3 + (i * (width - 0.6)) / 11,
        2.28 - 0.06 * Math.sin((i % 4) * 1.05),
        depth / 2 - 0.14,
        0.028,
        [255, 206, 130],
        0.8,
      );
    }
  }
  for (const x of [-1.6, 0, 1.6]) {
    drawCafeModels2(out.at(x, 0.15, -0.1), 0, 0, [220, 200, 170], false);
    drawCafeModels(out.at(x, 0.15, -0.1), -0.55, 0, -Math.PI / 2, 'metal', grey(44));
    drawCafeModels(out.at(x, 0.15, -0.1), 0.55, 0, Math.PI / 2, 'metal', grey(44));
  }
  for (const x of [-width / 2 + 0.05, width / 2 - 0.05]) {
    out
      .upTo(1)
      ?.use({
        surface: 'plastic',
        tint: [240, 180, 30],
        gloss: 0.3,
      })
      .box(x, 0.25, -2.1 / 2 - 0.005, 0.08, 0.6, 0.012);
  }
}
function doCafeModels(edge, tint, n) {
  const out = edge.use({
    surface: n ? 'zinc' : 'terracotta',
    tint,
    wear: 0.4,
  });
  if (n) {
    out.prism(roundedRectangle(0.4, 0.4, 0.02), 0, 0.49, {
      top: false,
    });
    out.prism(roundedRectangle(0.44, 0.44, 0.02), 0.44, 0.49, {
      holes: [roundedRectangle(0.36, 0.36, 0.02)],
    });
  } else {
    out.lathe(
      0,
      0,
      0,
      [
        [0.15, 0],
        [0.225, 0.39],
        [0.25, 0.39],
        [0.255, 0.48000000000000004],
        [0.215, 0.48000000000000004],
        [0.21, 0.43000000000000005],
      ],
      18,
    );
  }
  edge.use('ground.mulch').box(0, 0.44, 0, 0.34, 0.012, 0.34, ['bottom']);
}
function drawCafeModels6(out, awning) {
  const n = awning.fat ? 0.3 : 0.335;
  const radius = awning.fat ? 0.034 : 0.017;
  const point = [-0.5, n + radius, 0];
  const point2 = [0.54, n + radius, 0];
  const point3 = [-0.06, 0.29, 0];
  const point4 = [-0.23, 0.74, 0];
  const l = [0.37, 0.8, 0];
  const point5 = [0.405, 0.66, 0];
  const out2 = out.use({
    surface: 'steel.painted',
    tint: awning.frame,
    wear: 0.5,
  });
  const out3 = out.use({
    surface: 'plastic',
    tint: grey(30),
    wear: 0.5,
  });
  const p = out.lod > 0;
  const m = p ? 14 : 22;
  const sides = p ? 3 : 6;
  for (const point3 of [point, point2]) {
    out
      .use({
        surface: 'rubber',
        wear: 0.6,
      })
      .tube(listCafeModels(point3[0], point3[1], n, m), radius, p ? 4 : 6);
    const out2 = out.upTo(0);
    if (out2) {
      out2.use('steel.brushed').tube(listCafeModels(point3[0], point3[1], n - radius - 0.008, 22), 0.008, 4);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        out2.use('steel.brushed').tube(
          [
            [point3[0], point3[1], (i % 2 ? 1 : -1) * 0.025],
            [point3[0] + Math.sin(a) * (n - radius), point3[1] + Math.cos(a) * (n - radius), 0],
          ],
          0.0024,
          3,
        );
      }
      out2
        .use('steel.brushed')
        .turn(0, Math.PI / 2)
        .lathe(
          point3[0],
          -0.045,
          -point3[1],
          [
            [0.02, 0],
            [0.02, 0.09],
          ],
          6,
        );
    }
  }
  const radius2 = awning.fat ? 0.026 : 0.016;
  out2.tube([point3, point4, [-0.25, 0.8, 0]], radius2, sides);
  out2.tube([point3, point5], radius2 * 1.15, sides);
  out2.tube([awning.fat ? [-0.16, 0.55, 0] : point4, awning.fat ? point5 : l], radius2, sides);
  out2.tube([l, point5], radius2 * 1.2, sides);
  for (const e of [-1, 1]) {
    out2.tube(
      [
        [point3[0], point3[1], e * 0.02],
        [point[0], point[1], e * 0.05],
      ],
      0.01,
      sides > 3 ? 4 : 3,
    );
    out2.tube(
      [
        [point4[0], point4[1], e * 0.012],
        [point[0], point[1], e * 0.05],
      ],
      0.009,
      sides > 3 ? 4 : 3,
    );
    out2.tube(
      [
        [point5[0], point5[1], e * 0.03],
        [0.46, 0.5, e * 0.045],
        [point2[0], point2[1], e * 0.045],
      ],
      0.011,
      sides > 3 ? 4 : 3,
    );
  }
  out.use('steel.brushed').tube(
    [
      [-0.25, 0.8, 0],
      [-0.275, 0.9, 0],
    ],
    0.013,
    4,
  );
  out3.at(-0.29, 0.9, 0).prism(
    [
      [-0.14, 0.07],
      [0.02, 0.035],
      [0.14, 0.015],
      [0.14, -0.015],
      [0.02, -0.035],
      [-0.14, -0.07],
    ],
    0,
    0.05,
    {
      bottom: true,
    },
  );
  out3.tube([l, [0.355, 0.92, 0]], 0.016, 4);
  if (awning.drop) {
    out3.tube(
      [
        [0.44, 0.8, -0.2],
        [0.5, 0.84, -0.2],
        [0.46, 0.92, -0.2],
        [0.37, 0.92, -0.18],
        [0.37, 0.92, 0.18],
        [0.46, 0.92, 0.2],
        [0.5, 0.84, 0.2],
        [0.44, 0.8, 0.2],
      ],
      0.014,
      5,
    );
  } else {
    out3.tube(
      [
        [0.27, 0.97, -0.31],
        [0.34, 0.97, -0.2],
        [0.355, 0.93, 0],
        [0.34, 0.97, 0.2],
        [0.27, 0.97, 0.31],
      ],
      0.014,
      5,
    );
  }
  const out4 = out.upTo(0);
  if (out4) {
    out4
      .use('steel.brushed')
      .turn(0, Math.PI / 2)
      .lathe(
        point3[0],
        0.03,
        -point3[1],
        [
          [0.02, 0],
          [0.09, 0.002],
          [0.09, 0.008],
          [0.02, 0.01],
        ],
        14,
      );
    for (const e of [-1, 1]) {
      out4.use('steel.brushed').tube(
        [
          [point3[0], point3[1], e * 0.06],
          [point3[0] + e * 0.13, point3[1] - e * 0.1, e * 0.08],
        ],
        0.009,
        4,
      );
      out3.box(point3[0] + e * 0.13, point3[1] - e * 0.1 - 0.01, e * 0.13, 0.09, 0.02, 0.08);
    }
    out3.tube(
      [
        [point3[0], point3[1] + 0.085, 0.038],
        [point[0], point[1] + 0.04, 0.05],
      ],
      0.004,
      3,
    );
    out3.tube(
      [
        [point3[0], point3[1] - 0.085, 0.038],
        [point[0], point[1] - 0.04, 0.05],
      ],
      0.004,
      3,
    );
    out4
      .use({
        surface: 'plastic',
        tint: [60, 60, 66],
        wear: 0.3,
      })
      .tube(
        [
          [-0.2, 0.36, 0.03],
          [-0.3, 0.3, 0.09],
          [-0.42, 0.42, 0.08],
          [-0.4, 0.6, 0.03],
        ],
        0.014,
        5,
      );
  }
  if (awning.fat) {
    out3.at(0.17, 0.42, 0).turn(0, 0, 0.79).box(0, -0.16, 0, 0.1, 0.34, 0.085);
    out3.box(-0.5, 0.74, 0, 0.4, 0.02, 0.14);
    for (const e of [-1, 1]) {
      out3.tube(
        [
          [-0.42, 0.74, e * 0.06],
          [point[0], point[1], e * 0.07],
        ],
        0.008,
        3,
      );
    }
  }
  if (awning.fat) {
    for (const t of [-1, 1]) {
      out
        .use({
          surface: 'cloth',
          tint: grey(26),
        })
        .at(0.3, 0.97, t * 0.24)
        .turn(0, Math.PI / 2)
        .lathe(
          0,
          -0.1,
          0,
          [
            [0.03, 0],
            [0.075, 0.05],
            [0.07, 0.16],
            [0.03, 0.2],
          ],
          7,
        );
    }
  }
  if (awning.box) {
    out
      .use({
        surface: 'canvas',
        tint: awning.box,
        wear: 0.5,
      })
      .box(-0.55, 0.77, 0, 0.44, 0.44, 0.46);
    const out2 = out.upTo(0);
    if (out2) {
      out2
        .use({
          surface: 'canvas',
          tint: [awning.box[0] * 0.6, awning.box[1] * 0.6, awning.box[2] * 0.6],
        })
        .box(-0.55, 1.12, 0, 0.446, 0.02, 0.466);
      out2
        .use({
          surface: 'plastic',
          tint: [206, 210, 206],
          gloss: 0.3,
        })
        .box(-0.55, 0.92, 0, 0.444, 0.025, 0.464, ['top', 'bottom']);
    }
  }
  if (awning.basket) {
    const out2 = out.use({
      surface: 'steel.painted',
      tint: grey(40),
    });
    if (out.lod) {
      out2.box(0.6, 0.74, 0, 0.28, 0.22, 0.36);
    } else {
      for (const e of [0.74, 0.81, 0.88, 0.95]) {
        out2.tube(
          [
            [0.48, e, -0.18],
            [0.74, e, -0.18],
            [0.74, e, 0.18],
            [0.48, e, 0.18],
            [0.48, e, -0.18],
          ],
          0.004,
          3,
        );
      }
      for (let i = 0; i < 12; i++) {
        const n = i / 12;
        const point =
          n < 0.25
            ? [0.48 + n * 1.04, 0, -0.18]
            : n < 0.5
              ? [0.74, 0, -0.18 + (n - 0.25) * 1.44]
              : n < 0.75
                ? [0.74 - (n - 0.5) * 1.04, 0, 0.18]
                : [0.48, 0, 0.18 - (n - 0.75) * 1.44];
        out2.tube(
          [
            [point[0], 0.74, point[2]],
            [point[0], 0.95, point[2]],
          ],
          0.003,
          3,
        );
      }
      out2.box(0.61, 0.735, 0, 0.26, 0.006, 0.36);
    }
  }
}
