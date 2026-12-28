// @ts-nocheck
import { finish, masonry } from './street-kit.ts';

const survey = {
  id: 217211,
  name: 'Whyte Avenue at 104 Street',
  key: 'corner-104-west',
  at: [-441.8, 2963.5],
  ground: 71.8,
  top: 80.88,
  ring: [
    [-445.96, 2946.92],
    [-445.73, 2980.49],
    [-437.97, 2980.43],
    [-437.71, 2947.02],
  ],
};

const wall = finish('brick.iron', [115, 60, 49]);
const trim = finish('stone.limestone', [215, 208, 189]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const corner104West = masonry(survey, {
  material: wall,
  trim,
  levels: [{ y: 76.65, h: 2.28, lintel: true }],
  edges: {
    3: {
      bays: 3,
      margin: 0.42,
      stores: [{ name: 'SPADE’S', trim: dark }],
      storeHeight: 3.31,
      bands: [76.18],
      cornice: { tall: 0.53, deep: 0.34, brackets: 0.48 },
    },
    2: {
      bays: 8,
      margin: 0.45,
      stores: [{ trim: dark }, null, { trim: dark }],
      storeHeight: 3.28,
      bands: [76.19, 78.3],
      cornice: { tall: 0.53, deep: 0.33, brackets: 0.48 },
    },
  },
});
