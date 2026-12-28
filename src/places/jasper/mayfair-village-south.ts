// @ts-nocheck

import { aperture, finish, label, shopGlass, streetLandmark, storefront, strip } from '../whyte/street-kit.ts';
import { roof, sides } from '../uofa/kit.ts';

const survey = {
  id: 228693,
  name: 'Mayfair Village South',
  key: 'mayfair-village-south',
  at: [-1117.6, 477.5],
  ground: 64.61,
  top: 111.4,
  ring: [
    [-1107.44, 459.43],
    [-1142.45, 459.61],
    [-1141.92, 506.1],
    [-1103.11, 505.82],
    [-1103.55, 466.87],
    [-1107.4, 466.88],
  ],
};

const tiers = [
  {
    ring: [
      [-1107.44, 459.43],
      [-1142.45, 459.61],
      [-1141.92, 506.1],
      [-1103.11, 505.82],
      [-1103.55, 466.87],
      [-1107.4, 466.88],
    ],
    bottom: 64.61,
    top: 76.22,
  },
  {
    ring: [
      [-1118.13, 487.99],
      [-1104.13, 487.83],
      [-1103.55, 466.87],
      [-1107.4, 466.88],
      [-1116.37, 466.97],
      [-1116.44, 459.97],
      [-1138.44, 460.22],
      [-1138.95, 504.22],
      [-1117.95, 503.99],
    ],
    bottom: 76.22,
    top: 100.79,
  },
  {
    ring: [
      [-1120.14, 487.01],
      [-1104.15, 485.83],
      [-1103.55, 466.87],
      [-1107.4, 466.88],
      [-1117.34, 468.98],
      [-1118.41, 462.99],
      [-1122.44, 460.04],
      [-1133.44, 460.16],
      [-1137.4, 464.2],
      [-1136.95, 504.2],
      [-1119.95, 504.01],
    ],
    bottom: 100.79,
    top: 111.4,
  },
];

const brick = finish('brick.face', [153, 76, 67], 0.3);
const buff = finish('panel.stone', [195, 182, 158], 0.27);
const cream = finish('concrete.precast', [211, 199, 174], 0.23);
const frame = finish('steel.painted', [82, 87, 83], 0.23);
const glass = { tint: [133, 151, 143], mirror: 0.31, room: 'flat' };

export const mayfairVillageSouth = streetLandmark(survey, (out) => {
  const [podium, ...upper] = tiers;
  const base = podium.bottom;
  sides(out, podium.ring, (wall, length, i) => {
    const doors = [];
    if (length > 6.2 && (i === 1 || i === 2)) {
      const count = Math.round(length / 6.1);
      const width = length / count;
      for (let j = 0; j < count; j++) {
        storefront(wall, doors, j * width + 0.2, (j + 1) * width - 0.2, base + 0.1, base + 3.7, { trim: frame });
        doors.push(
          aperture((j + 0.5) * width, base + 5.03, width - 1.13, 2.36, {
            frame,
            fill: 'fixed',
            panes: [3, 2],
            glass: shopGlass,
          }),
        );
      }
      if (i === 1)
        label(wall, length * 0.55, base + 4.63, 0.074, 9.49, 0.48, 'MAYFAIR VILLAGE SOUTH', {
          ink: [70, 64, 56],
          letters: 'grotesk.wide',
        });
    }
    wall.use(buff).wall(0, length, base - 0.41, podium.top, doors);
    for (const y of [base + 4.42, base + 8.39, podium.top - 0.59]) strip(wall.use(cream), 0, length, y, 0.31, 0.19);
  });
  roof(out.use(buff), podium.ring, podium.top - 0.24, { parapet: 0.24 });
  for (const floor of upper) {
    sides(out, floor.ring, (wall, length) => {
      const holes = [];
      const detail = wall.lod < 2;
      const stories = Math.max(1, Math.round((floor.top - floor.bottom) / 3.24));
      const step = (floor.top - floor.bottom) / stories;
      if (length >= 2.8 && detail) {
        const bays = Math.max(1, Math.round(length / 2.92));
        const bay = length / bays;
        const width = Math.min(1.48, bay * 0.58);
        for (let j = 0; j < stories; j++)
          for (let k = 0; k < bays; k++) {
            const x = (k + 0.5) * bay;
            const y = floor.bottom + j * step;
            holes.push(aperture(x, y + 0.92, width, 1.69, { frame, fill: 'fixed', panes: [1, 2], glass }));
            strip(wall.use(cream), x - width / 2 - 0.13, x + width / 2 + 0.13, y + 0.31, 0.57, 0.12);
          }
      }
      wall.use(brick).wall(0, length, floor.bottom, floor.top - 0.2, holes);
      if (!detail && length > 3.4) {
        for (let j = 0; j < stories; j += 2)
          strip(wall.use(cream), 0.13, length - 0.13, floor.bottom + j * step + 0.61, 0.31, 0.12);
      }
    });
    roof(out.use(brick), floor.ring, floor.top - 0.2, { parapet: 0.2, coping: cream });
  }
});
