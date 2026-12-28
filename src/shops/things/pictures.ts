// @ts-nocheck
const tint = [244, 243, 240];
const tint2 = [28, 28, 30];
const picturesTable = {
  shadow: 'none',
};
export const picturesList = [
  {
    name: 'fields',
    wide: 2.5,
  },
  {
    name: 'strokes',
    wide: 2.7,
  },
  {
    name: 'grid',
    wide: 2.5,
  },
  {
    name: 'stripes',
    wide: 2.9,
  },
  {
    name: 'dots',
    wide: 2.5,
  },
  {
    name: 'leaves',
    wide: 2.7,
  },
  {
    name: 'photographs',
    wide: 3,
  },
  {
    name: 'neon',
    wide: 2.7,
  },
  {
    name: 'boxes',
    wide: 1.5,
  },
  {
    name: 'plates',
    wide: 2.3,
  },
  {
    name: 'beads',
    wide: 1.5,
  },
  {
    name: 'wire',
    wide: 1.9,
  },
];
const height = 2.35;
const picturesOf = (edge, width) =>
  edge
    .use({
      surface: 'paint.matt',
      tint,
      wear: 0,
    })
    .box(0, 0, -0.08, width, height, 0.12, ['bottom']);
const picturesOf2 = (edge, x, y, width, height, tint) =>
  edge
    .use({
      surface: 'paint.matt',
      tint,
      wear: 0,
    })
    .box(x, y, 0.02, width, height, 0.04, ['back']);
const picturesOf3 = (edge, tint, list, r) =>
  edge
    .use({
      surface: 'paint.matt',
      tint,
      wear: 0,
    })
    .face(list.map(([e, t]) => [e, t, r]));
const mix = (from, to, share) => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
  from[2] + (to[2] - from[2]) * share,
];
const picturesList2 = [
  [
    [92, 34, 36],
    [176, 62, 38],
    [58, 30, 44],
  ],
  [
    [38, 52, 78],
    [66, 96, 112],
    [24, 28, 46],
  ],
  [
    [206, 170, 92],
    [222, 200, 150],
    [176, 104, 50],
  ],
];
const picturesList3 = ['ask me later', 'almost', 'it was here'];
export function doPictures(edge, name, n, random) {
  if (name === 'fields') {
    const [tint, r, i] = picturesList2[n];
    const width = 1.7;
    picturesOf(edge, 2.4);
    picturesOf2(edge, 0, 0.2, width, 2, tint);
    for (const [n, o, to] of [
      [0.34, 1.1, i],
      [1.22, 2.06, r],
    ]) {
      for (let i = 0; i < 5; i++) {
        const i2 = i * 0.022;
        picturesOf3(
          edge,
          mix(tint, to, (i + 1) / 5),
          [
            [-0.75 + i2, n + i2],
            [width / 2 - 0.1 - i2, n + i2],
            [width / 2 - 0.1 - i2, o - i2],
            [-0.75 + i2, o - i2],
          ],
          0.042 + i * 0.0012,
        );
      }
    }
  } else if (name === 'strokes') {
    picturesOf(edge, 2.6);
    picturesOf2(edge, 0, 0.35, 2.1, 1.6, [238, 234, 224]);
    for (let i = 0; i < 7 - n; i++) {
      const i2 = random.between(-0.9, 0.1);
      const a = random.between(0.5, 1.75);
      const o = random.between(0.5, 0.95);
      const s = random.between(-0.5, 0.5);
      const c = random.between(0.05, 0.13);
      const list = [];
      const voice = [];
      for (let i3 = 0; i3 <= 6; i3++) {
        const n = i3 / 6;
        const r = Math.min(1.86, Math.max(0.44, a + s * n + 0.16 * Math.sin(n * 3 + i)));
        const d = c * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, n * 1.15 + 0.1)));
        list.push([i2 + o * n, r + d * 0.5]);
        voice.unshift([i2 + o * n, r - d * 0.5]);
      }
      const tint =
        i === 3 && n
          ? [
              [170, 46, 36],
              [36, 70, 120],
            ][n - 1]
          : tint2;
      for (let i2 = 0; i2 < 6; i2++) {
        picturesOf3(edge, tint, [voice[6 - i2], voice[6 - i2 - 1], list[i2 + 1], list[i2]], 0.0425 + i * 0.001);
      }
    }
  } else if (name === 'grid') {
    picturesOf(edge, 2.4);
    const list = [4, 3, 5][n];
    const i = 1.72 / list;
    const list2 = [
      [120, 124, 128],
      [168, 92, 70],
      [70, 92, 84],
    ][n];
    for (let i2 = 0; i2 < list; i2++) {
      for (let i3 = 0; i3 < list; i3++) {
        picturesOf2(
          edge,
          (i2 - (list - 1) / 2) * i,
          0.36 + i3 * i,
          i * 0.84,
          i * 0.84,
          mix(list2, tint, 0.1 + 0.75 * random()),
        );
      }
    }
  } else if (name === 'stripes') {
    picturesOf(edge, 2.8);
    picturesOf2(edge, 0, 0.4, 2.3, 1.5, [240, 238, 230]);
    const list = [
      [
        [30, 60, 110],
        [214, 92, 60],
        [90, 150, 140],
      ],
      [
        [24, 24, 26],
        [24, 24, 26],
        [150, 150, 148],
      ],
      [
        [226, 170, 60],
        [196, 74, 96],
        [66, 84, 140],
      ],
    ][n];
    for (let i = 0; i < 23; i++) {
      const r = -1.1 + i * 0.0975;
      const i2 = 0.05 * Math.sin(i * 0.55);
      picturesOf3(
        edge,
        list[i % 3],
        [
          [r, 0.42],
          [r + 0.05, 0.42],
          [r + 0.05 + i2, 1.88],
          [r + i2, 1.88],
        ],
        0.0425,
      );
    }
  } else if (name === 'dots') {
    picturesOf(edge, 2.4);
    picturesOf2(
      edge,
      0,
      0.25,
      1.85,
      1.85,
      [
        [232, 206, 66],
        [236, 234, 228],
        [44, 50, 74],
      ][n],
    );
    const tint = [
      [26, 26, 28],
      [196, 52, 48],
      [226, 214, 190],
    ][n];
    const pen = edge
      .use({
        surface: 'paint.matt',
        tint,
        wear: 0,
      })
      .pen('solid', picturesTable);
    for (let i = 0; i < 8; i++) {
      for (let i2 = 0; i2 < 8; i2++) {
        const x = -0.77 + i * 0.22;
        const y = 0.405 + i2 * 0.22;
        const o = 0.03 + 0.07 * Math.abs(Math.sin(i * 0.5 + n) * Math.cos(i2 * 0.42));
        const vertex = pen.vertex(x, y, 0.0425, 0, 0, 1, 0, 0);
        const from = Array.from(
          {
            length: 11,
          },
          (_, index) =>
            pen.vertex(x + Math.cos(index * 0.628) * o, y + Math.sin(index * 0.628) * o, 0.0425, 0, 0, 1, 0, 0),
        );
        for (let i = 0; i < 10; i++) {
          pen.triangle(vertex, from[i], from[i + 1]);
        }
      }
    }
  } else if (name === 'leaves') {
    picturesOf(edge, 2.6);
    picturesOf2(
      edge,
      0,
      0.35,
      2.1,
      1.55,
      [
        [226, 226, 214],
        [212, 120, 84],
        [52, 78, 96],
      ][n],
    );
    const list = [
      [
        [38, 70, 120],
        [40, 100, 76],
        [216, 86, 54],
      ],
      [
        [244, 232, 208],
        [70, 40, 50],
        [226, 176, 70],
      ],
      [
        [232, 196, 150],
        [150, 180, 150],
        [206, 92, 78],
      ],
    ][n];
    for (let i = 0; i < 6; i++) {
      const i2 = -0.72 + (i % 3) * 0.7 + random.between(-0.08, 0.08);
      const a = 0.76 + Math.floor(i / 3) * 0.72;
      const o = random.between(0.22, 0.3);
      const random2 = random() * 6;
      for (let i3 = 0; i3 < 24; i3++) {
        const fn = (e) => {
          const t = (e / 24) * 6.283;
          const n = o * (0.66 + 0.34 * Math.cos(t * 5 + random2));
          return [i2 + Math.cos(t) * n, a + Math.sin(t) * n];
        };
        picturesOf3(edge, list[i % 3], [[i2, a], fn(i3), fn(i3 + 1)], 0.0425 + i * 0.001);
      }
    }
  } else if (name === 'photographs') {
    picturesOf(edge, 2.9);
    for (let i = 0; i < 4; i++) {
      const x = -1.05 + i * 0.7;
      const a = random.between(120, 215);
      const o = random.between(24, 80);
      const s = 1 + random.between(0.25, 0.5);
      edge
        .use({
          surface: 'wood.painted',
          tint: tint2,
          wear: 0,
        })
        .box(x, 0.92, 0.015, 0.58, 0.76, 0.03, ['back']);
      picturesOf3(
        edge,
        [246, 245, 240],
        [
          [x - 0.27, 0.94],
          [x + 0.27, 0.94],
          [x + 0.27, 1.66],
          [x - 0.27, 1.66],
        ],
        0.0315,
      );
      picturesOf3(
        edge,
        [a, a, a],
        [
          [x - 0.18, 1.04],
          [x + 0.18, 1.04],
          [x + 0.18, 1.56],
          [x - 0.18, 1.56],
        ],
        0.0325,
      );
      picturesOf3(
        edge,
        [o, o, o],
        [
          [x - 0.18, 1.04],
          [x + 0.18, 1.04],
          [x + 0.18, s],
          [x + 0.02, s + random.between(-0.1, 0.12)],
          [x - 0.18, s - 0.05],
        ],
        0.0335,
      );
      if (n !== 1) {
        picturesOf3(
          edge,
          [o * 0.5, o * 0.5, o * 0.5],
          [
            [x - 0.05, 1.04],
            [x + 0.03 + n * 0.03, 1.04],
            [x + 0.02, 1.42],
            [x - 0.04, 1.42],
          ],
          0.0345,
        );
      }
    }
  } else if (name === 'neon') {
    edge
      .use({
        surface: 'paint.matt',
        tint: [[58, 60, 66], tint, tint][n],
        wear: 0,
      })
      .box(0, 0, -0.08, 2.6, height, 0.12, ['bottom']);
    edge.sign(0, 1.3, 0.05, 2, 0.5, {
      text: picturesList3[n],
      letters: n === 1 ? 'grotesk' : 'script.soft',
      ink: [
        [255, 96, 116],
        [96, 170, 255],
        [255, 214, 130],
      ][n],
      board: null,
      lit: 'neon',
    });
  } else if (name === 'boxes') {
    const list = [5, 4, 6][n];
    const out = edge.use(
      [
        {
          surface: 'steel.brushed',
          tint: [210, 212, 214],
          wear: 0.05,
        },
        {
          surface: 'steel.rust',
          wear: 0.3,
        },
        {
          surface: 'paint.gloss',
          tint: [186, 44, 38],
          wear: 0,
        },
      ][n],
    );
    const i = 2.15 / list;
    for (let i2 = 0; i2 < list; i2++) {
      out.box(0, i2 * i, 0, 0.9, i * 0.55, 0.55);
    }
  } else if (name === 'plates') {
    const out = edge.use({
      surface: 'steel.rust',
      wear: 0.35,
    });
    const fn = (e, t) => {
      const r = 0.25 + (e / 12) * (2.3 + n * 0.25);
      const i = (t ? 0.92 : 1.08) + 0.1 * Math.sin(e * 0.5);
      return [Math.cos(r) * i + (t ? 0.1 : 0), -Math.sin(r) * i * 0.55 + 0.3];
    };
    for (let i = 0; i < 12; i++) {
      const [point, point2] = [fn(i, false), fn(i + 1, false)];
      const [point3, point4] = [fn(i + 1, true), fn(i, true)];
      const s = [
        [point[0], 0, point[1]],
        [point2[0], 0, point2[1]],
        [point3[0], 2, point3[1]],
        [point4[0], 2, point4[1]],
      ];
      out.face(s);
      out.face([...s].reverse());
    }
  } else if (name === 'beads') {
    const out = edge.use(
      [
        {
          surface: 'chrome',
          wear: 0,
        },
        {
          surface: 'gold',
          wear: 0.1,
        },
        {
          surface: 'paint.gloss',
          tint: [48, 92, 170],
          wear: 0,
        },
      ][n],
    );
    let y = 0;
    for (let i = 0; i < 5; i++) {
      const list = [0.34, 0.26, 0.3, 0.19, 0.13][i];
      out.lathe(
        0.05 * Math.sin(i * 2),
        y,
        0,
        Array.from(
          {
            length: 9,
          },
          (_, index) => [Math.sin((index / 8) * Math.PI) * list, list - Math.cos((index / 8) * Math.PI) * list],
        ),
        18,
      );
      y += list * 1.94;
    }
  } else {
    edge
      .use({
        surface: 'paint.matt',
        tint,
        wear: 0,
      })
      .box(0, 0, 0, 0.9, 0.45, 0.9, ['bottom']);
    const out = edge.use({
      surface: 'iron.painted',
      tint: tint2,
      wear: 0,
    });
    const r = 3 + n;
    out.tube(
      Array.from(
        {
          length: 40,
        },
        (_, index) => {
          const n = index / 39;
          const i = n * r * 2.1;
          const a = 0.42 * Math.sin(n * Math.PI) + 0.05;
          return [Math.cos(i * 1.7) * a, 0.47 + 1.6 * n * (1 - 0.2 * Math.sin(i)), Math.sin(i * 1.3) * a];
        },
      ),
      0.018,
      5,
    );
  }
}
