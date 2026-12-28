// @ts-nocheck
import { doDashes } from './dashes.ts';
import { doCrossings } from './crossings.ts';
import { doLanes2, doLanes5 } from './lanes.ts';
import { doLongLines } from './long-lines.ts';
import { doArrows, doArrows3, doArrows4 } from './arrows.ts';
import { makeWear, rgb } from './wear.ts';
import { Awning } from './pen.ts';
import { makeLine, pointAlong } from './lines.ts';
import { foundOf5 } from '../../places/found.ts';
import { markOf } from '../marks.ts';
import { Yaw } from './plan.ts';

export const builder = {
  owner: 'paint',
  lods: [0, 1],
  build(tile, out) {
    const yaw = new Yaw(tile);
    const awning = new Awning(tile, out);
    doLanes5(yaw, awning);
    doLanes2(yaw, awning);
    doDashes(yaw, awning);
    doLongLines(yaw, awning);
    doArrows(yaw, awning);
    doArrows4(yaw, awning);
    doArrows3(yaw, awning);
    doCrossings(yaw, awning);
    const i = makeWear(rgb);
    for (const [x, z, x2, z2, s] of foundOf5(tile.tx, tile.tz)) {
      const line = makeLine(x, z, x2, z2);
      const { ux, uz } = pointAlong(line, 0);
      if (s < 2) {
        awning.stripe(line, 0, line.length, -0.06, 0.06, i);
      } else {
        awning.picture(x, z, ux, uz, 1, 1.85, {
          ...i,
          mark: markOf('bike'),
        });
        awning.picture(x + ux * 2.3, z + uz * 2.3, ux, uz, 0.9, 1.8, {
          ...i,
          mark: markOf('arrowAhead'),
        });
      }
    }
  },
};
