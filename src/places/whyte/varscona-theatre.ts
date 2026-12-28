// @ts-nocheck

import { facing, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217239,
  name: 'Varscona Theatre',
  key: 'varscona-theatre',
  at: [-347.7, 2853.1],
  ground: 71.13,
  top: 82.01,
  ring: [
    [-336.84, 2868.51],
    [-336.84, 2832.04],
    [-343.45, 2832.04],
    [-343.45, 2842.0],
    [-357.63, 2842.0],
    [-357.64, 2869.85],
    [-352.7, 2869.86],
    [-352.69, 2868.51],
  ],
};

const tiers = [
  {
    ring: [
      [-336.84, 2868.51],
      [-336.84, 2832.04],
      [-343.45, 2832.04],
      [-343.45, 2842.0],
      [-357.63, 2842.0],
      [-357.64, 2869.85],
      [-352.7, 2869.86],
      [-352.69, 2868.51],
    ],
    bottom: 71.13,
    top: 78.06,
  },
  {
    ring: [
      [-343.45, 2842.0],
      [-357.63, 2842.0],
      [-355.84, 2868.04],
      [-352.69, 2868.51],
      [-350.84, 2868.04],
      [-348.84, 2862.04],
      [-340.84, 2861.04],
      [-340.84, 2857.04],
      [-338.84, 2855.04],
      [-338.84, 2838.04],
      [-343.45, 2837.12],
    ],
    bottom: 78.06,
    top: 82.01,
  },
];

const brick = finish('brick.face', [141, 67, 57], 0.3);
const flutedMetal = finish('panel.metal', [170, 165, 150], 0.24);
const fascia = finish('panel.metal', [156, 138, 114], 0.22);
const frame = finish('steel.painted', [78, 69, 58], 0.25);
const plinth = finish('concrete.precast', [172, 163, 142]);
const { ground: base, ring } = survey;
const canopy = [
  [-348.16, 2842.05],
  [-348.16, 2840.82],
  [-356.81, 2840.82],
  [-357.96, 2841.13],
  [-358.54, 2841.91],
  [-358.64, 2842.77],
  [-358.64, 2847.4],
  [-357.55, 2847.4],
  [-357.02, 2842.13],
];

export const varsconaTheatre = streetLandmark(survey, (out) => {
  const [lobby, auditorium] = tiers;
  sides(out, ring, (wall, length, i) => {
    const openings = [];
    if (i === 1 || i === 3 || i === 4) {
      const glazed = i === 4 ? 5.45 : length;
      const count = i === 3 ? 6 : i === 1 ? 3 : 2;
      const step = glazed / count;
      for (let j = 0; j < count; j++) {
        const x = (j + 0.5) * step;
        const entrance = i === 3 && j >= count - 2;
        openings.push(
          aperture(x, base + (entrance ? 0.08 : 0.22), step - 0.26, entrance ? 3.0 : 2.9, {
            frame,
            fill: entrance ? 'doors' : 'fixed',
            panes: [2, 2],
            glass: shopGlass,
            depth: 0.32,
          }),
        );
      }
      if (i === 3)
        label(wall, length - 3.85, base + 4.9, 0.058, 6.1, 0.73, 'VARSCONA', { letters: 'grotesk.wide', lit: 'front' });
    }
    wall.use(brick).wall(0, length, base - 0.35, lobby.top, openings);
    strip(wall.use(plinth), 0, length, base - 0.31, 0.52, 0.13);
    strip(wall.use(fascia), 0, length, lobby.top - 0.11, 0.16, 0.15);
  });
  roof(out.use(brick), ring, lobby.top - 0.13, { parapet: 0.14 });
  sides(out, auditorium.ring, (wall, length, _, a, b) => {
    const west = facing(a, b) === 'w';
    wall.use(flutedMetal).wall(0, length, auditorium.bottom, auditorium.top, []);
    if (!west && out.lod < 2) {
      const count = Math.max(1, Math.floor(length / 0.41));
      for (let j = 0; j < count; j++) {
        const x = ((j + 0.5) * length) / count;
        strip(wall.use(fascia), x - 0.036, x + 0.036, auditorium.bottom, auditorium.top - auditorium.bottom, 0.085);
      }
    }
  });
  roof(out.use(fascia), auditorium.ring, auditorium.top - 0.14, { parapet: 0.14 });
  out.use(fascia).prism(canopy, base + 3.19, base + 3.62, { top: 'roof.tar', bottom: true });
});
