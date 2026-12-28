// @ts-nocheck
import { artOf, needs } from './art.ts';

let hooks = null;
export const system = {
  name: 'signs',
  needs,
  start(ctx) {
    hooks = artOf(ctx);
  },
  ready: () => hooks?.ready ?? false,
};
