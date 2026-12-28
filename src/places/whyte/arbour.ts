// @ts-nocheck
import { finish, masonry } from './street-kit.ts';

const survey = {
  id: 217209,
  name: 'Arbour on Whyte',
  key: 'arbour',
  at: [-488.8, 2960.0],
  ground: 71.7,
  top: 77.04,
  ring: [
    [-482.9, 2974.43],
    [-482.86, 2947.22],
    [-495.47, 2947.21],
    [-495.5, 2966.24],
    [-492.29, 2966.24],
    [-492.31, 2974.42],
  ],
};

const wall = finish('brick.iron', [115, 62, 51]);
const trim = finish('wood.painted', [164, 133, 99]);
const fascia = finish('wood.painted', [208, 188, 151]);
export const arbour = masonry(survey, {
  material: wall,
  trim,

  edges: {
    1: {
      stores: [{ name: 'ARBOUR', trim: fascia, ink: [66, 45, 33] }],
      storeHeight: 2.71,
      bays: 4,
      piers: [71.83, 75.77],
      bands: [75.51],
      cornice: { tall: 0.52, deep: 0.37, brackets: 0.36 },
    },
  },
});
