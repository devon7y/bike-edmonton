// @ts-nocheck

import { streetLandmark } from '../whyte/street-kit.ts';
import { atbGrid } from './atb-grid.ts';

const survey = {
  id: 241287,
  name: 'ATB Place South',
  key: 'atb-south',
  at: [-30.0, 480.0],
  ground: 66.8,
  top: 201.0,
  ring: [
    [-50.0, 455.2],
    [-51.1, 457.1],
    [-45.3, 508.4],
    [-43.5, 509.7],
    [-9.8, 506.0],
    [-8.1, 503.9],
    [-13.6, 452.6],
    [-16.2, 451.4],
  ],
};

export const atbSouth = streetLandmark(survey, (out) => {
  atbGrid(out, survey.ring, survey.ground, survey.top, 32);
});
