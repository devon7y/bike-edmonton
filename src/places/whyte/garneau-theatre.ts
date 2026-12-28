// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { aperture, darkMetal, finish, label, shopGlass, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 227378,
  name: 'Garneau Theatre',
  key: 'garneau-theatre',
  at: [-1424.7, 2372.3],
  ground: 74.3,
  top: 88.7,
  ring: [
    [-1435.4, 2351.94],
    [-1435.32, 2390.96],
    [-1431.31, 2390.96],
    [-1431.31, 2392.64],
    [-1421.23, 2392.61],
    [-1421.23, 2391.25],
    [-1417.65, 2391.11],
    [-1417.51, 2385.27],
    [-1414.65, 2383.77],
    [-1413.27, 2381.6],
    [-1402.83, 2381.79],
    [-1403.06, 2376.63],
    [-1413.31, 2376.43],
    [-1415.2, 2374.69],
    [-1417.06, 2374.55],
    [-1417.23, 2351.9],
    [-1421.32, 2351.87],
    [-1421.31, 2350.55],
    [-1431.32, 2350.48],
    [-1431.33, 2351.94],
  ],
};

const brick = finish('brick.brown', [138, 89, 73]);
const stucco = finish('stucco', [224, 221, 209]);
const blackTile = finish('tile.subway', [45, 47, 44]);
const coping = finish('steel.painted', [45, 62, 75]);
const red = finish('paint.gloss', [130, 36, 38]);

export const garneauTheatre = streetLandmark(survey, (out) => {
  const steppedFront = (wall, length) => {
    const middle = length / 2;
    const base = 74.6;
    const doors = [middle - 1.43, middle, middle + 1.43].map((x) =>
      aperture(x, base + 0.08, 1.24, 2.86, { fill: 'doors', glass: shopGlass, depth: 0.26 }),
    );
    wall.use(blackTile).wall(0, length, base - 0.27, 77.98, doors);
    const crest = [
      [0, 80.45],
      [0.59, 80.45],
      [0.59, 82.75],
      [1.19, 82.75],
      [1.19, 84.25],
      [1.78, 84.25],
      [1.78, 85.24],
      [length - 1.78, 85.24],
      [length - 1.78, 84.25],
      [length - 1.19, 84.25],
      [length - 1.19, 82.75],
      [length - 0.59, 82.75],
      [length - 0.59, 80.45],
      [length, 80.45],
    ];
    const shell = wall.use(stucco);
    for (const [inset, low, high, depth] of [
      [0, 77.98, 80.45, 9.3],
      [0.59, 80.45, 82.75, 7.8],
      [1.19, 82.75, 84.25, 6.4],
      [1.78, 84.25, 85.24, 4.7],
    ])
      shell.box(middle, low, -depth / 2, length - inset * 2, high - low, depth, ['front', 'bottom']);
    wall.use(stucco).face([[0, 77.98, 0.04], [length, 77.98, 0.04], ...crest.map(([x, y]) => [x, y, 0.04]).reverse()]);
    for (const height of [80.25, 82.56, 84.05]) {
      const cut = height > 84 ? 1.05 : height > 82 ? 0.5 : 0;
      strip(wall.use(coping), cut, length - cut, height, 0.065, 0.09);
    }

    const marquee = wall.use(blackTile);
    marquee.box(middle, 77.58, 0.97, length + 0.37, 0.9, 1.94, ['back']);
    marquee.use(coping).box(middle, 78.46, 0.97, length + 0.49, 0.13, 1.99, ['back']);
    label(wall, middle, 78.11, 1.97, length, 0.61, 'METRO CINEMA', {
      board: [223, 217, 199],
      ink: [73, 35, 34],
      letters: 'tall.heavy',
    });

    const sign = middle + 0.43;
    wall.use(coping).box(sign, 78.54, 0.46, 1.24, 9.61, 0.93, ['back']);
    wall.use(stucco).box(sign, 78.71, 0.95, 0.99, 9.3, 0.085, ['back']);
    if (wall.lod === 2) {
      wall.use(red).box(sign, 80.6, 1.0, 0.24, 6.42, 0.04, ['back']);
    } else {
      for (let i = 0; i < 4; i++)
        strip(wall.at(0, 0, 1.005).use(coping), sign - 0.43, sign + 0.43, 87.62 + i * 0.117, 0.056, 0.028);
      for (const [i, letter] of [...'GARNEAU'].entries()) {
        label(wall, sign, 87.22 - i * 1.04, 1.02, 0.82, 0.77, letter, { ink: [150, 27, 33], letters: 'tall.heavy' });
      }
    }
  };

  sides(out, survey.ring, (wall, length, i) => {
    if (i === 10) {
      steppedFront(wall, length);
      return;
    }
    const entranceReturn = i === 9 || i === 11;
    const high = entranceReturn ? 79.42 : 85.59;
    const openings =
      entranceReturn && wall.lod < 2
        ? [aperture(length * 0.77, 74.66, 1.56, 2.74, { fill: 'fixed', glass: shopGlass, frame: darkMetal })]
        : [];
    wall.use(entranceReturn ? stucco : brick).wall(0, length, survey.ground - 0.3, high, openings);
    if (!entranceReturn && length > 8 && wall.lod < 2)
      for (const y of [79.1, 83.9]) strip(wall.use(coping), 0, length, y, 0.13, 0.08);
  });
  const hall = [
    [-1435.4, 2351.94],
    [-1435.32, 2390.96],
    [-1417.65, 2390.9],
    [-1417.23, 2351.9],
  ];
  sides(out, hall, (wall, length, side) => {
    if (side === 2) wall.use(brick).wall(0, length, 78.97, 85.58, []);
  });
  roof(out.use(brick), hall, 85.57, { parapet: 0.42, coping });
  const lobby = [
    [-1417.62, 2385.25],
    [-1402.83, 2381.79],
    [-1403.06, 2376.63],
    [-1417.1, 2374.55],
  ];
  roof(out.use(stucco), lobby, 79.35, { parapet: 0.22, coping });
  const cap = [
    [-1428.78, 2385.4],
    [-1428.97, 2390.44],
    [-1423.25, 2390.42],
    [-1422.56, 2384.23],
  ];
  out.use(brick).prism(cap, 85.56, 87, { top: 'roof.gravel' });
});
