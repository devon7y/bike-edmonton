// @ts-nocheck
import { Side } from '../../world/schema.ts';
import '../../places/chinatown/part-03.ts';
import { allStylesOf } from '../../buildings/all-styles.ts';
import { looksOf4 } from '../../buildings/looks.ts';

const builderNumber = 7;
export const builder = {
  owner: 'sight',
  lods: [0, 1],
  build(tile, runner) {
    const list = [];
    const list2 = [];
    for (const buildings of looksOf4(tile)) {
      if (buildings.foot > 0.5) {
        continue;
      }
      const shut =
        typeof buildings.own.shut == 'number'
          ? buildings.own.shut
          : allStylesOf(buildings.style).draw
            ? Math.min(buildings.roof, builderNumber)
            : buildings.roof;
      const shut2 = shut - 0.6;
      if (!(shut2 < 2.5)) {
        list2.push(buildings.rings[0].length, buildings.base + shut, ...buildings.rings[0].flat());
        for (const side of buildings.sides) {
          if (!(side.ring > 0 || side.length < 0.4 || (side.kind === Side.Party && side.hidden >= shut2))) {
            list.push(side.a[0], side.a[1], side.b[0], side.b[1], buildings.base + shut2);
          }
        }
      }
    }
    if (list.length) {
      runner.keep({
        walls: Float32Array.from(list),
        plots: Float32Array.from(list2),
      });
    }
  },
};
