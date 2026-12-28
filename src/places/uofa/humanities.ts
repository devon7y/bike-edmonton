// @ts-nocheck
import { campus, outward, pane, roof, sides } from './kit.ts';

const rough = { surface: 'concrete', tint: [246, 232, 220], wear: 0.3 };
const smooth = { surface: 'concrete.precast', tint: [250, 238, 232], wear: 0.12 };
const shade = { surface: 'concrete', tint: [150, 138, 124], wear: 0.3 };
const black = { surface: 'paint.matt', tint: [48, 46, 46], wear: 0.2 };
const cap = { surface: 'paint.matt', tint: [96, 84, 76], wear: 0.2 };
const far = { surface: 'glass.dark', tint: [120, 130, 146] };
const G = 70.3;

const main = [
  [-1936.8, 1909.5],
  [-1879.1, 1909.7],
  [-1830.7, 1958.5],
  [-1853.2, 1980.3],
  [-1892.3, 1941.5],
  [-1936.9, 1941.3],
];
const upper = [
  [-1932.8, 1917.4],
  [-1902, 1917.4],
  [-1902, 1912],
  [-1880.6, 1912],
  [-1866.5, 1927.1],
  [-1880.8, 1941.1],
  [-1889.3, 1932.8],
  [-1932.8, 1932.8],
];
const lantern = [
  [-1869.2, 1932.1],
  [-1842, 1960.6],
  [-1850, 1969.6],
  [-1878.5, 1941.2],
];

function inset(ring, d) {
  const r = outward(ring);
  const n = r.length;
  const unit = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  return r.map((p, i) => {
    const [u, v] = [unit(r[(i + n - 1) % n], p), unit(p, r[(i + 1) % n])];
    const [m, k] = [
      [-u[1], u[0]],
      [-v[1], v[0]],
    ];
    const s = -d / (1 + m[0] * k[0] + m[1] * k[1]);
    return [p[0] + (m[0] + k[0]) * s, p[1] + (m[1] + k[1]) * s];
  });
}
function band(out, ring, back, y0, y1, deep) {
  const r = inset(ring, back);
  out.use(rough).sweep(
    r,
    0,
    [
      [0, y0 + 0.42],
      [0, y1],
      [-0.5, y1],
    ],
    { closed: true },
  );
  out.use(smooth).sweep(
    r,
    0,
    [
      [-0.5, y0],
      [-0.12, y0],
      [0, y0 + 0.42],
    ],
    { closed: true },
  );
  out.use(shade).sweep(
    r,
    0,
    [
      [-deep, y0],
      [-0.5, y0],
    ],
    { closed: true },
  );
}
function strip(out, ring, back, y0, y1, step = 1.25) {
  sides(out, inset(ring, back), (w, long) => {
    if (w.lod === 2) return w.use(far).wall(0, long, y0, y1, []);
    const n = Math.max(1, Math.round(long / 5));
    const m = Math.max(1, Math.round(long / n / step));
    for (let i = 0; i < n; i++)
      pane(w, (i * long) / n, ((i + 1) * long) / n, y0, y1, 0, {
        n: m,
        frame: black,
        glass: { room: 'office', mirror: 0.35 },
      });
  });
}
function shaft(out, ring, y0, y1) {
  sides(out, ring, (w, long) => {
    w.use(rough).wall(0, long, y0, y1, []);
    if (w.lod < 2)
      w.at(0, 0, 0.04)
        .use(cap)
        .wall(-0.04, long + 0.04, y1 - 0.3, y1 + 0.04, []);
  });
  roof(out.use(rough), ring, y1 - 0.25, { parapet: 0.25 });
}

export const humanities = campus({
  id: 'uofa-humanities-centre',
  name: 'Humanities Centre',
  at: [-1893, 1938],
  base: G,
  radius: 68,
  height: 29,
  replaces: [227359],
  stop: [
    inset(main, 2.9),
    [
      [-1941.3, 1952],
      [-1937, 1947.8],
      [-1910.5, 1947.5],
      [-1910.5, 1950.2],
      [-1902.5, 1966.6],
      [-1908.5, 1981],
      [-1923, 1987],
      [-1937, 1981.5],
      [-1941.3, 1976],
    ],
  ],
  build(out) {
    const lod = out.lod;
    band(out, main, 0, 84.8, 86.3, 1.3);
    strip(out, main, 1.3, 82.1, 84.8);
    band(out, main, 1, 80.4, 82.15, 2);
    strip(out, main, 2, 78.3, 80.4);
    band(out, main, 1.8, 76.6, 78.35, 2.8);
    strip(out, main, 2.8, 74.4, 76.6);
    sides(out, inset(main, 2.8), (w, long, i) => {
      const holes = [];
      const n = Math.max(1, Math.round(long / 8));
      const s = long / n;
      if (lod < 2)
        for (let k = 0; k < n; k++)
          if ((k + i) % 2 === 0)
            holes.push({
              x: k * s + 1.2,
              y: G + 0.3,
              w: s - 2.4,
              h: 2.7,
              fill: 'fixed',
              panes: [Math.round((s - 2.4) / 1.4), 1],
              sill: false,
              depth: 0.2,
              frame: black,
              glass: { room: 'lobby', mirror: 0.2 },
            });
      w.use(rough).wall(0, long, G - 1, 74.4, holes);
      if (lod < 2)
        for (let k = 0; k <= n; k++)
          w.use(smooth).box(Math.min(long - 0.35, Math.max(0.35, k * s)), G - 1, 0.45, 0.7, 80.4 - G + 1, 0.9, [
            'back',
            'top',
            'bottom',
          ]);
    });
    roof(out.use(rough), inset(main, 0.5), 85.7, { parapet: 0.6, thick: 0.1 });
    band(out, upper, 0, 91.7, 93.2, 1.2);
    strip(out, upper, 1.2, 89.25, 91.7);
    band(out, upper, 0.9, 87.7, 89.3, 2.2);
    sides(out, inset(upper, 2.2), (w, long) => w.use(shade).wall(0, long, 85.7, 87.7, []));
    roof(out.use(rough), inset(upper, 0.5), 92.6, { parapet: 0.6, thick: 0.1 });
    out.use(rough).prism(
      [
        [-1886.4, 1922.2],
        [-1881.4, 1922.1],
        [-1876.8, 1926.7],
        [-1879.2, 1929.2],
        [-1882.8, 1925.7],
        [-1886.7, 1926.1],
      ],
      92.5,
      95.1,
    );
    band(out, lantern, 0, 88, 89.5, 1);
    strip(out, lantern, 1, 85.7, 88, 2);
    roof(out.use(rough), inset(lantern, 0.5), 89.1, { parapet: 0.4, thick: 0.1 });
    shaft(
      out,
      [
        [-1847.4, 1970.2],
        [-1842.2, 1975],
        [-1839.5, 1972.1],
        [-1844.6, 1967.2],
      ],
      G - 1,
      92,
    );
    shaft(
      out,
      [
        [-1843.9, 1966.9],
        [-1839.2, 1971.4],
        [-1836.9, 1969],
        [-1841.5, 1964.5],
      ],
      G - 1,
      90.4,
    );
    shaft(
      out,
      [
        [-1938, 1920.6],
        [-1928.2, 1920.6],
        [-1928.2, 1930.3],
        [-1938, 1930.3],
      ],
      G - 1,
      97.9,
    );
    shaft(
      out,
      [
        [-1943.7, 1923.4],
        [-1937.5, 1923.4],
        [-1937.5, 1931.6],
        [-1943.7, 1931.6],
      ],
      G - 1,
      92.9,
    );
    if (lod < 2) {
      const vent = out.at(-1928.2, 0, 1925.4, -Math.PI / 2 + Math.PI);
      vent.use(black).wall(-1.4, 1.4, 94.4, 95.8, []);
    }
    const [cx, cz, r] = [-1923, 1966.6, 20.5];
    const [a, b] = [Math.atan2(1950.2 - cz, -1910.5 - cx), Math.atan2(1976 - cz, -1941.2 - cx)];
    const n = lod === 2 ? 10 : 36;
    const drum = [
      [-1941.3, 1952],
      [-1937, 1947.8],
      [-1922.6, 1947.6],
      [-1922.6, 1943.5],
      [-1910.5, 1943.5],
    ];
    for (let i = 0; i <= n; i++)
      drum.push([cx + r * Math.cos(a + ((b - a) * i) / n), cz + r * Math.sin(a + ((b - a) * i) / n)]);
    sides(out, drum, (w, long) => {
      w.use(rough).wall(0, long, G - 1, 78.4, []);
      w.at(0, 0, 0.1).use(smooth).wall(0, long, 78.4, 79.6, []);
    });
    if (lod < 2)
      out.use(smooth).sweep(
        outward(drum),
        78.4,
        [
          [0, 0],
          [0.1, 0],
        ],
        { closed: true },
      );
    roof(out.use(smooth), drum, 79.2, { parapet: 0.4 });
  },
});
