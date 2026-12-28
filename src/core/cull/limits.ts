// @ts-nocheck
import { float, select, vec2 } from 'three/tsl';
import './formats.ts';

const limitsOf = (bitAnd) => float(bitAnd);
export function limitsOf2(shiftRight, vertexIndex, fn) {
  const shiftRight2 = shiftRight.shiftRight(6);
  const select2 = select(shiftRight2.equal(0), float(8), float(64));
  const fn2 = (bitAnd, n) =>
    limitsOf(bitAnd)
      .div(65536)
      .sub(4.5)
      .add(limitsOf(shiftRight.shiftRight(n).add(4).bitAnd(7)))
      .mul(select2);
  return select(
    shiftRight2.equal(3),
    fn(),
    vec2(fn2(vertexIndex.bitAnd(65535), 3), fn2(vertexIndex.shiftRight(16), 0)),
  );
}
