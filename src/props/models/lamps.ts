// @ts-nocheck
import { drawPaints2, drawPaints3, ironPainted, listPaints, steelPainted, tint, tint2, tint3 } from './paints.ts';

const lampsList = [255, 224, 178];
const lampsList2 = [255, 214, 160];
const makeDraw = (e) => (out, n) => {
  const out2 = out.use(steelPainted(tint3, 0.45));
  drawLamps2(out2, 8.75, 0.105, 0.06, n);
  drawLamps3(out2, n);
  if (e === 2) {
    drawLamps3(out2, n, -1);
  }
};
const lampsList3 = [
  [0.24, 0],
  [0.24, 0.1],
  [0.215, 0.13],
  [0.2, 0.2],
  [0.165, 0.34],
  [0.15, 0.62],
  [0.165, 0.68],
  [0.165, 0.74],
  [0.12, 0.8],
  [0.1, 0.98],
  [0.115, 1.02],
  [0.115, 1.06],
  [0.082, 1.1],
];
export const lampsTable = {
  'lamp.cobra': {
    to: [32, 110, 1400],
    draw: makeDraw(1),
  },
  'lamp.double': {
    to: [32, 110, 1400],
    draw: makeDraw(2),
  },
  'lamp.bishop': {
    to: [34, 110, 1200],
    draw,
  },
  'lamp.park': {
    to: [26, 80, 900],
    draw: draw2,
  },
  'lamp.lantern': {
    to: [30, 95, 1000],
    draw: drawLantern,
  },
  'lamp.shielded': {
    to: [28, 90, 1100],
    draw: draw3,
  },
};
function listLamps(e, t, n) {
  const fn = (e, t, r) =>
    [0, 1].map((i) => {
      const a = r + (i * Math.PI) / 2;
      return [e + Math.sin(a) * n, t + Math.cos(a) * n];
    });
  return [
    ...fn(e / 2 - n, t - n, 0),
    ...fn(e / 2 - n, n, Math.PI / 2),
    ...fn(-e / 2 + n, n, Math.PI),
    ...fn(-e / 2 + n, t - n, Math.PI * 1.5),
  ];
}
function drawLamps(out, y, z, r) {
  const out2 = out.at(0, y, z);
  if (r === 2) {
    out2.box(0, 0.01, 0.3, 0.3, 0.09, 0.62);
    return;
  }
  const out3 = out2.use(steelPainted([150, 153, 154], 0.35));
  out3.prism(listLamps(0.33, 0.66, 0.08), 0.02, 0.085, {
    taper: 0.1,
    bottom: true,
  });
  if (r === 0) {
    out3.box(0, 0.08, 0.14, 0.2, 0.035, 0.22, ['bottom']);
    for (let i = 0; i < 5; i++) {
      out3.box(0, 0.082, 0.34 + i * 0.055, 0.2, 0.018, 0.012, ['bottom']);
    }
    out3.use(steelPainted([70, 72, 74])).lathe(
      0,
      0.115,
      0.14,
      [
        [0.035, 0],
        [0.035, 0.05],
        [0, 0.058],
      ],
      8,
    );
    out3.tube(
      [
        [0, 0.045, -0.16],
        [0, 0.05, 0.06],
      ],
      0.042,
      7,
    );
  }
  drawPaints2(out2, 0, 0.014, 0.42, 0.22, 0.34, lampsList, 0.012, 1);
}
function drawLamps2(out, y, n, r, i) {
  out.lathe(
    0,
    0,
    0,
    i === 2
      ? [
          [n * 1.1, 0],
          [r * 1.25, y],
        ]
      : [
          [n, 0],
          [r, y],
        ],
    i === 2 ? 4 : 8,
  );
  if (
    i !== 2 &&
    (out.lathe(
      0,
      0,
      0,
      [
        [n * 1.75, 0],
        [n * 1.75, 0.05],
        [n * 1.3, 0.12],
        [n * 1.24, 0.5],
        [n * 0.98, 0.56],
      ],
      8,
    ),
    !i)
  ) {
    out.box(0, 0.2, n * 1.2, 0.1, 0.22, 0.03, ['back']);
    for (let i = 0; i < 4; i++) {
      const r = (i + 0.5) * (Math.PI / 2);
      out.lathe(
        Math.sin(r) * n * 1.5,
        0.05,
        Math.cos(r) * n * 1.5,
        [
          [0.02, 0],
          [0.02, 0.035],
          [0, 0.04],
        ],
        6,
      );
    }
    out.lathe(
      0,
      y,
      0,
      [
        [r * 1.15, -0.02],
        [r * 1.1, 0.03],
        [0, 0.07],
      ],
      8,
    );
  }
}
function drawLamps3(out, t, n = 1) {
  const r = t === 0 ? 9 : t === 1 ? 5 : 2;
  const out2 = out.at(0, 0, 0, n > 0 ? 0 : Math.PI);
  const path = listPaints(8.02, 2.3, 0.92, 2.26, -Math.PI / 2, 0, r);
  out2.tube(path, t === 2 ? 0.05 : 0.036, t === 0 ? 7 : 4);
  if (t < 2) {
    out2.tube(
      [
        [0, 8.7, 0.03],
        [0, 8.615, 0.5],
      ],
      0.02,
      4,
    );
    out2.lathe(
      0,
      7.93,
      0,
      [
        [0.088, 0],
        [0.092, 0.02],
        [0.092, 0.18],
        [0.085, 0.2],
      ],
      8,
    );
  }
  drawLamps(out2, 8.89, 2.36, t);
}
function drawLamps4(out, t, n, r, i, a) {
  out.lathe(
    0,
    0,
    0,
    [
      [r, t],
      [i, n],
    ],
    a === 2 ? 4 : a ? 6 : 12,
  );
  if (!a) {
    for (let i2 = 0; i2 < 8; i2++) {
      const o = (i2 / 8) * Math.PI * 2;
      const sin = Math.sin(o);
      const cos = Math.cos(o);
      out.tube(
        [
          [sin * r * 0.97, t, cos * r * 0.97],
          [sin * i * 0.97, n, cos * i * 0.97],
        ],
        0.011,
        3,
      );
    }
  }
}
function drawLamps5(out, y, z, r) {
  const sides = r === 0 ? 14 : r === 1 ? 8 : 5;
  if (r < 2) {
    out.lathe(
      0,
      y,
      z,
      [
        [0.3, -0.36],
        [0.305, -0.33],
        [0.25, -0.27],
        [0.14, -0.2],
        [0.1, -0.1],
        [0.06, -0.06],
        [0.035, 0],
      ],
      sides,
    );
  } else {
    out.lathe(
      0,
      y,
      z,
      [
        [0.3, -0.36],
        [0.1, -0.12],
        [0.04, 0],
      ],
      sides,
    );
  }
  drawPaints3(
    out,
    0,
    y - 0.34,
    z,
    r === 2
      ? [
          [0.05, -0.26],
          [0.24, 0],
        ]
      : [
          [0.005, -0.27],
          [0.09, -0.25],
          [0.17, -0.18],
          [0.225, -0.08],
          [0.245, 0.01],
        ],
    sides,
    lampsList2,
    0.02,
    1,
  );
}
function draw(out, t) {
  const out2 = out.use(ironPainted(tint, 0.35));
  const r = t === 0 ? 18 : t === 1 ? 9 : 5;
  if (t === 2) {
    out2.lathe(
      0,
      0,
      0,
      [
        [0.2, 0],
        [0.12, 0.9],
        [0.08, 1],
      ],
      4,
    );
  } else {
    out2.lathe(
      0,
      0,
      0,
      t ? [lampsList3[0], lampsList3[1], lampsList3[4], lampsList3[7], lampsList3[8], lampsList3[12]] : lampsList3,
      t ? 8 : 16,
    );
  }
  drawLamps4(out2, 1.08, 5.7, 0.078, 0.052, t);
  if (t < 2) {
    for (const y of [2.6, 5.66]) {
      out2.lathe(
        0,
        y,
        0,
        [
          [0.06, -0.05],
          [0.092, -0.02],
          [0.092, 0.03],
          [0.055, 0.07],
        ],
        t ? 6 : 12,
      );
    }
  }
  const i = 0.62;
  const path = [[0, 5.7, 0], [0, 6.3, 0], ...listPaints(6.86, i, i, i, -Math.PI / 2, Math.PI * 0.62, r)];
  out2.tube(path, t === 2 ? 0.052 : 0.043, t === 0 ? 8 : 4);
  const path2 = path[path.length - 1];
  if (t < 2) {
    const e = t === 0 ? 16 : 7;
    const from = Array.from(
      {
        length: e + 1,
      },
      (_, index) => {
        const r = index / e;
        const a = -Math.PI / 2 + r * Math.PI * 2.3;
        const o = 0.5 * (1 - r * 0.76);
        return [0, 6.8100000000000005 + Math.cos(a) * o, i * 0.82 + Math.sin(a) * o - 0.02];
      },
    );
    out2.tube(from, 0.02, t === 0 ? 6 : 3);
    out2.tube(
      [
        [0, 5.9, 0.02],
        [0, 6.25, 0.16],
        [0, 6.6, 0.1],
      ],
      0.018,
      t === 0 ? 5 : 3,
    );
    if (t === 0) {
      out2.tube(listPaints(6.2, -0.14, 0.24, 0.14, Math.PI * 0.1, Math.PI * 1.7, 8), 0.014, 4);
      out2.lathe(
        0,
        path2[1] - 0.03,
        path2[2],
        [
          [0.05, -0.03],
          [0.055, 0],
          [0.05, 0.03],
        ],
        8,
      );
    }
  }
  drawLamps5(out2, path2[1] + 0.01, path2[2], t);
}
function draw2(out, t) {
  const out2 = out.use(ironPainted(tint2, 0.3));
  const sides = t === 0 ? 14 : t === 1 ? 8 : 4;
  const y = 3.12;
  out2.lathe(
    0,
    0,
    0,
    t === 2
      ? [
          [0.17, 0],
          [0.08, 0.7],
          [0.06, y],
        ]
      : t
        ? [
            [0.2, 0],
            [0.2, 0.1],
            [0.13, 0.22],
            [0.12, 0.62],
            [0.075, 0.74],
          ]
        : [
            [0.21, 0],
            [0.21, 0.08],
            [0.17, 0.12],
            [0.135, 0.22],
            [0.118, 0.56],
            [0.14, 0.61],
            [0.14, 0.66],
            [0.09, 0.72],
            [0.07, 0.78],
          ],
    t === 2 ? 4 : 8,
  );
  if (t < 2) {
    drawLamps4(out2, 0.74, 2.86, 0.062, 0.046, t);
    out2.lathe(
      0,
      0,
      0,
      t
        ? [
            [0.05, 2.84],
            [0.13, 3.06],
            [0.13, y],
          ]
        : [
            [0.046, 2.84],
            [0.075, 2.87],
            [0.06, 2.93],
            [0.1, 3],
            [0.145, 3.06],
            [0.145, 3.1],
            [0.12, y],
          ],
      sides,
    );
  }
  drawPaints3(
    out2,
    0,
    y,
    0,
    t === 2
      ? [
          [0.1, 0],
          [0.2, 0.4],
        ]
      : [
          [0.105, 0],
          [0.135, 0.08],
          [0.18, 0.22],
          [0.205, 0.36],
          [0.2, 0.43],
        ],
    sides,
    lampsList,
    0.02,
    0.85,
  );
  out2.lathe(
    0,
    y,
    0,
    t === 2
      ? [
          [0.23, 0.4],
          [0, 0.62],
        ]
      : t
        ? [
            [0.235, 0.42],
            [0.12, 0.54],
            [0, 0.72],
          ]
        : [
            [0.2, 0.415],
            [0.235, 0.42],
            [0.235, 0.445],
            [0.17, 0.5],
            [0.1, 0.56],
            [0.085, 0.6],
            [0.04, 0.62],
            [0.028, 0.68],
            [0.012, 0.73],
            [0, 0.76],
          ],
    sides,
  );
  if (t === 0) {
    for (let i = 0; i < 4; i++) {
      const t = (i + 0.5) * (Math.PI / 2);
      const sin = Math.sin(t);
      const cos = Math.cos(t);
      out2.tube(
        [
          [sin * 0.112, y, cos * 0.112],
          [sin * 0.188, 3.3400000000000003, cos * 0.188],
          [sin * 0.212, 3.54, cos * 0.212],
        ],
        0.008,
        3,
      );
    }
  }
}
function drawLantern(out, t) {
  const iron = out.use(ironPainted([34, 33, 33], 0.25));
  const sides = t === 0 ? 12 : t === 1 ? 8 : 4;
  iron.lathe(
    0,
    0,
    0,
    t === 2
      ? [
          [0.15, 0],
          [0.07, 1],
          [0.06, 4.3],
        ]
      : [
          [0.2, 0],
          [0.2, 0.12],
          [0.14, 0.2],
          [0.13, 0.75],
          [0.085, 0.85],
          [0.065, 4.3],
          [0, 4.36],
        ],
    sides,
  );
  iron.box(0, 4.14, 0, 0.07, 0.07, 1.1);
  for (const z of [-0.55, 0.55]) {
    iron.lathe(
      0,
      3.86,
      z,
      [
        [0, 0],
        [0.05, 0.03],
        [0.05, 0.62],
        [0.13, 0.7],
      ],
      sides,
    );
    drawPaints3(
      iron,
      0,
      4.56,
      z,
      [
        [0.12, 0],
        [0.16, 0.42],
      ],
      sides,
      lampsList,
      0.02,
      0.85,
    );
    iron.lathe(
      0,
      4.98,
      z,
      t === 2
        ? [
            [0.24, 0],
            [0, 0.3],
          ]
        : [
            [0.17, -0.01],
            [0.25, 0],
            [0.24, 0.05],
            [0.13, 0.15],
            [0.1, 0.24],
            [0.04, 0.29],
            [0.02, 0.37],
            [0, 0.38],
          ],
      sides,
    );
  }
  if (t < 2) {
    for (const [z, tint] of [
      [-0.36, [72, 48, 112]],
      [0.36, [214, 160, 52]],
    ]) {
      iron.box(0, 3.9, z, 0.03, 0.03, 0.62);
      iron.box(0, 2.72, z, 0.03, 0.03, 0.62);
      out.use({ surface: 'canvas', tint }).box(0, 2.75, z, 0.012, 1.15, 0.5);
    }
  }
}
function draw3(out, t) {
  const out2 = out.use(steelPainted([44, 46, 48], 0.25));
  drawLamps2(out2, 6.5, 0.085, 0.055, t);
  out2.tube(
    [
      [0, 6.2, 0],
      [0, 6.34, 0.5],
      [0, 6.34, 0.95],
    ],
    t === 2 ? 0.045 : 0.032,
    t === 0 ? 7 : 4,
  );
  const sides = t === 0 ? 16 : t === 1 ? 9 : 5;
  out2.lathe(
    0,
    6.1,
    0.95,
    t === 2
      ? [
          [0.27, 0],
          [0.08, 0.24],
        ]
      : [
          [0.285, 0],
          [0.285, 0.03],
          [0.22, 0.12],
          [0.1, 0.19],
          [0.05, 0.26],
        ],
    sides,
  );
  if (t < 2) {
    drawPaints2(out2, 0, 6.105, 0.95, 0.34, 0.34, lampsList, 0.015, 1);
  }
}
