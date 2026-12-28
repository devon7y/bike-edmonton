// @ts-nocheck

import { aperture, cornice, finish, label, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 217226,
  name: 'Commercial Hotel',
  key: 'commercial-hotel',
  at: [-318.4, 2967.3],
  ground: 72.1,
  top: 82.14,
  ring: [
    [-318.12, 2985.88],
    [-318.12, 2981.91],
    [-307.41, 2981.44],
    [-308.06, 2959.74],
    [-307.29, 2959.48],
    [-307.59, 2947.44],
    [-331.1, 2947.18],
    [-330.89, 2961.79],
    [-327.58, 2961.78],
    [-327.5, 2985.91],
  ],
};

const brick = finish('brick.old', [150, 70, 59], 0.33);
const ivory = finish('stone.limestone', [197, 182, 148], 0.29);
const canopy = finish('panel.metal', [127, 135, 120], 0.29);
const green = finish('cloth', [53, 67, 56], 0.36);
const steel = finish('steel.painted', [53, 61, 56], 0.34);
const enamel = finish('steel.painted', [48, 74, 107], 0.25);
const { ground: base, top } = survey;

function hotelSign(wall, x) {
  const side = wall.at(x, 0, 1.28, Math.PI / 2);
  side.use(ivory).box(0, base + 4.82, 0, 1.34, 4.64, 0.15);
  side.use(enamel).box(0, base + 3.8, 0, 2.08, 1.06, 0.21);
  for (const yaw of [0, Math.PI]) {
    const face = side.at(0, 0, 0, yaw);
    label(face, 0, base + 7.09, 0.091, 1.23, 4.44, 'H\nO\nT\nE\nL', {
      ink: [41, 75, 112],
      letters: 'grotesk.wide',
      lit: 'front',
    });
    label(face, 0, base + 4.53, 0.12, 1.99, 0.26, 'COMMERCIAL', {
      ink: [246, 228, 181],
      letters: 'grotesk.wide',
    });
    label(face, 0, base + 4.09, 0.12, 1.92, 0.28, 'Licensed', { ink: [155, 188, 143], letters: 'script.soft' });
  }
  for (const y of [base + 4.15, base + 6.13, base + 9.25])
    wall.use(steel).box(x, y, 0.61, 0.095, 0.095, 1.21, ['back']);
}
export const commercialHotel = masonry(survey, {
  material: brick,
  coping: ivory,
  parapet: 0.27,
  edges: {
    5: {
      frame: ivory,
      trim: ivory,
      bays: 10,
      margin: 0.77,
      width: 0.91,
      levels: [
        { y: base + 4.74, h: 1.66, panes: [1, 2] },
        { y: base + 7.25, h: 1.66, panes: [1, 2] },
      ],
      details(wall, length, holes) {
        const x0 = 0.51;
        const x1 = length - 1.2;
        const fascia = base + 3.56;
        const bays = 7;
        for (let i = 0; i < bays; i++) {
          const x = x0 + ((i + 0.5) * (x1 - x0)) / bays;
          const door = i === 1 || i === 5;
          holes.push(
            aperture(x, base + (door ? 0.07 : 0.61), door ? 1.73 : 2.05, door ? 3.25 : 2.71, {
              frame: steel,
              glass: shopGlass,
              depth: 0.22,
              fill: door ? 'doors' : 'fixed',
              panes: [2, 2],
            }),
          );
        }
        for (const rise of [4.25, 5.24, 6.19, 7.07, 8.08, 8.99]) {
          const y = base + rise;
          const upper = rise < 4.6 || (rise >= 6.4 && rise < 7.22) || rise >= 8.99;
          if (upper) strip(wall.use(ivory), 0, length, y, 0.32, 0.11);
          else
            for (let j = 0; j <= 10; j++) {
              const x = 0.77 + (j * (length - 1.54)) / 10;
              strip(wall.use(ivory), x - 0.55, x + 0.55, y, 0.31, 0.095);
            }
        }
        cornice(wall, length, top - 0.7, ivory, { tall: 0.39, deep: 0.22 });
        for (const y of [fascia + 0.21, fascia + 0.39, fascia + 0.57]) strip(wall.use(canopy), x0, x1, y, 0.19, 0.3);
        wall.use(green).face([
          [x0, fascia - 0.47, 1.62],
          [x1, fascia - 0.47, 1.62],
          [x1, fascia + 0.18, 0.09],
          [x0, fascia + 0.18, 0.09],
        ]);
        strip(wall.at(0, 0, 1.63).use(green), x0, x1, fascia - 0.58, 0.23, 0.04);
        label(wall, length * 0.56, fascia - 0.44, 1.696, 9.15, 0.3, 'BLUES ON WHYTE', { letters: 'grotesk.wide' });
        hotelSign(wall, length * 0.24);
      },
    },
  },
});
