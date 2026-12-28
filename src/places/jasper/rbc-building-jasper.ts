// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228560,
  name: 'RBC Building on Jasper Avenue',
  key: 'rbc-building-jasper',
  at: [-222.0, 425.5],
  ground: 68.2,
  top: 122.5,
  ring: [
    [-245.97, 403.1],
    [-245.6, 448.33],
    [-198.02, 447.95],
    [-198.38, 402.71],
  ],
};

const tiers = [
  {
    ring: [
      [-245.6, 448.33],
      [-198.02, 447.95],
      [-198.38, 402.71],
      [-245.97, 403.1],
    ],
    bottom: 68.2,
    top: 74.7,
  },
  {
    ring: [
      [-239.53, 441.73],
      [-211.05, 441.71],
      [-211.08, 413.19],
      [-239.55, 413.21],
    ],
    bottom: 74.7,
    top: 122.5,
  },
];

const granite = finish('stone.granite', [81, 78, 80], 0.25);
const pale = finish('concrete.precast', [204, 206, 199], 0.22);
const blue = finish('paint.gloss', [68, 92, 115], 0.2);
const frame = finish('steel.painted', [86, 96, 102], 0.18);
const window = { tint: [132, 154, 169], mirror: 0.46, room: 'office' };
const lobby = { tint: [136, 151, 150], mirror: 0.27, room: 'lobby' };

export const rbcBuildingJasper = streetLandmark(survey, (out) => {
  const [podium, tower] = tiers;
  const base = podium.bottom;
  sides(out, podium.ring, (wall, length, i) => {
    const piers = Math.max(1, Math.round(length / 5.58));
    const cap = podium.top - 0.45;
    wall.use(granite).wall(0, length, base - 0.36, base + 0.42, []);
    wall.use(granite).wall(0, length, cap, podium.top, []);
    for (let j = 0; j < piers; j++) {
      const step = length / piers;
      const left = j * step;
      const right = left + step;
      strip(wall.use(granite), left, left + 0.24, base + 0.42, cap - base - 0.42, 0.18);
      strip(wall.use(granite), right - 0.24, right, base + 0.42, cap - base - 0.42, 0.18);
      if (out.lod < 2)
        pane(wall, left + 0.24, right - 0.24, base + 0.42, cap, -0.11, { n: 4, m: 2, frame, glass: lobby });
      else wall.use(blue).wall(left + 0.24, right - 0.24, base + 0.42, cap, []);
    }
    strip(wall.use(granite), 0, length, base + 3.64, 0.31, 0.2);
    if (i === 1 || i === 2)
      label(wall, length * 0.56, base + 3.81, 0.23, 9.86, 0.54, 'RBC ROYAL BANK', {
        board: [41, 79, 126],
        ink: [246, 233, 197],
        letters: 'grotesk.wide',
      });
  });
  roof(out.use(granite), podium.ring, podium.top - 0.21, { parapet: 0.21 });
  bandedTier(out, tower.ring, tower.bottom, tower.top, {
    wall: pale,
    glazing: blue,
    frame,
    glass: window,
    floor: 3.58,
    bay: 1.51,
    glassShare: 0.61,
    pilaster: 0.07,
    ledge: 0.18,
  });
});
