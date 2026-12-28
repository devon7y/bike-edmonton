// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { aperture, finish, shopGlass, storefront, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228984,
  name: 'Serenity Tower',
  key: 'serenity-tower',
  at: [-2228.9, 436.5],
  ground: 65.68,
  top: 103.3,
  ring: [
    [-2214.73, 414.31],
    [-2243.09, 414.34],
    [-2243.06, 458.74],
    [-2214.7, 458.72],
  ],
};

const tiers = [
  {
    ring: [
      [-2214.73, 414.31],
      [-2243.09, 414.34],
      [-2243.06, 458.74],
      [-2214.7, 458.72],
    ],
    bottom: 65.68,
    top: 74.04,
  },
  {
    ring: [
      [-2216.73, 420.31],
      [-2242.73, 420.33],
      [-2242.7, 456.33],
      [-2216.7, 456.31],
    ],
    bottom: 74.04,
    top: 90.8,
  },
  {
    ring: [
      [-2216.7, 454.31],
      [-2216.72, 422.31],
      [-2242.72, 422.33],
      [-2242.7, 454.33],
    ],
    bottom: 90.8,
    top: 103.3,
  },
];

const pale = finish('panel.stone', [210, 203, 188], 0.21);
const stone = finish('concrete.precast', [183, 180, 169], 0.26);
const blue = finish('paint.gloss', [84, 124, 122], 0.17);
const frame = finish('steel.painted', [75, 96, 94], 0.19);
const windows = { tint: [112, 147, 144], mirror: 0.37, room: 'flat' };
const rail = { tint: [133, 157, 153], mirror: 0.29, room: 'lobby' };

export const serenityTower = streetLandmark(survey, (out) => {
  const [podium, middle, top] = tiers;
  const base = podium.bottom;
  sides(out, podium.ring, (wall, length, i) => {
    const openings = [];
    if (i === 0 || i === 1) {
      const bays = Math.round(length / 7.1);
      const width = length / bays;
      for (let j = 0; j < bays; j++) {
        const from = j * width + 0.22;
        const to = (j + 1) * width - 0.22;
        storefront(wall, openings, from, to, base, base + 3.36, { trim: frame });
        openings.push(
          aperture((from + to) / 2, base + 4.36, width - 1.14, 2.67, {
            frame,
            fill: 'fixed',
            panes: [3, 2],
            glass: shopGlass,
          }),
        );
      }
    }
    wall.use(stone).wall(0, length, base - 0.37, podium.top, openings);
    strip(wall.use(pale), 0, length, podium.top - 0.62, 0.57, 0.26);
  });
  roof(out.use(stone), podium.ring, podium.top - 0.23, { parapet: 0.23 });
  for (const tier of [middle, top]) {
    bandedTier(out, tier.ring, tier.bottom, tier.top, {
      wall: pale,
      glazing: blue,
      frame,
      glass: windows,
      floor: 3.06,
      bay: 1.78,
      glassShare: 0.78,
      ledge: 0.12,
    });
    if (out.lod === 2) continue;
    sides(out, tier.ring, (wall, length, i) => {
      if (i !== 0 && i !== 1) return;
      const floors = Math.round((tier.top - tier.bottom) / 3.06);
      const step = (tier.top - tier.bottom) / floors;
      for (const span of [
        [0.13, 0.35],
        [0.63, 0.855],
      ]) {
        const from = length * span[0];
        const to = length * span[1];
        strip(wall.use(blue), from - 0.07, from + 0.11, tier.bottom, tier.top - tier.bottom, 0.18);
        for (let j = 0; j < floors; j++) {
          const y = tier.bottom + j * step;
          strip(wall.use(pale), from, to, y, 0.19, 1.23);
          pane(wall, from + 0.05, to - 0.05, y + 0.19, y + 1.18, 1.2, { n: 4, frame, glass: rail });
          strip(wall.at(0, 0, 1.2).use(frame), from, to, y + 1.15, 0.07, 0.095);
        }
      }
    });
  }
});
