// @ts-nocheck
import { bitsOf4, drawBits } from './bits.ts';

const pigeonModelList = [
  [0, 0.004],
  [0.08, 0.024],
  [0.2, 0.031],
  [0.36, 0.052],
  [0.56, 0.062],
  [0.7, 0.05],
  [0.8, 0.036],
  [0.86, 0.029],
  [0.91, 0.029],
  [0.95, 0.025],
  [0.972, 0.01],
  [0.985, 0.005],
  [1, 0.001],
];
const pigeonModelList2 = [
  [0, -0.19],
  [0.2, -0.12],
  [0.36, -0.06],
  [0.56, 0.025],
  [0.7, 0.07],
  [0.8, 0.085],
  [0.87, 0.094],
  [0.92, 0.105],
  [0.965, 0.124],
  [1, 0.144],
];
const pigeonModelList3 = [
  [0, 0.085],
  [0.2, 0.1],
  [0.36, 0.112],
  [0.56, 0.125],
  [0.7, 0.156],
  [0.8, 0.196],
  [0.87, 0.222],
  [0.92, 0.23],
  [0.965, 0.228],
  [1, 0.222],
];
const pigeonModelList4 = [
  [0, 0.12],
  [0.2, 0.122],
  [0.36, 0.12],
  [0.56, 0.12],
  [0.7, 0.128],
  [0.8, 0.138],
  [0.87, 0.144],
  [0.92, 0.146],
  [0.965, 0.142],
  [1, 0.137],
];
const to = [9, 24, 62];
export const pigeonModelTable = {
  standing: {
    to,
    build: (out) => drawPigeonModel(out, false),
  },
  flying: {
    to: [9, 24, 90],
    build: (out) => drawPigeonModel(out, true),
  },
  wingRight: {
    to: [30, 90],
    build: (out) => doPigeonModel(out, 1),
  },
  wingLeft: {
    to: [30, 90],
    build: (out) => doPigeonModel(out, -1),
  },
};
function drawPigeonModel(out, t) {
  const n = t ? pigeonModelList4 : pigeonModelList3;
  drawBits(out, {
    surface: 'cloth',
    wear: 0.1,
    round: [12, 8, 5],
    rows: [16, 9, 5],
    shadow: 'near',
    seed: 0.3,
    at(e, r) {
      const i = bitsOf4(pigeonModelList, r);
      const a = r < 0.3 ? 0.45 + r : 1;
      const o = r < 0.24 ? 1.7 - r * 2.75 : 1.04;
      return [Math.sin(e) * i * o, bitsOf4(n, r) - Math.cos(e) * i * a, bitsOf4(pigeonModelList2, r) * (t ? 1.12 : 1)];
    },
    shade: (e, t, point) => (Math.cos(e) > 0.2 ? 0.62 : 1) * Math.min(1, 0.5 + point[1] * 3),
    colour(e, n) {
      if (n > 0.965) {
        return [58, 54, 54];
      }
      if (n > 0.85) {
        return [74, 82, 96];
      }
      if (n > 0.72) {
        return Math.sin(e * 3) > 0 ? [70, 104, 92] : [98, 80, 108];
      }
      if (n < 0.07) {
        return [44, 48, 56];
      }
      const r = Math.cos(e) < 0.15;
      return !t && r && Math.abs(Math.sin(e)) > 0.45 && ((n > 0.24 && n < 0.3) || (n > 0.37 && n < 0.42))
        ? [44, 46, 52]
        : r
          ? [150, 156, 166]
          : [112, 118, 130];
    },
  });
  const out2 = out.upTo(1);
  if (!out2) {
    return;
  }
  if (!t) {
    for (const t of [-1, 1]) {
      const out3 = out2.use({
        surface: 'plastic',
        tint: [176, 70, 62],
      });
      out3.tube(
        [
          [t * 0.022, 0.085, 0],
          [t * 0.024, 0.006, 0.008],
        ],
        0.0045,
        4,
      );
      if (out.lod === 0) {
        for (const e of [-0.5, 0, 0.5]) {
          out3.tube(
            [
              [t * 0.024, 0.005, 0.006],
              [t * 0.024 + e * 0.03, 0.003, 0.04],
            ],
            0.003,
            3,
          );
        }
      }
    }
  }
  const out3 = out2.upTo(0);
  if (out3) {
    for (const e of [-1, 1]) {
      out3
        .use({
          surface: 'plastic',
          tint: [206, 110, 40],
        })
        .box(e * 0.0255, t ? 0.146 : 0.23, t ? 0.119 : 0.107, 0.004, 0.007, 0.007);
    }
  }
}
function doPigeonModel(sheet, t) {
  const list = [
    [0, 0.06, -0.06],
    [0.1, 0.075, -0.075],
    [0.19, 0.05, -0.085],
    [0.27, -0.01, -0.1],
    [0.315, -0.07, -0.11],
  ];
  const out = sheet
    .pen('solid', {
      shadow: 'near',
    })
    .surface('cloth', 0.1)
    .data(0, 0, 0, 0.3);
  const fn = (e, t) => (e > 2 ? [60, 64, 72] : t ? [84, 90, 100] : [158, 164, 172]);
  for (const ny of [1, -1]) {
    const list2 = list.map(([u, a, o], index) => {
      const fn2 = (c) => {
        const point = fn(index, c);
        out.tint(point[0], point[1], point[2]).shade(ny > 0 ? 1 : 0.8);
        return out.vertex(t * u, 0.012 * Math.sin(u * 9) + ny * 0.001, c ? o : a, 0, ny, 0, u, c ? 0 : 0.1);
      };
      return [fn2(false), fn2(true)];
    });
    for (let i = 0; i + 1 < list2.length; i++) {
      const [a, b] = list2[i];
      const [d, c] = list2[i + 1];
      if (t * ny > 0) {
        out.quad(a, b, c, d);
      } else {
        out.quad(b, a, d, c);
      }
    }
  }
}
