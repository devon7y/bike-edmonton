// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, sheet, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241305,
  name: 'Edmonton Convention Centre',
  key: 'convention-centre',
  at: [366.8, 292.0],
  ground: 44.0,
  top: 78.2,
  ring: [
    [408.06, 300.83],
    [396.09, 275.74],
    [393.5, 276.93],
    [393.9, 277.89],
    [393.05, 278.33],
    [391.22, 275.57],
    [398.12, 271.56],
    [394.36, 266.31],
    [390.76, 258.76],
    [387.58, 260.6],
    [384.58, 255.86],
    [323.7, 291.73],
    [341.02, 321.1],
    [347.03, 317.67],
    [351.75, 325.84],
    [379.19, 310.47],
    [391.6, 305.74],
  ],
};

const concrete = finish('concrete.precast', [190, 181, 164], 0.32);
const dark = finish('steel.painted', [53, 63, 60]);
const glassSkin = finish('paint.gloss', [93, 135, 139], 0.17);
const frame = finish('steel.painted', [91, 108, 104], 0.16);
const blue = finish('panel.metal', [41, 68, 101], 0.14);
const glass = { tint: [137, 176, 172], mirror: 0.24, room: 'lobby' };

export const conventionCentre = streetLandmark(survey, (out) => {
  sides(out, survey.ring, (wall, length, i, a, b) => {
    wall.use(concrete).wall(0, length, 43.72, 58.8, []);
    if ((a[1] + b[1]) / 2 > 290 && length > 8) {
      for (const y of [56.2, 61.25, 66.05]) {
        const terrace = wall.at(0, 0, (67 - y) * 0.24);
        strip(terrace.use(concrete), 0, length, y, 0.65, 1.7);
        if (out.lod < 2) {
          pane(terrace, 0.18, length - 0.18, y + 0.65, y + 4.05, -1.47, {
            n: Math.ceil(length / 3),
            m: 2,
            frame,
            glass,
          });
          for (let x = 1.4; x < length - 0.44; x += 4.4)
            terrace.use(concrete).box(x, y + 0.65, 0.85, 0.41, 3.42, 0.59, ['back']);
        } else terrace.use(glassSkin).wall(0, length, y + 0.65, y + 4.05, []);
      }
    } else wall.use(concrete).wall(0, length, 58.7, 71.48, []);
  });
  roof(out.use(concrete), survey.ring, 70.83, { parapet: 0.67 });
  const hall = out.at(385.8, 0, 270.35, -0.48);
  const section = [
    [-12.1, 71.0],
    [-12.1, 75.58],
    [0.7, 78.2],
    [12.1, 75.58],
    [12.1, 71.0],
  ];
  for (const z of [-8.6, 5.1]) {
    const face = section.map(([x, y]) => [x, y - (z > 0 ? 1.68 : 0), z]);
    hall.use(glassSkin).face(z > 0 ? face.reverse() : face);
    if (out.lod < 2)
      for (let x = -11.0; x < 12; x += 1.93)
        hall.use(frame).tube(
          [
            [x, 70.95, z],
            [x, 75.48 - (z > 0 ? 1.62 : 0), z],
          ],
          0.063,
          4,
        );
  }
  for (let i = 1; i + 1 < section.length; i++) {
    const [x0, y0] = section[i];
    const [x1, y1] = section[i + 1];
    sheet(hall, glassSkin, [
      [x0, y0, -8.6],
      [x1, y1, -8.6],
      [x1, y1 - 1.68, 5.1],
      [x0, y0 - 1.68, 5.1],
    ]);
    if (out.lod < 2)
      for (const z of [-6.4, -4.2, -2, 0.2, 2.4, 4.6])
        hall.use(frame).tube(
          [
            [x0, y0 - (z + 8.6) * 0.123, z],
            [x1, y1 - (z + 8.6) * 0.123, z],
          ],
          0.068,
          4,
        );
  }
  hall.use(dark).box(0, 74.3, -9.4, 25.9, 0.35, 4.8);
  hall.use(blue).box(0, 74.64, -10.8, 24.8, 0.62, 0.29);
  if (out.lod < 2) {
    const sign = hall.at(0, 0, -10.99, Math.PI);
    label(sign, 0, 74.94, 0.01, 23.3, 0.45, 'EDMONTON CONVENTION CENTRE', { letters: 'grotesk' });
  }
});
