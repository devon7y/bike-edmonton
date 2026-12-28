// @ts-nocheck
import { campus, pane, roof, sides } from './kit.ts';

const cast = { surface: 'concrete.precast', tint: [246, 228, 208], wear: 0.18 };
const dusk = { surface: 'concrete.precast', tint: [222, 204, 184], wear: 0.22 };
const joint = { surface: 'paint.matt', tint: [92, 82, 64], wear: 0.2 };
const black = { surface: 'paint.matt', tint: [44, 42, 40], wear: 0.2 };
const under = { surface: 'concrete', tint: [180, 164, 138], wear: 0.3 };
const lamp = { surface: 'paint.matt', tint: [58, 54, 48], wear: 0.2 };
const far = { surface: 'glass.dark', tint: [92, 96, 104] };
const G = 73.6;
const LOW = 84.95;
const HIGH = 88.8;
const F = 76.85;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];

function boards(w, x0, x1, y0, y1, seed = 1) {
  const lod = w.lod;
  w.use(cast).wall(x0, x1, y0, y1, []);
  if (lod === 2) return;
  let s = seed * 7919;
  const roll = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const rows = [
    [y0, 78.65],
    [78.65, 83.15],
    [83.15, y1],
  ].filter(([p, q]) => q > p && q <= y1 && p >= y0);
  for (let x = x0; x < x1 - 0.2;) {
    const e = Math.min(x1, x + 0.9 + roll());
    for (const [p, q] of rows) if (roll() < 0.4) w.at(0, 0, 0.006).use(dusk).wall(x, e, p, q, []);
    if (lod === 0 && e < x1)
      w.at(0, 0, 0.01)
        .use(dusk)
        .wall(e - 0.012, e + 0.012, y0, y1, []);
    x = e;
  }
  for (const y of [78.65, 83.15])
    if (y > y0 && y < y1)
      w.at(0, 0, 0.012)
        .use(joint)
        .wall(x0, x1, y - 0.025, y + 0.025, []);
}
function ground(w, x0, x1, deep = 3, bay = 3.4) {
  const lod = w.lod;
  const b = w.at(0, 0, -deep);
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  b.use(under).wall(x0, x1, G - 1.2, F, []);
  w.use(under).face([
    [x0, F, -deep],
    [x1, F, -deep],
    [x1, F, 0],
    [x0, F, 0],
  ]);
  if (lod === 2)
    return b
      .at(0, 0, 0.04)
      .use(far)
      .wall(x0, x1, G - 0.2, F - 0.15, []);
  for (let i = 0; i < n; i++) {
    const [p, q] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    pane(b, p, q, G - 0.2, F - 0.1, 0.04, { n: 2, frame: black, glass: { room: 'lobby', mirror: 0.12, lit: 0.3 } });
    w.use(cast).box(p + 0.2, G - 1.2, -0.75, 0.4, F - G + 1.2, 0.7, ['top', 'bottom']);
  }
}
function top(w, long, y1, y0, from = 0, to = long) {
  w.use(cast).wall(from, to, y1 - 1.55, y1, []);
  w.use(cast).wall(from, to, y0, y1 - 3.35, []);
  const b = w.at(0, 0, -0.9);
  if (w.lod === 2) return w.use(far).wall(from, to, y1 - 3.35, y1 - 1.55, []);
  const n = Math.max(1, Math.round((to - from) / 6));
  for (let i = 0; i < n; i++)
    pane(b, from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n, y1 - 3.35, y1 - 1.55, 0, {
      n: 4,
      frame: black,
      glass: { room: 'office', mirror: 0.2 },
    });
  w.use(under).face([
    [from, y1 - 1.55, -0.9],
    [to, y1 - 1.55, -0.9],
    [to, y1 - 1.55, 0],
    [from, y1 - 1.55, 0],
  ]);
  w.use(cast).face([
    [from, y1 - 3.35, 0],
    [to, y1 - 3.35, 0],
    [to, y1 - 3.35, -0.9],
    [from, y1 - 3.35, -0.9],
  ]);
}
function bands(w, long) {
  const strip = (y0, y1) => w.use(cast).wall(0, long, y0, y1, []);
  const n = Math.max(1, Math.round(long / 7.3));
  const lit = { frame: black, glass: { room: 'office', mirror: 0.25, tint: [96, 104, 108] } };
  strip(83.05, LOW);
  strip(79.5, 80.45);
  strip(75.95, 76.9);
  strip(G - 1.2, 74.35);
  for (const [y0, y1, sill] of [
    [80.95, 83.05, 80.45],
    [77.35, 79.5, 76.9],
    [74.35, 75.95, 0],
  ]) {
    w.use(under).face([
      [0, y1, -0.6],
      [long, y1, -0.6],
      [long, y1, 0],
      [0, y1, 0],
    ]);
    w.use(cast).face(
      sill
        ? [
            [0, sill, 0],
            [long, sill, 0],
            [long, y0, -0.6],
            [0, y0, -0.6],
          ]
        : [
            [0, y0, 0],
            [long, y0, 0],
            [long, y0, -0.6],
            [0, y0, -0.6],
          ],
    );
    for (let i = 0; i < n; i++) {
      pane(w, (long * i) / n, (long * (i + 1)) / n, y0, y1, -0.58, { n: 6, ...lit });
      if (w.lod < 2)
        w.use(cast).box((long * i) / n + (i ? 0 : 0.4), sill || y0, -0.36, 0.7, y1 - (sill || y0), 0.5, [
          'back',
          'top',
          'bottom',
        ]);
    }
    if (w.lod < 2)
      w.use(cast).box(long - 0.4, sill || y0, -0.36, 0.7, y1 - (sill || y0), 0.5, ['back', 'top', 'bottom']);
  }
}
function shaft(out, x0, x1, z0, z1, y0, y1) {
  const ring = [
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ];
  sides(out, ring, (w, long, i) =>
    y1 - y0 > 5 ? boards(w, 0, long, y0, y1, i + 3) : w.use(cast).wall(0, long, y0, y1, []),
  );
  roof(out.use(cast), ring, y1 - 0.2, { parapet: 0.2, thick: 0.2 });
}

const main = [
  [-1846.2, 2219.6],
  [-1812.2, 2219.6],
  [-1812.2, 2221.5],
  [-1796, 2221.5],
  [-1796, 2238],
  [-1793.6, 2238],
  [-1793.6, 2271.5],
  [-1846.2, 2271.5],
];

export const law = campus({
  id: 'uofa-law-centre',
  name: 'Law Centre',
  at: [-1825, 2250],
  base: G,
  radius: 52,
  height: 19,
  replaces: [227326],
  stop: [
    [
      [-1855.7, 2231.5],
      [-1846.2, 2231.5],
      [-1846.2, 2219.6],
      [-1812.2, 2219.6],
      [-1799, 2224],
      [-1799, 2236.5],
      [-1794.5, 2236.5],
      [-1794.5, 2280],
      [-1808.6, 2283.2],
      [-1822.5, 2283.2],
      [-1822.5, 2285.5],
      [-1826.5, 2285.5],
      [-1826.5, 2279.8],
      [-1855.7, 2279.8],
      [-1855.7, 2250.6],
      [-1862, 2250.6],
      [-1862, 2246.7],
      [-1855.7, 2246.7],
    ],
  ],
  build(out) {
    const lod = out.lod;
    const [e, el] = run(out, [-1791.5, 2283.2], [-1791.5, 2236.6]);
    const slot = 15.4;
    boards(e, 0, slot, F, LOW, 5);
    boards(e, slot + 0.9, el, F, 83.15, 6);
    e.use(cast).wall(slot, el, 84.1, LOW, []);
    e.at(0, 0, -0.7)
      .use(black)
      .wall(slot, slot + 0.9, F, 84.1, []);
    e.at(0, 0, -0.7).use(black).wall(slot, el, 83.15, 84.1, []);
    if (lod < 2)
      for (let x = slot + 1.2; x < el; x += lod ? 1.8 : 0.9)
        e.use(cast).box(x, 83.15, -0.2, 0.16, 0.95, 0.4, ['back', 'top', 'bottom']);
    for (const [x, s] of [
      [slot, 1],
      [slot + 0.9, -1],
    ])
      e.use(cast).face(
        (s > 0 ? (v) => v : (v) => v.reverse())([
          [x, F, 0],
          [x, F, -0.7],
          [x, 84.1, -0.7],
          [x, 84.1, 0],
        ]),
      );
    ground(e, 2.6, el, 3);
    const [n1, nl] = run(out, [-1796, 2236.6], [-1796, 2221.5]);
    top(n1.at(0, 0, 2.6), nl, HIGH - 0.4, 83.2);
    n1.at(0, 0, 2.6)
      .use(under)
      .face([
        [0, 83.2, -2.6],
        [nl, 83.2, -2.6],
        [nl, 83.2, 0],
        [0, 83.2, 0],
      ]);
    for (const [x, s] of [
      [0, -1],
      [nl, 1],
    ])
      n1.use(cast).face(
        (s < 0 ? (v) => v : (v) => v.reverse())([
          [x, 83.2, 0],
          [x, 83.2, 2.6],
          [x, HIGH - 0.4, 2.6],
          [x, HIGH - 0.4, 0],
        ]),
      );
    n1.use(cast).face([
      [0, HIGH - 0.4, 2.6],
      [nl, HIGH - 0.4, 2.6],
      [nl, HIGH - 0.4, 0],
      [0, HIGH - 0.4, 0],
    ]);
    boards(n1, 0, nl, F, 83.2, 9);
    ground(n1, 0, nl, 2.4);
    const [n0, n0l] = run(out, [-1791.5, 2236.6], [-1796, 2236.6]);
    boards(n0, 0, n0l, F, LOW, 2);
    n0.at(0, 0, -0.5)
      .use(under)
      .wall(0, n0l, G - 1.2, F, []);
    const [s, sl] = run(out, [-1808.6, 2283.2], [-1791.5, 2283.2]);
    boards(s, 0, sl, F, LOW, 4);
    ground(s, sl - 5.4, sl - 2.6, 3, 2.8);
    s.at(0, 0, -0.6)
      .use(cast)
      .wall(0, sl - 5.4, G - 1.2, F, []);
    s.use(under).face([
      [0, F, -0.6],
      [sl - 5.4, F, -0.6],
      [sl - 5.4, F, 0],
      [0, F, 0],
    ]);
    out.use(under).face([
      [-1794.5, F, 2280],
      [-1791.5, F, 2280],
      [-1791.5, F, 2283.2],
      [-1794.5, F, 2283.2],
    ]);
    if (lod < 2) for (const x of [1, 6.4, 12.2]) s.use(lamp).box(x, 80.75, 0.16, 0.42, 0.42, 0.32, ['back']);
    const [sw, swl] = run(out, [-1808.6, 2276.5], [-1808.6, 2283.2]);
    boards(sw, 0, swl, F, LOW, 3);
    sw.use(cast).wall(0, swl - 0.6, G - 1.2, F, []);
    const [r, rl] = run(out, [-1822.5, 2278.4], [-1808.6, 2278.4]);
    r.use(black).wall(0, rl, 78.4, 83.15, []);
    if (lod < 2)
      for (let i = 0; i < 4; i++)
        pane(r, 0.2 + i * 3.4, 3.4 + i * 3.4, 78.5, 83, 0.04, {
          n: 2,
          m: 2,
          frame: black,
          glass: { room: 'lobby', mirror: 0.15 },
        });
    run(out, [-1822.5, 2279.8], [-1808.6, 2279.8])[0].use(cast).wall(0, rl, 83.15, LOW, []);
    out.use(under).face([
      [-1822.5, 83.15, 2278.4],
      [-1808.6, 83.15, 2278.4],
      [-1808.6, 83.15, 2279.8],
      [-1822.5, 83.15, 2279.8],
    ]);
    out.use(cast).box(-1819, G - 1.2, 2281.2, 7, 78.4 - G + 1.2, 5.6, ['bottom']);
    const steps = lod === 2 ? 1 : 24;
    for (let i = 0; i < steps; i++) {
      const [w, h] = [7 / steps, ((78.4 - G) * (steps - i - 0.5)) / steps];
      out.use(under).box(-1815.5 + (i + 0.5) * w, G - 0.8, 2282, w, h + 0.8, 3, ['bottom', 'left']);
    }
    for (const z of [2280.4, 2283.9])
      for (const f of [0, 1]) {
        const p = [
          [-1815.5, 77.6, 0],
          [-1808.3, G - 0.6, 0],
          [-1808.3, G + 0.7, 0],
          [-1815.5, 79.5, 0],
        ].map(([x, y]) => [x, y, z + (f ? 0.15 : -0.15)]);
        out.use(cast).face(f ? p : p.reverse());
        if (f)
          out.use(cast).face([
            [-1815.5, 79.5, z + 0.15],
            [-1808.3, G + 0.7, z + 0.15],
            [-1808.3, G + 0.7, z - 0.15],
            [-1815.5, 79.5, z - 0.15],
          ]);
      }
    out.use(cast).box(-1819, 78.4, 2283.9, 7, 1.1, 0.3, ['bottom']);
    const lower = [
      [
        [-1855.7, 2279.8],
        [-1826.5, 2279.8],
      ],
      [
        [-1855.7, 2231.5],
        [-1855.7, 2246.7],
      ],
      [
        [-1855.7, 2250.6],
        [-1855.7, 2279.8],
      ],
      [
        [-1846.2, 2231.5],
        [-1855.7, 2231.5],
      ],
    ];
    lower.forEach(([a, b], i) => {
      const [w, long] = run(out, a, b);
      if (i < 3) return bands(w, long);
      boards(w, 0, long, F, LOW, 11 + i);
      ground(w, 0, long, 1.6);
    });
    roof(
      out.use(cast),
      [
        [-1855.7, 2231.5],
        [-1846.2, 2231.5],
        [-1846.2, 2271.5],
        [-1793.6, 2271.5],
        [-1793.6, 2236.6],
        [-1791.5, 2236.6],
        [-1791.5, 2283.2],
        [-1808.6, 2283.2],
        [-1808.6, 2279.8],
        [-1855.7, 2279.8],
      ],
      84.62,
      { parapet: 0.32 },
    );
    for (const [a, b, i] of [
      [[-1812.2, 2219.6], [-1846.2, 2219.6], 21],
      [[-1796, 2221.5], [-1812.2, 2221.5], 22],
      [[-1846.2, 2219.6], [-1846.2, 2231.5], 23],
    ]) {
      const [w, long] = run(out, a, b);
      boards(w, 0, long, F, LOW, i);
      ground(w, 0, long, 1.6);
    }
    sides(out, main, (w, long, i, a, b) => {
      if (a[0] === -1796 && b[0] === -1796) return w.use(cast).wall(0, long, 83, HIGH, []);
      if (long < 6) return w.use(cast).wall(0, long, LOW - 1, HIGH, []);
      top(w, long, HIGH, 84.5);
    });
    roof(out.use(cast), main, 88.35, { parapet: 0.45 });
    shaft(out, -1804, -1794.6, 2266, 2270, 88.3, 90.9);
    shaft(out, -1804, -1794.6, 2232.8, 2236.4, 88.3, 90.9);
    shaft(out, -1814.5, -1810.8, 2221.8, 2229.5, 88.3, 90.6);
    out.use(under).box(-1827.5, 88.3, 2239.5, 16, 3.05, 13, ['bottom']);
    out.use(under).box(-1814, 88.3, 2253.8, 13, 3.05, 16, ['bottom']);
    shaft(out, -1862, -1854, 2246.7, 2250.6, G - 1.2, 86.8);
    shaft(out, -1826.5, -1822.5, 2278, 2285.5, G - 1.2, 85.7);
  },
});
