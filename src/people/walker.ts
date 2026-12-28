// @ts-nocheck
import './cast.ts';
import './dye.ts';

let stage;
export const walker = {
  body: 13,
  seeds: [5, 30, 44, 56],
};
const walkerList = [];
export function doWalker(stage2) {
  stage = stage2;
  for (const fn of walkerList.splice(0)) {
    fn(stage2);
  }
}
export function walkerOf(ctx) {
  return stage;
}
