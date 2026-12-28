// @ts-nocheck
import { campus, outward, roof, sides } from './kit.ts';
import { flat, inset, pane, pedway, soffit } from './south-kit.ts';

const silver = { surface: 'panel.metal', tint: [166, 174, 170], wear: 0.06, gloss: 0.4 };
const line = { surface: 'panel.metal', tint: [222, 222, 210], wear: 0.1 };
const red = { surface: 'panel.metal', tint: [124, 72, 66], wear: 0.12 };
const cap = { surface: 'panel.metal', tint: [172, 82, 64], wear: 0.12 };
const zinc = { surface: 'panel.metal', tint: [112, 114, 122], wear: 0.15 };
const concrete = { surface: 'concrete', tint: [188, 180, 162], wear: 0.35 };
const brick = { surface: 'brick.painted', tint: [190, 174, 146], wear: 0.3 };
const steel = { surface: 'steel.painted', tint: [128, 140, 142], wear: 0.15 };
const glass = { tint: [150, 172, 186], mirror: 0.45 };
const ground = 70.8;
const [low, high] = [81.6, 120.8];

const bow = [
  [-2082, 2738],
  [-2078.81, 2740.38],
  [-2067.47, 2740.34],
  [-2062.21, 2739.29],
  [-2054.57, 2736.59],
  [-2047.37, 2732.58],
  [-2040.99, 2727.44],
  [-2036.04, 2722.04],
  [-2031.49, 2715.44],
  [-2029.05, 2710.48],
  [-2027.62, 2706.44],
  [-2026.35, 2700.83],
  [-2025.81, 2696.13],
  [-2025.85, 2691.5],
  [-2024.2, 2689],
  [-2028, 2685],
  [-2031, 2690.4],
  [-2038, 2683],
  [-2062, 2706.8],
  [-2070, 2716],
];
const drum = [
  [-2071.5, 2698.6],
  [-2056.7, 2713],
  [-2057, 2717.6],
  [-2058.2, 2721.6],
  [-2061.4, 2726.4],
  [-2065.8, 2730],
  [-2072, 2733.2],
  [-2078, 2735],
  [-2086.4, 2727.7],
  [-2081, 2723],
  [-2084, 2711.8],
];
const back = [
  [-2130, 2664.8],
  [-2091.7, 2664.8],
  [-2063.5, 2693.2],
  [-2071.9, 2699],
  [-2084, 2711.8],
  [-2101.6, 2694.4],
  [-2136.9, 2694.4],
  [-2136.9, 2674.4],
  [-2130, 2674.4],
];
const step = [
  [-2131.6, 2694],
  [-2110, 2694],
  [-2110, 2705],
  [-2131.6, 2705],
];
const wing = [
  [-2136.9, 2704.5],
  [-2110, 2704.5],
  [-2099, 2715.6],
  [-2099, 2719.6],
  [-2136.9, 2719.6],
];
const east = [
  [-2091.7, 2664.8],
  [-2073.7, 2664.8],
  [-2055.6, 2684.5],
  [-2063.5, 2693.2],
];
const nave = [
  [-2110, 2694.4],
  [-2101.6, 2694.4],
  [-2081.5, 2714.8],
  [-2081.5, 2722.4],
  [-2086.4, 2727.7],
  [-2110, 2705],
];
const floor = [
  [-2136.9, 2639.4],
  [-2064.8, 2638.6],
  [-2066.58, 2649.49],
  [-2070.41, 2654.62],
  [-2051.07, 2673.88],
  [-2043.94, 2674.17],
  [-2047.25, 2681.53],
  [-2060, 2696],
  [-2072, 2712],
  [-2084, 2727],
  [-2118.4, 2727],
  [-2136.8, 2718.2],
];
const lobby = [-2094.6, 2726.2, 8.3];

const ribbons = Array.from({ length: 7 }, (_, i) => 85.6 + i * 4.75);

function shell(wall, length) {
  let from = low;
  for (const y of [...ribbons, high]) {
    const to = Math.min(y, high);
    flat(wall.use(silver), 0, length, from, to);
    if (y < high) pane(wall, 0, length, y, y + 1.25, 1.5, glass, { frame: line, wide: 0.05, deep: 0.03 });
    from = y + 1.25;
  }
  if (wall.lod === 2) return;
  const pale = wall.use(line);
  for (const y of [low, high - 0.25]) flat(pale, 0, length, y, y + 0.25, 0.05);
  for (const y of ribbons) {
    flat(pale, 0, length, y - 0.14, y, 0.05);
    flat(pale, 0, length, y + 1.25, y + 1.39, 0.05);
    if (wall.lod === 0) for (const d of [2.3, 3.4]) flat(pale, 0, length, y + d - 0.035, y + d + 0.035, 0.03);
  }
  if (wall.lod > 0) return;
  const n = Math.max(1, Math.round(length / 3));
  for (let i = 0; i <= n; i++)
    flat(
      wall.use(steel),
      Math.max(0, (length * i) / n - 0.025),
      Math.min(length, (length * i) / n + 0.025),
      low,
      high,
      0.02,
    );
}

function redWall(wall, length, y0, y1, sills) {
  flat(wall.use(red), 0, length, y0, y1);
  for (const y of sills)
    pane(wall, 0.6, length - 0.6, y, y + 1.4, 1.5, glass, { z: 0.03, frame: line, wide: 0.05, deep: 0.03 });
  if (wall.lod > 0) return;
  const ink = wall.use({ surface: 'panel.metal', tint: [104, 34, 32] });
  for (let y = y0 + 1.6; y < y1; y += 1.6) flat(ink, 0, length, y - 0.02, y + 0.02, 0.012);
}

function redBlock(out, ring, y0, y1, sills) {
  sides(out, ring, (wall, length) => redWall(wall, length, y0, y1, sills));
  roof(out.use(red), ring, y1 - 0.4, { parapet: 0.4 });
}

export const mazankowski = campus({
  id: 'uofa-mazankowski',
  name: 'Mazankowski Alberta Heart Institute',
  at: [-2085, 2692],
  base: 71.2,
  radius: 86,
  height: 62,
  replaces: [227242],
  stop: [floor, inset(bow, 5)],
  build(out, lod) {
    sides(out, bow, (wall, length) => shell(wall, length));
    roof(out.use(line), bow, high, { parapet: 0.5 });
    soffit(out.use(line), bow, low);
    sides(out, drum, (wall, length) => {
      flat(wall.use(cap), 0, length, 92, 130.6);
      if (lod === 0)
        for (let i = 0; i < 3; i++)
          flat(
            wall.use({ surface: 'panel.metal', tint: [130, 42, 28] }),
            0,
            length,
            123 + i * 2.7,
            123.05 + i * 2.7,
            0.015,
          );
    });
    roof(out.use(cap), drum, 130.4, { parapet: 0.2 });
    redBlock(out, back, 79, 112.4, [87, 92, 99.5, 104.5]);
    redBlock(out, step, 79, 109.6, [87, 92, 99.5]);
    redBlock(out, wing, 77, 92, [80.4, 86.6]);
    redBlock(out, east, 78, 92, [82.5, 87]);
    sides(out, nave, (wall, length, i, a, b) => {
      const tall = ([x, z]) => 103 + Math.max(0, Math.min(1, (z - x - 4802) / 13)) * 4.7;
      const [p, q] = [tall(a), tall(b)];
      const n = Math.max(1, Math.round((Math.max(p, q) - 77) / 2));
      if (Math.abs(p - q) < 0.6)
        pane(
          wall,
          0,
          length,
          77,
          p,
          2.4,
          { tint: [92, 116, 150], mirror: 0.55 },
          { frame: steel, bars: lod ? [] : Array.from({ length: n - 1 }, (_, k) => 77 + ((p - 77) * (k + 1)) / n) },
        );
      else
        wall.glass(
          [
            [0, 77, 0],
            [length, 77, 0],
            [length, q, 0],
            [0, p, 0],
          ],
          { tint: [92, 116, 150], mirror: 0.55, room: 'none' },
        );
    });
    out.use(zinc).face([
      [-2110, 107.7, 2705],
      [-2086.4, 107.7, 2727.7],
      [-2081.5, 103, 2722.4],
      [-2081.5, 103, 2714.8],
      [-2101.6, 103, 2694.4],
      [-2110, 103, 2694.4],
    ]);
    sides(out, floor, (wall, length) => {
      flat(wall.use(brick), 0, length, ground, 79.8);
      for (const y of [73.6]) pane(wall, 1, length - 1, y, y + 2.4, 1.6, glass, { z: 0.03, frame: steel });
    });
    roof(out.use(brick), floor, 79.6, { parapet: 0.3 });
    const base = inset(bow, 5.2);
    sides(out, base, (wall, length) =>
      pane(
        wall,
        0,
        length,
        ground,
        low,
        1.8,
        { tint: [104, 116, 122], mirror: 0.35 },
        { frame: steel, bars: [76, 79] },
      ),
    );
    if (lod < 2) {
      const edge = outward(inset(bow, 1.7));
      edge.forEach(
        ([x, z], i) =>
          i % 2 === 0 &&
          out.use(concrete).lathe(
            x,
            ground,
            z,
            [
              [0.62, 0],
              [0.62, low - ground],
            ],
            14,
          ),
      );
    }
    const [cx, cz, r] = lobby;
    const round = Array.from({ length: 20 }, (_, i) => [
      cx + r * Math.cos((i * Math.PI) / 10),
      cz + r * Math.sin((i * Math.PI) / 10),
    ]);
    sides(out, round, (wall, length) => {
      pane(
        wall,
        0,
        length,
        ground,
        87,
        1.4,
        { tint: [130, 160, 190], mirror: 0.55 },
        { frame: steel, bars: [73.6, 76, 78.5, 81, 83.5] },
      );
      flat(wall.use(zinc), 0, length, 87, 90.2);
    });
    roof(out.use(zinc), round, 90, { parapet: 0.3 });
    out.use(brick).box(-2112, 75.2, 2734.5, 12, 1.1, 7);
    if (lod < 2)
      for (const x of [-2116.5, -2107.5]) out.use(concrete).box(x, ground, 2736.8, 0.6, 4.4, 0.6, ['bottom', 'top']);
    pedway(out, [-2061.5, 2734.6], [-2041.2, 2758.6], 79.2, 83.8, 4, {
      metal: silver,
      pier: concrete,
      piers: [6, 27],
      thick: 0.9,
    });
  },
});
