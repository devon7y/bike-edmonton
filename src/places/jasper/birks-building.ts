// @ts-nocheck
import { finish, masonry } from '../whyte/street-kit.ts';

const survey = {
  id: 228528,
  name: 'Birks Building',
  key: 'birks-building',
  at: [-528.1, 350.7],
  ground: 69.3,
  top: 88.19,
  ring: [
    [-540.33, 325.15],
    [-540.27, 370.4],
    [-539.75, 372.04],
    [-537.9, 373.76],
    [-535.52, 374.44],
    [-514.83, 374.18],
    [-514.96, 338.38],
    [-519.14, 338.4],
    [-519.15, 336.08],
    [-518.47, 336.03],
    [-517.94, 335.46],
    [-517.88, 334.48],
    [-518.31, 333.75],
    [-519.49, 333.44],
    [-519.5, 327.86],
    [-523.36, 327.79],
    [-523.38, 325.0],
  ],
};

const wall = finish('brick.brown', [132, 101, 82]);
const trim = finish('stone.limestone', [166, 157, 136]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const birksBuilding = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 74.8, h: 2.15 },
    { y: 78.37, h: 2.13 },
    { y: 81.84, h: 2.07 },
    { y: 85.25, h: 1.94 },
  ],
  edges: {
    0: {
      bays: 11,
      margin: 0.48,
      stores: [{ trim: dark }, { name: 'TZIN', trim: dark }, null, { trim: dark }, null],
      bands: [73.4, 77.74],
      cornice: { tall: 0.9, deep: 0.42, brackets: 0.45 },
      details(face, length) {
        face.use(dark).box(length / 2, 73.26, 0.78, length * 0.96, 0.22, 1.52, ['back']);
      },
    },
    4: {
      bays: 6,
      margin: 0.33,
      stores: [{ trim: dark }, null, { trim: dark }],
      bands: [73.4, 77.74],
      cornice: { tall: 0.9, deep: 0.42, brackets: 0.45 },
    },
    1: { bays: 1 },
    2: { bays: 1 },
    3: { bays: 1 },
  },
});
