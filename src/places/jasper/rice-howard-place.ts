// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228568,
  name: 'Rice Howard Place',
  key: 'rice-howard-place',
  at: [-124.1, 325.5],
  ground: 67.32,
  top: 180.32,
  ring: [
    [-165.41, 270.53],
    [-173.03, 281.72],
    [-172.06, 292.12],
    [-172.99, 293.54],
    [-171.77, 304.58],
    [-173.13, 306.55],
    [-172.3, 315.82],
    [-144.22, 313.32],
    [-142.1, 333.02],
    [-132.55, 332.09],
    [-129.49, 357.77],
    [-118.62, 356.81],
    [-111.78, 361.91],
    [-110.27, 359.9],
    [-107.46, 361.1],
    [-105.58, 358.73],
    [-103.28, 360.56],
    [-90.21, 344.15],
    [-92.64, 342.22],
    [-90.51, 339.53],
    [-92.86, 337.68],
    [-90.67, 334.93],
    [-93.35, 332.8],
    [-91.29, 330.21],
    [-93.87, 328.17],
    [-99.86, 273.96],
    [-110.67, 264.79],
  ],
};

const tiers = [
  {
    ring: [
      [-164.38, 278.68],
      [-161.77, 307.89],
      [-141.78, 306.11],
      [-142.55, 297.5],
      [-134.62, 287.16],
      [-126.52, 286.26],
      [-128.67, 267.19],
      [-157.59, 270.42],
    ],
    bottom: 72.82,
    top: 154.32,
  },
  {
    ring: [
      [-99.86, 273.96],
      [-110.67, 264.79],
      [-128.67, 267.19],
      [-165.41, 270.53],
      [-173.03, 281.72],
      [-172.06, 292.12],
      [-172.99, 293.54],
      [-171.77, 304.58],
      [-173.13, 306.55],
      [-172.3, 315.82],
      [-144.22, 313.32],
      [-142.1, 333.02],
      [-132.55, 332.09],
      [-129.49, 357.77],
      [-118.62, 356.81],
      [-111.78, 361.91],
      [-110.27, 359.9],
      [-107.46, 361.1],
      [-105.58, 358.73],
      [-103.28, 360.56],
      [-90.21, 344.15],
      [-92.64, 342.22],
      [-90.51, 339.53],
      [-92.86, 337.68],
      [-90.67, 334.93],
      [-93.35, 332.8],
      [-91.29, 330.21],
      [-93.87, 328.17],
    ],
    bottom: 67.32,
    top: 73.82,
  },
  {
    ring: [
      [-133.64, 312.7],
      [-131.75, 331.74],
      [-102.32, 328.61],
      [-95.63, 319.35],
      [-99.21, 290.63],
      [-117.87, 292.36],
      [-116.92, 301.23],
      [-124.84, 311.74],
    ],
    bottom: 72.82,
    top: 180.32,
  },
];

const stone = finish('panel.stone', [171, 146, 129], 0.26);
const granite = finish('panel.stone', [117, 104, 99], 0.22);
const blue = finish('paint.gloss', [55, 77, 105], 0.13);
const frame = finish('steel.painted', [82, 93, 110], 0.17);
const glass = { tint: [97, 121, 150], room: 'office', mirror: 0.66 };
const streetGlass = { tint: [143, 149, 148], room: 'shop', mirror: 0.27 };

export const riceHowardPlace = streetLandmark(survey, (out) => {
  const [short, podium, tall] = tiers;
  sides(out, podium.ring, (wall, length, _i, a, b) => {
    const y = podium.bottom;
    const centre = length / 2;
    const atrium = length > 10 && (a[0] + b[0]) / 2 < -143 && (a[1] + b[1]) / 2 < 331;
    const rail = atrium ? stone : granite;
    wall.use(rail).wall(0, length, y - 0.37, y + 0.34, []);
    if (length < 2.5) wall.use(rail).wall(0, length, y + 0.34, podium.top, []);
    else {
      const rim = atrium ? length * 0.13 : length * 0.08;
      pane(wall, rim, length - rim, y + 0.34, podium.top - 0.39, -0.06, {
        n: Math.max(1, Math.round(length / 1.84)),
        m: 2,
        frame,
        glass: streetGlass,
      });
      wall.use(rail).wall(0, rim, y + 0.34, podium.top, []);
      wall.use(rail).wall(length - rim, length, y + 0.34, podium.top, []);
      strip(wall.use(stone), 0, length, podium.top - 0.4, 0.43, atrium ? 0.46 : 0.17);
    }
    if (atrium && length > 12.5 && a[0] < -148 && b[0] < -148) {
      wall.use(stone).box(centre, y + 3.99, 0.61, length * 0.89, 0.37, 1.25);
      label(wall, centre, y + 4.3, 1.27, length * 0.81, 0.57, 'RICE HOWARD PLACE', { letters: 'grotesk.wide' });
    }
  });
  roof(out.use(stone), podium.ring, podium.top - 0.2, { parapet: 0.2 });
  for (const tower of [short, tall])
    bandedTier(out, tower.ring, tower.bottom, tower.top, {
      wall: blue,
      glazing: blue,
      frame,
      glass,
      bay: 1.55,
      floor: 3.92,
      glassShare: 0.89,
      ledge: 0.07,
    });
});
