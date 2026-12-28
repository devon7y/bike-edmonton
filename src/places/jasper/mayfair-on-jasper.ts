// @ts-nocheck

import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { aperture, finish, label, streetLandmark, storefront, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228687,
  name: 'The Mayfair on Jasper',
  key: 'mayfair-on-jasper',
  at: [-1105.0, 427.6],
  ground: 64.3,
  top: 97.03,
  ring: [
    [-1137.51, 408.47],
    [-1142.78, 413.87],
    [-1142.4, 454.25],
    [-1050.95, 453.35],
    [-1051.49, 407.86],
  ],
};

const tiers = [
  {
    ring: [
      [-1050.95, 453.35],
      [-1051.49, 407.86],
      [-1137.51, 408.47],
      [-1142.78, 413.87],
      [-1142.4, 454.25],
    ],
    bottom: 64.3,
    top: 73.3,
  },
  {
    ring: [
      [-1120.56, 453.01],
      [-1120.52, 452.21],
      [-1113.74, 448.63],
      [-1108.15, 445.93],
      [-1101.96, 443.33],
      [-1095.81, 441.18],
      [-1089.48, 439.26],
      [-1082.6, 437.69],
      [-1075.47, 436.41],
      [-1076.12, 433.4],
      [-1074.13, 433.0],
      [-1071.91, 434.18],
      [-1071.97, 437.27],
      [-1073.76, 437.33],
      [-1073.74, 452.56],
      [-1051.65, 452.51],
      [-1052.26, 430.38],
      [-1051.29, 430.39],
      [-1051.49, 407.86],
      [-1073.97, 407.95],
      [-1073.85, 412.57],
      [-1080.37, 413.41],
      [-1092.44, 415.86],
      [-1097.31, 417.08],
      [-1102.34, 418.64],
      [-1111.05, 421.65],
      [-1119.15, 425.02],
      [-1127.12, 428.88],
      [-1131.58, 431.33],
      [-1131.21, 432.03],
      [-1133.7, 433.38],
      [-1134.29, 432.41],
      [-1140.2, 435.86],
      [-1140.12, 453.01],
    ],
    bottom: 73.3,
    top: 96.3,
  },
];

const stone = finish('panel.stone', [193, 189, 176], 0.23);
const metal = finish('panel.metal', [113, 127, 128], 0.2);
const glassColour = finish('paint.gloss', [87, 107, 111]);
const frame = finish('steel.painted', [71, 85, 87]);
const glass = { tint: [116, 145, 149], mirror: 0.41, room: 'flat' };

export const mayfairOnJasper = streetLandmark(survey, (out) => {
  const [podium, tower] = tiers;
  const base = podium.bottom;
  sides(out, podium.ring, (wall, length, _, a, b) => {
    const dir = facing(a, b);
    const shops = [];
    const count = Math.max(1, Math.round(length / 7.3));
    const spacing = length / count;
    for (let i = 0; i < count; i++) {
      const from = i * spacing + 0.25;
      const to = (i + 1) * spacing - 0.25;
      if (dir === 'n' || dir === 'w' || dir === 'e') {
        const highlight = dir === 'n' && i === 7;
        storefront(wall, shops, from, to, base, base + 3.59, {
          trim: frame,
          name: highlight ? 'LET’S SMASH BURGER & SHAKES' : undefined,
        });
      }
      if (to > from + 2)
        shops.push(
          aperture((from + to) / 2, base + 4.77, Math.min(to - from - 0.8, 6.26), 2.64, {
            frame,
            fill: 'fixed',
            panes: [3, 2],
          }),
        );
    }
    wall.use(stone).wall(0, length, base - 0.38, podium.top, shops);
    strip(wall.use(stone), 0, length, podium.top - 0.6, 0.53, 0.23);
    if (dir === 'n' && length > 30)
      label(wall, length - 9.7, base + 4.17, 0.095, 8.4, 0.38, 'THE MAYFAIR ON JASPER', { ink: [77, 77, 67] });
  });
  roof(out.use(stone), podium.ring, podium.top - 0.29, { parapet: 0.29 });
  bandedTier(out, tower.ring, tower.bottom, tower.top, {
    wall: metal,
    glazing: glassColour,
    frame,
    glass,
    bay: 1.52,
    floor: 2.8,
    glassShare: 0.78,
  });
  if (out.lod === 2) return;
  sides(out, tower.ring, (side, length, i, a, b) => {
    if (length < 4.3 || length > 14 || facing(a, b) !== 'n' || i % 3 === 1) return;
    const right = length - 0.2;
    for (let floor = 0; floor < 8; floor++) {
      const y = tower.bottom + (floor * (tower.top - tower.bottom)) / 8;
      strip(side.use(stone), 0.2, right, y + 0.11, 0.18, 1.17);
      pane(side, 0.24, right - 0.02, y + 0.29, y + 1.19, 1.14, {
        n: 3,
        frame,
        glass: { tint: [140, 162, 147], mirror: 0.25 },
      });
      strip(side.at(0, 0, 1.14).use(metal), 0.2, right, y + 1.19, 0.056, 0.06);
    }
  });
});
