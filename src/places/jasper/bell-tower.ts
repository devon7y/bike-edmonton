// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228583,
  name: 'Bell Tower',
  key: 'bell-tower',
  at: [-225.7, -62.3],
  ground: 67.62,
  top: 195.97,
  ring: [
    [-244.19, -50.21],
    [-244.53, -43.75],
    [-219.07, -43.87],
    [-216.26, -40.87],
    [-212.86, -44.05],
    [-207.14, -44.13],
    [-207.52, -67.31],
    [-204.17, -71.78],
    [-207.3, -74.17],
    [-207.41, -81.08],
    [-232.14, -80.85],
    [-234.86, -83.92],
    [-237.64, -80.82],
    [-244.39, -80.89],
    [-244.28, -56.13],
    [-247.01, -53.04],
  ],
};

const white = finish('concrete.precast', [211, 211, 203], 0.28);
const dark = finish('paint.gloss', [72, 94, 114]);
const frame = finish('steel.painted', [111, 127, 135]);
const glass = { tint: [125, 151, 179], mirror: 0.48, room: 'office' };
const lobby = { tint: [144, 157, 152], mirror: 0.26, room: 'shop' };
const { ground: base, top, ring } = survey;

export const bellTower = streetLandmark(survey, (out) => {
  bandedTier(out, ring, base - 0.38, base + 13.3, {
    wall: white,
    glazing: dark,
    frame,
    glass: lobby,
    bay: 2.12,
    floor: 4.4,
    glassShare: 0.64,
    close: false,
  });
  sides(out, ring, (wall, length, i) => {
    const y0 = base + 13.3;
    const y1 = top - 7.1;
    const inset = Math.min(0.88, length * 0.18);
    const storeys = out.lod < 2 ? 28 : 6;
    const step = (y1 - y0) / storeys;
    if (length > 5.4) {
      wall.use(white).wall(0, inset, y0, y1, []);
      wall.use(white).wall(length - inset, length, y0, y1, []);
      for (let floor = 0; floor < storeys; floor++) {
        const y = y0 + floor * step;
        const sill = y + step * 0.41;
        strip(wall.use(white), inset, length - inset, y, sill - y, 0.11);
        if (out.lod === 2) wall.use(dark).wall(inset, length - inset, sill, y + step, []);
        else
          pane(wall, inset, length - inset, sill, y + step, -0.04, {
            n: Math.max(1, Math.round((length - 2 * inset) / 1.64)),
            frame,
            glass,
          });
      }
    } else wall.use(white).wall(0, length, y0, y1, []);
    wall.use(white).wall(0, length, y1, top - 0.33, []);
    if (i === 8 && out.lod < 2) {
      wall.use(dark).box(length / 2, base + 3.9, 0.76, length - 0.36, 0.42, 1.51, ['back']);
      label(wall, length / 2, base + 4.11, 1.56, length - 0.84, 0.42, 'JOEY', { letters: 'grotesk.wide' });
    }
    if (i === 12)
      label(wall, length / 2, base + 4.76, 0.06, length - 1.16, 0.39, '10104 103 AVENUE', { ink: [57, 65, 69] });
  });
  if (out.lod < 2)
    sides(out, ring, (wall, length) => {
      if (length > 24)
        label(wall, length * 0.2, top - 3.6, 0.2, 6.6, 3, 'Bell', { ink: [28, 74, 150], letters: 'grotesk.bold' });
    });
  roof(out.use(white), ring, top - 0.33, { parapet: 0.33 });
});
