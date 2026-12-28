// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 217225,
  name: 'Hudsons on Whyte',
  key: 'hudsons-whyte',
  at: [-267.7, 2958.1],
  ground: 71.95,
  top: 78.67,
  ring: [
    [-277.53, 2970.38],
    [-273.75, 2970.29],
    [-273.64, 2963.38],
    [-255.06, 2963.65],
    [-256.86, 2947.24],
    [-258.94, 2945.56],
    [-277.95, 2945.88],
  ],
};

const brick = finish('brick.old', [134, 76, 61], 0.36);
const wood = finish('wood.painted', [47, 44, 40], 0.32);
const trim = finish('panel.metal', [58, 51, 46], 0.24);
const clay = finish('steel.painted', [135, 51, 44], 0.19);
const { ground: base } = survey;

export const hudsonsWhyte = masonry(survey, {
  material: brick,
  coping: trim,
  parapet: 0.27,
  edges: Object.fromEntries(
    [3, 5].map((edge) => [
      edge,
      {
        material: wood,
        details(wall, length, holes) {
          const n = edge === 5 ? 5 : 4;
          const width = length / n;
          for (let i = 0; i < n; i++) {
            const x = width * (i + 0.5);
            const door = edge === 5 && i === 2;
            holes.push(
              aperture(x, base + (door ? 0.07 : 0.61), Math.min(width - 0.64, 2.68), door ? 3.03 : 2.31, {
                fill: door ? 'doors' : 'fixed',
                frame: trim,
                panes: [2, 2],
                glass: shopGlass,
                depth: 0.25,
              }),
            );
            strip(wall.use(wood), i * width + 0.12, i * width + 0.36, base - 0.09, 3.48, 0.16);
          }
          strip(wall.use(trim), 0.05, length - 0.06, base + 3.31, 0.61, 0.19);
          if (wall.lod === 2) return;
          const x = edge === 5 ? length * 0.39 : length * 0.46;
          const rise = base + 4.46;
          const points = Array.from({ length: 14 }, (_, j) => {
            const angle = (Math.PI * 2 * j) / 14;
            return [x + 0.76 * Math.cos(angle), rise + 0.71 * Math.sin(angle), 0.12];
          });
          wall.use(clay).face(points);
          label(wall, x, rise, 0.139, 1.29, 0.31, 'HUDSONS', { ink: [239, 223, 180], letters: 'grotesk.wide' });
        },
      },
    ]),
  ),
});
