// @ts-nocheck
import { outward } from './kit.ts';

export function inset(ring, d) {
  const round = outward(ring);
  const n = round.length;
  const line = round.map((a, i) => {
    const b = round[(i + 1) % n];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, nz] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long];
    return { nx, nz, c: nx * a[0] + nz * a[1] - d };
  });
  return round.map((p, i) => {
    const e = line[(i + n - 1) % n];
    const f = line[i];
    const det = e.nx * f.nz - e.nz * f.nx;
    if (Math.abs(det) < 0.05) return [p[0] - f.nx * d, p[1] - f.nz * d];
    return [(e.c * f.nz - f.c * e.nz) / det, (e.nx * f.c - f.nx * e.c) / det];
  });
}

export const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

export const flat = (wall, x0, x1, y0, y1, z = 0) =>
  x1 - x0 > 0.01 &&
  y1 - y0 > 0.01 &&
  wall.face([
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]);

export const soffit = (out, ring, y) => out.face([...outward(ring)].reverse().map(([x, z]) => [x, y, z]));

export function pane(wall, x0, x1, y0, y1, bay, glass, { z = 0, frame, bars = [], wide = 0.06, deep = 0.06 } = {}) {
  if (x1 - x0 < 0.02) return;
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  const step = wall.lod === 0 ? 1 : wall.lod === 1 ? 4 : n;
  const levels = wall.lod === 2 ? [y0, y1] : [y0, ...bars, y1];
  for (let j = 0; j + 1 < levels.length; j++)
    for (let i = 0; i < n; i += step) {
      const a = x0 + ((x1 - x0) * i) / n;
      const b = x0 + ((x1 - x0) * Math.min(n, i + step)) / n;
      wall.glass(
        [
          [a, levels[j], z],
          [b, levels[j], z],
          [b, levels[j + 1], z],
          [a, levels[j + 1], z],
        ],
        { room: 'office', mirror: 0.35, ...glass, ...(wall.lod === 2 ? { room: 'none' } : {}) },
        { light: [(x1 - x0) / n, levels[j + 1] - levels[j]] },
      );
    }
  if (!frame || wall.lod > 0) return;
  const ink = wall.use(frame);
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    if (deep > 0.06) ink.box(x, y0, z + deep / 2, wide, y1 - y0, deep, ['back', 'bottom', 'top']);
    else flat(ink, x - wide / 2, x + wide / 2, y0, y1, z + deep);
  }
  for (const y of bars)
    ink.box((x0 + x1) / 2, y - wide / 2, z + deep / 2, x1 - x0, wide, deep * 0.8, ['back', 'left', 'right']);
}

export function pedway(
  out,
  a,
  b,
  y0,
  y1,
  wide,
  { metal, glass, pier, piers = [], low = 0.7, high = 0.9, bay = 1.3, brace = true, thick = 1 },
) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const run = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
  const skin = run.use(metal);
  for (const side of [run.at(0, 0, wide / 2), run.at(long, 0, -wide / 2, Math.PI)]) {
    const face = side.use(metal);
    flat(face, 0, long, y0, y0 + low, 0.08);
    flat(face, 0, long, y1 - high, y1, 0.08);
    pane(
      side,
      0,
      long,
      y0 + low,
      y1 - high,
      bay,
      { tint: [176, 206, 210], mirror: 0.35, room: 'office', ...glass },
      { frame: { surface: 'steel.brushed', tint: [120, 130, 134], wear: 0.2 }, bars: [y0 + low + 0.55] },
    );
    if (!brace || side.lod > 0) continue;
    const n = Math.max(2, Math.round(long / 9));
    for (let i = 0; i < n; i++) {
      const [x, x2] = [(long * i) / n, (long * (i + 1)) / n];
      const [p, q] = i % 2 ? [y1 - high, y0 + low] : [y0 + low, y1 - high];
      side.use(metal).face([
        [x, p - 0.13, 0.02],
        [x2, q - 0.13, 0.02],
        [x2, q + 0.13, 0.02],
        [x, p + 0.13, 0.02],
      ]);
    }
  }
  const h = wide / 2 + 0.08;
  skin.face([
    [0, y1, h],
    [long, y1, h],
    [long, y1, -h],
    [0, y1, -h],
  ]);
  skin.face([
    [0, y0, -h],
    [long, y0, -h],
    [long, y0, h],
    [0, y0, h],
  ]);
  for (const s of piers) run.use(pier ?? 'concrete').box(s, y0 - 12, 0, thick, 12, wide * 0.55, ['top', 'bottom']);
}

export const buff = { surface: 'brick.painted', tint: [204, 189, 162], wear: 0.15 };
export const stone = { surface: 'stone.ashlar', tint: [255, 250, 238], wear: 0.15 };
export const silver = { surface: 'panel.metal', tint: [196, 201, 210], wear: 0.08, gloss: 0.35 };
export const mullion = { surface: 'steel.brushed', tint: [176, 182, 188], wear: 0.15 };
export const blue = { tint: [84, 116, 158], mirror: 0.5 };

export function bays(
  wall,
  x0,
  x1,
  y0,
  y1,
  n,
  storeys,
  { pier = 1.5, skin = buff, pipe = true, glass = blue, across = 2.1, z = -0.02 } = {},
) {
  const step = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + step * i + pier / 2, x0 + step * (i + 1) - pier / 2];
    const bars =
      wall.lod === 2
        ? []
        : Array.from({ length: storeys * 2 - 1 }, (_, k) => y0 + ((y1 - y0) * (k + 1)) / (storeys * 2));
    pane(wall, a, b, y0, y1, across, glass, { z, frame: mullion, bars, wide: 0.09, deep: 0.1 });
    if (z < 0) {
      flat(wall.use(skin), x0 + step * i, a, y0, y1);
      flat(wall.use(skin), b, x0 + step * (i + 1), y0, y1);
    }
    if (wall.lod === 0 && pipe)
      wall.use(mullion).tube(
        [
          [x0 + step * i, y0, 0.22],
          [x0 + step * i, y1, 0.22],
        ],
        0.17,
        8,
      );
    if (wall.lod < 2)
      for (let k = 1; k < storeys; k++)
        flat(
          wall.use(mullion),
          a,
          b,
          y0 + ((y1 - y0) * k) / storeys - 0.16,
          y0 + ((y1 - y0) * k) / storeys + 0.16,
          z + 0.08,
        );
  }
}

export function squares(wall, xs, ys, w = 1.5, h = 1.7, glass = blue) {
  if (wall.lod === 2) return;
  for (const y of ys)
    for (const x of xs) {
      pane(wall, x - w / 2, x + w / 2, y, y + h, w, glass, { z: 0.02, frame: mullion, wide: 0.1, deep: 0.05 });
      flat(wall.use(silver), x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.22, y, 0.05);
    }
}

export const louvre = (wall, x0, x1, y0, y1) => {
  flat(wall.use({ surface: 'panel.metal', tint: [66, 62, 58], wear: 0.2 }), x0, x1, y0, y1, 0.02);
  if (wall.lod === 0)
    for (let y = y0 + 0.2; y < y1; y += 0.32)
      flat(wall.use({ surface: 'panel.metal', tint: [98, 92, 86], wear: 0.2 }), x0, x1, y, y + 0.1, 0.06);
};
