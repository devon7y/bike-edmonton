// @ts-nocheck
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { drawIronwork4, drawIronwork5, ironworkList } from '../styles/ironwork.ts';

export const system = {
  name: 'rails',
  start(ctx) {
    const fn = (text, fn) => {
      ctx.props.define(
        text,
        ironworkList.flatMap((r, index) => makeProp(ctx, text, (e) => fn(e, index), [r], [0])),
      );
    };
    fn('rail.fence', (edge, t) => drawIronwork4(edge, t, false));
    fn('rail.post', (edge, t) => drawIronwork4(edge, t, true));
    for (let i = 3; i <= 12; i++) {
      fn('rail.flight.' + i, (edge, n) => drawIronwork5(edge, n, i));
    }
  },
};
