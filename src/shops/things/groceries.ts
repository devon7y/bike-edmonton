// @ts-nocheck
import { drawFigure, drawFigure2, loft, pose, slab } from '../../places/live/figure.ts';
import { drawQuad, wallQuad } from '../../buildings/quads.ts';

const groceriesTable = {
  surface: 'plastic',
  wear: 0,
  gloss: 0.15,
};
const groceriesTable2 = {
  apples: {
    size: 0.04,
    colours: [
      [176, 32, 30],
      [200, 60, 40],
      [150, 24, 30],
    ],
  },
  oranges: {
    size: 0.042,
    colours: [
      [236, 134, 30],
      [242, 150, 40],
      [226, 120, 24],
    ],
  },
  lemons: {
    size: 0.034,
    colours: [
      [240, 208, 60],
      [234, 196, 44],
    ],
  },
  pears: {
    size: 0.042,
    colours: [
      [186, 190, 84],
      [200, 186, 90],
      [170, 176, 70],
    ],
  },
  tomatoes: {
    size: 0.037,
    colours: [
      [206, 46, 30],
      [214, 62, 34],
    ],
  },
  limes: {
    size: 0.03,
    colours: [
      [96, 140, 44],
      [110, 152, 52],
    ],
  },
  avocados: {
    size: 0.042,
    colours: [
      [52, 60, 36],
      [64, 76, 42],
      [40, 44, 32],
    ],
  },
  plums: {
    size: 0.03,
    colours: [
      [72, 30, 60],
      [90, 36, 66],
      [58, 26, 52],
    ],
  },
  mangoes: {
    size: 0.05,
    colours: [
      [230, 150, 50],
      [214, 110, 50],
      [150, 160, 70],
    ],
  },
  potatoes: {
    size: 0.042,
    colours: [
      [168, 132, 90],
      [180, 146, 104],
      [150, 114, 76],
    ],
    finish: {
      surface: 'stucco',
      wear: 0.1,
    },
  },
  onions: {
    size: 0.04,
    colours: [
      [190, 130, 74],
      [204, 146, 90],
      [130, 50, 74],
    ],
  },
  peppers: {
    size: 0.045,
    colours: [
      [200, 36, 30],
      [240, 180, 40],
      [60, 120, 44],
    ],
    finish: {
      surface: 'plastic',
      wear: 0,
      gloss: 0.4,
    },
  },
  lettuce: {
    size: 0.085,
    colours: [
      [112, 158, 66],
      [134, 172, 80],
      [92, 140, 56],
    ],
    finish: {
      surface: 'cloth',
      wear: 0,
    },
    rise: 0.03,
  },
  cabbage: {
    size: 0.08,
    colours: [
      [166, 190, 130],
      [140, 168, 108],
      [110, 50, 90],
    ],
    finish: {
      surface: 'cloth',
      wear: 0,
    },
    rise: 0.03,
  },
  berries: {
    size: 0.022,
    colours: [
      [190, 24, 36],
      [44, 46, 90],
      [206, 40, 50],
    ],
    rise: 0.02,
  },
};
export const keys = Object.keys(groceriesTable2);
export function drawGroceries(out, key, random) {
  const front = groceriesTable2[key];
  const i = 0.5;
  const foot = 0.13;
  const pen = out
    .use(
      random.chance(0.5)
        ? {
            surface: 'ply',
            wear: 0.3,
          }
        : {
            surface: 'cardboard',
            wear: 0.2,
          },
    )
    .pen('solid', {
      shadow: 'near',
    });
  for (const [x, z, list, r] of [
    [0, 0.38 / 2 - 0.008, i, 0.014],
    [0, -0.182, i, 0.014],
    [-0.242, 0, 0.014, 0.35],
    [i / 2 - 0.008, 0, 0.014, 0.35],
  ]) {
    slab(pen, x, 0, z, list, foot, r, true);
  }
  drawFigure2(
    out.at(0, 0, 0),
    0.46499999999999997,
    0.345,
    0.1,
    front.rise ?? 0.05,
    front.size,
    front.colours,
    random,
    front.finish ?? groceriesTable,
  );
  if (out.lod > 0) {
    return;
  }
  const pen2 = out
    .use({
      surface: 'paint.matt',
      tint: random.choose([
        [246, 244, 236],
        [250, 226, 60],
        [250, 150, 60],
      ]),
    })
    .pen('solid', {
      shadow: 'none',
    });
  const head = 0.26;
  const l = random.between(-0.14, 0.1);
  drawQuad(pen2, [l, head, -0.06], [l + 0.11, head, -0.06], [l + 0.11, 0.34, -0.075], [l, 0.34, -0.075]);
  pen2.tint(120, 96, 70);
  wallQuad(pen2, l + 0.05, l + 0.058, foot, head, -0.062);
  pen2.tint(30, 30, 34);
  drawQuad(
    pen2,
    [l + 0.02, 0.28, -0.062],
    [l + 0.09, 0.28, -0.062],
    [l + 0.09, 0.31, -0.068],
    [l + 0.02, 0.31, -0.068],
  );
}
export function doGroceries(edge) {
  const t = 1.6;
  const pen = edge
    .use({
      surface: 'wood.weathered',
      wear: 0.5,
    })
    .pen('solid');
  const pen2 = edge
    .use({
      surface: 'cloth',
      tint: [54, 108, 58],
      wear: 0.3,
    })
    .pen('solid', {
      shadow: 'near',
    });
  pen2.shade(0.9);
  wallQuad(pen2, -1.6 / 2, t / 2, 0.12, 0.52, 0.42);
  drawQuad(pen2, [-1.6 / 2, 0.52, 0.42], [t / 2, 0.52, 0.42], [t / 2, 0.74, 0], [-1.6 / 2, 0.74, 0]);
  wallQuad(pen2, -1.6 / 2, t / 2, 0.74, 0.86, 0);
  drawQuad(pen2, [-1.6 / 2, 0.86, 0], [t / 2, 0.86, 0], [t / 2, 1.08, -0.42], [-1.6 / 2, 1.08, -0.42]);
  pen.shade(0.6);
  for (const e of [-1, 1]) {
    const r = (e * t) / 2;
    const i = [
      [r, 0, 0.42],
      [r, 0, -0.42],
      [r, 1.08, -0.42],
      [r, 0.52, 0.42],
    ];
    if (e > 0) {
      drawQuad(pen, i[0], i[1], i[2], i[3]);
    } else {
      drawQuad(pen, i[1], i[0], i[3], i[2]);
    }
  }
  pen.shade(1);
  for (const x of [-0.7, 0, 0.7]) {
    slab(pen, x, 0, 0.38, 0.05, 0.14, 0.05);
  }
}
export function drawGroceries2(out, t, random) {
  const list = 1.2;
  const i = 0.6;
  const pen = out
    .use({
      surface: 'steel.brushed',
      wear: 0.2,
    })
    .pen('solid', {
      shadow: 'none',
    });
  const long = t === 'pizza' ? 0.9 : 0.78;
  slab(pen, 0, 0, 0, list, long, i);
  if (t === 'pizza') {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.39;
      const long2 = long + (i % 2 ? 0.22 : 0.08);
      const z = i % 2 ? -0.1 : 0.08;
      const s = out.lod === 0 ? 16 : 8;
      loft(
        out
          .use({
            surface: 'steel.brushed',
          })
          .pen('solid', {
            shadow: 'none',
          }),
        [
          pose(long, 0.04, 0.04, x, z),
          pose(long2, 0.04, 0.04, x, z),
          pose(long2, 0.2, 0.2, x, z),
          pose(long2 + 0.008, 0.2, 0.2, x, z),
        ],
        s,
        {
          top: true,
        },
      );
      const out2 = out
        .use({
          surface: 'plastic',
          wear: 0,
          gloss: 0.3,
        })
        .pen('solid', {
          shadow: 'none',
        });
      out2.tint(206, 150, 84);
      loft(
        out2,
        [
          pose(long2 + 0.008, 0.185, 0.185, x, z),
          pose(long2 + 0.03, 0.18, 0.18, x, z),
          pose(long2 + 0.02, 0.16, 0.16, x, z),
        ],
        s,
      );
      out2.tint(
        ...random.choose([
          [226, 172, 84],
          [236, 208, 140],
          [206, 84, 40],
        ]),
      );
      loft(out2, [pose(long2 + 0.018, 0.162, 0.162, x, z), pose(long2 + 0.02, 0.16, 0.16, x, z)], s, {
        top: true,
      });
      if (out.lod === 0) {
        for (let i = 0; i < 16; i++) {
          const t = i * 2.4;
          const o = 0.035 * Math.sqrt(i);
          out2.tint(
            ...random.choose([
              [160, 40, 30],
              [160, 40, 30],
              [70, 110, 50],
              [240, 226, 190],
            ]),
          );
          drawFigure(out2, x + Math.sin(t) * o, long2 + 0.02, z + Math.cos(t) * o, 0.016, 5, 0.4);
        }
      }
    }
    return;
  }
  const list2 = long + 0.05;
  const pen2 = out
    .use(
      t === 'fish'
        ? {
            surface: 'plastic',
            tint: [226, 236, 242],
            gloss: 0.4,
          }
        : {
            surface: 'plastic',
            tint: [236, 236, 232],
          },
    )
    .pen('solid', {
      shadow: 'none',
    });
  drawQuad(
    pen2,
    [-0.58, long + 0.02, i / 2 - 0.02],
    [list / 2 - 0.02, long + 0.02, i / 2 - 0.02],
    [list / 2 - 0.02, long + 0.16, -0.26],
    [-0.58, long + 0.16, -0.26],
  );
  const pen3 = out
    .use({
      surface: 'plastic',
      wear: 0,
      gloss: 0.35,
    })
    .pen('solid', {
      shadow: 'none',
    });
  const fn = (e) => list2 + ((i / 2 - e) / i) * 0.12 - 0.01;
  const d = out.lod === 0;
  if (t === 'ices') {
    for (let i = 0; i < 6; i++) {
      for (let i2 = 0; i2 < 2; i2++) {
        const choose = random.choose([
          [246, 200, 210],
          [110, 68, 46],
          [250, 240, 214],
          [170, 206, 150],
          [240, 180, 80],
          [200, 60, 90],
          [180, 210, 230],
        ]);
        const x = -0.48 + i * 0.19;
        const z = 0.13 - i2 * 0.26;
        pen3.tint(200, 204, 206);
        slab(pen3, x, fn(z) - 0.02, z, 0.17, 0.05, 0.24);
        pen3.tint(...choose);
        loft(
          pen3,
          [
            pose(fn(z) + 0.03, 0.078, 0.112, x, z, 0.6),
            pose(fn(z) + 0.07, 0.06, 0.09, x, z),
            pose(fn(z) + 0.1, 0.02, 0.04, x, z),
          ],
          d ? 9 : 5,
          {
            top: true,
          },
          0.1,
        );
      }
    }
  } else if (t === 'fish') {
    for (let i = 0; i < (d ? 15 : 6); i++) {
      const choose = random.choose([
        [150, 160, 168],
        [196, 120, 96],
        [110, 120, 130],
        [206, 90, 70],
        [170, 176, 170],
      ]);
      const r = -0.5 + ((i * 0.37) % 1);
      const i2 = 0.18 - (i % 3) * 0.19;
      const a = random.between(0.1, 0.17);
      const o = fn(i2) + 0.02;
      pen3.tint(...choose);
      const list = [
        [-1, 0.012, 0.02],
        [-0.5, 0.035, 0.03],
        [0.1, 0.042, 0.034],
        [0.6, 0.02, 0.02],
        [0.8, 0.01, 0.012],
        [1, 0.045, 0.006],
      ];
      for (let i = 0; i + 1 < list.length; i++) {
        const [t, n, c] = list[i];
        const [u, d, f] = list[i + 1];
        const p = r + t * a;
        const m = r + u * a;
        drawQuad(pen3, [p, o, i2 + n], [m, o, i2 + d], [m, o + f, i2], [p, o + c, i2]);
        drawQuad(pen3, [m, o, i2 - d], [p, o, i2 - n], [p, o + c, i2], [m, o + f, i2]);
      }
    }
  } else if (t === 'bread') {
    for (let i = 0; i < (d ? 26 : 10); i++) {
      const choose = random.choose([
        [196, 132, 66],
        [172, 104, 50],
        [214, 166, 100],
        [140, 84, 44],
      ]);
      const chance = random.chance(0.4);
      const x = random.between(-0.5, 0.5);
      const z = random.between(-0.2, 0.2);
      pen3.tint(...choose).surface('paint.matt', 0.2);
      loft(
        pen3,
        [
          pose(fn(z), chance ? 0.14 : 0.06, chance ? 0.035 : 0.055, x, z),
          pose(fn(z) + 0.045, chance ? 0.13 : 0.058, chance ? 0.034 : 0.052, x, z),
          pose(fn(z) + 0.075, chance ? 0.09 : 0.035, 0.018, x, z),
        ],
        8,
        {
          top: true,
        },
      );
    }
  } else {
    for (let i = 0; i < (d ? 18 : 8); i++) {
      const choose =
        t === 'meat'
          ? random.choose([
              [166, 44, 44],
              [190, 70, 64],
              [130, 30, 34],
              [226, 170, 156],
            ])
          : random.choose([
              [220, 190, 120],
              [120, 150, 70],
              [196, 80, 50],
              [236, 226, 200],
              [90, 60, 40],
              [240, 170, 80],
            ]);
      const x = -0.5 + (i % 6) * 0.2;
      const z = 0.17 - Math.floor(i / 6) * 0.18;
      pen3.tint(...choose);
      if (t === 'deli') {
        drawGroceries3(pen3, x, fn(z), z, choose, random);
        pen3.tint(210, 214, 216);
      } else {
        loft(pen3, [pose(fn(z), 0.08, 0.07, x, z, 0.7), pose(fn(z) + 0.03, 0.075, 0.065, x, z, 0.7)], 8, {
          top: true,
        });
      }
    }
  }
  pen.tint(255, 255, 255).shade(1);
  slab(pen, 0, long + 0.46, -0.08, list, 0.02, 0.43999999999999995);
  for (const e of [-1, 1]) {
    slab(pen, e * (list / 2 - 0.01), long, -0.28, 0.02, 0.46, 0.02);
  }
}
function drawGroceries3(out, x, n, z, choose, random) {
  for (let i = 0; i < 7; i++) {
    const s = random.between(0.85, 1.1);
    out.tint(choose[0] * s, choose[1] * s, choose[2] * s);
    drawFigure(out, x + Math.sin(i * 2.4) * 0.05, n + (i > 4 ? 0.03 : 0), z + Math.cos(i * 2.4) * 0.045, 0.034, 5);
  }
}
export function draw(out, random) {
  out
    .use({
      surface: 'steel.brushed',
    })
    .tube(
      [
        [-0.5, 0, 0],
        [0.5, 0, 0],
      ],
      0.012,
      6,
    );
  const pen = out
    .use({
      surface: 'plastic',
      wear: 0,
      gloss: 0.6,
    })
    .pen('solid', {
      shadow: 'none',
    });
  const r = out.lod === 0 ? 10 : 6;
  for (let i = 0; i < 6; i++) {
    const x = -0.42 + i * 0.168;
    const o = random.between(0.92, 1.08);
    const choose = random.choose([
      [150, 62, 26],
      [168, 76, 30],
      [132, 48, 24],
    ]);
    pen.tint(...choose);
    if (i === 4) {
      pen.tint(190, 70, 40);
      slab(pen, x, -0.62, 0, 0.13, 0.5, 0.05);
      pen.tint(230, 180, 130);
      slab(pen, x, -0.62, 0.026, 0.1, 0.46, 0.006);
    } else {
      loft(
        pen,
        [
          pose(-0.52 * o, 0.015, 0.015, x, 0),
          pose(-0.46 * o, 0.05, 0.05, x, 0.01),
          pose(-0.34 * o, 0.068, 0.075, x, 0.015),
          pose(-0.22 * o, 0.05, 0.055, x, 0.008),
          pose(-0.17, 0.02, 0.022, x, 0),
          pose(-0.06, 0.016, 0.018, x, 0),
          pose(-0.03, 0.022, 0.03, x, 0.015),
          pose(0, 0.008, 0.008, x, 0),
        ],
        r,
        {
          top: true,
        },
      );
      if (out.lod === 0) {
        for (const e of [-1, 1]) {
          slab(pen, x + e * 0.045, -0.6 * o, 0.01, 0.014, 0.12, 0.014);
        }
      }
    }
  }
}
export function draw2(out, random) {
  out
    .use({
      surface: 'steel.brushed',
    })
    .tube(
      [
        [-0.5, 0, 0],
        [0.5, 0, 0],
      ],
      0.012,
      6,
    );
  const pen = out
    .use({
      surface: 'paint.matt',
      wear: 0.1,
    })
    .pen('solid', {
      shadow: 'none',
    });
  for (let i = 0; i < 9; i++) {
    const x = -0.44 + i * 0.11;
    const i2 = random.between(0.25, 0.55);
    const rx = random.between(0.025, 0.05);
    pen.tint(
      ...random.choose([
        [120, 44, 36],
        [206, 190, 170],
        [160, 84, 56],
        [90, 34, 30],
      ]),
    );
    loft(
      pen,
      [
        pose(-0.06 - i2, rx * 0.4, rx * 0.4, x, 0),
        pose(-0.03 - i2, rx, rx, x, 0),
        pose(-0.1, rx, rx, x, 0),
        pose(-0.05, rx * 0.3, rx * 0.3, x, 0),
      ],
      7,
      {},
    );
  }
}
export function drawGroceries4(out) {
  const pen = out
    .use({
      surface: 'panel.metal',
      tint: [232, 236, 238],
      wear: 0.4,
    })
    .pen('solid');
  slab(pen, 0, 0.08, 0, 1.1, 1.75, 0.72, true);
  pen.tint(60, 62, 64);
  slab(pen, 0, 0, 0, 1, 0.08, 0.6);
  pen.tint(206, 212, 216);
  for (const e of [-1, 1]) {
    wallQuad(pen, e > 0 ? 0.015 : -0.52, e > 0 ? 0.52 : -0.015, 0.2, 1.42, 0.366);
  }
  pen.tint(30, 84, 160);
  wallQuad(pen, -0.52, 0.52, 1.47, 1.79, 0.366);
  pen.tint(60, 62, 64);
  for (const e of [-1, 1]) {
    slab(pen, e * 0.07, 0.7, 0.38, 0.02, 0.26, 0.03);
  }
  out.sign(0, 1.63, 0.37, 0.6, 0.22, {
    text: 'ICE',
    letters: 'grotesk.wide',
    ink: [240, 246, 250],
    board: null,
    raised: 0.004,
  });
}
