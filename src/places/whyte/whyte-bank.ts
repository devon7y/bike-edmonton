// @ts-nocheck
import { finish, masonry, aperture, shopGlass } from './street-kit.ts';

const survey = {
  id: 217171,
  name: 'Former bank on Whyte Avenue',
  key: 'whyte-bank',
  at: [-508.1, 2967.3],
  ground: 71.7,
  top: 79.02,
  ring: [
    [-503.25, 2987.48],
    [-503.14, 2947.2],
    [-513.01, 2947.2],
    [-513.02, 2987.48],
  ],
};

const wall = finish('stone.rusticated', [165, 156, 137]);
const trim = finish('stone.limestone', [190, 182, 166]);
const granite = finish('stone.graniteDark', [55, 56, 55]);
const brick = finish('brick.brown', [126, 78, 63]);
export const whyteBank = masonry(survey, {
  material: wall,
  trim,

  edges: {
    1: {
      bays: 3,
      margin: 0.22,
      base: granite,
      cornice: { tall: 0.54, deep: 0.39 },
      details(face, length, openings) {
        for (const x of [length * 0.2, length * 0.5, length * 0.8])
          openings.push(aperture(x, 71.95, 1.52, 4.07, { fill: 'fixed', glass: shopGlass }));
        for (const x of [0.3, length * 0.34, length * 0.66, length - 0.3])
          face.use(trim).column(x, 72.33, 0.16, 5.71, 0.32, 'doric', true);
      },
    },
    0: { material: brick },
    2: { material: brick },
  },
});
