// @ts-nocheck

import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228667,
  name: 'First Edmonton Place',
  key: 'first-edmonton-place',
  at: [-863.8, 436.8],
  ground: 64.47,
  top: 124.0,
  ring: [
    [-882.34, 406.54],
    [-881.93, 428.91],
    [-885.54, 433.01],
    [-899.92, 432.86],
    [-899.55, 452.15],
    [-872.49, 452.18],
    [-872.56, 459.13],
    [-859.28, 459.04],
    [-858.28, 453.5],
    [-842.99, 453.1],
    [-843.3, 447.4],
    [-837.38, 447.4],
    [-838.05, 410.21],
    [-841.78, 410.14],
    [-841.81, 406.26],
  ],
};

const tiers = [
  {
    ring: [
      [-882.34, 406.54],
      [-881.93, 428.91],
      [-885.54, 433.01],
      [-899.92, 432.86],
      [-899.55, 452.15],
      [-872.49, 452.18],
      [-872.56, 459.13],
      [-859.28, 459.04],
      [-858.28, 453.5],
      [-842.99, 453.1],
      [-843.3, 447.4],
      [-837.38, 447.4],
      [-838.05, 410.21],
      [-841.78, 410.14],
      [-841.81, 406.26],
    ],
    bottom: 64.47,
    top: 77.11,
  },
  {
    ring: [
      [-872.7, 434.87],
      [-872.5, 444.47],
      [-863.83, 444.3],
      [-863.64, 453.45],
      [-843.55, 453.06],
      [-844.49, 406.54],
      [-881.8, 407.28],
      [-881.24, 435.05],
    ],
    bottom: 64.47,
    top: 120.2,
  },
];

const chalk = finish('panel.stone', [201, 187, 163], 0.24);
const plinth = finish('concrete.precast', [158, 150, 136], 0.29);
const steel = finish('panel.metal', [119, 148, 164], 0.13);
const blue = finish('paint.gloss', [90, 120, 146]);
const frame = finish('steel.painted', [92, 110, 119]);
const towerGlass = { tint: [132, 166, 189], mirror: 0.64, room: 'office' };
const shopGlass = { tint: [144, 156, 152], mirror: 0.25, room: 'shop' };

export const firstEdmontonPlace = streetLandmark(survey, (out) => {
  const [podium, tower] = tiers;
  const base = survey.ground;
  sides(out, podium.ring, (wall, length, i, a, b) => {
    const face = facing(a, b);
    const entry = length > 23 && face === 'n';
    const storefront = entry || (face === 'w' && length >= 9) || (face === 'n' && length >= 12);
    if (storefront) {
      const head = base + 4.58;
      wall.use(plinth).wall(0, length, base - 0.4, base + 0.45, []);
      wall.use(chalk).wall(0, 0.68, base + 0.45, head, []);
      wall.use(chalk).wall(length - 0.79, length, base + 0.45, head, []);
      if (out.lod < 2)
        pane(wall, 0.68, length - 0.79, base + 0.45, head, -0.085, {
          n: Math.round(length / 2.08),
          m: 2,
          frame,
          glass: shopGlass,
        });
      else wall.use(blue).wall(0.68, length - 0.79, base + 0.45, head, []);
      wall.use(chalk).wall(0, length, head, podium.top, []);
      if (entry) {
        wall.use(steel).box(length * 0.51, head - 0.28, 1.1, 12.3, 0.28, 2.2, ['back']);
        label(wall, length * 0.51, head + 0.48, 0.12, 11.6, 0.59, 'FIRST EDMONTON PLACE', { ink: [68, 76, 78] });
      }
    } else wall.use(chalk).wall(0, length, base - 0.4, podium.top, []);
    if (out.lod < 2) {
      for (const rise of [5.92, 8.98, 11.93]) strip(wall.use(plinth), 0, length, base + rise, 0.065, 0.09);
      for (let x = 2.27; x < length - 0.1; x += 2.44)
        strip(wall.use(plinth), x - 0.022, x + 0.022, base + 5.85, podium.top - base - 5.85, 0.025);
    }
  });
  roof(out.use(chalk), podium.ring, podium.top - 0.23, { parapet: 0.23 });
  bandedTier(out, tower.ring, podium.top, tower.top, {
    wall: steel,
    glazing: blue,
    frame,
    glass: towerGlass,
    floor: 3.85,
    bay: 1.52,
    glassShare: 0.86,
    ledge: 0.06,
  });
  const house = [
    [-862, 426],
    [-862, 443],
    [-845.5, 443],
    [-845.5, 426],
  ];
  out.use(steel).prism(house, tower.top - 0.3, 124, { top: 'roof.gravel' });
});
