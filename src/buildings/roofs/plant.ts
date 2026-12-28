// @ts-nocheck
const plantTable = {
  surface: 'steel.galvanised',
  wear: 0.55,
};
const plantTable2 = {
  surface: 'panel.metal',
  tint: [178, 176, 166],
  wear: 0.55,
};
const plantTable3 = {
  surface: 'panel.metal',
  tint: [204, 204, 198],
  wear: 0.5,
};
const plantTable4 = {
  surface: 'mesh.dark',
  wear: 0.6,
};
const plantTable5 = {
  surface: 'iron.painted',
  tint: [70, 68, 64],
  wear: 0.7,
};
const plantTable6 = {
  surface: 'glass.dark',
  tint: [255, 255, 255],
  wear: 0.5,
};
const plantList = [
  [92, 112, 52],
  [74, 92, 46],
  [120, 122, 58],
  [104, 84, 44],
];
export const plantTable7 = {
  'roof.unit': {
    w: 2.7,
    d: 1.5,
    h: 1.5,
    to: [55, 160, 520],
    draw: makeDraw(2.4, 1.4, 1.2, 1, plantTable2),
  },
  'roof.unit.long': {
    w: 4.9,
    d: 2.2,
    h: 1.9,
    to: [70, 200, 800],
    draw: makeDraw(4.4, 2, 1.6, 2, plantTable3),
  },
  'roof.unit.great': {
    w: 8.6,
    d: 2.9,
    h: 2.7,
    to: [90, 260, 1200],
    draw: makeDraw(8, 2.6, 2.4, 4, plantTable2),
  },
  'roof.condenser': {
    w: 1,
    d: 1,
    h: 1.1,
    to: [40, 110, 330],
    draw,
  },
  'roof.splits': {
    w: 2.4,
    d: 0.7,
    h: 1.8,
    to: [45, 130, 480],
    draw: draw2,
  },
  'roof.cooler': {
    w: 4.2,
    d: 3.6,
    h: 5,
    to: [90, 260, 1500],
    draw: draw3,
  },
  'roof.fan': {
    w: 0.9,
    d: 0.9,
    h: 0.8,
    to: [40, 300],
    draw: makeDraw2(0.42, 0.75),
  },
  'roof.fan.wide': {
    w: 1.5,
    d: 1.5,
    h: 1.1,
    to: [55, 420],
    draw: makeDraw2(0.72, 1.05),
  },
  'roof.upblast': {
    w: 1.2,
    d: 1.2,
    h: 1.2,
    to: [45, 380],
    draw: draw4,
  },
  'roof.pipes': {
    w: 1,
    d: 0.6,
    h: 0.8,
    to: [35, 200],
    draw: draw5,
  },
  'roof.gooseneck': {
    w: 0.4,
    d: 1,
    h: 1.1,
    to: [35, 260],
    draw: draw6,
  },
  'roof.turbine': {
    w: 0.6,
    d: 0.6,
    h: 0.9,
    to: [35, 260],
    draw: draw7,
  },
  'roof.dish': {
    w: 0.8,
    d: 0.9,
    h: 1.3,
    to: [40, 300],
    draw: draw8,
  },
  'roof.aerial': {
    w: 0.6,
    d: 0.6,
    h: 3.3,
    to: [60, 220, 450],
    draw: draw9,
  },
  'roof.cells': {
    w: 1.4,
    d: 1.4,
    h: 3.4,
    to: [60, 180, 900],
    draw: draw10,
  },
  'roof.mast': {
    w: 1.2,
    d: 1.2,
    h: 13,
    to: [90, 350, 2500],
    draw: draw11,
  },
  'roof.skylight': {
    w: 2.2,
    d: 1.5,
    h: 1,
    to: [55, 450],
    draw: makeDraw3(2, 1.3, 0.5, 4),
  },
  'roof.skylight.square': {
    w: 1.5,
    d: 1.5,
    h: 1,
    to: [55, 400],
    draw: makeDraw3(1.3, 1.2, 0.42, 3),
  },
  'roof.skylight.long': {
    w: 5,
    d: 2.4,
    h: 1.4,
    to: [70, 700],
    draw: makeDraw3(4.7, 2.1, 0.9, 9),
  },
  'roof.hatch': {
    w: 1.2,
    d: 1.3,
    h: 0.5,
    to: [35, 250],
    draw: draw12,
  },
  'roof.solar': {
    w: 4.4,
    d: 1.9,
    h: 0.7,
    to: [60, 120, 700],
    draw: draw13,
  },
  'roof.planter': {
    w: 1.7,
    d: 0.6,
    h: 1.1,
    to: [45, 130, 380],
    draw: draw14,
  },
  'roof.pots': {
    w: 1.2,
    d: 0.9,
    h: 0.8,
    to: [35, 90, 240],
    draw: draw15,
  },
  'roof.table': {
    w: 2,
    d: 2,
    h: 0.9,
    to: [40, 110, 240],
    draw: draw16,
  },
  'roof.parasol': {
    w: 2.5,
    d: 2.5,
    h: 2.5,
    to: [45, 140, 600],
    draw: draw17,
  },
  'roof.lounger': {
    w: 1.8,
    d: 1.8,
    h: 1,
    to: [40, 300],
    draw: draw18,
  },
  'roof.pergola': {
    w: 4.2,
    d: 3.4,
    h: 2.8,
    to: [60, 200, 900],
    draw: draw19,
  },
  'roof.loft': {
    w: 3.4,
    d: 2.2,
    h: 2.5,
    to: [55, 160, 750],
    draw: draw20,
  },
};
function drawPlant(out, t, width, height, height2, depth, o = 0.16) {
  out.use(plantTable4).face([
    [t, height, depth + 0.006],
    [width, height, depth + 0.006],
    [width, height2, depth + 0.006],
    [t, height2, depth + 0.006],
  ]);
  if (out.lod > 0) {
    return;
  }
  const s = Math.max(2, Math.round((height2 - height) / o));
  const c = (height2 - height) / s;
  for (let i = 0; i < s; i++) {
    const height2 = height + i * c;
    out.face([
      [t, height2, depth + 0.05],
      [width, height2, depth + 0.05],
      [width, height2 + c * 0.55, depth + 0.012],
      [t, height2 + c * 0.55, depth + 0.012],
    ]);
  }
}
function drawPlant2(out, x, y, z, i) {
  out.lathe(
    x,
    y,
    z,
    [
      [i, 0],
      [i, 0.14],
      [i * 0.93, 0.14],
      [i * 0.93, 0.03],
    ],
    out.lod ? 8 : 18,
  );
  out.use(plantTable4).lathe(
    x,
    y,
    z,
    [
      [i * 0.95, 0.05],
      [0.001, 0.05],
    ],
    out.lod ? 8 : 18,
  );
  if (!out.lod) {
    out.use(plantTable5).lathe(
      x,
      y,
      z,
      [
        [i * 0.22, 0.05],
        [i * 0.22, 0.15],
        [0.001, 0.16],
      ],
      10,
    );
    for (let i2 = 0; i2 < 4; i2++) {
      out
        .use(plantTable)
        .at(x, y + 0.15, z, (i2 * Math.PI) / 4)
        .box(0, 0, 0, i * 1.9, 0.012, 0.02, ['bottom', 'left', 'right']);
    }
  }
}
function drawPlant3(out, width, depth, height = 0.2) {
  if (out.lod !== 2) {
    for (const i of [-1, 1]) {
      out
        .use({
          surface: 'wood.weathered',
          wear: 0.7,
        })
        .box(i * (width / 2 - 0.15), 0, 0, 0.14, height, depth, ['bottom', 'top']);
    }
  }
}
function makeDraw(width, depth, height, r, i) {
  return (out, o) => {
    drawPlant3(out, width, depth);
    const out2 = out.use(i).at(0, o === 2 ? 0 : 0.2, 0);
    out2.box(0, 0, 0, width, height, depth, o === 2 ? ['bottom'] : []);
    if (o !== 2) {
      drawPlant(out2, -width * 0.46, -width * 0.04, height * 0.12, height * 0.86, depth / 2);
      drawPlant(out2.turn(Math.PI), -width * 0.46, width * 0.1, height * 0.12, height * 0.86, depth / 2);
      if (o === 0) {
        for (const r of [0.02, 0.26]) {
          out2.face([
            [width * r, height * 0.06, depth / 2 + 0.008],
            [width * (r + 0.22), height * 0.06, depth / 2 + 0.008],
            [width * (r + 0.22), height * 0.93, depth / 2 + 0.008],
            [width * r, height * 0.93, depth / 2 + 0.008],
          ]);
        }
        out2.box(0, height, 0, width + 0.06, 0.04, depth + 0.06, ['bottom']);
        out2.use(i).face([
          [width / 2, height * 0.3, depth * 0.4],
          [width / 2 + 0.45, height * 0.3, depth * 0.4],
          [width / 2, height * 0.85, depth * 0.4],
        ]);
        out2.face([
          [width / 2 + 0.45, height * 0.3, -depth * 0.4],
          [width / 2, height * 0.3, -depth * 0.4],
          [width / 2, height * 0.85, -depth * 0.4],
        ]);
        out2.face([
          [width / 2 + 0.45, height * 0.3, depth * 0.4],
          [width / 2 + 0.45, height * 0.3, -depth * 0.4],
          [width / 2, height * 0.85, -depth * 0.4],
          [width / 2, height * 0.85, depth * 0.4],
        ]);
      }
      for (let i = 0; i < r; i++) {
        drawPlant2(
          out2,
          ((i + 0.5) / r - 0.5) * width * (r > 1 ? 1 : 0.5) - (r > 1 ? 0 : width * 0.18),
          height + (o ? 0 : 0.04),
          0,
          Math.min(depth * 0.36, (width / r) * 0.4),
        );
      }
    }
  };
}
function draw(out, t) {
  drawPlant3(out, 0.85, 0.8, 0.14);
  const out2 = out.use(plantTable2).at(0, t === 2 ? 0 : 0.14, 0);
  out2.box(0, 0, 0, 0.85, 0.9, 0.8, ['bottom']);
  if (t !== 2) {
    for (let i = 0; i < 4; i++) {
      const out = out2.turn((i * Math.PI) / 2);
      const r = i % 2 ? 0.4 : 0.425;
      const depth = i % 2 ? 0.425 : 0.4;
      drawPlant(out, -r + 0.06, r - 0.06, 0.08, 0.82, depth, 0.12);
    }
    drawPlant2(out2, 0, 0.9, 0, 0.33);
  }
}
function draw2(out, t) {
  if (t < 2) {
    for (const t of [-1, 1]) {
      out.use(plantTable).box(t * 1.05, 0, 0, 0.05, 0.45, 0.4, ['top', 'bottom']);
    }
  }
  for (const x of [-0.62, 0.62]) {
    const out2 = out.use(plantTable3).at(x, t === 2 ? 0 : 0.45, 0);
    out2.box(0, 0, 0, 0.95, t === 2 ? 1.7 : 1.3, 0.36, t === 2 ? ['bottom'] : []);
    if (t < 2) {
      for (const y of [0.36, 0.94]) {
        out2
          .at(-0.12, y, 0.18)
          .turn(0, -Math.PI / 2)
          .use(plantTable4)
          .lathe(
            0,
            0,
            0,
            [
              [0.26, 0.004],
              [0.001, 0.005],
            ],
            t ? 8 : 16,
          );
        if (!t) {
          for (let i = 0; i < 4; i++) {
            out2
              .use(plantTable3)
              .at(-0.12, y, 0.195)
              .turn(0, 0, (i * Math.PI) / 4)
              .box(0, -0.006, 0, 0.52, 0.012, 0.01, ['left', 'right', 'back']);
          }
        }
      }
    }
  }
}
function draw3(out, t) {
  const width = 3.4;
  const depth = 3.2;
  const y = 3.1;
  const height = 1.1;
  if (t < 2) {
    for (const t of [-1, 1]) {
      for (const i of [-1, 1]) {
        out
          .use(plantTable5)
          .box(t * (width / 2 - 0.15), 0, i * (depth / 2 - 0.15), 0.2, height, 0.2, ['top', 'bottom']);
      }
    }
    out.use(plantTable5).box(0, 0.8500000000000001, 0, width, 0.25, depth, []);
  }
  const out2 = out
    .use({
      ...plantTable,
      wear: 0.75,
    })
    .at(0, t === 2 ? 0 : height, 0);
  const y2 = t === 2 ? 4.2 : y;
  out2.box(0, 0, 0, width, y2, depth, ['bottom']);
  if (t === 2) {
    out2.lathe(
      0,
      y2,
      0,
      [
        [width * 0.36, 0],
        [width * 0.36, 0.5],
        [0.01, 0.5],
      ],
      8,
    );
  } else {
    for (const e of [0, Math.PI]) {
      drawPlant(out2.turn(e), -1.55, width / 2 - 0.15, 0.15, y * 0.55, depth / 2, 0.22);
    }
    if (t === 0) {
      for (const e of [-0.25, 0.25]) {
        for (const t of [0, Math.PI]) {
          out2.turn(t).box(e * width, y * 0.58, 1.6300000000000001, 0.06, y * 0.4, 0.06, ['back']);
        }
      }
    }
    out2.lathe(
      0,
      y,
      0,
      [
        [width * 0.4, 0],
        [width * 0.36, 0.25],
        [width * 0.38, 0.6],
        [width * 0.35, 0.6],
        [width * 0.34, 0.15],
      ],
      t ? 10 : 20,
    );
    out2.use(plantTable4).lathe(
      0,
      y,
      0,
      [
        [width * 0.35, 0.3],
        [0.001, 0.3],
      ],
      t ? 10 : 20,
    );
    if (t === 0) {
      out2
        .use({
          surface: 'steel.painted',
          tint: [96, 118, 104],
          wear: 0.6,
        })
        .tube(
          [
            [1.95, -1.1, 0.6],
            [1.95, 0.9, 0.6],
            [width / 2 - 0.1, 0.9, 0.6],
          ],
          0.11,
          8,
        );
      const e = [
        [-3.4 / 2, y, depth / 2],
        [width / 2, y, depth / 2],
        [width / 2, y, -3.2 / 2],
        [-3.4 / 2, y, -3.2 / 2],
        [-3.4 / 2, y, depth / 2],
      ];
      out2.use(plantTable).railing(e, 1, 'pipe');
      for (let y = -1.1 + 0.2; y < 3.4; y += 0.33) {
        out2.box(-3.4 / 2 - 0.14, y, -0.6, 0.03, 0.03, 0.42, ['left', 'right']);
      }
      for (const z of [-0.8, -0.4]) {
        out2.box(-3.4 / 2 - 0.14, -1.1, z, 0.04, 5.2, 0.04, ['bottom']);
      }
    }
  }
}
function makeDraw2(e, t) {
  return (out, r) => {
    out
      .use({
        surface: 'roof.tar',
        wear: 0.5,
      })
      .box(0, 0, 0, e * 1.7, t * 0.35, e * 1.7, ['bottom']);
    out.use(plantTable).lathe(
      0,
      t * 0.35,
      0,
      [
        [e * 0.62, 0],
        [e * 0.62, t * 0.22],
        [e, t * 0.26],
        [e * 0.98, t * 0.42],
        [e * 0.6, t * 0.62],
        [0.01, t * 0.65],
      ],
      r ? 8 : 16,
    );
  };
}
function draw4(out, t) {
  out
    .use({
      surface: 'roof.tar',
      wear: 0.6,
    })
    .box(0, 0, 0, 0.85, 0.35, 0.85, ['bottom']);
  out
    .use({
      surface: 'steel.brushed',
      wear: 0.7,
    })
    .lathe(
      0,
      0.35,
      0,
      [
        [0.36, 0],
        [0.36, 0.12],
        [0.52, 0.3],
        [0.56, 0.72],
        [0.5, 0.72],
        [0.3, 0.35],
      ],
      t ? 8 : 18,
    );
  out.use(plantTable5).lathe(
    0,
    0.35,
    0,
    [
      [0.19, 0.3],
      [0.19, 0.82],
      [0.01, 0.88],
    ],
    t ? 6 : 10,
  );
}
function draw5(out, t, n) {
  const out2 = out.use({
    surface: 'iron.worn',
    wear: 0.5,
  });
  for (const [x, z, height] of [
    [0, 0, 0.75],
    [0.42, 0.1, 0.45],
    [-0.3, 0.28, 0.55],
  ]) {
    if (t) {
      out2.box(x, 0, z, 0.12, height, 0.12, ['bottom']);
    } else {
      out2.lathe(
        x,
        0,
        z,
        [
          [0.09, 0],
          [0.062, 0.06],
          [0.062, height],
          [0.05, height],
        ],
        8,
      );
    }
  }
}
function draw6(out, t) {
  const path = [
    [0, 0, 0],
    [0, 0.8, 0],
  ];
  for (let i = 1; i <= (t ? 3 : 7); i++) {
    const r = (i / (t ? 3 : 7)) * Math.PI;
    path.push([0, 0.8 + Math.sin(r) * 0.28, 0.28 - Math.cos(r) * 0.28]);
  }
  path.push([0, 0.68, 0.56]);
  out.use(plantTable).tube(path, 0.14, t ? 5 : 10);
}
function draw7(out, t) {
  out.use(plantTable).lathe(
    0,
    0,
    0,
    [
      [0.24, 0],
      [0.17, 0.1],
      [0.17, 0.42],
    ],
    t ? 6 : 12,
  );
  if (t) {
    out.use(plantTable).lathe(
      0,
      0.42,
      0,
      [
        [0.17, 0],
        [0.27, 0.18],
        [0.16, 0.36],
        [0.01, 0.39],
      ],
      6,
    );
  } else {
    for (let i = 0; i < 14; i++) {
      out
        .use(plantTable)
        .at(0, 0.42, 0, (i / 14) * Math.PI * 2)
        .face([
          [0.02, 0, 0.17],
          [0.1, 0.17, 0.25],
          [0.02, 0.36, 0.15],
          [-0.04, 0.17, 0.27],
        ]);
    }
    out.use(plantTable4).lathe(
      0,
      0.42,
      0,
      [
        [0.14, 0],
        [0.2, 0.18],
        [0.12, 0.35],
      ],
      8,
    );
    out.use(plantTable).lathe(
      0,
      0.76,
      0,
      [
        [0.17, 0],
        [0.12, 0.05],
        [0.01, 0.07],
      ],
      12,
    );
  }
}
function draw8(out, t) {
  out.use(plantTable).tube(
    [
      [0, 0, 0],
      [0, 0.85, 0],
    ],
    0.03,
    t ? 4 : 7,
  );
  const out2 = out
    .use({
      surface: 'paint.matt',
      tint: [176, 178, 178],
      wear: 0.5,
    })
    .at(0, 0.95, 0.1)
    .turn(0, 1.05);
  out2.lathe(
    0,
    0,
    0,
    [
      [0.001, 0],
      [0.2, 0.025],
      [0.38, 0.1],
    ],
    t ? 8 : 18,
  );
  out2.lathe(
    0,
    0,
    0,
    [
      [0.385, 0.1],
      [0.2, 0.012],
      [0.001, -0.015],
    ],
    t ? 8 : 18,
  );
  if (!t) {
    out2.use(plantTable5).tube(
      [
        [0, 0.04, 0.36],
        [0, 0.42, 0.06],
      ],
      0.012,
      4,
    );
    out2.use(plantTable3).box(0, 0.4, 0.04, 0.07, 0.1, 0.07);
  }
}
function draw9(out, t) {
  const out2 = out.use({
    surface: 'steel.galvanised',
    wear: 0.8,
  });
  out2.tube(
    [
      [0, 0, 0],
      [0, 3.2, 0],
    ],
    t ? 0.036 : 0.022,
    t ? 3 : 6,
  );
  if (t) {
    if (t === 1) {
      out2.box(0, 3, 0, 1.6, 0.1, 0.1, ['bottom', 'left', 'right']);
    }
  } else {
    out2.tube(
      [
        [-0.95, 3.1, 0],
        [0.95, 3.1, 0],
      ],
      0.013,
      4,
    );
    for (let i = 0; i < 9; i++) {
      const t = -0.9 + i * 0.225;
      const r = 0.34 + i * 0.055;
      out2.tube(
        [
          [t, 3.11, -r],
          [t, 3.11, r],
        ],
        0.008,
        4,
      );
    }
  }
}
function draw10(out, t) {
  out.use(plantTable5).tube(
    [
      [0, 0, 0],
      [0, 3.4, 0],
    ],
    0.07,
    t ? 4 : 8,
  );
  for (let i = 0; i < 3; i++) {
    const out2 = out.turn((i * Math.PI * 2) / 3);
    if (t < 2) {
      for (const y of [1.5, 2.9]) {
        out2.use(plantTable5).box(0, y, 0.25, 0.06, 0.06, 0.5, ['front']);
      }
    }
    for (const x of t === 2 ? [0] : [-0.35, 0.35]) {
      out2
        .use({
          surface: 'plastic',
          tint: [206, 206, 200],
          wear: 0.3,
        })
        .box(x, 1.3, 0.55, t === 2 ? 0.9 : 0.28, 1.9, 0.12);
    }
  }
}
function draw11(out, t) {
  const n = {
    surface: 'steel.painted',
    tint: [190, 186, 178],
    wear: 0.5,
  };
  if (t < 2) {
    out.use(n).truss([0, 0, 0], [0, 9, 0], 0.45, 0.45, 0.9, {
      kind: 'laced',
      bar: 0.05,
    });
    if (!t) {
      for (const y of [3, 6, 8]) {
        out.use(plantTable3).at(0.3, y, 0).box(0, 0, 0, 0.22, 1.1, 0.14);
      }
    }
  } else {
    out.use(n).box(0, 0, 0, 0.35, 9, 0.35, ['bottom']);
  }
  out.use(n).tube(
    [
      [0, 9, 0],
      [0, 13, 0],
    ],
    t ? 0.05 : 0.03,
    5,
  );
  out.lamp(0, 9.15, 0.1, 0.14, [255, 60, 40], 0.7);
}
function makeDraw3(e, t, n, r) {
  return (out, a) => {
    const height = 0.42;
    const s = e / 2;
    const c = t / 2;
    const l = Math.max(0.02, s - c * 0.9);
    const y = height + n;
    out
      .use({
        surface: 'roof.tar',
        wear: 0.5,
      })
      .box(0, 0, 0, e + 0.06, height, t + 0.06, ['bottom', 'top']);
    out.use(plantTable).box(0, height, 0, e + 0.16, 0.07, t + 0.16, []);
    const d = 0.49;
    const f = out.use(plantTable6);
    const p = out.use({
      surface: 'glass.block',
      tint: [205, 214, 212],
      wear: 0.7,
    });
    const out2 = a === 2 || r % 2 ? p : f;
    out2.face([
      [-s, d, c],
      [s, d, c],
      [l, y, 0],
      [-l, y, 0],
    ]);
    out2.face([
      [s, d, -c],
      [-s, d, -c],
      [-l, y, 0],
      [l, y, 0],
    ]);
    out2.face([
      [s, d, c],
      [s, d, -c],
      [l, y, 0],
    ]);
    out2.face([
      [-s, d, -c],
      [-s, d, c],
      [-l, y, 0],
    ]);
    if (a) {
      return;
    }
    const out3 = out.use(plantTable);
    out3.tube(
      [
        [-l, y, 0],
        [l, y, 0],
      ],
      0.04,
      6,
    );
    for (const e of [-1, 1]) {
      for (const t of [-1, 1]) {
        out3.tube(
          [
            [e * s, d, t * c],
            [e * l, y, 0],
          ],
          0.03,
          5,
        );
      }
    }
    for (let i = 1; i < r; i++) {
      const t = -l + (2 * l * i) / r;
      const n = -s + (2 * s * i) / r;
      for (const e of [-1, 1]) {
        out3.tube(
          [
            [n, d, e * c],
            [t, y, 0],
          ],
          0.022,
          4,
        );
      }
    }
    for (const x of [-0.3 * l, 0.4 * l]) {
      out3.lathe(
        x,
        y,
        0,
        [
          [0.1, 0],
          [0.1, 0.16],
          [0.16, 0.2],
          [0.01, 0.3],
        ],
        8,
      );
    }
  };
}
function draw12(out, t) {
  out
    .use({
      surface: 'roof.tar',
      wear: 0.4,
    })
    .box(0, 0, 0, 1, 0.35, 1.1, ['bottom', 'top']);
  out.use(plantTable).box(0, 0.35, 0, 1.1, 0.12, 1.2, t ? ['bottom'] : []);
}
function draw13(out, t) {
  const n = 1.05;
  const r = 1.75;
  const i = 0.2;
  const a = 0.25;
  const sin = Math.sin(i) * r;
  const cos = Math.cos(i) * r;
  for (let i = 0; i < (t === 2 ? 1 : 4); i++) {
    const i2 = t === 2 ? (-4 * n) / 2 : (i - 2) * n + 0.015;
    const c = t === 2 ? (4 * n) / 2 : i2 + n - 0.03;
    out
      .use({
        surface: 'glass.dark',
        tint: [170, 190, 255],
        wear: 0.25,
      })
      .face([
        [i2, a, cos / 2],
        [c, a, cos / 2],
        [c, a + sin, -cos / 2],
        [i2, a + sin, -cos / 2],
      ]);
    out.use(plantTable).face([
      [c, 0.22, cos / 2],
      [i2, 0.22, cos / 2],
      [i2, a + sin - 0.03, -cos / 2],
      [c, a + sin - 0.03, -cos / 2],
    ]);
    if (!t) {
      const out2 = out.use({
        surface: 'steel.brushed',
        wear: 0.3,
      });
      for (const e of [i2, c]) {
        out2.tube(
          [
            [e, a, cos / 2],
            [e, a + sin, -cos / 2],
          ],
          0.014,
          4,
        );
      }
    }
  }
  out
    .use({
      surface: 'concrete',
      wear: 0.4,
    })
    .box(0, 0, -cos / 2, 4 * n, t === 2 ? 0.5 : 0.12, 0.3, ['bottom']);
  if (!t) {
    for (const x of [-1.9, 0, 1.9]) {
      out.use(plantTable).box(x, 0, -cos / 2, 0.05, a + sin, 0.05, ['bottom', 'top']);
    }
  }
}
function drawPlant4(out, x, n, z, i, a, random) {
  const s = a === 0 ? 34 : a === 1 ? 9 : 3;
  const c = i * (a === 0 ? 0.5 : a === 1 ? 1 : 1.6);
  const choose = random.choose(plantList);
  const out2 = out
    .pen('solid', {
      shadow: 'near',
    })
    .surface('cloth', 0.3);
  for (let i2 = 0; i2 < s; i2++) {
    const e = random() * Math.PI * 2;
    const random2 = random();
    const s = i * Math.sqrt(1 - (random2 - 0.35) ** 2) * (0.5 + 0.5 * random());
    const x2 = x + Math.sin(e) * s;
    const z2 = z + Math.cos(e) * s;
    const p = n + random2 * i * 1.8;
    const m = random.between(0.65, 1.2);
    out2.tint(choose[0] * m, choose[1] * m, choose[2] * m).shade(0.55 + 0.45 * random2);
    const h = e + random.between(-0.9, 0.9);
    const g = Math.cos(h) * c * 0.5;
    const _ = -Math.sin(h) * c * 0.5;
    const sin = Math.sin(h) * 0.8;
    const cos = Math.cos(h) * 0.8;
    const b = c * 0.5;
    for (const e of [1, -1]) {
      const t = [
        [-1, -1],
        [1, -0.6],
        [0.7, 1],
        [-0.8, 0.7],
      ].map(([u, v]) => out2.vertex(x2 + g * u * e, p + b * v, z2 + _ * u * e, sin * e, 0.6, cos * e, u, v));
      out2.quad(t[0], t[1], t[2], t[3]);
    }
  }
}
function draw14(out, t, random) {
  out
    .use({
      surface: 'wood.weathered',
      tint: [214, 180, 150],
      wear: 0.4,
    })
    .box(0, 0, 0, 1.6, 0.5, 0.5, ['bottom']);
  for (const x of [-0.5, 0, 0.5]) {
    drawPlant4(out, x, 0.45, 0, 0.34, t, random);
  }
}
function draw15(out, t, random) {
  for (const [x, z, a] of [
    [0, 0, 0.26],
    [0.55, 0.1, 0.2],
    [-0.3, 0.45, 0.18],
  ]) {
    out
      .use({
        surface: 'terracotta',
        tint: [176, 98, 68],
        wear: 0.5,
      })
      .lathe(
        x,
        0,
        z,
        [
          [a * 0.7, 0],
          [a, a * 1.6],
          [a * 0.85, a * 1.6],
        ],
        t ? 6 : 12,
      );
    drawPlant4(out, x, a * 1.5, z, a * 1.35, t, random);
  }
}
function drawPlant5(out, x, z, yaw) {
  const out2 = out.at(x, 0, z, yaw);
  for (const x of [-0.2, 0.2]) {
    for (const z of [-0.2, 0.2]) {
      out2.box(x, 0, z, 0.03, z < 0 ? 0.85 : 0.43, 0.03, ['bottom', 'top']);
    }
  }
  out2.box(0, 0.43, 0, 0.44, 0.035, 0.44);
  out2.box(0, 0.66, -0.2, 0.42, 0.16, 0.02);
}
function draw16(out, t, random) {
  const out2 = out.use({
    surface: 'steel.painted',
    tint: random.chance(0.5) ? [62, 84, 72] : [210, 208, 200],
    wear: 0.4,
  });
  out2.lathe(
    0,
    0.7,
    0,
    [
      [0.01, 0],
      [0.5, 0],
      [0.5, 0.03],
      [0.01, 0.03],
    ],
    t ? 8 : 18,
  );
  if (t !== 2) {
    out2.box(0, 0, 0, 0.06, 0.7, 0.06, ['bottom', 'top']);
    if (t === 0) {
      drawPlant5(out2, 0, 0.85, Math.PI);
      drawPlant5(out2, 0.9, -0.1, Math.PI / 2 + 0.3);
      drawPlant5(out2, -0.8, -0.45, -Math.PI / 2 + 0.5);
    }
  }
}
function draw17(out, t, random) {
  draw16(out, t, random);
  out
    .use({
      surface: 'wood.varnished',
      wear: 0.4,
    })
    .tube(
      [
        [0, 0, 0],
        [0, 2.45, 0],
      ],
      0.025,
      t ? 4 : 7,
    );
  const out2 = out.use({
    surface: 'canvas',
    tint: [255, 255, 255],
    wear: 0.35,
  });
  out2.lathe(
    0,
    2,
    0,
    [
      [1.35, 0],
      [0.7, 0.26],
      [0.02, 0.46],
    ],
    8,
  );
  out2
    .use({
      tint: [150, 150, 150],
    })
    .lathe(
      0,
      2,
      0,
      [
        [0.02, 0.44],
        [0.7, 0.24],
        [1.35, 0],
      ],
      8,
    );
}
function draw18(out, t) {
  for (const x of [-0.5, 0.5]) {
    const out2 = out
      .use({
        surface: 'wood.planks',
        wear: 0.4,
      })
      .at(x, 0, 0);
    out2.box(0, 0.26, 0.25, 0.62, 0.06, 1.25, t ? ['bottom'] : []);
    out2.at(0, 0.3, -0.38).turn(0, -0.9).box(0, 0, 0, 0.62, 0.75, 0.05);
    if (!t) {
      for (const x of [-0.27, 0.27]) {
        for (const z of [-0.3, 0.8]) {
          out2.box(x, 0, z, 0.05, 0.26, 0.05, ['top', 'bottom']);
        }
      }
    }
  }
}
function draw19(out, t) {
  const width = 3.6;
  const depth = 2.8;
  const height = 2.4;
  const out2 = out.use({
    surface: 'wood.weathered',
    tint: [226, 196, 168],
    wear: 0.4,
  });
  for (const x of [-3.6 / 2, width / 2]) {
    for (const z of [-2.8 / 2, depth / 2]) {
      out2.box(x, 0, z, 0.13, height, 0.13, ['bottom', 'top']);
    }
  }
  for (const z of [-2.8 / 2, depth / 2]) {
    out2.box(0, height, z, 4.2, 0.18, 0.08);
  }
  const o = t === 0 ? 11 : 6;
  for (let i = 0; i < o; i++) {
    out2.box(-3.6 / 2 - 0.1 + (3.8000000000000003 * i) / (o - 1), 2.58, 0, t ? 0.09 : 0.05, 0.14, 3.4);
  }
  if (t === 2) {
    out2.box(0, 2.58, 0, width, 0.1, depth);
  }
}
function draw20(out, t) {
  const out2 = out.use({
    surface: 'wood.painted',
    tint: [96, 120, 110],
    wear: 0.8,
  });
  out2.box(0, 0.3, 0, 3, 1.9, 1.7, ['bottom']);
  out
    .use({
      surface: 'roof.tar',
      wear: 0.5,
    })
    .at(0, 2.2, 0)
    .turn(0, 0.12)
    .box(0, 0, 0, 3.3, 0.07, 2);
  if (t < 2) {
    for (const x of [-1.4, 1.4]) {
      for (const z of [-0.75, 0.75]) {
        out2.box(x, 0, z, 0.1, 0.3, 0.1, ['top', 'bottom']);
      }
    }
    drawPlant(out2, -1.3, 0.4, 1, 2, 0.85, 0.12);
    out2.box(0.9, 0.35, 0.86, 0.7, 1.7, 0.03);
  }
}
