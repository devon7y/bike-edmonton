// @ts-nocheck

import { sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark } from '../whyte/street-kit.ts';
import { atbGrid } from './atb-grid.ts';

const survey = {
  id: 241275,
  name: 'ATB Tower',
  key: 'atb-tower',
  at: [10.8, 408.0],
  ground: 66.42,
  top: 156.85,
  ring: [
    [-3.01, 432.47],
    [-0.89, 434.59],
    [28.67, 431.73],
    [30.22, 430.1],
    [24.75, 382.85],
    [22.9, 381.38],
    [-7.04, 384.55],
    [-8.83, 386.36],
  ],
};

const metal = finish('panel.metal', [64, 66, 70], 0.19);

export const atbTower = streetLandmark(survey, (out) => {
  const { ring, ground, top } = survey;
  atbGrid(out, ring, ground, top, 25, { arcade: true });
  sides(out, ring, (wall, length, i) => {
    if (i !== 4 && i !== 6) return;
    wall.use(metal).box(length * 0.53, ground + 4.72, 0.93, 9.8, 0.39, 1.86, ['back']);
    label(wall, length * 0.53, ground + 4.91, 1.88, 9.21, 0.56, 'ATB PLACE', {
      ink: [158, 202, 233],
      letters: 'grotesk.wide',
    });
  });
});
