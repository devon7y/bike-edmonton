// @ts-nocheck
import { defineProp } from '../core/props/levels-of-detail.ts';
import { makeOut } from '../core/make/make.ts';
import { allTable3 } from './things/all.ts';
import { makeLitSheet } from './things/lit-sheet.ts';

const options = {
  x: 0,
  y: 0,
  z: 0,
  yaw: Math.PI,
};
export const system = {
  name: 'shops',
  start(ctx) {
    for (const [key, ears] of Object.entries(allTable3)) {
      defineProp(
        ctx,
        'shop.' + key,
        (out) => ears.draw(ears.outside ? out : makeOut(makeLitSheet(out.sheet), out.random, options), out.random),
        ears.to,
      );
    }
  },
};
