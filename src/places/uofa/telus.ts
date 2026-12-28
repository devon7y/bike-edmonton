// @ts-nocheck
import { campus, pane, roof, sides } from './kit.ts';

const stone = { surface: 'stone.ashlar', tint: [226, 216, 214], wear: 0.15 };
const metal = { surface: 'paint.matt', tint: [146, 144, 138], wear: 0.12 };
const rim = { surface: 'paint.matt', tint: [166, 164, 160], wear: 0.12 };
const joint = { surface: 'paint.matt', tint: [92, 92, 88], wear: 0.1 };
const silver = { surface: 'paint.matt', tint: [176, 182, 180], wear: 0.1 };
const mull = { surface: 'paint.matt', tint: [70, 92, 88], wear: 0.1 };
const green = { surface: 'paint.matt', tint: [44, 86, 76], wear: 0.05 };
const G = 75.8;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const T1 = [-1847.8, 2337.4];
const T2 = [-1806.8, 2378.4];
function arc(a, b, h, n) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / long, (b[1] - a[1]) / long];
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = 4 * h * t * (1 - t);
    return [a[0] + ux * long * t - uz * s, a[1] + uz * long * t + ux * s];
  });
}
function light(w, x0, x1, y0, y1, n, m, z = 0) {
  if (w.lod === 2) return w.at(0, 0, z).use(green).wall(x0, x1, y0, y1, []);
  w.at(0, 0, z).use(green).wall(x0, x1, y0, y1, []);
  if (w.lod < 2)
    for (let i = 1; i < n; i++)
      w.use(mull).box(x0 + ((x1 - x0) * i) / n, y0, z + 0.02, 0.06, y1 - y0, 0.05, ['back', 'top', 'bottom']);
  for (let j = 1; j < m; j++)
    w.use(silver).box((x0 + x1) / 2, y0 + ((y1 - y0) * j) / m - 0.04, z + 0.03, x1 - x0, 0.08, 0.06, ['back']);
}

function lens(out) {
  const lod = out.lod;
  const n = lod === 2 ? 5 : 26;
  const ring = [...arc(T1, T2, 7.2, n), ...arc(T2, T1, 5.2, n).slice(1, -1)];
  sides(out, ring, (w, long) => {
    light(w, 0, long, G - 0.2, 88.5, 1, 1);
    w.use(rim).wall(0, long, 88.5, 90.65, []);
    if (lod === 2) return;
    for (let j = 0; j <= 9; j++) {
      const y = 76 + j * 1.39;
      w.use(silver).box(long / 2, y - 0.05, 0.04, long + 0.03, j % 2 ? 0.07 : 0.17, 0.1, ['back']);
    }
    w.use(mull).box(0, G, 0.02, 0.06, 88.5 - G, 0.06, ['back', 'top', 'bottom']);
    w.at(0, 0, 0.01).use(joint).wall(-0.02, 0.02, 88.5, 90.65, []);
  });
  roof(out.use(rim), ring, 90.1, { parapet: 0.5 });
}

function panels(
  w,
  long,
  top,
  {
    ends = 0,
    ribbons = [
      [82.35, 84.1],
      [77.4, 79.6],
    ],
    from = 0.9,
  } = {},
) {
  const lod = w.lod;
  w.use(metal).wall(0, long, G - 0.9, top, []);
  const [a, b] = [ends + from, long - ends - from];
  if (b - a > 1.5)
    for (const [p, q] of ribbons)
      if (q < top - 0.6) light(w, a, b, p, q, Math.max(1, Math.round((b - a) / 1.9)), 2, 0.04);
  if (lod === 0) {
    const f = w.at(0, 0, 0.01).use(joint);
    for (const y of [79.9, 81.1, 82.2, 84.25]) if (y < top - 0.3) f.wall(0, long, y, y + 0.03, []);
    const n = Math.max(1, Math.round(long / 1.9));
    for (let i = 1; i < n; i++) f.wall((i * long) / n, (i * long) / n + 0.03, 79.9, top, []);
  }
  for (const x of ends ? [ends / 2, long - ends / 2] : [])
    w.use(stone).box(x, G - 0.9, 0.1, ends, top - G + 1.1, 0.5, ['back', 'bottom']);
}

function frame(out, a, b, bays, top = 86.85) {
  const lod = out.lod;
  const [w, long] = run(out, a, b);
  const pier = 1.5;
  const deep = 2.6;
  const step = (long - pier) / bays;
  w.use(stone).box(long / 2, 84.5, -0.4, long, top - 84.5, 0.8, []);
  for (let i = 0; i <= bays; i++)
    w.use(stone).box(pier / 2 + i * step, G - 0.9, -0.4, pier, 84.5 - G + 0.9, 0.8, ['top', 'bottom']);
  const back = w.at(0, 0, -deep);
  back.use(metal).wall(0, long, G - 0.9, 84.5, []);
  w.use(metal).face([
    [0, 84.5, -deep],
    [long, 84.5, -deep],
    [long, 84.5, -0.8],
    [0, 84.5, -0.8],
  ]);
  w.use(metal).box(long / 2, 80.7, -deep / 2 - 0.4, long, 0.35, deep - 0.8, ['back']);
  for (const [x, s] of [
    [0, 1],
    [long, -1],
  ])
    w.use(metal).face(
      (s > 0 ? (v) => v.reverse() : (v) => v)([
        [x, G - 0.9, -deep],
        [x, G - 0.9, 0],
        [x, 84.5, 0],
        [x, 84.5, -deep],
      ]),
    );
  for (let i = 0; i < bays; i++) {
    const [p, q] = [pier + i * step + 0.4, (i + 1) * step - 0.4];
    light(back, p, q, 81.2, 83.5, 3, 2, 0.04);
    light(back, p, q, G + 0.1, 79.4, 3, 3, 0.04);
    if (lod < 2) {
      const r = w.use(silver);
      for (const y of [81.5, 81.85, 82.15]) r.box((p + q) / 2, y, -1.1, q - p + 0.8, 0.05, 0.05);
      if (i % 2 === 0)
        pane(back, (p + q) / 2 - 1, (p + q) / 2 + 1, G, G + 2.5, 0.12, {
          n: 2,
          frame: silver,
          glass: { room: 'lobby', lit: 0.5 },
        });
    }
  }
}

export const telus = campus({
  id: 'uofa-telus-centre',
  name: 'Telus Centre',
  at: [-1827, 2349],
  base: G,
  radius: 58,
  height: 16,
  replaces: [227318],
  stop: [
    [
      [-1871.5, 2361.3],
      [-1863.3, 2356.5],
      [-1867.4, 2348.4],
      [-1851.5, 2341.4],
      [-1847.8, 2337.4],
      [-1840.3, 2337.3],
      [-1836, 2329],
      [-1832.5, 2318],
      [-1824, 2321.5],
      [-1814, 2328.7],
      [-1798.5, 2312.2],
      [-1781.1, 2329.5],
      [-1796.8, 2345.8],
      [-1788, 2360],
      [-1788, 2364],
      [-1808, 2368],
      T2,
      [-1819.5, 2371.3],
      [-1823.4, 2376.2],
      [-1829.2, 2371.5],
      [-1839.9, 2384.8],
      [-1852.9, 2372.1],
      [-1859.7, 2377.4],
    ],
  ],
  build(out) {
    const lod = out.lod;
    const flat = (ring, y, wall) => roof(out.use(wall), ring, y, { parapet: 0.6 });
    lens(out);
    const curve = arc([-1785.4, 2365.1], [-1834.1, 2316], 6.2, lod === 2 ? 4 : 8);
    curve.forEach((p, i) => {
      if (i + 1 < curve.length) panels(...run(out, p, curve[i + 1]), 86.75, { from: 0.45 });
    });
    frame(out, [-1834.1, 2316], [-1840.3, 2337.3], 3);
    frame(out, [-1808.6, 2372.2], [-1785.3, 2365.2], 4);
    const [w1, l1] = run(out, [-1840.3, 2337.3], [-1834, 2343]);
    panels(w1, l1, 86.75);
    const [w2, l2] = run(out, [-1812.4, 2366.4], [-1808.6, 2372.2]);
    panels(w2, l2, 86.75);
    flat(
      [...curve, [-1840.3, 2337.3], [-1833, 2345], [-1823.4, 2354.6], [-1812.6, 2366.6], [-1808.6, 2372.2]],
      86.1,
      metal,
    );
    const block = [
      [-1839.9, 2384.8],
      [-1829.2, 2371.5],
      [-1826.5, 2367],
      [-1836, 2358],
      [-1842.5, 2355.4],
      [-1856.2, 2368.6],
      [-1852.9, 2372.1],
    ];
    sides(out, block, (w, long) => panels(w, long, 86.75, { ends: long > 10 ? 2.1 : 0 }));
    flat(block, 86.1, metal);
    const low = [
      [-1871.5, 2361.3],
      [-1863.3, 2356.5],
      [-1867.4, 2348.4],
      [-1851.5, 2341.4],
      [-1842.5, 2355.4],
      [-1856.2, 2368.6],
      [-1852.9, 2372.1],
      [-1859.7, 2377.4],
    ];
    sides(out, low, (w, long) => panels(w, long, 81.65, { ends: long > 10 ? 1.2 : 0, ribbons: [[77.2, 79.4]] }));
    flat(low, 81.05, metal);
    const link = [
      [-1823.4, 2376.2],
      [-1819.5, 2371.3],
      [-1824, 2366.5],
      [-1829.2, 2371.5],
    ];
    sides(out, link, (w, long) => panels(w, long, 81.55, { ribbons: [[76, 79.4]] }));
    flat(link, 80.95, metal);
    const inner = [
      [-1844.4, 2354.2],
      [-1836, 2360.5],
      [-1833, 2357],
      [-1840.5, 2349],
    ];
    flat(inner, 80.95, metal);
    const ne = [
      [-1781.1, 2329.5],
      [-1798.5, 2312.2],
      [-1802.8, 2318.9],
      [-1805.7, 2316.9],
      [-1814, 2328.7],
      [-1805, 2337],
      [-1796.8, 2345.8],
      [-1785, 2337.8],
      [-1787.7, 2333.9],
    ];
    sides(out, ne, (w, long) => panels(w, long, 82.4, { ends: long > 10 ? 1.4 : 0, ribbons: [[77.4, 79.6]] }));
    flat(ne, 81.95, metal);
    const [cx, cz, r] = [-1795, 2326.8, 11.4];
    const turn = [
      [-1781.1, 2329.5],
      [-1798.5, 2312.2],
    ];
    for (let i = 0; i <= (lod === 2 ? 5 : 14); i++) {
      const t = -2.0 - (Math.PI * 1.02 * i) / (lod === 2 ? 5 : 14);
      turn.push([cx + r * Math.cos(t), cz + r * Math.sin(t)]);
    }
    sides(out, turn, (w, long) => w.use(stone).wall(0, long, 81.9, 85, []));
    flat(turn, 84.4, stone);
    for (const [x, z] of [
      [-1799.5, 2377],
      [-1809.5, 2383.5],
      [-1819, 2381.5],
      [-1826, 2378.5],
      [-1790.5, 2371.5],
    ]) {
      if (lod === 2) out.use(stone).box(x, G - 0.9, z, 0.85, 7, 0.85, ['bottom']);
      else post(out, x, z);
    }
    const s = out.at(-1812, 0, 2390.5, -0.55);
    s.use(stone).box(0, G - 0.7, 0, 7.4, 2.5, 0.5, ['bottom']);
    if (lod < 2) {
      s.use(stone).box(2.4, G + 1.8, 0, 2.6, 0.45, 0.5, ['bottom']);
      s.use(stone).box(-3.2, G + 1.8, 0, 1.6, 0.25, 0.5, ['bottom']);
      const ink = [74, 74, 72];
      s.sign(-0.6, G + 1.42, 0.26, 3.2, 0.24, {
        text: 'University of Alberta',
        letters: 'grotesk.bold',
        board: null,
        ink,
        raised: 0.01,
      });
      s.sign(-0.3, G + 1.0, 0.26, 3.8, 0.55, {
        text: 'TELUS centre',
        letters: 'grotesk.bold',
        board: null,
        ink,
        raised: 0.01,
      });
      s.sign(0.55, G + 0.5, 0.26, 5.5, 0.34, {
        text: 'for Professional Development',
        letters: 'grotesk.bold',
        board: null,
        ink,
        raised: 0.01,
      });
      s.at(0, 0, 0.26)
        .use({ surface: 'paint.matt', tint: ink })
        .wall(-3.35, -2.4, G + 0.35, G + 1.55, []);
    }
  },
});

function post(out, x, z) {
  out.use(stone).tube(
    [
      [x, G - 0.9, z],
      [x, G + 6.1, z],
    ],
    0.46,
    out.lod ? 8 : 12,
  );
  out.use(joint).tube(
    [
      [x, G + 6.1, z],
      [x, G + 6.28, z],
    ],
    0.5,
    out.lod ? 8 : 12,
  );
  out.use(stone).box(x, G + 6.27, z, 0.6, 0.12, 0.6, ['bottom']);
}
