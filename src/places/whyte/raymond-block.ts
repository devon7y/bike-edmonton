// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, storefront, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217170,
  name: 'Raymond Block',
  key: 'raymond-block',
  at: [-574.8, 2963.6],
  ground: 71.06,
  top: 96.06,
  ring: [
    [-602.69, 2952.08],
    [-602.49, 2985.98],
    [-534.54, 2985.55],
    [-534.78, 2946.87],
    [-599.62, 2947.27],
  ],
};

const brick = finish('brick.face', [160, 79, 56], 0.19);
const pale = finish('panel.stone', [196, 185, 170], 0.14);
const charcoal = finish('panel.metal', [70, 70, 64]);
const black = finish('steel.painted', [39, 42, 41]);
const mustard = finish('steel.painted', [138, 98, 59]);
const upperGlass = { room: 'flat', tint: [135, 161, 168], mirror: 0.29 };
const { ground: base, top, ring } = survey;

export const raymondBlock = streetLandmark(survey, (out) => {
  sides(out, ring, (wall, length, i) => {
    const main = i === 3 || i === 0;
    const count = Math.max(1, Math.round(length / 5.15));
    const width = length / count;
    const podium = base + 8.88;
    const openings = [];
    for (let bay = 0; bay < count; bay++) {
      const from = bay * width + 0.23;
      const to = (bay + 1) * width - 0.23;
      const centre = (from + to) / 2;
      if (main) {
        let name;
        if (i === 3 && bay === count - 2) name = 'LAN NOODLE';
        if (i === 3 && bay === count - 1) name = 'REMEDY CAFE';
        storefront(wall, openings, from, to, base, base + 3.69, {
          name,
          trim: name === 'REMEDY CAFE' ? mustard : black,
        });
      } else if (width > 2.5) {
        openings.push(
          aperture(centre, base + 0.2, Math.min(2.8, width - 0.6), 3.15, {
            frame: black,
            fill: 'fixed',
            glass: shopGlass,
          }),
        );
      }
      if (width > 2)
        openings.push(
          aperture(centre, base + 5.08, Math.min(3.4, width - 0.65), 2.53, {
            frame: black,
            fill: 'fixed',
            panes: [3, 2],
          }),
        );
    }
    const podiumShape = i === 4 ? pale : brick;
    wall.use(podiumShape).wall(0, length, base - 0.36, podium, openings);
    strip(wall.use(pale), 0, length, podium - 0.28, 0.34, 0.26);
    if (i === 4) label(wall, length / 2, base + 4.05, 0.08, 4.9, 0.39, 'RAYMOND BLOCK', { ink: [65, 56, 48] });
    const step = (top - podium - 0.32) / 4;
    for (let bay = 0; bay < count; bay++) {
      const a = bay * width;
      const b = a + width;
      const tint = bay % 6 === 0 ? charcoal : pale;
      const balcony = main && bay % 3 === 1;
      const front = wall.at(a, 0, balcony ? -0.98 : 0);
      const border = Math.min(0.65, width * 0.19);
      for (let floor = 0; floor < 4; floor++) {
        const y = podium + floor * step;
        front.use(tint).wall(0, width, y, y + 0.6, []);
        front.use(tint).wall(0, border, y + 0.6, y + step - 0.32, []);
        front.use(tint).wall(width - border, width, y + 0.6, y + step - 0.32, []);
        pane(front, border, width - border, y + 0.6, y + step - 0.32, 0, {
          n: 3,
          m: 2,
          frame: black,
          glass: upperGlass,
        });
        strip(wall.use(pale), a, b, y + step - 0.32, 0.32, balcony ? 0.26 : 0.08);
        if (balcony && out.lod < 2) {
          wall.use(pale).box(a + width / 2, y, -0.29, width, 0.18, 1.42);
          pane(wall, a + 0.12, b - 0.12, y + 0.17, y + 1.12, 0.42, {
            n: 3,
            frame: black,
            glass: { tint: [125, 138, 143], mirror: 0.21 },
          });
          strip(wall.at(0, 0, 0.42).use(black), a, b, y + 1.08, 0.065, 0.06);
        }
      }
    }
  });
  roof(out.use(pale), ring, top - 0.32, { parapet: 0.32, coping: charcoal });
});
