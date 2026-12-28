// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, storefront, strip } from './street-kit.ts';

const survey = {
  id: 214878,
  name: 'Long & McQuade on Whyte',
  key: 'long-mcquade-whyte',
  at: [-1298.1, 2902.7],
  ground: 71.09,
  top: 79.72,
  ring: [
    [-1294.24, 2920.05],
    [-1294.32, 2885.23],
    [-1302.05, 2885.25],
    [-1301.96, 2920.07],
  ],
};

const brick = finish('brick.face', [145, 96, 74], 0.28);
const charcoal = finish('panel.metal', [56, 55, 51], 0.25);
const orange = finish('cloth', [194, 87, 44], 0.24);
const steel = finish('steel.painted', [57, 52, 47]);

export const longMcquadeWhyte = masonry(survey, {
  material: brick,
  coping: charcoal,
  edges: {
    3: {
      material: charcoal,
      trim: steel,
      frame: steel,
      details(wall, length, holes) {
        const base = survey.ground;
        const fascia = base + 3.2;
        for (const [from, to] of [
          [0.28, length * 0.52],
          [length * 0.54, length - 0.25],
        ])
          storefront(wall, holes, from, to, base + 0.06, fascia, { trim: steel, awning: orange });
        holes.push(
          aperture(length / 2, base + 5.22, length - 1.05, 1.58, {
            frame: steel,
            fill: 'fixed',
            panes: [5, 1],
            glass: shopGlass,
            depth: 0.23,
          }),
        );
        strip(wall.use(steel), 0, length, base + 7.29, 0.18, 0.19);
        label(wall, length / 2, base + 4.12, 0.12, length - 0.78, 0.4, 'LONG & McQUADE', { letters: 'grotesk.wide' });
        if (wall.lod < 2) {
          const blade = wall.at(length * 0.83, 0, 0.74, Math.PI / 2);
          blade.use(steel).box(0, base + 3.62, 0, 1.16, 1.42, 0.089);
          for (const side of [0, Math.PI])
            label(blade.at(0, 0, 0, side), 0, base + 4.32, 0.06, 1.0, 0.87, 'LONG &\nMcQUADE', {
              ink: [235, 224, 202],
            });
        }
      },
    },
  },
});
