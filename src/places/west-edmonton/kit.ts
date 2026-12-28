// @ts-nocheck

import { Pen2 } from '../../core/make/pen.ts';
import { panesOf2 } from '../../surfaces/glass/panes.ts';
import { campus, outward } from '../uofa/kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { RING } from './outline.ts';

export const look = (surface, tint, wear = 0.2) => ({ surface, tint, wear });
export const TAN = look('roof.gravel', [246, 238, 216], 0.4);
export const beige = look('stucco', [186, 174, 152], 0.3);
export const pale = look('stucco', [206, 199, 182], 0.25);
export const brick = look('brick.painted', [170, 134, 104], 0.3);
export const cast = look('stucco', [168, 158, 136], 0.35);
export const dim = look('concrete', [104, 100, 94], 0.4);
export const yellow = look('paint.gloss', [236, 188, 34], 0.3);
export const white = look('panel.metal', [226, 228, 224], 0.15);
export const silver = look('panel.metal', [178, 182, 184], 0.15);
export const black = look('panel.metal', [38, 39, 42], 0.15);
export const char = look('panel.metal', [66, 68, 72], 0.15);
const post = look('steel.painted', [84, 62, 50], 0.3);
export const night = { tint: [44, 52, 58], mirror: 0.45, room: 'none' };
export const door = { tint: [150, 168, 172], mirror: 0.2, room: 'lobby' };
const mullion = look('steel.painted', [70, 72, 74]);

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const size = (v) => Math.hypot(v[0], v[1], v[2]);

export function glaze(out, q, { n = 1, m = 1, frame = mullion, glass = night } = {}) {
  const maker = out.m;
  const pen = maker.sheet.pen('glass');
  const [w, h] = [Math.max(size(minus(q[1], q[0])), size(minus(q[2], q[3]))), size(minus(q[3], q[0]))];
  if (w < 0.03 || h < 0.03) return;
  const [du, dv] = panesOf2(pen, frame, w, h, glass, maker.random(), ['fixed', n, m]);
  const p = new Pen2(pen, maker.frame, du, dv).shade(1);
  const c = cross(minus(q[2], q[0]), minus(q[3], q[1]));
  const k = size(c) || 1;
  const v = (a, s, t) => p.vertex(a[0], a[1], a[2], c[0] / k, c[1] / k, c[2] / k, s, t);
  const slim = w - size(minus(q[2], q[3])) > w - 0.02;
  if (slim) p.triangle(v(q[0], 0, 0), v(q[1], w, 0), v(q[2], w / 2, h));
  else p.quad(v(q[0], 0, 0), v(q[1], w, 0), v(q[2], w, h), v(q[3], 0, h));
}

export const flat = (wall, skin, x0, x1, y0, y1, z = 0.05) =>
  x1 - x0 > 0.01 &&
  y1 - y0 > 0.01 &&
  wall.use(skin).face([
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]);

export function front(wall, x0, x1, y0, y1, { bay = 1.6, rows = 2, z = 0.06, frame = mullion, glass = door } = {}) {
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  const pack = 4;
  for (let i = 0; i < n; i += pack) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * Math.min(n, i + pack)) / n];
    glaze(
      wall,
      [
        [a, y0, z],
        [b, y0, z],
        [b, y1, z],
        [a, y1, z],
      ],
      { n: Math.min(pack, n - i), m: rows, frame, glass },
    );
  }
}

export const words = (wall, x, y, z, w, h, text, ink = [240, 240, 238], letters = 'grotesk.bold') =>
  wall.lod < 2 && wall.sign(x, y, z, w, h, { text, letters, board: null, ink, raised: 0.08 });

export function joints(wall, x0, x1, y0, y1, step, skin = look('stucco', [112, 104, 88])) {
  if (wall.lod > 0) return;
  const n = Math.max(1, Math.round((x1 - x0) / step));
  for (let i = 1; i < n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    flat(wall, skin, x - 0.03, x + 0.03, y0, y1, 0.02);
  }
}

export function sidesOf(out, from, to, fn) {
  for (let i = from; i !== to; i = (i + 1) % RING.length)
    run(out, RING[i], RING[(i + 1) % RING.length], (w, long) => fn(w, long, i));
}

export function part(shape, ring = RING) {
  let list = ring;
  const clip = outward(shape);
  clip.forEach((a, i) => {
    const b = clip[(i + 1) % clip.length];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    const next = [];
    list.forEach((p, k) => {
      const q = list[(k + 1) % list.length];
      const [s, t] = [side(p), side(q)];
      if (s <= 0) next.push(p);
      if (s <= 0 !== t <= 0) next.push([p[0] + ((q[0] - p[0]) * s) / (s - t), p[1] + ((q[1] - p[1]) * s) / (s - t)]);
    });
    list = next;
  });
  return list.filter(
    (p, i) => Math.hypot(p[0] - list[(i + 1) % list.length][0], p[1] - list[(i + 1) % list.length][1]) > 0.02,
  );
}

export const rect = (x0, x1, z0, z1, lean = 0.066) => {
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  return [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ].map(([x, z]) => [x - (z - cz) * lean, z + (x - cx) * lean]);
};

export const cover = (out, shape, y, skin = TAN) => {
  const ring = part(shape);
  if (ring.length > 2) lid(out, ring, y, skin);
};

export function mass(out, ring, foot, top, skin = beige, { cover: over = TAN, lip = 0.35, rim = 0.35 } = {}) {
  const round = outward(ring);
  out.use(skin).sweep(
    round,
    0,
    out.lod === 2
      ? [
          [0, foot],
          [0, top],
        ]
      : [
          [0, foot],
          [0, top],
          [-rim, top],
          [-rim, top - lip],
        ],
    { closed: true },
  );
  lid(out, round, out.lod === 2 ? top : top - lip, over);
}

export function stadium(a, b, r, n = 6) {
  const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const list = [];
  for (const [c, from] of [
    [b, turn - Math.PI / 2],
    [a, turn + Math.PI / 2],
  ])
    for (let i = 0; i <= n; i++) {
      const t = from + (Math.PI * i) / n;
      list.push([c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]);
    }
  return list;
}

export function vault(
  out,
  a,
  b,
  r,
  foot,
  top,
  {
    rings = 4,
    bay = 6,
    glass = night,
    frame = look('steel.painted', [150, 150, 144]),
    kerb = pale,
    base = 0.5,
    bars = 4,
  } = {},
) {
  const k = out.lod === 2 ? 2 : out.lod === 1 ? Math.min(3, rings) : rings;
  const n = out.lod === 2 ? 2 : r > 8 ? 9 : 4;
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const pieces = out.lod === 2 ? 1 : Math.max(1, Math.round(long / bay));
  if (kerb && out.lod < 2)
    out.use(kerb).sweep(
      outward(stadium(a, b, r + 0.2, n)),
      0,
      [
        [0, foot],
        [0, foot + base],
        [-0.6, foot + base],
      ],
      { closed: true },
    );
  const level = (i) => {
    const t = (Math.PI / 2) * (i / k);
    return [Math.max(0.02, Math.cos(t) * r), foot + base + Math.sin(t) * (top - foot - base)];
  };
  for (let i = 0; i < k; i++) {
    const [[r0, y0], [r1, y1]] = [level(i), level(i + 1)];
    const [low, high] = [stadium(a, b, r0, n), stadium(a, b, r1, n)];
    const step = low.length;
    for (let j = 0; j < step; j++) {
      const l = (j + 1) % step;
      const straight = j === n || j === step - 1;
      const m = straight ? pieces : 1;
      const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      for (let s = 0; s < m; s++) {
        const [p, q] = [mix(low[j], low[l], s / m), mix(low[j], low[l], (s + 1) / m)];
        const [u, v] = [mix(high[j], high[l], s / m), mix(high[j], high[l], (s + 1) / m)];
        glaze(
          out,
          [
            [q[0], y0, q[1]],
            [p[0], y0, p[1]],
            [u[0], y1, u[1]],
            [v[0], y1, v[1]],
          ],
          { n: straight ? bars : 2, m: Math.max(1, Math.round((r > 8 ? 12 : 4) / k)), frame, glass },
        );
      }
    }
  }
}

export function cone(out, x, z, r, foot, top) {
  const round = Array.from({ length: 8 }, (_, i) => [
    x + Math.cos((i * Math.PI) / 4) * r,
    z + Math.sin((i * Math.PI) / 4) * r,
  ]);
  if (out.lod < 2)
    out.use(pale).sweep(
      outward(round),
      0,
      [
        [0.2, foot],
        [0.2, foot + 0.6],
        [-0.3, foot + 0.6],
      ],
      { closed: true },
    );
  round.forEach((p, i) => {
    const q = round[(i + 1) % 8];
    glaze(
      out,
      [
        [q[0], foot + 0.5, q[1]],
        [p[0], foot + 0.5, p[1]],
        [x, top, z],
        [x, top, z],
      ],
      { n: 3, m: 3 },
    );
  });
}

export function plant(out, list, foot) {
  if (out.lod === 2) return;
  for (const [x, z, w = 4, d = 2.2, h = 1.7] of list) out.use(silver).box(x, foot, z, w, h, d, ['bottom']);
}

export function mast(out, x, z, foot, { high = 11, text } = {}) {
  if (out.lod === 2) return;
  out.use(post).box(x, foot, z, 0.17, high, 0.17, ['bottom']);
  if (out.lod === 0) {
    out.use(cast).box(x, foot, z, 0.6, 0.8, 0.6, ['bottom']);
    out.use(look('paint.gloss', [196, 40, 36])).box(x, foot + 2.9, z, 0.55, 0.7, 0.2);
    if (text)
      for (const t of [0, Math.PI])
        out
          .at(x, 0, z, t)
          .sign(0, foot + 3.25, 0.11, 0.5, 0.34, {
            text,
            letters: 'grotesk.bold',
            board: null,
            ink: [250, 250, 250],
            raised: 0.004,
          });
  }
  for (const [dx, dz] of [
    [0.75, 0],
    [-0.75, 0],
    [0, 0.75],
    [0, -0.75],
  ])
    out.use(silver).box(x + dx, foot + high, z + dz, dx ? 0.8 : 0.34, 0.14, dx ? 0.34 : 0.8);
}

export function mark(wall, x, y, z, h, skin = black) {
  const w = h * 1.25;
  const t = h * 0.3;
  for (const s of [-1, 1])
    for (const [a, b] of [
      [s * w * 0.62, s * w * 0.28],
      [s * -0.02 * w, s * w * 0.28],
    ]) {
      const [p, q] = [Math.min(a, a + t * Math.sign(b - a)), Math.max(a, a + t * Math.sign(b - a))];
      const [u, v] = [b - t / 2, b + t / 2];
      wall.use(skin).face([
        [x + u, y - h / 2, z],
        [x + v, y - h / 2, z],
        [x + q, y + h / 2, z],
        [x + p, y + h / 2, z],
      ]);
    }
}

export function pylon(out, x, z, yaw, foot, { high = 15, wide = 5, boards = [], side = 0.9 }) {
  const f = out.at(x, 0, z, yaw);
  f.use(look('panel.metal', [214, 212, 202])).box(0, foot, 0, wide, high, 1.5, ['bottom']);
  for (const turn of [0, Math.PI]) {
    const w = f.at(0, 0, 0, turn);
    if (w.lod < 2) {
      for (const [a, b, c, d] of [
        [-wide / 2, wide / 2, foot + high - 0.4, foot + high],
        [-wide / 2, -wide / 2 + 0.35, foot, foot + high],
        [wide / 2 - 0.35, wide / 2, foot, foot + high],
      ])
        w.use(white).box((a + b) / 2, c, 0.82, b - a, d - c, 0.16, ['back']);
      flat(
        w,
        look('panel.metal', [168, 164, 150]),
        -wide / 2 + 0.35,
        wide / 2 - 0.35,
        foot + 0.4,
        foot + high - 0.4,
        0.77,
      );
      mark(w, 0, foot + high - 1.9, 0.84, 1.5);
      words(w, 0, foot + high - 3.2, 0.8, wide - 1, 0.42, 'WEST EDMONTON MALL', [36, 36, 38]);
    }
    const s = turn ? -side : side;
    const total = boards.reduce((sum, b) => sum + b.h, 0);
    let y = foot + 0.8 + total;
    for (const b of boards) {
      w.use(look('panel.metal', b.tint)).box(s, y - b.h, 1, wide - 1.2, b.h, 0.6, ['back']);
      if (b.text) words(w, s, y - b.h / 2, 1.31, wide - 1.9, Math.min(0.85, b.h * 0.42), b.text, b.ink, b.letters);
      y -= b.h;
    }
  }
  out.stop(
    [
      [-wide / 2, -1],
      [wide / 2, -1],
      [wide / 2, 1],
      [-wide / 2, 1],
      [-wide / 2, -1],
    ].map(([a, b]) => [x + a * Math.cos(yaw) - b * Math.sin(yaw), z + a * Math.sin(yaw) + b * Math.cos(yaw)]),
  );
}

export function piece({ id, name, at, radius, height, replaces = [], stops = [], build }) {
  return campus({
    id: 'wem-' + id,
    name,
    at,
    base: 75,
    radius,
    height,
    replaces,
    stop: [],
    build(out, lod, base, ground) {
      build(out, lod, ground);
      for (const s of stops) {
        if (Array.isArray(s[0])) {
          out.stop(s);
          continue;
        }
        const line = [];
        for (let i = s[0]; ; i = (i + 1) % RING.length) {
          line.push(RING[i]);
          if (i === s[1]) break;
        }
        out.stop(line);
      }
    },
  });
}

export function raised(out, ring, foot, top, skin, posts = [], opts) {
  mass(out, ring, foot, top, skin, opts);
  out.use(dim).face([...outward(ring)].reverse().map(([x, z]) => [x, foot, z]));
  for (const [x, z] of posts) column(out, x, z, 74, foot);
}

export function column(out, x, z, foot, top, wide = 0.62) {
  if (out.lod === 2) return;
  const skin = look('paint.matt', [214, 212, 202], 0.4);
  if (out.lod === 1) return out.use(skin).box(x, foot, z, wide, top - foot, wide, ['bottom', 'top']);
  out
    .use(look('paint.matt', [92, 92, 92], 0.5))
    .box(x, foot, z, wide, foot > 74.6 ? 1.5 : 2.6, wide, ['bottom', 'top']);
  out
    .use(skin)
    .box(x, foot + (foot > 74.6 ? 1.5 : 2.6), z, wide, top - foot - (foot > 74.6 ? 1.5 : 2.6), wide, ['bottom', 'top']);
}

export function link(out, a, b, wide, y = 81.3) {
  run(out, a, b, (w, long) => {
    w.use(cast).box(long / 2, y - 0.95, 0, long, 0.93, wide);
    for (const s of [-1, 1]) w.use(cast).box(long / 2, y - 1.05, s * (wide / 2), long, 2.1, 0.22, ['bottom']);
  });
}

export function entrance(wall, x, wide, foot, no, { high = 3.4, deep = 2.4, skin = char, z = 0.08 } = {}) {
  front(wall, x - wide / 2, x + wide / 2, foot, foot + high, { bay: 1.5, rows: 2, z });
  if (wall.lod === 2) return;
  wall.use(skin).box(x, foot + high, deep / 2, wide + 1.6, 0.4, deep, ['back']);
  wall.use(skin).box(x, foot + high + 0.4, deep - 0.3, Math.min(wide, 6.4), 1.05, 0.24, ['bottom']);
  mark(wall, x - 2.4, foot + high + 0.93, deep - 0.16, 0.55, white);
  words(wall, x + 0.6, foot + high + 0.93, deep - 0.16, 4.2, 0.5, 'ENTRANCE ' + no);
}
