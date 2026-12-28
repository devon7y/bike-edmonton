// @ts-nocheck
import { drawPaints, ink, ironPainted, steelPainted } from './paints.ts';

export const metersTable = {
  'meter.pay': {
    to: [18, 55, 320],
    draw,
  },
  firebox: {
    to: [20, 60, 420],
    draw: draw2,
  },
  'post.bendy': {
    to: [14, 40, 220],
    draw: draw3,
  },
};
function draw(out, t) {
  const out2 = out.use(steelPainted([52, 56, 58], 0.4));
  const r = 0.28;
  drawPaints(
    out2,
    [
      [-0.28 / 2, 0.04],
      [r / 2, 0.04],
      [r / 2, 1.02],
      [r / 2 - 0.09, 1.52],
      [r / 2 - 0.1, 1.6],
      [-0.28 / 2, 1.6],
    ],
    -0.4 / 2,
    0.4 / 2,
  );
  out.use(steelPainted([34, 36, 38], 0.3)).box(0, 0, 0, 0.44, 0.04, 0.32, ['bottom']);
  out.use(steelPainted([232, 176, 36], 0.3)).box(0, 1.6, -0.02, 0.38, 0.07, 0.22000000000000003, ['bottom']);
  out.use(steelPainted([30, 84, 150], 0.3)).box(0, 1.67, -0.02, 0.38, 0.3, 0.22000000000000003, ['bottom']);
  const out3 = out.at(0, 2, -0.02).turn(0, 0.3);
  out3.use(steelPainted([150, 154, 156], 0.3)).box(0, 0, 0, 0.44, 0.025, 0.36);
  out3.use('glass.dark').box(0, 0.025, 0, 0.4, 0.004, 0.32, ['bottom']);
  if (t === 2) {
    return;
  }
  for (const yaw of [0, Math.PI]) {
    out.at(0, 1.82, -0.02, yaw).sign(0, 0, 0.22000000000000003 / 2, 0.2, 0.22, {
      text: 'P',
      letters: 'street',
      ink,
      board: null,
      raised: 0.003,
    });
  }
  if (t) {
    return;
  }
  const out4 = out.at(0, 1.02, r / 2).turn(0, 0.178);
  out4.use(steelPainted([188, 192, 190], 0.3)).box(0, 0.02, 0.002, 0.35000000000000003, 0.46, 0.012, ['back']);
  out4.use('glass.dark').box(0, 0.32, 0.012, 0.2, 0.1, 0.008, ['back']);
  const out5 = out4.use(steelPainted([48, 50, 52], 0.2));
  for (let i = 0; i < 4; i++) {
    for (let i2 = 0; i2 < 3; i2++) {
      out5.box(-0.12 + i2 * 0.032, 0.16 + i * 0.032, 0.012, 0.024, 0.024, 0.01, ['back']);
    }
  }
  out4.use(steelPainted([36, 92, 160], 0.2)).box(0.09, 0.2, 0.012, 0.11, 0.07, 0.012, ['back']);
  out5.box(0.09, 0.225, 0.022, 0.08, 0.008, 0.004, ['back']);
  out4.use(steelPainted([40, 150, 84], 0.2)).box(0.1, 0.11, 0.012, 0.035, 0.035, 0.016, ['back']);
  out4.use(steelPainted([190, 44, 40], 0.2)).box(0.05, 0.11, 0.012, 0.035, 0.035, 0.016, ['back']);
  out.use(steelPainted([30, 32, 34])).box(0, 0.78, r / 2, 0.22, 0.12, 0.016, ['back']);
  out.use('steel.brushed').box(0.13, 0.5, r / 2, 0.03, 0.05, 0.014, ['back']);
  out2.box(0, 0.12, r / 2, 0.34, 0.58, 0.008, ['back']);
}
function draw2(out, t) {
  const out2 = out.use(ironPainted([168, 28, 26], 0.4));
  const sides = t === 0 ? 12 : t === 1 ? 7 : 4;
  if (t === 2) {
    out2.lathe(
      0,
      0,
      0,
      [
        [0.16, 0],
        [0.09, 0.4],
        [0.09, 1],
      ],
      4,
    );
    out2.box(0, 1, 0, 0.34, 0.56, 0.26);
    out2.lathe(
      0,
      1.56,
      0,
      [
        [0.1, 0],
        [0.05, 0.4],
        [0, 0.62],
      ],
      4,
    );
    return;
  }
  out2.lathe(
    0,
    0,
    0,
    [
      [0.21, 0],
      [0.21, 0.06],
      [0.17, 0.1],
      [0.15, 0.26],
      [0.105, 0.34],
      [0.085, 0.42],
      [0.08, 0.86],
      [0.12, 0.93],
      [0.16, 1],
    ],
    8,
  );
  drawPaints(
    out2.at(0, 0, 0, Math.PI / 2),
    [
      [-0.17, 1],
      [0.17, 1],
      [0.17, 1.46],
      [0, 1.58],
      [-0.17, 1.46],
    ],
    -0.13,
    0.13,
  );
  out2.lathe(
    0,
    1.52,
    0,
    [
      [0.06, 0],
      [0.045, 0.1],
      [0.075, 0.14],
      [0.03, 0.2],
      [0.055, 0.3],
      [0.09, 0.36],
      [0.07, 0.38],
    ],
    sides,
  );
  out.use(ironPainted([214, 150, 60], 0.2)).lathe(
    0,
    1.89,
    0,
    [
      [0.06, 0],
      [0.07, 0.05],
      [0.035, 0.13],
      [0, 0.2],
    ],
    t ? 6 : 10,
  );
  const out3 = out.use(ironPainted([196, 36, 32], 0.3));
  for (const yaw of [0, Math.PI]) {
    const out = out3.at(0, 0, 0, yaw);
    out.box(0, 1.05, 0.13, 0.25, 0.36, 0.014, ['back']);
    if (!t) {
      out.use(steelPainted(ink, 0.3)).box(0, 1.26, 0.144, 0.2, 0.1, 0.004, ['back']);
      out.sign(0, 1.31, 0.148, 0.17, 0.06, {
        text: 'FIRE',
        letters: 'street',
        ink: [170, 24, 24],
        board: null,
        raised: 0.002,
      });
      for (const x of [-0.05, 0.05]) {
        out
          .use('steel.brushed')
          .at(x, 1.15, 0.144)
          .turn(0, -Math.PI / 2)
          .lathe(
            0,
            0,
            0,
            [
              [0.028, 0],
              [0.026, 0.014],
              [0, 0.018],
            ],
            10,
          );
      }
    }
  }
}
function draw3(out, t) {
  const sides = t === 0 ? 12 : t === 1 ? 7 : 4;
  out
    .use({
      surface: 'plastic',
      tint: [236, 236, 232],
      wear: 0.5,
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.045, 0.03],
        [0.04, 0.9],
        [0.02, 0.935],
        [0, 0.935],
      ],
      sides,
    );
  if (t !== 2) {
    out.use('rubber').lathe(
      0,
      0,
      0,
      [
        [0.11, 0],
        [0.1, 0.03],
        [0.05, 0.05],
      ],
      sides,
    );
    for (const y of [0.62, 0.76]) {
      out
        .use({
          surface: 'plastic',
          tint: [206, 212, 216],
          wear: 0.15,
          gloss: 0.6,
        })
        .lathe(
          0,
          y,
          0,
          [
            [0.0436, 0],
            [0.0432, 0.08],
          ],
          sides,
        );
    }
  }
}
