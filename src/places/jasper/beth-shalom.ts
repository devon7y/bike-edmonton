// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 148673,
  name: 'Beth Shalom Synagogue',
  key: 'beth-shalom',
  at: [-2454.3, 364.6],
  ground: 66.24,
  top: 72.39,
  ring: [
    [-2443.43, 357.35],
    [-2443.42, 355.21],
    [-2446.41, 355.19],
    [-2446.41, 356.16],
    [-2474.69, 356.04],
    [-2474.7, 356.75],
    [-2480.38, 356.72],
    [-2480.45, 371.98],
    [-2474.54, 371.99],
    [-2474.54, 371.6],
    [-2451.59, 371.71],
    [-2451.6, 376.28],
    [-2439.56, 376.32],
    [-2439.54, 371.57],
    [-2424.2, 371.64],
    [-2424.14, 357.44],
  ],
};

const buff = finish('brick.buff', [201, 182, 137], 0.32);
const limestone = finish('panel.stone', [205, 193, 158], 0.21);
const stone = finish('concrete.precast', [157, 149, 130], 0.31);
const dark = finish('steel.painted', [54, 48, 41]);
const glass = { room: 'lobby', tint: [126, 138, 129], mirror: 0.2 };
const { ground: base, top, ring } = survey;

export const bethShalom = streetLandmark(survey, (out) => {
  const mainRoof = top - 0.24;
  sides(out, ring, (wall, length, i) => {
    const entry = i === 11;
    const plaster = entry ? limestone : buff;
    const openings = [];
    if (entry) {
      const centre = length / 2 + 0.45;
      for (const x of [centre - 2.12, centre, centre + 2.12])
        openings.push(
          aperture(x, base + 1.29, 1.75, 2.54, {
            frame: dark,
            fill: 'doors',
            panes: [2, 2],
            glass,
            depth: 0.36,
          }),
        );
      for (const x of [1.35, length - 1.38])
        openings.push(aperture(x, base + 2.26, 0.91, 1.57, { frame: dark, fill: 'fixed', glass, depth: 0.27 }));
      strip(wall.use(stone), centre - 3.42, centre + 3.42, base + 3.97, 0.23, 0.24);
      for (const x of [centre - 3.86, centre + 3.86])
        strip(wall.use(limestone), x - 0.22, x + 0.22, base + 1.28, mainRoof - base - 1.28, 0.38);
      for (let j = 0; j < 6; j++) {
        const y = base - 0.15 + j * 0.24;
        const depth = 3.95 - j * 0.57;
        wall.use(stone).box(centre, y, depth / 2, length - 1.7, 0.25, depth, ['back', 'bottom']);
      }
      for (const x of [0.42, length - 0.54]) wall.use(stone).box(x, base + 0.34, 1.6, 0.92, 0.96, 3.15);
      label(wall, 2.1, base + 5.03, 0.1, 3.95, 0.33, 'BETH SHALOM', { ink: [65, 52, 40], letters: 'grotesk.wide' });
    } else if (i === 9) {
      for (const x of [2.25, 4.85, 7.47, 11.43, 14.1, 16.8, 20.4]) {
        openings.push(
          aperture(x, base + 2.18, 1.18, 2.49, { frame: dark, fill: 'fixed', panes: [1, 3], glass, depth: 0.31 }),
        );
        if (x < length - 1.02)
          openings.push(
            aperture(x, base + 0.36, 0.94, 0.94, {
              frame: dark,
              fill: 'fixed',
              panes: [1, 2],
              glass,
              depth: 0.23,
            }),
          );
      }
    } else if (i === 13 || i === 6) {
      for (const x of [2.48, 5.14])
        openings.push(
          aperture(x, base + 1.58, 0.81, 2.13, { frame: dark, fill: 'fixed', panes: [1, 2], glass, depth: 0.28 }),
        );
    }
    wall.use(plaster).wall(0, length, base - 0.38, mainRoof, openings, { thick: 0.28 });
    strip(wall.use(stone), 0, length, base - 0.28, 0.62, 0.15);
  });
  roof(out.use(buff), ring, mainRoof, { parapet: 0.24, coping: dark });
  out.use(limestone).box(-2445.57, top - 0.04, 372.68, 11.85, 0.49, 7.26);
});
