// @ts-nocheck
import { edmonton } from '../../cities/edmonton.ts';
import { bay, shot, signalShapesTable } from '../signal-shapes.ts';
import { steelPainted, tint3 } from './paints.ts';

const signalsTable = {
  surface: 'steel.painted',
  tint: [226, 172, 34],
  wear: 0.45,
};
const tint = [18, 19, 20];
const galvanised = steelPainted([150, 153, 152], 0.35);
const makeDraw = (reach) => (out, n) => {
  if (edmonton.signals === 'across') {
    const y = signalShapesTable.y;
    const arm = out.use(galvanised);
    const middle = [0, y + 0.02, reach * 0.5];
    arm.tube([[0, y - 0.1, 0.05], middle], n === 2 ? 0.09 : 0.078, n === 0 ? 8 : 4);
    arm.tube([middle, [0, y + 0.06, reach]], n === 2 ? 0.07 : 0.056, n === 0 ? 8 : 4);
    if (!n) arm.box(0, y - 0.28, 0.1, 0.24, 0.36, 0.05);
    return;
  }
  const top = signalShapesTable.top;
  const out2 = out.use(steelPainted(tint3, 0.5));
  const y = signalShapesTable.y;
  out2.tube(
    [
      [0, y - 0.08, 0.05],
      [0, y, reach],
    ],
    n === 2 ? 0.062 : 0.048,
    n === 0 ? 8 : 4,
  );
  const o = [
    [0, y - 0.01, reach * 0.52],
    [0, y + 0.045, reach * 0.93],
  ];
  for (const e of o) {
    out2.tube([[0, top - 0.12, 0.06], e], n === 2 ? 0.024 : 0.011, n === 0 ? 5 : 3);
  }
  if (!n) {
    out2.lathe(
      0,
      y - 0.19,
      0,
      [
        [0.1, 0],
        [0.106, 0.02],
        [0.106, 0.2],
        [0.1, 0.22],
      ],
      8,
    );
    out2.lathe(
      0,
      top - 0.22,
      0,
      [
        [0.094, 0],
        [0.1, 0.02],
        [0.1, 0.12],
        [0.094, 0.14],
      ],
      8,
    );
    out2
      .at(0, y, reach)
      .turn(0, -Math.PI / 2)
      .lathe(
        0,
        0,
        0,
        [
          [0.055, -0.03],
          [0.055, 0.01],
          [0, 0.03],
        ],
        8,
      );
  }
};
const signalsList = [
  [-0.06, 0],
  [0.06, 0],
  [0.06, 0.14],
  [-0.06, 0.14],
];
export const signalsTable2 = {
  'signal.pole': {
    to: [30, 100, 1000],
    draw: (out, t) => {
      doSignals(out, 4.75, t);
    },
  },
  'signal.short': {
    to: [30, 100, 700],
    draw: (out, t) => {
      doSignals(out, 3.1, t);
    },
  },
  'signal.tall': {
    to: [36, 120, 1300],
    draw: (out, t) => {
      doSignals(out, signalShapesTable.top, t);
    },
  },
  'signal.arm': {
    to: [36, 120, 900],
    draw: makeDraw(signalShapesTable.reach),
  },
  'signal.arm.long': {
    to: [36, 120, 900],
    draw: makeDraw(signalShapesTable.long),
  },
  'signal.head': {
    to: [40, 110, 520],
    draw,
  },
  'signal.head.across': {
    to: [40, 130, 620],
    draw: drawAcross,
  },
  'signal.head.side': {
    to: [40, 110, 520],
    draw: (out, t) => {
      draw(out, t);
      doSignals2(out, t);
    },
  },
  'signal.walk': {
    to: [30, 80, 260],
    draw: draw2,
  },
  'signal.cabinet': {
    to: [22, 70, 260],
    draw: draw3,
  },
  'signal.button': {
    to: [24],
    draw: draw4,
  },
};
function doSignals(edge, top, n) {
  const out = edge.use(steelPainted(tint3, 0.5));
  if (n === 2) {
    out.lathe(
      0,
      0,
      0,
      [
        [0.15, 0],
        [0.11, top],
      ],
      4,
    );
  } else {
    out.lathe(
      0,
      0,
      0,
      [
        [0.1, 0],
        [0.078, top],
      ],
      8,
    );
    out.lathe(
      0,
      0,
      0,
      [
        [0.24, 0],
        [0.24, 0.06],
        [0.19, 0.1],
        [0.172, 0.62],
        [0.2, 0.66],
        [0.2, 0.7],
        [0.11, 0.78],
      ],
      8,
    );
    if (!n) {
      out.box(0, 0.17, 0.175, 0.16, 0.36, 0.02, ['back']);
      for (let i = 0; i < 4; i++) {
        const t = (i + 0.5) * (Math.PI / 2);
        out.lathe(
          Math.sin(t) * 0.21,
          0.06,
          Math.cos(t) * 0.21,
          [
            [0.022, 0],
            [0.022, 0.04],
            [0, 0.045],
          ],
          6,
        );
      }
      out.lathe(
        0,
        top,
        0,
        [
          [0.086, -0.05],
          [0.086, 0.02],
          [0.05, 0.07],
          [0, 0.085],
        ],
        8,
      );
    }
  }
}
function drawSignals(out, y, lens, r, i) {
  const out2 = out.at(0, y, shot.front).turn(0, -Math.PI / 2);
  const o = 1.95;
  const options = [Math.PI - o, Math.PI + o];
  const sides = i ? 8 : 18;
  out2.lathe(
    0,
    0,
    0,
    [
      [lens, 0],
      [lens * 0.98, r],
    ],
    sides,
    options,
  );
  out2
    .use({
      surface: 'paint.matt',
      tint,
    })
    .lathe(
      0,
      0,
      0,
      [
        [lens * 0.98 - 0.004, r],
        [lens - 0.004, 0],
      ],
      sides,
      options,
    );
}
function draw(edge, t) {
  const out = edge.use(signalsTable);
  const width = shot.width;
  const step = shot.step;
  if (t === 2) {
    out.box(0, -shot.height, 0, width + 0.04, shot.height, 0.24);
    out
      .use({
        surface: 'paint.matt',
        tint,
      })
      .box(0, -shot.height + 0.05, 0.14, width - 0.04, shot.height - 0.1, 0.06, ['back']);
  } else {
    for (let i = 0; i < 3; i++) {
      const y = -shot.first - i * step;
      out.box(0, y - step / 2 + 0.006, -0.01, width, step - 0.012, 0.19);
      if (t === 0) {
        out.box(0, y - step / 2 + 0.02, 0.095, width - 0.03, step - 0.04, 0.022, ['back']);
        out.box(width / 2 + 0.005, y - 0.06, 0.05, 0.02, 0.12, 0.03);
      }
      out
        .at(0, y, shot.front - 0.005)
        .turn(0, -Math.PI / 2)
        .use({
          surface: 'glass.dark',
          tint: [
            [150, 40, 34],
            [150, 112, 40],
            [40, 118, 92],
          ][i],
        })
        .lathe(
          0,
          0,
          0,
          [
            [shot.lens, 0],
            [shot.lens * 0.6, 0.012],
            [0, 0.018],
          ],
          t ? 8 : 16,
        );
      drawSignals(out, y, shot.lens + 0.012, i === 2 ? 0.2 : 0.24, t);
    }
    out.lathe(
      0,
      -0.012,
      -0.01,
      [
        [0.05, 0],
        [0.05, 0.05],
        [0.028, 0.06],
        [0.028, 0.12],
      ],
      t ? 5 : 8,
    );
    if (t === 0) {
      out.lathe(
        0,
        -shot.height - 0.03,
        -0.01,
        [
          [0, 0],
          [0.045, 0.005],
          [0.045, 0.03],
        ],
        8,
      );
    }
  }
}
function drawAcross(edge, t) {
  const y = -shot.hang;
  const { width, step } = shot;
  const long = step * 3;
  const plate = edge.use(steelPainted([118, 121, 122], 0.3));
  plate.box(0, y - 0.29, -0.115, long + 0.28, 0.58, 0.02);
  const out = edge.use(signalsTable);
  out.box(0, y - width / 2, 0, long, width, 0.2);
  if (t === 2) {
    out
      .use({ surface: 'paint.matt', tint })
      .box(0, y - width / 2 + 0.03, 0.12, long - 0.1, width - 0.06, 0.05, ['back']);
    return;
  }
  for (let i = 0; i < 3; i++) {
    const lens = out.at((i - 1) * step, 0, 0);
    if (!t) lens.box(0, y - width / 2 + 0.015, 0.095, step - 0.03, width - 0.03, 0.022, ['back']);
    lens
      .at(0, y, shot.front - 0.005)
      .turn(0, -Math.PI / 2)
      .use({
        surface: 'glass.dark',
        tint: [
          [150, 40, 34],
          [150, 112, 40],
          [40, 118, 92],
        ][i],
      })
      .lathe(
        0,
        0,
        0,
        [
          [shot.lens, 0],
          [shot.lens * 0.6, 0.012],
          [0, 0.018],
        ],
        t ? 8 : 16,
      );
    drawSignals(lens, y, shot.lens + 0.012, 0.24, t);
  }
  const hanger = edge.use(galvanised);
  hanger.box(0, y + width / 2, -0.03, 0.1, shot.hang - width / 2 + 0.1, 0.05);
  if (!t) for (const x of [-0.12, 0.12]) hanger.box(x, y + width / 2, -0.03, 0.04, 0.05, 0.12);
}
function doSignals2(edge, t) {
  if (t === 2) {
    return;
  }
  const out = edge.use(steelPainted(tint3, 0.5));
  const sides = t ? 4 : 6;
  for (const e of [0.08, -shot.height - 0.05]) {
    out.tube(
      [
        [0, e < 0 ? e + 0.06 : e - 0.06, -0.01],
        [0, e, -0.01],
        [0, e, -0.42],
      ],
      0.021,
      sides,
    );
  }
}
function draw2(out, t) {
  const out2 = out.use(steelPainted([42, 43, 42], 0.4));
  const width = bay.width + 0.05;
  const height = bay.height + 0.05;
  const front = bay.front;
  out2.box(0, -height / 2, front / 2 - 0.012, width, height, front - 0.024);
  if (t === 2) {
    return;
  }
  out.use('glass.dark').face([
    [-width / 2 + 0.02, -height / 2 + 0.02, front - 0.008],
    [width / 2 - 0.02, -height / 2 + 0.02, front - 0.008],
    [width / 2 - 0.02, height / 2 - 0.02, front - 0.008],
    [-width / 2 + 0.02, height / 2 - 0.02, front - 0.008],
  ]);
  const depth = 0.11;
  const height2 = 0.008;
  out2.box(0, height / 2 - height2, front + depth / 2 - 0.02, width, height2, depth);
  for (const e of [-1, 1]) {
    out2.box(
      e * (width / 2 - height2 / 2),
      -height / 2 + height * 0.3,
      front + depth / 2 - 0.02,
      height2,
      height * 0.7 - height2,
      depth,
    );
  }
  if (!t) {
    for (const e of [0.14, -0.14]) {
      out2.tube(
        [
          [0, e, 0.01],
          [0, e, -0.17],
        ],
        0.02,
        6,
      );
    }
  }
}
function draw3(out, t) {
  const out2 = out.use(steelPainted([148, 152, 150], 0.55));
  const y = 1.05;
  out2.box(0, y, 0, 0.46, 0.82, 0.36);
  if (!t) {
    out2.box(0, 1.87, 0, 0.5, 0.03, 0.4);
    out2.box(0, 1.1, 0.18, 0.4, 0.72, 0.02, ['back']);
    out2.use(steelPainted([90, 92, 92])).box(0.15, 1.4300000000000002, 0.2, 0.025, 0.1, 0.03, ['back']);
    for (let i = 0; i < 4; i++) {
      out2.use(steelPainted([96, 98, 98])).box(0, 1.67 + i * 0.03, 0.19, 0.24, 0.012, 0.008, ['back']);
    }
    for (const e of [0.15, 0.65]) {
      out2.box(0, y + e, -0.2, 0.1, 0.05, 0.08);
    }
  }
}
function draw4(out, t) {
  if (t) {
    return;
  }
  const z = 0.12;
  out.use(steelPainted([224, 176, 40])).face(signalsList.map(([e, t]) => [e, t + 1.02, z]));
  out.use(steelPainted([60, 62, 62])).box(0, 1.02, 0.09, 0.12, 0.14, 0.055);
  out
    .use('steel.brushed')
    .at(0, 1.09, z)
    .turn(0, -Math.PI / 2)
    .lathe(
      0,
      0,
      0,
      [
        [0.03, 0],
        [0.028, 0.02],
        [0, 0.024],
      ],
      10,
    );
}
