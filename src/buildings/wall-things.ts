// @ts-nocheck
import { makeOut } from '../core/make/make.ts';
import { drawQuad } from './quads.ts';

const wallThingsNumber = 0.95;
const wallThingsNumber2 = 1.25;
export function doWallThings(buildings, sheet, n = 0) {
  for (const side of buildings.sides) {
    const foot = Math.max(buildings.foot - 0.5, side.hidden - 0.5, n, side.shops ? side.start : -1);
    const roof = buildings.roof - 0.4;
    if (roof - foot < 1.5 || side.length < 3.2) {
      continue;
    }
    const o = side.left.turn < 0 ? 0 : wallThingsNumber;
    const count = side.length - (side.right.turn < 0 ? 0 : wallThingsNumber);
    const c = (side.b[0] - side.a[0]) / side.length;
    const l = (side.b[1] - side.a[1]) / side.length;
    const fn = (e, t) => [side.a[0] + c * e - side.nx * t, side.a[1] + l * e - side.nz * t];
    if (
      ![o + 0.1, (o + count) / 2, count - 0.1].every((t) => wallThingsOf(buildings.rings, fn(t, wallThingsNumber2)))
    ) {
      continue;
    }
    const edge = makeOut(
      sheet,
      buildings.random('blind'),
      {
        x: side.a[0],
        y: buildings.base,
        z: side.a[1],
        yaw: side.yaw,
      },
      {
        surface: 'concrete',
        tint: [58, 56, 54],
      },
    );
    drawQuad(edge.pen('solid'), [o, foot, -0.95], [count, foot, -0.95], [count, roof, -0.95], [o, roof, -0.95]);
  }
}
function wallThingsOf(rings, [t, n]) {
  let r = false;
  for (const ring of rings) {
    for (let e = 0, count = ring.length - 1; e < ring.length; count = e++) {
      const [o, s] = ring[e];
      const [c, l] = ring[count];
      if (s > n != l > n && t < ((c - o) * (n - s)) / (l - s) + o) {
        r = !r;
      }
    }
  }
  return r;
}
