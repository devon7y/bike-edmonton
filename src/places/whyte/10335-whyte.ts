// @ts-nocheck

import { aperture, cornice, finish, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 217227,
  name: '10335 Whyte Avenue',
  key: '10335-whyte',
  at: [-334.3, 2963.0],
  ground: 72.1,
  top: 82.55,
  ring: [
    [-330.88, 2986.42],
    [-331.1, 2947.18],
    [-334.45, 2947.2],
    [-337.61, 2947.54],
    [-337.42, 2986.68],
  ],
};

const brick = finish('brick.face', [151, 80, 65], 0.33);
const limestone = finish('stone.limestone', [211, 197, 172], 0.3);
const frame = finish('wood.painted', [178, 172, 157]);
const iron = finish('steel.painted', [53, 58, 52]);
const { ground: base, top } = survey;
const street = {
  bays: 2,
  margin: 0.32,
  width: 0.83,
  trim: limestone,
  frame,
  levels: [
    { y: base + 4.82, h: 2.02, panes: [1, 2] },
    { y: base + 7.48, h: 1.78, panes: [1, 2] },
  ],
  bands: [base + 6.94, base + 9.52],
  details(wall, length, holes) {
    const left = 0.32;
    holes.push(
      aperture(length / 2, base + 0.11, length - left * 2, 3.42, {
        frame: iron,
        fill: 'fixed',
        panes: [2, 2],
        glass: shopGlass,
      }),
    );
    strip(wall.use(iron), 0.14, length - 0.11, base + 3.66, 0.58, 0.12);
    cornice(wall, length, top - 0.95, limestone, { tall: 0.63, deep: 0.31 });
  },
};
export const whyte10335 = masonry(survey, {
  material: brick,
  coping: limestone,
  edges: { 1: street, 2: street },
});
