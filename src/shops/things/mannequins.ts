// @ts-nocheck
import { drawFigure, loft, pose, slab } from '../../places/live/figure.ts';
import { drawQuad } from '../../buildings/quads.ts';

export const mannequinsList = [
  {
    body: [214, 206, 194],
    top: [222, 216, 204],
    coat: [150, 122, 90],
    legs: [40, 40, 46],
    long: 0.56,
    scarf: [104, 44, 44],
  },
  {
    body: [34, 33, 34],
    top: [30, 30, 33],
    skirt: [96, 36, 42],
    long: 0.5,
  },
  {
    body: [214, 206, 194],
    top: [62, 72, 96],
    legs: [150, 138, 116],
  },
  {
    body: [196, 186, 174],
    top: [210, 206, 196],
    coat: [48, 51, 59],
    legs: [48, 51, 59],
    long: 0.78,
  },
  {
    body: [34, 33, 34],
    top: [150, 130, 92],
    skirt: [150, 130, 92],
    long: 0.36,
    hat: [58, 49, 42],
  },
  {
    body: [206, 200, 192],
    top: [92, 102, 82],
    legs: [58, 68, 90],
    scarf: [186, 170, 140],
  },
  {
    body: [214, 206, 194],
    top: [226, 222, 214],
    skirt: [228, 224, 216],
    long: 0.06,
    wide: 1.9,
  },
  {
    body: [34, 33, 34],
    top: [134, 62, 48],
    legs: [32, 32, 34],
    coat: [72, 64, 58],
    long: 0.72,
    wide: 1.1,
  },
  {
    body: [220, 214, 206],
    top: [38, 40, 44],
    legs: [38, 40, 44],
    coat: [108, 106, 102],
    long: 0.44,
  },
  {
    body: [34, 33, 34],
    top: [196, 184, 164],
    legs: [92, 74, 56],
    hat: [90, 74, 56],
  },
  {
    body: [206, 200, 192],
    top: [112, 124, 140],
    skirt: [52, 56, 66],
    long: 0.62,
  },
  {
    body: [214, 206, 194],
    top: [170, 158, 150],
    coat: [70, 78, 62],
    legs: [44, 42, 40],
    long: 0.68,
    scarf: [160, 120, 60],
  },
];
const mannequinsList2 = [
  [40, 44, 56],
  [190, 176, 150],
  [120, 44, 44],
  [226, 222, 212],
  [70, 86, 74],
  [150, 120, 86],
  [30, 30, 32],
  [96, 112, 140],
  [196, 150, 70],
  [170, 120, 130],
];
export function drawMannequins(out, t, random) {
  const r = out.lod === 0 ? 14 : 7;
  const pen = out
    .use({
      surface: 'plastic',
      tint: t.body,
      wear: 0,
      gloss: 0.2,
    })
    .pen('solid', {
      shadow: 'near',
    });
  const pen2 = out
    .use({
      surface: 'cloth',
      wear: 0.05,
    })
    .pen('solid', {
      shadow: 'near',
    });
  const x = random.between(-0.02, 0.02);
  if (out.lod === 0) {
    out
      .use({
        surface: 'steel.brushed',
      })
      .lathe(
        0,
        0,
        -0.03,
        [
          [0.16, 0],
          [0.16, 0.008],
          [0.012, 0.012],
          [0.012, 0.2],
        ],
        16,
      );
  }
  for (const n of [-1, 1]) {
    const z = n * 0.05;
    const s = t.legs ? 0.016 : 0;
    const pen3 = t.legs ? pen2 : pen;
    if (t.legs) {
      pen3.tint(...t.legs);
    }
    loft(
      pen3,
      [
        pose(0.09, 0.042 + s * 1.8, 0.05 + s * 1.6, n * 0.075, z),
        pose(0.3, 0.047 + s * 1.4, 0.052 + s, n * 0.078, z * 0.8 - 0.01),
        pose(0.5, 0.05 + s, 0.055 + s, n * 0.08, z * 0.6 + 0.01),
        pose(0.74, 0.072 + s * 0.6, 0.08 + s * 0.6, n * 0.082, z * 0.3),
        pose(0.92, 0.088, 0.1, n * 0.08, 0),
      ],
      Math.max(6, r - 4),
    );
    if (out.lod === 0) {
      loft(
        out
          .use({
            surface: 'paint.gloss',
            tint: [34, 28, 26],
          })
          .pen('solid', {
            shadow: 'none',
          }),
        [
          pose(0.015, 0.04, 0.12, n * 0.075, z + 0.04, 0.8),
          pose(0.06, 0.04, 0.11, n * 0.075, z + 0.03, 0.9),
          pose(0.11, 0.036, 0.05, n * 0.075, z),
        ],
        8,
        {
          top: true,
        },
      );
    }
  }
  const fn = (e, long) => [
    pose(long, 0.165 + e, 0.115 + e, 0, 0),
    pose(1, 0.155 + e, 0.11 + e),
    pose(1.12, 0.128 + e, 0.095 + e, x),
    pose(1.28, 0.155 + e, 0.118 + e, x, 0.012),
    pose(1.4, 0.175 + e, 0.105 + e, x),
    pose(1.47, 0.15 + e, 0.08 + e, x, -0.01),
    pose(1.51, 0.062 + e * 0.6, 0.06 + e * 0.6, x, -0.01),
  ];
  pen2.tint(...t.top);
  loft(pen2, fn(0.008, 0.88), r);
  if (t.skirt) {
    const wide = t.wide ?? 1;
    pen2.tint(...t.skirt);
    loft(
      pen2,
      [
        pose(t.long ?? 0.5, 0.2 * wide, 0.17 * wide),
        pose(((t.long ?? 0.5) + 1) / 2, 0.185 * (0.5 + wide / 2), 0.15 * (0.5 + wide / 2)),
        pose(1, 0.168, 0.122),
        pose(1.12, 0.14, 0.108, x),
      ],
      r + 4,
      {},
      0.06,
    );
  }
  if (t.coat) {
    pen2.tint(...t.coat);
    const from = fn(0.026, t.long ?? 0.7);
    from[0] = pose(t.long ?? 0.7, 0.205, 0.16);
    loft(pen2, from, r + 2, {}, 0.03);
    if (out.lod === 0) {
      pen2.tint(...t.top);
      drawQuad(
        pen2,
        [-0.012 + x, 1.05, 0.139],
        [0.012 + x, 1.05, 0.139],
        [0.055 + x, 1.43, 0.132],
        [-0.055 + x, 1.43, 0.132],
      );
      pen2.tint(t.coat[0] * 0.8, t.coat[1] * 0.8, t.coat[2] * 0.8);
      for (const e of [-1, 1]) {
        drawQuad(
          pen2,
          [e * 0.014 + x - 0.004, 1.08, 0.144],
          [e * 0.014 + x + 0.004, 1.08, 0.144],
          [e * 0.075 + x + 0.02, 1.4, 0.138],
          [e * 0.075 + x - 0.02, 1.4, 0.138],
        );
      }
    }
  }
  for (const o of [-1, 1]) {
    const pen3 = pen2;
    const coat = t.coat ?? t.top;
    const x = o * (0.205 + (t.coat ? 0.02 : 0));
    const u = random.between(0, 0.1);
    pen3.tint(...coat);
    loft(
      pen3,
      [
        pose(0.86, 0.036, 0.04, x * 1.16, 0.03 + u),
        pose(1.12, 0.043, 0.047, x * 1.12, -0.01 + u * 0.2),
        pose(1.36, 0.054, 0.06, x, -0.01),
        pose(1.455, 0.045, 0.05, x * 0.88, -0.01),
      ],
      Math.max(6, r - 6),
      {
        top: true,
      },
    );
    if (out.lod === 0) {
      loft(
        pen,
        [
          pose(0.72, 0.012, 0.03, x * 1.17, 0.055 + u),
          pose(0.79, 0.02, 0.038, x * 1.17, 0.045 + u),
          pose(0.87, 0.022, 0.026, x * 1.16, 0.03 + u),
        ],
        6,
      );
    }
  }
  loft(
    pen,
    [
      pose(1.49, 0.052, 0.054, x, -0.01),
      pose(1.57, 0.046, 0.05, x, 0),
      pose(1.6, 0.056, 0.066, x, 0.015),
      pose(1.68, 0.073, 0.092, x, 0.018),
      pose(1.76, 0.07, 0.09, x, 0.01),
      pose(1.81, 0.038, 0.05, x, 0),
    ],
    Math.max(7, r - 3),
    {
      top: true,
    },
  );
  if (t.scarf) {
    pen2.tint(...t.scarf);
    loft(
      pen2,
      [pose(1.45, 0.1, 0.1, x, 0.005), pose(1.5, 0.105, 0.105, x, 0.01), pose(1.55, 0.08, 0.085, x, 0.005)],
      r,
    );
    if (out.lod === 0) {
      slab(pen2, 0.045 + x, 1.1, 0.155, 0.075, 0.37, 0.02);
    }
  }
  if (t.hat) {
    pen2.tint(...t.hat);
    loft(
      pen2,
      [
        pose(1.745, 0.17, 0.18, x, 0.01),
        pose(1.755, 0.1, 0.115, x, 0.01),
        pose(1.86, 0.085, 0.1, x, 0.005),
        pose(1.875, 0.05, 0.06, x, 0),
      ],
      r,
      {
        top: true,
      },
    );
  }
}
export function drawMannequins2(out, random, n = false) {
  const out2 = out.use({
    surface: 'steel.brushed',
  });
  const i = 0.65;
  for (const e of [-0.65, i]) {
    out2.tube(
      [
        [e, 0, 0],
        [e, 1.58, 0],
      ],
      0.014,
      6,
    );
  }
  out2.tube(
    [
      [-0.65, 1.56, 0],
      [i, 1.56, 0],
    ],
    0.014,
    6,
  );
  const a = out.lod === 0 ? 17 : 6;
  const pen = out
    .use({
      surface: n ? 'plastic' : 'cloth',
      wear: 0,
      gloss: n ? 0.7 : 0,
    })
    .pen('solid', {
      shadow: 'none',
    });
  for (let i2 = 0; i2 < a; i2++) {
    const choose = n
      ? random.choose([
          [236, 238, 242],
          [206, 214, 226],
          [230, 230, 236],
          [120, 128, 146],
        ])
      : random.choose(mannequinsList2);
    const x = -0.65 + 0.06 + ((2 * i - 0.12) * i2) / (a - 1);
    const l = random.between(0.62, n ? 1.25 : 1.05);
    const rx = out.lod === 0 ? 0.022 : 0.07;
    pen.tint(...choose);
    loft(
      pen,
      [
        pose(1.52 - l, rx, 0.2, x, 0, 0.7),
        pose(1.52 - l * 0.4, rx * 0.9, 0.21, x, 0, 0.7),
        pose(1.43, rx * 0.9, 0.21, x, 0, 0.7),
        pose(1.5, rx * 0.6, 0.05, x, 0),
      ],
      8,
      {
        top: true,
      },
    );
  }
}
export function draw(out, random) {
  const pen = out
    .use({
      surface: 'wood.varnished',
      wear: 0.15,
    })
    .pen('solid', {
      shadow: 'near',
    });
  slab(pen, 0, 0.68, 0, 1.15, 0.05, 0.5);
  for (const x of [-0.52, 0.52]) {
    for (const z of [-0.2, 0.2]) {
      slab(pen, x, 0, z, 0.05, 0.68, 0.05);
    }
  }
  const pen2 = out
    .use({
      surface: 'cloth',
      wear: 0,
    })
    .pen('solid', {
      shadow: 'none',
    });
  for (let i = 0; i < 4; i++) {
    const choose = random.choose(mannequinsList2);
    let long = 0.73;
    for (let i2 = 0, s = 3 + random.whole(6); i2 < (out.lod === 0 ? s : 1); i2++) {
      const o = random.between(0.75, 1.05);
      const foot = out.lod === 0 ? 0.032 : 0.032 * s;
      pen2.tint(choose[0] * o, choose[1] * o, choose[2] * o);
      slab(pen2, -0.42 + i * 0.28 + random.between(-0.008, 0.008), long, 0.02, 0.23, foot, 0.3);
      long += foot + 0.002;
    }
  }
}
export function draw2(out, random) {
  const n = out.lod === 0 ? 11 : 6;
  const pen = out
    .use({
      surface: 'cloth',
      wear: 0,
    })
    .pen('solid', {
      shadow: 'none',
    });
  for (let i = 0; i < n; i++) {
    const choose = random.choose([...mannequinsList2, [196, 40, 50], [40, 120, 130], [230, 190, 70]]);
    const x = -0.5 + (i + 0.5) / n;
    const long = random.between(0.95, 1.35);
    pen.tint(...choose);
    loft(
      pen,
      [pose(0, 0.045, 0.075, x, random.between(-0.02, 0.04), 0.6), pose(long, 0.045, 0.075, x, -0.06, 0.6)],
      out.lod === 0 ? 8 : 4,
      {
        top: true,
      },
    );
  }
}
export function draw3(out, random) {
  const pen = out
    .use({
      surface: 'cloth',
      wear: 0,
    })
    .pen('solid', {
      shadow: 'none',
    });
  for (let i = 0; i < 3; i++) {
    for (let i2 = 0; i2 < 3; i2++) {
      const choose = random.choose([
        [244, 244, 240],
        [30, 30, 34],
        [32, 54, 110],
        [196, 40, 44],
        [150, 152, 156],
        [240, 200, 60],
        [90, 150, 120],
      ]);
      const o = (i2 - 1) * 0.4;
      const s = 0.45 + i * 0.56;
      const c = random.between(-0.01, 0.01);
      pen.tint(...choose);
      drawQuad(pen, [o - 0.16, s, c], [o + 0.16, s, c], [o + 0.15, s + 0.48, c], [o - 0.15, s + 0.48, c]);
      for (const e of [-1, 1]) {
        const list = [o + e * 0.15, s + 0.3, c + 0.001];
        const list2 = [o + e * 0.22, s + 0.27, c + 0.001];
        const list3 = [o + e * 0.23, s + 0.4, c + 0.001];
        const list4 = [o + e * 0.14, s + 0.48, c + 0.001];
        if (e > 0) {
          drawQuad(pen, list, list2, list3, list4);
        } else {
          drawQuad(pen, list2, list, list4, list3);
        }
      }
      if (out.lod > 0) {
        continue;
      }
      const l = choose[0] + choose[1] + choose[2] > 480;
      pen.tint(...(l ? [24, 24, 28] : [244, 244, 240]));
      for (let i = 0; i < 2; i++) {
        for (let i2 = 0; i2 < 3; i2++) {
          const r = o - 0.09 + i2 * 0.062;
          const long = s + 0.22 + i * 0.085;
          if (i === 1 && i2 === 1) {
            pen.tint(206, 30, 40);
            drawFigure(pen, r + 0.025, long, c + 0.004, 0.03, 6, 0.1);
            drawQuad(
              pen,
              [r - 0.002, long + 0.03, c + 0.006],
              [r + 0.025, long - 0.002, c + 0.006],
              [r + 0.052, long + 0.03, c + 0.006],
              [r + 0.025, long + 0.055, c + 0.006],
            );
            pen.tint(...(l ? [24, 24, 28] : [244, 244, 240]));
          } else {
            drawQuad(
              pen,
              [r, long, c + 0.004],
              [r + 0.05, long, c + 0.004],
              [r + 0.05, long + 0.065, c + 0.004],
              [r, long + 0.065, c + 0.004],
            );
          }
        }
      }
    }
  }
}
