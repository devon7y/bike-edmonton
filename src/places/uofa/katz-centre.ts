// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { bays, blue, box, buff, flat, louvre, mullion, pane, silver, soffit, squares, stone } from './south-kit.ts';

const ground = 73.5;
const line = { surface: 'brick.painted', tint: [150, 134, 116], wear: 0.2 };
const top = 105.4;

const lines = (wall, x0, x1) => {
  if (wall.lod < 2) for (const y of [79.3, 84.2, 92.8, 101.4]) flat(wall.use(line), x0, x1, y, y + 0.35, 0.03);
};
const small = [80.6, 84.9, 89.2, 93.5, 97.8, 102.1];

function shield(wall, x0, x1) {
  const bend = [
    [0.3, 80.4],
    [1.5, 84],
    [2.5, 89],
    [2.9, 95],
    [2.5, 101],
    [1.5, 106.6],
  ];
  const skin = wall.use(silver);
  for (let i = 0; i + 1 < bend.length; i++) {
    const [[d, y], [d2, y2]] = [bend[i], bend[i + 1]];
    skin.face([
      [x0 + 1.4, y, d],
      [x1, y, d],
      [x1, y2, d2],
      [x0 + 1.4, y2, d2],
    ]);
    skin.face([
      [x1, y, d],
      [x1, y, -1],
      [x1, y2, -1],
      [x1, y2, d2],
    ]);
    skin.face([
      [x0 + 1.4, y, -1],
      [x0 + 1.4, y, d],
      [x0 + 1.4, y2, d2],
      [x0 + 1.4, y2, -1],
    ]);
  }
  skin.face([
    [x0 + 1.4, 106.6, 1.5],
    [x1, 106.6, 1.5],
    [x1, 106.6, -1],
    [x0 + 1.4, 106.6, -1],
  ]);
  skin.face([
    [x0 + 1.4, 80.4, -1],
    [x1, 80.4, -1],
    [x1, 80.4, 0.3],
    [x0 + 1.4, 80.4, 0.3],
  ]);
  pane(
    wall,
    x0,
    x0 + 1.4,
    ground + 1,
    104,
    1.4,
    { ...blue, tint: [54, 62, 76] },
    { z: 0.02, frame: mullion, bars: wall.lod ? [] : [78, 82, 86, 90, 94, 98, 102] },
  );
  if (wall.lod === 0) {
    const ink = wall.use({ surface: 'panel.metal', tint: [140, 146, 154] });
    for (let i = 1; i + 1 < bend.length; i++)
      flat(ink, x0 + 1.4, x1, bend[i][1] - 0.03, bend[i][1] + 0.03, bend[i][0] + 0.02);
    for (let k = 1; k < 4; k++) {
      const x = x0 + 1.4 + ((x1 - x0 - 1.4) * k) / 4;
      for (let i = 0; i + 1 < bend.length; i++)
        ink.face([
          [x - 0.03, bend[i][1], bend[i][0] + 0.02],
          [x + 0.03, bend[i][1], bend[i][0] + 0.02],
          [x + 0.03, bend[i + 1][1], bend[i + 1][0] + 0.02],
          [x - 0.03, bend[i + 1][1], bend[i + 1][0] + 0.02],
        ]);
    }
  }
}

function base(wall, x0, x1, n) {
  const step = (x1 - x0) / n;
  flat(wall.use(stone), x0, x1, ground, 84.2);
  for (let i = 0; i < n; i++) {
    const x = x0 + step * i;
    squares(
      wall,
      [0.2, 0.5, 0.8].map((t) => x + step * t),
      [80.7],
      1.3,
      1.6,
    );
    pane(wall, x + 1.2, x + step - 1.2, 74.6, 78.4, 1.7, blue, { z: 0.02, frame: mullion, bars: [77.2] });
  }
  if (wall.lod < 2) flat(wall.use(silver), x0, x1, 78.9, 79.4, 0.12);
}

export const katzCentre = campus({
  id: 'uofa-katz',
  name: 'Katz Group Centre for Pharmacy and Health Research',
  at: [-2205, 2460],
  base: 74,
  radius: 74,
  height: 50,
  replaces: [227237],
  stop: [
    [
      [-2251.45, 2490],
      [-2171, 2490],
      [-2171, 2469.4],
      [-2164.7, 2469.4],
      [-2164.7, 2430.7],
      [-2251.45, 2430.7],
      [-2251.4, 2440],
      [-2264.6, 2440],
      [-2264.5, 2469.7],
      [-2261.3, 2485.3],
    ],
  ],
  build(out, lod) {
    sides(out, box(-2251.45, -2164.8, 2430.7, 2441), (wall, length, i) => {
      if (i === 2) {
        flat(wall.use(buff), 0, 9.3, ground, top);
        lines(wall, 0, 9.3);
        squares(wall, [1.6, 4.6, 7.6], [75.2, ...small]);
        flat(wall.use(buff), 9.3, 19.8, ground, top);
        shield(wall, 9.3, 19.8);
        pane(
          wall,
          10.2,
          19.4,
          74,
          79.6,
          1.5,
          { ...blue, tint: [60, 72, 90] },
          { z: 0.03, frame: mullion, bars: [77.4] },
        );
        base(wall, 19.8, length, 7);
        bays(wall, 19.8, length, 84.2, 103.6, 7, 5);
        flat(wall.use(buff), 19.8, length, 103.6, top);
        if (lod < 2) flat(wall.use(silver), 0, length, top - 0.25, top, 0.12);
        const door = wall.at(23.6, 0, 0.35);
        door.use(silver).box(0, 78.7, 0.45, 9.6, 0.95, 1.4, ['back']);
        pane(
          door,
          -2.4,
          2.4,
          ground,
          77,
          1.2,
          { tint: [150, 160, 160] },
          { z: -0.28, frame: { surface: 'paint.gloss', tint: [230, 230, 226] }, bars: [76] },
        );
        door
          .upTo(1)
          ?.sign(0, 79.17, 1.17, 8.8, 0.5, {
            text: 'KATZ GROUP CENTRE FOR PHARMACY AND HEALTH RESEARCH',
            board: null,
            ink: [70, 74, 80],
          });
      } else if (i === 1) {
        flat(wall.use(buff), 0, length, ground, top);
        lines(wall, 0, length);
        squares(wall, [length - 5.2, length - 2], [75.2, ...small]);
      } else {
        flat(wall.use(buff), 0, length, ground, top);
        if (lod < 2) for (const y of [79, 83.5, 88, 92.5, 97, 101.5]) flat(wall.use(line), 0, length, y, y + 0.2, 0.02);
      }
    });
    roof(out.use(buff), box(-2251.45, -2164.8, 2430.7, 2441), top - 0.4, { parapet: 0.4 });
    const body = (ring, y1, rows) => {
      sides(out, ring, (wall, length, i) => {
        flat(wall.use(buff), 0, length, ground, y1);
        lines(wall, 0, length);
        if (i === 2 && y1 > 115) return;
        const n = Math.max(1, Math.round(length / 4.2));
        squares(
          wall,
          Array.from({ length: n }, (_, k) => ((k + 0.5) * length) / n),
          rows,
        );
        const m = Math.max(1, Math.round(length / 9));
        for (let k = 0; k < m; k++)
          louvre(wall, (length * k) / m + 0.8, (length * (k + 1)) / m - 0.8, y1 - 4.2, y1 - 1.2);
      });
      roof(out.use(buff), ring, y1 - 0.5, { parapet: 0.5 });
    };
    body(box(-2264.55, -2164.8, 2440.4, 2469.6), 113.2, small);
    body(box(-2261.4, -2171.2, 2468, 2490), 118.4, small);
    house(out.use(buff), box(-2188.6, -2174.4, 2445, 2454), 113, 119.6, 'roof.gravel');
    sides(out, box(-2188.6, -2174.4, 2445, 2454), (wall, length) =>
      louvre(wall, length * 0.35, length * 0.85, 115, 118.4),
    );
    house(out.use(silver), box(-2228.6, -2197.6, 2442.7, 2446.9), 113, 117.7, 'roof.gravel');
    for (const [x0, x1] of [
      [-2249.6, -2242.7],
      [-2226.2, -2210.7],
      [-2196, -2184],
    ])
      house(out.use(silver), box(x0, x1, 2482.4, 2489.5), 118, 121.6, 'roof.gravel');
    sides(out, box(-2164.8, -2140.7, 2438.3, 2451), (wall, length) => {
      flat(wall.use(silver), 0, length, 79.6, 106);
      if (length < 20) return;
      const x1 = length - 3.6;
      for (let f = 0; f < 6; f++) {
        const y = 81 + f * 4.05;
        pane(
          wall,
          0.5,
          x1 - 0.6,
          y,
          y + 3.3,
          2.2,
          f ? { tint: [130, 158, 186], mirror: 0.5 } : { tint: [50, 56, 64] },
          { z: 0.02, frame: mullion, bars: [y + 1.2, y + 2.1] },
        );
        pane(wall, x1 + 0.7, x1 + 2.6, y + 0.2, y + 2.9, 2, blue, { z: 0.02, frame: mullion, bars: [y + 1.4] });
      }
    });
    roof(out.use(silver), box(-2164.8, -2140.7, 2438.3, 2451), 105.8, { parapet: 0.4 });
    soffit(out.use(silver), box(-2164.8, -2140.7, 2438.3, 2451), 79.6);
    if (lod < 2)
      for (const x of [-2160.5, -2145])
        for (const z of [2440.6, 2448.6]) out.use(stone).box(x, ground, z, 2.6, 6.2, 1.6, ['top', 'bottom']);
  },
});
