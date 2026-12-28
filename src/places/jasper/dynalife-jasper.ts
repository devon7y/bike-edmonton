// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228522,
  name: 'DynaLIFE building on Jasper Avenue',
  key: 'dynalife-jasper',
  at: [-613.6, 438.5],
  ground: 69.32,
  top: 144.35,
  ring: [
    [-563.78, 411.49],
    [-570.48, 405.35],
    [-646.79, 405.57],
    [-659.6, 417.89],
    [-659.43, 446.05],
    [-655.22, 446.21],
    [-655.19, 450.89],
    [-619.06, 450.74],
    [-618.56, 449.65],
    [-616.21, 450.0],
    [-615.94, 448.0],
    [-595.78, 447.55],
    [-595.96, 450.79],
    [-568.18, 450.69],
    [-563.43, 446.31],
  ],
};

const tiers = [
  {
    ring: [
      [-563.78, 411.49],
      [-570.48, 405.35],
      [-646.79, 405.57],
      [-659.6, 417.89],
      [-659.43, 446.05],
      [-655.22, 446.21],
      [-655.19, 450.89],
      [-619.06, 450.74],
      [-618.56, 449.65],
      [-616.21, 450.0],
      [-615.94, 448.0],
      [-595.78, 447.55],
      [-595.96, 450.79],
      [-568.18, 450.69],
      [-563.43, 446.31],
    ],
    bottom: 69.32,
    top: 82.17,
  },
  {
    ring: [
      [-570.52, 414.72],
      [-575.54, 408.73],
      [-583.54, 408.75],
      [-584.55, 405.76],
      [-588.55, 405.77],
      [-589.54, 408.77],
      [-606.54, 408.82],
      [-607.55, 405.82],
      [-615.55, 405.85],
      [-616.54, 408.85],
      [-623.54, 408.87],
      [-628.52, 413.88],
      [-629.44, 441.89],
      [-624.42, 448.87],
      [-618.56, 449.65],
      [-616.21, 450.0],
      [-615.94, 448.0],
      [-595.78, 447.55],
      [-595.88, 449.37],
      [-575.42, 448.73],
      [-570.44, 442.72],
    ],
    bottom: 82.17,
    top: 118.4,
  },
  {
    ring: [
      [-595.78, 447.55],
      [-576.43, 446.73],
      [-573.44, 443.72],
      [-573.52, 413.73],
      [-576.53, 410.73],
      [-622.53, 410.87],
      [-626.52, 414.88],
      [-627.51, 419.88],
      [-626.44, 442.88],
      [-622.43, 446.87],
      [-617.43, 447.85],
      [-615.94, 448.0],
    ],
    bottom: 118.4,
    top: 144.35,
  },
];

const brick = finish('brick.brown', [130, 77, 64], 0.31);
const coarse = finish('concrete.precast', [165, 144, 132], 0.29);
const copper = finish('panel.metal', [127, 101, 83], 0.24);
const dark = finish('paint.gloss', [90, 75, 67], 0.22);
const frame = finish('steel.painted', [81, 71, 67], 0.24);
const glass = { tint: [161, 139, 118], mirror: 0.53, room: 'office' };
const lobby = { tint: [135, 150, 142], mirror: 0.25, room: 'shop' };

export const dynalifeJasper = streetLandmark(survey, (out) => {
  const [podium, ...towers] = tiers;
  const base = podium.bottom;
  sides(out, podium.ring, (wall, length, i) => {
    const band = base + 5.38;
    const street = [0, 1, 3, 10, 14].includes(i) && length >= 7.0;
    wall.use(coarse).wall(0, length, base - 0.46, base + 0.36, []);
    if (street) {
      const n = Math.max(2, Math.round(length / 5.39));
      const step = length / n;
      for (let j = 0; j < n; j++) {
        const from = j * step + 0.36;
        const to = (j + 1) * step - 0.36;
        if (out.lod < 2) {
          pane(wall, from, to, base + 0.36, band - 0.56, -0.19, { n: 3, m: 2, frame, glass: lobby });
          pane(wall, from, to, band + 0.47, podium.top - 1.03, -0.21, { n: 3, m: 2, frame, glass });
        } else {
          wall.use(dark).wall(from, to, base + 0.36, band - 0.56, []);
          wall.use(dark).wall(from, to, band + 0.47, podium.top - 1.03, []);
        }
        strip(wall.use(brick), from - 0.33, from, base + 0.24, podium.top - base - 0.2, 0.47);
        strip(wall.use(brick), to, to + 0.33, base + 0.24, podium.top - base - 0.2, 0.47);
      }
      for (const [y, h] of [
        [band - 0.56, 1.04],
        [podium.top - 1.03, 1.03],
      ])
        strip(wall.use(brick), 0, length, y, h, 0.32);
      if (i === 1) {
        const x = length * 0.25;
        label(wall, x, band - 0.1, 0.35, 10.31, 0.51, 'SHOPPERS DRUG MART', {
          ink: [242, 230, 211],
          board: [149, 42, 45],
          letters: 'grotesk.wide',
        });
      }
    } else wall.use(brick).wall(0, length, base + 0.36, podium.top, []);
  });
  roof(out.use(brick), podium.ring, podium.top, { parapet: 0 });
  for (const tower of towers) {
    bandedTier(out, tower.ring, tower.bottom, tower.top, {
      wall: copper,
      glazing: dark,
      frame,
      glass,
      bay: 1.56,
      floor: 3.73,
      glassShare: 0.8,
      ledge: 0.09,
    });
  }
});
