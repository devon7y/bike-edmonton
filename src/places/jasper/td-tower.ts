// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228577,
  name: 'TD Tower',
  key: 'td-tower',
  at: [-137.3, 102.2],
  ground: 67.57,
  top: 181.38,
  ring: [
    [-163.56, 89.08],
    [-160.55, 120.8],
    [-110.76, 115.39],
    [-114.42, 83.57],
  ],
};

const tiers = [
  {
    ring: [
      [-163.56, 89.08],
      [-160.55, 120.8],
      [-110.76, 115.39],
      [-114.42, 83.57],
    ],
    bottom: 67.57,
    top: 141.7,
  },
  {
    ring: [
      [-161.81, 90.73],
      [-158.56, 120.56],
      [-113.83, 115.69],
      [-117.07, 85.87],
    ],
    bottom: 141.7,
    top: 162.72,
  },
  {
    ring: [
      [-118.06, 85.98],
      [-161.81, 90.73],
      [-158.56, 120.56],
      [-114.82, 115.8],
    ],
    bottom: 162.72,
    top: 175.03,
  },
  {
    ring: [
      [-118.95, 87.08],
      [-161.7, 91.72],
      [-158.56, 120.56],
      [-115.82, 115.91],
    ],
    bottom: 175.03,
    top: 181.38,
  },
];

const grid = finish('concrete.precast', [206, 207, 199], 0.24);
const shadow = finish('paint.gloss', [65, 90, 125], 0.13);
const frame = finish('steel.painted', [88, 109, 129], 0.15);
const office = { tint: [112, 146, 180], room: 'office', mirror: 0.62 };
const foyer = { tint: [154, 162, 151], room: 'shop', mirror: 0.25 };
const { ground: base, top } = survey;

export const tdTower = streetLandmark(survey, (out) => {
  const [lower] = tiers;
  const podium = base + 9.19;
  sides(out, lower.ring, (wall, length) => {
    wall.use(grid).wall(0, length, base - 0.41, base + 0.53, []);
    if (out.lod === 2) wall.use(shadow).wall(0, length, base + 0.53, podium - 1.27, []);
    else
      pane(wall, 0.42, length - 0.42, base + 0.53, podium - 1.27, -0.08, {
        n: Math.round(length / 1.63),
        m: 3,
        frame,
        glass: foyer,
      });
    strip(wall.use(grid), 0, length, podium - 1.27, 1.36, 0.24);
    const columns = Math.round(length / 5.4);
    for (let i = 0; i <= columns; i++) {
      const x = Math.min(length - 0.41, Math.max(0.41, (i * length) / columns));
      strip(wall.use(grid), x - 0.39, x + 0.39, base + 0.53, podium - base - 1.8, 0.34);
    }
  });
  for (const tier of tiers) {
    const bottom = Math.max(podium, tier.bottom);
    sides(out, tier.ring, (wall, length) => {
      const crown = Math.min(top, tier.top);
      const segment = Math.round((crown - bottom) / 4.06);
      const panelWidth = 1.47;
      const panes = Math.round(length / panelWidth);
      if (out.lod === 2) wall.use(shadow).wall(0, length, bottom, crown, []);
      else
        for (let index = 0; index < segment; index++) {
          const y = bottom + (index * (crown - bottom)) / segment;
          const h = (crown - bottom) / segment;
          pane(wall, 0, length, y, y + h, -0.085, { n: panes, m: 2, frame, glass: office });
        }
      for (const fraction of [0.031, 0.21, 0.79, 0.969]) {
        const x = length * fraction;
        const width = fraction < 0.1 || fraction > 0.9 ? 1.03 : 0.69;
        strip(wall.use(grid), x - width / 2, x + width / 2, bottom, crown - bottom, 0.23);
      }
      for (const h of [14.1, 22.5, 35.8, 48.9, 62.1, 73.42, 81.59, 94.22, 105.45, 108.87]) {
        const y = base + h;
        if (y >= bottom && y + 0.59 < crown) strip(wall.use(grid), 0, length, y, h > 104 ? 0.74 : 0.57, 0.21);
      }
      if (tier.top === top && length > 38) {
        const x = length * 0.126;
        strip(wall.use(grid), 0.42, length * 0.218, top - 5.0, 4.77, 0.26);
        strip(wall.use(grid), length * 0.782, length - 0.42, top - 5.0, 4.77, 0.26);
        label(wall, x, top - 2.3, 0.278, 4.36, 3.26, 'TD', {
          board: [32, 118, 69],
          ink: [241, 249, 236],
          letters: 'grotesk.wide',
          lit: 'box',
        });
      }
    });
    roof(out.use(grid), tier.ring, tier.top - 0.19, { parapet: 0.19 });
  }
});
