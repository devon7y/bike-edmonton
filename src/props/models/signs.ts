// @ts-nocheck
import { ink, paintsTable, steelPainted } from './paints.ts';

const tint = [178, 26, 32];
const signsTable = {
  surface: 'steel.galvanised',
  tint: [205, 206, 206],
  wear: 0.5,
};
const listSigns = (length, t, n = 0) =>
  Array.from(
    {
      length,
    },
    (_, index) => {
      const a = n + (index / length) * Math.PI * 2;
      return [Math.cos(a) * t, Math.sin(a) * t];
    },
  );
const listSigns2 = (e, t) => [
  [-e / 2, -t / 2],
  [e / 2, -t / 2],
  [e / 2, t / 2],
  [-e / 2, t / 2],
];
const doSigns = (edge, t, z) => {
  for (const y of t) {
    edge
      .use('steel.brushed')
      .at(0, y, z)
      .turn(0, -Math.PI / 2)
      .lathe(
        0,
        0,
        0,
        [
          [0.01, 0],
          [0.01, 0.004],
          [0, 0.006],
        ],
        6,
      );
  }
};
const makeDraw =
  (e, t = false) =>
  (out, r) => {
    if (!t) {
      doSigns2(out, 3.05, r);
    }
    for (const yaw of t ? [0] : [0, Math.PI]) {
      doSigns4(
        out.at(0, 0, 0, yaw),
        e * (yaw ? -1 : 1) > 0 ? 'road.oneway' : 'road.oneway.left',
        0.91,
        0.305,
        t ? 0 : 2.85,
        t ? 0.004 : 0.03,
        r,
        [120, 120, 120],
      );
    }
  };
const makeDraw2 =
  (e = false) =>
  (out, n) => {
    if (!e) {
      doSigns2(out, 2.95, n);
    }
    doSigns4(out, 'road.donotenter', 0.76, 0.76, e ? 0 : 2.55, e ? 0.004 : 0.03, n, [196, 74, 72]);
  };
const makeDraw3 = (e, t) => (out, r) => {
  doSigns2(out, 2.95, r, t);
  let i = 2.9;
  for (const art of e) {
    const e = art.endsWith('busstop') ? 0.76 : 0.46;
    for (const yaw of [0, Math.PI]) {
      doSigns4(out.at(0, 0, 0, yaw), art, 0.305, e, i - e / 2, 0.029, r, ink);
    }
    i -= e + 0.02;
  }
};
const to = [18, 44, 420];
export const signsTable2 = {
  'sign.stop': {
    to: [30, 100, 620],
    draw,
  },
  'sign.oneway': {
    to,
    draw: makeDraw(1),
  },
  'sign.oneway.left': {
    to,
    draw: makeDraw(-1),
  },
  'sign.noentry': {
    to: [28, 90, 520],
    draw: makeDraw2(),
  },
  'plate.oneway': {
    to,
    draw: makeDraw(1, true),
  },
  'plate.oneway.left': {
    to,
    draw: makeDraw(-1, true),
  },
  'plate.noentry': {
    to,
    draw: makeDraw2(true),
  },
  'sign.parking.a': {
    to,
    draw: makeDraw3(['road.parking.a'], true),
  },
  'sign.parking.b': {
    to,
    draw: makeDraw3(['road.parking.b', 'road.parking.c'], true),
  },
  'sign.parking.c': {
    to,
    draw: makeDraw3(['road.parking.d', 'road.parking.e'], false),
  },
  'sign.parking.d': {
    to,
    draw: makeDraw3(['road.parking.f', 'road.parking.c', 'road.parking.g'], true),
  },
  'sign.bikelane': {
    to,
    draw: makeDraw3(['road.bikelane'], true),
  },
  'sign.blades': {
    to,
    draw: draw3,
  },
  'bus.pole': {
    to: [28, 90, 460],
    draw: draw2,
  },
};
function doSigns2(edge, height, n, r = false) {
  const out = edge.use(paintsTable);
  if (n) {
    out.box(0, 0, 0, n === 2 ? 0.07 : 0.055, height, n === 2 ? 0.07 : 0.045, ['bottom']);
  } else {
    if (r) {
      out.box(0, 0, -0.014, 0.034, height, 0.008, ['bottom']);
      for (const e of [-1, 1]) {
        out.box(e * 0.02, 0, 0, 0.007, height, 0.036, ['bottom']);
        out.box(e * 0.033, 0, 0.016, 0.026, height, 0.006, ['bottom']);
      }
    } else {
      out.box(0, 0, 0, 0.051, height, 0.051, ['bottom']);
      const out2 = edge.use({
        surface: 'paint.matt',
        tint: [52, 52, 52],
      });
      for (let i = 0.3; i < height - 0.05; i += 0.1) {
        for (const t of [-1, 1]) {
          out2.face(
            [
              [-0.006, i, t * 0.0262],
              [0.006, i, t * 0.0262],
              [0.006, i + 0.012, t * 0.0262],
              [-0.006, i + 0.012, t * 0.0262],
            ].map((point) => [point[0] * t, point[1], point[2]]),
          );
        }
      }
    }
    edge.use('concrete').box(0, 0, 0, 0.16, 0.012, 0.16, ['bottom']);
  }
}
function doSigns3(edge, list, n, r, steelPainted, a = true) {
  edge.use(steelPainted).face(list.map(([e, t]) => [e, n + t, r]));
  if (a) {
    edge.use(signsTable).face([...list].reverse().map(([e, t]) => [e, n + t, r - 0.004]));
  }
}
function doSigns4(edge, art, n, r, i, a, o, ink) {
  if (o === 2) {
    doSigns3(edge, listSigns2(n, r), i, a, steelPainted(ink, 0.25));
  } else {
    edge.sign(0, i, a, n, r, {
      art,
    });
    if (!o) {
      doSigns(edge, [i + r * 0.42, i - r * 0.42], a + 0.007);
    }
  }
}
function draw(edge, t) {
  doSigns2(edge, 2.85, t, true);
  if (t < 2) {
    doSigns4(edge, 'road.stop', 0.76, 0.76, 2.45, 0.034, t, tint);
  } else {
    doSigns3(edge, listSigns(8, 0.4, Math.PI / 8), 2.45, 0.034, steelPainted(tint, 0.25));
  }
}
function draw2(out, t) {
  const out2 = out.use(steelPainted([118, 122, 124], 0.35));
  out2.lathe(
    0,
    0,
    0,
    t
      ? [
          [0.042, 0],
          [0.042, 3.3],
        ]
      : [
          [0.1, 0],
          [0.1, 0.015],
          [0.045, 0.05],
          [0.042, 0.1],
          [0.042, 3.26],
          [0.03, 3.3],
          [0, 3.31],
        ],
    t === 2 ? 4 : 10,
  );
  for (const yaw of [0, Math.PI]) {
    const out2 = out.at(0, 0, 0, yaw);
    if (t < 2) {
      out2.sign(0, 2.78, 0.05, 0.36, 0.78, {
        art: 'road.busstop',
      });
    } else {
      doSigns3(out2, listSigns2(0.36, 0.78), 2.78, 0.05, steelPainted([28, 72, 142], 0.3), false);
    }
  }
  if (
    t !== 2 &&
    (out2.box(0, 1.12, 0.075, 0.3, 0.52, 0.06),
    out.use(steelPainted(ink, 0.2)).face([
      [-0.13, 1.15, 0.106],
      [0.13, 1.15, 0.106],
      [0.13, 1.61, 0.106],
      [-0.13, 1.61, 0.106],
    ]),
    !t)
  ) {
    const out2 = out.use({
      surface: 'paint.matt',
      tint: [96, 100, 108],
    });
    for (let i = 0; i < 9; i++) {
      out2.face([
        [-0.11, 1.18 + i * 0.04, 0.107],
        [0.09 - (i % 3) * 0.03, 1.18 + i * 0.04, 0.107],
        [0.09 - (i % 3) * 0.03, 1.192 + i * 0.04, 0.107],
        [-0.11, 1.192 + i * 0.04, 0.107],
      ]);
    }
  }
}
function draw3(out, t) {
  doSigns2(out, 3.5, t);
}
