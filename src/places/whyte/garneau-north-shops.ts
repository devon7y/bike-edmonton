// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { darkMetal, finish, storefront, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 227376,
  name: 'Garneau North Shop Row',
  key: 'garneau-north-shops',
  at: [-1410.9, 2364.8],
  ground: 74.8,
  top: 79.85,
  ring: [
    [-1403.06, 2376.63],
    [-1406.58, 2352.67],
    [-1417.23, 2351.9],
    [-1417.06, 2374.55],
    [-1415.2, 2374.69],
    [-1413.31, 2376.43],
  ],
};

const cream = finish('stucco', [219, 207, 173]);
const red = finish('paint.gloss', [158, 49, 40]);
const tile = finish('tile.subway', [45, 43, 43]);
const brick = finish('brick.brown', [144, 97, 76]);
const names = ['', 'LA POUTINE', ''];

export const garneauNorthShops = streetLandmark(survey, (out) => {
  sides(out, survey.ring, (wall, length, i) => {
    const onStreet = i === 0;
    const openings = [];
    if (onStreet) {
      const span = (length - 0.32) / names.length;
      names.forEach((name, j) =>
        storefront(wall, openings, 0.16 + j * span, 0.16 + (j + 1) * span, survey.ground + 0.07, survey.ground + 2.81, {
          name,
          trim: name ? tile : darkMetal,
        }),
      );
      const fascia = wall.use(cream);
      strip(fascia, 0, length, survey.top - 0.88, 0.69, 0.1);
      strip(wall.use(red), 0, length, survey.top - 0.49, 0.11, 0.12);
      strip(wall.use(tile), 0, length, survey.top - 0.16, 0.16, 0.18);
    }
    wall.use(onStreet ? cream : brick).wall(0, length, survey.ground - 0.24, survey.top - 0.13, openings);
  });
  roof(out.use(brick), survey.ring, survey.top - 0.22, { parapet: 0.22, coping: tile });
});
