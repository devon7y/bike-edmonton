// @ts-nocheck
import { defineProp } from '../../core/props/levels-of-detail.ts';
import { randomOf3 } from '../../core/random.ts';
import { plantTable7 } from './plant.ts';
import { drawTanks2, tanksList } from './tanks.ts';

export const system = {
  name: 'roofs',
  start(ctx) {
    for (const [key, value] of Object.entries(plantTable7)) {
      let r = 0;
      defineProp(
        ctx,
        key,
        (e) => value.draw(e, r++, randomOf3(key, 1)),
        value.to,
        value.to.map((e, index) => +!!index),
      );
    }
    tanksList.forEach((look, index) =>
      defineProp(
        ctx,
        'roof.tank' + index,
        (out, r) => drawTanks2(out, r, look, randomOf3('tank' + index, 1)),
        [60, 220, 2600],
      ),
    );
  },
};
