// @ts-nocheck
import { finish, label, masonry } from './street-kit.ts';

const survey = {
  id: 217208,
  name: 'The Black Dog Freehouse',
  key: 'black-dog',
  at: [-497.3, 2962.6],
  ground: 71.71,
  top: 79.98,
  ring: [
    [-502.72, 2974.35],
    [-493.53, 2974.33],
    [-493.55, 2966.39],
    [-495.66, 2966.4],
    [-495.71, 2947.17],
    [-502.78, 2947.18],
  ],
};

const black = finish('wood.painted', [41, 42, 41], 0.25);
const red = [157, 51, 47];
export const blackDog = masonry(survey, {
  material: black,
  trim: black,
  edges: {
    4: {
      bays: 2,
      stores: [{ name: 'THE BLACK DOG', trim: black, ink: [220, 204, 166] }],
      storeHeight: 2.67,
      cornice: { tall: 0.43, deep: 0.24 },
      details(wall, length) {
        label(wall, length / 2, 76.07, 0.13, 5.85, 0.47, 'FREEHOUSE', { ink: red, letters: 'slab' });
        if (wall.lod < 2) wall.use(black).box(length - 0.48, 75.58, 0.37, 0.19, 1.09, 0.74, ['back']);
      },
    },
  },
  levels: [{ y: 75.42, h: 1.71, w: 1.28, trim: false }],
  cover: 'roof.tar',
});
