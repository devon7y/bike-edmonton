// @ts-nocheck
import { finish, masonry, aperture, shopGlass } from '../whyte/street-kit.ts';

const survey = {
  id: 228563,
  name: 'Canadian Imperial Bank Block',
  key: 'imperial-bank',
  at: [-205.7, 355.4],
  ground: 68.3,
  top: 91.4,
  ring: [
    [-211.38, 345.96],
    [-216.55, 346.02],
    [-216.6, 357.37],
    [-211.13, 357.41],
    [-211.17, 371.74],
    [-197.5, 371.62],
    [-197.91, 340.2],
    [-211.47, 340.21],
  ],
};

const wall = finish('stone.ashlar', [180, 173, 154]);
const trim = finish('stone.rusticated', [174, 166, 147]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const imperialBank = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 74.23, h: 2.48 },
    { y: 77.94, h: 2.19 },
    { y: 81.72, h: 2.16 },
    { y: 84.91, h: 2.21 },
    { y: 88.21, h: 1.9 },
  ],
  edges: {
    4: {
      bays: 4,
      margin: 0.38,
      base: trim,
      piers: [69.0, 75.6],
      bands: [73.76, 77.15, 80.96, 84.22],
      cornice: { tall: 0.89, deep: 0.42, brackets: 0.34 },
      details(face, length, openings) {
        openings.push(aperture(length * 0.49, 68.55, 2.78, 4.45, { head: 'arch', fill: 'doors', glass: shopGlass }));
        for (const x of [length * 0.25, length * 0.74]) {
          face.use(trim).box(x, 79.96, 0.41, 2.63, 0.23, 0.95, ['back']);
          face.use(dark).box(x, 80.87, 0.76, 2.51, 0.07, 0.07, ['back']);
        }
      },
    },
    5: {
      bays: 9,
      margin: 0.75,
      base: trim,
      bands: [73.76, 77.15, 80.96, 84.22],
      cornice: { tall: 0.89, deep: 0.41, brackets: 0.34 },
    },
  },
});
