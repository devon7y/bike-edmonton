// @ts-nocheck

import { aperture, finish, masonry, shopGlass, storefront, strip } from './street-kit.ts';

const survey = {
  id: 214924,
  name: '10803–10805 Whyte Avenue',
  key: '10803-whyte-avenue',
  at: [-1225.5, 2959.2],
  ground: 71.95,
  top: 79.07,
  ring: [
    [-1242.96, 2970.6],
    [-1212.7, 2970.86],
    [-1212.57, 2954.15],
    [-1216.53, 2950.31],
    [-1242.96, 2950.32],
  ],
};

const brick = finish('brick.face', [145, 99, 75], 0.32);
const white = finish('panel.metal', [205, 200, 187], 0.23);
const violet = finish('panel.metal', [96, 68, 116], 0.23);
const trim = finish('steel.painted', [52, 48, 46], 0.24);

export const storefrontsAt10803 = masonry(survey, {
  material: brick,
  coping: violet,
  parapet: 0.28,
  edges: Object.fromEntries(
    [1, 2, 3].map((edge) => [
      edge,
      {
        material: white,
        details(wall, length, openings) {
          const base = survey.ground;
          const fascia = base + 3.44;
          const names = edge === 1 ? [undefined, 'OODLE NOODLE'] : edge === 3 ? ['SOLE EXPERIENCE'] : [];
          const bays = edge === 3 ? 3 : edge === 1 ? 2 : 1;
          const width = length / bays;
          for (let j = 0; j < bays; j++) {
            const x = j * width;
            storefront(wall, openings, x + 0.2, x + width - 0.2, base + 0.08, fascia, {
              trim,
              name: names[j],
              ink: [239, 218, 194],
            });
          }
          if (length < 8)
            openings.push(
              aperture(length * 0.53, base + 4.62, Math.min(3.1, length - 0.69), 1.44, {
                frame: trim,
                fill: 'fixed',
                panes: [2, 1],
                glass: shopGlass,
              }),
            );
          strip(wall.use(brick), 0, length, base - 0.23, 0.72, 0.12);
          strip(wall.use(violet), 0, length, survey.top - 0.46, 0.24, 0.16);
          strip(wall.use(trim), 0, length, fascia + 0.72, 0.34, 0.59);
        },
      },
    ]),
  ),
});
