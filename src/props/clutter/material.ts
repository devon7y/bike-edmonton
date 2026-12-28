// @ts-nocheck
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { drawShapes } from './shapes.ts';

export const materialOf = (ctx, t, prop, r = true) =>
  makeProp(
    ctx,
    'clutter.' + t,
    (out, t) => {
      prop.build(drawShapes(out, t));
    },
    prop.to,
    prop.lods,
    r,
  );
