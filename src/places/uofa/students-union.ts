// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { box, flat, mullion, pane, soffit } from './south-kit.ts';

const slab = { surface: 'concrete.precast', tint: [220, 216, 206], wear: 0.25 };
const joint = { surface: 'concrete', tint: [150, 143, 126], wear: 0.4 };
const post = { surface: 'concrete', tint: [192, 186, 170], wear: 0.35 };
const ribbed = { surface: 'panel.metal', tint: [194, 194, 184], wear: 0.15 };
const attic = { surface: 'panel.metal', tint: [180, 176, 180], wear: 0.15 };
const coping = { surface: 'panel.metal', tint: [92, 84, 76], wear: 0.2 };
const white = { surface: 'paint.gloss', tint: [236, 238, 236], wear: 0.05 };
const black = { surface: 'panel.metal', tint: [46, 48, 52], wear: 0.1 };
const steel = { surface: 'panel.metal', tint: [66, 60, 54], wear: 0.5 };
const olive = { surface: 'panel.metal', tint: [128, 132, 114], wear: 0.15 };
const dim = { tint: [58, 66, 70], mirror: 0.35 };
const sheet = { tint: [128, 158, 158], mirror: 0.45 };
const street = 75.6;
const [under, top] = [79.4, 86];

const ring = [
  [-2368.8, 2102.5],
  [-2441.88, 2103.27],
  [-2441.3, 2176.96],
  [-2361.1, 2176.57],
  [-2331.74, 2176.19],
  [-2332.3, 2133.6],
  [-2356.4, 2133.6],
  [-2356.4, 2125.9],
  [-2359.66, 2125.9],
  [-2359.66, 2124.1],
  [-2368.61, 2124.29],
];

const relief = [
  [77.51, 82.32, 77.76, 79.91],
  [78.07, 82.38, 78.31, 79.89],
  [78.65, 82.12, 78.66, 80.3],
  [79, 85.08, 79.02, 80.18],
  [79.47, 84.91, 79.92, 79.83],
  [78.63, 84.11, 79.82, 84.09],
  [78.48, 83.45, 79.98, 83.52],
  [80.48, 85.51, 80, 80.04],
  [81.01, 85.26, 80.77, 79.9],
  [81.36, 84.99, 81.16, 80.59],
  [80.2, 83.61, 81.98, 83.84],
  [80.14, 82.75, 81.51, 82.84],
  [83.3, 85.48, 82.97, 80.31],
  [83.82, 85.29, 83.47, 80.67],
  [82.59, 80.23, 83.34, 82.06],
  [82.83, 84.59, 85.22, 83.77],
  [81.72, 82.61, 83.72, 82.53],
  [82.92, 83.74, 84.29, 83.82],
  [86.78, 84.96, 86.98, 82.7],
  [87.2, 84.8, 87.22, 82.87],
  [86.64, 82.83, 88.13, 82.59],
  [87.85, 83.94, 87.56, 79.82],
  [88.33, 83.69, 88.35, 79.79],
  [88.96, 83.42, 88.05, 80.24],
  [87.44, 81.18, 88.87, 81.25],
  [88.78, 82.71, 90.33, 83.08],
  [89.23, 82.39, 90.6, 82.78],
  [90.28, 85, 90.17, 80.14],
  [90.88, 85, 90.44, 79.95],
  [91.46, 84.99, 90.96, 80.1],
  [91.88, 84.83, 91.29, 80.08],
  [90.28, 85, 91.89, 84.92],
  [90.33, 83.08, 91.79, 83.43],
  [92.17, 84.96, 92.01, 81.86],
  [92.49, 84.73, 92.35, 81.66],
  [92.85, 84.76, 92.65, 81.8],
  [93.14, 84.28, 92.96, 81.77],
  [93.5, 84.57, 93.29, 81.98],
  [93.9, 84.68, 93.74, 81.86],
  [94.23, 84.54, 94.06, 82.15],
  [94.63, 85.58, 94.39, 81.64],
  [94.84, 84.69, 94.59, 80.52],
  [95.17, 83.97, 94.99, 81.74],
  [95.33, 85.11, 97.05, 84.87],
  [95.26, 84.42, 96.97, 84.16],
  [95.33, 85.11, 95.26, 84.42],
  [97.05, 84.87, 96.97, 84.16],
  [96.17, 85.12, 96.03, 83.84],
  [95.83, 84.19, 96.59, 83.75],
  [95.65, 83.57, 98.1, 83.64],
  [95.62, 83.25, 97.64, 83.36],
  [94.87, 82.95, 99.01, 82.9],
  [95.13, 83.16, 98.6, 82.77],
  [95.9, 83.69, 95.41, 80.17],
  [96.35, 83.63, 95.84, 80],
  [96.5, 82.97, 96.39, 79.97],
  [95.6, 81.99, 96.49, 81.89],
  [95.45, 80.47, 96.42, 80.26],
  [98.88, 83.4, 98.78, 82.67],
  [98.88, 83.4, 99.83, 83.25],
  [99.83, 83.25, 99.73, 82.54],
  [98.78, 82.67, 99.73, 82.54],
  [99.04, 83.08, 100.45, 82.98],
  [99.19, 82.76, 100.1, 82.49],
];

function sculpture(wall) {
  relief.forEach(([x, y, x2, y2], i) => {
    const long = Math.hypot(x2 - x, y2 - y);
    const wide = long > 3 ? 0.16 : 0.11;
    const [u, v] = [(-(y2 - y) / long) * wide, ((x2 - x) / long) * wide];
    const z = 0.12 + (i % 3) * 0.09;
    if (wall.lod === 0)
      wall.use(steel).tube(
        [
          [x, y, z],
          [(x + x2) / 2 + (i % 2 ? 0.05 : -0.05), (y + y2) / 2, z + 0.06],
          [x2, y2, z],
        ],
        wide * 0.62,
        5,
      );
    else
      wall.use(steel).face([
        [x + u, y + v, z],
        [x - u, y - v, z],
        [x2 - u, y2 - v, z],
        [x2 + u, y2 + v, z],
      ]);
  });
}

function podium(wall, length, low) {
  flat(wall.use(slab), 0, length, under, top);
  if (wall.lod < 2) {
    flat(wall.use(coping), 0, length, top - 0.22, top + 0.06, 0.05);
    const n = Math.max(1, Math.round(length / 1.87));
    for (let i = 1; i < n; i++)
      flat(wall.use(joint), (length * i) / n - 0.025, (length * i) / n + 0.025, under, top - 0.2, 0.012);
  }
  const deep = length > 12 ? 2.6 : 0.3;
  pane(wall, 0, length, low, under, 1.8, dim, {
    z: -deep,
    frame: black,
    bars: [street + 0.7, street + 1.6, street + 2.6],
  });
  if (wall.lod === 2 || length < 5) return;
  const m = Math.round(length / 7.32);
  for (let i = 0; i <= m; i++)
    wall
      .use(post)
      .box(Math.min(length - 0.45, Math.max(0.45, (length * i) / m)), low, -0.45, 0.75, under - low, 0.75, [
        'top',
        'bottom',
      ]);
}

function ribs(wall, length, y0, y1) {
  flat(wall.use(ribbed), 0, length, y0, y1);
  if (wall.lod === 2) return;
  const n = Math.round(length / (wall.lod ? 0.9 : 0.45));
  for (let i = 0; i < n; i++)
    flat(
      wall.use({ surface: 'panel.metal', tint: [144, 142, 130], wear: 0.15 }),
      (length * (i + 0.3)) / n,
      (length * (i + 0.7)) / n,
      y0,
      y1 - 0.2,
      0.02,
    );
  flat(wall.use(coping), 0, length, y1 - 0.2, y1, 0.04);
}

function offices(wall, length) {
  const n = Math.round(length / 1.4);
  for (let f = 0; f < 6; f++) {
    const y = 107.7 - 3.7 * (f + 1);
    if (y + 1.6 > 85.5)
      flat(wall.use({ surface: 'panel.metal', tint: [40, 46, 66], gloss: 0.6 }), 0, length, Math.max(y, 85.5), y + 1.6);
    pane(
      wall,
      0,
      length,
      y + 1.6,
      y + 3.7,
      1.4,
      { tint: [88, 108, 138], mirror: 0.45 },
      { frame: black, wide: 0.06, deep: 0.05 },
    );
  }
  if (wall.lod === 0)
    for (let i = 0; i <= n; i++)
      flat(
        wall.use(black),
        Math.max(0, (length * i) / n - 0.03),
        Math.min(length, (length * i) / n + 0.03),
        85.5,
        107.7,
        0.06,
      );
  flat(wall.use(attic), 0, length, 107.7, 113.2);
  if (wall.lod === 2) return;
  const grilles =
    length > 20
      ? [
          [length - 23.6, length - 19.6],
          [length - 13.2, length - 10.6],
        ]
      : [[length * 0.4, length * 0.6]];
  for (const [a, b] of grilles) flat(wall.use(black), a, b, 110.9, 112.3, 0.03);
  if (wall.lod === 0)
    for (let i = 1; i < n; i++)
      flat(wall.use(joint), (length * i) / n - 0.015, (length * i) / n + 0.015, 107.8, 113.1, 0.01);
}

function door(wall) {
  wall
    .upTo(1)
    ?.sign(0, 80.35, 0.12, 6.4, 0.75, { text: "STUDENTS' UNION", board: null, ink: [78, 76, 74], raised: true });
  const at = wall.at(0, 0, 0.04);
  pane(at, -4.4, 4.4, 78.5, 79.35, 2.2, { tint: [92, 122, 146], mirror: 0.5 }, { frame: mullion });
  flat(at.use(olive), -4.4, 4.4, street, 78.5);
  pane(at, -1.4, 1.4, street + 0.5, 77.9, 2.8, { tint: [34, 36, 38], mirror: 0.3 }, { z: 0.03, frame: black });
  for (const x of [-5.7, 5.7])
    pane(at, x - 1.2, x + 1.2, street, 78.4, 1.2, dim, { z: -0.1, frame: black, bars: [77.9] });
  if (wall.lod > 0) return;
  for (const curve of [
    [
      [-0.35, 76.9],
      [-0.42, 77.2],
      [-0.1, 76.75],
      [0, 76.45],
    ],
    [
      [0.02, 77.6],
      [-0.18, 77.3],
      [0.16, 77],
      [0, 76.45],
    ],
    [
      [0.42, 77.2],
      [0.45, 76.9],
      [0.2, 76.6],
      [0, 76.45],
    ],
    [
      [-0.4, 76.38],
      [0, 76.32],
      [0.4, 76.38],
    ],
  ])
    at.use(white).tube(
      curve.map(([x, y]) => [x, y, 0.07]),
      0.05,
      5,
    );
}

function hall(out, lod) {
  const [x0, x1, z1, floor, head] = [-2395.4, -2361.6, 2182.4, 71, 80.1];
  sides(out, box(x0, x1, 2176.4, z1), (wall, length, i) => {
    if (i === 2) return;
    pane(wall, 0, length, floor, head, 2.05, sheet, {
      frame: black,
      wide: 0.04,
      deep: 0.03,
      bars: i === 0 ? [72.6, 74.5, 76.4, 78.3] : [78.3],
    });
    flat(wall.use(white), 0, length, head, 80.5, 0.12);
    if (i === 1) pane(wall, 1, 4.6, 75.9, 78.2, 1.2, dim, { z: 0.04, frame: black });
  });
  house(out.use(white), box(x0, x1, 2176.4, z1 + 0.1), 80.1, 80.55, 'paint.matt');
  const outer = box(-2405.4, -2364.9, 2173.9, 2185.8);
  const holes =
    lod === 2 ? [] : [-2395.9, -2389.7, -2383.8, -2377.7, -2371.8].map((x) => box(x - 1.3, x + 1.3, 2178.6, 2182.2));
  out.use(white).prism(outer, 86.55, 87.6, { top: 'panel.metal', bottom: true, holes });
  if (lod === 2) return;
  sides(out, outer, (wall, length) => flat(wall.use(black), 0, length, 86.6, 87.66, 0.03));
  for (let k = 0; k < 7; k++) {
    const x = -2402.6 + k * 6;
    out.use(white).tube(
      [
        [x, x < x0 || x > x1 ? 71 : 80.4, 2182.2],
        [x, 86.6, 2182.2],
      ],
      0.15,
      10,
    );
  }
}

export const studentsUnion = campus({
  id: 'uofa-sub',
  name: "Students' Union Building",
  at: [-2388, 2142],
  base: 71.1,
  radius: 70,
  height: 46,
  replaces: [88920],
  stop: [ring, box(-2395.4, -2361.6, 2176, 2182.4)],
  build(out, lod) {
    sides(out, ring, (wall, length) => {
      podium(wall, length, 71);
      if (length > 73.6 && length < 73.8) door(wall.at(length * 0.45, 0, 0));
    });
    sculpture(out.at(-2441.88, 0, 2176.6));
    roof(out.use(slab), ring, top - 0.2, { parapet: 0.25 });
    soffit(out.use(joint), ring, under);
    for (const [ring, y] of [
      [box(-2363.7, -2336, 2137.4, 2175.6), 92.45],
      [box(-2410.4, -2379.4, 2115.3, 2128.4), 92],
    ]) {
      sides(out, ring, (wall, length) => ribs(wall, length, 85.8, y));
      roof(out.use(ribbed), ring, y - 0.2, { parapet: 0.2 });
    }
    house(out.use(ribbed), box(-2367.4, -2356.8, 2129, 2138), 85.8, 89.8, 'roof.gravel');
    house(out.use(ribbed), box(-2436.8, -2420, 2107.3, 2135), 85.8, 86.75, 'roof.gravel');
    for (const [w, e] of [
      [-2411, -2404],
      [-2385.8, -2379],
    ])
      house(out.use(ribbed), box(w, e, 2151.8, 2171), 85.8, 87.4, 'glass.dark');
    const tower = box(-2428, -2411, 2144.7, 2172.7);
    sides(out, tower, (wall, length) => offices(wall, length));
    roof(out.use(attic), tower, 113, { parapet: 0.2 });
    house(out.use(attic), box(-2419.8, -2414.4, 2155.8, 2163), 113, 116, 'roof.gravel');
    if (lod < 2)
      for (const [x, z] of [
        [-2425, 2147],
        [-2413.4, 2151],
        [-2417, 2166],
      ])
        out.use(mullion).tube(
          [
            [x, 113, z],
            [x, 116.4, z],
          ],
          0.05,
          5,
        );
    hall(out, lod);
  },
});
