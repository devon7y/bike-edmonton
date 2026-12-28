// @ts-nocheck

import { aperture, finish, masonry, shopGlass, storefront, strip } from './street-kit.ts';

const survey = {
  id: 214883,
  name: 'Freeman’s Jewellers',
  key: 'freemans-jewellers',
  at: [-1248.6, 2909.0],
  ground: 71.13,
  top: 79.76,
  ring: [
    [-1243.29, 2919.19],
    [-1243.34, 2901.08],
    [-1249.24, 2901.1],
    [-1249.23, 2906.72],
    [-1253.34, 2906.73],
    [-1253.31, 2919.21],
  ],
};

const brick = finish('brick.face', [167, 95, 73], 0.32);
const stone = finish('stone.limestone', [193, 176, 149], 0.28);
const dark = finish('steel.painted', [60, 53, 50], 0.24);
const brass = [224, 202, 150];

export const freemansJewellers = masonry(survey, {
  material: brick,
  trim: stone,
  frame: dark,
  coping: stone,
  parapet: 0.26,
  edges: {
    5: {
      details(wall, length, holes) {
        const base = survey.ground;
        const fascia = base + 3.17;
        storefront(wall, holes, 0.32, length * 0.5 - 0.11, base + 0.05, fascia, {
          name: "FREEMAN'S JEWELLERS",
          trim: dark,
          ink: brass,
        });
        storefront(wall, holes, length * 0.5 + 0.11, length - 0.3, base + 0.05, fascia, { trim: dark });
        for (const x of [length * 0.26, length * 0.74]) {
          holes.push(
            aperture(x, base + 4.73, length * 0.38, 2.4, {
              frame: dark,
              fill: 'fixed',
              panes: [3, 2],
              glass: shopGlass,
              depth: 0.21,
            }),
          );
          strip(wall.use(stone), x - length * 0.2, x + length * 0.2, base + 4.56, 0.17, 0.17);
        }
        strip(wall.use(stone), 0, length, survey.top - 0.57, 0.29, 0.12);
      },
    },
  },
});
