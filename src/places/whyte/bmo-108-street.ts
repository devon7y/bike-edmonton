// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 214920,
  name: 'BMO Bank of Montreal at 108 Street',
  key: 'bmo-108-street',
  at: [-1223.0, 2905.3],
  ground: 71.06,
  top: 79.69,
  ring: [
    [-1233.25, 2892.23],
    [-1233.18, 2918.46],
    [-1212.75, 2918.41],
    [-1212.82, 2892.18],
  ],
};

const brick = finish('brick.face', [150, 82, 60], 0.32);
const stone = finish('concrete.precast', [198, 184, 159], 0.28);
const bronze = finish('steel.painted', [80, 62, 51]);
const shadow = finish('paint.gloss', [90, 74, 61], 0.2);
const blue = finish('panel.metal', [37, 78, 125], 0.24);
const glass = { tint: [145, 122, 103], mirror: 0.36, room: 'lobby' };
const { ground: base, top, ring } = survey;

export const bmo108Street = streetLandmark(survey, (out) => {
  const y0 = base + 0.7;
  const y1 = top - 1.65;
  sides(out, ring, (wall, length, i) => {
    const street = i === 1 || i === 2;
    wall.use(brick).wall(0, length, base - 0.39, y0, []);
    if (street && out.lod < 2)
      pane(wall, 0.25, length - 0.25, y0, y1, -0.18, {
        n: Math.round(length / 2),
        m: 2,
        frame: bronze,
        glass,
      });
    else wall.use(street ? shadow : brick).wall(0, length, y0, y1, []);
    if (street) {
      const bays = Math.round(length / 2.2);
      for (let j = 0; j <= bays; j++) {
        const x = (j * length) / bays;
        const entrance = i === 1 && Math.abs(x - length * 0.64) < 1.15;
        if (entrance) continue;
        strip(wall.use(brick), Math.max(0, x - 0.5), Math.min(length, x + 0.5), base - 0.19, y1 - base + 0.36, 0.46);
      }
    }
    wall.use(stone).face([
      [0, y1, 0.62],
      [length, y1, 0.62],
      [length, top - 0.28, -0.05],
      [0, top - 0.28, -0.05],
    ]);
    strip(wall.use(stone), 0, length, y1 - 0.12, 0.22, 0.5);
    if (i === 1) {
      const x = length * 0.61;
      wall.use(blue).box(x, y1 - 0.84, 0.48, 7.3, 0.57, 0.09, ['back']);
      label(wall, x, y1 - 0.55, 0.54, 6.78, 0.47, 'BMO BANK OF MONTREAL', { letters: 'grotesk.wide' });
    }
  });
  roof(out.use(stone), ring, top - 0.28, { parapet: 0.28 });
});
