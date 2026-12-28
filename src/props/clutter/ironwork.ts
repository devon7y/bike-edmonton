// @ts-nocheck
import { loft, pose, slab } from '../../places/live/figure.ts';
import { drawFlowers } from '../../shops/things/flowers.ts';
import { drawEaselParts4 } from './easel-parts.ts';
import { drawQuad, wallQuad } from '../../buildings/quads.ts';

const to = [22, 80];
const to2 = [16, 60];
export const ironworkTable = {
  gooseneck: {
    draw,
    to: [32],
  },
  siamese: {
    draw: draw2,
    to: [30],
  },
  aboard: {
    draw: draw3,
    to: to2,
  },
  planter: {
    draw: draw4,
    to,
  },
  bench: {
    draw: draw5,
    to,
  },
  pole: {
    draw: draw6,
    to: to2,
  },
  cartons: {
    draw: draw7,
    to: to2,
  },
  cart: {
    draw: draw8,
    to: to2,
  },
  camera: {
    draw: draw9,
    to: [25],
  },
  cooler: {
    draw: draw10,
    to: to2,
  },
  menu: {
    draw: draw11,
    to: [14, 45],
  },
};
function draw(out) {
  const out2 = out.use({
    surface: 'iron.painted',
    tint: [28, 30, 30],
    wear: 0.3,
  });
  out2.tube(
    [
      [0, 0, 0],
      [0, 0.1, 0.03],
      [0, 0.22, 0.14],
      [0, 0.26, 0.3],
      [0, 0.2, 0.43],
      [0, 0.11, 0.47],
    ],
    0.011,
    6,
  );
  const out3 = out.at(0, 0.12, 0.47).turn(0, -0.35);
  out3
    .use({
      surface: 'iron.painted',
      tint: [28, 30, 30],
      wear: 0.3,
    })
    .lathe(
      0,
      -0.13,
      0,
      [
        [0.14, 0],
        [0.13, 0.035],
        [0.055, 0.1],
        [0.03, 0.16],
      ],
      14,
    );
  out3.lamp(0, -0.11, 0, 0.035, [255, 224, 180], 0.9);
  out2.lathe(
    0,
    -0.03,
    0.012,
    [
      [0.035, 0],
      [0.035, 0.06],
    ],
    8,
  );
}
function draw2(out) {
  const out2 = out.use({
    surface: 'bronze',
    wear: 0.5,
  });
  out.use({
    surface: 'steel.painted',
    tint: [170, 30, 28],
    wear: 0.5,
  });
  out2.lathe(
    0,
    -0.16,
    0.012,
    [
      [0.03, 0],
      [0.03, 0.32],
    ],
    8,
  );
  out
    .use({
      surface: 'bronze',
      wear: 0.4,
    })
    .box(0, -0.13, 0.01, 0.3, 0.26, 0.02, ['back']);
  for (const x of [-0.075, 0.075]) {
    const out3 = out.at(x, 0, 0.02, -x * 4).turn(0, -Math.PI / 2);
    out2.at(0, 0, 0);
    out3
      .use({
        surface: 'bronze',
        wear: 0.45,
      })
      .lathe(
        0,
        0,
        0,
        [
          [0.045, 0],
          [0.045, 0.1],
          [0.056, 0.1],
          [0.056, 0.13],
        ],
        12,
      );
    out3
      .use({
        surface: 'steel.painted',
        tint: [170, 30, 28],
        wear: 0.5,
      })
      .lathe(
        0,
        0.13,
        0,
        [
          [0.05, 0],
          [0.05, 0.025],
          [0.02, 0.035],
          [0, 0.035],
        ],
        12,
      );
  }
}
function draw3(out, random) {
  const pen = out
    .use(
      random.choose([
        {
          surface: 'wood.varnished',
          wear: 0.4,
        },
        {
          surface: 'wood.painted',
          tint: [28, 28, 30],
          wear: 0.4,
        },
        {
          surface: 'wood.painted',
          tint: [240, 238, 230],
          wear: 0.4,
        },
      ]),
    )
    .pen('solid');
  const r = 0.98;
  const i = 0.6;
  for (const a of [1, -1]) {
    const fn = (e, t, n) => [e * a, t, a * (0.27 - (t / r) * 0.24 + n)];
    const fn2 = (e, t, r, i) => {
      drawQuad(pen, fn(e, r, 0.012), fn(t, r, 0.012), fn(t, i, 0.012), fn(e, i, 0.012));
    };
    fn2(-0.6 / 2, i / 2, 0.93, r);
    fn2(-0.6 / 2, i / 2, 0.12, 0.18);
    fn2(-0.6 / 2, -0.25, 0, 0.93);
    fn2(i / 2 - 0.05, i / 2, 0, 0.93);
    const pen2 = out
      .use({
        surface: 'paint.matt',
        tint: [38, 42, 42],
        wear: 0.5,
      })
      .pen('solid');
    drawQuad(pen2, fn(-0.25, 0.18, 0), fn(i / 2 - 0.05, 0.18, 0), fn(i / 2 - 0.05, 0.93, 0), fn(-0.25, 0.93, 0));
    drawQuad(pen, fn(-0.6 / 2, 0, -0.012), fn(-0.6 / 2, 0, 0.012), fn(-0.6 / 2, r, 0.012), fn(-0.6 / 2, r, -0.012));
    drawQuad(pen, fn(i / 2, 0, 0.012), fn(i / 2, 0, -0.012), fn(i / 2, r, -0.012), fn(i / 2, r, 0.012));
    if (out.lod > 0) {
      continue;
    }
    const pen3 = out
      .use({
        surface: 'paint.matt',
        wear: 0,
      })
      .pen('solid', {
        shadow: 'none',
      });
    for (let i = 0; i < 6; i++) {
      const n = 0.82 - i * 0.105;
      const r = i === 0 ? 0.34 : random.between(0.2, 0.4);
      const i2 = i === 0 ? 0.05 : 0.022;
      pen3.tint(
        ...random.choose([
          [236, 236, 230],
          [236, 236, 230],
          [240, 200, 110],
          [230, 150, 160],
        ]),
      );
      let a = -r / 2;
      while (a < r / 2) {
        const e = random.between(0.03, 0.08);
        const s = Math.min(r / 2, a + e);
        drawQuad(pen3, fn(a, n, 0.003), fn(s, n, 0.003), fn(s, n + i2, 0.003), fn(a, n + i2, 0.003));
        a = s + 0.014;
      }
    }
  }
}
function draw4(out, random) {
  slab(
    out
      .use(
        random.chance(0.5)
          ? {
              surface: 'wood.painted',
              tint: [40, 42, 42],
              wear: 0.4,
            }
          : {
              surface: 'zinc',
              wear: 0.4,
            },
      )
      .pen('solid'),
    0,
    0,
    0,
    0.9,
    0.42,
    0.32,
    true,
  );
  const pen = out.use('ground.mulch').pen('solid', {
    shadow: 'none',
  });
  drawQuad(pen, [-0.43, 0.423, 0.14], [0.43, 0.423, 0.14], [0.43, 0.423, -0.14], [-0.43, 0.423, -0.14]);
  loft(
    out
      .use({
        surface: 'roof.green',
        tint: [150, 190, 150],
      })
      .pen('solid'),
    [pose(0.4, 0.41, 0.14, 0, 0, 0.4), pose(0.62, 0.43, 0.17, 0, 0, 0.45), pose(0.76, 0.4, 0.15, 0, 0, 0.5)],
    out.lod === 0 ? 18 : 8,
    {
      top: true,
    },
    0.05,
  );
  if (out.lod === 0) {
    for (let i = 0; i < 7; i++) {
      drawFlowers(out, -0.36 + i * 0.12, 0.7, random.between(-0.05, 0.05), 9, 0.11, 0.035, 0.14, [66, 96, 50], random);
    }
  }
}
function draw5(out) {
  const pen = out
    .use({
      surface: 'wood.planks',
      wear: 0.4,
    })
    .pen('solid');
  const pen2 = out
    .use({
      surface: 'iron.painted',
      wear: 0.4,
    })
    .pen('solid');
  for (const z of [-0.13, 0, 0.13]) {
    slab(pen, 0, 0.43, z, 1.4, 0.035, 0.115, true);
  }
  for (const x of [-0.6, 0.6]) {
    slab(pen2, x, 0, 0.14, 0.05, 0.43, 0.04, true);
    slab(pen2, x, 0, -0.14, 0.05, 0.43, 0.04, true);
  }
}
function draw6(out) {
  const out2 = out.use('chrome');
  for (const y of [-0.4, 0.34]) {
    out2.lathe(
      0,
      y,
      0.13,
      [
        [0.055, 0],
        [0.075, 0.02],
        [0.075, 0.045],
        [0.05, 0.06],
      ],
      14,
    );
  }
  out2.lathe(
    0,
    0.4,
    0.13,
    [
      [0.05, 0],
      [0.06, 0.04],
      [0.04, 0.09],
      [0, 0.1],
    ],
    12,
  );
  out2.box(0, -0.36, 0.04, 0.04, 0.04, 0.1);
  out2.box(0, 0.34, 0.04, 0.04, 0.04, 0.1);
  const n = out.lod === 0 ? 18 : 9;
  const r = out.lod === 0 ? 20 : 8;
  const out3 = out
    .use({
      surface: 'plastic',
      gloss: 0.7,
      wear: 0,
    })
    .pen('solid', {
      shadow: 'near',
    });
  for (let i = 0; i < r; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const a = Math.floor((((i2 / n) * 3 + (i / r) * 3) % 1) * 4);
      const o = a === 0 ? [196, 28, 34] : a === 2 ? [30, 60, 140] : [244, 244, 242];
      const s = (i2 / n) * Math.PI * 2;
      const c = ((i2 + 1) / n) * Math.PI * 2;
      const l = -0.34 + (i / r) * 0.68;
      const u = l + 0.68 / r;
      const d = 0.048;
      out3.tint(...o);
      const fn = (u, y) => out3.vertex(Math.sin(u) * d, y, 0.13 + Math.cos(u) * d, Math.sin(u), 0, Math.cos(u), u, y);
      out3.quad(fn(s, l), fn(c, l), fn(c, u), fn(s, u));
    }
  }
}
function draw7(out, random) {
  const pen = out
    .use({
      surface: 'cardboard',
      wear: 0.3,
    })
    .pen('solid');
  let x = -0.35;
  for (let i = 0; i < 3; i++) {
    let long = 0;
    for (let i = 0; i < 1 + random.whole(3); i++) {
      const list = random.between(0.3, 0.38);
      const foot = random.between(0.22, 0.34);
      const s = random.between(0.8, 1);
      pen.tint(255 * s, 255 * s, 255 * s);
      slab(pen, x, long, random.between(-0.03, 0.03), list, foot, 0.32, true);
      if (out.lod === 0) {
        pen.tint(190, 160, 120);
        drawQuad(
          pen,
          [x - list / 2, long + foot + 0.002, 0.025],
          [x + list / 2, long + foot + 0.002, 0.025],
          [x + list / 2, long + foot + 0.002, -0.025],
          [x - list / 2, long + foot + 0.002, -0.025],
        );
      }
      long += foot;
    }
    x += 0.38;
  }
}
function draw8(out, random) {
  slab(
    out
      .use({
        surface: 'wood.weathered',
        wear: 0.4,
      })
      .pen('solid'),
    0,
    0.18,
    0,
    1,
    0.4,
    0.5,
    true,
  );
  drawEaselParts4(
    out.at(0, 0.58, 0),
    'books',
    random,
    {
      surface: 'wood.planks',
      wear: 0.3,
    },
    0.96,
  );
  const out2 = out.use({
    surface: 'rubber',
  });
  for (const x of [-0.4, 0.4]) {
    for (const z of [-0.18, 0.18]) {
      out2
        .at(x, 0.09, z, Math.PI / 2)
        .turn(0, -Math.PI / 2)
        .lathe(
          0,
          -0.015,
          0,
          [
            [0, 0],
            [0.08, 0],
            [0.08, 0.03],
            [0, 0.03],
          ],
          10,
        );
    }
  }
}
function draw9(out) {
  const out2 = out.use({
    surface: 'plastic',
    tint: [226, 226, 222],
    wear: 0.3,
  });
  out2.box(0, 0, 0.02, 0.06, 0.08, 0.04, ['back']);
  out2.at(0, 0.03, 0.08).turn(0.5, -0.25).box(0, 0, 0, 0.06, 0.06, 0.16);
  out2
    .at(0, 0.03, 0.08)
    .turn(0.5, -0.25)
    .use({
      surface: 'glass.dark',
    })
    .box(0, 0.01, 0.082, 0.04, 0.04, 0.004);
}
function draw10(out) {
  const pen = out
    .use({
      surface: 'panel.metal',
      tint: [206, 202, 190],
      wear: 0.8,
    })
    .pen('solid');
  slab(pen, 0, 0, 0.16, 0.62, 0.4, 0.32);
  pen.surface('mesh.dark', 0.5).tint(170, 170, 164);
  wallQuad(pen, -0.27, 0.27, 0.05, 0.35, 0.322);
}
function draw11(out) {
  slab(
    out.use('bronze').pen('solid', {
      shadow: 'near',
    }),
    0,
    -0.25,
    0.02,
    0.34,
    0.5,
    0.045,
  );
  const pen = out
    .use({
      surface: 'paint.matt',
      tint: [246, 240, 222],
      wear: 0.1,
    })
    .pen('solid', {
      shadow: 'none',
    });
  wallQuad(pen, -0.14, 0.14, -0.22, 0.22, 0.0435);
  if (!(out.lod > 0)) {
    pen.tint(90, 80, 70);
    for (let i = 0; i < 11; i++) {
      const list = [0.16, 0.2, 0.18, 0.12][i % 4];
      wallQuad(pen, -list / 2, list / 2, 0.17 - i * 0.034, 0.177 - i * 0.034, 0.0445);
    }
  }
}
