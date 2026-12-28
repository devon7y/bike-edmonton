// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, sheet, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241232,
  name: 'Citadel Theatre',
  key: 'citadel-theatre',
  at: [204.3, 136.9],
  ground: 64.83,
  top: 94.35,
  ring: [
    [216.58, 197.33],
    [244.55, 185.71],
    [240.18, 168.57],
    [243.94, 167.61],
    [237.89, 143.91],
    [223.62, 145.64],
    [223.42, 143.95],
    [220.98, 144.25],
    [220.48, 140.14],
    [223.25, 139.8],
    [222.88, 136.77],
    [228.86, 136.05],
    [225.85, 111.31],
    [220.27, 111.98],
    [219.9, 108.9],
    [216.16, 109.36],
    [213.85, 107.95],
    [211.33, 106.95],
    [208.68, 106.38],
    [205.97, 106.25],
    [203.28, 106.58],
    [200.68, 107.35],
    [198.25, 108.54],
    [196.04, 110.12],
    [194.13, 112.04],
    [180.29, 113.73],
    [180.06, 111.76],
    [150.87, 115.32],
    [146.79, 120.38],
    [150.95, 157.13],
    [148.36, 160.74],
    [153.2, 203.52],
    [158.57, 207.91],
    [217.02, 201.29],
  ],
};
const flyTower = [
  [181.99, 191.17],
  [198.88, 189.25],
  [195.96, 163.42],
  [179.07, 165.33],
];
const service = [
  [156.38, 196.08],
  [215.01, 189.44],
  [211.52, 158.64],
  [152.89, 165.28],
];

const brick = finish('brick.brown', [145, 84, 66]);
const frame = finish('steel.painted', [81, 65, 59]);
const warming = finish('panel.metal', [166, 145, 114]);
const skin = finish('paint.gloss', [113, 138, 134]);
const glass = { tint: [152, 173, 152], mirror: 0.2, room: 'lobby' };

export const citadelTheatre = streetLandmark(survey, (out) => {
  const low = 65.05,
    high = 78.61;
  sides(out, survey.ring, (wall, length, i, a, b) => {
    const west = Math.max(a[0], b[0]) < 160;
    const hall = (west || i === 26 || i === 27 || i === 28 || i === 29) && length > 3.75;
    if (!hall) {
      wall.use(brick).wall(0, length, low - 0.44, high, []);
      return;
    }
    if (wall.lod < 2)
      for (const [a, b] of [
        [65.28, 69.91],
        [70.13, 74.48],
        [74.67, 78.37],
      ])
        pane(wall, 0, length, a, b, 0, { n: Math.max(1, Math.ceil(length / 2.03)), m: 3, frame, glass });
    else wall.use(skin).wall(0, length, low, high, []);
    for (const y of [69.91, 74.47, 78.36]) strip(wall.use(brick), 0, length, y, 0.24, 0.19);
  });
  roof(out.use(brick), survey.ring, 78.34, { parapet: 0.29 });
  sides(out, flyTower, (wall, length) => wall.use(warming).wall(0, length, 81.8, 94.2, []));
  roof(out.use(warming), flyTower, 94.1, { parapet: 0.25 });
  out.use(brick).prism(service, 78.37, 81.84, { top: 'roof.gravel' });
  const west = out.at(148.4, 0, 137.15, Math.PI / 2 + 0.108);
  sheet(west, skin, [
    [-27.37, 78.35, 0],
    [26.03, 78.35, 0],
    [24.9, 83.12, -8.22],
    [-27.31, 83.17, -8.22],
  ]);
  if (out.lod < 2) {
    for (let x = -26.82; x < 25.87; x += 1.64)
      west.use(frame).tube(
        [
          [x, 78.39, 0.015],
          [x, 83.16, -8.22],
        ],
        0.06,
        4,
      );
    const street = out.at(160.2, 0, 113.4, Math.PI + 0.115);
    street.use(brick).box(0, 72.6, 0.56, 24.1, 0.67, 3.23);
    label(street, 0, 72.99, 2.19, 22.1, 0.72, 'CITADEL THEATRE', { letters: 'grotesk.wide' });
  }
});
