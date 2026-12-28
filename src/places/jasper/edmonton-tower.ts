// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 232449,
  name: 'Edmonton Tower',
  key: 'edmonton-tower',
  at: [-258.1, -148.1],
  ground: 66.04,
  top: 195.84,
  ring: [
    [-257.89, -170.9],
    [-257.91, -163.22],
    [-259.81, -163.24],
    [-259.76, -164.71],
    [-277.9, -164.72],
    [-277.96, -163.3],
    [-296.24, -163.07],
    [-296.28, -150.43],
    [-294.78, -150.44],
    [-294.68, -143.28],
    [-295.48, -143.28],
    [-295.42, -122.55],
    [-277.72, -122.73],
    [-277.61, -116.36],
    [-267.95, -116.49],
    [-204.62, -116.41],
    [-204.56, -136.17],
    [-202.46, -136.22],
    [-202.57, -165.56],
    [-209.53, -165.53],
    [-209.6, -171.28],
  ],
};

const tiers = [
  {
    ring: [
      [-277.9, -164.72],
      [-277.87, -152.08],
      [-274.77, -152.12],
      [-274.49, -130.33],
      [-219.87, -130.69],
      [-219.94, -152.12],
      [-216.78, -152.12],
      [-216.7, -164.43],
      [-257.88, -164.28],
      [-257.91, -163.22],
      [-259.81, -163.24],
      [-259.76, -164.71],
    ],
    bottom: 81.04,
    top: 195.84,
  },
  {
    ring: [
      [-296.28, -150.43],
      [-294.78, -150.44],
      [-294.68, -143.28],
      [-295.48, -143.28],
      [-295.42, -122.55],
      [-277.72, -122.73],
      [-277.61, -116.36],
      [-267.95, -116.49],
      [-204.62, -116.41],
      [-204.56, -136.17],
      [-202.46, -136.22],
      [-202.57, -165.56],
      [-209.53, -165.53],
      [-209.6, -171.28],
      [-257.89, -170.9],
      [-257.91, -163.22],
      [-259.81, -163.24],
      [-259.76, -164.71],
      [-277.9, -164.72],
      [-277.96, -163.3],
      [-296.24, -163.07],
    ],
    bottom: 66.04,
    top: 81.04,
  },
];

const steel = finish('panel.metal', [157, 177, 186], 0.16);
const charcoal = finish('panel.metal', [65, 77, 81]);
const blue = finish('paint.gloss', [78, 112, 136], 0.1);
const glass = { tint: [104, 139, 179], mirror: 0.63, room: 'office' };
const paleGlass = { tint: [132, 172, 183], mirror: 0.41, room: 'office' };
const frame = finish('steel.painted', [89, 116, 139], 0.16);
const cap = [
  [-277.9, -164.72],
  [-277.87, -152.08],
  [-274.77, -152.12],
  [-274.49, -130.33],
  [-240.18, -130.56],
  [-240.2, -164.34],
  [-257.88, -164.28],
  [-257.91, -163.22],
  [-259.81, -163.24],
  [-259.76, -164.71],
];

const curtain = (out, ring, lo, hi) => {
  sides(out, ring, (wall, length) => {
    if (length < 1.1 || out.lod === 2) {
      wall.use(blue).wall(0, length, lo, hi, []);
      return;
    }
    const levels = Math.max(1, Math.round((hi - lo) / 4.07));
    const bays = Math.max(1, Math.round(length / 1.43));
    for (let floor = 0; floor < levels; floor++) {
      const y = lo + ((hi - lo) * floor) / levels;
      const head = lo + ((hi - lo) * (floor + 1)) / levels;
      const tint = floor % 7 === 0 ? paleGlass : glass;
      pane(wall, 0, length, y + 0.14, head - 0.08, 0, { n: bays, m: 2, frame, glass: tint });
      strip(wall.use(blue), 0, length, y - 0.08, 1.25, 0.057);
    }
  });
  roof(out.use(blue), ring, hi - 0.22, { parapet: 0.22 });
};
export const edmontonTower = streetLandmark(survey, (out) => {
  const [tower, podium] = tiers;
  bandedTier(out, podium.ring, podium.bottom - 0.4, podium.top, {
    wall: steel,
    glazing: blue,
    frame,
    glass: paleGlass,
    bay: 1.71,
    floor: 4.95,
    glassShare: 0.74,
  });
  sides(out, survey.ring, (wall, length, edge) => {
    if (edge !== 20) return;
    const mid = length * 0.48;
    wall.use(charcoal).box(mid, survey.ground + 4.75, 1.32, 13.1, 0.45, 2.8);
    label(wall, mid, survey.ground + 4.97, 2.76, 12.45, 0.54, 'EDMONTON TOWER', { letters: 'grotesk.wide' });
  });
  curtain(out, tower.ring, tower.bottom, tower.top - 3.18);
  curtain(out, cap, tower.top - 3.18, tower.top);
});
