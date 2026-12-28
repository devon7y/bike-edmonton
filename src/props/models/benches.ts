// @ts-nocheck
import { drawPaints, ironPainted, listPaints, steelPainted } from './paints.ts';

export const benchesTable = {
  'bench.park': 0.95,
  'bench.plain': 1.2,
  'bench.city': 2.1,
  'bench.stone': 1.8,
};
const benchesTable2 = {
  surface: 'wood.painted',
  tint: [52, 70, 56],
  wear: 0.5,
};
const benchesTable3 = {
  surface: 'wood.weathered',
  tint: [206, 186, 160],
  wear: 0.35,
};
const benchesList = [
  [0.235, 0.425, -0.5],
  [0.155, 0.447, 0.05],
  [0.065, 0.44, 0.1],
  [-0.025, 0.43, 0.1],
  [-0.115, 0.425, 0.12],
  [-0.205, 0.52, 1.3],
  [-0.235, 0.62, 1.32],
  [-0.262, 0.72, 1.34],
  [-0.288, 0.82, 1.36],
];
const to = [18, 55, 320];
export const benchesTable4 = {
  'bench.park': {
    to,
    draw: draw2,
  },
  'bench.park.end': {
    to,
    draw,
  },
  'bench.plain': {
    to,
    draw: draw3,
  },
  'bench.plain.end': {
    to,
    draw: draw4,
  },
  'bench.city': {
    to,
    draw: draw5,
  },
  'bench.stone': {
    to,
    draw: draw6,
  },
};
function drawBenches(out, x, x2, r) {
  if (r === 2) {
    drawPaints(
      out,
      [
        [0.27, 0.38],
        [0.27, 0.44],
        [-0.14, 0.44],
        [-0.3, 0.86],
        [-0.33, 0.86],
        [-0.18, 0.38],
      ],
      x,
      x2,
    );
  } else {
    for (const [i, a, o] of benchesList) {
      const cos = Math.cos(o) * 0.038;
      const sin = Math.sin(o) * 0.038;
      const l = 0.014;
      const u = -Math.sin(o) * l;
      const cos2 = Math.cos(o) * l;
      drawPaints(
        out,
        [
          [i + cos, a - sin],
          [i + cos - u * 0, a - sin + cos2],
          [i - cos, a + sin + cos2],
          [i - cos, a + sin],
        ].map((point, index) => [point[0] + (index === 1 || index === 2 ? -u : u), point[1] - cos2 * 0.5]),
        x,
        x2,
        {
          cheeks: !r,
        },
      );
    }
  }
}
function draw(out, t) {
  const out2 = out.use(ironPainted([34, 50, 42], 0.4));
  const r = t === 0 ? 18 : t === 1 ? 9 : 6;
  const radius = t === 2 ? 0.024 : 0.017;
  out2.tube(
    Array.from(
      {
        length: r + 1,
      },
      (_, index) => {
        const n = (index / r) * Math.PI * 2;
        return [0, 0.57 + Math.cos(n) * 0.125, 0.09 + Math.sin(n) * 0.165];
      },
    ),
    radius,
    t === 0 ? 6 : 4,
  );
  out2.tube(
    [
      [0, 0, 0.27],
      [0, 0.2, 0.21],
      [0, 0.39, 0.24],
    ],
    radius * 1.2,
    t === 0 ? 6 : 4,
  );
  out2.tube(
    [
      [0, 0, -0.3],
      [0, 0.22, -0.2],
      [0, 0.41, -0.15],
      [0, 0.88, -0.32],
    ],
    radius * 1.2,
    t === 0 ? 6 : 4,
  );
  out2.tube(
    [
      [0, 0.4, 0.24],
      [0, 0.405, -0.15],
    ],
    radius,
    t === 0 ? 6 : 4,
  );
}
function draw2(out, t) {
  const x = benchesTable['bench.park'] / 2;
  drawBenches(out.use(benchesTable2), -x, x, t);
  draw(out.at(-x, 0, 0), t);
}
function draw3(out, t) {
  const x = benchesTable['bench.plain'] / 2;
  drawBenches(out.use(benchesTable3), -x, x, t);
  draw4(out.at(-x, 0, 0), t);
}
function draw4(out, t) {
  drawPaints(
    out.use({
      surface: 'concrete',
      wear: 0.5,
    }),
    [
      [-0.3, 0],
      [0.25, 0],
      [0.27, 0.4],
      [-0.1, 0.4],
      [-0.27, 0.88],
      [-0.35, 0.88],
      [-0.25, 0.4],
    ],
    -0.05,
    0.05,
  );
}
function draw5(out, t) {
  const out2 = out.use(steelPainted([120, 124, 126], 0.3));
  const r = 2.1;
  const i = 0.012;
  const a = [
    [0.27, 0.41],
    [0.25, 0.445],
    [0.2, 0.452],
    [-0.12, 0.43],
    [-0.17, 0.45],
    [-0.27, 0.84],
    [-0.285, 0.85],
  ];
  drawPaints(out2, [...a, ...[...a].reverse().map(([e, t]) => [e - i * 0.4, t - i * 1.4])], -2.1 / 2, r / 2);
  for (const x of [-0.75, 0.75]) {
    out2.box(x, 0, -0.02, 0.07, 0.42, 0.07, ['top', 'bottom']);
    if (t < 2) {
      out2.box(x, 0, -0.02, 0.2, 0.012, 0.34, ['bottom']);
      out2.box(x, 0.385, 0, 0.06, 0.035, 0.42);
    }
  }
  if (t === 2) {
    return;
  }
  for (const e of [-1.02, -2.1 / 6, r / 6, r / 2 - 0.03]) {
    out2.tube(
      [
        [e, 0.44, 0.2],
        [e, 0.6, 0.18],
        ...listPaints(0.6, 0.13, 0.05, 0.05, Math.PI / 2, 0, t ? 2 : 4, e),
        [e, 0.65, -0.1],
        [e, 0.62, -0.2],
      ],
      0.016,
      t ? 4 : 6,
    );
  }
  if (t) {
    return;
  }
  const out3 = out.use({
    surface: 'paint.matt',
    tint: [40, 42, 44],
  });
  const fn = (e) => 0.4525 + ((e - 0.2) * 0.022) / 0.32;
  for (let i = 0; i < 26; i++) {
    for (let i2 = 0; i2 < 5; i2++) {
      const n = -2.1 / 2 + 0.08 + i * 0.0775;
      const r = 0.17 - i2 * 0.062;
      const i3 = 0.011;
      out3.face([
        [n - i3, fn(r + i3) + 0.001, r + i3],
        [n + i3, fn(r + i3) + 0.001, r + i3],
        [n + i3, fn(r - i3) + 0.001, r - i3],
        [n - i3, fn(r - i3) + 0.001, r - i3],
      ]);
    }
  }
}
function draw6(out, t) {
  const out2 = out.use({
    surface: 'stone.granite',
    wear: 0.35,
  });
  out2.box(0, 0.35, 0, 1.8, 0.11, 0.5);
  for (const x of t === 2 ? [0] : [-0.6, 0.6]) {
    out2.box(x, 0, 0, t === 2 ? 1.5 : 0.22, 0.35, 0.4, ['top', 'bottom']);
  }
}
