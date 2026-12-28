// @ts-nocheck
import { ctx } from '../cull/sight.ts';

export const system = {
  name: 'sight',
  start() {},
  frame(e, ctx2) {
    ctx.look(ctx2.camera, ctx2.rider.velocity);
  },
  tile(tile, t) {
    ctx.tile(tile.tx + ',' + tile.tz, tile.x0, tile.z0, t === 'out' ? undefined : tile.kept.sight);
  },
};
