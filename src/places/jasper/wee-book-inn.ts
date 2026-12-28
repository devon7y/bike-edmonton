// @ts-nocheck
import { finish, masonry } from '../whyte/street-kit.ts';

const survey = {
  id: 228534,
  name: 'Wee Book Inn',
  key: 'wee-book-inn',
  at: [-502.9, 352.4],
  ground: 69.4,
  top: 80.74,
  ring: [
    [-515.04, 332.79],
    [-514.83, 374.18],
    [-491.13, 374.22],
    [-491.45, 328.71],
    [-497.16, 328.7],
    [-497.16, 330.12],
    [-507.34, 330.32],
    [-507.3, 332.84],
  ],
};

const wall = finish('terracotta', [190, 185, 172]);
const trim = finish('stone.limestone', [204, 193, 172]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);
const green = finish('wood.painted', [63, 79, 68]);
export const weeBookInn = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 74.44, h: 2.05, w: 1.28, head: 'segment' },
    { y: 77.69, h: 1.95, w: 1.09, lintel: true },
  ],
  edges: {
    1: {
      bays: 6,
      margin: 0.63,
      stores: [{ trim: dark }, { name: 'WEE BOOK INN', trim: green }],
      storeHeight: 3.43,
      piers: [70.0, 79.24],
      bands: [73.68, 77.32],
      cornice: { tall: 0.73, deep: 0.38, brackets: 0.38 },
    },
  },
});
