// @ts-nocheck

import { Pen2 } from '../../core/make/pen.ts';
import { wallQuad } from '../../buildings/quads.ts';
import { panesOf2 } from '../../surfaces/glass/panes.ts';
import { listLeafParts } from '../../green/leaf-parts.ts';

export function campus({ id, name, at, base, radius, height, replaces, stop, build }) {
  return {
    id,
    name,
    x: at[0],
    z: at[1],
    radius,
    height,
    replaces,
    build(out, lod, sheet, ground) {
      const world = out.at(-at[0], -out.where(0, 0, 0)[1], -at[1]);
      build(world, lod, base, ground ?? (() => base));
      for (const ring of stop ?? []) world.stop([...ring, ring[0]]);
    },
  };
}

export function outward(ring) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [x2, z2] = ring[(i + 1) % ring.length];
    area += x * z2 - x2 * z;
  });
  return area > 0 ? [...ring].reverse() : ring;
}

export function sides(out, ring, fn) {
  const round = outward(ring);
  round.forEach((a, i) => {
    const b = round[(i + 1) % round.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length > 0.05) fn(out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])), length, i, a, b);
  });
}

export function facing(a, b) {
  const [x, z] = [-(b[1] - a[1]), b[0] - a[0]];
  return Math.abs(x) > Math.abs(z) ? (x > 0 ? 'e' : 'w') : z > 0 ? 's' : 'n';
}

export function roof(out, ring, y, { parapet = 0.6, thick = 0.35, cover = 'roof.gravel', coping } = {}) {
  const round = outward(ring);
  out.use(cover).face(round.map(([x, z]) => [x, y, z]));
  if (parapet > 0)
    out.sweep(
      round,
      y - 0.02,
      [
        [0, 0],
        [0, parapet],
        [-thick, parapet],
        [-thick, 0],
      ],
      { closed: true },
    );
  if (coping && out.lod < 2)
    out.use(coping).sweep(
      round,
      y + parapet,
      [
        [0.05, -0.12],
        [0.05, 0.05],
        [-thick - 0.05, 0.05],
        [-thick - 0.05, -0.12],
      ],
      { closed: true },
    );
}

export function house(out, ring, y0, y1, cover) {
  sides(out, ring, (wall, length) => wall.wall(0, length, y0, y1, []));
  roof(out, ring, y1, { parapet: 0.25, cover });
}

export function fins(wall, x0, x1, gap, y0, y1, wide = 0.2, deep = 0.35) {
  if (wall.lod === 2) return;
  const n = Math.max(1, Math.round((x1 - x0) / gap));
  for (let i = 0; i <= n; i++)
    wall.box(x0 + ((x1 - x0) * i) / n, y0, deep / 2, wide, y1 - y0, deep, ['back', 'bottom']);
}

export const band = (wall, x0, x1, y0, y1, deep = 0.12) =>
  wall.lod < 2 && wall.box((x0 + x1) / 2, y0, deep / 2, x1 - x0, y1 - y0, deep, ['back']);

export function pane(wall, x0, x1, y0, y1, z = 0, { n = 1, m = 1, frame, glass, kind = 'fixed', shade = 1 } = {}) {
  const maker = wall.m;
  const pen = maker.sheet.pen('glass');
  const look = frame ?? { surface: 'steel.painted', tint: [60, 58, 54] };
  const [du, dv] = panesOf2(pen, look, x1 - x0, y1 - y0, { room: 'office', ...glass }, maker.random(), [kind, n, m]);
  wallQuad(new Pen2(pen, maker.frame, du, dv).shade(shade), x0, x1, y0, y1, z, 0, 0);
}

export function pedway(
  out,
  a,
  b,
  { wide = 3, y0, y1, sill = 0.75, head = 0.7, bay = 1.6, panes = [1, 2], metal, slab, thick = 1.1, glass, frame },
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mid = out.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]));
  for (const yaw of [0, Math.PI]) {
    const wall = mid.at(0, 0, 0, yaw).at(-long / 2, 0, wide / 2);
    wall.use(metal).wall(0, long, y0, y0 + sill, []);
    wall.use(metal).wall(0, long, y1 - head, y1, []);
    const n = Math.max(1, Math.round(long / bay));
    for (let i = 0; i < n; i++)
      pane(wall, (long * i) / n, (long * (i + 1)) / n, y0 + sill, y1 - head, -0.05, {
        n: panes[0],
        m: panes[1],
        frame: frame ?? metal,
        glass,
      });
    if (wall.lod === 0)
      for (let i = 0; i <= n; i++)
        wall.use(metal).box((long * i) / n, y0, 0.03, 0.09, y1 - y0, 0.1, ['back', 'bottom', 'top']);
    if (slab) wall.use(slab).wall(0, long, y0 - thick, y0, []);
  }
  mid.use(metal).box(0, y1, 0, long, 0.18, wide + 0.3);
  mid.use(slab ?? metal).face([
    [-long / 2, y0 - (slab ? thick : 0), -wide / 2],
    [long / 2, y0 - (slab ? thick : 0), -wide / 2],
    [long / 2, y0 - (slab ? thick : 0), wide / 2],
    [-long / 2, y0 - (slab ? thick : 0), wide / 2],
  ]);
}

export function creeper(
  wall,
  x0,
  x1,
  y0,
  y1,
  { z = 0.06, size = 0.8, cover = () => 0.6, keep = () => true, tint = [150, 34, 42] } = {},
) {
  if (wall.lod === 2) return;
  const maker = wall.m;
  const pen = maker.pen('leaf', 'near').surface('cloth', 0.2);
  const s = wall.lod === 0 ? size : size * 1.8;
  const part = listLeafParts('creeper.wall');
  const random = maker.random;
  for (let x = x0; x < x1 - 0.1; x += s)
    for (let y = y0; y < y1 - 0.1; y += s) {
      const [cx, cy] = [x + s / 2, y + s / 2];
      const [roll, light, turn] = [random(), 0.65 + random() * 0.7, random() < 0.5];
      if (roll > cover(cx, cy) || !keep(cx, cy)) continue;
      pen
        .tint(tint[0] * light, tint[1] * light, tint[2] * light)
        .shade(0.95)
        .data(0.1, random(), 0, 0.3);
      const r = s * 0.62;
      const out = z + random() * 0.05;
      const v = (a, b) =>
        pen.vertex(cx + a * r, cy + b * r, out, 0, 0.1, 0.99, part[a > 0 === turn ? 0 : 2], b > 0 ? part[3] : part[1]);
      pen.quad(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1));
    }
}
