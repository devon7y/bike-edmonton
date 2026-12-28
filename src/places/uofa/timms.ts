// @ts-nocheck
import { campus, pane } from './kit.ts';

const cream = { surface: 'brick.white', tint: [255, 246, 222], wear: 0.03 };
const silver = { surface: 'paint.matt', tint: [196, 202, 208], wear: 0.15 };
const cast = { surface: 'concrete', tint: [222, 216, 200], wear: 0.35 };
const sill = { surface: 'paint.matt', tint: [82, 74, 72], wear: 0.3 };
const rail = { surface: 'paint.matt', tint: [122, 116, 112], wear: 0.3 };
const mull = { surface: 'paint.matt', tint: [150, 176, 180], wear: 0.15 };
const G = 74.3;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];

const wave = [
  [-1931, 2320.6],
  [-1939, 2320.6],
  [-1939.6, 2326],
  [-1941.6, 2332],
  [-1945, 2337.4],
  [-1947, 2341.3],
  [-1947.8, 2345.2],
  [-1947.2, 2349.2],
  [-1945.4, 2352.7],
  [-1942.6, 2355.3],
  [-1939, 2356.7],
  [-1935.5, 2356.5],
  [-1932, 2355.4],
  [-1928.5, 2354.1],
  [-1924.5, 2353.4],
  [-1920.9, 2353.4],
];
const drum = [
  [-1920.5, 2325],
  [-1933, 2325],
  [-1935.2, 2330],
  [-1937, 2335],
  [-1937.7, 2340],
  [-1937.6, 2346],
  [-1936.6, 2351.5],
  [-1920.5, 2351.5],
];

function smooth(p, n) {
  const out = [];
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      out.push(
        [0, 1].map(
          (j) =>
            0.5 *
            (2 * b[j] +
              (c[j] - a[j]) * t +
              (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t +
              (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3),
        ),
      );
    }
  }
  return [...out, p[p.length - 1]];
}
function steps(line, step) {
  const out = [line[0]];
  let left = step;
  for (let i = 0; i + 1 < line.length; i++) {
    let [a, b] = [line[i], line[i + 1]];
    let long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (long >= left) {
      a = [a[0] + ((b[0] - a[0]) * left) / long, a[1] + ((b[1] - a[1]) * left) / long];
      out.push(a);
      long -= left;
      left = step;
    }
    left -= long;
  }
  out[out.length - 1] = line[line.length - 1];
  return out;
}

function lobby(out) {
  const lod = out.lod;
  const line = [wave[0], ...steps(smooth(wave.slice(1), 6), lod === 2 ? 5 : 1.35)];
  const [foot, head, top] = [74.9, 84.85, 86];
  for (let i = 0; i + 1 < line.length; i++) {
    const [w, long] = run(out, line[i], line[i + 1]);
    w.use(cast).wall(0, long, G - 1, foot, []);
    w.at(0, 0, 0.12).use(silver).wall(0, long, head, top, []);
    if (lod === 2) {
      w.use({ surface: 'glass.dark', tint: [120, 160, 172] }).wall(0, long, foot, head, []);
      continue;
    }
    if (i === 0) {
      w.use({ surface: 'glass.dark', tint: [120, 160, 172] }).wall(0, long, foot, head, []);
      continue;
    }
    w.use(silver).face([
      [0, head, 0],
      [long, head, 0],
      [long, head, 0.12],
      [0, head, 0.12],
    ]);
    pane(w, 0, long, foot, head, 0, { m: 6, frame: mull, glass: { room: 'hall', mirror: 0.45, lit: 0.6 } });
    if (lod === 0) w.use(mull).box(0, foot, 0.02, 0.07, head - foot, 0.1, ['back', 'top', 'bottom']);
  }
  out.use({ surface: 'roof.gravel', tint: [214, 212, 206] }).face([...line].reverse().map(([x, z]) => [x, 85.9, z]));
  out.use(silver).box(-1943.2, 78.4, 2321.5, 7.4, 1, 21.6);
  for (const z of [2311.6, 2316.6, 2321.6, 2326.6, 2331.2])
    if (lod < 2) out.use(cream).box(-1945.9, G - 0.8, z, 0.9, 78.4 - G + 0.8, 0.9, ['top', 'bottom']);
  out.use(silver).box(-1938, 85, 2320.4, 21, 0.9, 0.8);
}

function house(out) {
  const lod = out.lod;
  const ring = drum;
  for (let i = 0; i < ring.length; i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const [w, long] = run(out, a, b);
    if (i === ring.length - 1) continue;
    w.use(cream).wall(0, long, 85.2, 88.85, []);
    w.at(0, 0, 0.05).use(silver).wall(0, long, 88.75, 88.98, []);
  }
  out.use({ surface: 'roof.gravel', tint: [214, 212, 206] }).face([...ring].reverse().map(([x, z]) => [x, 88.7, z]));
  const t = [
    [-1920.7, 2326.2],
    [-1920.7, 2354.4],
    [-1906.7, 2354.4],
    [-1906.7, 2326.2],
  ];
  for (let i = 0; i < 4; i++) {
    const [w, long] = run(out, t[i], t[(i + 1) % 4]);
    w.use(cream).wall(0, long, 83.5, 100.9, []);
    for (const [p, q] of [
      [98.65, 99],
      [100.7, 101],
    ])
      w.at(0, 0, 0.05)
        .use(silver)
        .wall(-0.05, long + 0.05, p, q, []);
    if (lod === 0)
      for (const y of [87.6, 91.4, 95.2])
        w.at(0, 0, 0.006)
          .use({ ...cream, tint: [170, 164, 160] })
          .wall(0, long, y, y + 0.05, []);
  }
  out.use({ surface: 'roof.gravel', tint: [214, 212, 206] }).face([
    [-1920.7, 100.55, 2354.4],
    [-1906.7, 100.55, 2354.4],
    [-1906.7, 100.55, 2326.2],
    [-1920.7, 100.55, 2326.2],
  ]);
}

function plain(out, a, b, top, holes = []) {
  const [w, long] = run(out, a, b);
  w.use(cream).wall(0, long, G - 1, top, holes);
  w.at(0, 0, 0.06)
    .use(silver)
    .wall(-0.06, long + 0.06, top - 0.22, top + 0.04, []);
  if (w.lod < 2) w.use(cast).box(long / 2, G - 1, 0.03, long, 1.5, 0.06, ['back', 'bottom']);
  return w;
}

function low(out) {
  const lod = out.lod;
  const gravel = { surface: 'roof.gravel', tint: [214, 212, 206] };
  const slits = [9.8, 11.4, 13, 14.6].map((x) => ({
    x: x - 0.42,
    y: 77.1,
    w: 0.84,
    h: 2.7,
    fill: 'fixed',
    panes: [1, 2],
    sill: false,
    depth: 0.35,
    frame: sill,
    glass: { room: 'office', mirror: 0.3 },
  }));
  const n = plain(out, [-1884.2, 2306.75], [-1904.7, 2306.75], 84.35, lod === 2 ? [] : slits);
  for (const h of slits)
    for (const y of [77.1 - 0.2, 79.8]) if (lod < 2) n.use(sill).box(h.x + 0.42, y, 0.08, 1.2, 0.2, 0.24, ['back']);
  plain(out, [-1913.1, 2306.75], [-1930.8, 2306.75], 84.9);
  const [b, long] = run(out, [-1904.7, 2306.75], [-1913.1, 2306.75]);
  const bow = (x, r) => r * (1 - ((x - long / 2) / (long / 2)) ** 2);
  const cut = lod === 2 ? 3 : 10;
  const strip = (y0, y1, look, z = 0) => {
    for (let i = 0; i < cut; i++) {
      const [p, q] = [(long * i) / cut, (long * (i + 1)) / cut];
      b.use(look).face([
        [p, y0, bow(p, 1) - 0.2 + z],
        [q, y0, bow(q, 1) - 0.2 + z],
        [q, y1, bow(q, 1) - 0.2 + z],
        [p, y1, bow(p, 1) - 0.2 + z],
      ]);
    }
  };
  const deck = (y, look, up) =>
    b
      .use(look)
      .face(
        (up ? (v) => v : (v) => v.reverse())([
          [0, y, -3.4],
          ...Array.from({ length: cut + 1 }, (_, i) => [(long * i) / cut, y, bow((long * i) / cut, 1) - 0.2]),
          [long, y, -3.4],
        ]),
      );
  strip(81.7, 84.35, silver);
  deck(81.7, cast, false);
  deck(84.3, gravel, true);
  for (const [y, h] of [
    [78.2, 0.75],
    [G - 0.8, 1.35],
  ]) {
    strip(y, y + h, cast);
    deck(y + h, cast, true);
    if (y > 78) deck(y, cast, false);
    if (lod < 2)
      for (const k of [0.45, 0.72, 1])
        b.use(rail).tube(
          Array.from({ length: cut + 1 }, (_, i) => [(long * i) / cut, y + h + k, bow((long * i) / cut, 1) - 0.3]),
          0.035,
          4,
        );
    if (lod < 2)
      for (let i = 0; i <= 5; i++)
        b.use(rail).box((long * i) / 5, y + h, bow((long * i) / 5, 1) - 0.3, 0.07, 1, 0.07, ['bottom']);
  }
  b.at(0, 0, -3.4)
    .use(cream)
    .wall(
      0,
      long,
      G - 0.8,
      84.35,
      lod === 2
        ? []
        : [75.2, 79.2].map((y) => ({
            x: 1,
            y,
            w: long - 2,
            h: 2.3,
            fill: 'fixed',
            panes: [5, 1],
            sill: false,
            depth: 0.1,
            frame: sill,
            glass: { room: 'office' },
          })),
    );
  for (const [x, s] of [
    [0, 1],
    [long, -1],
  ])
    b.use(cream).face(
      (s > 0 ? (v) => v : (v) => v.reverse())([
        [x, G - 0.8, 0],
        [x, G - 0.8, -3.4],
        [x, 84.35, -3.4],
        [x, 84.35, 0],
      ]),
    );
  plain(out, [-1930.8, 2306.75], [-1930.8, 2320.6], 84.9);
  plain(out, [-1920.9, 2353.4], [-1920.9, 2371.5], 84.15);
  plain(out, [-1920.9, 2371.5], [-1881, 2371.5], 84.15);
  plain(out, [-1881, 2371.5], [-1881, 2360.8], 84.15);
  plain(out, [-1881, 2360.8], [-1884.6, 2360.8], 84.15);
  const dock = { x: 1, y: G + 1, w: 3.6, h: 3.4, fill: 'steel', panes: [1, 5], sill: false, depth: 0.3, frame: sill };
  plain(out, [-1884.6, 2360.8], [-1884.6, 2350.6], 82.2, lod === 2 ? [] : [dock, { ...dock, x: 5.4 }]);
  plain(out, [-1884.6, 2350.6], [-1881.4, 2350.6], 85.2);
  plain(out, [-1881.4, 2350.6], [-1881.4, 2325.1], 85.2);
  plain(out, [-1881.4, 2325.1], [-1884.2, 2325.1], 85.2);
  plain(out, [-1884.2, 2325.1], [-1884.2, 2306.75], 84.35);
  const flat = (x0, z0, x1, z1, y) =>
    out.use(gravel).face([
      [x0, y, z1],
      [x1, y, z1],
      [x1, y, z0],
      [x0, y, z0],
    ]);
  flat(-1930.8, 2306.8, -1907.5, 2326.3, 84.85);
  flat(-1907.5, 2306.8, -1884.2, 2321, 83.95);
  flat(-1907.5, 2321, -1881.4, 2352, 85);
  flat(-1920.9, 2352, -1881, 2371.5, 83.95);
  run(out, [-1907.5, 2321], [-1884.2, 2321])[0].at(23.3, 0, 0, Math.PI).use(cream).wall(0, 23.3, 83.9, 85.1, []);
  run(out, [-1906.7, 2352], [-1881.4, 2352])[0].use(cream).wall(0, 25.3, 83.9, 85.2, []);
  if (lod < 2)
    for (const [x, z, w, d, h] of [
      [-1895, 2334, 5, 3.4, 1.6],
      [-1912, 2314, 3, 3, 1.2],
    ])
      out.use({ surface: 'panel.metal', tint: [176, 174, 168] }).box(x, 84.8, z, w, h, d, ['bottom']);
}

export const timms = campus({
  id: 'uofa-timms-centre',
  name: 'Timms Centre for the Arts',
  at: [-1913, 2339],
  base: G,
  radius: 48,
  height: 27,
  replaces: [227315],
  stop: [
    [
      [-1930.8, 2306.8],
      [-1884.2, 2306.8],
      [-1881.4, 2325.1],
      [-1881, 2371.5],
      [-1920.9, 2371.5],
      [-1920.9, 2353.4],
      [-1932, 2355.4],
      [-1939, 2356.7],
      [-1945.4, 2352.7],
      [-1947.8, 2345.2],
      [-1945, 2337.4],
      [-1939.6, 2326],
      [-1939, 2320.6],
      [-1930.8, 2320.6],
    ],
  ],
  build(out) {
    lobby(out);
    house(out);
    low(out);
  },
});
