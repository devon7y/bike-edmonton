// @ts-nocheck
import { finish, masonry, label } from './street-kit.ts';

const survey = {
  id: 217206,
  name: 'Tipton Block',
  key: 'tipton-block',
  at: [-387.7, 2962.8],
  ground: 71.9,
  top: 84.65,
  ring: [
    [-378.05, 2978.49],
    [-377.87, 2947.17],
    [-397.4, 2947.31],
    [-397.42, 2978.32],
  ],
};

const wall = finish('brick.face', [151, 71, 57]);
const trim = finish('stone.limestone', [215, 207, 188]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const tiptonBlock = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 77.03, h: 2.26, lintel: true },
    { y: 80.37, h: 2.02, head: 'segment', lintel: true },
  ],
  edges: {
    1: {
      bays: 6,
      margin: 0.36,
      stores: [{ trim: dark }, { name: 'BLOCK 1912', trim: dark }, null],
      storeHeight: 3.2,
      bands: [75.89, 80.61],
      cornice: { tall: 0.72, deep: 0.39, brackets: 0.49 },
      details(face, length) {
        label(face, length / 2, 83.67, 0.028, 5, 0.44, 'TIPTON BLOCK', { ink: [224, 216, 188] });
      },
    },
    0: { bays: 7, margin: 0.6, bands: [75.88], cornice: { tall: 0.66, deep: 0.24 } },
  },
});
