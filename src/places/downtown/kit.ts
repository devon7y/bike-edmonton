// @ts-nocheck
import { campus, facing, pane, roof, sides } from '../uofa/kit.ts';
import { flat, look } from '../campus-edges/kit.ts';
import { survey } from './survey.ts';

export { flat };
export const paint = (c, wear = 0.15) => look('paint.matt', c, wear);
export const metal = (c, wear = 0.1) => look('panel.metal', c, wear);
export const brick = (c) => look('brick.red', c, 0.2);
export const tan = (c) => look('brick.buff', c, 0.2);
export const cast = (c) => {
  const mean = (c[0] + c[1] + c[2]) / 3;
  return look(
    'panel.stone',
    c.map((v) => Math.round(v + (mean - v) * 0.45)),
    0.3,
  );
};

const pane2 = (tint, mirror, room = 'office') => ({ tint, mirror, room });
export const glasses = {
  blue: pane2([58, 106, 158], 0.32),
  deep: pane2([36, 58, 92], 0.32),
  pale: pane2([138, 174, 196], 0.36),
  sea: pane2([112, 164, 154], 0.42),
  grey: pane2([104, 120, 132], 0.35),
  dark: pane2([48, 54, 62], 0.35),
  bronze: pane2([92, 80, 64], 0.35),
  gold: pane2([214, 158, 70], 0.6),
  home: pane2([112, 128, 138], 0.25, 'home'),
  shop: pane2([128, 142, 142], 0.18, 'shop'),
  teal: pane2([44, 116, 128], 0.1),
  folds: pane2([44, 106, 136], 0.12),
  slate: pane2([56, 84, 102], 0.12),
  sky: pane2([104, 150, 186], 0.42),
};
const sky = [150, 174, 198];
const far = (glass) => ({
  surface: 'paint.gloss',
  tint: glass.tint.map((c, i) => Math.round(c + (sky[i] - c) * Math.max(0.3, glass.mirror))),
  wear: 0.05,
});
const slate = metal([62, 64, 68]);
const gravel = 'roof.gravel';

const base = {
  kind: 'bands',
  wall: cast([196, 188, 172]),
  glass: glasses.grey,
  frame: slate,
  bay: 1.6,
  floor: 3.7,
  share: 0.5,
  pier: 0.4,
  shop: true,
  blank: '',
};

function balconies(w, xs, y0, floor, n, { wide = 3.4, deep = 1.5, c, slab }) {
  const rail = c ?? metal([70, 72, 76]);
  for (const x of xs) {
    if (w.lod === 2) {
      flat(w, rail, x - wide * 0.3, x + wide * 0.3, y0 + floor * 0.8, y0 + n * floor - 1, 0.4);
      continue;
    }
    const [a, b] = [x - wide / 2, x + wide / 2];
    for (let i = 1; i < n; i++) {
      const y = y0 + i * floor;
      w.use(rail).face([
        [a, y - 0.18, deep],
        [b, y - 0.18, deep],
        [b, y + 1, deep],
        [a, y + 1, deep],
      ]);
      if (w.lod) continue;
      w.use(slab ?? rail).face([
        [a, y - 0.18, 0],
        [b, y - 0.18, 0],
        [b, y - 0.18, deep],
        [a, y - 0.18, deep],
      ]);
      w.use(slab ?? rail).face([
        [a, y, deep],
        [b, y, deep],
        [b, y, 0],
        [a, y, 0],
      ]);
      w.use(rail).face([
        [a, y - 0.18, 0],
        [a, y - 0.18, deep],
        [a, y + 1, deep],
        [a, y + 1, 0],
      ]);
      w.use(rail).face([
        [b, y - 0.18, deep],
        [b, y - 0.18, 0],
        [b, y + 1, 0],
        [b, y + 1, deep],
      ]);
    }
  }
}

function glazing(w, x0, x1, y0, y1, bays, rows, frame, glass, z = 0) {
  const [across, up] = [Math.ceil(bays / 8), Math.ceil(rows / 4)];
  for (let i = 0; i < across; i++)
    for (let j = 0; j < up; j++) {
      const [a, b] = [(i * 8) / bays, Math.min(1, ((i + 1) * 8) / bays)];
      const [p, q] = [(j * 4) / rows, Math.min(1, ((j + 1) * 4) / rows)];
      pane(w, x0 + (x1 - x0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * p, y0 + (y1 - y0) * q, z, {
        n: Math.max(1, Math.round((b - a) * bays)),
        m: Math.max(1, Math.round((q - p) * rows)),
        frame,
        glass,
      });
    }
}

export function facade(w, long, y0, y1, s, look2, count = 8) {
  const solid = (a, b) => w.use(s.wall).wall(0, long, a, b, []);
  const top = s.cap ? Math.max(y0, y1 - s.cap) : y1;
  if (s.cap) w.use(s.capLook ?? s.wall).wall(0, long, top, y1, []);
  const high = top - y0;
  if (high < 0.1) return;
  const floors = Math.max(1, Math.round(high / s.floor));
  const step = high / floors;
  const bays = Math.max(1, Math.round(long / s.bay));
  if (s.kind === 'plain' || long < 1.7 || high < 2.2 || s.blank.includes(look2)) {
    solid(y0, top);
    if (s.blank.includes(look2) && s.slit && w.lod < 2 && long > 5)
      for (let i = 1; i < floors; i++)
        pane(w, long / 2 - 0.6, long / 2 + 0.6, y0 + i * step + 0.9, y0 + i * step + 2.3, 0.05, {
          frame: s.frame,
          glass: s.glass,
        });
  } else if (w.lod === 2) {
    const dim = far(s.glass);
    if (s.kind === 'bands' || s.kind === 'curtain') {
      const n = Math.min(floors, Math.max(2, Math.min(9, Math.floor(100 / count))));
      const share = s.kind === 'curtain' ? 0.86 : s.share;
      for (let i = 0; i < n; i++) {
        const [a, b] = [y0 + (high * i) / n, y0 + (high * (i + 1)) / n];
        solid(a, b - (b - a) * share);
        w.use(dim).wall(0, long, b - (b - a) * share, b, []);
      }
    } else {
      solid(y0, top);
      const n = Math.min(bays, Math.max(1, Math.min(8, Math.floor(70 / count))));
      const wide = ((long / n) * (1 - s.pier) * (s.kind === 'ribs' ? 1 : s.share + 0.08)) / 2;
      for (let i = 0; i < n; i++)
        flat(w, dim, (long * (i + 0.5)) / n - wide, (long * (i + 0.5)) / n + wide, y0 + 0.8, top - 0.8, 0.06);
    }
  } else {
    const line = s.line ?? s.wall;
    glazing(w, 0, long, y0, top, bays, s.kind === 'curtain' ? floors : floors, s.frame, s.glass);
    const near = w.lod === 0;
    const gap = s.kind === 'curtain' ? (s.share === 0.5 ? 0.12 : 1 - s.share) : 1 - s.share;
    const deep = s.deep ?? (s.kind === 'curtain' ? 0.06 : 0.14);
    for (let i = 0; i < floors; i++) {
      const [a, b] = [y0 + i * step, y0 + (i + gap) * step];
      const cover = s.kind === 'ribs' ? (s.panel ?? s.frame) : s.kind === 'curtain' ? line : s.wall;
      const z = s.kind === 'ribs' ? 0.04 : deep;
      flat(w, cover, 0, long, a, b, z);
      if (near && z > 0.1)
        w.use(cover).face([
          [0, b, z],
          [long, b, z],
          [long, b, 0],
          [0, b, 0],
        ]);
    }
    if (s.kind === 'grid' || s.kind === 'ribs' || s.posts) {
      const n = s.posts ? Math.max(1, Math.round(long / s.posts)) : bays;
      const half = s.posts ? 0.12 : ((long / n) * s.pier) / 2;
      for (let i = 0; i <= n; i++) {
        const [a, b] = [Math.max(0, (long * i) / n - half), Math.min(long, (long * i) / n + half)];
        const z = deep + 0.03;
        if (near && s.kind !== 'curtain')
          w.use(s.pierLook ?? s.wall).box((a + b) / 2, y0, z / 2 + 0.02, b - a, high, z + 0.04, [
            'back',
            'top',
            'bottom',
          ]);
        else flat(w, s.pierLook ?? line, a, b, y0, top, z);
      }
    }
  }
  if (s.balc && long > (s.balc.least ?? 7) && !s.blank.includes(look2) && (!s.balc.on || s.balc.on.includes(look2))) {
    const n = Math.max(1, Math.round(long / (s.balc.every ?? 8)));
    const wide = Math.min(s.balc.wide ?? 3.4, (long / n) * 0.98);
    balconies(
      w,
      Array.from({ length: n }, (_, i) => (long * (i + 0.5)) / n),
      y0,
      step,
      floors,
      { ...s.balc, wide },
    );
  }
  for (const t of s.stripe ?? [])
    if (t.on.includes(look2) && long > 4)
      for (const x of t.at) flat(w, t.c, long * x - t.wide / 2, long * x + t.wide / 2, y0, t.over ? y1 : top, 0.2);
}

function street(w, long, y, s) {
  if (long < 2.5) return w.use(s.wall).wall(0, long, y, y + 4.3, []);
  if (w.lod === 2) return w.use(far(glasses.dark)).wall(0, long, y, y + 4.3, []);
  const n = Math.max(1, Math.round(long / 6));
  glazing(w, 0, long, y, y + 3.6, n * 3, 1, slate, glasses.shop);
  flat(w, s.base ?? s.wall, 0, long, y - 0.1, y + 0.4, 0.08);
  flat(w, s.band ?? slate, 0, long, y + 3.4, y + 4.3, 0.12);
  for (let i = 0; i <= n; i++) {
    const x = (long * i) / n;
    flat(w, s.wall, Math.max(0, x - 0.45), Math.min(long, x + 0.45), y, y + 3.5, 0.13);
  }
}

const ringOf = ([, , ...q], x, z) => {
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

export function blocks(id, spec = {}) {
  const [, x, z, rows] = survey[id];
  const list = rows
    .map((r, i) => ({ i, foot: r[0] / 10, top: spec.tops?.[i] ?? r[1] / 10, ring: spec.rings?.[i] ?? ringOf(r, x, z) }))
    .filter((b) => !spec.drop?.includes(b.i));
  const floor = rows[0][0] / 10;
  if (spec.drop)
    for (const b of list)
      if (b.i) b.foot = Math.max(floor, ...list.filter((q) => q.i < b.i && q.top <= b.foot + 0.1).map((q) => q.top));
  const roofs = Math.max(...list.map((b) => b.top)) - floor;
  const body = Math.max(...list.filter((b) => b.top - floor > roofs * 0.6).map((b) => size(b.ring)));
  for (const b of list) {
    const area = size(b.ring);
    b.part =
      b.i > 0 && b.top - b.foot < 13 && area < body * 0.5 && b.foot - floor > roofs * 0.55
        ? 'mech'
        : b.i === 0 && roofs > 24 && b.top - floor < roofs * 0.45
          ? 'podium'
          : 'main';
  }
  return list;
}

export function building(id, spec = {}) {
  const [title, x, z, rows] = survey[id];
  const s = { ...base, ...spec };
  const list = blocks(id, spec);
  const floor = rows[0][0] / 10;
  const outline = ringOf(rows[0], x, z);
  const high = Math.max(...list.map((b) => b.top)) - floor;
  const main = list.filter((b) => b.part === 'main').sort((a, b) => b.top - a.top)[0] ?? list[0];
  return campus({
    id: 'downtown-' + id,
    name: spec.name ?? (title || 'Downtown ' + id),
    at: [x, z],
    base: floor,
    radius: 4 + Math.max(...outline.map((p) => Math.hypot(p[0] - x, p[1] - z))),
    height: high + (spec.over ?? 0),
    replaces: [id, ...(spec.also ?? [])],
    stop: [outline],
    build(out, lod, _, ground) {
      const edges = list.reduce((n, b) => n + b.ring.length, 0);
      for (const b of list) {
        const part = {
          ...s,
          ...(b.part === 'podium'
            ? { cap: 0, stripe: null, balc: null, kind: 'bands', ...s.pod }
            : b.part === 'mech'
              ? { kind: 'plain', wall: s.mech ?? s.wall, cap: 0, stripe: null, balc: null }
              : {}),
          ...s.parts?.[b.i],
        };
        const low = b.i === 0;
        let y0 = b.foot;
        if (low)
          sides(out, b.ring, (w, long) => {
            w.use(part.base ?? part.wall).wall(0, long, y0 - 1.6, y0, []);
            if (part.shop && b.top - y0 > 7) street(w, long, y0, part);
          });
        if (low && part.shop && b.top - y0 > 7) y0 += 4.3;
        sides(out, b.ring, (w, long, i, p, q) => facade(w, long, y0, b.top, part, facing(p, q), edges));
        roof(out.use(part.lid ?? (part.cap && part.capLook) ?? part.wall), b.ring, b.top - (lod === 2 ? 0 : 0.35), {
          parapet: lod === 2 ? 0 : 0.35,
          cover: gravel,
        });
      }
      if (lod < 2) for (const t of s.signs ?? []) sign(out, list.find((b) => b.i === t.k) ?? main, t);
      spec.build?.(out, { list, main, floor, lod, ground });
    },
  });
}

function sign(
  out,
  b,
  { t, on = 's', down = 2.2, h = 1.8, ink = [240, 240, 240], board = null, x = 0.5, letters = 'grotesk.bold', wide, y },
) {
  let best;
  sides(out, b.ring, (w, long, i, p, q) => {
    if (facing(p, q) === on && long > (best?.[1] ?? 2)) best = [w, long];
  });
  if (!best) return;
  const width = Math.min(best[1] * 0.9, wide ?? t.length * h * 0.72);
  best[0].sign(
    Math.max(width / 2 + 0.3, Math.min(best[1] - width / 2 - 0.3, best[1] * x)),
    y ?? b.top - down,
    0.24,
    width,
    h,
    { text: t, ink, board, letters, raised: 0.01 },
  );
}
