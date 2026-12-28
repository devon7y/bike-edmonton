// @ts-nocheck
import { campus, outward, pane, roof, sides } from '../uofa/kit.ts';
import { wallsTable } from '../../surfaces/walls.ts';
import { sites } from './sites.ts';

export { sites };

export function look(surface, seen, wear = 0.15) {
  if (surface === 'glass.dark') return { surface, tint: seen, wear };
  const grey = (seen[0] + seen[1] + seen[2]) / 3;
  const colour = seen.map((c) => c + (grey - c) * 0.16);
  const over = (s) => Math.max(...colour.map((c, i) => c / wallsTable[s].rgb[i]));
  const paler = {
    'concrete.precast': 'panel.stone',
    'brick.brown': 'brick.red',
    'wood.varnished': 'wood.painted',
    'roof.shingle': 'roof.gravel',
  }[surface];
  const s = paler && over(surface) > 1.12 ? paler : surface;
  const k = Math.max(1, over(s)) / 255;
  return { surface: s, tint: colour.map((c, i) => Math.round(c / wallsTable[s].rgb[i] / k)), wear };
}
export const white = look('panel.metal', [226, 228, 226]);
export const dark = look('steel.painted', [44, 46, 49]);
export const night = look('paint.matt', [34, 34, 36]);
const day = { tint: [150, 174, 184], mirror: 0.3, room: 'office' };

export function flat(w, cover, x0, x1, y0, y1, z = 0.04) {
  if (x1 - x0 < 0.02 || y1 - y0 < 0.02) return;
  const e = x1 - x0 > 3 && z > 0 && z < 0.25 ? z : 0;
  w.use(cover).face([
    [x0 - e, y0, z],
    [x1 + e, y0, z],
    [x1 + e, y1, z],
    [x0 - e, y1, z],
  ]);
}

export function mass(out, ring, y0, y1, cover, fn, { parapet = 0.7, coping, top = 'roof.gravel' } = {}) {
  sides(out, ring, (w, long, i, a, b) => {
    w.use(cover).wall(0, long, y0, y1, []);
    fn?.(w, long, i, a, b);
  });
  roof(out.use(cover), ring, y1, { parapet, cover: top, coping });
}

export const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];

export const even = (x0, x1, n) => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);
export const bays = (x0, x1, bay) => even(x0, x1, Math.max(1, Math.round((x1 - x0) / bay)));

export function lights(
  w,
  xs,
  wide,
  rows,
  { frame = white, glass = day, n = 1, m = 1, trim, edge = 0.16, z = 0.07, far = [104, 114, 120], sill } = {},
) {
  if (!xs.length) return;
  if (w.lod === 2) {
    const a = xs[0] - wide / 2;
    const b = xs[xs.length - 1] + wide / 2;
    const share = Math.min(1, (xs.length * wide) / (b - a));
    if (share > 0.8) for (const [p, q] of rows) flat(w, { surface: 'paint.matt', tint: far }, a, b, p, q, 0.06);
    else if (rows.length < 5 && xs.length * rows.length <= 16)
      for (const [p, q] of rows)
        for (const x of xs) flat(w, { surface: 'paint.matt', tint: far }, x - wide / 2, x + wide / 2, p, q, 0.06);
    else {
      const [y0, y1] = [rows[0][0], rows[rows.length - 1][1]];
      const lit = rows.reduce((sum, [p, q]) => sum + q - p, 0) / (y1 - y0);
      const step = xs.length > 14 ? 2 : 1;
      for (let i = 0; i < xs.length; i += step)
        flat(
          w,
          { surface: 'paint.matt', tint: far },
          xs[i] - (wide * lit * step) / 2,
          xs[i] + (wide * lit * step) / 2,
          y0,
          y1,
          0.05,
        );
    }
    return;
  }
  for (const [p, q] of rows)
    for (const x of xs) {
      if (trim) flat(w, trim, x - wide / 2 - edge, x + wide / 2 + edge, p - edge, q + edge, z - 0.035);
      pane(w, x - wide / 2, x + wide / 2, p, q, z, { n, m, frame, glass });
      if (sill && w.lod === 0) w.use(sill).box(x, p - 0.12, 0.07, wide + 0.3, 0.12, 0.14, ['back', 'bottom']);
    }
}

export const glazed = (w, x0, x1, y0, y1, bay, step, { frame = white, glass = day, z = 0.06, deep = 0.09 } = {}) =>
  w.at(0, 0, z).use(frame).curtain(x0, x1, y0, y1, bay, step, { spandrel: 0.02, frame, glass, mullion: deep });

export const eaves = (out, ring, y, { over = 1, thick = 0.25, rise = 0.5, back = 2, cover = dark } = {}) =>
  out.use(cover).sweep(
    outward(ring),
    y,
    [
      [0, -thick],
      [over, -thick],
      [over, 0],
      [-back, rise],
    ],
    { closed: true },
  );

export function brackets(w, xs, y, over, cover, high = 1) {
  if (w.lod) return;
  for (const x of xs) {
    w.use(cover).box(x, y - high, 0.08, 0.14, high, 0.16, ['back']);
    w.use(cover).box(x, y - 0.2, over / 2, 0.14, 0.2, over, ['back', 'top']);
    w.use(cover).tube(
      [
        [x, y - high + 0.1, 0.1],
        [x, y - high * 0.45, over * 0.35],
        [x, y - 0.15, over * 0.85],
      ],
      0.06,
      4,
    );
  }
}

const upward = (q) => {
  let up = 0;
  q.forEach(([x, , z], i) => {
    const [x2, , z2] = q[(i + 1) % q.length];
    up += x * z2 - x2 * z;
  });
  return up > 0 ? [...q].reverse() : q;
};
export function slope(out, cover, q, { under, thick = 0.16 } = {}) {
  const top = upward(q);
  out.use(cover).face(top);
  if (out.lod < 2 && under) out.use(under).face([...top].reverse().map(([x, y, z]) => [x, y - thick, z]));
}

export function gable(w, x0, x1, eave, ridge, { z0 = 0, z1 = -5, over = 0.5, front, cover, trim = white } = {}) {
  const mid = (x0 + x1) / 2;
  const k = (ridge - eave) / (mid - x0);
  const [a, b, y] = [x0 - over, x1 + over, eave - over * k];
  const f = z0 + over;
  if (front)
    w.use(front).face([
      [x0, eave, z0],
      [x1, eave, z0],
      [mid, ridge, z0],
    ]);
  slope(
    w,
    cover,
    [
      [a, y, f],
      [mid, ridge, f],
      [mid, ridge, z1],
      [a, y, z1],
    ],
    { under: trim },
  );
  slope(
    w,
    cover,
    [
      [b, y, f],
      [mid, ridge, f],
      [mid, ridge, z1],
      [b, y, z1],
    ],
    { under: trim },
  );
  if (w.lod === 2) return;
  const d = 0.32;
  w.use(trim).face([
    [a, y - d, f + 0.02],
    [mid, ridge - d, f + 0.02],
    [mid, ridge + 0.04, f + 0.02],
    [a, y + 0.04, f + 0.02],
  ]);
  w.use(trim).face([
    [mid, ridge - d, f + 0.02],
    [b, y - d, f + 0.02],
    [b, y + 0.04, f + 0.02],
    [mid, ridge + 0.04, f + 0.02],
  ]);
}

export function decks(
  out,
  ring,
  y0,
  bands,
  top,
  { band, post, lip, deck = look('concrete', [140, 136, 130], 0.5), bay = 8, wide = 0.7, deep = 5, skip } = {},
) {
  sides(out, ring, (w, long, i) => {
    if (skip?.(i, long)) return w.use(band).wall(0, long, y0, bands[bands.length - 1][1], []);
    flat(w, night, 0, long, y0, top, -deep);
    for (const [a, b] of bands) {
      flat(w, band, 0, long, a, b, 0);
      if (w.lod === 2) continue;
      w.use(deck).face([
        [0, a, -deep],
        [long, a, -deep],
        [long, a, 0],
        [0, a, 0],
      ]);
      w.use(band).face([
        [0, b, 0],
        [long, b, 0],
        [long, b, -0.3],
        [0, b, -0.3],
      ]);
      if (lip) for (const y of [a, b - 0.3]) w.use(lip).box(long / 2, y, 0.1, long, 0.3, 0.2, ['back']);
    }
    if (w.lod < 2 && post) {
      const n = Math.max(1, Math.round(long / bay));
      for (let k = 0; k <= n; k++)
        w.use(post).box(
          Math.max(wide / 2, Math.min(long - wide / 2, (long * k) / n)),
          y0,
          -0.6,
          wide,
          bands[bands.length - 1][0] - y0,
          0.7,
          ['bottom', 'top', 'back'],
        );
    }
  });
  out.use(deck).face(outward(ring).map(([x, z]) => [x, top, z]));
}

export const drum = (out, x, z, r, y0, y1, cover, n = 20) =>
  out.use(cover).lathe(
    x,
    0,
    z,
    [
      [r, y0],
      [r, y1],
      [0, y1 + 0.02],
    ],
    out.lod === 2 ? 10 : n,
  );

export function site(id, slug, name, top, build, more = {}) {
  const { base, ring } = sites[id];
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  const at = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  const radius = Math.hypot(Math.max(...xs) - at[0], Math.max(...zs) - at[1]) + 8;
  return campus({
    id: 'edge-' + slug,
    name,
    at,
    base,
    radius,
    height: top - base,
    replaces: [id],
    stop: [ring],
    build,
    ...more,
  });
}
