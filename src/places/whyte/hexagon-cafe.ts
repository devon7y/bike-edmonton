// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, storefront, strip } from './street-kit.ts';

const survey = {
  id: 216858,
  name: 'The Hexagon Board Game Cafe',
  key: 'hexagon-cafe',
  at: [-1137.7, 2907.1],
  ground: 71.71,
  top: 78.05,
  ring: [
    [-1143.44, 2918.76],
    [-1133.78, 2918.78],
    [-1133.96, 2917.35],
    [-1133.74, 2890.47],
    [-1143.6, 2890.33],
  ],
};

const brick = finish('brick.face', [157, 130, 107], 0.25);
const black = finish('steel.painted', [44, 44, 42], 0.25);
const charcoal = finish('panel.metal', [64, 65, 63], 0.22);
const white = finish('concrete.precast', [189, 184, 171], 0.23);
const grey = finish('panel.stone', [122, 118, 108], 0.24);

export const hexagonCafe = masonry(survey, {
  material: brick,
  coping: grey,
  parapet: 0.3,
  edges: {
    0: {
      material: charcoal,
      trim: white,
      frame: black,
      details(wall, length, openings) {
        const base = survey.ground;
        const fascia = base + 3.27;
        storefront(wall, openings, 0.42, 5.76, base + 0.07, fascia, { trim: black });
        openings.push(
          aperture(length * 0.79, base + 0.62, length * 0.3, 2.58, {
            frame: black,
            fill: 'fixed',
            panes: [2, 2],
            glass: shopGlass,
          }),
        );
        strip(wall.use(black), 0.3, length - 0.3, fascia - 0.02, 0.7, 0.145);
        for (const x of [0.2, length - 0.2])
          strip(wall.use(white), x - 0.2, x + 0.2, base - 0.27, survey.top - base - 0.03, 0.12);
        strip(wall.use(grey), 0.4, length - 0.4, base + 5.34, 0.11, 0.11);
        label(wall, length * 0.44, fascia + 0.32, 0.174, length * 0.8, 0.51, 'THE HEXAGON BOARD GAME CAFE', {
          ink: [235, 226, 203],
          letters: 'grotesk.wide',
        });
      },
    },
  },
});
