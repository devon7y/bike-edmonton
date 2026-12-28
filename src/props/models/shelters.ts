// @ts-nocheck
import { drawPaints2, ink, steelPainted } from './paints.ts';

const length = 4.2;
const depth = 1.45;
const width = 1.28;
const makeDraw = (list) => (out, n) => {
  const out2 = out.use(steelPainted([150, 154, 156], 0.25));
  const out3 = out.use(steelPainted([54, 57, 60], 0.3));
  const a = length / 2;
  out2.box(0, 2.52, 0.06, 4.44, 0.1, 1.75);
  if (n < 2) {
    out3.box(0, 2.45, -0.6749999999999999, 4.3, 0.08, 0.12);
  }
  for (const x of [-2.04, 2.04]) {
    out2.box(x, 0, -0.6749999999999999, 0.1, 2.52, 0.1, ['top', 'bottom']);
  }
  if (n < 2) {
    for (const x of [-0.7, a - length / 3]) {
      out2.box(x, 0, -0.6749999999999999, 0.05, 2.52, 0.05, ['top', 'bottom']);
    }
  }
  const out4 = out.at(2.0100000000000002, 0, 0.08, Math.PI / 2);
  out4.use(steelPainted([150, 154, 156], 0.25)).box(0, 0.28, 0, width, 2.05, 0.2);
  for (const yaw of [0, Math.PI]) {
    const out = out4.at(0, 0, 0, yaw);
    if (n < 2) {
      out.sign(0, 1.3, 0.1, 1.18, 1.86, {
        art: 'shelter.ad.' + list[+!!yaw],
        board: [206, 204, 196],
        lit: 'box',
        raised: 0.004,
      });
    } else {
      out.use(steelPainted([206, 204, 196])).face([
        [-0.56, 0.4, 0.101],
        [0.56, 0.4, 0.101],
        [0.56, 2.2, 0.101],
        [-0.56, 2.2, 0.101],
      ]);
    }
  }
  for (const x of [-0.5, 0.5]) {
    out4.use(steelPainted([54, 57, 60])).box(x, 0, 0, 0.08, 0.28, 0.12, ['top', 'bottom']);
  }
  if (n === 2) {
    return;
  }
  for (const y of [0.2, 1.12, 2.38]) {
    out3.box(-0.06, y, -0.6749999999999999, 3.96, 0.045, 0.035);
  }
  const out5 = out.use('steel.brushed');
  out5.box(-0.5, 0.44, -0.365, 2.6, 0.035, 0.36);
  for (const x of [-1.6, -0.5, 0.6]) {
    out3.box(x, 0, -0.38499999999999995, 0.05, 0.44, 0.24, ['top', 'bottom']);
  }
  if (!n) {
    for (const e of [-1.8, -0.93, -0.07, 0.8]) {
      out5.tube(
        [
          [e, 0.47, -0.22499999999999998],
          [e, 0.64, -0.245],
          [e, 0.64, -0.46499999999999997],
          [e, 0.47, -0.505],
        ],
        0.014,
        6,
      );
    }
  }
  const out6 = out.at(-1.4, 0, -0.645);
  out6.use(steelPainted(ink, 0.15)).box(0, 1.2, 0.01, 0.9, 1.1, 0.03);
  out6.sign(0, 1.75, 0.027, 0.84, 1.04, {
    art: 'shelter.map',
    board: [226, 230, 226],
    raised: 0.002,
  });
  drawPaints2(out, -0.3, 2.515, 0, 2.6, 0.1, [255, 244, 226], 0.03, 0.7);
};
const listShelters = (e, t, n, r, i) => [
  [e, n, i],
  [t, n, i],
  [t, r, i],
  [e, r, i],
];
const sheltersNumber = -1.45 / 2 + 0.05;
const sheltersNumber2 = length / 3;
const sheltersTable = {
  to: [30, 90, 480],
  panes: [
    ...[0, 1, 2].map((e) =>
      listShelters(
        -4.2 / 2 + e * sheltersNumber2 + 0.07,
        -4.2 / 2 + (e + 1) * sheltersNumber2 - 0.07,
        0.22,
        2.38,
        sheltersNumber,
      ),
    ),
    [
      [-2.06, 0.22, depth / 2 - 0.15],
      [-2.06, 0.22, -0.615],
      [-2.06, 2.42, -0.615],
      [-2.06, 2.42, depth / 2 - 0.15],
    ],
  ],
};
export const sheltersTable2 = {
  'bus.shelter': {
    ...sheltersTable,
    draw: makeDraw(['a', 'b']),
  },
  'bus.shelter.b': {
    ...sheltersTable,
    draw: makeDraw(['c', 'd']),
  },
  'bus.shelter.c': {
    ...sheltersTable,
    draw: makeDraw(['e', 'f']),
  },
};
export const sheltersTable3 = {
  length,
  depth,
};
