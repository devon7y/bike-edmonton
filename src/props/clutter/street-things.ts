// @ts-nocheck
import { grey, roundedRectangle } from './cafe.ts';

const paintMatt = (e) => ({
  surface: 'paint.matt',
  tint: grey(e),
});
const to = [16, 42, 120];
export const streetThingsTable = {
  newsRed: {
    to,
    build: (out) => drawStreetThings(out, [168, 34, 30], 1, 4),
  },
  newsBlue: {
    to,
    build: (out) => drawStreetThings(out, [30, 66, 132], 2, 5),
  },
  newsYellow: {
    to,
    build: (out) => drawStreetThings(out, [214, 170, 34], 1, 3),
  },
  newsGreen: {
    to,
    build: (out) => drawStreetThings(out, [34, 88, 58], 0, 4),
  },
  newsWhite: {
    to,
    build: (out) => drawStreetThings(out, [206, 206, 200], 2, 6),
  },
  newsBlack: {
    to,
    build: (out) => drawStreetThings(out, [40, 42, 46], 0, 5),
  },
  newsRack: {
    to: [18, 50, 160],
    build,
  },
  pillar: {
    to: [22, 70, 330],
    build: build2,
  },
  chimney: {
    to: [24, 80, 380],
    build: build3,
  },
  newsstand: {
    to: [26, 80, 330],
    build: (out) => drawStreetThings2(out, false),
  },
  newsstandShut: {
    to: [26, 80, 330],
    build: (out) => drawStreetThings2(out, true),
  },
};
function drawStreetThings(out, tint, n, i) {
  const out2 = out.use({
    surface: n === 1 ? 'plastic' : 'steel.painted',
    tint,
    wear: 0.6,
  });
  if (n === 1) {
    out2.box(0, 0, 0, 0.46, 0.06, 0.42, ['bottom']);
    out2.prism(roundedRectangle(0.44, 0.4, 0.05), 0.06, 1.02, {
      top: false,
    });
    out2.prism(roundedRectangle(0.44, 0.4, 0.05), 1.02, 1.1, {
      taper: 0.12,
    });
  } else {
    const out3 = out.use({
      surface: 'iron.painted',
      tint: grey(40),
      wear: 0.7,
    });
    out3.box(0, 0, 0, 0.34, 0.03, 0.34, ['bottom']);
    out3.box(0, 0.03, 0, 0.1, 0.4, 0.1, ['bottom', 'top']);
    out2.box(0, 0.42, 0, 0.5, 0.64, 0.42);
    if (n === 2) {
      out2.box(-0.12, 1.06, -0.02, 0.24, 0.18, 0.3, ['bottom']);
    } else {
      out2.prism(roundedRectangle(0.5, 0.42, 0.03), 1.06, 1.1, {
        taper: 0.1,
      });
    }
  }
  const out3 = out.upTo(1);
  if (!out3) {
    return;
  }
  const c = n === 1 ? 0.2 : 0.21;
  const y = n === 1 ? 0.52 : 0.55;
  const y2 = n === 1 ? 0.94 : 0.98;
  out3
    .use({
      surface: 'glass.dark',
    })
    .box(0, y, c + 0.004, 0.35, y2 - y, 0.008, ['back']);
  const out4 = out3.upTo(0);
  if (!out4) {
    return;
  }
  out4.sign(0, (y + y2) / 2, c + 0.0085, 0.29, y2 - y - 0.04, {
    art: 'paper.front',
    board: null,
  });
  const out5 = out4.use({
    surface: n === 1 ? 'plastic' : 'steel.painted',
    tint: [tint[0] * 0.8, tint[1] * 0.8, tint[2] * 0.8],
    wear: 0.6,
  });
  for (const e of [-1, 1]) {
    out5.box(e * 0.19, y - 0.02, c + 0.01, 0.03, y2 - y + 0.04, 0.02, ['back']);
  }
  out5.box(0, y2, c + 0.01, 0.35, 0.02, 0.02, ['back']);
  out5.box(0, y - 0.02, c + 0.01, 0.35, 0.02, 0.02, ['back']);
  out4.use('steel.brushed').tube(
    [
      [-0.09, y - 0.06, c + 0.01],
      [-0.09, y - 0.06, c + 0.04],
      [0.09, y - 0.06, c + 0.04],
      [0.09, y - 0.06, c + 0.01],
    ],
    0.009,
    5,
  );
  if (n === 2) {
    out4.use('steel.brushed').box(-0.12, 1.12, 0.132, 0.14, 0.08, 0.008, ['back']);
    out4.use(paintMatt(20)).box(-0.12, 1.155, 0.138, 0.05, 0.008, 0.004, ['back']);
  }
  const list = [
    [214, 208, 190],
    [226, 190, 40],
    [60, 120, 160],
    [200, 60, 60],
    [236, 236, 236],
    [40, 40, 44],
  ];
  for (let i2 = 0; i2 < i; i2++) {
    const t = (i2 % 3) - 1;
    const out = out4.use({
      surface: 'paint.matt',
      tint: list[Math.floor(out4.random() * list.length)],
      wear: 0.5,
    });
    const width = 0.05 + out4.random() * 0.07;
    const height = 0.04 + out4.random() * 0.06;
    const y = 0.5 + out4.random() * 0.45;
    const z = (out4.random() - 0.5) * 0.22;
    if (t) {
      out
        .at(t * (n === 1 ? 0.2205 : 0.2505), y, z, (t * -Math.PI) / 2)
        .turn(0, 0, (out4.random() - 0.5) * 0.5)
        .box(0, 0, 0, width, height, 0.0015, ['back']);
    } else {
      out
        .at(z, 0.1 + out4.random() * 0.25 + (n === 1 ? 0 : 0.34), c + 0.001)
        .turn(0, 0, (out4.random() - 0.5) * 0.4)
        .box(0, 0, 0, width, height, 0.0015, ['back']);
    }
  }
}
function build(out) {
  const out2 = out.use({
    surface: 'steel.painted',
    tint: [52, 58, 52],
    wear: 0.4,
  });
  out2.box(0, 0.2, 0, 1.9, 1.06, 0.5);
  out2.prism(roundedRectangle(1.98, 0.58, 0.05), 1.26, 1.3, {
    bottom: true,
  });
  for (const x of [-0.8, 0.8]) {
    out2.box(x, 0, 0, 0.12, 0.2, 0.4, ['bottom', 'top']);
  }
  const out3 = out.upTo(1);
  for (let i = 0; out3 && i < 8; i++) {
    const x = -0.7 + (i % 4) * 0.467;
    const y = 0.27 + (i > 3 ? 0.5 : 0);
    out3
      .use({
        surface: 'steel.painted',
        tint: [70, 77, 70],
        wear: 0.4,
      })
      .box(x, y, 0.252, 0.42, 0.44, 0.02, ['back']);
    const out = out3.upTo(0);
    if (out) {
      out.use('glass.dark').box(x, y + 0.1, 0.264, 0.33, 0.28, 0.006, ['back']);
      out
        .use({
          surface: 'paint.matt',
          tint: [
            [206, 204, 196],
            [196, 70, 56],
            [80, 130, 170],
            [222, 196, 90],
            [210, 208, 200],
            [120, 160, 110],
            [60, 60, 66],
            [206, 200, 186],
          ][i],
          wear: 0.1,
        })
        .box(x, y + 0.12, 0.2685, 0.25, 0.24, 0.001, ['back']);
      out
        .use({
          surface: 'paint.matt',
          tint: i % 2 ? grey(240) : grey(40),
          wear: 0.1,
        })
        .box(x, y + 0.3, 0.2695, 0.21, 0.035, 0.001, ['back']);
      out.use('steel.brushed').box(x, y + 0.04, 0.27, 0.14, 0.025, 0.03, ['back']);
    }
  }
}
function build2(out) {
  const t = 0.28;
  const n = 0.9;
  out.use('concrete').box(0, 0, 0, 0.38, 0.06, 1, ['bottom']);
  out
    .use({
      surface: 'steel.brushed',
      wear: 0.3,
    })
    .prism(roundedRectangle(t, n, 0.06), 0.06, 2.9, {
      top: {
        surface: 'steel.painted',
        tint: grey(60),
      },
    });
  const out2 = out.upTo(1);
  if (!out2) {
    return;
  }
  const list = [
    [
      [22, 60, 116],
      [240, 244, 250],
      [226, 232, 240],
    ],
    [
      [30, 34, 40],
      [250, 214, 90],
      [40, 40, 48],
    ],
  ];
  for (const n of [-1, 1]) {
    const out3 = out2.at((n * t) / 2, 0, 0, (-n * Math.PI) / 2);
    const [s, ink, l] = list[n > 0 ? 0 : 1];
    out3
      .use({
        surface: 'glass.dark',
        gloss: 0.2,
      })
      .box(0, 0.98, 0.002, 0.78, 1.5, 0.008, ['back']);
    out3.sign(0, 1.87, 0.008, 0.7, 1.02, {
      art: n > 0 ? 'shelter.ad.c' : 'shelter.ad.e',
      board: null,
      lit: 'box',
    });
    const out4 = out3
      .pen('glow', {
        shadow: 'none',
      })
      .tint(...s)
      .data(0.06, 0.16, 0, 0.4);
    out4.quad(
      out4.vertex(-0.35, 1.03, 0.0085, 0, 0, 1, 0, 0),
      out4.vertex(0.35, 1.03, 0.0085, 0, 0, 1, 1, 0),
      out4.vertex(0.35, 1.34, 0.0085, 0, 0, 1, 1, 1),
      out4.vertex(-0.35, 1.34, 0.0085, 0, 0, 1, 0, 1),
    );
    if (!(out.lod > 0)) {
      out3.sign(0, 1.185, 0.009, 0.6, 0.2, {
        text:
          n > 0
            ? `FREE CALLS
AND A MAP`
            : `LOOK UP
NICE DAY`,
        letters: 'grotesk',
        ink,
        board: null,
      });
      out3
        .use({
          surface: 'steel.painted',
          tint: grey(34),
          wear: 0.2,
        })
        .box(0, 2.6, 0, 0.78, 0.18, 0.006, ['back']);
    }
  }
  const out3 = out.upTo(0)?.at(0, 0, n / 2);
  if (out3) {
    out3
      .use({
        surface: 'steel.painted',
        tint: grey(30),
      })
      .box(0, 0.9, 0, 0.2, 0.56, 0.012, ['back']);
    out3.use('glass.dark').box(0, 1.18, 0.012, 0.15, 0.21, 0.004, ['back']);
    for (let i = 0; i < 9; i++) {
      out3
        .use('steel.brushed')
        .box(-0.04 + (i % 3) * 0.04, 1 + Math.floor(i / 3) * 0.035, 0.012, 0.026, 0.022, 0.006, ['back']);
    }
    out3
      .use({
        surface: 'paint.gloss',
        tint: [190, 36, 30],
      })
      .box(0, 0.93, 0.012, 0.05, 0.035, 0.008, ['back']);
  }
}
function build3(out) {
  const t = 0.26;
  const list = [
    [0.2, [206, 84, 26]],
    [0.62, [222, 218, 208]],
    [1.04, [206, 84, 26]],
    [1.46, [222, 218, 208]],
    [1.88, [206, 84, 26]],
    [2.3, [222, 218, 208]],
    [2.72, [206, 84, 26]],
    [3.14, [206, 84, 26]],
  ];
  out
    .use({
      surface: 'steel.painted',
      tint: [206, 84, 26],
      wear: 0.7,
    })
    .prism(roundedRectangle(0.86, 0.86, 0.08), 0, 0.1);
  out
    .use({
      surface: 'steel.painted',
      tint: [206, 84, 26],
      wear: 0.7,
    })
    .lathe(
      0,
      0.1,
      0,
      [
        [0.4, 0],
        [0.38, 0.03],
        [t, 0.12],
      ],
      18,
    );
  for (let i = 0; i + 1 < list.length; i++) {
    out
      .use({
        surface: 'plastic',
        tint: list[i][1],
        wear: 0.65,
      })
      .lathe(
        0,
        0,
        0,
        [
          [t, list[i][0]],
          [t, list[i + 1][0]],
        ],
        18,
      );
  }
  out
    .use({
      surface: 'plastic',
      tint: [40, 36, 34],
    })
    .lathe(
      0,
      0,
      0,
      [
        [0.23500000000000001, 3.14],
        [0.23, 2.6],
        [0, 2.58],
      ],
      18,
    );
  out
    .use({
      surface: 'plastic',
      tint: [206, 84, 26],
      wear: 0.6,
    })
    .lathe(
      0,
      0,
      0,
      [
        [t, 3.1],
        [0.28, 3.11],
        [0.28, 3.15],
        [0.23500000000000001, 3.15],
      ],
      18,
    );
  const out2 = out.upTo(0);
  if (out2) {
    for (const e of [0.62, 1.46, 2.3]) {
      out2.use('steel.galvanised').lathe(
        0,
        e - 0.015,
        0,
        [
          [t, 0],
          [0.268, 0.003],
          [0.268, 0.027],
          [t, 0.03],
        ],
        18,
      );
    }
    for (let i = 0; i < 3; i++) {
      const n = (i / 3) * Math.PI * 2 + 0.5;
      out2
        .use({
          surface: 'steel.galvanised',
        })
        .tube(
          [
            [Math.sin(n) * t, 1.9, Math.cos(n) * t],
            [Math.sin(n) * 1.02, 0.03, Math.cos(n) * 1.02],
          ],
          0.006,
          4,
        );
      out2
        .use({
          surface: 'concrete',
        })
        .box(Math.sin(n) * 1.02, 0, Math.cos(n) * 1.02, 0.2, 0.12, 0.2, ['bottom']);
    }
  }
}
function drawStreetThings2(out, t) {
  const width = 3.9;
  const depth = 1.5;
  const out2 = out.use({
    surface: 'steel.painted',
    tint: [66, 70, 74],
    wear: 0.35,
  });
  const out3 = out.use({
    surface: 'steel.brushed',
    wear: 0.3,
  });
  out2.box(0, 0, 0, width, 0.14, depth, ['bottom']);
  for (const x of [-1.89, width / 2 - 0.06]) {
    for (const z of [-0.69, depth / 2 - 0.06]) {
      out3.box(x, 0.14, z, 0.12, 2.36, 0.12, ['bottom', 'top']);
    }
  }
  const out4 = out.use({
    surface: 'steel.painted',
    tint: [84, 88, 92],
    wear: 0.4,
  });
  out4.prism(roundedRectangle(4.2, 2.5, 0.12, 0, 0.3), 2.5, 2.66, {
    bottom: true,
    top: {
      surface: 'roof.silver',
    },
  });
  out4.box(0, 2.66, -0.1, 3.6, 0.1, 1.1, ['bottom']);
  const fn = (out, t, n) => {
    out
      .use({
        surface: 'steel.painted',
        tint: grey(44),
      })
      .box(0, 0.34, 0.01, t + 0.1, 2, 0.04, ['back']);
    out.sign(0, 1.34, 0.032, Math.min(t, 1.26), Math.min(t, 1.26) / 0.686, {
      art: 'shelter.ad.' + 'abdf'[n % 4],
      board: null,
      lit: 'box',
    });
  };
  out2.box(0, 0.14, -0.69, 3.66, 2.36, 0.05, ['bottom', 'top']);
  if (out.lod < 2) {
    fn(out.at(-0.92, 0, -0.715, Math.PI), 1.26, 0);
    fn(out.at(0.92, 0, -0.715, Math.PI), 1.26, 1);
    for (const t of [-1, 1]) {
      const out2 = out.at(t * (width / 2 - 0.06), 0, 0, (-t * Math.PI) / 2);
      out2
        .use({
          surface: 'steel.painted',
          tint: [66, 70, 74],
        })
        .box(0, 0.14, 0, 1.26, 2.36, 0.05, ['bottom', 'top']);
      fn(out2.at(0, 0, 0.025), 1.05, t > 0 ? 2 : 3);
    }
  } else {
    out2.box(0, 0.14, 0, width, 2.36, depth, ['bottom', 'top']);
  }
  const out5 = out.at(0, 0, depth / 2 - 0.06);
  if (t) {
    const out2 = out5.use({
      surface: 'steel.galvanised',
      wear: 0.7,
    });
    if (out.lod) {
      out2.box(0, 0.14, 0, 3.66, 2.36, 0.04);
      return;
    }
    for (let i = 0; i < 30; i++) {
      out2.box(0, 0.14 + i * 0.0787, i % 2 ? 0.012 : 0, 3.66, 0.0787, 0.03, ['back', 'bottom']);
    }
    return;
  }
  out5.use('steel.galvanised').box(0, 2.26, 0, 3.66, 0.24, 0.14, ['top']);
  out2.box(0, 0.14, depth / 2 - 0.2, 3.66, 0.78, 0.26, ['bottom']);
  out3.box(0, 0.92, depth / 2 - 0.1, 3.6999999999999997, 0.04, 0.5);
  out
    .use({
      surface: 'paint.matt',
      tint: grey(46),
    })
    .box(0, 0.96, -0.63, 3.6, 1.3, 0.04);
  const out6 = out.upTo(0);
  if (!out6) {
    out
      .use({
        surface: 'paint.matt',
        tint: [132, 112, 96],
      })
      .box(0, 1, -0.2, 3.5, 1.1, 0.05);
    out
      .use({
        surface: 'paint.matt',
        tint: [140, 122, 112],
      })
      .box(0, 0.2, depth / 2 - 0.05, 3.4, 0.68, 0.05);
    return;
  }
  const list = [
    [206, 44, 40],
    [236, 196, 52],
    [40, 104, 176],
    [54, 140, 84],
    [240, 240, 236],
    [226, 120, 40],
    [120, 70, 150],
    [30, 32, 40],
    [238, 150, 170],
    [96, 180, 200],
    [180, 150, 110],
  ];
  const fn2 = () => list[Math.floor(out6.random() * list.length)];
  const out7 = out6
    .pen('solid', {
      shadow: 'none',
    })
    .surface('paint.gloss', 0.1);
  const fn3 = (x, x2, y, y2, z, z2, point, s) => {
    const distance = Math.hypot(y2 - y, z - z2);
    const ny = (z - z2) / distance;
    const nz = (y2 - y) / distance;
    out7.tint(point[0], point[1], point[2]).shade(s);
    out7.quad(
      out7.vertex(x, y, z, 0, ny, nz, 0, 0),
      out7.vertex(x2, y, z, 0, ny, nz, 0.2, 0),
      out7.vertex(x2, y2, z2, 0, ny, nz, 0.2, 0.2),
      out7.vertex(x, y2, z2, 0, ny, nz, 0, 0.2),
    );
  };
  const fn4 = (e, t, n, r, i, a, o) => {
    const s = fn2();
    const c = fn2();
    const fn = (e) => i - a * e;
    fn3(e, e + n, t, t + r, fn(0), fn(1), s, o);
    fn3(e + n * 0.12, e + n * 0.88, t + r * 0.76, t + r * 0.92, fn(0.76) + 0.003, fn(0.92) + 0.003, c, o);
    fn3(
      e + n * (0.15 + 0.2 * out6.random()),
      e + n * 0.8,
      t + r * 0.1,
      t + r * 0.66,
      fn(0.1) + 0.003,
      fn(0.66) + 0.003,
      [200 + 40 * out6.random(), 160 + 40 * out6.random(), 130 + 40 * out6.random()],
      o,
    );
  };
  for (let i = 0; i < 2; i++) {
    for (let t = -1.75; t < width / 2 - 0.4; t += 0.235) {
      fn4(t, 0.2 + i * 0.35, 0.21, 0.29, 0.77 - i * 0.03, 0.05, 0.85);
    }
  }
  for (let i = 0; i < 4; i++) {
    for (let t = -1.73; t < width / 2 - 0.4; t += 0.25) {
      if (Math.abs(t) > 0.5 || i > 2) {
        fn4(t, 1 + i * 0.3, 0.21, 0.27, -0.45 - i * 0.03, 0.04, 0.5 + i * 0.05);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    for (let x = -1.7; x < width / 2 - 0.3; x += 0.09 + 0.05 * out6.random()) {
      if (x > -0.3 && x < 0.35) {
        continue;
      }
      const tint = fn2();
      out6
        .use({
          surface: 'paint.gloss',
          tint,
          wear: 0.1,
        })
        .box(x, 0.96 + i * 0.035, 0.81 - i * 0.12, 0.075, 0.05, 0.1, ['bottom', 'back']);
    }
  }
  out6.lamp(0, 2.44, 0.35, 0.05, [240, 244, 255], 0.5);
  const out8 = out6
    .pen('glow', {
      shadow: 'none',
    })
    .tint(236, 242, 255)
    .data(0.25, 0.7, 0, 0.1);
  out8.quad(
    out8.vertex(-1.4, 2.48, 0.12, 0, -1, 0, 0, 0),
    out8.vertex(1.4, 2.48, 0.12, 0, -1, 0, 1, 0),
    out8.vertex(1.4, 2.48, 0.22, 0, -1, 0, 1, 1),
    out8.vertex(-1.4, 2.48, 0.22, 0, -1, 0, 0, 1),
  );
}
