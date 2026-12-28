// @ts-nocheck
import { finish, masonry, aperture, windowHead, shopGlass } from './street-kit.ts';

const survey = {
  id: 216970,
  name: 'Plaza 82',
  key: 'plaza-82',
  at: [-644.1, 2899.4],
  ground: 71.1,
  top: 85.65,
  ring: [
    [-664.41, 2919.41],
    [-628.23, 2919.08],
    [-623.63, 2914.83],
    [-623.54, 2878.8],
    [-627.86, 2878.84],
    [-627.83, 2879.78],
    [-664.32, 2879.89],
  ],
};

const wall = finish('brick.face', [150, 77, 61]);
const trim = finish('stone.limestone', [211, 192, 160]);
const burgundy = finish('panel.metal', [105, 63, 61]);
const stone = finish('stone.ashlar', [200, 180, 148]);
export const plaza82 = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 76.12, h: 2.1, w: 1.6, head: 'arch' },
    { y: 80.13, h: 2.03, w: 1.7, head: 'arch' },
  ],
  edges: {
    0: {
      bays: 7,
      margin: 0.55,
      stores: [{ trim: burgundy }, { name: 'WINNERS', trim: burgundy }, { trim: burgundy }],
      bands: [75.44, 78.02],
      cornice: { tall: 0.58, deep: 0.21 },
    },
    1: {
      bays: 1,
      material: stone,
      trim,
      details(face, length, openings) {
        openings.push(aperture(length / 2, 71.58, 3.63, 6.75, { head: 'arch', fill: 'doors', glass: shopGlass }));
        windowHead(face, trim, length / 2, 76.515, 1.815, 1.815, 0.24);
      },
    },
    2: {
      bays: 7,
      margin: 0.81,
      stores: [null, { trim: burgundy }, null],
      bands: [75.44, 78.02],
      cornice: { tall: 0.58, deep: 0.21 },
    },
  },
  build(out) {
    const gable = out.at(-644.7, 0, 2898.43);
    gable.use(finish('roof.shingle', [97, 88, 80])).roof('gable', 22.3, 13.5, 85.31, 3.79, { over: 0.18, ends: wall });
  },
});
