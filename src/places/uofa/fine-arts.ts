// @ts-nocheck
import { campus, pane, pedway } from './kit.ts';

const brick = { surface: 'brick.brown', tint: [156, 176, 182], wear: 0.3 };
const shade = { surface: 'brick.brown', tint: [118, 132, 138], wear: 0.3 };
const cast = { surface: 'concrete', tint: [222, 218, 206], wear: 0.4 };
const dark = { surface: 'paint.matt', tint: [44, 42, 40], wear: 0.3 };
const teal = { surface: 'glass.dark', tint: [150, 196, 190] };
const alu = { surface: 'paint.matt', tint: [176, 182, 186], wear: 0.2 };
const G = 73.3;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const [LOW, SILL, HEAD] = [81.7, 83.4, 85.2];

function bands(wall, x0, x1, top, { fins = 4.8, deep = 3.4, open = true, left = true, right = true } = {}) {
  const lod = wall.lod;
  const w = x1 - x0;
  wall.use(brick).wall(x0, x1, HEAD, top, []);
  wall.use(brick).wall(x0, x1, LOW, SILL, []);
  if (lod === 2) {
    wall
      .at(0, 0, 0)
      .use({ surface: 'glass.dark', tint: [120, 126, 134] })
      .wall(x0, x1, SILL, HEAD, []);
    if (open)
      wall
        .at(0, 0, -deep * 0.5)
        .use(shade)
        .wall(x0, x1, G - 0.8, LOW, []);
    if (open)
      wall.use(brick).face([
        [x0, LOW, -deep],
        [x1, LOW, -deep],
        [x1, LOW, 0],
        [x0, LOW, 0],
      ]);
    return;
  }
  const back = wall.at(0, 0, -0.7);
  const n = Math.max(1, Math.round(w / 3.1));
  const holes = Array.from({ length: n }, (_, i) => ({
    x: x0 + (w * (i + 0.5)) / n - 0.95,
    y: SILL + 0.02,
    w: 1.9,
    h: HEAD - SILL - 0.06,
    fill: 'fixed',
    panes: [2, 1],
    sill: false,
    depth: 0.08,
    frame: alu,
    glass: { room: 'office', mirror: 0.3 },
  }));
  back.use(shade).wall(x0, x1, SILL, HEAD, holes);
  wall.use(brick).face([
    [x0, HEAD, -0.7],
    [x1, HEAD, -0.7],
    [x1, HEAD, 0],
    [x0, HEAD, 0],
  ]);
  wall.use(cast).face([
    [x0, SILL, 0],
    [x1, SILL, 0],
    [x1, SILL, -0.7],
    [x0, SILL, -0.7],
  ]);
  if (left)
    wall.use(brick).face([
      [x0, SILL, 0],
      [x0, SILL, -0.7],
      [x0, HEAD, -0.7],
      [x0, HEAD, 0],
    ]);
  if (right)
    wall.use(brick).face([
      [x1, SILL, -0.7],
      [x1, SILL, 0],
      [x1, HEAD, 0],
      [x1, HEAD, -0.7],
    ]);
  if (!open) return;
  wall.use(cast).face([
    [x0, LOW, -deep],
    [x1, LOW, -deep],
    [x1, LOW, 0],
    [x0, LOW, 0],
  ]);
  const rear = wall.at(0, 0, -deep);
  const k = Math.max(1, Math.round(w / fins));
  for (let i = 0; i < k; i++) {
    const [a, b] = [x0 + (w * i) / k, x0 + (w * (i + 1)) / k];
    rear.use(shade).wall(a, b, G - 0.8, 75.1, []);
    for (const [p, q] of [
      [75.1, 78],
      [78, LOW],
    ])
      pane(rear, a + 0.15, b - 0.15, p, q, 0, { n: 3, m: 1, frame: dark, glass: { room: 'hall', lit: 0.8 } });
    if (i)
      wall.use(brick).box(a, G - 0.8, -deep / 2 - 0.25, 0.42, LOW - G + 0.8, deep - 0.5, ['back', 'top', 'bottom']);
  }
  wall.use(brick).face([
    [x0, G - 0.8, 0],
    [x0, G - 0.8, -deep],
    [x0, LOW, -deep],
    [x0, LOW, 0],
  ]);
  wall.use(brick).face([
    [x1, G - 0.8, -deep],
    [x1, G - 0.8, 0],
    [x1, LOW, 0],
    [x1, LOW, -deep],
  ]);
}

function studios(wall, x0, x1, top, solid = 0) {
  bands(wall, x0, x1, top, { open: false });
  if (solid)
    wall
      .at(0, 0, -0.45)
      .use(brick)
      .wall(x0, x0 + solid, G - 0.8, LOW, []);
  const from = x0 + solid;
  const n = Math.max(1, Math.round((x1 - from) / 6.6));
  const w = (x1 - from) / n;
  for (let i = 0; i < n; i++) {
    const a = from + i * w;
    if (wall.lod === 2) {
      wall
        .at(0, 0, -0.45)
        .use(shade)
        .wall(a, a + w, G - 0.8, LOW, []);
      continue;
    }
    const b = wall.at(0, 0, -0.45);
    b.use(brick).wall(a, a + w, G - 0.8, LOW, [
      {
        x: a + 1.1,
        y: 74.9,
        w: w - 2.2,
        h: 6.3,
        fill: 'fixed',
        panes: [3, 3],
        sill: false,
        depth: 0.5,
        frame: dark,
        glass: { room: 'hall', lit: 0.8 },
      },
    ]);
    for (const x of [a + 0.75, a + w - 0.75])
      wall.use(cast).box(x, G - 0.8, -0.3, 0.5, LOW - G + 0.8, 0.5, ['back', 'top', 'bottom']);
  }
  wall.use(cast).face([
    [x0, LOW, -0.45],
    [x1, LOW, -0.45],
    [x1, LOW, 0],
    [x0, LOW, 0],
  ]);
}

function blank(wall, x0, x1, top) {
  wall.use(brick).wall(x0, x1, G - 0.8, top, []);
  if (wall.lod < 2) wall.use(cast).box((x0 + x1) / 2, G - 0.8, 0.06, x1 - x0, 1.3, 0.12, ['back', 'bottom']);
}

const rect = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const flat = (out, x0, z0, x1, z1, y, look = 'roof.gravel') =>
  out.use(look === 'roof.gravel' ? { surface: look, tint: [214, 212, 206] } : look).face([
    [x0, y, z1],
    [x1, y, z1],
    [x1, y, z0],
    [x0, y, z0],
  ]);

function tower(out, x0, z0, x1, z1, y0, y1) {
  out.use(brick).box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, ['bottom']);
}

function west(out) {
  const lod = out.lod;
  const [wall] = run(out, [-1954.5, 2205.7], [-1954.5, 2247.8]);
  bands(wall, 0, 26.3, 87.9, { open: false });
  blank(wall, 26.3, 42.1, 87.9);
  wall.use(cast).face([
    [0, LOW, -3.4],
    [26.3, LOW, -3.4],
    [26.3, LOW, 0],
    [0, LOW, 0],
  ]);
  if (lod === 2) {
    wall.at(0, 0, -0.6).use(teal).wall(0, 19.7, 75, LOW, []);
    wall
      .at(0, 0, -0.6)
      .use(shade)
      .wall(0, 26.3, G - 0.8, 75, []);
    wall.at(0, 0, -0.6).use(shade).wall(19.7, 26.3, 75, LOW, []);
  } else {
    const bay = wall.at(0, 0, -0.5);
    bay.use(brick).wall(0, 19.7, G - 0.8, 75, []);
    bay.use(dark).wall(0, 19.7, 77.6, 78.3, []);
    bay.use(dark).wall(0, 19.7, 80.7, LOW, []);
    for (let i = 0; i < 14; i++) {
      const [a, b] = [(19.7 * i) / 14, (19.7 * (i + 1)) / 14];
      for (const [p, q] of [
        [75, 77.6],
        [78.3, 80.7],
      ])
        pane(bay, a, b, p, q, 0, { frame: dark, glass: { room: 'gallery', mirror: 0.35 } });
      bay
        .at(0, 0, 0.015)
        .use({ surface: 'glass.dark', tint: [120, 176, 172] })
        .wall(a + 0.06, b - 0.06, 79.4, 80.6, []);
    }
    const door = wall.at(19.7, 0, -0.5);
    door
      .at(0, 0, -1.4)
      .use(shade)
      .wall(0, 6.6, G - 0.8, LOW, []);
    for (let i = 0; i < 4; i++)
      pane(door, 0.7 + i * 1.2, 1.8 + i * 1.2, 74.7, 77.6, -1.35, {
        m: 2,
        frame: dark,
        glass: { room: 'lobby', lit: 0.9 },
      });
    for (let i = 0; i < 6; i++)
      door.use(cast).box(3.1, G - 0.4 + i * 0.25, 1.1 - i * 0.19, 6, 0.25, 2.8 - i * 0.38, ['bottom', 'back']);
    for (const x of [0.45, 5.6])
      door.use(cast).lathe(
        x,
        74.7,
        0.5,
        [
          [0.24, 0],
          [0.24, 3.1],
        ],
        lod ? 8 : 14,
      );
    door.use(cast).box(3.05, 77.8, -0.1, 6.1, 1, 1.7);
    const arc = (cx, t) => [cx - Math.cos(t) * 1.5, 78.8 + 0.9 + Math.sin(t) * 1.5];
    const k = lod ? 6 : 12;
    for (const cx of [1.55, 4.55]) {
      pane(door, cx - 1.5, cx + 1.5, 78.8, 79.7, 0.7, { n: 3, frame: alu, glass: { room: 'hall', mirror: 0.3 } });
      for (let i = 0; i < k; i++) {
        const [p, q] = [arc(cx, (Math.PI * i) / k), arc(cx, (Math.PI * (i + 1)) / k)];
        door.use(teal).face([
          [cx, 79.7, 0.7],
          [q[0], q[1], 0.7],
          [p[0], p[1], 0.7],
        ]);
        door.use(teal).face([
          [p[0], p[1], 0.7],
          [q[0], q[1], 0.7],
          [q[0], q[1], -0.9],
          [p[0], p[1], -0.9],
        ]);
      }
      door.use(alu).tube(
        Array.from({ length: k + 1 }, (_, i) => [...arc(cx, (Math.PI * i) / k), 0.72]),
        0.05,
        4,
      );
      for (const t of [Math.PI / 3, (2 * Math.PI) / 3])
        door.use(alu).tube(
          [
            [cx, 79.7, 0.72],
            [...arc(cx, t), 0.72],
          ],
          0.035,
          4,
        );
    }
    door.use(dark).tube(
      [
        [5.9, 75.6, 1.9],
        [5.9, 75.6, -0.4],
      ],
      0.03,
      4,
    );
  }
  out.use(brick).box(-1956.6, 86.9, 2249.7, 5.2, 4.1, 3.8);
  out.use(brick).box(-1958.8, G - 0.8, 2249.7, 0.8, 87.7 - G, 3.8, ['bottom', 'top']);
  out.use(brick).box(-1956.1, 77, 2249.7, 3.8, 9.5, 3.8);
  out.use(shade).box(-1955.4, G - 0.8, 2249.5, 5.2, 87.7 - G, 2.4, ['bottom', 'top']);
  out.use(cast).box(-1956.6, G - 0.8, 2249.7, 5.6, 1.3, 4.2, ['bottom']);
  const [sw] = run(out, [-1956, 2251.6], [-1956, 2290.4]);
  const top = 89.95;
  sw.use(brick).wall(0, 38.8, 85.6, top, []);
  blank(sw, 33, 38.8, 85.6);
  sw.use(shade).face([
    [0, 85.6, -7.5],
    [33, 85.6, -7.5],
    [33, 85.6, 0],
    [0, 85.6, 0],
  ]);
  sw.at(0, 0, -7.5)
    .use(shade)
    .wall(0, 33, G - 0.8, 85.6, []);
  sw.use(brick).face([
    [0, G - 0.8, 0],
    [0, G - 0.8, -7.5],
    [0, 85.6, -7.5],
    [0, 85.6, 0],
  ]);
  sw.use(brick).face([
    [33, G - 0.8, -7.5],
    [33, G - 0.8, 0],
    [33, 85.6, 0],
    [33, 85.6, -7.5],
  ]);
  if (lod < 2)
    for (const [i, x] of [6, 13, 20, 27].entries()) {
      sw.use(cast).box(x, G - 0.8, -2.2, 0.55, 85.6 - G + 0.8, 0.8, ['top', 'bottom']);
      const [p, q] = [x + 0.6, x + 5];
      sw.use(cast).prism(
        [
          [p, -7.5],
          [q, -7.5],
          [q, -4.2],
          [p, -4.2],
        ].map(([u, v]) => [u, v]),
        77 + (i % 2) * 0.8,
        79.6 + (i % 2) * 0.8,
      );
      sw.use(cast).face([
        [p, 79.6 + (i % 2) * 0.8, -4.2],
        [q, 79.6 + (i % 2) * 0.8, -4.2],
        [q, 81.8 + (i % 2) * 0.8, -7.45],
        [p, 81.8 + (i % 2) * 0.8, -7.45],
      ]);
      pane(sw, p, q, 74.2, 76.6, -7.45, { n: 3, frame: dark, glass: { room: 'hall' } });
    }
  flat(out, -1956, 2247.9, -1931, 2290.4, 89.5);
  const [inner] = run(out, [-1931, 2276], [-1931, 2247.9]);
  inner.use(brick).wall(0, 28.1, 87.5, top, []);
  const [step] = run(out, [-1931, 2290.4], [-1931, 2276]);
  step.use(brick).wall(0, 14.4, 87.5, top, []);
  run(out, [-1931, 2247.9], [-1954.5, 2247.9])[0].use(brick).wall(0, 23.5, 87, top, []);
}

function south(out) {
  const [a] = run(out, [-1956, 2290.4], [-1928.7, 2290.4]);
  blank(a, 0, 27.3, 85.6);
  a.use(brick).wall(0, 25, 85.6, 89.95, []);
  a.use(brick).wall(25, 27.3, 85.6, 88.4, []);
  tower(out, -1928.7, 2274, -1922.9, 2290.5, G - 0.8, 90.75);
  const [b] = run(out, [-1922.9, 2286.7], [-1883, 2286.7]);
  bands(b, 0, 24, 88.4, { right: false });
  bands(b, 24, 39.9, 88.4, { open: false, left: false });
  blank(b.at(0, 0, -0.45), 24, 39.9, LOW);
  b.use(brick).face([
    [24, LOW, -0.45],
    [39.9, LOW, -0.45],
    [39.9, LOW, 0],
    [24, LOW, 0],
  ]);
  pedway(out, [-1926.7, 2290.5], [-1926.7, 2306.7], {
    wide: 3.9,
    y0: 78.4,
    y1: 83.4,
    sill: 0.9,
    head: 1.0,
    bay: 1.0,
    panes: [1, 3],
    metal: { surface: 'paint.matt', tint: [186, 190, 192], wear: 0.2 },
    thick: 0.1,
    glass: { room: 'hall', mirror: 0.25 },
  });
  if (out.lod < 2) {
    for (const yaw of [Math.PI / 2, -Math.PI / 2]) {
      const w = out.at(-1926.7, 0, 2298.6, yaw).at(-8.1, 0, 1.95);
      w.use({ surface: 'paint.matt', tint: [96, 186, 156], wear: 0 }).wall(0, 16.2, 79.3, 82.4, []);
      const truss = { surface: 'paint.matt', tint: [62, 128, 108], wear: 0 };
      for (let i = 0; i < 8; i++)
        w.use(truss).face(
          [
            [0, 0],
            [0.22, 0],
            [0.22 + (i % 2 ? -2.02 : 2.02), 3.1],
            [i % 2 ? -2.02 : 2.02, 3.1],
          ].map(([x, y]) => [x + (i + (i % 2)) * 2.02, 79.3 + y, 0.012]),
        );
      w.at(0, 0, 0.012).use(truss).wall(0, 16.2, 80.6, 80.75, []);
      for (let i = 0; i <= 16; i++) w.use(alu).box((16.2 * i) / 16, 79.3, 0.03, 0.09, 3.1, 0.06, ['back']);
      for (const y of [79.3, 80.35, 81.35, 82.34]) w.use(alu).box(8.1, y, 0.03, 16.2, 0.08, 0.06, ['back']);
    }
    for (const z of [2293.6, 2303.6]) {
      out.use(cast).lathe(
        -1926.7,
        G - 0.4,
        z,
        [
          [0.62, 0],
          [0.62, 4.4],
        ],
        out.lod ? 10 : 18,
      );
      out.use(cast).box(-1926.7, 77.3, z, 4, 1.1, 1.4);
    }
    const sign = out.at(-1924.76, 77.45, 2293.6, -Math.PI / 2);
    sign.use({ surface: 'paint.matt', tint: [236, 176, 24] }).box(0, 0, 0.03, 1.1, 0.8, 0.03, ['back']);
  }
}

function eastNorth(out) {
  const [e] = run(out, [-1883, 2286.7], [-1883, 2232.2]);
  studios(e, 0, 54.5, 88.4, 7);
  tower(out, -1883, 2265.7, -1880.1, 2269.9, G - 0.8, 88.5);
  tower(out, -1878.6, 2232.2, -1867.8, 2238.8, G - 0.8, 92.55);
  const [l] = run(out, [-1869.1, 2232.2], [-1869.1, 2227]);
  l.use(brick).wall(0, 5.2, G - 0.8, 83.1, [
    {
      x: 0.6,
      y: 79,
      w: 4,
      h: 2.4,
      fill: 'fixed',
      panes: [3, 1],
      sill: false,
      depth: 0.2,
      frame: dark,
      glass: { room: 'hall' },
    },
  ]);
  flat(out, -1883, 2227, -1869.1, 2232.2, 83);
  const [n] = run(out, [-1883, 2232.2], [-1878.6, 2232.2]);
  n.use(brick).wall(0, 4.4, G - 0.8, 83.4, []);
  const [e2] = run(out, [-1870.4, 2227], [-1870.4, 2205.8]);
  studios(e2, 0, 21.2, 87.9, 6);
  run(out, [-1883, 2227], [-1870.4, 2227])[0].use(brick).wall(0, 12.6, 82, 87.9, []);
  const [no] = run(out, [-1870.4, 2205.8], [-1954.5, 2205.8]);
  bands(no, 0, 37, 87.9, { right: false });
  bands(no, 42.6, 84.1, 87.9, { left: false });
  tower(out, -1913, 2200.4, -1907.4, 2211.4, G - 0.8, 90.2);
  out.use(brick).box(-1923.2, 80.3, 2204, 20.2, 1.5, 3.4);
  out.use(brick).box(-1903.2, 76.9, 2204, 7.4, 1.9, 3.4);
  if (out.lod < 2)
    for (const x of [-1932.4, -1926, -1919.6])
      out.use(cast).box(x, G - 0.8, 2202.9, 0.5, 80.3 - G + 0.8, 0.8, ['top', 'bottom']);
}

function roofs(out) {
  flat(out, -1954.5, 2205.8, -1870.4, 2227, 87.4);
  flat(out, -1954.5, 2227, -1883, 2247.9, 87.4);
  flat(out, -1931, 2247.9, -1920, 2290.4, 87.9);
  flat(out, -1897.5, 2247.9, -1883, 2286.7, 87.9);
  flat(out, -1920, 2273, -1897.5, 2286.7, 87.9);
  flat(out, -1920, 2247.9, -1897.5, 2273, 83.75);
  for (const [a, b] of [
    [
      [-1920, 2273],
      [-1920, 2247.9],
    ],
    [
      [-1897.5, 2247.9],
      [-1897.5, 2273],
    ],
    [
      [-1920, 2247.9],
      [-1897.5, 2247.9],
    ],
    [
      [-1897.5, 2273],
      [-1920, 2273],
    ],
  ]) {
    const [w, long] = run(out, a, b);
    w.use(brick).wall(
      0,
      long,
      83.7,
      87.95,
      out.lod === 2
        ? []
        : [
            {
              x: 1.5,
              y: 84.6,
              w: long - 3,
              h: 1.8,
              fill: 'fixed',
              panes: [8, 1],
              sill: false,
              depth: 0.2,
              frame: dark,
              glass: { room: 'office' },
            },
          ],
    );
  }
  tower(out, -1928.7, 2229.9, -1915.7, 2239, 87.3, 91.1);
  tower(out, -1928.7, 2239, -1923.7, 2244.4, 87.3, 90.6);
  if (out.lod === 2) return;
  for (const [x, z, w, d, h] of [
    [-1904.5, 2219.6, 4.2, 3.2, 1.8],
    [-1895.8, 2220, 3, 4, 3.6],
    [-1907.2, 2232.3, 4, 2.6, 1.7],
    [-1902, 2278.3, 3.6, 2.8, 1.7],
  ])
    out.use({ surface: 'panel.metal', tint: [176, 174, 168] }).box(x, 87.4, z, w, h, d, ['bottom']);
}

export const fineArts = campus({
  id: 'uofa-fine-arts',
  name: 'Fine Arts Building',
  at: [-1914, 2247],
  base: G,
  radius: 62,
  height: 20,
  replaces: [227316],
  stop: [
    [...rect(-1954.5, 2205.8, -1870.4, 2227)],
    [...rect(-1954.5, 2227, -1883, 2251.6)],
    [...rect(-1948.5, 2251.6, -1883, 2286.7)],
    [...rect(-1956, 2284.6, -1922.9, 2290.4)],
    [...rect(-1878.6, 2232.2, -1867.8, 2238.8)],
  ],
  build(out) {
    west(out);
    south(out);
    eastNorth(out);
    roofs(out);
  },
});
