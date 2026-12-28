// @ts-nocheck

import { aperture, cornice, finish, label, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 217228,
  name: 'Princess Theatre',
  key: 'princess-theatre',
  at: [-342.7, 2967.1],
  ground: 72.11,
  top: 84.86,
  ring: [
    [-337.42, 2986.68],
    [-337.61, 2947.54],
    [-348.03, 2947.59],
    [-347.83, 2986.73],
  ],
};

const cream = finish('stone.limestone', [202, 193, 171], 0.34);
const brick = finish('brick.old', [134, 77, 63]);
const black = finish('steel.painted', [32, 41, 41]);
const enamel = finish('steel.painted', [147, 35, 28], 0.24);
const oak = finish('wood.varnished', [139, 89, 48]);
const { ground: base, top } = survey;

export const princessTheatre = masonry(survey, {
  material: brick,
  parapet: 0.36,
  edges: {
    1: {
      material: cream,
      frame: black,
      details(wall, length, holes) {
        const centre = length / 2;
        for (const left of [0.13, 0.31, 0.435, 0.565, 0.69, 0.87]) {
          for (const y of [5.6, 8.6])
            holes.push(aperture(left * length, base + y, 0.76, 1.83, { frame: black, panes: [1, 2] }));
        }
        for (const x of [centre - 2.1, centre - 0.7, centre + 0.7, centre + 2.1])
          holes.push(
            aperture(x, base + 0.12, 1.15, 2.54, { frame: oak, fill: 'doors', glass: shopGlass, depth: 0.31 }),
          );
        strip(wall.use(cream), 0, length, base + 8.07, 0.13, 0.13);
        cornice(wall, length, top - 1.47, black, { tall: 0.45, deep: 0.37, brackets: 0.45 });
        for (const x of [length * 0.17, length * 0.83]) {
          const peak = [
            [x - 1.18, top - 0.4, 0.045],
            [x + 1.18, top - 0.4, 0.045],
            [x, top + 0.66, 0.045],
          ];
          wall.use(cream).face(peak);
          wall.use(cream).face([...peak].reverse());
          for (const side of [-1, 1]) {
            const coping = [
              [x + side * 1.25, top - 0.39, 0.07],
              [x, top + 0.79, 0.07],
              [x, top + 0.61, 0.07],
              [x + side * 1.09, top - 0.39, 0.07],
            ];
            if (side < 0) coping.reverse();
            wall.use(black).face(coping);
          }
        }
        wall.use(black).box(centre, base + 2.8, 1.0, length * 0.88, 1.54, 2.08);
        wall.use(enamel).box(centre, base + 3.02, 2.05, length * 0.84, 0.71, 0.08);
        wall.use(cream).box(centre, base + 3.77, 2.07, length * 0.84, 0.38, 0.07);
        label(wall, centre, base + 3.38, 2.11, length * 0.79, 0.58, 'PRINCESS THEATRE', { lit: 'front' });
        label(wall, centre, base + 4.0, 2.12, length * 0.74, 0.28, 'PRINCESS THEATRE', { ink: [140, 36, 28] });
        label(wall, centre, base + 2.35, 0.06, 0.95, 0.24, '10337', { board: [32, 41, 41] });
      },
    },
  },
});
