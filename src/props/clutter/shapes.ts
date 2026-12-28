// @ts-nocheck
const shapesList = [0, 0.07, 0.2];
const shapesList2 = [0, 0.0055, 0.018];
export function drawShapes(out, value) {
  if (value === 0) {
    return out;
  }
  const assign = Object.assign(Object.create(out), {
    at: (x, y, z, yaw) => drawShapes(out.at(x, y, z, yaw), value),
    turn: (n, r, i) => drawShapes(out.turn(n, r, i), value),
    use: (n) => drawShapes(out.use(n), value),
    upTo: (e) => (value <= e ? assign : undefined),
    box(x, y, z, width, height, depth, c) {
      if (Math.max(width, height, depth) >= shapesList[value]) {
        out.box(x, y, z, width, height, depth, c);
      }
    },
    lathe(x, y, z, profile, sides = 12, options) {
      if (Math.max(...profile.map((point) => Math.max(point[0] * 2, point[1] - profile[0][1]))) >= shapesList[value]) {
        out.lathe(
          x,
          y,
          z,
          profile,
          Math.max(value === 1 ? 6 : 5, Math.round(sides * (value === 1 ? 0.55 : 0.35))),
          options,
        );
      }
    },
    tube(path, radius, sides = 6) {
      if (radius >= shapesList2[value]) {
        out.tube(path, radius, Math.min(sides, value === 1 ? 4 : 3));
      }
    },
    sign(n, r, i, a, o, s) {
      if (s.art ? o > 0.2 * value : o > 0.15 * value) {
        out.sign(n, r, i, a, o, s);
      }
    },
    lamp() {},
  });
  Object.defineProperty(assign, 'lod', {
    value,
  });
  return assign;
}
