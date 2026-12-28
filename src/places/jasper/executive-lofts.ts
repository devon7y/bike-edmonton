// @ts-nocheck

import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228694,
  name: 'Executive Lofts',
  key: 'executive-lofts',
  at: [-1136.8, 351.5],
  ground: 64.24,
  top: 104.55,
  ring: [
    [-1143.41, 337.74],
    [-1143.2, 371.93],
    [-1142.72, 373.56],
    [-1141.74, 375.11],
    [-1140.5, 376.18],
    [-1139.04, 377.06],
    [-1136.25, 377.41],
    [-1134.9, 377.28],
    [-1132.91, 376.41],
    [-1131.5, 375.37],
    [-1130.27, 373.22],
    [-1130.31, 337.95],
    [-1130.62, 336.36],
    [-1130.92, 335.42],
    [-1131.55, 334.35],
    [-1132.57, 333.27],
    [-1133.88, 332.57],
    [-1135.27, 332.14],
    [-1136.84, 332.02],
    [-1138.62, 332.31],
    [-1140.19, 333.01],
    [-1141.31, 333.86],
    [-1142.28, 334.92],
    [-1143.03, 336.31],
  ],
};

const tiers = [
  {
    ring: [
      [-1143.41, 337.74],
      [-1143.2, 371.93],
      [-1142.72, 373.56],
      [-1141.74, 375.11],
      [-1140.5, 376.18],
      [-1139.04, 377.06],
      [-1136.25, 377.41],
      [-1134.9, 377.28],
      [-1132.91, 376.41],
      [-1131.5, 375.37],
      [-1130.27, 373.22],
      [-1130.31, 337.95],
      [-1130.62, 336.36],
      [-1130.92, 335.42],
      [-1131.55, 334.35],
      [-1132.57, 333.27],
      [-1133.88, 332.57],
      [-1135.27, 332.14],
      [-1136.84, 332.02],
      [-1138.62, 332.31],
      [-1140.19, 333.01],
      [-1141.31, 333.86],
      [-1142.28, 334.92],
      [-1143.03, 336.31],
    ],
    bottom: 64.24,
    top: 100.98,
  },
  {
    ring: [
      [-1132.31, 337.99],
      [-1139.31, 338.04],
      [-1139.1, 372.03],
      [-1132.1, 371.99],
    ],
    bottom: 100.98,
    top: 104.55,
  },
];

const concrete = finish('concrete.precast', [198, 194, 183], 0.26);
const shadow = finish('panel.metal', [74, 73, 69], 0.28);
const frame = finish('steel.painted', [78, 83, 82]);
const blue = finish('paint.gloss', [91, 112, 124]);
const glass = { tint: [126, 150, 162], mirror: 0.34, room: 'flat' };
const { ground: base } = survey;

export const executiveLofts = streetLandmark(survey, (out) => {
  const [tower, plant] = tiers;
  sides(out, tower.ring, (wall, length, _, a, b) => {
    const kind = facing(a, b);
    const street = kind === 'w' && length > 15;
    const opposite = kind === 'e' && length > 15;
    const setback = base + 4.26;
    const cap = tower.top - 0.49;
    const near = wall.lod < 2;
    const windows = Math.max(1, Math.round(length / (street ? 1.67 : 2.62)));
    const by = length / windows;
    wall.use(shadow).wall(0, length, base - 0.42, base + 0.31, []);
    if (street && near) {
      pane(wall, 0, length, base + 0.31, setback - 0.32, -0.29, {
        n: windows,
        m: 2,
        frame,
        glass: { tint: [130, 147, 148], mirror: 0.23, room: 'lobby' },
      });
      label(wall, length * 0.29, setback - 0.12, 0.06, 7.8, 0.45, 'EXECUTIVE LOFTS');
    } else wall.use(shadow).wall(0, length, base + 0.31, setback, []);
    if (street || opposite) {
      const storeys = near ? 10 : 5;
      const height = (cap - setback) / storeys;
      for (let j = 0; j < storeys; j++) {
        const y = setback + j * height;
        strip(wall.use(concrete), 0, length, y, near ? 0.54 : 0.78, 0.14);
        if (near) pane(wall, 0, length, y + 0.54, y + height, -0.14, { n: windows, frame, glass });
        else wall.use(blue).wall(0, length, y + 0.78, y + height, []);
      }
      for (let j = 0; j <= windows; j++) {
        const x = j * by;
        strip(
          wall.use(concrete),
          Math.max(0, x - 0.13),
          Math.min(length, x + 0.13),
          setback - 0.31,
          cap - setback + 0.31,
          street ? 0.44 : 0.17,
        );
      }
    } else wall.use(concrete).wall(0, length, setback, cap, []);
    strip(wall.use(concrete), 0, length, cap, 0.49, 0.22);
  });
  roof(out.use(concrete), tower.ring, tower.top, { parapet: 0 });
  out.use(shadow).prism(plant.ring, plant.bottom, plant.top, { top: 'roof.gravel' });
});
