// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { darkMetal, finish, storefront, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 227377,
  name: 'Garneau Corner Shops',
  key: 'garneau-corner-shops',
  at: [-1409.9, 2386.6],
  ground: 74.4,
  top: 79.45,
  ring: [
    [-1417.65, 2391.11],
    [-1404.75, 2391.23],
    [-1403.41, 2390.11],
    [-1402.83, 2381.79],
    [-1413.27, 2381.6],
    [-1414.65, 2383.77],
    [-1417.51, 2385.27],
  ],
};

const cream = finish('stucco', [219, 207, 173]);
const red = finish('paint.gloss', [158, 49, 40]);
const tile = finish('tile.subway', [45, 43, 43]);
const brick = finish('brick.brown', [144, 97, 76]);
const names = ['NOSH'];

export const garneauCornerShops = streetLandmark(survey, (out) => {
  sides(out, survey.ring, (wall, length, i) => {
    const onStreet = i === 2;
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
  const side = out.at(-1408.2, 0, 2388.5, -Math.PI / 2);
  side.use(darkMetal).box(0, 79.45, 0, 0.22, 1.75, 0.22);
  side.use(finish('panel.metal', [211, 211, 204], 0.2)).box(0, 80.77, 0.02, 5.3, 2.48, 0.28);
});
