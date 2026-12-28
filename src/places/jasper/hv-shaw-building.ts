// @ts-nocheck

import { aperture, cornice, finish, masonry, strip, windowHead } from '../whyte/street-kit.ts';

const survey = {
  id: 228611,
  name: 'H. V. Shaw Building',
  key: 'hv-shaw-building',
  at: [-644.6, 78.2],
  ground: 66.47,
  top: 80.63,
  ring: [
    [-626.33, 69.95],
    [-663.05, 70.2],
    [-662.93, 86.48],
    [-626.22, 86.23],
  ],
};

const brick = finish('brick.old', [133, 67, 53], 0.48);
const stone = finish('stone.limestone', [195, 179, 155], 0.42);
const frame = finish('wood.varnished', [66, 52, 42], 0.35);
const { ground: base, top } = survey;
const levels = [
  { y: base + 4.56, h: 1.83, lintel: true, panes: [1, 2] },
  { y: base + 7.52, h: 1.78, panes: [1, 2] },
  { y: base + 10.42, h: 1.89, head: 'segment', panes: [1, 2] },
];

export const hvShawBuilding = masonry(survey, {
  material: brick,
  trim: stone,
  frame,
  coping: stone,
  edges: {
    1: {
      bays: 6,
      margin: 0.55,
      width: 1.43,
      levels,
      bands: [base + 3.89, base + 9.85],
      cornice: { tall: 0.77, deep: 0.27, brackets: 0.55 },
      details(wall, length, holes) {
        const centre = length / 2;
        const w = 2.18;
        const y = base + 0.13;
        holes.push(aperture(centre, y, w, 3.58, { frame, fill: 'doors', head: 'arch', depth: 0.29 }));
        windowHead(wall, stone, centre, y + 3.58 - w / 2, w / 2, w / 2, 0.18);
        for (const x of [2.05, 4.72, length - 4.72, length - 2.05]) {
          holes.push(aperture(x, base + 0.92, 1.51, 2.43, { frame, fill: 'fixed', panes: [2, 2] }));
          strip(wall.use(stone), x - 0.87, x + 0.87, base + 0.79, 0.15, 0.18);
        }
        cornice(wall, length, base + 0.24, stone, { tall: 0.48, deep: 0.11 });
        strip(wall.use(stone), 0, length, top - 0.34, 0.17, 0.09);
      },
    },
    0: { bays: 10, margin: 0.94, width: 1.32, levels: levels.slice(1) },
  },
});
