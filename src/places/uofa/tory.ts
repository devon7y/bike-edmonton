// @ts-nocheck
import { campus, facing, pane, roof, sides } from './kit.ts';

const brown = { surface: 'brick.buff', tint: [198, 194, 202], wear: 0.25 };
const pale = { surface: 'brick.white', tint: [255, 243, 230], wear: 0.02 };
const rough = { surface: 'brick.white', tint: [244, 236, 224], wear: 0.12 };
const white = { surface: 'concrete.precast', tint: [255, 243, 234], wear: 0.02 };
const frame = { surface: 'paint.matt', tint: [226, 226, 220], wear: 0.2 };
const ribbed = { surface: 'paint.matt', tint: [176, 172, 162], wear: 0.3 };
const dark = { surface: 'paint.matt', tint: [58, 48, 42], wear: 0.3 };
const G = 70.8;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];

const wing = [
  [-2069.2, 1804.1],
  [-2039.4, 1804.1],
  [-2039.4, 1852.4],
  [-2003.6, 1852.4],
  [-2003.6, 1882.3],
  [-2069.2, 1882.3],
];
const glass = { room: 'office', mirror: 0.25 };

function rhythm(wall, long, { door = false } = {}) {
  const lod = wall.lod;
  const n = Math.max(1, Math.round((long - 2.6) / 9.1));
  const w = 2.7;
  const b = (long - w * (n + 1)) / n;
  const rows = [
    [82.35, 2.2],
    [78.15, 2.2],
    [73.95, 2.2],
    [71.15, 0.75],
  ];
  for (let i = 0; i <= n; i++) {
    const x = i * (w + b);
    wall.use(white).wall(x, x + w, G - 0.7, 86.35, []);
    if (lod === 0)
      for (const y of [73.4, 76.4, 79.4, 82.4])
        wall
          .at(0, 0, 0.006)
          .use({ ...white, tint: [186, 182, 174] })
          .wall(x, x + w, y, y + 0.03, []);
    if (i === n) break;
    const at = x + w;
    const s = b / 6.4;
    const middle = door && i === n >> 1;
    const holes = [];
    for (const [y, h] of rows) {
      if (middle && y < 76) continue;
      for (const [p, q] of [
        [0.1, 0.78],
        [2.45, 3.95],
        [5.62, 6.3],
      ])
        holes.push({
          x: at + p * s,
          y,
          w: (q - p) * s,
          h,
          fill: 'fixed',
          panes: [q - p > 1 ? 2 : 1, 1],
          sill: false,
          depth: 0.16,
          frame,
          glass,
        });
    }
    if (lod === 2) {
      wall.use(brown).wall(at, at + b, G - 0.7, 86.1, []);
      for (const [y, h] of rows.slice(0, 3))
        wall
          .at(0, 0, 0.05)
          .use({ surface: 'glass.dark', tint: [150, 156, 166] })
          .wall(at + 2.45 * s, at + 3.95 * s, y, y + h, []);
      continue;
    }
    wall.use(brown).wall(at, at + b, G - 0.7, 86.1, holes);
    for (const [p, q] of [
      [0.82, 2.4],
      [4, 5.58],
    ])
      wall.use(brown).box(at + ((p + q) / 2) * s, G - 0.7, 0.14, (q - p) * s, 86.6 - G + 0.7, 0.28, ['back', 'bottom']);
    if (lod === 0)
      for (const h of holes) if (h.w > 1) wall.use(frame).box(h.x + h.w / 2, h.y, -0.08, 0.2, h.h, 0.1, ['back']);
    if (middle) {
      const c = at + b / 2;
      wall.use(white).box(c, 73.9, 1, b + 0.6, 0.75, 2, ['back']);
      wall
        .at(0, 0, 0.3)
        .use(dark)
        .wall(at, at + b, G - 0.3, 73.9, []);
      for (let k = 0; k < 6; k++)
        pane(wall, at + 0.25 + (k * (b - 0.5)) / 6, at + 0.12 + ((k + 1) * (b - 0.5)) / 6, G + 0.1, 73.2, 0.32, {
          frame: dark,
          glass: { room: 'lobby' },
        });
    }
  }
}
function slab(wall, long, from) {
  const lod = wall.lod;
  const [a, b] = [3.5, long - 3.5];
  for (const [p, q] of [
    [0, a],
    [b, long],
  ])
    wall.use(pale).wall(p, q, from, 128.9, []);
  const d = 2.95;
  const w = (b - a - 6 * d) / 5;
  const floors = [123.15, ...Array.from({ length: 13 }, (_, i) => 118.4 - i * 3.8)].filter((y) => y > from + 0.6);
  const back = wall.at(0, 0, -0.35);
  for (let i = 0; i < 6; i++) {
    const x = a + i * (d + w);
    back.use(brown).wall(
      x,
      x + d,
      from,
      128.3,
      floors.map((y) => ({
        x: x + 0.1,
        y,
        w: d - 0.2,
        h: 2,
        fill: 'fixed',
        panes: [2, 1],
        sill: false,
        depth: 0.1,
        frame,
        glass,
      })),
    );
    if (lod === 0) for (const y of floors) back.use(frame).box(x + d / 2, y, -0.03, 0.16, 2, 0.1, ['back']);
    if (lod < 2)
      wall.use(white).face([
        [x, from, 0],
        [x, from, -0.35],
        [x, 128.3, -0.35],
        [x, 128.3, 0],
      ]);
    if (lod < 2)
      wall.use(white).face([
        [x + d, from, -0.35],
        [x + d, from, 0],
        [x + d, 128.3, 0],
        [x + d, 128.3, -0.35],
      ]);
    if (i === 5) break;
    const p = x + d;
    const small = floors.map((y) => ({
      x: p + w * 0.5 - 0.6,
      y: y - 0.05,
      w: 1.2,
      h: 2,
      fill: 'fixed',
      panes: [1, 1],
      sill: false,
      depth: 0.12,
      frame,
      glass,
    }));
    wall.use(white).wall(p, p + w, from, 128.2, small);
    if (lod === 2) continue;
    for (const e of [0.4, w - 0.4])
      wall.use(white).box(p + e, from, 0.13, 0.8, 128.75 - from, 0.26, ['back', 'bottom']);
    if (lod === 0) wall.use(white).box(p + w - 1.25, from, 0.06, 0.9, 128.45 - from, 0.12, ['back', 'bottom']);
  }
}

function tower(out) {
  const [x0, x1, z0, z1] = [-2103.1, -2046.05, 1861.2, 1875.65];
  for (const [p, q] of [
    [
      [x1, z0],
      [x0, z0],
    ],
    [
      [x0, z1],
      [x1, z1],
    ],
  ]) {
    const [w, long] = run(out, p, q);
    slab(w, long, G - 0.7);
  }
  for (const [p, q] of [
    [
      [x0, z0],
      [x0, z1],
    ],
    [
      [x1, z1],
      [x1, z0],
    ],
  ]) {
    const [w, long] = run(out, p, q);
    w.use(pale).wall(0, long, G - 0.7, 128.9, []);
    if (w.lod === 0)
      for (const x of [0.32, 0.5, 0.68])
        for (let k = 0; k < 3; k++)
          w.at(0, 0, 0.02)
            .use(dark)
            .wall(long * x - 0.55, long * x + 0.55, 121.2 + k * 0.62, 121.55 + k * 0.62, []);
  }
  roof(
    out.use(pale),
    [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1],
    ],
    128,
    { parapet: 0.85 },
  );
  if (out.lod < 2) {
    out.use(brown).box(-2052, 128, 1868.4, 5, 2.1, 6);
    out.use(dark).tube(
      [
        [-2060, 128, 1864],
        [-2060, 135, 1864],
      ],
      0.06,
      4,
    );
    out.use(dark).tube(
      [
        [-2084, 128, 1866],
        [-2084, 138.5, 1866],
      ],
      0.09,
      4,
    );
  }
}

function lean(out, a, b, line, look) {
  const n = line.length;
  for (let i = 0; i + 1 < n; i++) {
    const [s, t] = [i / (n - 1), (i + 1) / (n - 1)];
    const g = (k) => [a[0] + (b[0] - a[0]) * k, G - 0.8, a[1] + (b[1] - a[1]) * k];
    out.use(look).face([g(s), g(t), line[i + 1], line[i]]);
  }
}

function theatres(out) {
  const lod = out.lod;
  const cx = -2012.5;
  const big = [
    [1793.3, 76.95, 5.3],
    [1804, 78.4, 9.4],
    [1808.5, 79.7, 11.1],
    [1814, 81.7, 13.1],
    [1820.4, 84.05, 15.4],
  ];
  const low = [
    [1820.4, 81, 9.7],
    [1828.4, 77.4, 8],
    [1831, 76.95, 7.5],
    [1835.8, 76.55, 6.5],
  ];
  const gravel = { surface: 'roof.gravel', tint: [236, 236, 232] };
  for (const rows of [big, low])
    for (let i = 0; i + 1 < rows.length; i++) {
      const [[z, y, w], [q, h, v]] = [rows[i], rows[i + 1]];
      out.use(gravel).face([
        [cx - w, y, z],
        [cx - v, h, q],
        [cx + v, h, q],
        [cx + w, y, z],
      ]);
    }
  const side = (rows, s) => rows.map(([z, y, w]) => [cx + s * w, y, z]);
  const foot = { bigN: [6.4, 1791.6], bigS: [18.2, 1822.1], lowS: [6.1, 1837], lowN: [9.7, 1820] };
  const P = (s, [w, z]) => [cx + s * w, z];
  lean(
    out,
    P(1, foot.bigN),
    P(-1, foot.bigN),
    [
      [cx + big[0][2], big[0][1], big[0][0]],
      [cx - big[0][2], big[0][1], big[0][0]],
    ],
    rough,
  );
  lean(out, P(1, foot.bigS), P(1, foot.bigN), side(big, 1).reverse(), rough);
  lean(out, P(-1, foot.bigN), P(-1, foot.bigS), side(big, -1), rough);
  lean(
    out,
    P(-1, foot.lowS),
    P(1, foot.lowS),
    [
      [cx - 6.5, 76.55, 1835.8],
      [cx + 6.5, 76.55, 1835.8],
    ],
    rough,
  );
  lean(out, P(1, foot.lowS), [cx + 10.8, 1820], side(low, 1).reverse(), rough);
  lean(out, [cx - 10.8, 1820], P(-1, foot.lowS), side(low, -1), rough);
  for (const s of [-1, 1]) {
    const X = (w) => cx + s * w;
    const quad = (list, look) => out.use(look).face(s > 0 ? list : list.slice().reverse());
    const back = 1817.6;
    quad(
      [
        [X(9), G - 0.8, back],
        [X(16.8), G - 0.8, back],
        [X(14.2), 82.9, back],
        [X(9), 82.9, back],
      ],
      ribbed,
    );
    if (lod === 0)
      for (let w = 9.2; w < 15.9; w += 0.28) {
        const hi = w < 14.2 ? 82.8 : 82.8 - ((w - 14.2) / 2.6) * 12;
        if (hi > 75.2)
          out
            .use({ ...ribbed, tint: [132, 128, 120] })
            .box(X(w), 75, back + 0.03, 0.1, hi - 75, 0.06, ['back', 'top', 'bottom']);
      }
    quad(
      [
        [X(17), G - 0.8, 1822.1],
        [X(18.2), G - 0.8, 1822.1],
        [X(15.4), 84.05, 1820.4],
        [X(14.5), 83.4, 1820.4],
      ],
      rough,
    );
    quad(
      [
        [X(17), G - 0.8, back],
        [X(17), G - 0.8, 1822.1],
        [X(14.5), 83.4, 1820.4],
        [X(14.2), 82.9, back],
      ].reverse(),
      rough,
    );
    quad(
      [
        [X(0), 83.4, 1820.4],
        [X(14.5), 83.4, 1820.4],
        [X(14.2), 82.9, back],
        [X(0), 82.9, back],
      ].reverse(),
      rough,
    );
    out.use(brown).box(X(12.3), 73.35, 1820, 5.6, 1.8, 2.6);
    const doors = out.at(X(13.2), 0, 1818.8);
    doors.use(dark).wall(-3.6, 3.6, G - 0.5, 73.35, []);
    if (lod < 2)
      for (let k = 0; k < 6; k++)
        pane(doors, -3 + k, -2.08 + k, G + 0.15, 73.1, 0.03, { frame: dark, glass: { room: 'lobby' } });
  }
  out.use(rough).face([
    [cx - 15.4, 83.4, 1820.42],
    [cx + 15.4, 83.4, 1820.42],
    [cx + 15.4, 84.05, 1820.42],
    [cx - 15.4, 84.05, 1820.42],
  ]);
  out.use(ribbed).face([
    [cx - 9.7, 80.9, 1817.62],
    [cx + 9.7, 80.9, 1817.62],
    [cx + 9.7, 82.9, 1817.62],
    [cx - 9.7, 82.9, 1817.62],
  ]);
  out.use(gravel).face([
    [cx - 9.7, 81, 1817.6],
    [cx - 9.7, 81, 1820.4],
    [cx + 9.7, 81, 1820.4],
    [cx + 9.7, 81, 1817.6],
  ]);
  if (lod === 2) return;
  const st = out.at(-2004.2, 0, 1829, 0);
  st.use(brown).box(0, G - 0.6, 0, 2.2, 1.6, 2.4);
  st.use(brown).box(0.8, G + 1, -1.1, 0.5, 2.7, 0.3);
  st.use(brown).box(-0.2, G + 3.5, -0.2, 2.4, 0.25, 2.2);
  const post = out.at(-1990.5, 0, 1808, 2.2);
  post.use(dark).box(0, G - 0.8, 0, 0.5, 3.4, 0.3);
  for (const yaw of [0, Math.PI])
    post
      .at(0, 0, 0, yaw)
      .at(0.06, 72.2, 0.155, 0, 0, Math.PI / 2)
      .sign(0, 0, 0, 1.5, 0.3, {
        text: 'Tory Theatres',
        letters: 'grotesk.bold',
        board: null,
        ink: [240, 240, 240],
        raised: 0.004,
      });
}

export const tory = campus({
  id: 'uofa-tory-building',
  name: 'Henry Marshall Tory Building',
  at: [-2050, 1845],
  base: G,
  radius: 75,
  height: 60,
  replaces: [227353, 227354],
  stop: [
    wing,
    [
      [-2103.1, 1861.2],
      [-2069.2, 1861.2],
      [-2069.2, 1875.65],
      [-2103.1, 1875.65],
    ],
    [
      [-2019, 1791.6],
      [-2006.1, 1791.6],
      [-1994.3, 1822.1],
      [-2003, 1822.1],
      [-2006.4, 1837],
      [-2018.6, 1837],
      [-2022, 1822.1],
      [-2030.7, 1822.1],
    ],
  ],
  build(out) {
    sides(out, wing, (wall, long, i, a, b) => rhythm(wall, long, { door: facing(a, b) === 'e' && a[0] > -2010 }));
    roof(out, wing, 85.85, { parapet: 0 });
    tower(out);
    out.use(brown).prism(
      [
        [-2081.4, 1875.6],
        [-2069.2, 1875.6],
        [-2069.2, 1884.3],
        [-2072.5, 1884.3],
      ].map(([x, z]) => [x, z]),
      G - 0.5,
      75.6,
    );
    theatres(out);
  },
});
