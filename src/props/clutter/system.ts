// @ts-nocheck
import { makePigeons } from './pigeons.ts';
import { allTable } from './all.ts';
import { materialOf } from './material.ts';
import { makeSteam } from './steam.ts';

let systemValue;
let systemValue2;
export const system = {
  name: 'clutter',
  start(ctx) {
    for (const [key, prop] of Object.entries(allTable)) {
      ctx.props.define('clutter.' + key, materialOf(ctx, key, prop));
    }
    systemValue = makeSteam(ctx);
    systemValue2 = makePigeons(ctx);
  },
  tile(tile, t) {
    const clutter = tile.kept.clutter?.[0];
    systemValue?.tile(tile, t, clutter?.steam);
    systemValue2?.tile(tile, t, clutter?.birds);
  },
  frame(e) {
    systemValue?.frame();
    systemValue2?.frame(e);
  },
};
