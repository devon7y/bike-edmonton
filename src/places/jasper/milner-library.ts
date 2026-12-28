// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark } from '../whyte/street-kit.ts';

const survey = {
  id: 241268,
  name: 'Stanley A. Milner Library',
  key: 'milner-library',
  at: [67.9, 169.6],
  ground: 65.35,
  top: 92.44,
  ring: [
    [117.42, 128.11],
    [34.99, 129.46],
    [42.16, 191.75],
    [43.59, 192.44],
    [45.35, 192.37],
    [123.85, 183.55],
  ],
};
const upper = [
  [50.15, 156.94],
  [52.39, 176.81],
  [54.82, 180.57],
  [112.46, 174.09],
  [109.99, 143.17],
  [107.67, 140.41],
  [89.33, 138.45],
  [46.6, 143.25],
  [46.61, 152.31],
];
const middle = [
  [40.52, 133.87],
  [41.75, 144.8],
  [44.96, 155.51],
  [49.49, 160.03],
  [50.51, 178.03],
  [52.94, 181.78],
  [113.56, 174.97],
  [117.76, 176.51],
  [122.73, 175.95],
  [121.84, 168.0],
  [113.89, 168.9],
  [111.54, 148.03],
  [113.63, 139.74],
  [112.08, 134.89],
  [70.55, 132.51],
  [66.47, 131.96],
  [65.14, 129.09],
  [64.3, 128.98],
  [55.96, 129.12],
  [45.15, 130.33],
  [44.38, 132.43],
];

const plate = finish('panel.metal', [165, 174, 180], 0.18);
const fold = finish('panel.metal', [146, 164, 178], 0.15);
const shaded = finish('panel.metal', [127, 146, 162], 0.2);
const frame = finish('steel.painted', [63, 82, 90], 0.17);
const window = finish('paint.gloss', [85, 115, 132], 0.13);
const glass = { tint: [123, 155, 168], mirror: 0.32, room: 'library' };

function loft(out, ring, low, high, upper = false) {
  sides(out, ring, (wall, length, index) => {
    if (length < 2.2) {
      wall.use(plate).wall(0, length, low, high, []);
      return;
    }
    const corner = index % 2 === 0;
    for (const [i, ratio] of [0.2, 0.55, 0.83].entries()) {
      const y = low + (high - low) * ratio;
      const next = low + (high - low) * [0.55, 0.83, 1][i];
      const h = Math.min(1.31, (next - y) * 0.48);
      wall.use(i % 2 ? fold : plate).wall(0, length, y + h, next, []);
      if (wall.lod < 2)
        pane(wall, 0, length, y, y + h, -0.05, { n: Math.max(1, Math.round(length / 2.9)), frame, glass });
      else wall.use(window).wall(0, length, y, y + h, []);
    }
    wall.use(upper && corner ? fold : plate).wall(0, length, low, low + (high - low) * 0.2, []);
  });
  roof(out.use(plate), ring, high - 0.18, { parapet: 0.18 });
}

export const milnerLibrary = streetLandmark(survey, (out) => {
  const y0 = 65.14,
    y1 = 76.39;
  sides(out, survey.ring, (wall, length, i) => {
    const projection = i < 3 ? 0.85 : 0.21;
    const yA = 70.34 + (i % 2) * 1.35,
      yB = 71.81 - (i % 2) * 1.35;
    const x = length * (i % 2 ? 0.32 : 0.72);
    if (wall.lod < 2)
      pane(wall, 0, length, 66.03, 75.3, -0.025, { n: Math.max(1, Math.round(length / 2.79)), m: 4, frame, glass });
    else wall.use(window).wall(0, length, 66.02, 75.35, []);
    wall.use(shaded).wall(0, length, y0, 66.05, []);
    wall.use(fold).face([
      [0, 71.67, 0.12],
      [x, 69.96, projection],
      [length, 73.18, 0.12],
      [length, y1, 0.12],
      [0, y1, 0.12],
    ]);
    wall.use(plate).face([
      [0, yA, 0.14],
      [x, 68.36, projection],
      [length, yB, 0.14],
      [x, 69.96, projection],
    ]);
    if (wall.lod < 2)
      wall.use(frame).tube(
        [
          [0, yA, 0.16],
          [x, 68.36, projection + 0.015],
          [length, yB, 0.16],
        ],
        0.057,
        4,
      );
  });
  loft(out, middle, 76.18, 85.22);
  loft(out, upper, 85.1, 92.44, true);
  if (out.lod < 2) {
    const entry = out.at(78.6, 0, 128.18, Math.PI - 0.009);
    entry.use(frame).box(0, 69.19, 0.87, 21.42, 0.32, 2.15);
    label(entry, 0, 69.79, 1.97, 18.71, 0.57, 'STANLEY A. MILNER LIBRARY', { letters: 'grotesk.wide' });
  }
});
