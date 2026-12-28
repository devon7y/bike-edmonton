// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228792,
  name: 'Devonian Building',
  key: 'devonian-building',
  at: [-1489.4, 364.7],
  ground: 61.88,
  top: 101.42,
  ring: [
    [-1513.53, 336.46],
    [-1513.4, 379.38],
    [-1498.37, 379.33],
    [-1498.39, 374.3],
    [-1490.18, 374.28],
    [-1490.17, 377.21],
    [-1447.13, 377.08],
    [-1447.2, 356.01],
    [-1497.79, 356.17],
    [-1497.86, 336.41],
  ],
};

const tiers = [
  {
    ring: [
      [-1513.53, 336.46],
      [-1513.4, 379.38],
      [-1498.37, 379.33],
      [-1498.39, 374.3],
      [-1490.18, 374.28],
      [-1490.17, 377.21],
      [-1447.13, 377.08],
      [-1447.2, 356.01],
      [-1497.79, 356.17],
      [-1497.86, 336.41],
    ],
    bottom: 61.88,
    top: 98.02,
  },
  {
    ring: [
      [-1490.18, 374.28],
      [-1487.14, 374.3],
      [-1487.16, 366.3],
      [-1490.17, 364.31],
      [-1494.2, 356.32],
      [-1497.79, 356.17],
      [-1503.2, 356.35],
      [-1504.14, 374.35],
      [-1498.39, 374.3],
    ],
    bottom: 98.02,
    top: 101.42,
  },
  {
    ring: [
      [-1460.14, 373.21],
      [-1460.2, 356.21],
      [-1483.2, 356.28],
      [-1483.14, 373.28],
    ],
    bottom: 98.02,
    top: 101.42,
  },
];

const silver = finish('panel.metal', [188, 195, 193], 0.21);
const graphite = finish('panel.stone', [113, 112, 112], 0.27);
const blue = finish('paint.gloss', [73, 100, 126], 0.17);
const frame = finish('steel.painted', [79, 100, 118], 0.19);
const glass = { tint: [117, 150, 182], mirror: 0.63, room: 'office' };
const shop = { tint: [142, 156, 153], mirror: 0.28, room: 'shop' };

export const devonianBuilding = streetLandmark(survey, (out) => {
  const [tower, ...roofHouses] = tiers;
  const base = survey.ground;
  const arcade = base + 5.76;
  sides(out, tower.ring, (wall, length, i) => {
    const glazed = [0, 1, 3, 5].includes(i) && length > 4.0;
    const low = base + 0.46;
    const upper = arcade - 0.44;
    wall.use(graphite).wall(0, length, base - 0.42, low, []);
    if (glazed && out.lod < 2)
      pane(wall, 0.37, length - 0.37, low, upper, -0.13, { n: Math.round(length / 1.87), m: 2, frame, glass: shop });
    else wall.use(glazed ? blue : graphite).wall(0, length, low, upper, []);
    wall.use(graphite).wall(0, length, upper, arcade, []);
    if (glazed && out.lod < 2) {
      const bays = Math.round(length / 5.74);
      for (let j = 0; j <= bays; j++) {
        const x = (j * length) / bays;
        strip(wall.use(graphite), Math.max(0, x - 0.17), Math.min(length, x + 0.17), low, upper - low, 0.24);
      }
      if (i === 0)
        label(wall, length * 0.48, arcade - 0.21, 0.08, 8.31, 0.39, 'DEVONIAN BUILDING', { letters: 'grotesk.wide' });
    }
  });
  bandedTier(out, tower.ring, arcade, tower.top, {
    wall: silver,
    glazing: blue,
    frame,
    glass,
    bay: 1.48,
    floor: 3.78,
    glassShare: 0.87,
    ledge: 0.105,
  });
  for (const [i, room] of roofHouses.entries()) {
    const surface = i === 0 ? graphite : silver;
    sides(out, room.ring, (wall, length) => wall.use(surface).wall(0, length, room.bottom, room.top - 0.17, []));
    roof(out.use(surface), room.ring, room.top - 0.17, { parapet: 0.17 });
  }
});
