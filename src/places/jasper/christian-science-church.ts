// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228690,
  name: 'First Church of Christ, Scientist',
  key: 'christian-science-church',
  at: [-1073.8, 601.2],
  ground: 67.81,
  top: 74.52,
  ring: [
    [-1052.34, 598.35],
    [-1068.64, 598.39],
    [-1068.64, 595.93],
    [-1078.71, 595.94],
    [-1078.7, 598.52],
    [-1095.39, 598.55],
    [-1095.36, 611.94],
    [-1052.31, 611.85],
  ],
};

const brick = finish('brick.face', [141, 85, 68], 0.34);
const cream = finish('stone.limestone', [196, 181, 154], 0.26);
const roofTile = finish('roof.shingle', [90, 74, 66], 0.28);
const frame = finish('steel.painted', [68, 60, 54]);
const glass = { tint: [124, 147, 138], mirror: 0.22 };
const { ground: base, ring } = survey;

export const christianScienceChurch = streetLandmark(survey, (out) => {
  const eaves = base + 3.02;
  sides(out, ring, (wall, length, i) => {
    const holes = [];
    if (i === 6) {
      const x = length * 0.49;
      holes.push(aperture(x, base + 0.16, 2.83, 2.4, { frame, fill: 'doors', glass, depth: 0.26 }));
      for (const p of [0.14, 0.28, 0.38, 0.61, 0.71, 0.84])
        holes.push(aperture(length * p, base + 0.68, 1.62, 1.72, { frame, fill: 'fixed', panes: [1, 2], glass }));
      wall.use(cream).box(x, eaves - 0.35, 0.078, 8.65, 0.56, 0.11, ['back']);
      label(wall, x, eaves - 0.07, 0.145, 8.45, 0.39, 'FIRST CHURCH OF CHRIST, SCIENTIST', { ink: [70, 60, 49] });
    } else if (i === 7) {
      for (const x of [3.42, 7.12, 10.39])
        holes.push(aperture(x, base + 0.73, 1.07, 1.63, { frame, fill: 'fixed', panes: [1, 2], glass }));
    }
    wall.use(brick).wall(0, length, base - 0.37, eaves, holes);
    strip(wall.use(cream), 0, length, base - 0.29, 0.6, 0.086);
  });
  roof(out.use(brick), ring, eaves, { parapet: 0, cover: roofTile });
  out.at(-1073.86, 0, 605.17).use(roofTile).roof('gable', 43.03, 13.4, eaves, 3.69, { ends: brick, over: 0.18 });
});
