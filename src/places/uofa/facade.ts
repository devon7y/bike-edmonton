// @ts-nocheck

export function run(out, a, b, fn) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (length > 0.02) fn(out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])), length);
}

export function walls(out, points, fns, plain, closed = true) {
  points.forEach((a, i) => {
    const b = points[i + 1] ?? (closed && points[0]);
    if (b) run(out, a, b, (wall, length) => (fns[i] ?? plain)?.(wall, length, i));
  });
}

export function clad(wall, look, length, y0, y1, list = [], panels = []) {
  const face = wall.use(look);
  const holes =
    wall.lod === 2
      ? []
      : panels.map(({ x, y, w, h, deep = 0.15 }) => ({ x, y, w, h, fill: 'none', depth: deep, sill: false }));
  if (wall.lod < 2) face.wall(0, length, y0, y1, [...list, ...holes], { thick: 0.35 });
  else face.wall(0, length, y0, y1, list);
  for (const p of panels) panel(wall, p);
}

export function panel(
  wall,
  { x, y, w, h, cols = 4, rows = 3, spandrel = 0.02, band = 'panel.metal', frame, glass, deep = 0.15, mullion = 0.08 },
) {
  const flat = wall.at(0, 0, wall.lod === 2 ? 0.06 : -deep);
  flat.use(band).curtain(x, x + w, y, y + h, w / cols, h / rows, { spandrel, frame, glass, mullion });
}

export function block(out, look, x0, x1, z0, z1, y0, y1, cover = 'roof.gravel', lip = 0.4) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  out.use(look).sweep(
    ring,
    0,
    [
      [0, y0],
      [0, y1],
      [-0.3, y1],
      [-0.3, y1 - lip],
    ],
    { closed: true },
  );
  out.use(cover).face([
    [x0, y1 - lip, z1],
    [x1, y1 - lip, z1],
    [x1, y1 - lip, z0],
    [x0, y1 - lip, z0],
  ]);
}

export function lid(out, ring, y, cover = 'roof.gravel') {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [x2, z2] = ring[(i + 1) % ring.length];
    area += x * z2 - x2 * z;
  });
  out.use(cover).face((area > 0 ? [...ring].reverse() : ring).map(([x, z]) => [x, y, z]));
}

export function coping(out, ring, y, look, { high = 0.18, wide = 0.4, drop = 0.7, out: over = 0.06 } = {}) {
  if (out.lod === 2)
    return out.use(look).sweep(
      ring,
      y,
      [
        [0, 0],
        [-wide, 0],
        [-wide, -drop],
      ],
      { closed: true },
    );
  out.use(look).sweep(
    ring,
    y,
    [
      [0, -high],
      [over, -high],
      [over, 0.03],
      [-wide, 0.03],
      [-wide, -drop],
    ],
    { closed: true },
  );
}

export function punched(wall, xs, w, floors, like = {}, trim) {
  const list = [];
  for (const [y0, y1] of floors)
    for (const x of xs) {
      list.push({
        x: x - w / 2,
        y: y0,
        w,
        h: y1 - y0,
        fill: 'fixed',
        sill: false,
        glass: { room: 'office', blinds: 0.3 },
        ...like,
      });
      if (trim && wall.lod === 0) {
        wall.use(trim).box(x, y1, 0.02, w + 0.3, 0.32, 0.04, ['back']);
        wall.use(trim).box(x, y0 - 0.2, 0.05, w + 0.3, 0.2, 0.1, ['back']);
      } else if (trim && wall.lod === 1) {
        for (const [a, b] of [
          [y1, y1 + 0.32],
          [y0 - 0.2, y0],
        ])
          wall.use(trim).face([
            [x - w / 2 - 0.15, a, 0.03],
            [x + w / 2 + 0.15, a, 0.03],
            [x + w / 2 + 0.15, b, 0.03],
            [x - w / 2 - 0.15, b, 0.03],
          ]);
      }
    }
  return list;
}

const silver = { surface: 'panel.metal', tint: [176, 180, 182], wear: 0.1 };
const sea = { tint: [120, 176, 160], mirror: 0.2, room: 'office' };

export function ribbon(
  wall,
  {
    x,
    y,
    w,
    h,
    floors,
    cols,
    metal = 0.28,
    green = 0.16,
    rows = 2,
    look = silver,
    frame = silver,
    glass,
    shade = 0,
    posts = 0,
    z = 0,
  },
) {
  const out = wall.at(0, 0, z);
  const step = h / floors;
  const quad = (a, b, d = 0) => [
    [x, a, d],
    [x + w, a, d],
    [x + w, b, d],
    [x, b, d],
  ];
  for (let i = 0; i < floors; i++) {
    const foot = y + i * step;
    const a = foot + step * metal;
    const b = a + step * green;
    out.use(look).face(quad(foot, a, 0.05));
    if (green && out.lod < 2) out.glass(quad(a, b), sea);
    const from = out.lod === 2 ? a : b;
    out
      .use(look)
      .curtain(x, x + w, from, foot + step, w / cols, (foot + step - from) / rows, {
        spandrel: 0.02,
        frame,
        glass,
        mullion: 0.07,
      });
    if (shade && out.lod === 0)
      for (const t of [0.72, 0.86]) out.use(look).box(x + w / 2, foot + step * t, shade / 2, w, 0.07, shade);
  }
  if (posts && out.lod < 2)
    for (let i = 0; i <= posts; i++)
      out.use(look).box(x + 0.12 + ((w - 0.24) * i) / posts, y, 0.12, 0.24, h, 0.3, ['back', 'bottom']);
}

export function sheet(out, look, q) {
  let up = 0;
  q.forEach(([x, , z], i) => {
    const [x2, , z2] = q[(i + 1) % q.length];
    up += x * z2 - x2 * z;
  });
  out.use(look).face(up > 0 ? [...q].reverse() : q);
}

export function seams(wall, look, x0, x1, y0, y1, step, wide = 0.06) {
  if (wall.lod > 0) return;
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 0; i <= n; i++)
    wall.use(look).box(x0 + ((x1 - x0) * i) / n, y0, 0.03, wide, y1 - y0, 0.07, ['back', 'top', 'bottom']);
}

export function strips(wall, x0, x1, floors, { step = 1.6, frame, glass, solid = 0, look, deep = 0.06 } = {}) {
  for (const [a, b] of floors) {
    const n = Math.max(1, Math.round((x1 - x0) / step));
    panel(wall, {
      x: x0,
      y: a,
      w: x1 - x0,
      h: b - a,
      cols: n,
      rows: 1,
      frame,
      glass,
      deep: wall.lod === 2 ? 0 : -0.02,
    });
    if (solid && wall.lod < 2)
      for (let i = 0; i < n; i += solid) {
        const [p, q] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
        wall.use(look).face([
          [p, a, deep],
          [q, a, deep],
          [q, b, deep],
          [p, b, deep],
        ]);
      }
  }
}
