// @ts-nocheck
import { riderPose } from '../../rider/pose.ts';
import { Stream } from './run.ts';

export const eyes = {
  at: 'saddle',
  own: true,
};
export const stream = new Stream();
let ctx = null;
export const act = {
  play(e, t = 0) {
    if (ctx) {
      stream.play(ctx, riderPose, e, t);
    }
  },
  stop() {
    if (ctx && stream.film) {
      stream.stop(ctx);
    }
  },
  get running() {
    return stream.film !== null;
  },
  get shot() {
    return stream.index;
  },
};
export function doEyes(ctx2) {
  ctx = ctx2;
}
