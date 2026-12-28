// @ts-nocheck
import '../places/lookup.ts';
import { groundHeightOf } from '../street/ground-height.ts';
import { doCourts7 } from './courts.ts';
import { drawGround, groundNumber } from './ground.ts';
import { drawRailings } from './railings.ts';
import { doRocks } from './rocks.ts';
import { doShrubs } from './shrubs.ts';
import { inGap } from '../places/gaps.ts';

export const builder = {
  owner: 'green',
  lods: [0, 1, 2],
  build(e, sheet) {
    const y = e.data.t.terrain.y;
    const front = {
      ...e,
      ground: (t, r) => groundHeightOf(y, 0, t - e.x0, r - e.z0),
    };
    drawGround(front, sheet, (x, z) => (inGap(x, z, 'CutLand') ? e.ground(x, z) : front.ground(x, z)), e.ground);
    doCourts7(front, sheet, groundNumber);
    drawRailings(front, sheet, e.ground);
    doRocks(front, sheet);
    doShrubs(front, sheet);
  },
};
