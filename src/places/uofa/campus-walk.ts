// @ts-nocheck
import { doKit, kitOf3 } from '../../green/kit.ts';
import { campus } from './kit.ts';
import { run } from './facade.ts';

export const oldAsphalt = { surface: 'ground.asphaltOld', tint: [255, 226, 204], wear: 0.48 };
export const concrete = { surface: 'ground.kerb', tint: [238, 228, 207], wear: 0.35 };
export const pavers = { surface: 'ground.brick', tint: [225, 232, 232], wear: 0.56 };
const bronze = { surface: 'steel.painted', tint: [59, 53, 48], wear: 0.35 };
const cream = { surface: 'panel.metal', tint: [203, 198, 178], wear: 0.33 };

export function walk(id, name, at, draw) {
  return campus({
    id: 'uofa-walk-' + id,
    name,
    at,
    base: 75,
    radius: 90,
    height: 8,
    replaces: [],
    build(out, lod, base, ground) {
      if (lod < 2) draw(out, ground);
    },
  });
}

export function patch(out, ground, material, outline, lift = 0.065, holes = []) {
  const pen = out.use(material);
  const rings = [outline, ...holes].map((ring) => ring.flat());
  for (const triangle of kitOf3(rings)) {
    doKit(triangle, out.lod ? 4 : 2, (cell) => {
      const face = [];
      const uv = [];
      for (let i = 0; i < cell.length; i += 2) {
        const x = cell[i],
          z = cell[i + 1];
        face.push([x, ground(x, z) + lift, z]);
        uv.push([x, -z]);
      }
      pen.face(face, uv);
    });
  }
}

export function edging(out, ground, points, height = 0.195) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    run(out, a, b, (side, length) => {
      const n = Math.ceil(length / 1.8);
      const curb = side.use(concrete);
      let low = ground(...a) + height;
      for (let j = 1; j <= n; j++) {
        const high = ground(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n) + height;
        const left = (length * (j - 1)) / n,
          right = (length * j) / n;
        curb.face([
          [left, low, 0.09],
          [right, high, 0.09],
          [right, high, -0.09],
          [left, low, -0.09],
        ]);
        for (const d of [-0.09, 0.09]) {
          const face = [
            [left, low - 0.27, d],
            [right, high - 0.27, d],
            [right, high, d],
            [left, low, d],
          ];
          curb.face(d > 0 ? face : face.reverse());
        }
        low = high;
      }
    });
  }
}

export function lamp(out, ground, x, z, yaw) {
  const pole = out.at(x, ground(x, z), z, yaw);
  pole.use(concrete).box(0, -0.09, 0, 0.36, 0.32, 0.36);
  pole.use(bronze).box(0, 0.22, 0, 0.13, 5.64, 0.13);
  pole.use(bronze).box(0, 5.72, 0.34, 0.29, 0.19, 0.82);
  if (!out.lod) pole.use(cream).box(0, 5.68, 0.43, 0.25, 0.05, 0.55);
  pole.stop(
    [
      [0, 0],
      [0, 0],
    ],
    5.8,
    0.085,
  );
}

export function wayfinder(out, ground, x, z, yaw, title, detail) {
  const post = out.at(x, ground(x, z), z, yaw);
  post.use(bronze).box(0, -0.14, 0, 0.13, 2.7, 0.13);
  post.use(bronze).box(0, 1.43, 0.09, 0.94, 0.74, 0.08);
  post.use(cream).box(0, 2.12, 0.135, 0.94, 0.04, 0.02);
  if (out.lod === 0) {
    post.sign(0, 1.92, 0.14, 0.83, 0.13, { text: title, ink: [251, 246, 226], board: null });
    post.sign(0, 1.65, 0.14, 0.83, 0.095, { text: detail, ink: [244, 209, 111], board: null });
  }
  post.stop(
    [
      [0, 0],
      [0, 0],
    ],
    2.6,
    0.075,
  );
}
