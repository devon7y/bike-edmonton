// @ts-nocheck
import { bonnieDoon, hotels, malls, millWoods, southgate, works } from './malls.ts';
import { offices, towers } from './towers.ts';
import { civic, recreation, water } from './civic.ts';
import { schools } from './schools.ts';
import { worship } from './worship.ts';
import { fort, sights } from './fort.ts';

export const place = {
  id: 'city-south',
  name: 'South of the river',
  landmarks: [
    southgate,
    bonnieDoon,
    millWoods,
    ...malls,
    ...hotels,
    ...works,
    ...towers,
    ...offices,
    ...recreation,
    ...civic,
    ...water,
    ...schools,
    ...worship,
    ...fort,
    ...sights,
  ],
};
