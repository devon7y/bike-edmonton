// @ts-nocheck
import { drawFigure, loft, pose, slab } from '../../places/live/figure.ts';
import { drawQuad, wallQuad } from '../../buildings/quads.ts';

const drawEaselParts = (out, choose, random, r = 0.14) => {
  const i = random.between(1 - r, 1 + r * 0.5);
  out.tint(choose[0] * i, choose[1] * i, choose[2] * i);
};
const makeEaselParts =
  (rx, t, n = 7) =>
  (out, i, x, long, z) => {
    loft(out, [pose(long, rx, rx, x, z), pose(long + t, rx, rx, x, z)], n, {
      top: true,
    });
  };
const makeEaselParts2 = (rx, t) => (out, r, x, long, z, random) => {
  const c = t * random.between(0.92, 1.06);
  const l = rx < 0.02;
  loft(
    out,
    l
      ? [pose(long, rx, rx, x, z), pose(long + c * 0.5, rx, rx, x, z), pose(long + c, rx * 0.4, rx * 0.4, x, z)]
      : [
          pose(long, rx, rx, x, z),
          pose(long + c * 0.58, rx, rx, x, z),
          pose(long + c * 0.74, rx * 0.36, rx * 0.36, x, z),
          pose(long + c, rx * 0.34, rx * 0.34, x, z),
        ],
    l ? 4 : 6,
  );
  if (!l) {
    out.tint(232, 224, 200);
    wallQuad(out, x - rx * 0.62, x + rx * 0.62, long + c * 0.16, long + c * 0.42, z + rx * 0.93);
  }
};
const makeEaselParts3 = (list, t, n) => (pen, i, x, long, z, random) => {
  const foot = t * random.between(0.85, 1.05);
  slab(pen, x, long, z, list, foot, n);
  pen.tint(240, 236, 226);
  wallQuad(pen, x - list * 0.34, x + list * 0.34, long + foot * 0.55, long + foot * 0.75, z + n / 2 + 0.002);
};
const item = (out, t, x, long, z, random) => {
  const o = random.between(0.14, 0.2);
  loft(out, [pose(long, 0.045, 0.045, x, z), pose(long + o, 0.045, 0.045, x, z)], 7);
  out.tint(196, 160, 86);
  loft(out, [pose(long + o, 0.042, 0.042, x, z), pose(long + o + 0.025, 0.042, 0.042, x, z)], 7, {
    top: true,
  });
};
const item2 = (pen, t, x, long, i, random) => {
  const foot = random.between(0.19, 0.27);
  const list = random.between(0.022, 0.045);
  slab(pen, x, long, i - 0.02, list, foot, 0.16);
  if (random.chance(0.5)) {
    pen.tint(236, 226, 196);
    wallQuad(pen, x - list * 0.3, x + list * 0.3, long + foot * 0.55, long + foot * 0.8, i + 0.062);
  }
};
const makeEaselParts4 = (e, t) => (pen, r, i, a, o, random) => {
  const c = t * 0.22;
  const list = [i - e / 2, a, o + 0.03];
  const list2 = [i + e / 2, a, o + 0.03];
  drawQuad(pen, list, list2, [i + e / 2, a + t, o + 0.03 - c], [i - e / 2, a + t, o + 0.03 - c]);
  const choose = random.choose([
    [240, 236, 224],
    [28, 30, 36],
    [214, 64, 44],
    [236, 190, 60],
    [60, 110, 150],
  ]);
  const f = random.between(0.1, 0.4);
  const p = f + random.between(0.15, 0.4);
  pen.tint(...choose);
  const fn = (n, r) => [i + (n - 0.5) * e, a + r * t, o + 0.033 - c * r];
  drawQuad(pen, fn(0.14, f), fn(0.86, f), fn(0.86, p), fn(0.14, p));
  pen.tint(238, 232, 216);
  drawQuad(pen, fn(0.14, 0.8), fn(0.8, 0.8), fn(0.8, 0.88), fn(0.14, 0.88));
};
const item3 = (out, t, n, long, z, random) => {
  const o = random.chance(0.35) ? 0.05 : 0.012;
  for (const t of [-1, 1]) {
    const x = n + t * 0.045;
    loft(
      out,
      [
        pose(long, 0.036, 0.13, x, z, 0.8),
        pose(long + 0.025, 0.04, 0.135, x, z, 0.8),
        pose(long + 0.055 + o * 0.5, 0.034, 0.085, x, z - 0.04),
        pose(long + 0.1 + o, 0.03, 0.045, x, z - 0.085),
      ],
      7,
      {
        top: true,
      },
    );
  }
};
const item4 = (out, t, x, long, z, random) => {
  const rx = random.between(0.11, 0.17);
  const s = random.between(0.16, 0.25);
  loft(
    out,
    [
      pose(long, rx, 0.06, x, z, 0.5),
      pose(long + s * 0.6, rx * 0.97, 0.055, x, z, 0.5),
      pose(long + s, rx * 0.82, 0.018, x, z, 0.6),
    ],
    10,
    {
      top: true,
    },
  );
  const c = s * 0.45;
  let point;
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    const point2 = [x - Math.cos(a) * rx * 0.5, long + s - 0.01 + Math.sin(a) * c];
    if (point) {
      drawQuad(
        out,
        [point[0], point[1], z + 0.006],
        [point2[0], point2[1], z + 0.006],
        [point2[0], point2[1] + 0.014, z + 0.006],
        [point[0], point[1] + 0.014, z + 0.006],
      );
    }
    point = point2;
  }
};
const item5 = (out, t, x, long, z, random) => {
  const rx = random.between(0.14, 0.18);
  out.tint(120, 96, 70);
  loft(
    out,
    [pose(long, 0.05, 0.05, x, z), pose(long + 0.02, 0.012, 0.012, x, z), pose(long + 0.16, 0.012, 0.012, x, z)],
    6,
  );
  const choose = random.choose([
    [58, 48, 42],
    [190, 170, 130],
    [40, 44, 56],
    [120, 70, 46],
    [150, 150, 146],
  ]);
  drawEaselParts(out, choose, random);
  loft(
    out,
    [
      pose(long + 0.165, rx, rx, x, z),
      pose(long + 0.172, rx * 0.62, rx * 0.62, x, z),
      pose(long + 0.27, rx * 0.54, rx * 0.56, x, z),
      pose(long + 0.285, rx * 0.36, rx * 0.4, x, z),
    ],
    12,
    {
      top: true,
    },
  );
};
const item6 = (out, t, x, long, z, random) => {
  out.tint(236, 236, 232);
  loft(
    out,
    [
      pose(long, 0.05, 0.05, x, z),
      pose(long + 0.01, 0.015, 0.015, x, z),
      pose(long + 0.09, 0.015, 0.015, x, z),
      pose(long + 0.1, 0.13, 0.13, x, z),
      pose(long + 0.108, 0.13, 0.13, x, z),
    ],
    10,
    {
      top: true,
    },
  );
  const choose = random.choose([
    [246, 226, 214],
    [96, 56, 38],
    [250, 244, 226],
    [236, 176, 186],
    [222, 206, 150],
  ]);
  out.tint(...choose);
  loft(
    out,
    [
      pose(long + 0.108, 0.105, 0.105, x, z),
      pose(long + 0.19, 0.105, 0.105, x, z),
      pose(long + 0.2, 0.096, 0.096, x, z),
    ],
    12,
    {
      top: true,
    },
  );
  out.tint(196, 44, 50);
  for (let i = 0; i < 6; i++) {
    drawFigure(out, x + Math.sin(i) * 0.075, long + 0.2, z + Math.cos(i) * 0.075, 0.013, 5);
  }
};
const item7 = (out, t, x, long, z) => {
  loft(
    out,
    [pose(long, 0.03, 0.03, x, z), pose(long + 0.02, 0.1, 0.1, x, z), pose(long + 0.03, 0.105, 0.105, x, z)],
    12,
    {
      top: true,
    },
  );
  out.tint(236, 234, 226);
  loft(out, [pose(long + 0.03, 0.03, 0.03, x, z), pose(long + 0.09, 0.045, 0.045, x, z)], 8, {
    top: true,
  });
};
const item8 = (out, t, n, r, i, random) => {
  for (let i2 = 0; i2 < 3; i2++) {
    const choose = random.choose([
      [196, 132, 66],
      [214, 160, 92],
      [168, 100, 50],
    ]);
    out.tint(...choose);
    drawFigure(out, n + (i2 - 1) * 0.055, r + (i2 % 2) * 0.02, i + random.between(-0.04, 0.05), 0.045, 6, 0.8);
  }
};
const item9 = (out, t, x, long, z) => {
  out.tint(30, 30, 36);
  loft(
    out,
    [
      pose(long, 0.07, 0.045, x, z),
      pose(long + 0.07, 0.075, 0.045, x, z - 0.01),
      pose(long + 0.12, 0.03, 0.028, x, z - 0.02),
      pose(long + 0.18, 0.028, 0.026, x, z - 0.025),
    ],
    9,
    {
      top: true,
    },
  );
  out.surface('gold', 0);
  out.tint(255, 255, 255);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 2;
    drawFigure(out, x + a * 0.05, long + 0.06 + a * a * 0.07, z + 0.046 - Math.abs(a) * 0.02, 0.007, 4);
  }
  out.surface('cloth', 0.1);
};
const item10 = (out, t, x, long, z, random) => {
  if (random.chance(0.5)) {
    const rx = 0.05;
    drawFigure(out, x, long + rx * 0.9, z, rx * 1.25, 8, 1.3);
    loft(out, [pose(long, rx, rx, x, z), pose(long + rx, rx * 1.25, rx * 1.2, x, z)], 8);
    for (const a of [-1, 1]) {
      drawFigure(out, x + a * rx * 0.9, long + rx * 0.1, z + rx * 0.8, rx * 0.45, 6);
      drawFigure(out, x + a * rx * 0.75, long + rx * 2.55, z, rx * 0.4, 6);
    }
    drawFigure(out, x, long + rx * 2, z, rx * 0.95, 8, 1.1);
  } else {
    slab(out, x, long, z, 0.09, 0.09, 0.09);
    drawEaselParts(
      out,
      random.choose([
        [236, 190, 50],
        [60, 130, 90],
        [50, 100, 170],
      ]),
      random,
    );
    slab(out, x + 0.01, long + 0.09, z, 0.085, 0.085, 0.085);
  }
};
const item11 = (pen, t, x, long, z, random) => {
  if (random.chance(0.3)) {
    pen.tint(246, 196, 30);
    slab(pen, x, long + 0.015, z, 0.12, 0.035, 0.055);
    slab(pen, x - 0.008, long + 0.05, z, 0.06, 0.03, 0.05);
    return;
  }
  pen.tint(128, 170, 150);
  const o = random.between(0.8, 1.3);
  slab(pen, x, long, z, 0.05 * o, 0.05 * o, 0.05 * o);
  loft(
    pen,
    [
      pose(long + 0.05 * o, 0.026 * o, 0.02 * o, x, z),
      pose(long + 0.14 * o, 0.018 * o, 0.014 * o, x, z),
      pose(long + 0.17 * o, 0.009 * o, 0.009 * o, x, z),
      pose(long + 0.19 * o, 0.01 * o, 0.01 * o, x, z),
    ],
    6,
    {
      top: true,
    },
  );
  slab(pen, x + 0.018 * o, long + 0.14 * o, z, 0.008 * o, 0.09 * o, 0.008 * o);
};
const item12 = (pen, t, n, r, i, random) => {
  pen.tint(24, 24, 28);
  const o = 0.15;
  drawQuad(
    pen,
    [n - 0.035, r, i + 0.03],
    [n + 0.035, r, i + 0.03],
    [n + 0.035, r + o, i - 0.02],
    [n - 0.035, r + o, i - 0.02],
  );
  pen.tint(
    ...random.choose([
      [80, 150, 210],
      [220, 110, 90],
      [120, 190, 140],
    ]),
  );
  drawQuad(
    pen,
    [n - 0.03, r + 0.01, i + 0.03],
    [n + 0.03, r + 0.01, i + 0.03],
    [n + 0.03, r + o - 0.012, i - 0.014],
    [n - 0.03, r + o - 0.012, i - 0.014],
  );
};
const item13 = (pen, out, x, long, z) => {
  pen.tint(36, 36, 38);
  slab(pen, x, long, z, 0.13, 0.08, 0.05);
  slab(pen, x, long + 0.08, z, 0.045, 0.025, 0.04);
  out
    .at(x, long + 0.04, z + 0.025)
    .turn(0, -Math.PI / 2)
    .use({
      surface: 'plastic',
      tint: [28, 28, 30],
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.03, 0],
        [0.03, 0.05],
        [0.022, 0.05],
        [0.02, 0.045],
        [0, 0.044],
      ],
      10,
    );
};
const item14 = (out, t, x, long, z, random) => {
  const rx = random.between(0.07, 0.11);
  const s = random.between(0.07, 0.15);
  loft(
    out,
    [
      pose(long, rx, rx, x, z),
      pose(long + s, rx, rx, x, z),
      pose(long + s, rx * 0.95, rx * 0.95, x, z),
      pose(long + s + 0.02, 0.02, 0.02, x, z),
    ],
    10,
    {
      top: true,
    },
  );
  slab(out, x + rx + 0.05, long + s * 0.7, z, 0.12, 0.014, 0.02);
};
const item15 = (out, t, x, long, z, random) => {
  const rx = random.between(0.08, 0.13);
  const s = random.between(0.06, 0.11);
  loft(out, [pose(long, rx, rx, x, z), pose(long + s, rx, rx, x, z)], 12, {
    top: true,
  });
};
const colours = [
  [206, 48, 40],
  [236, 184, 44],
  [36, 96, 168],
  [48, 128, 72],
  [236, 232, 220],
  [226, 110, 40],
  [96, 52, 120],
  [40, 40, 46],
  [214, 120, 150],
];
const colours2 = [
  [122, 34, 34],
  [30, 58, 70],
  [206, 186, 140],
  [40, 40, 44],
  [60, 90, 62],
  [196, 106, 52],
  [226, 218, 200],
  [70, 56, 100],
  [180, 152, 60],
];
const plastic = (wear = 0, gloss = 0.3) => ({
  surface: 'plastic',
  wear,
  gloss,
});
export const easelPartsTable = {
  bottles: {
    item: makeEaselParts2(0.038, 0.32),
    step: 0.088,
    tall: 0.34,
    finish: plastic(0, 0.75),
    colours: [
      [26, 44, 26],
      [38, 20, 18],
      [60, 76, 36],
      [30, 30, 30],
      [150, 120, 60],
      [66, 24, 30],
    ],
  },
  spirits: {
    item: makeEaselParts2(0.042, 0.29),
    step: 0.1,
    tall: 0.32,
    finish: plastic(0, 0.75),
    colours: [
      [170, 96, 34],
      [206, 210, 208],
      [120, 60, 26],
      [60, 110, 90],
      [196, 160, 70],
      [40, 70, 120],
    ],
  },
  drinks: {
    item: makeEaselParts(0.033, 0.13, 7),
    step: 0.075,
    tall: 0.14,
    finish: plastic(0, 0.6),
    colours,
  },
  jars: {
    item,
    step: 0.105,
    tall: 0.23,
    finish: plastic(0, 0.6),
    colours: [
      [150, 90, 40],
      [196, 150, 70],
      [110, 60, 34],
      [120, 130, 60],
      [170, 60, 40],
      [220, 200, 150],
    ],
  },
  tins: {
    item: makeEaselParts(0.045, 0.12, 8),
    step: 0.1,
    tall: 0.13,
    finish: plastic(0, 0.4),
    colours,
  },
  packets: {
    item: makeEaselParts3(0.085, 0.2, 0.05),
    step: 0.1,
    tall: 0.22,
    finish: plastic(0, 0.35),
    colours,
  },
  boxes: {
    item: makeEaselParts3(0.13, 0.11, 0.08),
    step: 0.145,
    tall: 0.12,
    finish: plastic(0, 0.2),
    colours: [
      [236, 236, 230],
      [70, 130, 180],
      [210, 70, 60],
      [240, 200, 90],
      [90, 160, 130],
      [230, 230, 240],
    ],
  },
  sweets: {
    item: makeEaselParts3(0.1, 0.045, 0.1),
    step: 0.12,
    tall: 0.06,
    finish: plastic(0, 0.3),
    colours: [
      [80, 44, 30],
      [190, 150, 70],
      [150, 40, 50],
      [236, 226, 206],
      [40, 60, 70],
    ],
  },
  pots: {
    item: makeEaselParts(0.035, 0.09, 8),
    step: 0.09,
    tall: 0.1,
    finish: plastic(0, 0.6),
    colours: [
      [240, 238, 232],
      [214, 182, 172],
      [40, 40, 42],
      [196, 170, 110],
      [170, 196, 186],
    ],
  },
  polish: {
    item: makeEaselParts2(0.014, 0.08),
    step: 0.034,
    tall: 0.09,
    finish: plastic(0, 0.8),
    colours: [
      [196, 26, 50],
      [226, 110, 140],
      [240, 190, 196],
      [120, 20, 60],
      [90, 60, 140],
      [230, 90, 60],
      [40, 40, 60],
    ],
  },
  paint: {
    item: makeEaselParts(0.085, 0.19, 10),
    step: 0.19,
    tall: 0.2,
    finish: {
      surface: 'steel.galvanised',
    },
    colours: [
      [255, 255, 255],
      [220, 232, 250],
      [250, 230, 220],
      [230, 190, 80],
    ],
  },
  books: {
    item: item2,
    step: 0.036,
    tall: 0.27,
    finish: {
      surface: 'paint.matt',
      wear: 0.1,
    },
    colours: colours2,
  },
  covers: {
    item: makeEaselParts4(0.16, 0.23),
    step: 0.2,
    tall: 0.24,
    finish: {
      surface: 'paint.gloss',
      wear: 0,
    },
    colours: colours2,
  },
  papers: {
    item: makeEaselParts4(0.21, 0.28),
    step: 0.235,
    tall: 0.29,
    finish: {
      surface: 'paint.gloss',
      wear: 0,
    },
    colours,
  },
  records: {
    item: makeEaselParts4(0.31, 0.31),
    step: 0.34,
    tall: 0.32,
    finish: {
      surface: 'paint.gloss',
      wear: 0,
    },
    colours: [...colours2, ...colours],
  },
  shoes: {
    item: item3,
    step: 0.26,
    tall: 0.17,
    finish: {
      surface: 'paint.gloss',
      wear: 0.05,
    },
    colours: [
      [30, 28, 28],
      [120, 72, 42],
      [232, 230, 224],
      [150, 36, 34],
      [60, 66, 84],
      [190, 160, 116],
    ],
  },
  bags: {
    item: item4,
    step: 0.4,
    tall: 0.38,
    finish: {
      surface: 'paint.gloss',
      wear: 0.05,
      gloss: -0.2,
    },
    colours: [
      [34, 30, 30],
      [150, 92, 52],
      [120, 28, 34],
      [206, 186, 156],
      [44, 62, 60],
      [70, 76, 96],
    ],
  },
  hats: {
    item: item5,
    step: 0.4,
    tall: 0.3,
    finish: {
      surface: 'cloth',
      wear: 0.05,
    },
    colours: [[120, 96, 70]],
  },
  cakes: {
    item: item6,
    step: 0.3,
    tall: 0.23,
    finish: plastic(0, 0),
    colours: [[240, 230, 220]],
  },
  pastries: {
    item: item8,
    step: 0.2,
    tall: 0.08,
    finish: plastic(0, 0.1),
    colours: [[200, 140, 70]],
  },
  china: {
    item: item7,
    step: 0.24,
    tall: 0.1,
    finish: plastic(0, 0.6),
    colours: [
      [226, 232, 236],
      [60, 96, 140],
      [236, 226, 200],
      [150, 180, 170],
    ],
  },
  jewels: {
    item: item9,
    step: 0.19,
    tall: 0.19,
    finish: {
      surface: 'cloth',
      wear: 0.1,
    },
    colours: [[30, 30, 36]],
  },
  toys: {
    item: item10,
    step: 0.2,
    tall: 0.2,
    finish: plastic(0, 0.1),
    colours: [
      [176, 116, 66],
      [214, 60, 50],
      [230, 200, 150],
      [70, 130, 180],
      [240, 150, 170],
    ],
  },
  souvenirs: {
    item: item11,
    step: 0.12,
    tall: 0.2,
    finish: plastic(0, 0.3),
    colours: [[128, 170, 150]],
  },
  phones: {
    item: item12,
    step: 0.11,
    tall: 0.15,
    finish: plastic(0, 0.8),
    colours: [[24, 24, 28]],
  },
  cameras: {
    item: item13,
    step: 0.2,
    tall: 0.12,
    finish: plastic(0, 0.3),
    colours: [[36, 36, 38]],
  },
  pans: {
    item: item14,
    step: 0.32,
    tall: 0.18,
    finish: {
      surface: 'steel.brushed',
      wear: 0.1,
    },
    colours: [
      [255, 255, 255],
      [240, 170, 130],
      [120, 120, 124],
    ],
  },
  cheese: {
    item: item15,
    step: 0.26,
    tall: 0.12,
    finish: plastic(0, 0.1),
    colours: [
      [226, 186, 96],
      [240, 226, 180],
      [196, 130, 60],
      [236, 214, 150],
    ],
  },
};
function drawEaselParts2(out, front, pen, r, i, a, o, random) {
  const c = Math.max(1, Math.floor((i - r) / front.step));
  const l = (i - r - c * front.step) / 2;
  let choose = random.choose(front.colours);
  for (let i = 0; i < c; i++) {
    if (random.chance(0.45)) {
      choose = random.choose(front.colours);
    }
    if (!random.chance(0.05)) {
      pen.shade(1);
      drawEaselParts(pen, choose, random);
      front.item(pen, out, r + l + (i + 0.5) * front.step, a, o, random, i);
    }
  }
}
function drawEaselParts3(out, front, n, r, foot, a, random) {
  const pen = out.use(front.finish).pen('solid', {
    shadow: 'none',
  });
  const c = Math.max(2, Math.round((r - n) / 0.3));
  for (let i = 0; i < c; i++) {
    const choose = random.choose(front.colours);
    pen.tint(choose[0] * 0.85, choose[1] * 0.85, choose[2] * 0.85);
    wallQuad(pen, n + ((r - n) * i) / c, n + ((r - n) * (i + 1)) / c - 0.02, foot, foot + front.tall * 0.88, a + 0.03);
  }
}
export function drawEaselParts4(out, t, random, r, list = 0.9) {
  const row = easelPartsTable[t];
  const o = Math.max(0.13, Math.min(0.24, row.step * 1.1));
  const s = Math.max(0.09, Math.min(0.26, row.tall * 0.75));
  const pen = out.use(r).pen('solid', {
    shadow: 'none',
  });
  for (let i = 0; i < 3; i++) {
    const z = (1 - i) * o;
    pen.shade(0.9);
    slab(pen, 0, 0, z, list, 0.05 + i * s, o);
    if (out.lod > 0) {
      drawEaselParts3(out, row, -list / 2 + 0.02, list / 2 - 0.02, 0.05 + i * s, z, random);
    } else {
      drawEaselParts2(
        out,
        row,
        out.use(row.finish).pen('solid', {
          shadow: 'none',
        }),
        -list / 2 + 0.02,
        list / 2 - 0.02,
        0.05 + i * s,
        z,
        random,
      );
    }
  }
}
export function drawEaselParts5(out, list, random, r, i = 1, head = 2.05, o = 5) {
  const pen = out.use(r).pen('solid', {
    shadow: 'none',
  });
  const c = (head - 0.1) / o;
  pen.shade(0.5);
  wallQuad(pen, -i / 2, i / 2, 0, head, -0.145);
  pen.shade(0.9);
  for (const e of [-1, 1]) {
    slab(pen, e * (i / 2 - 0.012), 0, 0, 0.024, head, 0.3);
  }
  for (let i2 = 0; i2 <= o; i2++) {
    const foot = 0.08 + i2 * c;
    pen.shade(0.9);
    slab(pen, 0, foot - 0.022, 0, i - 0.05, 0.022, 0.29);
    if (i2 === o) {
      continue;
    }
    const row = easelPartsTable[list[i2 % list.length]];
    if (out.lod > 0) {
      drawEaselParts3(out, row, -i / 2 + 0.03, i / 2 - 0.03, foot, 0.05, random);
      continue;
    }
    const pen2 = out.use(row.finish).pen('solid', {
      shadow: 'none',
    });
    const d = Math.max(1, Math.min(3, Math.floor((c - 0.04) / row.tall)));
    for (let i2 = 0; i2 < (row.item === item2 || row.tall > 0.2 ? 1 : Math.min(2, d)); i2++) {
      drawEaselParts2(out, row, pen2, -i / 2 + 0.035, i / 2 - 0.035, foot + i2 * row.tall, 0.03, random);
    }
  }
}
