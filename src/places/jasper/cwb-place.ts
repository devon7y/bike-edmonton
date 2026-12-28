// @ts-nocheck

import { pane, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228545,
  name: 'Canadian Western Bank Place',
  key: 'cwb-place',
  at: [-466.7, 427.9],
  ground: 70.01,
  top: 190.2,
  ring: [
    [-488.33, 433.71],
    [-481.94, 433.72],
    [-481.95, 439.79],
    [-475.68, 439.8],
    [-475.68, 446.48],
    [-445.29, 446.51],
    [-445.3, 421.9],
    [-451.33, 421.92],
    [-451.35, 415.93],
    [-457.48, 415.95],
    [-457.51, 409.69],
    [-488.31, 409.75],
  ],
};

const tiers = [
  {
    ring: [
      [-488.33, 433.71],
      [-481.94, 433.72],
      [-481.95, 439.79],
      [-475.68, 439.8],
      [-475.68, 446.48],
      [-445.29, 446.51],
      [-445.3, 421.9],
      [-451.33, 421.92],
      [-451.35, 415.93],
      [-457.48, 415.95],
      [-457.51, 409.69],
      [-488.31, 409.75],
    ],
    bottom: 70.01,
    top: 183.57,
  },
  {
    ring: [
      [-477.33, 430.67],
      [-475.33, 431.68],
      [-474.33, 435.68],
      [-456.33, 436.69],
      [-454.33, 434.69],
      [-454.32, 427.69],
      [-451.32, 425.7],
      [-451.33, 421.92],
      [-461.32, 419.69],
      [-477.32, 422.67],
    ],
    bottom: 183.57,
    top: 190.2,
  },
];

const white = finish('concrete.precast', [208, 213, 208], 0.24);
const panels = finish('panel.metal', [175, 185, 183], 0.27);
const green = finish('paint.gloss', [82, 117, 118], 0.17);
const frame = finish('steel.painted', [91, 115, 114], 0.19);
const glass = { tint: [121, 157, 156], mirror: 0.48, room: 'office' };

export const cwbPlace = streetLandmark(survey, (out) => {
  const [shaft, crown] = tiers;
  bandedTier(out, shaft.ring, shaft.bottom - 0.38, shaft.top, {
    wall: white,
    glazing: green,
    frame,
    glass,
    bay: 1.42,
    floor: 3.84,
    glassShare: 0.56,
    ledge: 0.15,
    edge(wall, length, i, a, b) {
      if (length < 20 || Math.min(a[1], b[1]) > 421) return false;
      const frontage = Math.abs(b[0] - a[0]) > 19;
      if (!frontage || out.lod === 2) return false;
      const base = shaft.bottom;
      const roof = shaft.top;
      const lobby = base + 5.99;
      const border = 0.48;
      pane(wall, border, length - border, base + 0.28, lobby - 0.22, -0.1, {
        n: Math.round(length / 1.82),
        m: 2,
        frame,
        glass: { room: 'shop', tint: [145, 156, 149], mirror: 0.25 },
      });
      wall.use(white).wall(0, border, base - 0.4, lobby, []);
      wall.use(white).wall(length - border, length, base - 0.4, lobby, []);
      wall.use(white).wall(border, length - border, base - 0.4, base + 0.28, []);
      const floors = 28;
      const stretch = (roof - lobby) / floors;
      for (let row = 0; row < floors; row++) {
        const y = lobby + row * stretch;
        strip(wall.use(white), 0, length, y, 0.45 * stretch, 0.18);
        pane(wall, border, length - border, y + 0.45 * stretch, y + stretch, -0.055, {
          n: Math.round(length / 1.42),
          frame,
          glass,
        });
        wall.use(white).wall(0, border, y + 0.45 * stretch, y + stretch, []);
        wall.use(white).wall(length - border, length, y + 0.45 * stretch, y + stretch, []);
      }
      return true;
    },
  });
  out.use(panels).prism(crown.ring, crown.bottom, crown.top, { top: 'roof.gravel' });
  sides(out, crown.ring, (wall, length) => {
    if (length < 19) return;
    label(wall, length * 0.6, crown.bottom + 2.31, 0.06, 8.8, 1.64, 'CWB', {
      ink: [55, 158, 148],
      lit: 'front',
      letters: 'grotesk.wide',
    });
  });
});
