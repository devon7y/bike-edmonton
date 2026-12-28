// @ts-nocheck
import { campus, facing, pane, roof, sides } from '../uofa/kit.ts';
import { drum, flat } from '../campus-edges/kit.ts';
import { brick, cast, facade, glasses, metal, paint, tan } from '../downtown/kit.ts';
import { survey } from './survey.ts';
import { relief as reliefs } from './relief.ts';

export { brick, campus, cast, flat, glasses, metal, paint };
export const white = metal([226, 228, 226]);
export const slate = metal([62, 64, 68]);
export const silver = metal([172, 176, 178]);
export const gold = { surface: 'paint.gloss', tint: [214, 168, 62], wear: 0.1, gloss: 0.6 };
export const green = metal([72, 128, 108]);
export const red = brick([146, 84, 62]);
export const brown = brick([112, 74, 58]);
export const buff = tan([196, 168, 128]);
export const beige = cast([204, 192, 168]);
export const grey = cast([156, 154, 148]);
export const shingle = metal([92, 88, 84]);
const gravel = 'roof.gravel';

const usual = {
  kind: 'bands',
  wall: beige,
  glass: glasses.grey,
  frame: slate,
  bay: 1.7,
  floor: 3.8,
  share: 0.42,
  pier: 0.4,
  blank: '',
};
const ringOf = (q, x, z) => {
  const out = [];
  for (let i = 0; i < q.length; i += 2) out.push([x + q[i] / 10, z + q[i + 1] / 10]);
  return out;
};
const size = (ring) =>
  Math.abs(
    ring.reduce((sum, [x, z], i) => {
      const q = ring[(i + 1) % ring.length];
      return sum + x * q[1] - q[0] * z;
    }, 0),
  ) / 2;

export function side(out, ring, i) {
  const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
  return [out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])), Math.hypot(b[0] - a[0], b[1] - a[1])];
}
export function longest(ring, way) {
  let [best, at] = [0, 0];
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (facing(a, b) === way && long > best) [best, at] = [long, i];
  });
  return at;
}

const words = (w, x, y, z, high, t, ink, wide) =>
  w.sign(x, y, z, Math.min(wide, t.length * high * 0.7), high, {
    text: t,
    ink,
    board: null,
    letters: 'grotesk.bold',
    raised: 0.02,
  });

export function entry(
  w,
  long,
  g,
  {
    kind = 'box',
    x = 0.5,
    w: wide = 7,
    h = 4,
    deep = 1.6,
    c = slate,
    frame = slate,
    glass = glasses.shop,
    t,
    ink = [240, 240, 238],
    letters = 1.1,
    y,
    tz,
  } = {},
) {
  wide = Math.min(wide, long * 0.9);
  const m = Math.max(wide / 2 + 0.2, Math.min(long - wide / 2 - 0.2, long * x));
  const [a, b] = [m - wide / 2, m + wide / 2];
  if (kind === 'box' || kind === 'gable' || kind === 'arch') {
    const n = Math.max(2, Math.round(wide / 1.8));
    if (w.lod < 2) pane(w, a, b, g, g + h, deep, { n, m: 2, frame, glass });
    else flat(w, paint([92, 104, 110]), a, b, g, g + h, deep);
    for (const [p, q, x0] of [
      [deep, 0, b],
      [0, deep, a],
    ])
      w.use(c).face([
        [x0, g, p],
        [x0, g, q],
        [x0, g + h, q],
        [x0, g + h, p],
      ]);
  }
  if (kind === 'box') w.use(c).box(m, g + h, deep / 2 + 0.3, wide + 0.8, 0.7, deep + 0.7);
  if (kind === 'gable') {
    const top = g + h + wide * 0.32;
    w.use(glass === glasses.shop ? paint([120, 146, 156]) : c).face([
      [a, g + h, deep],
      [b, g + h, deep],
      [m, top, deep],
    ]);
    w.use(c).face(
      [
        [a - 0.3, g + h, deep + 0.4],
        [m, top + 0.15, deep + 0.4],
        [m, top + 0.15, -1.5],
        [a - 0.3, g + h, -1.5],
      ].reverse(),
    );
    w.use(c).face([
      [b + 0.3, g + h, deep + 0.4],
      [m, top + 0.15, deep + 0.4],
      [m, top + 0.15, -1.5],
      [b + 0.3, g + h, -1.5],
    ]);
    if (w.lod < 2)
      w.use(c).tube(
        [
          [a - 0.2, g + h, deep + 0.3],
          [m, top + 0.1, deep + 0.3],
          [b + 0.2, g + h, deep + 0.3],
        ],
        0.16,
        4,
      );
  }
  if (kind === 'arch') {
    const arc = Array.from({ length: 11 }, (_, i) => [
      m - Math.cos((i / 10) * Math.PI) * (wide / 2),
      g + h + Math.sin((i / 10) * Math.PI) * wide * 0.42,
    ]);
    w.use(paint([128, 152, 160])).face(arc.map(([p, q]) => [p, q, deep]).reverse());
    for (let i = 0; i < 10; i++)
      w.use(c).face([
        [arc[i][0], arc[i][1], -2],
        [arc[i][0], arc[i][1], deep],
        [arc[i + 1][0], arc[i + 1][1], deep],
        [arc[i + 1][0], arc[i + 1][1], -2],
      ]);
    if (w.lod < 2)
      w.use(c).tube(
        arc.map(([p, q]) => [p, q, deep + 0.1]),
        0.2,
        4,
      );
  }
  if (kind === 'porch') {
    w.use(c).box(m, g + h, deep / 2, wide, 0.5, deep);
    if (w.lod < 2) {
      for (const p of [a + 0.3, b - 0.3]) w.use(c).box(p, g, deep - 0.3, 0.35, h, 0.35, ['top', 'bottom']);
      pane(w, m - wide * 0.3, m + wide * 0.3, g, g + h - 0.6, 0.06, { n: 3, m: 1, frame, glass });
    }
  }
  if (t && w.lod < 2) {
    const over =
      y !== undefined ? g + y : g + h + (kind === 'gable' ? wide * 0.32 + 1 : kind === 'arch' ? wide * 0.42 + 1 : 1.5);
    const half = Math.min(long * 0.46, (t.length * letters * 0.7) / 2);
    words(w, Math.max(half + 0.2, Math.min(long - half - 0.2, m)), over, tz ?? 0.14, letters, t, ink, long * 0.92);
  }
}

function board(out, b, { t, on = 's', down = 1.6, h = 1.4, ink = [240, 240, 238], x = 0.5, c }) {
  const [w, long] = side(out, b.ring, longest(b.ring, on));
  const wide = Math.min(long * 0.92, t.length * h * 0.7);
  const m = Math.max(wide / 2 + 0.2, Math.min(long - wide / 2 - 0.2, long * x));
  if (c) flat(w, c, m - wide / 2 - 0.6, m + wide / 2 + 0.6, b.top - down - h * 0.8, b.top - down + h * 0.8, 0.12);
  words(w, m, b.top - down, 0.24, h, t, ink, wide);
}

const wrap = (id, x, z, g, ring, high, title, spec, build) =>
  campus({
    id: 'south-' + id,
    name: spec.name ?? (title || 'South Edmonton ' + id),
    at: [x, z],
    base: g,
    height: high + (spec.over ?? 0),
    radius: 4 + (spec.wide ?? 0) + Math.max(...ring.map((p) => Math.hypot(p[0] - x, p[1] - z))),
    replaces: [id, ...(spec.also ?? [])],
    stop: [ring],
    build,
  });

export function tiers(id, spec = {}) {
  const [title, x, z, angle, front, rows] = survey[id];
  const g = rows[0][0] / 10;
  const list = rows
    .map((r, i) => ({
      i,
      foot: r[0] / 10,
      top: spec.tops?.[i] ? g + spec.tops[i] : r[1] / 10,
      ring: ringOf(r.slice(2), x, z),
    }))
    .filter((b) => !spec.drop?.includes(b.i));
  const high = Math.max(...list.map((b) => b.top)) - g;
  const s = { ...usual, ...spec };
  const body = Math.max(...list.filter((b) => b.top - g > high * 0.6).map((b) => size(b.ring)));
  const edges = list.reduce((n, b) => n + b.ring.length, 0);
  const plain = { kind: 'plain', cap: 0, stripe: null, balc: null };
  for (const b of list) {
    const small = b.i > 0 && b.top - b.foot < 13 && size(b.ring) < body * 0.55 && b.foot - g > high * 0.5;
    const low = b.i === 0 && high > 22 && b.top - g < high * 0.45;
    b.look = {
      ...s,
      ...(small ? { ...plain, wall: s.mech ?? s.wall } : low ? { cap: 0, stripe: null, balc: null, ...s.pod } : {}),
      ...(b.i && !small ? s.up : {}),
      ...s.parts?.[b.i],
    };
  }
  const tallest = list.reduce((a, b) => (b.top - b.foot > a.top - a.foot ? b : a));
  return wrap(id, x, z, g, list[0].ring, high, title, spec, (out, lod, _, ground) => {
    for (const b of list) {
      const p = b.look;
      if (!b.i) sides(out, b.ring, (w, long) => w.use(p.base ?? p.wall).wall(0, long, g - 1.6, g, []));
      sides(out, b.ring, (w, long, i, q, r) => {
        facade(w, long, b.foot, b.top, p, facing(q, r), edges);
        if (p.foot && !b.i) flat(w, p.foot, 0, long, g, g + (p.footHigh ?? 1.2), 0.08);
        if (p.edge) flat(w, p.edge, 0, long, b.top - (p.edgeHigh ?? 0.7), b.top, 0.2);
      });
      if (p.hip) hip(out, b, angle, p.hip);
      else
        roof(out.use(p.edge ?? (p.cap && p.capLook) ?? p.wall), b.ring, b.top - (lod === 2 ? 0 : 0.35), {
          parapet: lod === 2 ? 0 : 0.35,
          cover: p.lid ?? gravel,
        });
    }
    const [w, long] = side(out, list[0].ring, s.entry?.on ? longest(list[0].ring, s.entry.on) : front);
    if (s.entry) entry(w, long, g, s.entry);
    for (const e of s.doors ?? []) entry(...side(out, list[0].ring, e.i ?? longest(list[0].ring, e.on)), g, e);
    if (lod < 2) for (const t of s.signs ?? []) board(out, list.find((b) => b.i === t.k) ?? tallest, t);
    spec.build?.(out, { list, g, x, z, lod, ground, angle: (angle * Math.PI) / 180, tallest, front: [w, long] });
  });
}

export function about(ring, angle) {
  const a = (angle * Math.PI) / 180;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const u = ring.map(([x, z]) => x * c + z * s);
  const v = ring.map(([x, z]) => -x * s + z * c);
  const [u0, u1, v0, v1] = [Math.min(...u), Math.max(...u), Math.min(...v), Math.max(...v)];
  const [p, q] = [(u0 + u1) / 2, (v0 + v1) / 2];
  const at = [p * c - q * s, p * s + q * c];
  return u1 - u0 >= v1 - v0 ? [...at, u1 - u0, v1 - v0, a] : [...at, v1 - v0, u1 - u0, a + Math.PI / 2];
}
export function hip(out, b, angle, { type = 'hip', rise = 3, c = shingle, over = 0.5, ends, lid } = {}) {
  const [x, z, long, wide, yaw] = about(b.ring, angle);
  const at = out.at(x, 0, z, yaw);
  at.use(c).roof(type, long, wide, b.top, rise, { over, ends: ends ?? b.look?.wall });
}

export const tops = {
  cross(out, x, z, y0, y1, r, c = white) {
    out.use(c).box(x, y0, z, 0.5, y1 - y0, 0.5, ['bottom']);
    out.use(c).box(x, y1 - 1.5, z, 1.8, 0.4, 0.4);
  },
  spire(out, x, z, y0, y1, r, c = shingle, wall = white) {
    const mid = y0 + (y1 - y0) * 0.35;
    out.use(wall).box(x, y0 - 1, z, r * 1.5, mid - y0 + 1, r * 1.5, ['bottom']);
    out.use(c).spire(x, mid, z, r * 1.7, r * 1.7, y1 - mid);
    if (out.lod < 2) tops.cross(out, x, z, y1 - 0.4, y1 + 1.8, 0, white);
  },
  onion(out, x, z, y0, y1, r, c = gold, wall = white) {
    const h = y1 - y0;
    drum(out, x, z, r * 0.82, y0 - 1, y0 + h * 0.35, wall, 12);
    out.use(c).lathe(
      x,
      y0 + h * 0.35,
      z,
      [
        [r * 0.82, 0],
        [r * 1.05, h * 0.16],
        [r, h * 0.28],
        [r * 0.6, h * 0.44],
        [r * 0.16, h * 0.56],
        [0, h * 0.65],
      ],
      out.lod === 2 ? 8 : 14,
    );
    if (out.lod < 2) tops.cross(out, x, z, y1 - 0.3, y1 + 1.6, 0, c);
  },
  dome(out, x, z, y0, y1, r, c = gold, wall = white) {
    drum(out, x, z, r, y0 - 1, y0 + (y1 - y0) * 0.35, wall, 14);
    out.use(c).dome(x, y0 + (y1 - y0) * 0.35, z, r * 1.06, (y1 - y0) * 0.65, { sides: out.lod === 2 ? 8 : 16 });
    if (out.lod < 2) out.use(c).box(x, y1 - 0.1, z, 0.16, 1.4, 0.16, ['bottom']);
  },
  minaret(out, x, z, y0, y1, r, c = green, wall = white) {
    drum(out, x, z, r * 0.55, y0 - 6, y1 - 4, wall, 10);
    drum(out, x, z, r * 0.8, y1 - 5, y1 - 4.2, wall, 10);
    drum(out, x, z, r * 0.4, y1 - 4.2, y1 - 2, wall, 10);
    out.use(c).dome(x, y1 - 2, z, r * 0.5, 2, { sides: 10 });
  },
  tower(out, x, z, y0, y1, r, c = red, trim = beige) {
    out.use(c).box(x, y0 - 12, z, r * 1.8, y1 - y0 + 12, r * 1.8, ['bottom']);
    if (out.lod < 2) out.use(trim).box(x, y1 - 0.5, z, r * 1.9, 0.5, r * 1.9);
  },
  sikhara(out, x, z, y0, y1, r, c = beige) {
    const h = y1 - y0;
    out.use(c).lathe(
      x,
      y0 - 0.5,
      z,
      [
        [r, 0],
        [r * 1.02, h * 0.2],
        [r * 0.85, h * 0.5],
        [r * 0.5, h * 0.8],
        [r * 0.24, h * 0.92],
        [r * 0.4, h * 0.95],
        [r * 0.3, h],
        [0, h * 1.03],
      ],
      8,
    );
    if (out.lod < 2) out.use(gold).box(x, y1, z, 0.2, 1.3, 0.2, ['bottom']);
  },
};

export function under(id, spec = {}) {
  const [x, z, g, n, q, corners, towers] = reliefs[id];
  const s = { wall: buff, roof: shingle, windows: 'tall', frame: slate, glass: glasses.home, trim: white, ...spec };
  const p = [];
  for (let i = 0; i < q.length; i += 3) p.push([x + q[i] / 10, g + q[i + 1] / 10, z + q[i + 2] / 10]);
  const ring = p.slice(0, n).map((v) => [v[0], v[2]]);
  const high = Math.max(...p.map((v) => v[1]), ...towers.map((t) => g + t[2])) - g;
  const [title, sx, sz, angle, front, rows] = survey[id];
  return wrap(id, x, z, g, ring, high, title, spec, (out, lod, _, ground) => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [p[i], p[(i + 1) % n]];
      const [w, long] = side(out, ring, i);
      w.use(s.wall).face([
        [0, g - 1.6, 0],
        [long, g - 1.6, 0],
        [long, b[1], 0],
        [0, a[1], 0],
      ]);
      if (lod === 2) continue;
      const low = Math.min(a[1], b[1]);
      if (s.trim)
        w.use(s.trim).face([
          [0, a[1] - 0.45, 0.07],
          [long, b[1] - 0.45, 0.07],
          [long, b[1] + 0.03, 0.07],
          [0, a[1] + 0.03, 0.07],
        ]);
      if (s.foot) flat(w, s.foot, 0, long, g, g + 1.1, 0.06);
      if (long < 2.6 || low - g < 2.4) continue;
      if (s.windows === 'tall') {
        const k = Math.max(1, Math.round(long / (s.bay ?? 4)));
        const top = Math.min(low - 0.8, g + (s.tall ?? 5.5));
        for (let j = 0; j < k; j++) {
          const m = (long * (j + 0.5)) / k;
          pane(w, m - 0.55, m + 0.55, g + 1.1, top, 0.05, { n: 1, m: 3, frame: s.frame, glass: s.glass });
        }
      } else if (s.windows === 'strip')
        pane(w, 0.8, long - 0.8, g + (s.sill ?? 1), Math.min(low - 0.7, g + (s.head ?? 2.8)), 0.05, {
          n: Math.max(1, Math.round(long / 1.8)),
          m: 1,
          frame: s.frame,
          glass: s.glass,
        });
      else if (s.windows === 'floors')
        facade(w.at(0, 0, 0.03), long, g, low - 0.5, { ...usual, ...s, kind: 'bands' }, 's', 40);
    }
    const [flatLook, wallLook] = [out.use(s.roof), out.use(s.wall)];
    for (let i = 0; i < corners.length; i += 3) {
      let t = [p[corners[i]], p[corners[i + 1]], p[corners[i + 2]]];
      const [u, v] = [t[1].map((c, k) => c - t[0][k]), t[2].map((c, k) => c - t[0][k])];
      const up = u[2] * v[0] - u[0] * v[2];
      if (up < 0) t = [t[0], t[2], t[1]];
      const steep = Math.abs(up) / Math.hypot(u[1] * v[2] - u[2] * v[1], up, u[0] * v[1] - u[1] * v[0]);
      (steep < 0.5 ? wallLook : flatLook).face(t);
    }
    towers.forEach(([tx, tz, top, foot, r], i) => {
      const [kind, ...looks] = s.tops?.[i] ?? s.top ?? ['spire'];
      tops[kind]?.(out, x + tx, z + tz, g + foot, g + top + (s.taller ?? 0), r, ...looks);
    });
    const round = ringOf(rows[0].slice(2), sx, sz);
    const [w, long] = side(out, round, s.entry?.on ? longest(round, s.entry.on) : front);
    if (s.entry !== null) entry(w, long, g, { kind: 'porch', w: 5, h: 3, deep: 2, ...s.entry });
    spec.build?.(out, { g, x, z, lod, ground, ring, angle: (angle * Math.PI) / 180, front: [w, long] });
  });
}

export const tank = (out, x, z, r, g, high, c = white) => {
  out.use(c).lathe(
    x,
    g,
    z,
    [
      [r, -1],
      [r, high],
      [0, high + r * 0.06],
    ],
    out.lod === 2 ? 12 : out.lod === 1 ? 20 : 32,
  );
  if (out.lod === 0)
    out.use(slate).lathe(
      x,
      g,
      z,
      [
        [r + 0.05, high - 0.5],
        [r + 0.25, high - 0.4],
        [r + 0.25, high - 0.2],
        [r + 0.05, high - 0.1],
      ],
      32,
    );
};
