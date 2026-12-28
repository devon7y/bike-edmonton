// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241286,
  name: 'ATB Place',
  key: 'telus-house',
  at: [-14.7, 428.0],
  ground: 66.83,
  top: 74.48,
  ring: [
    [-34.56, 391.33],
    [-34.42, 398.13],
    [-33.28, 398.23],
    [-29.28, 434.56],
    [-26.32, 436.23],
    [-15.42, 435.36],
    [-10.78, 478.9],
    [-2.87, 478.07],
    [-2.52, 480.17],
    [4.91, 479.27],
    [0.95, 440.59],
    [-4.17, 441.0],
    [-4.97, 434.99],
    [-0.89, 434.59],
    [-3.01, 432.47],
    [-7.72, 395.06],
    [-15.71, 395.85],
    [-16.42, 390.87],
    [-28.9, 392.54],
    [-29.02, 391.07],
  ],
};

const stone = finish('panel.metal', [58, 60, 64], 0.2);
const brick = finish('panel.metal', [69, 68, 70], 0.27);
const shadow = finish('paint.gloss', [67, 84, 96], 0.25);
const frame = finish('steel.painted', [69, 79, 83]);
const retail = { tint: [147, 161, 150], mirror: 0.26, room: 'shop' };
export const telusHouse = streetLandmark(survey, (out) => {
  const { ring, ground } = survey;
  const podium = ground + 7.65;
  sides(out, ring, (wall, length, i) => {
    wall.use(stone).wall(0, length, ground - 0.45, ground + 0.53, []);
    const glazed = length >= 6 && [1, 2, 12, 13, 16, 17].includes(i);
    if (glazed && out.lod < 2)
      pane(wall, 0.28, length - 0.28, ground + 0.53, podium - 1.65, -0.07, {
        n: Math.round(length / 1.75),
        m: 2,
        frame,
        glass: retail,
      });
    else wall.use(glazed ? shadow : stone).wall(0, length, ground + 0.53, podium - 1.65, []);
    strip(wall.use(brick), 0, length, podium - 1.65, 1.52, 0.22);
    if (i === 2) label(wall, length * 0.62, podium - 0.87, 0.25, 8.8, 0.57, 'ATB PLACE', { ink: [190, 221, 236] });
  });
  roof(out.use(brick), ring, podium - 0.21, { parapet: 0.21 });
});
