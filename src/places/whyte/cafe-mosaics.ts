// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 214876,
  name: 'Cafe Mosaics',
  key: 'cafe-mosaics',
  at: [-1317.8, 2910.7],
  ground: 71.67,
  top: 80.3,
  ring: [
    [-1313.07, 2919.73],
    [-1313.11, 2901.62],
    [-1322.52, 2901.64],
    [-1322.47, 2919.75],
  ],
};

const stucco = finish('stucco', [221, 213, 197], 0.28);
const brick = finish('brick.face', [155, 99, 77], 0.32);
const dark = finish('steel.painted', [54, 55, 49], 0.23);
const wood = finish('wood.painted', [122, 99, 69], 0.24);
const colours = [
  [229, 211, 169],
  [132, 168, 170],
  [221, 163, 154],
  [172, 184, 140],
  [191, 96, 95],
  [212, 202, 134],
  [218, 211, 188],
  [119, 146, 166],
  [172, 177, 123],
  [225, 218, 184],
  [201, 133, 103],
];

export const cafeMosaics = masonry(survey, {
  material: brick,
  parapet: 0.25,
  coping: stucco,
  edges: {
    3: {
      material: stucco,
      trim: wood,
      details(wall, length, holes) {
        const base = survey.ground;
        const inset = 0.24;
        const centres = [0.22, 0.49, 0.79].map((x) => x * length);
        holes.push(
          aperture(centres[0], base + 0.54, length * 0.32, 2.83, {
            frame: dark,
            fill: 'fixed',
            panes: [2, 2],
            glass: shopGlass,
            depth: inset,
          }),
        );
        holes.push(
          aperture(centres[1], base + 0.13, 1.33, 3.24, { frame: dark, fill: 'doors', glass: shopGlass, depth: inset }),
        );
        holes.push(
          aperture(centres[2], base + 0.54, length * 0.34, 2.83, {
            frame: dark,
            fill: 'fixed',
            panes: [2, 2],
            glass: shopGlass,
            depth: inset,
          }),
        );
        strip(wall.use(wood), 0.37, length - 0.32, base + 3.55, 0.54, 0.115);
        if (wall.lod < 2) {
          const name = 'CAFE MOSAICS';
          let colour = 0;
          for (let i = 0; i < name.length; i++) {
            const ch = name[i];
            if (ch === ' ') continue;
            const x = length * 0.24 + ((i + 0.5) * length * 0.61) / name.length;
            label(wall, x, base + 3.82, 0.134, length * 0.068, 0.43, ch, {
              ink: colours[colour++],
              letters: i % 3 === 1 ? 'roman' : 'grotesk.wide',
            });
          }
        } else label(wall, length * 0.55, base + 3.83, 0.134, length * 0.66, 0.44, 'CAFE MOSAICS');
        strip(wall.use(stucco), 0, length, survey.top - 0.48, 0.23, 0.14);
      },
    },
  },
});
