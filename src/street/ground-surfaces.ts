// @ts-nocheck
import { Ground, Paving } from '../world/schema.ts';
import { surfaceOf } from './ground-height.ts';

const p = 1.524;
const surfaceSpec = (surface, p, q, units, tint, wear) => ({
  surface,
  p,
  q,
  units,
  tint,
  wear,
});
const groundFlags = surfaceSpec('ground.flags', p, p, true, [236, 235, 232], 0.4);
const groundConcrete = surfaceSpec('ground.concrete', 4, 4, false, [214, 212, 208], 0.75);
export function hashCell(x, z, n = 0) {
  let r = Math.imul(x | 0, 668265261) ^ Math.imul(z | 0, 374761393) ^ Math.imul(n | 0, 2654435761);
  r = Math.imul(r ^ (r >>> 15), 2246822507);
  r = Math.imul(r ^ (r >>> 13), 3266489909);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
}
export function groundSurfacesOf(x, z, n, r) {
  const x2 = x / n;
  const z2 = z / n;
  const x3 = Math.floor(x2);
  const z3 = Math.floor(z2);
  const x4 = x2 - x3;
  const z4 = z2 - z3;
  const u = x4 * x4 * (3 - 2 * x4);
  const d = z4 * z4 * (3 - 2 * z4);
  return (
    (hashCell(x3, z3, r) * (1 - u) + hashCell(x3 + 1, z3, r) * u) * (1 - d) +
    (hashCell(x3, z3 + 1, r) * (1 - u) + hashCell(x3 + 1, z3 + 1, r) * u) * d
  );
}
export function groundSurfacesOf2(roadway, surface) {
  switch (surface) {
    case Paving.Default:
    case Paving.Concrete:
      return roadway === Ground.Yard
        ? groundConcrete
        : roadway === Ground.Playground
          ? surfaceSpec('ground.asphaltOld', 4, 4, false, [225, 226, 224], 0.5)
          : groundFlags;
    case Paving.Flags:
      return surfaceSpec('ground.flags', p, p, true, [240, 234, 224], 0.3);
    case Paving.Bluestone:
      return surfaceSpec('ground.bluestone', p, p, true, [250, 243, 234], 0.4);
    case Paving.Granite:
      return {
        ...surfaceSpec('ground.granite', 0.9, 0.6, true, [238, 236, 233], 0.3),
        bond: true,
      };
    case Paving.Setts:
    case Paving.Brick:
    case Paving.HexBlock:
      return surfaceSpec(surfaceOf(roadway, surface), 4, 4, false, [240, 240, 240], 0.4);
    default:
      return surfaceSpec(surfaceOf(roadway, surface), 4, 4, false, [240, 240, 240], 0.4);
  }
}
