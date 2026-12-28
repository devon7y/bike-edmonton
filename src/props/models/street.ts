// @ts-nocheck
import { drawPaints, ironPainted as ironPainted2, listPaints, paintsTable, steelPainted, tint } from './paints.ts';

const ironPainted = {
  surface: 'steel.painted',
  tint: [186, 188, 186],
  wear: 0.5,
};
const makeDraw = (tint, ironPainted) => (out, r) => {
  const out2 = out.use(ironPainted2(tint, 0.55));
  const out3 = out.use(ironPainted);
  const sides = r === 0 ? 18 : r === 1 ? 9 : 6;
  if (r === 2) {
    out2.lathe(
      0,
      0,
      0,
      [
        [0.12, 0],
        [0.12, 0.5],
      ],
      sides,
    );
    out3.lathe(
      0,
      0.5,
      0,
      [
        [0.15, 0],
        [0.14, 0.14],
        [0.04, 0.3],
        [0, 0.32],
      ],
      sides,
    );
    out2.box(0, 0.38, 0, 0.4, 0.12, 0.12);
    return;
  }
  out2.lathe(
    0,
    0,
    0,
    [
      [0.175, 0],
      [0.175, 0.035],
      [0.12, 0.05],
      [0.108, 0.09],
      [0.108, 0.3],
      [0.118, 0.33],
      [0.118, 0.52],
      [0.108, 0.55],
    ],
    sides,
  );
  out2.lathe(
    0,
    0.55,
    0,
    [
      [0.108, 0],
      [0.152, 0.005],
      [0.152, 0.04],
      [0.13, 0.045],
    ],
    sides,
  );
  out3.lathe(
    0,
    0.595,
    0,
    [
      [0.152, 0],
      [0.152, 0.03],
      [0.132, 0.04],
      [0.128, 0.1],
      [0.1, 0.16],
      [0.055, 0.195],
      [0.04, 0.205],
      [0.04, 0.225],
    ],
    sides,
  );
  out3.lathe(
    0,
    0.82,
    0,
    [
      [0.034, 0],
      [0.03, 0.045],
      [0, 0.05],
    ],
    5,
  );
  const fn = (yaw, y, o, s) => {
    const out2 = out.at(0, y, 0, yaw).turn(0, -Math.PI / 2);
    out2.use(ironPainted2(tint, 0.55)).lathe(
      0,
      0.08,
      0,
      [
        [o * 0.9, 0],
        [o * 0.9, s - 0.05],
        [o * 1.1, s - 0.045],
        [o * 1.1, s - 0.02],
      ],
      r ? 7 : 12,
    );
    out2.use(ironPainted).lathe(
      0,
      0.08,
      0,
      [
        [o * 1.12, s - 0.02],
        [o * 1.12, s + 0.03],
        [o * 0.8, s + 0.045],
        [0.022, s + 0.05],
      ],
      r ? 7 : 12,
    );
    out2.use(ironPainted).lathe(
      0,
      0.08,
      0,
      [
        [0.02, s + 0.045],
        [0.018, s + 0.08],
        [0, s + 0.082],
      ],
      5,
    );
  };
  fn(Math.PI / 2, 0.43, 0.05, 0.1);
  fn(-Math.PI / 2, 0.43, 0.05, 0.1);
  fn(0, 0.41, 0.074, 0.11);
  if (!r) {
    for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) / 8) * Math.PI * 2;
      for (const y of [0.035, 0.626]) {
        out2.lathe(
          Math.sin(t) * (y < 0.1 ? 0.15 : 0.136),
          y,
          Math.cos(t) * (y < 0.1 ? 0.15 : 0.136),
          [
            [0.013, 0],
            [0.013, 0.014],
            [0, 0.016],
          ],
          6,
        );
      }
    }
    for (const e of [-1, 1]) {
      out.use('steel.galvanised').tube(
        [
          [e * 0.2, 0.37, 0.01],
          [e * 0.175, 0.27, 0.05],
          [e * 0.13, 0.24, 0.08],
          [e * 0.1, 0.31, 0.07],
        ],
        0.006,
        4,
      );
    }
  }
};
export const streetTable = {
  hydrant: {
    to: [16, 55, 300],
    draw: makeDraw([30, 31, 33], ironPainted),
  },
  'hydrant.old': {
    to: [16, 55, 300],
    draw: makeDraw([38, 62, 48], ironPainted2([34, 36, 38], 0.55)),
  },
  postbox: {
    to: [18, 60, 420],
    draw,
  },
  'postbox.relay': {
    to: [18, 60, 420],
    draw: draw2,
  },
  bollard: {
    to: [16, 50, 320],
    draw: draw3,
  },
  'bollard.steel': {
    to: [16, 50, 320],
    draw: draw4,
  },
  'bollard.granite': {
    to: [20, 60, 260],
    draw: draw5,
  },
  'rack.ring': {
    to: [16, 50, 260],
    draw: draw6,
  },
  'rack.hoop': {
    to: [16, 50, 260],
    draw: draw7,
  },
  'planter.round': {
    to: [18, 60, 260],
    draw: draw9,
  },
  'planter.trough': {
    to: [18, 60, 260],
    draw: draw10,
  },
  flagpole: {
    to: [40, 120, 1800],
    draw: draw8,
  },
};
function draw(out, t) {
  const out2 = out.use(steelPainted([30, 58, 112], 0.4));
  const r = 0.56;
  const depth = 0.5;
  const height = 0.16;
  const o = 0.98;
  const s = t === 0 ? 14 : t === 1 ? 7 : 4;
  const c = [
    [-0.5 / 2, height],
    [depth / 2, height],
    ...Array.from(
      {
        length: s + 1,
      },
      (_, index) => {
        const n = (index / s) * Math.PI;
        return [(depth / 2) * Math.cos(n), o + (depth / 2) * Math.sin(n)];
      },
    ),
  ];
  drawPaints(out2, c, -0.56 / 2, r / 2);
  if (t === 2) {
    return;
  }
  for (const e of [-1, 1]) {
    for (const t of [-1, 1]) {
      out2.box(e * (r / 2 - 0.035), 0, t * (depth / 2 - 0.035), 0.055, height, 0.055, ['bottom', 'top']);
    }
  }
  const fn = (e, t, n) => [...listPaints(o, 0, n, n, e, t, 5).map((point) => [point[2], point[1]])];
  const u = fn(0.35, 1.32, 0.264);
  drawPaints(out2, [...u, ...fn(1.32, 0.35, depth / 2 - 0.01)], -0.56 / 2 + 0.05, r / 2 - 0.05);
  if (!t) {
    out2.tube(
      [
        [-0.14, 1.065, 0.262],
        [-0.14, 1.06, 0.295],
        [0.14, 1.06, 0.295],
        [0.14, 1.065, 0.262],
      ],
      0.011,
      6,
    );
    out2.box(0, 0.3, depth / 2, 0.42, 0.54, 0.014, ['back']);
    out2
      .use('steel.brushed')
      .at(0.15, 0.6, 0.264)
      .turn(0, -Math.PI / 2)
      .lathe(
        0,
        0,
        0,
        [
          [0.018, 0],
          [0.016, 0.008],
          [0, 0.01],
        ],
        10,
      );
    out.use(steelPainted([232, 232, 228], 0.3)).face([
      [-0.1, 0.66, 0.266],
      [0.1, 0.66, 0.266],
      [0.1, 0.79, 0.266],
      [-0.1, 0.79, 0.266],
    ]);
    for (const x of [-0.56 / 2, r / 2]) {
      out2.box(x, height, 0, 0.012, 0.02, depth);
    }
  }
}
function draw2(out, t) {
  const out2 = out.use(steelPainted([74, 82, 62], 0.5));
  drawPaints(
    out2,
    [
      [-0.23, 0.1],
      [0.23, 0.1],
      [0.23, 1.1],
      [0.15, 1.2],
      [-0.15, 1.2],
      [-0.23, 1.1],
    ],
    -0.27,
    0.27,
  );
  if (t !== 2) {
    for (const e of [-1, 1]) {
      for (const t of [-1, 1]) {
        out2.box(e * 0.23, 0, t * 0.19, 0.05, 0.1, 0.05, ['bottom', 'top']);
      }
    }
    if (!t) {
      out2.box(0, 0.2, 0.23, 0.44, 0.82, 0.014, ['back']);
      out2.box(0.15, 0.62, 0.244, 0.03, 0.1, 0.02, ['back']);
    }
  }
}
function draw3(out, t) {
  const out2 = out.use(ironPainted2(tint, 0.4));
  const r = t === 0 ? 14 : t === 1 ? 8 : 4;
  out2.lathe(
    0,
    0,
    0,
    t === 2
      ? [
          [0.1, 0],
          [0.08, 0.9],
          [0, 0.92],
        ]
      : [
          [0.15, 0],
          [0.15, 0.09],
          [0.125, 0.13],
          [0.105, 0.15],
          [0.09, 0.26],
          [0.076, 0.76],
          [0.1, 0.78],
          [0.1, 0.815],
          [0.082, 0.83],
          [0.082, 0.875],
          [0.112, 0.885],
          [0.112, 0.915],
          [0.05, 0.945],
          [0, 0.948],
        ],
    t === 0 ? 8 : r,
  );
  if (!t) {
    for (let i = 0; i < 8; i++) {
      const t = ((i + 0.5) / 8) * Math.PI * 2;
      const sin = Math.sin(t);
      const cos = Math.cos(t);
      out2.tube(
        [
          [sin * 0.084, 0.28, cos * 0.084],
          [sin * 0.072, 0.75, cos * 0.072],
        ],
        0.009,
        3,
      );
    }
  }
}
function draw4(out, t) {
  out.use('steel.brushed').lathe(
    0,
    0,
    0,
    t === 2
      ? [
          [0.1, 0],
          [0.1, 0.95],
          [0, 0.96],
        ]
      : [
          [0.125, 0],
          [0.125, 0.01],
          [0.102, 0.012],
          [0.102, 0.93],
          [0.092, 0.95],
          [0, 0.95],
        ],
    t === 0 ? 18 : t === 1 ? 9 : 5,
  );
}
function draw5(out, t) {
  out.use('stone.granite').prism(
    [
      [-0.24, 0.24],
      [0.24, 0.24],
      [0.24, -0.24],
      [-0.24, -0.24],
    ],
    0,
    0.72,
    {
      taper: 0.12,
    },
  );
  if (!t) {
    out.use('stone.granite').prism(
      [
        [-0.205, 0.205],
        [0.205, 0.205],
        [0.205, -0.205],
        [-0.205, -0.205],
      ],
      0.72,
      0.78,
      {
        taper: 0.4,
      },
    );
  }
}
function draw6(out, t) {
  const out2 = out.use(ironPainted2([44, 46, 47], 0.45));
  const r = t === 0 ? 24 : t === 1 ? 12 : 6;
  const i = 0.41;
  const radius = t === 2 ? 0.034 : 0.026;
  out2.tube(
    Array.from(
      {
        length: r + 1,
      },
      (_, index) => {
        const n = (index / r) * Math.PI * 2;
        return [0, 0.47 + Math.cos(n) * i, Math.sin(n) * i];
      },
    ),
    radius,
    t === 0 ? 8 : 4,
  );
  out2.tube(
    [
      [0, 0.5, -0.41],
      [0, 0.5, i],
    ],
    radius * 0.95,
    t === 0 ? 8 : 4,
  );
  if (t !== 2) {
    out2.box(0, 0, 0, 0.05, 0.07, 0.1);
    out2.box(0, 0, 0, 0.15, 0.014, 0.24, ['bottom']);
  }
}
function draw7(out, t) {
  const out2 = out.use(paintsTable);
  const r = t === 0 ? 12 : 6;
  out2.tube(
    [
      [0, 0, -0.38],
      [0, 0.56, -0.38],
      ...listPaints(0.56, 0, 0.3, 0.38, -Math.PI / 2, Math.PI / 2, r).slice(1, -1),
      [0, 0.56, 0.38],
      [0, 0, 0.38],
    ],
    t === 2 ? 0.034 : 0.026,
    t === 0 ? 8 : 4,
  );
  if (t === 0) {
    for (const z of [-0.38, 0.38]) {
      out2.box(0, 0, z, 0.14, 0.012, 0.14, ['bottom']);
    }
  }
}
function draw8(out, t) {
  const out2 = out.use(steelPainted([206, 208, 206], 0.25));
  const sides = t === 0 ? 14 : t === 1 ? 7 : 4;
  out2.lathe(
    0,
    0,
    0,
    [
      [0.2, 0],
      [0.2, 0.05],
      [0.085, 0.12],
      [0.078, 2],
      [0.04, 10.4],
    ],
    sides,
  );
  out.use('gold').lathe(
    0,
    10.4,
    0,
    [
      [0.02, 0],
      [0.08, 0.05],
      [0.1, 0.12],
      [0.07, 0.2],
      [0, 0.23],
    ],
    t === 2 ? 5 : 10,
  );
  if (t < 2) {
    out2.tube(
      [
        [0.06, 1.2, 0.03],
        [0.07, 10.3, 0.03],
      ],
      0.006,
      3,
    );
    out.flag(0.06, 10.2, 0.02, 2.4, 1.5, 'flag.usa');
  }
}
function draw9(out, t) {
  const sides = t === 0 ? 24 : t === 1 ? 12 : 7;
  out
    .use({
      surface: 'concrete.precast',
      wear: 0.45,
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.42, 0],
        [0.56, 0.5],
        [0.59, 0.52],
        [0.59, 0.6],
        [0.52, 0.61],
        [0.5, 0.52],
      ],
      sides,
    );
  out.use('ground.mulch').lathe(
    0,
    0.53,
    0,
    [
      [0.52, 0],
      [0.001, 0.04],
    ],
    sides,
  );
}
function draw10(out, t) {
  const out2 = out.use({
    surface: 'wood.weathered',
    wear: 0.4,
  });
  const width = 1.5;
  const depth = 0.52;
  if (t) {
    out2.box(0, 0, 0, width, 0.56, depth, ['bottom', 'top']);
  } else {
    for (let i = 0; i < 4; i++) {
      out2.box(0, 0.03 + i * 0.133, 0, width, 0.127, depth, ['bottom', 'top']);
    }
  }
  const out3 = out.use(steelPainted([52, 54, 54])).at(0, 0, 0);
  if (!t) {
    for (const e of [-1, 1]) {
      for (const t of [-1, 1]) {
        out3.box((width / 2) * e, 0, (depth / 2) * t, 0.05, 0.5700000000000001, 0.05, ['bottom']);
      }
    }
  }
  out
    .use('ground.mulch')
    .box(0, 0.48000000000000004, 0, 1.47, 0.03, 0.49, ['bottom', 'front', 'back', 'left', 'right']);
}
