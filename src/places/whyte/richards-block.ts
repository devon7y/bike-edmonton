// @ts-nocheck
import { finish, masonry, strip } from './street-kit.ts';

const survey = {
  id: 217187,
  name: 'Richards Block',
  key: 'richards-block',
  at: [-488.6, 2897.7],
  ground: 71.8,
  top: 84.2,
  ring: [
    [-493.66, 2917.51],
    [-483.0, 2917.21],
    [-484.02, 2876.99],
    [-493.28, 2877.07],
    [-493.88, 2896.49],
  ],
};

const wall = finish('brick.iron', [113, 64, 54]);
const trim = finish('stone.rusticated', [166, 145, 116]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const richardsBlock = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 77.15, h: 1.85 },
    { y: 80.63, h: 1.83, head: 'segment' },
  ],
  edges: {
    0: {
      bays: 3,
      margin: 0.32,
      stores: [{ name: 'ROCKET FIZZ', trim: dark }, { trim: dark }],
      bands: [75.95, 79.45],
      cornice: { tall: 0.76, deep: 0.3, brackets: 0.45 },
    },
    1: {
      bays: 8,
      margin: 2.15,
      bands: [75.93],
      cornice: { tall: 0.68, deep: 0.24 },
      details(face, length) {
        strip(face.use(finish('brick.painted', [125, 93, 75])), length * 0.29, length * 0.7, 78.91, 2.1, 0.018);
      },
    },
  },
});
