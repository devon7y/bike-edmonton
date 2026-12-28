// @ts-nocheck
import * as ambient from '../light/ambient/index.ts';
import { Phone } from './phone.ts';
import { Film } from './film.ts';

const assign = Object.assign({
  '../light/ambient/index.ts': ambient,
});
export const system = {
  name: 'post',
  start(ctx) {
    ctx.picture =
      ctx.quality.tier === 'phone' && ctx.options.get('frame') !== 'full'
        ? new Phone(ctx)
        : new Film(ctx, Object.values(assign)[0] ?? {});
  },
};
