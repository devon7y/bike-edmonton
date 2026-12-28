// @ts-nocheck
import { movesThing } from '../../ride/moves.ts';

export const system = {
  name: 'rider.motion',
  needs: ['rider/moves.bin'],
  after: ['rider.body'],
  start: (e) => movesThing.load(e),
  frame: (e, t) => movesThing.frame(e, t),
};
