// @ts-nocheck
import '../../places/nothing.ts';
import { drawGhostSigns2 } from '../../signs/ghost-signs.ts';

const y = 2.62;
export const y0 = 3.02;
const shedList = [
  [40, 82, 62],
  [34, 72, 54],
  [48, 90, 70],
  [36, 62, 96],
  [58, 62, 64],
  [196, 196, 190],
];
export function makeShed(glow) {
  const t = Math.max(1, Math.round(glow.length / 2.75));
  return {
    x: Array.from(
      {
        length: t + 1,
      },
      (_, index) => -glow.length / 2 + 0.12 + ((glow.length - 0.24) * index) / t,
    ),
    front: glow.depth - 0.2,
    back: 0.32,
  };
}
export function drawShed(out, glow) {
  const { length, depth } = glow;
  const { x, front, back } = makeShed(glow);
  const tint = shedList[glow.colour ?? glow.seed % (glow.seed % 3 ? 3 : shedList.length)];
  const c = {
    surface: 'steel.galvanised',
    wear: 0.75,
  };
  const out2 = out.use({
    surface: 'steel.painted',
    tint: glow.seed % 2 ? [92, 96, 92] : [58, 84, 70],
    wear: 0.75,
  });
  const out3 = out.use({
    surface: 'wood.painted',
    tint,
    wear: 0.6,
  });
  out
    .use({
      surface: 'wood.planks',
      wear: 0.7,
      tint: [214, 204, 190],
    })
    .box(0, 2.96, depth / 2 - 0.02, length - 0.05, 0.06, depth - 0.05);
  out3.box(0, 2.92, depth - 0.02, length, 1.2000000000000002, 0.03);
  for (const e of [-1, 1]) {
    out3.box(e * (length / 2 - 0.015), 2.92, depth / 2, 0.03, 1.2000000000000002, depth - 0.07);
  }
  for (const z of [front, back]) {
    out2.box(0, y, z, length - 0.06, 0.2, 0.1);
  }
  const radius = out.lod ? 0.055 : 0.045;
  const sides = out.lod ? 4 : 8;
  for (const t of x) {
    for (const n of [front, back]) {
      out.use(c).tube(
        [
          [t, 0, n],
          [t, y, n],
        ],
        radius,
        sides,
      );
    }
  }
  if (out.lod) {
    return;
  }
  const p = Math.max(1, Math.round(length / 1.22));
  for (let i = 0; i <= p; i++) {
    out3.box(-length / 2 + 0.04 + ((length - 0.08) * i) / p, 2.92, depth, 0.07, 1.1800000000000002, 0.02, ['back']);
  }
  out3.box(0, 4.08, depth - 0.015, length + 0.04, 0.05, 0.09);
  out3.box(0, 2.9, depth, length, 0.12, 0.025, ['back']);
  const m = Math.max(2, Math.round(length / 0.62));
  for (let i = 0; i <= m; i++) {
    out2.box(
      -length / 2 + 0.1 + ((length - 0.2) * i) / m,
      2.8200000000000003,
      depth / 2,
      0.06,
      0.13999999999999985,
      depth - 0.1,
      ['top'],
    );
  }
  for (const x2 of x) {
    for (const z of [front, back]) {
      out
        .use({
          surface: 'wood.weathered',
          wear: 0.7,
        })
        .at(x2, 0, z, (x2 * 7) % 0.2)
        .box(0, 0, 0, 0.26, 0.05, 0.26, ['bottom']);
      out
        .use({
          surface: 'steel.rust',
        })
        .box(x2, 0.05, z, 0.15, 0.012, 0.15, ['bottom']);
      out.use(c).lathe(
        x2,
        0.35,
        z,
        [
          [0.045, 0],
          [0.062, 0.01],
          [0.062, 0.07],
          [0.045, 0.08],
        ],
        8,
      );
    }
    out.use(c).tube(
      [
        [x2, 2.2, back],
        [x2, 2.2, front],
      ],
      0.024,
      5,
    );
  }
  for (const t of [front, back]) {
    out.use(c).tube(
      [
        [x[0], 2.2, t],
        [x[x.length - 1], 2.2, t],
      ],
      0.024,
      5,
    );
  }
  for (let i = 0; i + 1 < x.length; i++) {
    const [s, l] = [x[i], x[i + 1]];
    if ((i + glow.seed) % 3 == 0) {
      out.use(c).tube(
        [
          [s, 0.5, back + 0.05],
          [l, 2.15, back + 0.05],
        ],
        0.022,
        5,
      );
      out.use(c).tube(
        [
          [s, 2.15, back - 0.05],
          [l, 0.5, back - 0.05],
        ],
        0.022,
        5,
      );
    }
    out.use(c).tube(
      [
        [s, 2.2, front],
        [s + 0.42, 2.64, front],
      ],
      0.02,
      5,
    );
    out.use(c).tube(
      [
        [l, 2.2, front],
        [l - 0.42, 2.64, front],
      ],
      0.02,
      5,
    );
    const x2 = (s + l) / 2;
    const z = depth * 0.52;
    out
      .use({
        surface: 'plastic',
        tint: [226, 226, 222],
        wear: 0.5,
      })
      .box(x2, 2.72, z, 1.1, 0.07, 0.12, ['bottom']);
    const out2 = out
      .pen('glow', {
        shadow: 'none',
      })
      .tint(236, 242, 255)
      .data(0.22, 0.85, 0, (i * 0.37) % 1);
    out2.quad(
      out2.vertex(x2 - 0.54, 2.718, z - 0.05, 0, -1, 0, 0, 0),
      out2.vertex(x2 + 0.54, 2.718, z - 0.05, 0, -1, 0, 1, 0),
      out2.vertex(x2 + 0.54, 2.718, z + 0.05, 0, -1, 0, 1, 1),
      out2.vertex(x2 - 0.54, 2.718, z + 0.05, 0, -1, 0, 0, 1),
    );
  }
  const h = -length / 2 + 0.75;
  for (let i = 0; i < 3; i++) {
    out.sign(h + i * 0.34, 3.5, depth + 0.0132, 0.27, 0.36, {
      art: 'note.permit',
      board: null,
    });
  }
  if (glow.seed % 4 == 1) {
    drawGhostSigns2(out, h + 1.2, 3.05, length - 2.4, 1, depth + 0.012);
  } else if (glow.seed % 4 == 2) {
    out.sign(length * 0.2, 3.52, depth + 0.0135, 1.5, 0.36, {
      art: 'note.postnobills',
      board: null,
    });
  }
  if (length > 9 && glow.seed % 4 == 0) {
    out.sign(length * 0.12, 3.54, depth + 0.014, 3.6, 0.62, {
      text: ['STORES OPEN', 'OPEN DURING CONSTRUCTION', 'WE ARE OPEN'][(glow.seed >> 2) % 3],
      letters: 'grotesk.condensed',
      ink: [206, 34, 30],
      board: [240, 240, 234],
    });
  }
}
export function drawShed2(out, part) {
  const n = Math.max(1, Math.floor((part.y1 - part.y0) / 2));
  const r = Math.max(1, Math.round(part.length / 2.3));
  const width = part.length - 0.5;
  const width2 = width / r;
  const o = 0.3;
  const s = 1.35;
  const out2 = out.use({
    surface: 'steel.galvanised',
    wear: 0.7,
  });
  const out3 = out.use({
    surface: 'wood.planks',
    wear: 0.5,
    tint: [250, 232, 200],
  });
  const radius = out.lod ? 0.034 : 0.024;
  const sides = out.lod ? 3 : 5;
  const f = part.y0 + n * 2 + 1;
  for (let i = 0; i <= r; i++) {
    const r = -width / 2 + i * width2;
    for (const e of [o, s]) {
      out2.tube(
        [
          [r, part.y0, e],
          [r, f, e],
        ],
        radius,
        sides,
      );
    }
    for (let i = 0; i < n; i++) {
      const y0 = part.y0 + i * 2;
      for (const t of out.lod ? [1.92] : i > 2 ? [1, 1.92] : [0.5, 1, 1.92]) {
        out2.tube(
          [
            [r, y0 + t, o],
            [r, y0 + t, s],
          ],
          radius * 0.8,
          out.lod || i > 1 ? 3 : 4,
        );
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const y = part.y0 + i * 2 + 1.94;
    for (const z of [0.55, 0.83, 1.11]) {
      if ((!out.lod && i < 3) || z === 0.83) {
        out3.box(0, y, z, width, 0.045, out.lod || i > 2 ? 0.8 : 0.25);
      }
    }
    out2.tube(
      [
        [-width / 2, y + 1, s],
        [width / 2, y + 1, s],
      ],
      radius * 0.8,
      sides === 3 ? 3 : 4,
    );
    if (!out.lod) {
      out2.tube(
        [
          [-width / 2, y + 0.5, s],
          [width / 2, y + 0.5, s],
        ],
        radius * 0.8,
        4,
      );
    }
    if (!out.lod) {
      for (let i2 = 0; i2 < r; i2++) {
        const r = -width / 2 + i2 * width2;
        const s = r + width2;
        const y2 = y - 1.84;
        if ((i2 + i + part.seed) % 2) {
          out2.tube(
            [
              [r, y2, 1.3800000000000001],
              [s, y2 + 1.6, 1.3800000000000001],
            ],
            0.012,
            3,
          );
        } else {
          out2.tube(
            [
              [s, y2, 1.3800000000000001],
              [r, y2 + 1.6, 1.3800000000000001],
            ],
            0.012,
            3,
          );
        }
      }
    }
  }
  const out4 = out
    .pen('solid')
    .surface('cloth', 0.6)
    .tint(
      ...[
        [86, 94, 92],
        [52, 96, 76],
        [176, 176, 170],
        [176, 92, 44],
      ][part.seed % 7 ? part.seed % 3 : 3],
    );
  const m = (part.seed >> 2) % 3;
  const h = out.lod ? 2 : 5;
  for (let i = 0; i < r; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const n = out.lod ? 1 : i2 > 2 ? 2 : 3;
      if ((i + m) % 6 > 2 || (i * 5 + i2 * 3 + part.seed) % 11 == 0) {
        continue;
      }
      const s = -width / 2 + i * width2;
      const c = part.y0 + i2 * 2 + (i2 ? -0.06 : 0.4);
      const l = part.y0 + (i2 + 1) * 2 - 0.06;
      for (const nz of [1, -1]) {
        const list = [];
        for (let i = 0; i <= n; i++) {
          list.push(
            Array.from(
              {
                length: h + 1,
              },
              (_, index) => {
                const o = index / h;
                const u = i / n;
                const d = 0.06 + 0.16 * Math.sin(u * Math.PI);
                const f = d * Math.sin(o * Math.PI);
                const m = (-d * Math.PI * Math.cos(o * Math.PI)) / width2;
                const g = (-0.16 * Math.PI * Math.cos(u * Math.PI) * Math.sin(o * Math.PI)) / 2;
                out4.shade((nz > 0 ? 1 : 0.6) - 0.25 * (1 - Math.sin(o * Math.PI)));
                return out4.vertex(
                  s + o * width2,
                  c + (l - c) * u,
                  1.4000000000000001 + f + (nz < 0 ? -0.01 : 0),
                  nz * m,
                  nz * g,
                  nz,
                  s + o * width2,
                  c + (l - c) * u,
                );
              },
            ),
          );
        }
        for (let i = 0; i < n; i++) {
          for (let i2 = 0; i2 < h; i2++) {
            if (nz > 0) {
              out4.quad(list[i][i2], list[i][i2 + 1], list[i + 1][i2 + 1], list[i + 1][i2]);
            } else {
              out4.quad(list[i][i2 + 1], list[i][i2], list[i + 1][i2], list[i + 1][i2 + 1]);
            }
          }
        }
      }
    }
  }
}
