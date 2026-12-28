// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark } from '../whyte/street-kit.ts';

const survey = {
  id: 148669,
  name: 'The Pearl',
  key: 'the-pearl',
  at: [-2497.5, 432.1],
  ground: 66.4,
  top: 193.3,
  ring: [
    [-2511.47, 447.15],
    [-2482.59, 446.72],
    [-2482.6, 443.45],
    [-2470.62, 443.34],
    [-2470.72, 417.05],
    [-2522.59, 417.83],
    [-2522.54, 420.14],
    [-2523.26, 420.38],
    [-2523.21, 422.57],
    [-2522.48, 422.59],
    [-2522.47, 430.76],
    [-2523.69, 431.51],
    [-2523.58, 434.03],
    [-2522.37, 433.94],
    [-2522.53, 449.79],
    [-2511.47, 449.74],
  ],
};
const tower = [
  [-2513.8, 432.1],
  [-2515, 435.5],
  [-2512.1, 441.3],
  [-2505.5, 444.65],
  [-2497.1, 445.07],
  [-2489.2, 441.71],
  [-2486, 436.9],
  [-2486.11, 431.53],
  [-2491.07, 427.21],
  [-2498.49, 424.97],
  [-2507.81, 426.55],
];

const brown = finish('stone.granite', [121, 98, 86]);
const white = finish('concrete.precast', [215, 215, 204]);
const blue = finish('paint.gloss', [91, 128, 147], 0.17);
const frame = finish('steel.painted', [102, 133, 142], 0.18);
const glass = { tint: [110, 157, 174], mirror: 0.39, room: 'apartment' };

export const pearl = streetLandmark(survey, (out) => {
  bandedTier(out, survey.ring, 65.9, 78.55, {
    wall: brown,
    glazing: blue,
    frame,
    glass,
    floor: 4.08,
    glassShare: 0.53,
  });
  sides(out, tower, (wall, length, i) => {
    const bottom = 78.43;
    const top = 189.45;
    const floors = wall.lod === 2 ? 8 : 34;
    const step = (top - bottom) / floors;
    const edge = Math.min(0.22, length * 0.1);
    for (let k = 0; k < floors; k++) {
      const y = bottom + k * step;
      const rail = k % 4 !== 0 && i % 3 !== 2;
      const band = wall.at(0, 0, rail ? 0.4 : 0);
      band.use(white).box(length * 0.5, y, 0.21, length, 0.19, 0.47, ['back']);
      if (wall.lod < 2 && length > 1.35)
        pane(wall, edge, length - edge, y + 0.19, y + step - 0.06, -0.02, {
          n: Math.max(1, Math.round(length / 1.73)),
          frame,
          glass,
        });
      else wall.use(blue).wall(0, length, y + 0.19, y + step, []);
      if (wall.lod === 0 && rail && length > 1.9)
        band.use(blue).face([
          [0.05, y + 0.19, 0.44],
          [length - 0.05, y + 0.19, 0.44],
          [length - 0.05, y + 1.12, 0.44],
          [0.05, y + 1.12, 0.44],
        ]);
    }
  });
  roof(out.use(white), tower, 189.42, { parapet: 0.28 });
  out.use(white).lathe(
    -2498.35,
    189.5,
    435.03,
    [
      [6.82, 0],
      [6.82, 2.74],
      [6.62, 2.92],
      [0, 2.92],
    ],
    out.lod === 0 ? 28 : 14,
  );
  out.use(white).box(-2491.0, 192.14, 435.7, 3.1, 1.16, 2.7);
  if (out.lod < 2) {
    const porch = out.at(-2501.0, 0, 417.48, Math.PI);
    porch.use(frame).box(0, 71.0, 0, 13.6, 0.16, 2.9);
    label(porch, 0, 71.49, 1.47, 7.8, 0.54, 'THE PEARL', { letters: 'geometric' });
  }
});
