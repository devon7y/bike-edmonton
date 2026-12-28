// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228518,
  name: 'First Presbyterian Church',
  key: 'first-presbyterian',
  at: [-636.3, 530.5],
  ground: 70.63,
  top: 101.99,
  ring: [
    [-657.01, 514.8],
    [-657.14, 543.41],
    [-650.78, 543.45],
    [-650.77, 539.85],
    [-631.18, 539.95],
    [-631.21, 544.81],
    [-614.01, 544.89],
    [-613.84, 509.5],
    [-628.73, 509.43],
    [-628.75, 514.94],
  ],
};

const brick = finish('brick.old', [136, 63, 53], 0.35);
const stone = finish('stone.limestone', [190, 175, 151], 0.31);
const slate = finish('roof.shingle', [91, 89, 79], 0.32);
const oak = finish('wood.varnished', [85, 56, 44]);
const dark = finish('steel.painted', [62, 62, 57]);
const glass = { tint: [110, 134, 117], mirror: 0.15 };
const { ground: base, top, ring } = survey;
const bellTower = [
  [-657.14, 531.61],
  [-657.22, 540.68],
  [-650.75, 539.85],
  [-649.93, 532.69],
];
const narrow = (x, y, w, h) =>
  aperture(x, y, w, h, {
    frame: dark,
    fill: 'fixed',
    head: 'pointed',
    depth: 0.33,
    panes: [1, 3],
    glass,
  });

export const firstPresbyterian = streetLandmark(survey, (out) => {
  const eaves = base + 16.3;
  sides(out, ring, (wall, length, i) => {
    const holes = [];
    if (i === 0) {
      holes.push(narrow(11.22, base + 5.16, 6.7, 10.29));
      for (const x of [7.92, 11.22, 14.52])
        holes.push(aperture(x, base + 0.41, 1.76, 3.65, { frame: oak, head: 'pointed', fill: 'doors', glass }));
      label(wall, 12.6, base + 4.37, 0.12, 9.4, 0.28, 'FIRST PRESBYTERIAN CHURCH', { ink: [224, 214, 189] });
    } else if (length >= 8) {
      const n = Math.max(1, Math.round(length / 5.2));
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * length) / n;
        holes.push(narrow(x, base + 4.92, 1.59, 6.37));
        strip(wall.use(stone), x - 0.96, x + 0.96, base + 4.82, 0.15, 0.18);
      }
    }
    wall.use(brick).wall(0, length, base - 0.4, eaves, holes, { thick: 0.34 });
    strip(wall.use(stone), 0, length, base + 0.46, 0.94, 0.14);
    strip(wall.use(stone), 0, length, eaves - 0.47, 0.25, 0.18);
  });
  roof(out.use(brick), ring, eaves - 0.04, { parapet: 0.04, cover: slate });
  out.at(-637.73, 0, 527.61).use(slate).roof('gable', 38.66, 24.95, eaves, 6.17, { over: 0.2, ends: brick });

  sides(out, bellTower, (wall, length, i) => {
    const openings = [narrow(length * 0.32, top - 7.54, 1.23, 4.65), narrow(length * 0.68, top - 7.54, 1.23, 4.65)];
    if (i === 0 || i === 1) openings.push(narrow(length * 0.5, base + 4.78, 1.38, 4.7));
    wall.use(brick).wall(0, length, base - 0.45, top - 0.83, openings);
    for (const z of [base + 4.68, eaves + 0.1, top - 7.87, top - 1.05])
      strip(wall.use(stone), 0, length, z, 0.18, 0.18);
    const count = Math.max(3, Math.round(length / 1.37));
    for (let j = 0; j < count; j++)
      strip(wall.use(brick), (j * length) / count, ((j + 0.64) * length) / count, top - 0.86, 0.79, 0.34);
  });
  roof(out.use(brick), bellTower, top - 0.87, { parapet: 0.0, cover: slate });
});
