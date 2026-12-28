// @ts-nocheck
import { finish, masonry, label } from './street-kit.ts';

const survey = {
  id: 217262,
  name: 'Roots on Whyte',
  key: 'roots-on-whyte',
  at: [-144.1, 2964.5],
  ground: 71.6,
  top: 84.18,
  ring: [
    [-126.71, 2945.77],
    [-158.19, 2946.07],
    [-160.06, 2946.34],
    [-161.84, 2947.49],
    [-162.63, 2948.67],
    [-163.01, 2950.71],
    [-158.73, 2985.31],
    [-142.4, 2985.1],
    [-142.49, 2982.18],
    [-126.36, 2982.18],
  ],
};

const wall = finish('brick.face', [156, 82, 65]);
const trim = finish('stone.limestone', [222, 209, 180]);
const green = finish('wood.painted', [62, 82, 69]);
export const rootsOnWhyte = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 76.31, h: 2.19, w: 1.62 },
    { y: 79.94, h: 1.94, w: 1.58, lintel: true },
  ],
  edges: {
    0: {
      bays: 7,
      margin: 0.65,
      stores: [null, { name: 'BLUSH LANE', trim: green }, { name: 'UNDER THE HIGH WHEEL', trim: green }],
      bands: [75.72, 79.38],
      cornice: { tall: 0.57, deep: 0.28 },
      details(face, length) {
        label(face, length * 0.27, 75.47, 0.18, 9.3, 0.52, 'ROOTS ON WHYTE', { ink: [75, 67, 52] });
      },
    },
    1: { bays: 1, bands: [75.72, 79.38] },
    2: { bays: 1, bands: [75.72, 79.38] },
    3: { bays: 1, bands: [75.72, 79.38] },
    4: { bays: 1, bands: [75.72, 79.38] },
    5: {
      bays: 8,
      margin: 0.95,
      stores: [{ trim: green }, null, { trim: green }],
      bands: [75.72, 79.38],
      cornice: { tall: 0.57, deep: 0.28 },
    },
  },
});
