// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, shopGlass, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228652,
  name: 'Jasper 105 Dental Building',
  key: 'jasper-105-dental',
  at: [-693.7, 428.5],
  ground: 69.23,
  top: 80.91,
  ring: [
    [-701.83, 451.67],
    [-685.11, 451.64],
    [-685.8, 405.09],
    [-702.24, 405.56],
  ],
};

const white = finish('concrete.precast', [205, 201, 188], 0.26);
const marble = finish('panel.stone', [174, 167, 151], 0.27);
const dark = finish('paint.gloss', [66, 75, 79]);
const frame = finish('steel.painted', [77, 87, 87]);
const cafe = finish('steel.painted', [47, 43, 41]);
const glass = { tint: [123, 141, 149], mirror: 0.27, room: 'office' };
const { ground: base, top, ring } = survey;

export const jasper105Dental = streetLandmark(survey, (out) => {
  const fascia = base + 3.12;
  const heel = top - 0.62;
  sides(out, ring, (wall, length, i) => {
    const street = i === 2;
    const side = i === 1;
    const left = street ? 1.04 : side ? length * 0.58 : length;
    const right = street ? length - 1.05 : side ? length - 0.84 : length;
    const panels = Math.max(1, Math.round((right - left) / 1.58));
    wall.use(marble).wall(0, length, base - 0.43, base + 0.35, []);
    wall.use(white).wall(0, left, base + 0.35, heel, []);
    if (right > left) {
      wall.use(white).wall(right, length, base + 0.35, heel, []);
      if (wall.lod < 2) {
        pane(wall, left, right, base + 0.35, fascia, -0.16, {
          n: Math.round(panels * 1.6),
          m: 2,
          frame,
          glass: shopGlass,
        });
        for (let j = 0; j < 3; j++) {
          const y0 = fascia + 0.46 + j * ((heel - fascia - 0.47) / 3);
          const y1 = fascia + 0.46 + (j + 1) * ((heel - fascia - 0.47) / 3);
          pane(wall, left, right, y0, y1 - 0.31, -0.16, { n: panels, frame, glass });
          strip(wall.use(white), left, right, y1 - 0.31, 0.31, 0.24);
        }
      } else wall.use(dark).wall(left, right, base + 0.35, heel, []);
      strip(wall.use(cafe), left, right, fascia - 0.02, 0.47, 0.25);
      for (let j = 0; j <= panels; j++) {
        const x = left + ((right - left) * j) / panels;
        strip(wall.use(white), x - 0.09, x + 0.09, fascia + 0.45, heel - fascia - 0.45, street ? 0.38 : 0.17);
      }
    }
    wall.use(white).wall(0, length, heel, top - 0.25, []);
    if (street) {
      label(wall, length * 0.78, fascia + 0.21, 0.273, 5.42, 0.32, 'COFFEE BUREAU', {
        ink: [238, 224, 195],
        letters: 'grotesk.wide',
      });
      label(wall, length * 0.34, fascia + 0.22, 0.273, 6.65, 0.36, 'JASPER 105 DENTAL', { letters: 'grotesk.wide' });
    }
  });
  roof(out.use(white), ring, top - 0.25, { parapet: 0.25 });
});
