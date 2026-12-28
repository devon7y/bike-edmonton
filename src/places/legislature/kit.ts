// @ts-nocheck
import { run } from '../uofa/facade.ts';
import { pane } from '../uofa/kit.ts';

export function both(out, a, b, fn) {
  run(out, a, b, fn);
  run(out, [-b[0], b[1]], [-a[0], a[1]], fn);
}

export function column(out, x, z, y0, y1, r, { capital = 2.1, sides = 12 } = {}) {
  if (out.lod === 2)
    return out.lathe(
      x,
      0,
      z,
      [
        [r, y0],
        [r * 0.9, y1],
      ],
      4,
    );
  const h = r * capital;
  const neck = r * 0.85;
  if (out.lod === 1) {
    out.lathe(
      x,
      0,
      z,
      [
        [r, y0],
        [neck, y1 - h],
        [neck * 1.35, y1],
      ],
      6,
    );
    return;
  }
  out.box(x, y0, z, r * 2.6, r * 0.45, r * 2.6, ['bottom']);
  out.lathe(
    x,
    0,
    z,
    [
      [r * 1.28, y0 + r * 0.45],
      [r * 1.28, y0 + r * 0.7],
      [r * 1.05, y0 + r * 0.85],
      [r, y0 + r],
      [r * 0.99, y0 + (y1 - y0) * 0.36],
      [neck, y1 - h],
      [neck * 1.12, y1 - h + 0.02],
      [neck * 1.05, y1 - h * 0.6],
      [neck * 1.4, y1 - h * 0.18],
    ],
    sides,
  );
  for (const turn of [0, Math.PI / 4]) {
    const p = out.at(x, 0, z, turn);
    p.box(0, y1 - h * (turn ? 0.95 : 0.62), 0, neck * 2.25, h * 0.3, neck * 2.25, ['bottom']);
  }
  out.box(x, y1 - h * 0.18, z, neck * 3, h * 0.18, neck * 3);
}

export function pilaster(wall, x, y0, y1, w, deep = 0.22) {
  if (wall.lod === 2) return;
  if (wall.lod) return strip(wall, x - w / 2, x + w / 2, y0, y1, deep);
  wall.box(x, y0, deep / 2, w, y1 - y0, deep, ['back', 'bottom', 'top']);
  wall.box(x, y0, deep * 0.7, w * 1.2, w * 0.4, deep * 1.4, ['back', 'bottom']);
  wall.box(x, y1 - w * 1.15, deep * 0.65, w * 1.12, w * 0.75, deep * 1.3, ['back']);
  wall.box(x, y1 - w * 0.4, deep * 0.85, w * 1.4, w * 0.4, deep * 1.7, ['back']);
}

export function cornice(out, ring, y, size = 1, { closed = true, gap = 1.7, reach = 0.86 } = {}) {
  const s = size;
  const r = size * reach;
  if (out.lod === 2)
    return out.sweep(
      ring,
      y,
      [
        [0, 0],
        [r * 0.7, s * 0.6],
        [r * 0.7, s],
        [0, s],
      ],
      { closed },
    );
  out.sweep(
    ring,
    y,
    [
      [0, 0],
      [r * 0.14, 0],
      [r * 0.18, s * 0.42],
      [r * 0.85, s * 0.46],
      [r * 0.85, s * 0.7],
      [r, s * 0.95],
      [r, s],
      [0, s],
    ],
    { closed },
  );
  if (out.lod) return;
  ring.forEach((a, i) => {
    const b = ring[i + 1] ?? (closed && ring[0]);
    if (!b) return;
    run(out, a, b, (wall, long) => {
      const n = Math.max(1, Math.round(long / gap));
      if (long < 0.9) return;
      for (let k = 0; k < n; k++)
        wall.box(((k + 0.5) * long) / n, y + s * 0.24, r * 0.46, 0.34 * s, 0.24 * s, r * 0.72, ['back', 'top']);
    });
  });
}

export function parapet(wall, x0, x1, y, { high = 1.5, bay = 3.65, thick = 0.4, open = 0.62, n = 4 } = {}) {
  const w = wall.at(0, 0, -thick / 2 - 0.1);
  if (wall.lod === 2) return w.box((x0 + x1) / 2, y, 0, x1 - x0, high, thick, ['bottom']);
  const count = Math.max(1, Math.round((x1 - x0) / bay));
  const step = (x1 - x0) / count;
  if (wall.lod) {
    w.box((x0 + x1) / 2, y, 0, x1 - x0, high, thick, ['bottom']);
    const dark = wall.use({ tint: w.look.tint.map((v) => v * 0.6) });
    for (let i = 0; i < count; i++)
      strip(
        dark,
        x0 + (i + 0.5 - open / 2) * step,
        x0 + (i + 0.5 + open / 2) * step,
        y + high * 0.3,
        y + high * 0.8,
        -0.07,
      );
    return;
  }
  const foot = high * 0.3;
  const rail = high * 0.18;
  w.box((x0 + x1) / 2, y, 0, x1 - x0, foot, thick, ['bottom', 'left', 'right']);
  w.box((x0 + x1) / 2, y + high - rail, 0, x1 - x0, rail, thick * 1.15);
  for (let i = 0; i <= count; i++) {
    const half = (step * (1 - open)) / 2;
    const a = Math.max(x0, x0 + i * step - half);
    const b = Math.min(x1, x0 + i * step + half);
    w.box((a + b) / 2, y + foot, 0.02, b - a, high - foot, thick + 0.06, ['bottom', 'back']);
  }
  for (let i = 0; i < count; i++) {
    const mid = x0 + (i + 0.5) * step;
    const wide = step * open;
    for (let k = 0; k < n; k++)
      w.box(mid - wide / 2 + ((k + 0.5) * wide) / n, y + foot, 0, 0.17, high - foot - rail, 0.17, [
        'top',
        'bottom',
        'back',
      ]);
  }
}

export function gable(wall, x0, x1, y, rise, { size = 0.75, reach = 0.7, back = 0 } = {}) {
  const mid = (x0 + x1) / 2;
  wall.face([
    [x0, y, 0],
    [x1, y, 0],
    [mid, y + rise, 0],
  ]);
  if (wall.lod === 2) return;
  const half = (x1 - x0) / 2;
  const slope = Math.hypot(half, rise);
  for (const side of [-1, 1]) {
    const a = [mid + side * (half + reach), y - 0.02];
    const b = [mid, y + rise + (rise / half) * reach];
    const p = (q, d) => [q[0], q[1], d];
    const lower = (q, k = size) => [q[0], q[1] - k * (slope / half) * 0.9];
    const f = [p(lower(a, 0.05), reach), p(lower(b), reach), p(b, reach), p(a, reach)];
    wall.face(side < 0 ? f : [...f].reverse());
    const g = [p(lower(a, 0.05), 0), p(lower(b), 0), p(lower(b), reach), p(lower(a, 0.05), reach)];
    wall.face(side < 0 ? g : [...g].reverse());
    if (wall.lod === 0) {
      const n = Math.round(slope / 0.8);
      for (let i = 1; i < n; i++) {
        const t = i / n;
        const x = a[0] + (b[0] - a[0]) * t;
        const top = lower([x, a[1] + (b[1] - a[1]) * t]);
        if (top[1] - 0.25 > y) wall.box(x, top[1] - 0.24, reach * 0.4, 0.24, 0.26, reach * 0.75, ['back', 'top']);
      }
    }
  }
}

export function globes(
  out,
  x,
  z,
  y,
  high = 3.2,
  { arms = 4, r = 0.24, post = { surface: 'iron.painted', tint: [30, 32, 32] } } = {},
) {
  if (out.lod === 2) return;
  const p = out.use(post);
  p.lathe(
    x,
    y,
    z,
    [
      [0.28, 0],
      [0.22, 0.25],
      [0.09, 0.6],
      [0.07, high - 0.4],
      [0.12, high - 0.25],
    ],
    6,
  );
  out.lamp(x, y + high, z, r, [255, 244, 220]);
  if (!arms || out.lod) return;
  for (let k = 0; k < arms; k++) {
    const a = (k * 2 * Math.PI) / arms + Math.PI / 4;
    const [dx, dz] = [Math.sin(a) * 0.5, Math.cos(a) * 0.5];
    p.tube(
      [
        [x, y + high - 0.75, z],
        [x + dx, y + high - 0.8, z + dz],
        [x + dx, y + high - 0.55, z + dz],
      ],
      0.035,
      4,
    );
    out.lamp(x + dx, y + high - 0.38, z + dz, r * 0.8, [255, 244, 220], 0.5);
  }
}

export function flagpole(out, x, z, y0, high, text, { size = 2.6, turn = 0 } = {}) {
  if (out.lod === 2) return;
  const p = out.at(x, 0, z, turn);
  p.use({ surface: 'steel.painted', tint: [226, 228, 228] }).lathe(
    0,
    0,
    0,
    [
      [0.09, y0],
      [0.05, y0 + high],
      [0.11, y0 + high + 0.06],
      [0, y0 + high + 0.2],
    ],
    6,
  );
  p.flag(0.06, y0 + high - 0.15, 0, size, size * 0.56, text);
}

export function water(out, points, y, tint = [70, 96, 98]) {
  let area = 0;
  points.forEach(([x, z], i) => {
    const [x2, z2] = points[(i + 1) % points.length];
    area += x * z2 - x2 * z;
  });
  const ring = (area > 0 ? [...points].reverse() : points).map(([x, z]) => [x, y, z]);
  if (out.lod < 2 && ring.length === 4) out.glass(ring, { room: 'none', mirror: 0.45, tint });
  else out.use({ surface: 'glass.dark', tint }).face(ring);
}

export function jet(out, a, b, rise, r = 0.05, n = 7) {
  const list = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + rise * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
  out.use({ surface: 'plastic', tint: [236, 243, 248], wear: 0 }).tube(list, r, 3);
}

export function spread(out, ground, points, up, step = 6) {
  const clip = (poly, axis, at, keep) => {
    const res = [];
    poly.forEach((p, i) => {
      const q = poly[(i + 1) % poly.length];
      const [a, b] = [(p[axis] - at) * keep, (q[axis] - at) * keep];
      if (a >= 0) res.push(p);
      if (a * b < 0) res.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
    });
    return res;
  };
  let area = 0;
  points.forEach(([x, z], i) => {
    const [x2, z2] = points[(i + 1) % points.length];
    area += x * z2 - x2 * z;
  });
  const ring = area > 0 ? [...points].reverse() : points;
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const n = Math.max(1, Math.ceil((x1 - x0) / step));
  const m = Math.max(1, Math.ceil((z1 - z0) / step));
  for (let i = 0; i < n; i++) {
    const strip = clip(clip(ring, 0, x0 + ((x1 - x0) * i) / n, 1), 0, x0 + ((x1 - x0) * (i + 1)) / n, -1);
    if (strip.length < 3) continue;
    for (let k = 0; k < m; k++) {
      const cell = clip(clip(strip, 1, z0 + ((z1 - z0) * k) / m, 1), 1, z0 + ((z1 - z0) * (k + 1)) / m, -1);
      if (cell.length > 2) out.face(cell.map(([x, z]) => [x, ground(x, z) + up, z]));
    }
  }
}

export function archivolt(wall, x, y, r, ring = 0.34, d = 0.07) {
  if (wall.lod) return;
  const n = 7;
  const p = (i, q) => [x + Math.cos((Math.PI * i) / n) * q, y + Math.sin((Math.PI * i) / n) * q, d];
  for (let i = 0; i < n; i++) wall.face([p(i, r), p(i, r + ring), p(i + 1, r + ring), p(i + 1, r)]);
  wall.box(x, y + r - 0.06, 0.09, 0.32, ring + 0.26, 0.18, ['back']);
}

export const strip = (wall, x0, x1, y0, y1, d = 0.05) =>
  wall.face([
    [x0, y0, d],
    [x1, y0, d],
    [x1, y1, d],
    [x0, y1, d],
  ]);

export function grid(
  wall,
  long,
  y0,
  y1,
  xs,
  rows,
  w,
  h,
  { near = -Infinity, n = 1, m = 2, frame, glass = {}, sill } = {},
) {
  const look = wall.look;
  if (wall.lod === 2) {
    wall.wall(0, long, y0, y1, []);
    for (const y of rows)
      for (let i = 0; i < xs.length; i += 2) {
        const last = xs[i + 1] ?? xs[i];
        const wide = xs[i + 1] === undefined ? w : (last - xs[i] + w) * 0.78;
        const mid = (xs[i] + last) / 2;
        pane(wall, mid - wide / 2, mid + wide / 2, y, y + h, 0.04, { n: 2, m, frame, glass });
      }
    return wall.use(look);
  }
  const holes = [];
  const flat = [];
  for (const y of rows) for (const x of xs) (wall.lod === 0 && y < near ? holes : flat).push([x, y]);
  const cut = holes.length ? Math.min(y1, Math.max(...holes.map((q) => q[1])) + h + 0.4) : y0;
  if (holes.length)
    wall.wall(
      0,
      long,
      y0,
      cut,
      holes.map(([x, y]) => ({ x: x - w / 2, y, w, h, fill: 'none', sill: false, depth: 0.16 })),
      { thick: 0.3 },
    );
  if (cut < y1) wall.wall(0, long, cut, y1, []);
  for (const [x, y] of holes) pane(wall, x - w / 2, x + w / 2, y, y + h, -0.15, { n, m, frame, glass });
  for (const [x, y] of flat) pane(wall, x - w / 2, x + w / 2, y, y + h, 0.02, { n, m, frame, glass });
  if (sill && wall.lod === 0)
    for (const y of rows)
      for (const x of xs)
        wall.use(sill).face([
          [x - w / 2 - 0.1, y - 0.16, 0.08],
          [x + w / 2 + 0.1, y - 0.16, 0.08],
          [x + w / 2 + 0.1, y, 0.03],
          [x - w / 2 - 0.1, y, 0.03],
        ]);
  return wall.use(look);
}

export const even = (x0, x1, n) => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);

export function slabs(wall, xs, y0, y1, wide, deep, z = 0) {
  for (const x of xs)
    if (wall.lod === 2)
      wall.face([
        [x - wide / 2, y0, z + deep],
        [x + wide / 2, y0, z + deep],
        [x + wide / 2, y1, z + deep],
        [x - wide / 2, y1, z + deep],
      ]);
    else wall.box(x, y0, z + deep / 2, wide, y1 - y0, deep, ['back', 'bottom', 'top']);
}

export const glazed = (wall, x0, x1, y0, y1, z, step, high, frame, glass) =>
  pane(wall, x0, x1, y0, y1, z, {
    n: Math.max(1, Math.round((x1 - x0) / step)),
    m: Math.max(1, Math.round((y1 - y0) / high)),
    frame,
    glass,
  });

export function under(out, q) {
  let up = 0;
  q.forEach(([x, , z], i) => {
    const [x2, , z2] = q[(i + 1) % q.length];
    up += x * z2 - x2 * z;
  });
  out.face(up > 0 ? q : [...q].reverse());
}
