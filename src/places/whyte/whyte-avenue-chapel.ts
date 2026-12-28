// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 216856,
  name: 'Whyte Avenue Latter-day Saints chapel',
  key: 'whyte-avenue-chapel',
  at: [-1152.3, 2968.1],
  ground: 72.22,
  top: 80.96,
  ring: [
    [-1126.61, 2956.96],
    [-1146.34, 2957.05],
    [-1146.34, 2956.32],
    [-1149.43, 2956.34],
    [-1149.45, 2953.26],
    [-1157.89, 2953.29],
    [-1157.87, 2956.44],
    [-1161.0, 2956.45],
    [-1161.0, 2956.92],
    [-1166.97, 2956.95],
    [-1166.95, 2960.91],
    [-1177.62, 2960.96],
    [-1177.57, 2973.09],
    [-1166.86, 2973.05],
    [-1166.79, 2987.91],
    [-1160.7, 2987.88],
    [-1160.7, 2988.89],
    [-1146.25, 2988.82],
    [-1146.26, 2988.4],
    [-1133.56, 2988.35],
    [-1133.64, 2969.44],
    [-1134.98, 2969.44],
    [-1134.99, 2968.15],
    [-1126.56, 2968.11],
  ],
};

const brick = finish('brick.face', [152, 94, 71], 0.31);
const white = finish('stone.limestone', [211, 201, 178], 0.23);
const shingles = finish('roof.shingle', [96, 78, 66], 0.31);
const frame = finish('steel.painted', [69, 59, 51]);
const glass = { tint: [137, 147, 136], mirror: 0.24 };
const { ground: base, ring } = survey;

export const whyteAvenueChapel = streetLandmark(survey, (out) => {
  const eaves = base + 3.93;
  sides(out, ring, (wall, length, i) => {
    const entrance = i === 4;
    const openings = [];
    if (entrance) {
      const x = length / 2;
      for (const centre of [x - 1.87, x, x + 1.87])
        openings.push(
          aperture(centre, base + 0.18, 1.5, 2.68, {
            frame,
            fill: 'doors',
            glass,
            depth: 0.27,
          }),
        );
      for (const d of [-2.75, -0.95, 0.95, 2.75]) {
        wall.use(white).box(x + d, base - 0.08, 0.79, 0.36, eaves - base + 0.1, 0.42, ['back']);
        wall.use(white).box(x + d, base + 0.12, 0.79, 0.51, 0.19, 0.55, ['back']);
      }
      cornice(wall.at(0, 0, 0.75), length, eaves - 0.29, white, { tall: 0.36, deep: 0.37 });
      label(wall, x, base + 3.29, 0.08, length - 0.45, 0.31, 'THE CHURCH OF JESUS CHRIST\nOF LATTER-DAY SAINTS', {
        ink: [234, 218, 183],
      });
    } else if (length > 7 && (i <= 11 || i === 22)) {
      const n = Math.max(2, Math.round(length / 4.62));
      for (let j = 0; j < n; j++)
        openings.push(
          aperture((length * (j + 0.5)) / n, base + 1.0, 1.34, 2.09, {
            frame,
            fill: 'fixed',
            panes: [1, 2],
            glass,
          }),
        );
    }
    wall.use(brick).wall(0, length, base - 0.38, eaves, openings);
    strip(wall.use(white), 0, length, eaves - 0.23, 0.21, 0.16);
  });
  roof(out.use(brick), ring, eaves, { parapet: 0, cover: shingles });
  out.at(-1153.9, 0, 2972.55).use(shingles).roof('gable', 34.21, 19.96, eaves, 3.36, { ends: brick, over: 0.21 });
  out
    .at(-1153.69, 0, 2959.12, Math.PI / 2)
    .use(shingles)
    .roof('gable', 13.3, 8.45, eaves, 4.79, { ends: brick, over: 0.22 });
  const round = out.at(-1153.73, 0, 2952.5, Math.PI);
  const circle = (x, r, z) =>
    Array.from({ length: 16 }, (_, j) => {
      const a = (Math.PI * 2 * j) / 16;
      return [x + r * Math.cos(a), eaves + 1.63 + r * Math.sin(a), z];
    });
  round.use(white).face(circle(0, 0.7, 0.06));
  round.use(frame).face(circle(0, 0.57, 0.08));
  strip(round.at(0, 0, 0.09).use(white), -0.53, 0.53, eaves + 1.6, 0.065, 0.045);
  strip(round.at(0, 0, 0.09).use(white), -0.031, 0.031, eaves + 1.09, 1.1, 0.045);
});
