// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228589,
  name: 'Stantec Tower',
  key: 'stantec-tower',
  at: [-379.2, -73.5],
  ground: 66.09,
  top: 316.89,
  ring: [
    [-419.71, -64.19],
    [-419.84, -61.87],
    [-419.79, -32.1],
    [-363.75, -32.0],
    [-363.79, -43.88],
    [-351.76, -43.87],
    [-351.85, -32.32],
    [-322.83, -32.33],
    [-322.83, -104.69],
    [-341.48, -104.82],
    [-341.49, -102.76],
    [-355.2, -101.93],
    [-361.57, -101.08],
    [-367.22, -99.9],
    [-373.5, -98.16],
    [-378.09, -96.38],
    [-396.09, -88.41],
    [-398.61, -87.01],
    [-400.67, -85.58],
    [-416.32, -71.87],
    [-417.81, -70.12],
    [-418.55, -68.48],
    [-419.23, -66.65],
  ],
};
const spire = [
  [-342.57, -95.87],
  [-362.64, -95.89],
  [-363.3, -43.87],
  [-342.76, -43.94],
];
const wing = [
  [-351.76, -43.87],
  [-351.82, -36.41],
  [-325.95, -36.52],
  [-323.8, -100.81],
  [-325.08, -102.23],
  [-338.02, -102.32],
  [-339.25, -95.75],
  [-362.64, -95.89],
  [-363.3, -43.87],
];

const glassBlue = finish('paint.gloss', [70, 92, 120], 0.1);
const glassDark = finish('paint.gloss', [58, 78, 104], 0.13);
const frame = finish('steel.painted', [62, 88, 122], 0.18);
const terracotta = finish('panel.stone', [172, 110, 82], 0.12);
const tan = finish('panel.metal', [196, 172, 126], 0.12);
const silver = finish('panel.metal', [163, 185, 186], 0.16);
const glass = { tint: [58, 88, 132], room: 'office', mirror: 0.14 };

function shaft(out, ring, bottom, top, wing = false) {
  sides(out, ring, (wall, length, i) => {
    const color = i % 2 === 0 ? glassBlue : glassDark;
    if (wall.lod === 2) wall.use(color).wall(0, length, bottom, top, []);
    else {
      const count = Math.ceil((top - bottom) / 15.7);
      for (let j = 0; j < count; j++) {
        const low = bottom + ((top - bottom) * j) / count;
        const high = bottom + ((top - bottom) * (j + 1)) / count;
        pane(wall, 0.14, length - 0.14, low, high, 0, {
          n: Math.max(1, Math.round(length / 2.17)),
          m: 4,
          frame,
          glass,
        });
      }
      const storeys = Math.round((top - bottom) / 3.93);
      for (let j = 0; j < storeys; j++) {
        const y = bottom + ((top - bottom) * j) / storeys;
        wall.use(color).face([
          [0, y, 0.05],
          [length, y, 0.05],
          [length, y + 1.75, 0.05],
          [0, y + 1.75, 0.05],
        ]);
      }
    }
    for (const x of [0.17, length - 0.17]) wall.use(silver).box(x, bottom, 0.075, 0.24, top - bottom, 0.19, ['back']);
    if (wall.lod < 2 && length > 15) {
      for (const x of [length * 0.34, length * 0.68])
        wall.use(frame).box(x, bottom, 0.1, 0.108, top - bottom, 0.23, ['back']);
      if (!wing) strip(wall.use(frame), 0, length, top - 4.11, 0.17, 0.19);
    }
  });
  roof(out.use(silver), ring, top - 0.22, { parapet: 0.22 });
}

export const stantecTower = streetLandmark(survey, (out) => {
  bandedTier(out, survey.ring, 65.71, 82.89, {
    wall: terracotta,
    glazing: glassDark,
    frame,
    glass,
    bay: 3.3,
    floor: 4.2,
    glassShare: 0.66,
  });
  shaft(out, wing, 82.65, 191.49, true);
  shaft(out, spire, 82.68, 316.88);
  sides(out, spire, (wall, length, i, a, b) => {
    const west = Math.abs(a[0] - b[0]) < 2 && a[0] < -350;
    const south = Math.abs(a[1] - b[1]) < 2 && a[1] > -60;
    if (!west && !south) return;
    for (const [at, low, high] of west
      ? [
          [0.24, 186, 294],
          [0.74, 206, 306],
        ]
      : [[0.72, 210, 306]]) {
      const x = length * at;
      if (out.lod === 2)
        wall.use(tan).face([
          [x - 2, low, 0.12],
          [x + 2, low, 0.12],
          [x + 2, high, 0.12],
          [x - 2, high, 0.12],
        ]);
      else for (let y = low; y < high; y += 3.1) strip(wall.use(tan), x - 2.1, x + 2.1, y, 1.3, 0.42);
    }
    if (west && out.lod < 2)
      label(wall, length * 0.14, 158, 0.3, 11, 2.4, 'Stantec', { ink: [240, 242, 244], letters: 'grotesk.bold' });
  });
  sides(out, survey.ring, (wall, length, i, a, b) => {
    if (out.lod < 2 && length > 15 && Math.min(a[0], b[0]) < -410 && Math.min(a[1], b[1]) < -80)
      label(wall, length / 2, 78.2, 0.34, 11, 2.2, 'Stantec', {
        ink: [240, 242, 244],
        letters: 'grotesk.bold',
        lit: 'front',
      });
  });
  const square = out.at(-355.08, 0, -32.3, 0.006);
  if (out.lod < 2) {
    square.use(frame).box(0, 72.26, 0.31, 18.9, 0.28, 3.34);
    label(square, 0, 72.75, 2.02, 14.2, 0.62, 'STANTEC TOWER', { letters: 'grotesk.wide' });
  }
});
