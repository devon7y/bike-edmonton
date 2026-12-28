// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 214877,
  name: 'Lillo’s School of Modern Music',
  key: 'lillos-music',
  at: [-1327.6, 2904.5],
  ground: 71.36,
  top: 79.99,
  ring: [
    [-1322.65, 2919.46],
    [-1322.73, 2889.52],
    [-1332.6, 2889.54],
    [-1332.52, 2919.48],
  ],
};

const dullBrick = finish('brick.brown', [145, 117, 99], 0.28);
const concrete = finish('concrete.precast', [193, 189, 174], 0.29);
const green = finish('panel.metal', [77, 118, 105], 0.3);
const shadow = finish('paint.gloss', [75, 105, 102], 0.22);
const gold = finish('cloth', [218, 181, 79], 0.3);
const metal = finish('steel.painted', [80, 79, 72]);
const upperGlass = { tint: [105, 148, 124], mirror: 0.36, room: 'office' };

export const lillosMusic = streetLandmark(survey, (out) => {
  const { ring, ground: base, top } = survey;
  sides(out, ring, (wall, length, i) => {
    if (i !== 3) {
      wall.use(dullBrick).wall(0, length, base - 0.39, top - 0.25, []);
      return;
    }
    const x = length * 0.71;
    const fascia = base + 3.38;
    const openings = [
      aperture(x, base + 0.15, 1.72, 2.89, { frame: metal, fill: 'doors', glass: shopGlass }),
      aperture(length * 0.32, base + 0.55, length * 0.51, 2.49, {
        frame: metal,
        fill: 'fixed',
        panes: [3, 2],
        glass: shopGlass,
      }),
      aperture(length * 0.9, base + 0.55, length * 0.13, 2.49, {
        frame: metal,
        fill: 'fixed',
        panes: [1, 2],
        glass: shopGlass,
      }),
    ];
    wall.use(concrete).wall(0, length, base - 0.39, fascia, openings);
    wall.use(concrete).wall(0, 0.32, fascia, top - 0.25, []);
    wall.use(concrete).wall(length - 0.32, length, fascia, top - 0.25, []);
    const left = 0.32;
    const right = length - 0.32;
    const sill = base + 4.29;
    const head = top - 0.75;
    if (out.lod < 2) {
      const step = (right - left) / 5;
      for (let j = 0; j < 5; j++) {
        const from = left + j * step;
        if (j % 2 === 1) wall.use(green).wall(from, from + step, sill, head, []);
        else pane(wall, from, from + step, sill, head, -0.07, { n: 1, m: 2, frame: metal, glass: upperGlass });
      }
    } else wall.use(shadow).wall(left, right, sill, head, []);
    strip(wall.use(green), left, right, fascia, sill - fascia, 0.105);
    strip(wall.use(concrete), left, right, head, top - 0.25 - head, 0.13);
    const shell = [
      [0.02, 0.58],
      [0.35, 0.47],
      [0.79, 0.22],
      [1.07, -0.12],
    ];
    for (let section = 0; section < shell.length - 1; section++) {
      const [z0, y0] = shell[section];
      const [z1, y1] = shell[section + 1];
      wall.use(gold).face([
        [left, fascia + y1, z1],
        [right, fascia + y1, z1],
        [right, fascia + y0, z0],
        [left, fascia + y0, z0],
      ]);
    }
    strip(wall.at(0, 0, 1.075).use(gold), left, right, fascia - 0.28, 0.17, 0.04);
    label(wall, length / 2, base + 4.08, 0.12, length - 1.0, 0.35, "LILLO'S MUSIC", { ink: [237, 220, 170] });
  });
  roof(out.use(concrete), ring, top - 0.25, { parapet: 0.25 });
});
