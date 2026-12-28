// @ts-nocheck
import { finish, masonry } from '../whyte/street-kit.ts';

const survey = {
  id: 241299,
  name: 'Alberta Hotel',
  key: 'alberta-hotel',
  at: [249.1, 279.7],
  ground: 65.9,
  top: 81.82,
  ring: [
    [242.77, 268.31],
    [237.39, 269.45],
    [237.7, 270.99],
    [231.93, 272.2],
    [236.71, 291.63],
    [237.2, 292.42],
    [238.84, 293.24],
    [241.5, 292.66],
    [270.43, 276.97],
    [265.39, 268.42],
    [263.97, 269.17],
    [263.32, 268.22],
    [242.05, 279.64],
    [240.11, 271.83],
    [243.39, 271.17],
  ],
};

const wall = finish('brick.face', [159, 87, 65]);
const trim = finish('stone.limestone', [217, 206, 184]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const albertaHotel = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 71.66, h: 2.16, head: 'arch', w: 1.22 },
    { y: 75.13, h: 2.01, head: 'arch', w: 1.18 },
    { y: 78.58, h: 1.84, head: 'arch', w: 1.13 },
  ],
  edges: {
    7: {
      bays: 9,
      margin: 0.53,
      stores: [{ trim: dark }, { name: 'ALBERTA HOTEL', trim: dark }, { trim: dark }],
      bands: [70.18, 74.04, 77.73],
      cornice: { tall: 0.77, deep: 0.25, brackets: 0.4 },
    },
    8: { bays: 3, margin: 0.19, bands: [74.04, 77.73], cornice: { tall: 0.77, deep: 0.25, brackets: 0.4 } },
    3: { bays: 5, margin: 0.55, bands: [74.04, 77.73], cornice: { tall: 0.65, deep: 0.21 } },
  },
});
