// @ts-nocheck
import { doCredits, openCredits } from '../credits.ts';

export const system = {
  name: 'credits',
  start(ctx) {
    doCredits(ctx.files);
    if (ctx.options.get('credits') !== null) {
      openCredits(ctx.ui, () => {});
    }
  },
};
