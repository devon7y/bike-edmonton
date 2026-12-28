// @ts-nocheck
import { pane } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, slopingShell, streetLandmark } from '../whyte/street-kit.ts';

const survey = {
  id: 228571,
  name: 'Enbridge Tower',
  key: 'enbridge-tower',
  at: [-336.0, 420.6],
  ground: 68.8,
  top: 157.7,
  ring: [
    [-320.06, 404.57],
    [-352.2, 404.54],
    [-352.04, 436.78],
    [-319.71, 436.62],
  ],
};
const penthouse = [
  [-340.19, 407.48],
  [-340.09, 426.48],
  [-320.09, 426.38],
  [-320.19, 407.38],
];

const limestone = finish('panel.stone', [184, 174, 153], 0.18);
const dark = finish('paint.gloss', [75, 97, 106], 0.12);
const frame = finish('steel.painted', [95, 105, 103], 0.18);
const glass = { tint: [110, 142, 156], mirror: 0.43, room: 'office' };

export const enbridgeTower = streetLandmark(survey, (out) => {
  bandedTier(out, survey.ring, 68.45, 81.95, {
    wall: limestone,
    glazing: dark,
    frame,
    glass,
    bay: 2.6,
    floor: 4.4,
    glassShare: 0.68,
    close: false,
    edge(wall, length, index) {
      if (index !== 0) return false;
      const mid = length / 2;
      wall.use(limestone).wall(0, mid - 8.8, 68.45, 81.95, []);
      wall.use(limestone).wall(mid + 8.8, length, 68.45, 81.95, []);
      const glazed = wall.at(0, 0, -0.42);
      if (wall.lod === 2) glazed.use(dark).wall(mid - 8.8, mid + 8.8, 68.7, 81.95, []);
      else pane(glazed, mid - 8.8, mid + 8.8, 68.7, 81.95, 0, { n: 9, m: 5, frame, glass });
      wall.use(frame).face([
        [mid - 8.8, 74.86, 0],
        [mid + 8.8, 74.86, 0],
        [mid + 8.8, 75.34, 3.2],
        [mid - 8.8, 75.34, 3.2],
      ]);
      if (wall.lod === 0) label(wall, mid, 75.43, 3.22, 13, 0.56, 'ENBRIDGE TOWER', { letters: 'grotesk' });
      return true;
    },
  });
  bandedTier(out, survey.ring, 81.95, 147.5, {
    wall: limestone,
    glazing: dark,
    frame,
    glass,
    bay: 2.38,
    floor: 3.42,
    glassShare: 0.46,
    close: false,
  });
  const slope = ([x, z]) => 149.5 + (x + 350) * 0.17 + (435 - z) * 0.088;
  slopingShell(out, survey.ring, 147.46, slope, limestone);
  slopingShell(out, penthouse, 150.02, ([x, z]) => slope([x, z]) + 1.05, dark);
});
