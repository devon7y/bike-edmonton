// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228649,
  name: 'Energy Square',
  key: 'energy-square',
  at: [-769.9, 352.8],
  ground: 68.33,
  top: 118.6,
  ring: [
    [-783.04, 333.61],
    [-782.85, 372.12],
    [-756.63, 372.46],
    [-756.91, 332.82],
  ],
};

const frame = finish('steel.painted', [97, 81, 64], 0.19);
const pale = finish('panel.metal', [196, 180, 152], 0.23);
const stone = finish('stone.granite', [146, 130, 111], 0.29);
const umber = finish('paint.gloss', [126, 91, 58], 0.25);
const mirror = { tint: [177, 143, 106], mirror: 0.69, room: 'office' };
const lobby = { tint: [155, 154, 130], mirror: 0.27, room: 'lobby' };
const { ground: base, top, ring } = survey;

export const energySquare = streetLandmark(survey, (out) => {
  sides(out, ring, (wall, length, i) => {
    const entrance = base + 4.97;
    const cornice = top - 1.14;
    const near = out.lod < 2;
    const bays = Math.round(length / 1.78);
    const storeys = near ? 13 : 7;
    wall.use(stone).wall(0, length, base - 0.4, base + 0.46, []);
    if (near)
      pane(wall, 0.43, length - 0.43, base + 0.46, entrance - 0.64, -0.1, { n: bays, m: 2, frame, glass: lobby });
    else wall.use(umber).wall(0, length, base + 0.46, entrance, []);
    strip(wall.use(stone), 0, length, entrance - 0.64, 0.67, 0.28);
    if (i < 2) {
      wall.use(frame).box(length * 0.52, entrance - 0.63, 0.78, 9.8, 0.18, 1.56, ['back']);
      label(wall, length * 0.52, entrance - 0.56, 1.59, 8.3, 0.4, 'ENERGY SQUARE');
    }
    for (let j = 0; j < storeys; j++) {
      const step = (cornice - entrance) / storeys;
      const y = entrance + j * step;
      strip(wall.use(frame), 0, length, y, near ? 0.39 : 0.59, 0.095);
      if (near) pane(wall, 0, length, y + 0.38, y + step, -0.039, { n: bays, m: 2, frame, glass: mirror });
      else wall.use(umber).wall(0, length, y + 0.59, y + step, []);
    }
    const ribs = near ? bays : Math.ceil(bays / 2);
    for (let j = 0; j <= ribs; j++) {
      const x = (length * j) / ribs;
      strip(wall.use(pale), Math.max(0, x - 0.058), Math.min(length, x + 0.058), entrance, cornice - entrance, 0.16);
    }
    strip(wall.use(pale), 0, length, cornice, 0.87, 0.19);
  });
  roof(out.use(stone), ring, top - 0.27, { parapet: 0.27 });
});
