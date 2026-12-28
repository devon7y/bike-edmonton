// @ts-nocheck
import { survey } from '../subway-shapes.ts';
import { drawPaints2, drawPaints3, ironPainted as ironPainted2, steelPainted, tint4 } from './paints.ts';

const ironPainted = ironPainted2(tint4, 0.35);
const subwayTable = {
  surface: 'tile.white',
  tint: [236, 236, 230],
  wear: 0.5,
};
const tint = [26, 28, 28];
const subwayNumber = 0.178;
const subwayNumber2 = 0.285;
const subwayNumber3 = 14;
export const subwayTable2 = {
  'subway.stair': {
    to: [30, 90, 520],
    draw: draw2,
  },
  'subway.globe': {
    to: [24, 70, 420],
    draw,
  },
  'subway.lift': {
    to: [30, 90, 520],
    draw: draw3,
  },
};
function drawSubway(out, t) {
  const half = survey.half;
  const top = -survey.top;
  const end = survey.end;
  const a = -14 * subwayNumber;
  const top2 = top + subwayNumber3 * subwayNumber2;
  const end2 = end + 1.5;
  const c = -0.42;
  const out2 = out.use(subwayTable).pen('solid');
  for (const e of [-1, 1]) {
    const list = [top, top + 1.4, top2, end2];
    for (let i = 0; i + 1 < list.length; i++) {
      const s = e < 0 ? list[i + 1] : list[i];
      const u = e < 0 ? list[i] : list[i + 1];
      const fn = (e) => (e > end ? c : 0);
      const fn2 = (e, t) => Math.max(0.3, 1 - (e - top) / 7 + t * 0.1);
      const fn3 = (z, y) => {
        out2.shade(fn2(z, y));
        return out2.vertex(e * half, y, z, -e, 0, 0, -e * z, y - a);
      };
      const m = list[i] >= end - 0.01 ? c : fn(0);
      out2.quad(fn3(s, a), fn3(u, a), fn3(u, m), fn3(s, m));
    }
  }
  const out3 = out
    .use({
      surface: 'concrete',
      tint: [196, 194, 188],
      wear: 0.7,
    })
    .pen('solid');
  const d = t ? subwayNumber3 / 2 : subwayNumber3;
  const f = 2.492 / d;
  const p = (subwayNumber3 * subwayNumber2) / d;
  for (let i = 0; i < d; i++) {
    const a = -i * f;
    const top2 = top + i * p;
    const s = Math.max(0.45, 1 - (i / d) * 0.55);
    const fn = (list, nx, ny, nz) => {
      const i = list.map((point) =>
        out3.vertex(point[0], point[1], point[2], nx, ny, nz, point[0], point[2] + point[1]),
      );
      out3.quad(i[0], i[1], i[2], i[3]);
    };
    out3.shade(s);
    if (i) {
      fn(
        [
          [-half, a, top2 + p],
          [half, a, top2 + p],
          [half, a, top2],
          [-half, a, top2],
        ],
        0,
        1,
        0,
      );
    }
    out3.shade(s * 0.6);
    fn(
      [
        [half, a - f, top2 + p],
        [-half, a - f, top2 + p],
        [-half, a, top2 + p],
        [half, a, top2 + p],
      ],
      0,
      0,
      1,
    );
    if (!t) {
      out3.shade(s);
      const out2 = out
        .use({
          surface: 'paint.matt',
          tint: [206, 170, 52],
          wear: 0.6,
        })
        .pen('solid', {
          shadow: 'none',
        });
      out2.shade(s);
      const r = [
        [-half + 0.03, a + 0.003, top2 + p],
        [half - 0.03, a + 0.003, top2 + p],
        [half - 0.03, a + 0.003, top2 + p - 0.045],
        [-half + 0.03, a + 0.003, top2 + p - 0.045],
      ].map((point) => out2.vertex(point[0], point[1], point[2], 0, 1, 0, point[0], point[2]));
      if (i) {
        out2.quad(r[0], r[1], r[2], r[3]);
      }
    }
  }
  const out4 = out
    .use({
      surface: 'concrete',
      wear: 0.7,
    })
    .pen('solid');
  const fn = (e, t, r, ny, a) => {
    out4.shade(a);
    const o = [
      [-half, e, r],
      [half, e, r],
      [half, e, t],
      [-half, e, t],
    ].map((point) => out4.vertex(point[0], point[1], point[2], 0, ny, 0, point[0], point[2]));
    if (ny > 0) {
      out4.quad(o[0], o[1], o[2], o[3]);
    } else {
      out4.quad(o[3], o[2], o[1], o[0]);
    }
  };
  fn(a, top2, end2, 1, 0.45);
  fn(c, end, end2, -1, 0.3);
  out.use(subwayTable).face([
    [half, c, end],
    [-half, c, end],
    [-half, 0, end],
    [half, 0, end],
  ]);
  out
    .use({
      surface: 'paint.matt',
      tint: [12, 12, 13],
    })
    .face([
      [half, a, end2],
      [-half, a, end2],
      [-half, c, end2],
      [half, c, end2],
    ]);
  drawPaints2(out, 0, -0.43, end + 0.6, 1.1, 0.12, [226, 240, 255], 0.5, 0.5);
  if (!t) {
    for (const t of [-1, 1]) {
      out.use('steel.brushed').tube(
        [
          [t * (half - 0.07), 0.86, top - 0.1],
          [t * (half - 0.07), 0.86, top + 0.1],
          [t * (half - 0.07), -1.592, top2],
          [t * (half - 0.07), -1.592, end2],
        ],
        0.02,
        6,
      );
    }
  }
}
function doSubway(edge, t) {
  const out = edge.use(ironPainted);
  const half = survey.half + survey.kerb / 2;
  const top = -survey.top;
  const end = survey.end + survey.kerb / 2;
  const o = 1.06;
  const height = 0.14;
  const out2 = edge.use({
    surface: 'stone.granite',
    tint: [226, 224, 220],
    wear: 0.55,
  });
  for (const e of [-1, 1]) {
    out2.box(e * half, 0, (top + end + survey.kerb / 2) / 2, survey.kerb, height, end - top + survey.kerb / 2, [
      'bottom',
    ]);
  }
  out2.box(0, 0, end, survey.half * 2, height, survey.kerb, ['bottom', 'left', 'right']);
  const l = [
    [[-half, height, end], [-half, height, top + 0.1], 3],
    [[half, height, top + 0.1], [half, height, end], 3],
    [[half, height, end], [-half, height, end], 1],
  ];
  for (const [point, point2, i] of l) {
    const fn = (t, n) => [point[0] + (point2[0] - point[0]) * t, point[1] + n, point[2] + (point2[2] - point[2]) * t];
    const distance = Math.hypot(point2[0] - point[0], point2[2] - point[2]);
    out.tube([fn(0, o), fn(1, o)], 0.032, t ? 4 : 8);
    out.tube([fn(0, 0.92), fn(1, 0.92)], 0.016, 4);
    out.tube([fn(0, 0.1), fn(1, 0.1)], 0.018, 4);
    if (t < 2) {
      for (let i2 = 0; i2 <= i; i2++) {
        const point = fn(i2 / i, 0);
        out.box(point[0], height, point[2], 0.07, 1.09, 0.07, ['bottom']);
        if (!t) {
          out.lathe(
            point[0],
            1.2300000000000002,
            point[2],
            [
              [0.045, 0],
              [0.05, 0.02],
              [0.03, 0.05],
              [0.036, 0.08],
              [0, 0.12],
            ],
            8,
          );
        }
      }
    }
    const distance2 = Math.round(distance / (t === 0 ? 0.125 : t === 1 ? 0.25 : 0.5));
    for (let i = 1; i < distance2; i++) {
      out.tube([fn(i / distance2, 0.1), fn(i / distance2, 0.92)], t ? 0.012 : 0.0085, t ? 3 : 4);
    }
    if (!t) {
      for (let i = 0; i < distance2; i += 2) {
        const point = fn((i + 1) / distance2, 0.99);
        if (i + 1 < distance2) {
          out.box(point[0], point[1] - 0.045, point[2], 0.05, 0.09, 0.05);
        }
      }
    }
  }
  for (const e of [-1, 1]) {
    const out2 = out.at(e * half, 0, top + 0.02);
    out2.lathe(
      0,
      0,
      0,
      t === 2
        ? [
            [0.09, 0],
            [0.06, 2.2],
          ]
        : [
            [0.13, 0],
            [0.13, 0.22],
            [0.09, 0.3],
            [0.075, 0.36],
            [0.062, 1.3],
            [0.085, 1.34],
            [0.085, 1.38],
            [0.055, 1.42],
            [0.045, 2.12],
            [0.08, 2.17],
            [0.1, 2.22],
            [0.1, 2.25],
          ],
      t === 2 ? 4 : t ? 6 : 12,
    );
    drawSubway2(out2, 2.24, 0, t);
  }
}
function drawSubway2(out, y, z, r) {
  const sides = r === 0 ? 16 : r === 1 ? 9 : 6;
  const a = 0.19;
  const from = Array.from(
    {
      length: r === 2 ? 5 : 9,
    },
    (_, index) => {
      const n = 0.35 + ((Math.PI - 0.35) * index) / (r === 2 ? 4 : 8);
      return [Math.sin(n) * a, a - Math.cos(n) * a];
    },
  );
  const s = Math.floor(from.length / 2);
  drawPaints3(out, 0, y, z, from.slice(0, s + 1), sides, [238, 240, 226], 0.03, 0.5);
  drawPaints3(out, 0, y, z, from.slice(s), sides, [40, 150, 92], 0.03, 0.5);
}
function draw(out, t) {
  const out2 = out.use(ironPainted);
  out2.tube(
    [
      [0, 0.1, 0.02],
      [0, 0.06, 0.2],
      [0, 0.2, 0.26],
    ],
    0.022,
    t ? 4 : 7,
  );
  out2.box(0, 0, 0.015, 0.1, 0.24, 0.03, ['back']);
  out2.lathe(
    0,
    0.18,
    0.26,
    [
      [0.03, 0],
      [0.09, 0.05],
      [0.1, 0.08],
    ],
    t ? 6 : 12,
  );
  drawSubway2(out, 0.25, 0.26, t);
}
function draw2(out, t) {
  drawSubway(out, t);
  doSubway(out, t);
}
function draw3(out, t) {
  const out2 = out.use(steelPainted([128, 132, 134], 0.3));
  const r = 2.3;
  const i = 2.5;
  out
    .use({
      surface: 'stone.granite',
      wear: 0.4,
    })
    .box(0, 0, 0, 2.4, 0.16, 2.6, ['bottom']);
  out2.box(0, 2.68, 0, 2.8, 0.14, 3);
  out2.box(0, 2.82, 0, 2.0999999999999996, 0.24, 2.3, ['bottom']);
  out
    .use({
      surface: 'glass.dark',
      tint: [120, 134, 138],
    })
    .box(0, 0.16, 0, 2.2199999999999998, 2.52, 2.42, ['top', 'bottom']);
  for (const e of [-1, 1]) {
    for (const t of [-1, 1]) {
      out2.box((e * r) / 2, 0.16, (t * i) / 2, 0.12, 2.52, 0.12, ['bottom', 'top']);
    }
  }
  if (t === 2) {
    return;
  }
  for (const y of [0.16, 1.1, 2.56]) {
    for (const t of [-1, 1]) {
      out2.box(0, y, (t * i) / 2, 2.1799999999999997, 0.1, 0.06);
    }
    for (const t of [-1, 1]) {
      out2.box((t * r) / 2, y, 0, 0.06, 0.1, 2.38);
    }
  }
  const out3 = out.at(0, 0.16, -2.5 / 2 - 0.02, Math.PI);
  out3.use('steel.brushed').box(0, 0, 0, 1.1, 2.15, 0.05, ['bottom']);
  out3
    .use({
      surface: 'paint.matt',
      tint,
    })
    .box(0, 0, 0.026, 0.012, 2.12, 0.004, ['back']);
  out3.use(steelPainted([30, 32, 34])).box(0, 2.22, 0, 1.5, 0.3, 0.08);
  drawPaints2(out, 0, 2.675, -2.5 / 2 - 0.12, 1.2, 0.1, [240, 244, 255], 0.05, 0.6);
  if (!t) {
    out3.use('steel.brushed').box(0.78, 0.95, 0.02, 0.12, 0.26, 0.04);
  }
}
