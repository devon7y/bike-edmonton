// @ts-nocheck
import './materials.ts';
export function drawDetails4(out, x, x2, y, i, point, point2) {
  const joints = out.way.joints(x, x2);
  const way = out.way;
  const fn = (e, r, i) => e + ((r - e) * (i - x)) / (x2 - x);
  for (let i2 = 0; i2 + 1 < joints.length; i2++) {
    const joint = i > 0 ? joints[i2] : joints[i2 + 1];
    const joint2 = i > 0 ? joints[i2 + 1] : joints[i2];
    const joint3 = joint % 512;
    const f = joint3 + joint2 - joint;
    const p = [
      way.at(joint, y, fn(point[0], point2[0], joint)),
      way.at(joint2, y, fn(point[0], point2[0], joint2)),
      way.at(joint2, y, fn(point[1], point2[1], joint2)),
      way.at(joint, y, fn(point[1], point2[1], joint)),
    ];
    out.upright(p[0], p[1], p[2], p[3], joint3, f);
  }
}
export function drawDetails5(out, x, x2, r, i, a, o, trim, c = 0.26) {
  out.use(trim);
  drawDetails4(out, x, x2, r + i, 1, [a, a + c], [o, o + c]);
  drawDetails4(out, x, x2, r - i, -1, [a, a + c], [o, o + c]);
  const way = out.way;
  const joints = way.joints(x, x2);
  const fn = (e) => a + ((o - a) * (e - x)) / (x2 - x);
  for (let i2 = 0; i2 + 1 < joints.length; i2++) {
    const [x, x2] = [joints[i2], joints[i2 + 1]];
    const z = fn(x);
    const z2 = fn(x2);
    const x3 = x % 512;
    out.quad(
      way.at(x, r + i, z + c),
      way.at(x2, r + i, z2 + c),
      way.at(x2, r - i, z2 + c),
      way.at(x, r - i, z + c),
      x3,
      0,
      x3 + x2 - x,
      2 * i,
    );
    out.quad(
      way.at(x, r - i, z),
      way.at(x2, r - i, z2),
      way.at(x2, r + i, z2),
      way.at(x, r + i, z),
      x3,
      0,
      x3 + x2 - x,
      2 * i,
    );
  }
}
