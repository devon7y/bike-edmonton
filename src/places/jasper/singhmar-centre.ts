// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228706,
  name: 'NorQuest Singhmar Centre for Learning',
  key: 'singhmar-centre',
  at: [-1000.4, 41.0],
  ground: 63.68,
  top: 90.25,
  ring: [
    [-1027.18, 8.32],
    [-1027.12, 54.14],
    [-1022.41, 54.13],
    [-1022.41, 56.9],
    [-1013.76, 56.89],
    [-1013.75, 62.2],
    [-991.86, 62.16],
    [-991.87, 64.8],
    [-932.87, 64.71],
    [-932.97, -0.42],
    [-1014.34, -0.29],
    [-1014.32, 8.3],
  ],
};

const tiers = [
  {
    ring: [
      [-1027.18, 8.32],
      [-1027.12, 54.14],
      [-1022.41, 54.13],
      [-1022.41, 56.9],
      [-1013.76, 56.89],
      [-1013.75, 62.2],
      [-991.86, 62.16],
      [-991.87, 64.8],
      [-932.87, 64.71],
      [-932.97, -0.42],
      [-1014.34, -0.29],
      [-1014.32, 8.3],
    ],
    bottom: 63.68,
    top: 84.51,
  },
  {
    ring: [
      [-995.9, 44.81],
      [-954.9, 44.74],
      [-952.91, 38.74],
      [-953.93, 22.74],
      [-955.94, 20.75],
      [-994.94, 21.81],
      [-997.94, 18.81],
      [-997.96, 4.81],
      [-1000.96, 3.81],
      [-1002.97, -0.18],
      [-1014.34, -0.29],
      [-1014.32, 8.3],
      [-1015.95, 10.84],
      [-1015.88, 56.84],
      [-1013.76, 56.89],
      [-1013.75, 62.2],
      [-997.87, 61.81],
      [-997.9, 46.81],
    ],
    bottom: 84.51,
    top: 90.25,
  },
];

const white = finish('panel.metal', [198, 204, 205], 0.17);
const dark = finish('panel.metal', [67, 77, 86], 0.2);
const concrete = finish('concrete.precast', [180, 178, 170], 0.28);
const blue = finish('paint.gloss', [75, 98, 119], 0.17);
const frame = finish('steel.painted', [77, 86, 91]);
const glass = { tint: [117, 152, 170], mirror: 0.41, room: 'office' };
const lobbyGlass = { tint: [153, 172, 170], mirror: 0.18, room: 'lobby' };
const { ground: base, ring } = survey;

function curtain(wall, from, to, bottom, top, material, glazing = glass) {
  if (wall.lod === 2) wall.use(blue).wall(from, to, bottom, top, []);
  else
    pane(wall, from, to, bottom, top, -0.034, {
      n: Math.max(1, Math.round((to - from) / 1.43)),
      m: 2,
      frame,
      glass: glazing,
    });
  strip(wall.use(material), from, to, top - 0.045, 0.29, 0.13);
}

export const singhmarCentre = streetLandmark(survey, (out) => {
  const [lower, upper] = tiers;
  const mezzanine = base + 6.97;
  sides(out, ring, (wall, length, i) => {
    wall.use(concrete).wall(0, length, base - 0.41, base + 0.29, []);
    if (length < 4.0 || (i >= 1 && i <= 7)) {
      wall.use(i < 8 ? dark : white).wall(0, length, base + 0.29, lower.top, []);
      return;
    }
    curtain(wall, 0, length, base + 0.29, mezzanine, white, lobbyGlass);
    const tallBay = i === 0 ? length * 0.25 : i === 9 ? length * 0.21 : 0.0;
    const windowBay = i === 0 ? length * 0.68 : length * 0.8;
    wall.use(white).wall(0, tallBay, mezzanine, lower.top, []);
    for (const y of [mezzanine, mezzanine + 4.65, mezzanine + 9.28]) {
      const y1 = Math.min(lower.top, y + 2.46);
      if (y1 <= y) continue;
      curtain(wall, tallBay, windowBay, y, y1, white);
      if (y1 < lower.top) wall.use(white).wall(tallBay, windowBay, y1, Math.min(lower.top, y + 4.65), []);
    }
    wall.use(dark).wall(windowBay, length, mezzanine, lower.top, []);
    if (i === 0) {
      const entry = length * 0.77;
      wall.use(white).box(entry, mezzanine - 0.36, 1.5, length * 0.38, 0.44, 3.0, ['back']);
      label(wall, length * 0.15, base + 15.17, 0.075, length * 0.27, 0.88, 'NORQUEST COLLEGE', {
        ink: [188, 48, 56],
        letters: 'grotesk.wide',
        lit: 'front',
      });
      label(wall, entry, mezzanine - 0.11, 3.014, length * 0.37, 0.43, 'SINGHMAR CENTRE FOR LEARNING', {
        ink: [61, 63, 68],
      });
    }
  });
  roof(out.use(white), ring, lower.top - 0.15, { parapet: 0.15 });
  sides(out, upper.ring, (wall, length, _, a, b) => {
    const overlook = Math.abs(b[0] - a[0]) > 13 || (a[0] < -1014 && b[0] < -1014);
    const material = overlook ? dark : white;
    const holes = [];
    if (overlook && length > 2.8) {
      for (let x = 0.84; x < length - 0.79; x += 1.55)
        holes.push({ x: x - 0.21, y: upper.bottom + 1.03, w: 0.42, h: 2.67, fill: 'fixed', frame, glass, depth: 0.18 });
    }
    wall.use(material).wall(0, length, upper.bottom, upper.top - 0.21, holes);
  });
  roof(out.use(dark), upper.ring, upper.top - 0.21, { parapet: 0.21 });
});
