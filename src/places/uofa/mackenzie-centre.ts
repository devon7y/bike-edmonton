// @ts-nocheck
import { campus, fins, roof, sides } from './kit.ts';
import { box, flat, inset, pane, pedway, soffit } from './south-kit.ts';

const brick = { surface: 'brick.face', tint: [130, 88, 78], wear: 0.3 };
const concrete = { surface: 'concrete.precast', tint: [192, 190, 182], wear: 0.35 };
const pale = { surface: 'concrete.precast', tint: [200, 197, 188], wear: 0.4 };
const shaft = { surface: 'panel.metal', tint: [208, 200, 188], wear: 0.15 };
const plant = { surface: 'panel.metal', tint: [204, 200, 190], wear: 0.2 };
const bronze = { surface: 'steel.painted', tint: [44, 40, 38], wear: 0.2 };
const dark = { tint: [92, 98, 104], mirror: 0.45 };
const ground = 71.5;
const ribbons = [
  [104, 105.9],
  [98.6, 100.5],
  [93.2, 95.1],
  [87.8, 89.7],
  [82.4, 84.3],
  [76.4, 78.6],
];

function banded(wall, length, y0, y1, round = true) {
  const rows = ribbons.filter(([a, b]) => a > y0 + 0.9 && b < y1 - 0.9);
  let over = y1;
  const post = round && length > 6 ? 1.1 : 0;
  for (const [a, b] of [...rows, [y0, y0]]) {
    const edge = wall.lod < 2 ? post : 0;
    flat(wall.use(brick), edge, length - edge, b, over);
    if (post) {
      if (wall.lod < 2) flat(wall.use(concrete), 0, post, b, over, 0.06);
      if (wall.lod < 2) flat(wall.use(concrete), length - post, length, b, over, 0.06);
    }
    if (wall.lod < 2) {
      const ledges = [b + 0.02, b + 0.42, over - 0.72, over - 0.32];
      if (over - b > 2.6) ledges.push((over + b) / 2 - 0.15);
      for (const y of ledges) {
        if (y < b || y + 0.3 > over + 0.01) continue;
        if (wall.lod === 0)
          wall.use(concrete).box(length / 2, y, 0.09, length - post * 1.6, 0.27, 0.18, ['back', 'left', 'right']);
        else flat(wall.use(concrete), post, length - post, y, y + 0.27, 0.08);
      }
    }
    if (b > a && (wall.lod < 2 || length > 9))
      pane(wall, 0, length, a, b, 1.35, dark, { z: -0.12, frame: bronze, wide: 0.07, deep: 0.05 });
    over = a;
  }
}

function block(out, ring, y0, y1, { cover = 'roof.gravel', skip = '', round = true } = {}) {
  sides(out, ring, (wall, length, i) => !skip.includes(String(i)) && banded(wall, length, y0, y1, round));
  roof(out.use(concrete), ring, y1 - 0.5, { parapet: 0.5, cover });
  if (y0 > 75) soffit(out.use(concrete), ring, y0);
}

function foot(out, ring, y1, deep = 2.6) {
  sides(out, inset(ring, deep), (wall, length) =>
    pane(wall, 0, length, ground, y1, 1.8, dark, { frame: bronze, bars: [76.2] }),
  );
  if (out.lod === 2) return;
  sides(out, inset(ring, 0.9), (wall, length) => {
    const n = Math.max(1, Math.round(length / 7));
    for (let i = 0; i <= n; i++)
      wall.use(concrete).box(0.4 + ((length - 0.8) * i) / n, ground, 0, 0.8, y1 - ground, 0.8, ['top', 'bottom']);
  });
}

function stair(out, x, z, top, low, way) {
  const near = 4.6;
  const tip = x + way * 2.6;
  for (const s of [-1, 1]) {
    const [p, q] = [
      [x, z + s * near],
      [tip, z + s * 1.4],
    ];
    const [a, b] = way * s < 0 ? [q, p] : [p, q];
    const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    pane(
      wall,
      0,
      long,
      low,
      top - 0.3,
      1.25,
      { tint: [120, 112, 100], mirror: 0.3 },
      {
        frame: bronze,
        bars: Array.from({ length: Math.floor((top - low) / 2.2) }, (_, i) => low + 2.2 * (i + 1)).filter(
          (y) => y < top - 1,
        ),
      },
    );
    if (wall.lod > 0) continue;
    const flights = Math.floor((top - low) / 2.7);
    for (let i = 0; i < flights; i++) {
      const [y, y2] = i % 2 ? [low + 2.7 * (i + 1), low + 2.7 * i] : [low + 2.7 * i, low + 2.7 * (i + 1)];
      wall.use(bronze).face([
        [0.1, y, 0.02],
        [long - 0.1, y2, 0.02],
        [long - 0.1, y2 + 0.28, 0.02],
        [0.1, y + 0.28, 0.02],
      ]);
    }
  }
  const cap = [
    [x, z - near],
    [tip, z - 1.4],
    [tip, z + 1.4],
    [x, z + near],
  ].map(([a, b]) => [a, top - 0.3, b]);
  out.use(bronze).face(way < 0 ? [...cap].reverse() : cap);
  const base = low < 78 ? 76.8 : low;
  out.use(shaft).lathe(
    tip + way * 0.7,
    0,
    z,
    [
      [2.35, base],
      [2.35, top - 0.7],
      [0, top - 0.7],
    ],
    24,
  );
  if (base < 78) {
    out.use(bronze).lathe(
      tip + way * 0.7,
      0,
      z,
      [
        [1.7, ground],
        [1.7, base],
      ],
      12,
    );
    out
      .use(shaft)
      .face(
        Array.from({ length: 12 }, (_, i) => [
          tip + way * 0.7 + 2.35 * Math.cos((i * Math.PI) / 6),
          base,
          z + 2.35 * Math.sin((i * Math.PI) / 6),
        ]),
      );
  }
}

function precast(wall, length, y0, y1, kind) {
  flat(wall.use(pale), 0, length, y0, y1);
  if (kind === 'blank') {
    if (wall.lod > 0) return;
    const ink = wall.use({ surface: 'concrete', tint: [128, 122, 108], wear: 0.4 });
    for (let y = y0 + 3.9; y < y1; y += 3.9) flat(ink, 0, length, y - 0.03, y + 0.03, 0.01);
    const n = Math.max(1, Math.round(length / 2.4));
    for (let i = 1; i < n; i++) flat(ink, (length * i) / n - 0.03, (length * i) / n + 0.03, y0, y1, 0.01);
    return;
  }
  const n = Math.max(1, Math.round(length / 1.75));
  const step = length / n;
  const floors = Math.round((y1 - 4.5 - y0) / 3.9);
  const high = (y1 - 4.5 - y0) / floors;
  const wide = step * 0.5;
  for (let i = 0; i < n; i++) {
    const x = step * (i + 0.5);
    if (wall.lod === 2) {
      if (i % 4 === 0) pane(wall, x - step * 0.45, x + step * 0.9, y0, y1 - 4.5, 9, dark, { z: 0.03 });
      continue;
    }
    if (wall.lod === 1) pane(wall, x - wide / 2, x + wide / 2, y0, y1 - 4.5, 9, dark, { z: 0.03 });
    else {
      for (let f = 0; f < floors; f++)
        pane(wall, x - wide / 2, x + wide / 2, y0 + f * high + 1.1, y0 + (f + 1) * high - 0.35, 9, dark, { z: 0.03 });
    }
    flat(
      wall.use({ surface: 'panel.metal', tint: [70, 70, 70] }),
      x - wide / 2,
      x + wide / 2,
      y1 - 3.8,
      y1 - 0.9,
      0.03,
    );
  }
  fins(wall.use(pale), 0, length, step, y0, y1, 0.32, 0.6);
}

function tower(out, ring, y0, y1, kinds, slots = []) {
  sides(out, ring, (wall, length, i) => {
    precast(wall, length, y0, y1, kinds[i] ?? 'blank');
    for (const [side, x] of slots)
      if (side === i)
        pane(wall, x - 0.8, x + 0.8, y0, y1 - 0.8, 1.6, dark, {
          z: 0.04,
          frame: bronze,
          bars: wall.lod ? [] : Array.from({ length: Math.floor((y1 - y0) / 3.9) }, (_, k) => y0 + 3.9 * (k + 1) - 0.6),
        });
  });
  roof(out.use(pale), ring, y1 - 0.6, { parapet: 0.6 });
}

const ring = [
  [-2129.62, 2506.95],
  [-2129.63, 2539.64],
  [-2156.38, 2540.33],
  [-2218.31, 2540.44],
  [-2243.83, 2535.58],
  [-2243.62, 2558.69],
  [-2261.93, 2558.73],
  [-2261.8, 2578.76],
  [-2243.99, 2578.79],
  [-2243.73, 2606.84],
  [-2262.19, 2606.73],
  [-2261.93, 2627.2],
  [-2243.95, 2626.83],
  [-2243.28, 2673.77],
  [-2262.52, 2673.84],
  [-2262.16, 2694.81],
  [-2243.75, 2694.73],
  [-2243.49, 2724.86],
  [-2233.58, 2724.73],
  [-2233.27, 2746.92],
  [-2220.07, 2746.68],
  [-2219.62, 2784.56],
  [-2157.25, 2784.04],
  [-2157.21, 2789.37],
  [-2132.66, 2789.12],
  [-2132.47, 2778.9],
  [-2099.55, 2778.96],
  [-2099.53, 2762.93],
  [-2118.25, 2763.01],
  [-2118.58, 2726.99],
  [-2157.09, 2727.56],
  [-2157.08, 2718.33],
  [-2136.79, 2718.2],
  [-2136.92, 2639.35],
  [-2087.31, 2639.11],
  [-2087.3, 2623.26],
  [-2109.66, 2601.4],
  [-2112.45, 2582.66],
  [-2097.02, 2575.25],
  [-2087.57, 2557.78],
  [-2088.21, 2496.7],
  [-2090.63, 2488.76],
  [-2126, 2489.58],
  [-2126.14, 2467.3],
  [-2138.7, 2467.2],
  [-2141.45, 2502.18],
];
const east = [
  [-2140, 2497],
  [-2126, 2489.6],
  [-2090.63, 2488.76],
  [-2088.2, 2496.7],
  [-2087.04, 2544.78],
  [-2087.57, 2557.78],
  [-2089.99, 2565.6],
  [-2097.02, 2575.25],
  [-2104.12, 2580.14],
  [-2112.45, 2582.66],
  [-2112.4, 2601.4],
  [-2109.66, 2601.4],
  [-2087.3, 2623.26],
  [-2087.31, 2639.11],
  [-2140, 2639.3],
];

export const mackenzieCentre = campus({
  id: 'uofa-mackenzie',
  name: 'Walter C. Mackenzie Health Sciences Centre',
  at: [-2190, 2640],
  base: 71.2,
  radius: 190,
  height: 66,
  replaces: [227235],
  stop: [ring],
  build(out, lod) {
    for (const [x0, x1, z0, z1, y0, y1] of [
      [-2262, -2234, 2558.7, 2578.8, 80.5, 103.3],
      [-2262.1, -2234, 2606.8, 2627.1, 80.5, 103.3],
      [-2262.4, -2234, 2673.8, 2694.8, 84.1, 104.1],
      [-2143, -2118.2, 2558.8, 2579.4, 80.5, 103.3],
      [-2143, -2118.2, 2606.6, 2627, 80.5, 103.3],
      [-2243.7, -2218.4, 2535.7, 2562, 80.5, 103.3],
      [-2160.8, -2141, 2535.8, 2562, 80.5, 103.3],
    ]) {
      block(out, box(x0, x1, z0, z1), y0, y1);
      foot(out, box(x0, x1, z0, z1), y0);
    }
    for (const [z, top] of [
      [2568.9, 103.3],
      [2616.8, 103.3],
      [2683.9, 104.1],
    ])
      stair(out, -2262.1, z, top, ground, -1);
    stair(out, -2118.2, 2569, 103.3, 86, 1);
    stair(out, -2118.2, 2616.8, 103.3, 86, 1);
    block(out, box(-2243.8, -2230, 2578, 2607), ground, 90.6);
    block(out, box(-2243.8, -2230, 2626.8, 2674), ground, 90.6);
    block(out, box(-2243.7, -2230, 2694.6, 2724.8), ground, 90.6);
    block(out, box(-2237.6, -2140.6, 2560.4, 2696), 85, 110);
    block(out, box(-2237.6, -2219, 2690, 2711), 85, 110);
    block(out, box(-2201, -2180.6, 2690, 2742), 85, 110);
    block(out, box(-2160, -2140.6, 2690, 2709), 85, 110);
    block(out, box(-2237, -2160, 2694, 2741), ground, 101.6);
    block(out, box(-2160, -2136.8, 2690, 2718.2), ground, 103.3);
    block(out, box(-2219.8, -2157.2, 2736, 2784.3), 80.5, 97.4);
    foot(out, box(-2219.8, -2157.2, 2736, 2784.3), 80.5);
    block(out, box(-2217.4, -2159.8, 2740.6, 2773.4), 90, 110);
    block(out, box(-2233.4, -2219, 2724, 2746.8), ground, 81);
    block(out, box(-2218, -2160, 2540.4, 2562), ground, 80.4, { round: false });
    block(out, box(-2201, -2178.6, 2536, 2562), ground, 86.6, { round: false });
    block(out, east, ground, 86.4, { round: false });
    block(out, box(-2138.7, -2126.1, 2467.2, 2492), ground, 85, { round: false });
    block(out, box(-2157.2, -2132.6, 2726, 2789.2), ground, 81, { round: false });
    for (const x of [-2208.4, -2169.4]) {
      const [a, b] = [x - 5.2, x + 5.2];
      out.use(plant).sweep(
        [
          [b, 2693.6],
          [b, 2580],
          [a, 2580],
          [a, 2693.6],
        ],
        0,
        [
          [0, 109.4],
          [0, 114.4],
          [-1.2, 115.8],
        ],
        { closed: true },
      );
      out.use(plant).face([
        [a + 1.2, 115.8, 2692.4],
        [b - 1.2, 115.8, 2692.4],
        [b - 1.2, 115.8, 2581.2],
        [a + 1.2, 115.8, 2581.2],
      ]);
      if (lod < 2)
        for (const y of [0, 1, 2])
          flat(
            out.at(a, 0, 2693.62).use({ surface: 'panel.metal', tint: [110, 108, 104] }),
            1.5 + y * 2.7,
            3.6 + y * 2.7,
            111,
            113.6,
            0.03,
          );
    }
    pedway(out, [-2299.4, 2690.3], [-2261, 2690.3], 79.5, 84.3, 4.6, {
      metal: { surface: 'panel.metal', tint: [214, 220, 222], wear: 0.1 },
      pier: { surface: 'concrete', tint: [172, 164, 150] },
      piers: [30.4],
      thick: 1.2,
    });
    const main = box(-2141, -2118.6, 2737.2, 2771.4);
    const front = box(-2132.6, -2099.6, 2763, 2778.9);
    tower(out, main, 81, 133.8, ['blank', 'ribs', 'blank', 'ribs'], [[0, 15]]);
    tower(out, box(-2134, -2119, 2728.6, 2738), 81, 130, ['blank']);
    tower(out, front, 84, 128.4, ['ribs', 'blank', 'ribs', 'blank'], [[1, 8]]);
    const low = inset(front, -0.7);
    sides(out, low, (wall, length) => {
      flat(wall.use(pale), 0, length, 77.6, 84.2);
      flat(wall.use(pale), 0, length, ground, 77.6, -0.6);
      fins(wall.use(pale), 0.6, length - 0.6, 1, 78.6, 82.6, 0.3, 0.18);
      for (let x = 1.6; x + 2 < length && lod < 2; x += 3.4) pane(wall, x, x + 2, 73, 77.2, 1, dark, { z: -0.55 });
    });
    roof(out.use(pale), low, 84, { parapet: 0.3 });
    soffit(out.use(pale), low, 77.6);
  },
});
