// @ts-nocheck
import { surfaceSpec } from '../../buildings/styles/trims.ts';
import { campus, facing, outward, roof, sides } from '../uofa/kit.ts';

export const finish = (surface, colour, wear = 0.28) => surfaceSpec(surface, colour, wear);
export const darkMetal = finish('steel.painted', [49, 50, 47], 0.2);
export const shopGlass = { room: 'shop', tint: [142, 155, 150], mirror: 0.18 };

export function streetLandmark(data, draw) {
  const { id, name, key, at, ground, top, ring } = data;
  const radius = 2 + Math.max(...ring.map(([x, z]) => Math.hypot(x - at[0], z - at[1])));
  return campus({
    id: key,
    name,
    at,
    base: ground,
    radius,
    height: top - ground,
    replaces: [id],
    stop: [ring],
    build: draw,
  });
}

export const strip = (wall, lo, hi, y, high, depth = 0.12) =>
  wall.box((lo + hi) / 2, y, depth / 2, hi - lo, high, depth, ['back']);

export function label(
  wall,
  x,
  y,
  z,
  width,
  height,
  text,
  { letters = 'roman', ink = [236, 222, 192], board = null, lit } = {},
) {
  wall.sign(x, y, z, width, height, { text, ink, board, letters, lit, raised: 0.008 });
}

export const aperture = (x, y, w, h, spec = {}) => ({
  x: x - w / 2,
  y,
  w,
  h,
  fill: 'sash',
  frame: darkMetal,
  depth: 0.18,
  sill: false,
  ...spec,
});

export function windowHead(wall, trim, x, y, radius, rise, wide = 0.14) {
  const ink = wall.use(trim);
  const n = wall.lod === 0 ? 12 : 6;
  const at = (r, h, a) => [x + r * Math.cos(a), y + h * Math.sin(a), 0.038];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n;
    const b = (Math.PI * (i + 1)) / n;
    ink.face([
      at(radius + wide, rise + wide, a),
      at(radius + wide, rise + wide, b),
      at(radius, rise, b),
      at(radius, rise, a),
    ]);
  }
}

export function storefront(
  wall,
  openings,
  left,
  right,
  base,
  fascia,
  { name, trim = darkMetal, ink, awning, inset = 0.2 } = {},
) {
  const span = right - left;
  if (span < 1.7) return;
  const middle = (left + right) / 2;
  const height = fascia - base - 0.22;
  const leaves = span < 4 ? span * 0.55 : 1.44;
  const display = (span - leaves) / 2 - 0.23;
  openings.push(
    aperture(middle, base + 0.08, leaves, height, { fill: 'doors', frame: trim, depth: inset, glass: shopGlass }),
  );
  if (display > 0.65) {
    for (const side of [-1, 1])
      openings.push(
        aperture(middle + side * (leaves / 2 + display / 2 + 0.08), base + 0.5, display, height - 0.42, {
          fill: 'fixed',
          frame: trim,
          depth: inset,
          panes: [2, 2],
          glass: shopGlass,
        }),
      );
  }
  const board = wall.use(trim);
  strip(board, left, right, fascia, 0.58, 0.1);
  if (name) label(wall, middle, fascia + 0.3, 0.115, span * 0.91, 0.44, name, { ink });
  if (awning && wall.lod < 2) {
    wall.use(awning).face([
      [left, fascia - 0.22, 0.83],
      [right, fascia - 0.22, 0.83],
      [right, fascia + 0.53, 0.02],
      [left, fascia + 0.53, 0.02],
    ]);
    strip(wall.at(0, 0, 0.83).use(awning), left, right, fascia - 0.32, 0.1, 0.023);
  }
}

export function cornice(wall, length, y, trim, { tall = 0.67, deep = 0.29, brackets = 0 } = {}) {
  const stone = wall.use(trim);
  strip(stone, 0, length, y, tall * 0.25, deep * 0.64);
  strip(stone, 0, length, y + tall * 0.25, tall * 0.55, deep * 0.42);
  strip(stone, 0, length, y + tall * 0.8, tall * 0.2, deep);
  if (brackets && wall.lod === 0)
    for (let x = brackets * 0.5; x < length - 0.06; x += brackets)
      stone.box(x, y - 0.08, deep * 0.44, 0.14, tall * 0.5, deep * 0.78, ['back']);
}

function windows(wall, length, plan, levels, trim, frame) {
  const openings = [];
  const end = length - (plan.margin ?? 0);
  const start = plan.margin ?? 0;
  const bays = plan.bays ?? 0;
  const interval = (end - start) / Math.max(1, bays);
  for (const level of levels) {
    const count = level.bays ?? bays;
    const step = (end - start) / Math.max(1, count);
    if (step < 0.48) continue;
    for (let i = 0; i < count; i++) {
      const x = start + (i + 0.5) * step;
      const w = Math.min(step * 0.82, level.w ?? plan.width ?? 1.37);
      const { y, h, head, fill = 'sash' } = level;
      openings.push(aperture(x, y, w, h, { head, fill, frame, panes: level.panes, glass: level.glass }));
      if (wall.lod !== 2 && level.trim !== false) {
        strip(wall.use(trim), x - w / 2 - 0.12, x + w / 2 + 0.12, y - 0.13, 0.13, 0.15);
        if (head === 'arch') windowHead(wall, trim, x, y + h - w / 2, w / 2, w / 2);
        else if (level.lintel) strip(wall.use(trim), x - w / 2 - 0.13, x + w / 2 + 0.13, y + h, 0.15, 0.11);
      }
    }
  }
  if (plan.piers && bays && wall.lod < 2) {
    const a = plan.piers[0];
    const b = plan.piers[1];
    for (let i = 0; i <= bays; i++) {
      const x = Math.min(length - 0.15, Math.max(0.15, start + i * interval));
      strip(wall.use(trim), x - 0.16, x + 0.16, a, b - a, 0.18);
    }
  }
  return openings;
}

export function masonry(data, spec) {
  return streetLandmark(data, (out) => {
    sides(out, data.ring, (wall, length, index, a, b) => {
      const plan = spec.edges?.[index] ?? spec.faces?.[facing(a, b)];
      const material = plan?.material ?? spec.material;
      const trim = plan?.trim ?? spec.trim ?? material;
      const ground = data.ground;
      const edgeTop = data.top - (spec.parapet ?? 0.45);
      const openings = plan
        ? windows(wall, length, plan, plan.levels ?? spec.levels ?? [], trim, plan.frame ?? spec.frame ?? darkMetal)
        : [];
      if (plan?.stores) {
        const step = (length - 0.52) / plan.stores.length;
        if (step >= 1.9)
          for (const [j, options] of plan.stores.entries()) {
            if (!options) continue;
            storefront(
              wall,
              openings,
              j * step + 0.26,
              (j + 1) * step + 0.26,
              ground + 0.07,
              ground + (plan.storeHeight ?? 3.2),
              options,
            );
          }
      }
      if (plan?.details) plan.details(wall, length, openings);
      wall.use(material).wall(0, length, ground - 0.38, edgeTop, openings, { thick: 0.24 });
      if (plan?.base) strip(wall.use(plan.base), 0, length, ground - 0.3, 0.71, 0.09);
      for (const band of plan?.bands ?? []) strip(wall.use(trim), 0, length, band, 0.17, 0.16);
      if (plan?.cornice) cornice(wall, length, edgeTop - (plan.cornice.tall ?? 0.67), trim, plan.cornice);
    });
    roof(out.use(spec.material), data.ring, data.top - (spec.parapet ?? 0.45), {
      parapet: spec.parapet ?? 0.45,
      cover: spec.cover ?? 'roof.gravel',
      coping: spec.coping,
    });
    spec.build?.(out);
  });
}

export function sheet(out, material, points) {
  let area = 0;
  points.forEach(([x, , z], i) => {
    const [nextX, , nextZ] = points[(i + 1) % points.length];
    area += x * nextZ - nextX * z;
  });
  out.use(material).face(area > 0 ? [...points].reverse() : points);
}

export function slopingShell(out, ring, bottom, upper, material) {
  const outline = outward(ring);
  sides(out, outline, (wall, length, i) => {
    wall.use(material).face([
      [0, bottom, 0],
      [length, bottom, 0],
      [length, upper(outline[(i + 1) % outline.length]), 0],
      [0, upper(outline[i]), 0],
    ]);
  });
  sheet(
    out,
    material,
    outline.map((p) => [p[0], upper(p), p[1]]),
  );
}
