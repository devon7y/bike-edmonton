// @ts-nocheck
import { wallKnotsValue } from './wall-knots.ts';

const parkWallsValue = wallKnotsValue.map((knots) => ({
  knots,
  x0: Math.min(...knots.map((knot) => knot[0])) - 20,
  x1: Math.max(...knots.map((knot) => knot[0])) + 20,
  z0: Math.min(...knots.map((knot) => knot[1])) - 20,
  z1: Math.max(...knots.map((knot) => knot[1])) + 20,
}));
export const parkWallsValue2 = parkWallsValue.flatMap(({ knots }) =>
  knots.slice(1).map((knot, index) => {
    const knot2 = knots[index];
    const distance = Math.hypot(knot[0] - knot2[0], knot[1] - knot2[1]);
    const a = (knot[0] - knot2[0]) / distance;
    const o = (knot[1] - knot2[1]) / distance;
    const s = index ? -0.2 : 2.5;
    const c = index + 2 < knots.length ? -0.2 : 2.5;
    const l = knot2[3] - 0.25;
    const u = knot2[4] - 0.25;
    return {
      x: (knot2[0] + knot[0]) / 2,
      y: (knot2[2] + knot[2]) / 2,
      z: (knot2[1] + knot[1]) / 2,
      outline: [
        [knot2[0] + a * s + o * l, knot2[1] + o * s - a * l],
        [knot[0] - a * c + o * l, knot[1] - o * c - a * l],
        [knot[0] - a * c - o * u, knot[1] - o * c + a * u],
        [knot2[0] + a * s - o * u, knot2[1] + o * s + a * u],
      ],
    };
  }),
);
export function parkWallsOf(x, z, n = 2) {
  for (const laid of parkWallsValue) {
    if (!(x < laid.x0 || x > laid.x1 || z < laid.z0 || z > laid.z1)) {
      for (let i = 0; i + 1 < laid.knots.length; i++) {
        const [a, o, s, c, l] = laid.knots[i];
        const [u, d, f] = laid.knots[i + 1];
        const p = u - a;
        const m = d - o;
        const distance = Math.hypot(p, m);
        const g = ((x - a) * p + (z - o) * m) / (distance * distance);
        const _ = ((z - o) * p - (x - a) * m) / distance;
        const v = n / distance;
        if (g >= (i ? 0 : -v) && g <= (i + 2 < laid.knots.length ? 1 : 1 + v) && _ < l + 0.3 && _ > -c - 0.3) {
          return s + (f - s) * Math.min(1, Math.max(0, g));
        }
      }
    }
  }
}
export function parkWallsOf2(x, ground, z) {
  const r = parkWallsOf(x, z, -2.5);
  return r !== undefined && r - ground < 1.5;
}
