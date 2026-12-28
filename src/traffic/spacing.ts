// @ts-nocheck
import { from } from '../cars/kinds.ts';

export function spacingOf(e, random) {
  let n = 0;
  let r = 0;
  for (let i = 0; i < from.length; i++) {
    if (from[i].kind === e) {
      n += from[i].share;
      r = i;
    }
  }
  let random2 = random * n;
  for (let i = 0; i < from.length; i++) {
    if (from[i].kind === e && (random2 -= from[i].share) < 0) {
      return i;
    }
  }
  return r;
}
