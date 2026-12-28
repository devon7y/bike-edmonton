// @ts-nocheck

import { aperture, finish, label, masonry, storefront, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228681,
  name: 'Audreys Books',
  key: 'audreys-books',
  at: [-936.7, 354.7],
  ground: 66.8,
  top: 80.13,
  ring: [
    [-945.63, 332.31],
    [-945.17, 377.35],
    [-927.82, 377.18],
    [-928.27, 332.13],
  ],
};

const brick = finish('brick.face', [166, 90, 70], 0.3);
const stone = finish('stone.limestone', [205, 195, 170], 0.25);
const metal = finish('steel.painted', [65, 53, 49]);
const wine = finish('steel.painted', [98, 47, 60]);
const burgundy = finish('cloth', [112, 53, 63]);
const { ground: base } = survey;
const levels = [
  { y: base + 5.18, h: 1.95 },
  { y: base + 8.83, h: 2.14, head: 'arch' },
];
const elevations = {
  frame: metal,
  trim: stone,
  levels,
  bands: [base + 4.7, base + 8.4],
  cornice: { tall: 0.94, deep: 0.39, brackets: 0.65 },
};

export const audreysBooks = masonry(survey, {
  material: brick,
  coping: stone,
  edges: {
    1: {
      ...elevations,
      margin: 0.45,
      bays: 6,
      width: 1.15,
      details(wall, length, holes) {
        storefront(wall, holes, 0.54, 6.06, base, base + 3.37, { trim: wine, awning: burgundy });
        storefront(wall, holes, 6.23, length - 0.55, base, base + 3.37, {
          trim: wine,
          awning: burgundy,
        });
        label(wall, (6.23 + length - 0.55) / 2, base + 4.16, 0.032, length - 7.2, 0.42, 'AUDREYS BOOKS', {
          ink: [239, 220, 185],
          board: [98, 47, 60],
        });
      },
    },
    2: {
      ...elevations,
      margin: 0.8,
      bays: 14,
      width: 1.24,
      details(wall, length, holes) {
        for (let x = 1.65; x < length - 1; x += 3.06) {
          holes.push(aperture(x, base + 0.98, 1.72, 2.17, { frame: wine, fill: 'fixed', panes: [2, 1] }));
        }
        strip(wall.use(wine), 0, length, base + 3.28, 0.38, 0.16);
      },
    },
  },
});
