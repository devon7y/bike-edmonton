// @ts-nocheck
import { makeGround } from './ground.ts';
import { drawKerb } from './kerb.ts';
import { doPavement } from './pavement.ts';
import { drawRoadway } from './roadway.ts';
import { drawCuttings } from './cuttings.ts';

export const builder = {
  owner: 'street',
  lods: [0, 1],
  build(tile, out) {
    const ground = makeGround(tile);
    drawRoadway(ground, out);
    doPavement(ground, out);
    drawKerb(ground, out);
    drawCuttings(ground, out);
  },
};
