// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228691,
  name: 'First Baptist Church',
  key: 'first-baptist',
  at: [-1128.7, 530.7],
  ground: 65.81,
  top: 80.01,
  ring: [
    [-1116.74, 520.7],
    [-1116.62, 530.12],
    [-1137.75, 530.39],
    [-1137.85, 522.98],
    [-1144.35, 523.05],
    [-1144.26, 529.43],
    [-1143.22, 529.41],
    [-1142.94, 550.68],
    [-1101.57, 550.14],
    [-1101.95, 520.51],
  ],
};

const tiers = [
  {
    ring: [
      [-1116.74, 520.7],
      [-1116.62, 530.12],
      [-1137.75, 530.39],
      [-1137.85, 522.98],
      [-1144.35, 523.05],
      [-1144.26, 529.43],
      [-1143.22, 529.41],
      [-1142.94, 550.68],
      [-1101.57, 550.14],
      [-1101.95, 520.51],
    ],
    bottom: 65.81,
    top: 71.73,
  },
  {
    ring: [
      [-1142.94, 550.68],
      [-1111.0, 549.63],
      [-1109.07, 544.6],
      [-1109.2, 534.6],
      [-1111.24, 531.63],
      [-1116.23, 531.69],
      [-1116.62, 530.12],
      [-1137.75, 530.39],
      [-1137.85, 522.98],
      [-1142.35, 523.03],
      [-1143.22, 529.41],
    ],
    bottom: 71.73,
    top: 76.52,
  },
  {
    ring: [
      [-1142.18, 536.03],
      [-1142.06, 545.03],
      [-1111.07, 544.63],
      [-1111.18, 535.63],
    ],
    bottom: 76.52,
    top: 80.01,
  },
];

const brick = finish('brick.face', [142, 82, 70], 0.39);
const stone = finish('stone.limestone', [198, 186, 159], 0.32);
const slate = finish('roof.shingle', [90, 86, 77], 0.27);
const iron = finish('steel.painted', [76, 71, 64]);
const glass = { tint: [129, 146, 133], mirror: 0.16 };
const { ground: base, top, ring } = survey;

export const firstBaptist = streetLandmark(survey, (out) => {
  const [annex, nave] = tiers;
  sides(out, ring, (wall, length, i) => {
    const holes = [];
    if (i === 6) {
      holes.push(
        aperture(length * 0.48, base + 0.2, 3.52, 2.86, {
          fill: 'doors',
          frame: iron,
          glass,
          depth: 0.37,
        }),
      );
    } else if (length > 7 && i !== 5) {
      const n = Math.max(1, Math.round(length / 5.35));
      for (let j = 0; j < n; j++)
        holes.push(aperture((length * (j + 0.5)) / n, base + 2.37, 1.38, 2.17, { frame: iron, fill: 'fixed', glass }));
    }
    wall.use(brick).wall(0, length, base - 0.37, annex.top, holes);
    strip(wall.use(stone), 0, length, base + 0.19, 0.41, 0.13);
  });
  roof(out.use(brick), ring, annex.top, { parapet: 0 });
  sides(out, nave.ring, (wall, length, _, a, b) => {
    if (!(a[0] < -1142 && b[0] < -1142 && length > 12)) {
      wall.use(brick).wall(0, length, annex.top, nave.top, []);
      return;
    }
    const c = length * 0.5;
    const y0 = annex.top;
    const y1 = nave.top;
    wall.use(brick).wall(0, c - 3.55, y0, y1, []);
    wall.use(brick).wall(c + 3.55, length, y0, y1, []);
    strip(wall.use(stone), c - 3.55, c + 3.55, y0, 0.28, 0.16);
    pane(wall, c - 3.13, c + 3.13, y0 + 0.17, y1 - 0.08, 0.02, { n: 5, m: 3, frame: iron, glass });
    for (let x = c - 3.44; x <= c + 3.48; x += 1.38) strip(wall.use(stone), x - 0.16, x + 0.16, y0, y1 - y0, 0.24);
    label(wall, c, y0 + 0.12, 0.19, 6.25, 0.32, 'FIRST BAPTIST CHURCH', { board: [101, 80, 63] });
  });
  roof(out.use(brick), nave.ring, nave.top, { parapet: 0, cover: slate });
  out
    .at(-1126.5, 0, 540.39)
    .use(slate)
    .roof('gable', 31.15, 17.72, nave.top, top - nave.top, { over: 0.17, ends: brick });
});
