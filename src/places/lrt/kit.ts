// @ts-nocheck

import { campus } from '../uofa/kit.ts';

export const look = (surface, tint, wear = 0.15) => ({ surface, tint, wear });
export const steel = look('steel.painted', [120, 126, 130]);
export const dark = look('steel.painted', [48, 51, 54]);
export const white = look('panel.metal', [222, 225, 224]);
export const grey = look('panel.metal', [150, 155, 158]);
export const teal = look('panel.metal', [36, 146, 150]);
export const timber = look('paint.matt', [186, 126, 72]);
export const concrete = look('concrete.precast', [178, 174, 165]);
export const brick = look('brick.red', [140, 92, 76]);
export const navy = look('steel.painted', [30, 44, 74]);
export const copper = look('paint.matt', [150, 98, 68]);
export const blue = look('panel.metal', [28, 82, 160]);
const clear = { tint: [168, 190, 192], mirror: 0.2, room: 'lobby' };

export const station = ({ id, name, at, yaw, rail, long = 135, replaces = [], draw }) =>
  campus({
    id: 'lrt-' + id,
    name,
    at,
    base: rail,
    radius: long / 2 + 16,
    height: 16,
    replaces,
    stop: [],
    build: (world, lod) => draw(world.at(at[0], rail, at[1], yaw), lod),
  });

export function plate(out, cover, points, up = true) {
  let area = 0;
  points.forEach(([x, , z], i) => {
    const [x2, , z2] = points[(i + 1) % points.length];
    area += x * z2 - x2 * z;
  });
  out.use(cover).face(area > 0 === up ? [...points].reverse() : points);
}

export function canopy(out, ends, { skin = white, soffit = grey, rim = skin, thick = 0.22 } = {}) {
  for (let k = 0; k + 1 < ends.length; k++) {
    const [[x0, a], [x1, b]] = [ends[k], ends[k + 1]];
    for (let i = 0; i + 1 < a.length; i++) {
      const q = (d) => [
        [x0, a[i][1] - d, a[i][0]],
        [x1, b[i][1] - d, b[i][0]],
        [x1, b[i + 1][1] - d, b[i + 1][0]],
        [x0, a[i + 1][1] - d, a[i + 1][0]],
      ];
      plate(out, skin, q(0));
      plate(out, soffit, q(thick), false);
    }
    if (out.lod < 2)
      for (const i of [0, a.length - 1]) {
        const f = [
          [x0, a[i][1] - thick, a[i][0]],
          [x1, b[i][1] - thick, b[i][0]],
          [x1, b[i][1], b[i][0]],
          [x0, a[i][1], a[i][0]],
        ];
        out.use(rim).face(i ? f : [...f].reverse());
      }
  }
  if (out.lod < 2)
    for (const [[x, s], first] of [
      [ends[0], true],
      [ends[ends.length - 1], false],
    ])
      for (let i = 0; i + 1 < s.length; i++) {
        const f = [
          [x, s[i][1] - thick, s[i][0]],
          [x, s[i + 1][1] - thick, s[i + 1][0]],
          [x, s[i + 1][1], s[i + 1][0]],
          [x, s[i][1], s[i][0]],
        ];
        out.use(rim).face(first ? f : [...f].reverse());
      }
}

export const arch = (z0, z1, foot, top, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [(z0 + z1) / 2 + (Math.cos(a) * (z1 - z0)) / 2, foot + Math.sin(a) * (top - foot)];
  });

export function level(section, z) {
  for (let i = 0; i + 1 < section.length; i++)
    if (z <= section[i + 1][0]) {
      const [[a, h], [b, k]] = [section[i], section[i + 1]];
      return h + ((k - h) * Math.max(0, z - a)) / (b - a || 1);
    }
  return section[section.length - 1][1];
}

export const spread = (x0, x1, step) => {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  return Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
};

export function ribs(out, xs, section, { cover = timber, wide = 0.16, deep = 0.34, drop = 0.24 } = {}) {
  if (out.lod) return;
  for (const x of xs)
    for (let i = 0; i + 1 < section.length; i++) {
      const [[a, h], [b, k]] = [section[i], section[i + 1]];
      for (const side of [-1, 1]) {
        const f = [
          [x + (side * wide) / 2, h - drop - deep, a],
          [x + (side * wide) / 2, k - drop - deep, b],
          [x + (side * wide) / 2, k - drop, b],
          [x + (side * wide) / 2, h - drop, a],
        ];
        out.use(cover).face(side < 0 ? f : [...f].reverse());
      }
      plate(
        out,
        cover,
        [
          [x - wide / 2, h - drop - deep, a],
          [x + wide / 2, h - drop - deep, a],
          [x + wide / 2, k - drop - deep, b],
          [x - wide / 2, k - drop - deep, b],
        ],
        false,
      );
    }
}

export const post = (out, x, z, y0, y1, wide = 0.28, cover = steel, deep = wide) =>
  out.lod < 2 && out.use(cover).box(x, y0, z, wide, y1 - y0, deep, ['bottom']);

export function screen(out, x0, x1, z, y0, y1, { step = 1.5, frame = steel, rails = [0, 1] } = {}) {
  if (out.lod === 2) return;
  const f = [
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ];
  out.glass(f, clear);
  out.glass([...f].reverse(), clear);
  for (const t of rails) out.use(frame).box((x0 + x1) / 2, y0 + (y1 - y0) * t - 0.05, z, x1 - x0, 0.1, 0.09);
  if (!out.lod)
    for (const x of spread(x0, x1, step)) out.use(frame).box(x, y0, z, 0.07, y1 - y0, 0.1, ['bottom', 'top']);
}

export function gable(out, x, z0, z1, y0, y1, frame = steel) {
  if (out.lod === 2) return;
  const f = [
    [x, y0, z0],
    [x, y0, z1],
    [x, y1, z1],
    [x, y1, z0],
  ];
  out.glass(f, clear);
  out.glass([...f].reverse(), clear);
  for (const y of [y0, y1 - 0.1]) out.use(frame).box(x, y, (z0 + z1) / 2, 0.09, 0.1, z1 - z0);
}

export function shelter(out, x0, x1, z0, z1, foot, head, frame = steel) {
  const mid = (x0 + x1) / 2;
  screen(out, x0, x1, z0, foot, head, { frame });
  screen(out, x0, mid - 0.9, z1, foot, head, { frame });
  screen(out, mid + 0.9, x1, z1, foot, head, { frame });
  gable(out, x0, z0, z1, foot, head, frame);
  gable(out, x1, z0, z1, foot, head, frame);
  if (!out.lod) out.use(blue).box(mid, foot + 0.42, z0 + 0.4, (x1 - x0) * 0.6, 0.06, 0.42);
}

export function board(out, x, z, y, text, wide = 3) {
  if (out.lod === 2) return;
  out.use(blue).box(x, y, z, wide, 0.5, 0.1);
  for (const turn of [0, Math.PI])
    out
      .at(x, 0, z, turn)
      .sign(0, y + 0.25, 0.06, wide - 0.3, 0.34, {
        text,
        letters: 'grotesk.bold',
        board: null,
        ink: [244, 246, 248],
        raised: 0.004,
      });
}

export function pylon(out, x, z, name) {
  const sky = look('panel.metal', [62, 128, 196]);
  const p = out.at(x, 0, z, Math.PI / 2);
  for (const s of [-1, 1]) post(p, s * 0.95, 0, 0, 5.2, 0.24, look('panel.metal', [226, 229, 230]));
  if (out.lod === 2) return;
  const ring = arch(-1.15, 1.15, 5.2, 6.7, out.lod ? 5 : 10);
  for (const side of [1, -1]) {
    const f = ring.map(([a, h]) => [a * side, h, 0.14 * side]);
    p.use(sky).face([...f].reverse());
  }
  canopy(
    p.at(0, 0, 0, Math.PI / 2),
    [
      [-0.14, ring.map(([a, h]) => [a, h])],
      [0.14, ring],
    ],
    { skin: sky, soffit: sky, rim: sky, thick: 0.02 },
  );
  p.use(blue).box(0, 2.4, 0, 1.75, 2.8, 0.2);
  for (const turn of [0, Math.PI]) {
    const f = p.at(0, 0, 0, turn);
    f.sign(0, 5.75, 0.16, 1.4, 0.62, {
      text: 'ETS',
      letters: 'grotesk.bold',
      board: null,
      ink: [30, 34, 40],
      raised: 0.004,
    });
    f.sign(0, 4.5, 0.115, 1.6, 0.5, {
      text: name,
      letters: 'grotesk.bold',
      board: null,
      ink: [248, 250, 252],
      raised: 0.004,
    });
  }
}

export function hall(
  out,
  x0,
  x1,
  z0,
  z1,
  y0,
  y1,
  { metal = grey, sill = 0.7, head = 0.7, step = 1.6, room = 'lobby' } = {},
) {
  const ring = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
    wall.use(metal).wall(0, long, y0, y0 + sill, []);
    wall.use(metal).wall(0, long, y1 - head, y1, []);
    wall
      .use(metal)
      .curtain(
        0,
        long,
        y0 + sill,
        y1 - head,
        long / Math.max(1, Math.round(long / step)),
        (y1 - head - y0 - sill) / 2,
        { spandrel: 0.02, frame: steel, glass: { room, mirror: 0.2 }, mullion: 0.07 },
      );
  });
  plate(
    out,
    'roof.gravel',
    ring.map(([x, z]) => [x, y1, z]),
  );
  plate(
    out,
    metal,
    ring.map(([x, z]) => [x, y0, z]),
    false,
  );
}
