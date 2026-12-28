// @ts-nocheck
import { campus, roof, sides } from './kit.ts';
import { box, flat, pane } from './south-kit.ts';

const brick = { surface: 'brick.painted', tint: [118, 78, 64], wear: 0.3 };
const stone = { surface: 'stone.limestone', tint: [255, 255, 250], wear: 0.3 };
const trim = { surface: 'panel.stone', tint: [204, 194, 174], wear: 0.25 };
const hole = { surface: 'paint.matt', tint: [84, 76, 68] };
const sash = { surface: 'paint.gloss', tint: [224, 222, 214] };
const glass = { tint: [126, 142, 154], mirror: 0.4, room: 'office' };
const green = { surface: 'paint.matt', tint: [72, 62, 54] };

function light(wall, x, y, w, h, n) {
  if (wall.lod < 2) {
    flat(wall.use(trim), x - w / 2 - 0.2, x + w / 2 + 0.2, y - 0.25, y + h + 0.22, 0.03);
    if (wall.lod === 0)
      for (let k = 0; k < 3; k++)
        for (const s of [-1, 1])
          flat(
            wall.use(trim),
            x + s * (w / 2 + 0.3) - 0.14,
            x + s * (w / 2 + 0.3) + 0.14,
            y + (h * k) / 3 + 0.15,
            y + (h * k) / 3 + 0.5,
            0.03,
          );
  }
  pane(wall, x - w / 2, x + w / 2, y, y + h, w / n, glass, {
    z: 0.05,
    frame: wall.lod ? undefined : trim,
    bars: wall.lod ? [] : [y + h * 0.64],
    wide: 0.13,
    deep: 0.09,
  });
  if (wall.lod === 0 && h > 2) flat(wall.use(sash), x - w / 2, x + w / 2, y + h * 0.32, y + h * 0.32 + 0.06, 0.08);
}

function pots(out, x, z, y, dx, dz) {
  if (out.lod === 2) return;
  for (const [a, b] of [
    [0, 0],
    [dx, 0],
    [0, dz],
  ])
    out
      .use(trim)
      .at(x + a, y, z + b)
      .lathe(
        0,
        0,
        0,
        [
          [0.27, 0],
          [0.24, 0.15],
          [0.15, 1.25],
          [0.19, 1.3],
          [0.19, 1.42],
          [0, 1.42],
        ],
        8,
      );
}

function side(wall, length, top, { bay = 4.2, lights = 2, screens = true, w = 2, x0 = 0, x1 = length } = {}) {
  flat(wall.use(brick), 0, length, 72.4, top);
  flat(wall.use(trim), 0, length, 76.1, 76.6, 0.1);
  flat(wall.use(trim), 0, length, top - 1.95, top - 1.35, 0.18);
  if (wall.lod < 2) flat(wall.use(trim), 0, length, top - 0.18, top, 0.08);
  if (wall.lod === 0) {
    wall.use(trim).face([
      [0, 76.6, 0.1],
      [length, 76.6, 0.1],
      [length, 76.6, 0],
      [0, 76.6, 0],
    ]);
    wall.use(trim).face([
      [0, top - 1.35, 0.18],
      [length, top - 1.35, 0.18],
      [length, top - 1.35, 0],
      [0, top - 1.35, 0],
    ]);
    for (let k = 0; k < 13; k++)
      for (const s of [0, 1]) {
        const q = k % 2 ? 0.55 : 0.32;
        flat(wall.use(trim), s ? length - q : 0, s ? length : q, 76.6 + k * 0.58, 77.18 + k * 0.58, 0.03);
      }
  }
  if (x1 - x0 < 3) return;
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  for (let i = 0; i < n; i++) {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
    light(wall, x, 73.7, w, 1.7, lights);
    light(wall, x, 77.2, w, 2.45, lights);
    light(wall, x, 80.75, w, 2.45, lights);
    if (!screens || wall.lod === 2) continue;
    flat(wall.use(trim), x - 1.3, x + 1.3, top - 1.12, top - 0.3, 0.04);
    if (wall.lod === 0)
      for (let k = -2; k <= 2; k++)
        wall.use(hole).face([
          [x + k * 0.5, top - 1.05, 0.06],
          [x + k * 0.5 + 0.17, top - 0.71, 0.06],
          [x + k * 0.5, top - 0.37, 0.06],
          [x + k * 0.5 - 0.17, top - 0.71, 0.06],
        ]);
  }
}

export const corbettHall = campus({
  id: 'uofa-corbett-hall',
  name: 'Corbett Hall',
  at: [-2158, 2941],
  base: 73.1,
  radius: 56,
  height: 17,
  replaces: [214118],
  stop: [
    box(-2181, -2129.6, 2898.6, 2919),
    box(-2180.6, -2128.8, 2962, 2979.4),
    box(-2151.9, -2126.2, 2919, 2962),
    box(-2190.2, -2151.9, 2930.9, 2950.5),
  ],
  build(out, lod) {
    const wings = [
      [
        [-2129.63, 2898.54],
        [-2181.09, 2898.77],
        [-2181, 2919.1],
        [-2151.95, 2918.96],
        [-2151.9, 2930.9],
        [-2131.1, 2930.9],
        [-2131.19, 2910.99],
        [-2129.58, 2910.98],
      ],
      [
        [-2131.1, 2948],
        [-2153.83, 2948],
        [-2153.78, 2961.98],
        [-2180.62, 2962.1],
        [-2180.53, 2983.6],
        [-2171.87, 2983.57],
        [-2171.88, 2979.47],
        [-2128.81, 2979.24],
        [-2128.87, 2967.5],
        [-2131.05, 2967.5],
      ],
    ];
    for (const ring of wings) {
      sides(out, ring, (wall, length, i, a, b) => {
        const east = b[1] < a[1] && Math.abs(a[0] - b[0]) < 1;
        side(wall, length, 86.3, {
          x1: a[1] > 2975 && b[1] > 2975 && length > 20 ? length - 6 : length,
          screens: east || (a[1] > 2975 && b[1] > 2975) || a[1] < 2900,
        });
      });
      roof(out.use(brick), ring, 85.05, { parapet: 1.2 });
    }
    const back = [
      [-2151, 2930.94],
      [-2173.83, 2930.94],
      [-2173.86, 2924.37],
      [-2190.02, 2924.45],
      [-2190.21, 2954],
      [-2166.52, 2953.89],
      [-2166.53, 2950.53],
      [-2151, 2950.5],
    ];
    sides(out, back, (wall, length) => side(wall, length, 85.6, { screens: false }));
    roof(out.use(brick), back, 84.6, { parapet: 0.95 });
    const bay = [
      [-2190, 2932.4],
      [-2193.78, 2932.4],
      [-2193.78, 2945.5],
      [-2190, 2945.5],
    ];
    sides(out, bay, (wall, length) => side(wall, length, 85.4, { screens: false, lights: 3, w: 2.8 }));
    roof(out.use(brick), bay, 85, { parapet: 0.35 });
    const front = box(-2146.5, -2126.2, 2924.5, 2953.6);
    sides(out, front, (wall, length, i) => {
      if (i !== 1) return side(wall, length, 87.2, { screens: false, x0: 14, x1: length });
      const [p, q] = [5.6, length - 5.6];
      side(wall, length, 87.2, { bay: 3.55, w: 2.55, lights: 3, x0: p, x1: q });
      for (const [a, b] of [
        [0, p - 0.5],
        [q + 0.5, length],
      ]) {
        const x = (a + b) / 2;
        const pav = wall.at(0, 0, 0.55);
        flat(pav.use(brick), a, b, 72.4, 88);
        for (const [s, xx] of [
          [1, b],
          [-1, a],
        ])
          pav.use(brick).face(
            s > 0
              ? [
                  [xx, 72.4, 0],
                  [xx, 72.4, -0.6],
                  [xx, 88, -0.6],
                  [xx, 88, 0],
                ]
              : [
                  [xx, 72.4, -0.6],
                  [xx, 72.4, 0],
                  [xx, 88, 0],
                  [xx, 88, -0.6],
                ],
          );
        pav.use(trim).box(x, 87.9, -0.5, b - a + 0.2, 0.2, 1.4);
        flat(pav.use(trim), x - 1.75, x + 1.75, 72.4, 84.3, 0.05);
        flat(pav.use(trim), a, b, 85.2, 85.9, 0.2);
        light(pav.at(0, 0, 0.05), x, 81, 1.9, 2.4, 2);
        const arch = Array.from({ length: 9 }, (_, k) => [
          x + 0.95 * Math.cos((Math.PI * k) / 8),
          78.4 + 0.95 * Math.sin((Math.PI * k) / 8),
          0.09,
        ]);
        pav.use(green).face([[x - 0.95, 76, 0.09], [x + 0.95, 76, 0.09], ...arch]);
        if (lod < 2) {
          flat(pav.use(trim), x - 1.3, x + 1.3, 86.05, 86.95, 0.05);
          if (lod === 0)
            for (let k = -2; k <= 2; k++)
              pav.use(hole).face([
                [x + k * 0.5, 86.1, 0.07],
                [x + k * 0.5 + 0.17, 86.5, 0.07],
                [x + k * 0.5, 86.9, 0.07],
                [x + k * 0.5 - 0.17, 86.5, 0.07],
              ]);
          pane(pav, x - 0.8, x + 0.8, 76.05, 78.3, 0.8, glass, { z: 0.11, frame: lod ? undefined : green });
          pav.use(trim).box(x, 79.8, 0.2, 3.9, 0.35, 0.5, ['back']);
        }
        const s = a === 0 ? 1 : -1;
        pav.use(stone).box(x, 72.4, 1.7, b - a, 3.6, 3.4, ['bottom', 'back']);
        const foot = s > 0 ? b : a;
        const m = lod === 0 ? 14 : 3;
        for (let k = 0; k < m; k++) {
          const h = 2.9 * (1 - (k + 1) / (m + 1));
          pav.use(stone).box(foot + s * (k + 0.5) * (4.4 / m), 72.4, 1.5, 4.4 / m, 0.7 + h, 2.2, ['bottom', 'back']);
        }
        const [u, v] = [foot, foot + s * 4.6];
        const ramp = [
          [u, 72.4],
          [v, 72.4],
          [v, 73.9],
          [u, 77],
        ];
        for (const z of [2.6, 3.1])
          pav
            .use(stone)
            .face(s > 0 === z > 3 ? ramp.map(([xx, y]) => [xx, y, z]) : ramp.map(([xx, y]) => [xx, y, z]).reverse());
        pav.use(trim).face(
          s > 0
            ? [
                [u, 77, 3.15],
                [v, 73.9, 3.15],
                [v, 73.9, 2.55],
                [u, 77, 2.55],
              ]
            : [
                [v, 73.9, 3.15],
                [u, 77, 3.15],
                [u, 77, 2.55],
                [v, 73.9, 2.55],
              ],
        );
        pav.use(stone).box(v + s * 0.35, 72.4, 2.85, 0.7, 1.6, 0.8, ['bottom']);
      }
      if (lod < 2) flat(wall.use(trim), length / 2 - 1.35, length / 2 + 1.35, 86, 87.1, 0.07);
      if (lod < 2)
        flat(
          wall.use({ surface: 'panel.stone', tint: [96, 100, 108] }),
          length / 2 - 1.1,
          length / 2 + 1.1,
          86.15,
          86.98,
          0.09,
        );
    });
    roof(out.use(brick), front, 86, { parapet: 1.2 });
    sides(out, box(-2146.6, -2138.8, 2932, 2948.2), (wall, length) => flat(wall.use(brick), 0, length, 85, 88.2));
    roof(out.use(brick), box(-2146.6, -2138.8, 2932, 2948.2), 87.9, { parapet: 0.3 });
    pots(out, -2126.3, 2953, 88.1, -0.9, -0.9);
    pots(out, -2126.3, 2925.1, 88.1, -0.9, 0.9);
    pots(out, -2126.3, 2949.2, 88.1, -0.9, 0.8);
    pots(out, -2126.3, 2928.9, 88.1, -0.9, -0.8);
    pots(out, -2129.2, 2978.8, 86.3, -0.9, -0.9);
    pots(out, -2130, 2899, 86.3, -0.9, 0.9);
    pots(out, -2180.6, 2899.2, 86.3, 0.9, 0.9);
    pots(out, -2180.2, 2983.2, 86.3, 0.9, -0.9);
  },
});
