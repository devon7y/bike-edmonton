// @ts-nocheck
import { bitsOf2, bitsOf3, bitsOf4, drawBits } from './bits.ts';
import { drawCafe, grey, roundedRectangle } from './cafe.ts';

const bagsList = [
  [0, 0.74],
  [0.05, 0.95],
  [0.2, 1.04],
  [0.42, 1],
  [0.62, 0.84],
  [0.76, 0.52],
  [0.85, 0.19],
  [0.89, 0.12],
  [0.94, 0.2],
  [1, 0.3],
];
const bagsList2 = [
  [0, 0],
  [0.05, 0.015],
  [0.2, 0.2],
  [0.42, 0.5],
  [0.62, 0.74],
  [0.76, 0.86],
  [0.85, 0.93],
  [0.89, 0.96],
  [0.94, 1.02],
  [1, 1.1],
];
const bagsList3 = [
  [226, 226, 222],
  [188, 160, 122],
  [206, 214, 222],
  [120, 150, 186],
  [210, 206, 196],
  [168, 186, 168],
  [236, 236, 232],
  [176, 60, 52],
];
const makeBagA = (e) => ({
  build: (out) => drawBags(out, e),
  to: [13, 34, 130],
});
export const bagsTable = {
  bagA: makeBagA({
    wide: 0.66,
    deep: 0.6,
    high: 0.62,
    seed: 11,
    lean: 0.08,
  }),
  bagB: makeBagA({
    wide: 0.74,
    deep: 0.62,
    high: 0.5,
    seed: 23,
    lean: -0.14,
  }),
  bagC: makeBagA({
    wide: 0.56,
    deep: 0.54,
    high: 0.68,
    seed: 37,
    lean: 0.04,
  }),
  bagD: makeBagA({
    wide: 0.7,
    deep: 0.66,
    high: 0.56,
    seed: 52,
    lean: 0.2,
  }),
  bagClearA: makeBagA({
    wide: 0.7,
    deep: 0.62,
    high: 0.6,
    seed: 64,
    clear: true,
    lean: -0.06,
  }),
  bagClearB: makeBagA({
    wide: 0.6,
    deep: 0.62,
    high: 0.66,
    seed: 78,
    clear: true,
    lean: 0.1,
  }),
  cartons: {
    to: [14, 36, 110],
    build(ctx) {
      drawBags2(ctx, -0.26, 0, 0.02, 0.52, 0.36, 0.42, 0.12, {
        mark: [150, 44, 36],
      });
      drawBags2(ctx, 0.3, 0, -0.06, 0.44, 0.3, 0.5, -0.2, {
        tint: [236, 226, 214],
      });
      drawBags2(ctx, -0.16, 0.36, 0, 0.42, 0.28, 0.36, 0.5);
      drawBags2(ctx, 0.34, 0.3, -0.06, 0.34, 0.22, 0.34, 0.1, {
        open: true,
      });
    },
  },
  cartonOpen: {
    to: [14, 36, 90],
    build: (ctx) =>
      drawBags2(ctx, 0, 0, 0, 0.5, 0.34, 0.4, 0, {
        open: true,
      }),
  },
  flats: {
    to: [14, 36, 100],
    build: (out) => drawBags3(out, 13, 1.05, 0.72),
  },
  flatsUp: {
    to: [14, 36, 100],
    build: (out) =>
      drawBags3(
        out
          .turn(0, 0, 0)
          .at(0, 0, 0.2)
          .turn(0, -Math.PI / 2 + 0.24)
          .at(0, 0, -0.36),
        9,
        1.1,
        0.78,
      ),
  },
  crates: {
    to: [13, 40, 110],
    build(out) {
      drawBags4(out, 0, 0, 0, 0.05, [40, 74, 142]);
      drawBags4(out, 0.01, 0.28, 0, -0.12, [150, 34, 34]);
      drawBags4(out, 0, 0.56, 0.01, 0.1, grey(56));
      drawBags4(out, 0.4, 0, 0.05, 0.3, [40, 74, 142]);
    },
  },
  crateStack: {
    to: [13, 40, 110],
    build(out) {
      for (let i = 0; i < 5; i++) {
        drawBags4(out, (i % 2) * 0.01, 0.28 * i, 0, 0.06 * ((i * 7) % 3) - 0.06, i % 2 ? grey(48) : [52, 92, 60]);
      }
      for (let i = 0; i < 3; i++) {
        drawBags4(out, -0.37, 0.28 * i, 0.02, 0.05 * i, [34, 66, 130]);
      }
    },
  },
  binGrey: {
    to: [16, 40, 130],
    build: (out) => drawBags5(out, [74, 78, 80], false),
  },
  binBrown: {
    to: [16, 40, 130],
    build: (out) => drawBags5(out, [92, 62, 42], false),
  },
  binFull: {
    to: [16, 40, 130],
    build: (out) => drawBags5(out, [58, 62, 64], true),
  },
  pallets: {
    to: [13, 40, 120],
    build(out) {
      drawBags6(out, 0, 0, 0);
      drawBags6(out, 0.03, 0.14, 0.02, 0.03);
      drawBags6(out, -0.02, 0.28, 0, -0.04);
    },
  },
  delivery: {
    to: [13, 40, 120],
    build(out) {
      drawBags6(out, 0, 0, 0);
      for (let i = 0; i < 3; i++) {
        for (let i2 = 0; i2 < 2; i2++) {
          for (let i3 = 0; i3 < 3; i3++) {
            if (i3 < 2 || (i + i2) % 2 == 0) {
              drawBags2(
                out,
                -0.4 + i * 0.4,
                0.14 + i3 * 0.3,
                -0.25 + i2 * 0.49,
                0.385,
                0.29,
                0.47,
                (out.random() - 0.5) * 0.06,
                {
                  tape: i3 > 0,
                  mark: (i + i2 + i3) % 3 ? undefined : [40, 90, 140],
                  tint: [255, 246 - (i % 2) * 8, 232],
                },
              );
            }
          }
        }
      }
    },
  },
};
function drawBags(out, t) {
  const out2 = out.at(t.x ?? 0, t.y ?? 0, t.z ?? 0, t.turn ?? 0);
  const { wide, deep, high, seed, lean = 0, clear } = t;
  const l = 9 + (seed % 4);
  drawBits(out2, {
    surface: clear ? 'bag.clear' : 'bag.black',
    wear: 0.15,
    gloss: clear ? 0.1 : 0,
    round: [28, 17, 8],
    rows: [16, 10, 6],
    shadow: 'all',
    seed: (seed % 17) / 17,
    at(e, t) {
      const sin = Math.sin(e);
      const cos = Math.cos(e);
      const u = bitsOf4(bagsList, t);
      const d = bitsOf4(bagsList2, t);
      const f = (t < 0.8) * 0.13 * bitsOf3(sin * 1.5 + 7, d * 2.6, cos * 1.5, seed) * (t > 0.06 ? 1 : 0.4);
      const p = Math.max(0, (t - 0.35) / 0.5);
      const g =
        Math.min(1, p) *
          (0.035 + 0.05 * (t < 0.84 ? p : 0.4)) *
          Math.sin(e * l + 2.4 * bitsOf3(sin * 2, t * 3, cos * 2, seed + 5)) +
        0.026 * (bitsOf2(sin * 3.4, d * 5, cos * 3.4, seed + 9) - 0.6);
      const _ = u * (1 + f) + g;
      const high2 = high * (d + (t > 0.1 && t < 0.8 ? 0.05 * bitsOf3(sin * 1.2, 3, cos * 1.2, seed + 2) : 0));
      const b = lean * d * d * high;
      return [sin * _ * wide * 0.5 + b, Math.max(0, high2), cos * _ * deep * 0.5];
    },
    shade: (e, t, point) => Math.min(1, 0.34 + point[1] * 2) * (t > 0.8 && t < 0.93 ? 0.62 : 1),
    colour: clear
      ? (e, t, point) => {
          const r = Math.floor(
            (bitsOf3(point[0] * 9, point[1] * 9, point[2] * 9, seed) * 0.5 + 0.5) * bagsList3.length * 0.999,
          );
          const point2 = bagsList3[Math.max(0, r)];
          const a = t > 0.72 ? 0.8 : 0.42;
          return [point2[0] * (1 - a) + 206 * a, point2[1] * (1 - a) + 212 * a, point2[2] * (1 - a) + 216 * a];
        }
      : undefined,
  });
}
function drawBags2(out, x, y, z, width, y2, depth, yaw = 0, bus = {}) {
  const out2 = out.at(x, y, z, yaw).use({
    surface: 'cardboard',
    tint: bus.tint ?? [255, 250, 242],
    wear: 0.3,
  });
  out2.box(0, 0, 0, width, y2, depth, bus.open ? ['top', 'bottom'] : ['bottom']);
  const out3 = out2.upTo(0);
  if (out3) {
    if (bus.open) {
      for (const e of [-1, 1]) {
        out3
          .at((e * width) / 2, y2, 0)
          .turn(0, 0, -e * 0.9)
          .box(0, 0, 0, 0.006, depth * 0.46, depth * 0.96);
        out3
          .at(0, y2, (e * depth) / 2)
          .turn(0, -e * 1.1)
          .box(0, 0, 0, width * 0.96, depth * 0.4, 0.006);
      }
      out3
        .use({
          tint: [120, 104, 84],
        })
        .box(0, y2 * 0.5, 0, width - 0.01, 0.01, depth - 0.01);
    } else {
      if (bus.tape !== false) {
        const out = out3.use({
          surface: 'plastic',
          tint: [196, 164, 118],
          wear: 0.2,
        });
        out.box(0, y2 + 0.0015, 0, width * 1.002, 0.001, 0.05, ['bottom']);
        out.box(width / 2 + 0.001, y2 * 0.72, 0, 0.001, y2 * 0.28, 0.05);
        out.box(-width / 2 - 0.001, y2 * 0.72, 0, 0.001, y2 * 0.28, 0.05);
      }
      if (bus.mark) {
        out3
          .use({
            surface: 'paint.matt',
            tint: bus.mark,
            wear: 0.3,
          })
          .box(width * 0.12, y2 * 0.3, depth / 2 + 0.001, width * 0.5, y2 * 0.32, 0.001);
      }
    }
  }
}
function drawBags3(out, t, n, r) {
  let y = 0;
  for (let i = 0; i < t; i++) {
    const height = 0.008 + 0.012 * out.random();
    const a = 0.82 + 0.2 * out.random();
    out
      .at((out.random() - 0.5) * 0.07, y, (out.random() - 0.5) * 0.07, (out.random() - 0.5) * 0.14)
      .use({
        surface: 'cardboard',
        tint: [255 * a, 248 * a, 238 * a],
        wear: 0.35,
      })
      .box(0, 0, 0, n * (0.72 + 0.28 * out.random()), height, r * (0.74 + 0.26 * out.random()));
    y += height + 0.003;
  }
  const out2 = out.upTo(0)?.use({
    surface: 'plastic',
    tint: [232, 230, 220],
  });
  out2?.box(n * 0.18, 0.001, 0, 0.008, y + 0.006, r * 1.03);
  out2?.box(0, 0.001, r * 0.1, n * 1.03, y + 0.006, 0.008);
}
export function drawBags4(out, x, y, z, yaw, tint) {
  const out2 = out.at(x, y, z, yaw).use({
    surface: 'plastic',
    tint,
    wear: 0.5,
  });
  const width = 0.33;
  if (out.lod > 0) {
    out2.box(0, 0, 0, width, 0.28, width, ['bottom']);
    return;
  }
  const tint2 = [tint[0] * 0.34, tint[1] * 0.34, tint[2] * 0.34];
  out2
    .use({
      tint: tint2,
    })
    .box(0, 0.01, 0, 0.30000000000000004, 0.22000000000000003, 0.30000000000000004, ['bottom']);
  for (const y of [0, 0.115, 0.23500000000000004]) {
    out2.box(0, y, 0, width, y ? 0.045 : 0.03, width, ['bottom']);
  }
  for (let i = 0; i < 4; i++) {
    const out = out2.at(0, 0, 0, (i * Math.PI) / 2);
    for (const e of [-1, -0.35, 0.35, 1]) {
      out.box(e * (width / 2 - 0.018), 0.02, width / 2 - 0.009, 0.034, 0.25, 0.017, ['bottom', 'top', 'back']);
    }
  }
}
function drawBags5(out, tint, bottom) {
  const r = 0.56;
  const a = 0.62;
  const y = 0.92;
  const out2 = out.use({
    surface: 'plastic',
    tint,
    wear: 0.55,
  });
  out2.prism(roundedRectangle(r * 0.84, a * 0.78, 0.06, 0, 0.02), 0.09, 0.1, {
    bottom: true,
    top: false,
  });
  const list = roundedRectangle(r * 0.84, a * 0.78, 0.06, 0, 0.02);
  const list2 = roundedRectangle(r, a, 0.06);
  const out3 = out2
    .pen('solid')
    .surface('plastic', 0.5)
    .tint(...tint);
  let u = 0;
  for (let i = 0; i < list.length; i++) {
    const t = (i + 1) % list.length;
    const point = list[i];
    const point2 = list[t];
    const point3 = list2[t];
    const point4 = list2[i];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]) || 1;
    const nx = -(point2[1] - point[1]) / distance;
    const nz = (point2[0] - point[0]) / distance;
    out3.shade(0.6);
    const vertex = out3.vertex(point[0], 0.1, point[1], nx, -0.1, nz, u, 0.1);
    const vertex2 = out3.vertex(point2[0], 0.1, point2[1], nx, -0.1, nz, u + distance, 0.1);
    out3.shade(1);
    out3.quad(
      vertex,
      vertex2,
      out3.vertex(point3[0], y, point3[1], nx, -0.1, nz, u + distance, y),
      out3.vertex(point4[0], y, point4[1], nx, -0.1, nz, u, y),
    );
    u += distance;
  }
  out2.prism(roundedRectangle(0.6100000000000001, 0.67, 0.07), 0.87, y, {
    bottom: true,
    top: {
      surface: 'rubber',
    },
  });
  out2
    .at(0, y, -0.62 / 2)
    .turn(0, bottom ? 0.42 : 0)
    .prism(roundedRectangle(0.5900000000000001, 0.66, 0.07, 0, a / 2), 0, 0.05, {
      taper: 0.08,
      bottom,
    });
  out2.at(0, 0.9, -0.62 / 2 - 0.07).box(0, 0, 0, r * 0.7, 0.03, 0.03);
  for (const t of [-1, 1]) {
    out2.box(t * r * 0.33, 0.88, -0.62 / 2 - 0.03, 0.04, 0.05, 0.1);
    if (out.lod < 2) {
      drawCafe(out, t * r * 0.43, 0.1, -0.22, 0.1, 0.05, {
        rim: [60, 62, 64],
      });
    }
  }
  if (bottom) {
    drawBags(out, {
      wide: 0.5,
      deep: 0.52,
      high: 0.36,
      seed: 4,
      y: 0.8,
      z: 0.03,
    });
  }
}
function drawBags6(out, x, y, z, yaw = 0) {
  const out2 = out.at(x, y, z, yaw).use({
    surface: 'wood.weathered',
    wear: 0.5,
    tint: [236, 224, 204],
  });
  if (out.lod > 0) {
    out2.box(0, 0, 0, 1.2, 0.14, 1);
  } else {
    for (const z of [-0.44, 0, 0.44]) {
      out2.box(0, 0.02, z, 1.2, 0.09, 0.09);
    }
    for (let i = 0; i < 7; i++) {
      out2.box(-0.55 + i * 0.1833, 0.11, 0, 0.1, 0.02, 1);
    }
    for (const x of [-0.55, 0, 0.55]) {
      out2.box(x, 0, 0, 0.1, 0.02, 1);
    }
  }
}
