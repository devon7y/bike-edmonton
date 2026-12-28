// @ts-nocheck

import { facing, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, storefront, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228696,
  name: 'Capital Centre',
  key: 'capital-centre',
  at: [-1124.9, 253.7],
  ground: 64.16,
  top: 102.09,
  ring: [
    [-1141.67, 196.08],
    [-1141.39, 233.31],
    [-1136.92, 233.27],
    [-1136.81, 247.19],
    [-1141.77, 247.24],
    [-1141.49, 282.76],
    [-1136.83, 282.73],
    [-1136.73, 295.19],
    [-1136.73, 295.93],
    [-1141.6, 295.96],
    [-1141.41, 319.06],
    [-1124.58, 318.92],
    [-1124.62, 314.65],
    [-1116.39, 314.58],
    [-1116.43, 309.11],
    [-1109.51, 309.05],
    [-1109.82, 271.52],
    [-1110.76, 271.53],
    [-1110.86, 258.28],
    [-1109.65, 257.92],
    [-1109.86, 224.5],
    [-1111.26, 224.51],
    [-1111.37, 209.26],
    [-1109.98, 209.25],
    [-1110.2, 178.89],
    [-1122.28, 178.97],
    [-1122.19, 190.43],
    [-1130.11, 190.49],
    [-1130.07, 195.99],
  ],
};

const tiers = [
  {
    ring: [
      [-1141.67, 196.08],
      [-1141.39, 233.31],
      [-1136.92, 233.27],
      [-1136.81, 247.19],
      [-1141.77, 247.24],
      [-1141.49, 282.76],
      [-1136.83, 282.73],
      [-1136.73, 295.19],
      [-1136.73, 295.93],
      [-1141.6, 295.96],
      [-1141.41, 319.06],
      [-1124.58, 318.92],
      [-1124.62, 314.65],
      [-1116.39, 314.58],
      [-1116.43, 309.11],
      [-1109.51, 309.05],
      [-1109.82, 271.52],
      [-1110.76, 271.53],
      [-1110.86, 258.28],
      [-1109.65, 257.92],
      [-1109.86, 224.5],
      [-1111.26, 224.51],
      [-1111.37, 209.26],
      [-1109.98, 209.25],
      [-1110.2, 178.89],
      [-1122.28, 178.97],
      [-1122.19, 190.43],
      [-1130.11, 190.49],
      [-1130.07, 195.99],
    ],
    bottom: 64.16,
    top: 77.56,
  },
  {
    ring: [
      [-1122.19, 190.43],
      [-1130.11, 190.49],
      [-1130.07, 195.99],
      [-1136.87, 196.04],
      [-1136.92, 233.27],
      [-1130.73, 235.96],
      [-1129.7, 243.96],
      [-1131.69, 245.97],
      [-1136.81, 247.19],
      [-1136.83, 282.73],
      [-1136.56, 284.98],
      [-1131.56, 284.97],
      [-1129.55, 286.96],
      [-1129.53, 292.96],
      [-1131.52, 294.97],
      [-1136.73, 295.19],
      [-1136.73, 295.93],
      [-1137.44, 318.99],
      [-1124.58, 318.92],
      [-1124.62, 314.65],
      [-1116.39, 314.58],
      [-1116.43, 309.11],
      [-1111.47, 308.9],
      [-1110.76, 271.53],
      [-1111.61, 269.9],
      [-1114.61, 268.91],
      [-1114.64, 261.91],
      [-1111.64, 260.9],
      [-1110.86, 258.28],
      [-1109.65, 257.92],
      [-1109.86, 224.5],
      [-1111.26, 224.51],
      [-1113.77, 223.9],
      [-1116.79, 218.91],
      [-1115.81, 211.91],
      [-1111.81, 210.9],
      [-1111.37, 209.26],
      [-1109.98, 209.25],
      [-1111.9, 185.9],
      [-1121.9, 185.93],
    ],
    bottom: 77.56,
    top: 91.93,
  },
  {
    ring: [
      [-1127.75, 229.95],
      [-1127.7, 244.95],
      [-1135.68, 248.98],
      [-1136.83, 282.73],
      [-1131.56, 282.97],
      [-1127.55, 286.95],
      [-1128.52, 293.95],
      [-1136.51, 298.98],
      [-1135.44, 318.98],
      [-1124.58, 318.92],
      [-1124.62, 314.65],
      [-1116.39, 314.58],
      [-1116.43, 309.11],
      [-1111.47, 308.9],
      [-1110.76, 271.53],
      [-1115.6, 270.91],
      [-1116.61, 268.91],
      [-1115.64, 259.91],
      [-1110.86, 258.28],
      [-1109.65, 257.92],
      [-1111.76, 225.9],
      [-1125.75, 227.94],
    ],
    bottom: 91.93,
    top: 102.09,
  },
];

const brick = finish('brick.face', [160, 80, 65], 0.27);
const darkBrick = finish('brick.brown', [107, 69, 56], 0.25);
const pale = finish('concrete.precast', [214, 205, 187], 0.24);
const frame = finish('steel.painted', [64, 65, 61]);
const dark = finish('paint.gloss', [80, 93, 91], 0.18);
const glass = { tint: [129, 150, 151], mirror: 0.26, room: 'flat' };
const { ground: base } = survey;

export const capitalCentre = streetLandmark(survey, (out) => {
  const [podium, ...upper] = tiers;
  sides(out, podium.ring, (wall, length, i, a, b) => {
    const shops = facing(a, b) === 'w' && length >= 9.4;
    const openings = [];
    if (shops) {
      const count = Math.round(length / 5.93);
      const step = length / count;
      for (let j = 0; j < count; j++) {
        const left = j * step + 0.28;
        const right = (j + 1) * step - 0.28;
        storefront(wall, openings, left, right, base + 0.12, base + 3.62, { trim: frame });
        if (wall.lod < 2 || j % 2 === 0) {
          const x = left + (right - left) * 0.06;
          const y0 = base + 3.92;
          const y1 = base + 8.73;
          const depth = 1.59;
          const raking = wall.use(brick);
          raking.face([
            [x - 0.29, y0, depth],
            [x + 0.29, y0, depth],
            [x + 0.29, y1, 0.07],
            [x - 0.29, y1, 0.07],
          ]);
          raking.face([
            [x - 0.29, y0, 0.02],
            [x - 0.29, y0, depth],
            [x - 0.29, y1, 0.07],
          ]);
          raking.face([
            [x + 0.29, y0, depth],
            [x + 0.29, y0, 0.02],
            [x + 0.29, y1, 0.07],
          ]);
        }
      }
      strip(wall.use(pale), 0, length, base + 3.6, 0.42, 0.27);
    }
    wall.use(darkBrick).wall(0, length, base - 0.45, base + 4.06, openings);
    wall.use(brick).wall(0, length, base + 4.06, podium.top, []);
    if (i === 10 || i === 24) strip(wall.use(pale), 0, length, base + 3.52, 0.31, 0.35);
  });
  roof(out.use(brick), podium.ring, podium.top, { parapet: 0 });
  for (const tier of upper) {
    if (out.lod === 2) {
      sides(out, tier.ring, (wall, length, _, a, b) => {
        wall.use(brick).wall(0, length, tier.bottom, tier.top, []);
        if (length >= 7 && facing(a, b) === 'w')
          strip(wall.use(pale), 0, length, tier.bottom + (tier.top - tier.bottom) * 0.48, 0.86, 0.24);
      });
      roof(out.use(brick), tier.ring, tier.top, { parapet: 0 });
      continue;
    }
    bandedTier(out, tier.ring, tier.bottom, tier.top, {
      wall: brick,
      glazing: dark,
      frame,
      glass,
      floor: 3.52,
      bay: 2.29,
      glassShare: 0.63,
    });
    sides(out, tier.ring, (wall, length, _, a, b) => {
      if (length < 6 || !['w', 'e'].includes(facing(a, b))) return;
      const floors = Math.round((tier.top - tier.bottom) / 3.52);
      const bays = Math.round(length / 5.25);
      const step = length / bays;
      for (let k = 0; k < floors; k++) {
        const y = tier.bottom + (k * (tier.top - tier.bottom)) / floors;
        for (let j = 0; j < bays; j++) {
          const x = j * step + step * 0.52;
          wall.use(pale).box(x, y, 0.62, step * 0.72, 0.19, 1.24, ['back']);
          strip(wall.at(0, 0, 1.17).use(pale), x - step * 0.36, x + step * 0.36, y + 0.19, 0.84, 0.1);
        }
      }
    });
  }
});
