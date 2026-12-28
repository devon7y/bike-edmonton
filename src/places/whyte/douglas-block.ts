// @ts-nocheck
import { finish, masonry, label } from './street-kit.ts';

const survey = {
  id: 217183,
  name: 'Douglas Block',
  key: 'douglas-block',
  at: [-528.2, 2897.5],
  ground: 71.7,
  top: 83.55,
  ring: [
    [-532.42, 2918.02],
    [-523.41, 2917.68],
    [-523.33, 2878.07],
    [-533.4, 2878.1],
    [-533.12, 2906.22],
    [-532.37, 2906.29],
  ],
};

const wall = finish('brick.face', [146, 68, 53]);
const trim = finish('stone.limestone', [211, 201, 184]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const douglasBlock = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 77.07, h: 1.79, head: 'segment' },
    { y: 80.26, h: 1.72 },
  ],
  edges: {
    0: {
      bays: 3,
      stores: [{ name: 'BLACKBYRD MYOOZIK', trim: dark }],
      margin: 0.45,
      bands: [75.57, 79.23],
      cornice: { tall: 0.6, deep: 0.32, brackets: 0.44 },
      details(face, length) {
        if (face.lod < 2) {
          face.use(dark).box(length - 0.62, 75.52, 0.45, 0.16, 1.4, 0.86);
          const blade = face.at(length - 0.54, 0, 0.46, -Math.PI / 2);
          label(blade, 0, 76.22, 0.01, 0.73, 0.29, 'RECORDS', { letters: 'tall.heavy' });
        }
      },
    },
  },
});
