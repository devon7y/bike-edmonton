// @ts-nocheck
import { aperture, finish, label, masonry, shopGlass } from './street-kit.ts';

const survey = {
  id: 217248,
  name: 'Strathcona Hotel',
  key: 'strathcona-hotel',
  at: [-269.1, 2898.1],
  ground: 71.6,
  top: 85.0,
  ring: [
    [-277.8, 2916.34],
    [-261.94, 2916.17],
    [-262.36, 2875.46],
    [-271.95, 2875.56],
    [-271.8, 2889.46],
    [-273.5, 2889.48],
    [-273.48, 2890.89],
    [-276.99, 2890.92],
    [-276.93, 2897.01],
    [-278.0, 2897.03],
  ],
};

const boards = finish('wood.painted', [214, 193, 141]);
const trim = finish('wood.painted', [238, 228, 202]);
const roof = finish('roof.shingle', [100, 81, 65]);
const plinth = finish('brick.brown', [120, 93, 76]);
const darkGreen = finish('wood.painted', [48, 72, 56]);
const levels = [
  { y: 75.62, h: 1.89, w: 1.07, head: 'segment', lintel: true },
  { y: 79.07, h: 1.64, w: 1.04, head: 'segment', lintel: true },
];
const features = {
  levels,
  trim,
  base: plinth,
  cornice: { tall: 0.56, deep: 0.42, brackets: 0.56 },
  bands: [75.34, 78.75],
};

export const strathconaHotel = masonry(
  { ...survey, top: 82.42 },
  {
    material: boards,
    trim,
    parapet: 0.18,
    edges: {
      0: {
        ...features,
        bays: 5,
        stores: [{ name: 'LEOPOLD’S TAVERN', trim: darkGreen }, { trim: darkGreen }],
        details(wall, length) {
          label(wall, length / 2, 78.46, 0.22, length * 0.84, 0.38, 'STRATHCONA HOTEL', { ink: [62, 48, 35] });
        },
      },
      1: {
        ...features,
        bays: 11,
        stores: [{ trim: darkGreen }, { trim: darkGreen }, { trim: darkGreen }, null],
        details(wall, length) {
          label(wall, length * 0.21, 78.44, 0.21, 10.8, 0.44, 'STRATHCONA HOTEL', { ink: [62, 48, 35] });
        },
      },
      2: { ...features, bays: 3 },
    },
    build(out) {
      out
        .at(-267.0, 0, 2895.94, Math.PI / 2)
        .use(roof)
        .roof('hip', 40.7, 10.4, 82.39, 2.49, { over: 0.32 });
      out
        .at(-274.13, 0, 2904.28, Math.PI / 2)
        .use(roof)
        .roof('hip', 23.85, 7.4, 82.32, 1.76, { over: 0.28 });
      for (const z of [2886.67, 2902.75]) {
        const dormer = out.at(-264.05, 0, z, -Math.PI / 2);
        dormer
          .use(boards)
          .wall(-0.94, 0.94, 83.06, 84.21, [aperture(0, 83.28, 0.87, 0.77, { frame: trim, glass: shopGlass })]);
        dormer.use(roof).roof('hip', 1.97, 1.52, 84.17, 0.61, { over: 0.17 });
      }
    },
  },
);
