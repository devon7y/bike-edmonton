// @ts-nocheck

import { campus, outward, pane } from '../uofa/kit.ts';
import { dark, flat, lights, look, white } from '../campus-edges/kit.ts';

export { campus, dark, flat, look, white };

const trim = look('concrete.precast', [206, 198, 180]);
const bronze = look('steel.painted', [70, 62, 54]);
export const LOOKS = {
  silver: { wall: look('panel.metal', [186, 190, 192]), trim: look('panel.metal', [120, 126, 130]) },
  steel: { wall: look('panel.metal', [204, 208, 210]), trim: look('panel.metal', [90, 94, 98]) },
  pale: { wall: look('panel.metal', [206, 206, 202]), trim: dark, frame: dark },
  charcoal: { wall: look('panel.metal', [88, 92, 96]), trim: look('panel.metal', [190, 192, 190]) },
  white: { wall: look('stucco', [232, 230, 224]), trim },
  cream: { wall: look('stucco', [220, 212, 192]), trim: look('panel.metal', [120, 112, 100]) },
  creamstucco: { wall: look('stucco', [214, 202, 178]), trim: bronze },
  cast: { wall: look('concrete.precast', [190, 184, 172]), trim: look('concrete', [150, 146, 138]) },
  stone: { wall: look('stone.sandstone', [204, 190, 160]), trim },
  taupe: { wall: look('concrete.precast', [178, 164, 144]), trim: bronze, frame: bronze },
  tan: { wall: look('brick.buff', [206, 180, 134]), trim: bronze, frame: bronze },
  tanbrick: { wall: look('brick.buff', [190, 162, 124]), trim, frame: bronze },
  buff: { wall: look('brick.buff', [208, 186, 146]), trim },
  clay: { wall: look('brick.face', [172, 116, 84]), trim, frame: bronze },
  ochre: { wall: look('brick.face', [204, 142, 90]), trim, frame: bronze },
  redbrick: { wall: look('brick.red', [146, 78, 62]), trim },
  brownbrick: { wall: look('brick.brown', [122, 88, 70]), trim, frame: bronze },
  maroon: { wall: look('brick.red', [112, 54, 48]), trim: look('stucco', [214, 204, 184]), frame: bronze },
  orange: { wall: look('panel.metal', [222, 118, 44]), trim: white },
  victoria: { wall: look('brick.red', [150, 84, 70]), trim: look('panel.metal', [44, 104, 176]) },
  glassy: { wall: look('panel.metal', [170, 174, 176]), trim: look('panel.metal', [206, 208, 206]) },
  bluetower: { wall: look('panel.metal', [92, 116, 140]), trim: white },
  clinker: { wall: look('brick.brown', [118, 78, 62]), trim: look('concrete', [168, 160, 148]) },
};
const glass = { tint: [122, 146, 158], mirror: 0.35, room: 'office' };
const shop = { tint: [150, 168, 172], mirror: 0.2, room: 'lobby' };
const night = look('paint.matt', [46, 52, 58]);
export const COPPER = {
  green: look('copper.green', [110, 156, 134]),
  blue: look('steel.painted', [58, 92, 150]),
  gold: look('paint.gloss', [206, 164, 70]),
  plain: look('panel.metal', [214, 216, 214]),
  cone: look('steel.painted', [84, 78, 74]),
  drum: look('steel.painted', [54, 82, 66]),
};
const shingle = look('roof.shingle', [92, 86, 80]);

export const points = (flatList) =>
  Array.from({ length: flatList.length / 2 }, (_, i) => [flatList[2 * i], flatList[2 * i + 1]]);
const inside = ([x, z], ring) => {
  let odd = false;
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length];
    if (b > z !== d > z && x < a + ((z - b) / (d - b)) * (c - a)) odd = !odd;
  });
  return odd;
};
const area = (ring) =>
  Math.abs(
    ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0),
  ) / 2;

function coarse(ring, tol) {
  if (!tol || ring.length < 5) return ring;
  const thin = (a, b) => {
    const [p, q] = [ring[a], ring[b % ring.length]];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-6;
    let [far, at] = [0, -1];
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs((ring[i][0] - p[0]) * (q[1] - p[1]) - (ring[i][1] - p[1]) * (q[0] - p[0])) / l;
      if (d > far) [far, at] = [d, i];
    }
    return far > tol ? [...thin(a, at), ...thin(at, b)] : [p];
  };
  let far = 0;
  ring.forEach(
    (p, i) =>
      (far =
        Math.hypot(p[0] - ring[0][0], p[1] - ring[0][1]) >
        Math.hypot(ring[far][0] - ring[0][0], ring[far][1] - ring[0][1])
          ? i
          : far),
  );
  const out = [...thin(0, far), ...thin(far, ring.length)];
  return out.length > 3 ? out : ring;
}

export function edges(out, ring, fn, inward = false) {
  let round = outward(ring);
  if (inward) round = [...round].reverse();
  round.forEach((a, i) => {
    const b = round[(i + 1) % round.length];
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (long > 0.05) fn(out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])), long, a, b);
  });
}

export function sheet(w, x0, x1, y0, y1, bay, step, { frame = dark, like = glass, z = 0.06 } = {}) {
  if (x1 - x0 < 0.4 || y1 - y0 < 0.3) return;
  if (w.lod === 2) return flat(w, look('paint.matt', [98, 112, 120]), x0, x1, y0, y1, 0.06);
  const n = Math.max(1, Math.round((x1 - x0) / bay));
  const m = Math.max(1, Math.round((y1 - y0) / step));
  const [cx, cy] = [Math.ceil(n / 8), Math.ceil(m / 4)];
  for (let i = 0; i < cx; i++)
    for (let j = 0; j < cy; j++)
      pane(
        w,
        x0 + ((x1 - x0) * i) / cx,
        x0 + ((x1 - x0) * (i + 1)) / cx,
        y0 + ((y1 - y0) * j) / cy,
        y0 + ((y1 - y0) * (j + 1)) / cy,
        z,
        { n: Math.max(1, Math.round(n / cx)), m: Math.max(1, Math.round(m / cy)), frame, glass: like },
      );
}

function arched(w, x, wide, y0, y1, edge) {
  const shape = (r, a, b, z) => [
    [x - r, a, z],
    [x + r, a, z],
    [x + r, b - r, z],
    [x + r * 0.7, b - r * 0.3, z],
    [x, b, z],
    [x - r * 0.7, b - r * 0.3, z],
    [x - r, b - r, z],
  ];
  if (edge && w.lod === 0) w.use(edge).face(shape(wide / 2 + 0.2, y0 - 0.2, y1 + 0.2, 0.04));
  if (w.lod === 2) return flat(w, night, x - wide / 2, x + wide / 2, y0, y1, 0.06);
  w.use(night).face(shape(wide / 2, y0, y1, 0.08));
}

const spread = (long, bay) => {
  const n = Math.max(1, Math.round(long / bay));
  return Array.from({ length: n }, (_, i) => ((i + 0.5) * long) / n);
};

function dress(w, long, y0, y1, style, L, first) {
  const { lod } = w;
  const frame = L.frame ?? white;
  const H = y1 - y0;
  if (H < 2.2 || long < (lod === 2 ? 12 : 2.4)) return;
  const nf = Math.max(1, Math.round((H - 0.5) / 3.8));
  const fh = H / nf;
  const every = lod === 2 && nf > 3 ? 2 : 1;
  const rows = [];
  for (let k = 0; k < nf; k += every) rows.push([y0 + fh * (k + 0.28), y0 + fh * (k + every - 1 + 0.76)]);
  const e = Math.min(0.8, long * 0.08);
  if (style === 'ribbon' || style === 'cardinal' || style === 'flats') {
    if (lod === 2 && nf > 9) {
      for (const x of spread(long, 9)) flat(w, night, x - 1.8, x + 1.8, y0 + 2, y1 - 1.4, 0.06);
      return;
    }
    const low = style === 'cardinal' ? 0.35 : 0;
    for (const [p, q] of rows) sheet(w, e, long - e, p + low, q, lod ? 3 : 1.6, 9, { frame });
    if (style === 'flats' && lod === 0 && long > 9)
      for (const x of spread(long, 9.5))
        for (const [p] of rows) if (p > 5) w.use(L.trim).box(x, p - 1.15, 0.75, 4.2, 1.15, 1.5, ['back']);
  } else if (style === 'curtain') sheet(w, 0.4, long - 0.4, y0 + 0.5, y1 - 0.7, lod ? 3 : 1.6, fh / 2, { frame });
  else if (style === 'punched') {
    const step = lod === 1 && long > 9 ? 2 : 1;
    lights(w, spread(long, 3.3 * step), Math.min(1.5 * step, long * 0.6), rows, { frame, glass, n: 2 * step });
  } else if (style === 'deck')
    for (let y = y0 + 1.3; y < y1 - 1.6; y += lod === 2 ? 6.4 : 3.2)
      flat(w, night, 0.5, long - 0.5, y, y + (lod === 2 ? 3.2 : 1.6), 0.05);
  else if (style === 'slots')
    lights(w, spread(long, 3.2), 0.9, [[y0 + H * 0.16, y0 + H * 0.84]], { frame, glass, m: 3 });
  else if (style === 'remand') lights(w, spread(long, lod ? 5 : 2.6), lod ? 1 : 0.5, rows, { frame, glass });
  else if (style === 'church' || style === 'byz' || style === 'mosque' || style === 'gurdwara') {
    const wide = Math.min(1.5, long * 0.4);
    if (H > 2.6)
      for (const x of spread(long, lod === 2 ? 9 : 4.6))
        arched(w, x, wide, y0 + H * 0.24, y0 + Math.min(H * 0.8, H * 0.24 + 6), L.trim);
  } else {
    if (first && lod < 2 && style !== 'blank') flat(w, L.trim, 0, long, y0, y0 + 1.1, 0.05);
    if (style === 'hall' && H > 4.6 && long > 9)
      sheet(w, 1.4, long - 1.4, y1 - 2.3, y1 - 0.9, lod ? 4 : 2, 9, { frame });
    if (style === 'shop' && H > 3.4) {
      if (lod < 2) flat(w, L.trim, 0, long, y1 - 0.8, y1 + 0.3, 0.07);
      if (first && long > 24)
        sheet(w, long * 0.36, long * 0.64, y0 + 0.1, y0 + 3.6, 1.6, 3.6, { frame, like: shop, z: 0.09 });
    }
  }
}

function cross(out, x, y, z, h = 1.6, yaw = 0, cover = COPPER.gold) {
  if (out.lod === 2) return;
  const o = out.at(x, y, z, yaw).use(cover);
  o.box(0, 0, 0, 0.14, h, 0.14, ['bottom']);
  o.box(0, h * 0.58, 0, h * 0.56, 0.14, 0.14);
}

export function dome(out, x, y, z, r, top, cover, { wall = trim, sides = 16, kind, crossed = true } = {}) {
  const n = out.lod === 2 ? 6 : out.lod === 1 ? Math.min(10, sides) : sides;
  const H = top - y;
  const at = out.at(x, y, z);
  if (kind === 'cone') {
    at.use(cover).lathe(
      0,
      0,
      0,
      [
        [r, 0],
        [r * 0.42, H * 0.32],
        [r * 0.1, H * 0.74],
        [0.02, H],
      ],
      out.lod === 2 ? 8 : out.lod ? 16 : 28,
    );
  } else if (H < r * 1.35 || r > 9) at.use(cover).dome(0, 0, 0, r, H, { sides: r > 9 && out.lod < 2 ? n * 2 : n });
  else {
    const cap = Math.min(H * 0.72, r * (r < 2.6 ? 1.9 : 1.25));
    const drum = H - cap;
    at.use(wall).lathe(
      0,
      0,
      0,
      [
        [r * 0.86, 0],
        [r * 0.86, drum],
      ],
      n,
    );
    if (out.lod === 0 && drum > 1.4)
      for (let i = 0; i < 8; i++)
        arched(
          at.at(0, 0, 0, (i * Math.PI) / 4).at(0, 0, r * 0.86),
          0,
          Math.min(0.9, r * 0.3),
          drum * 0.18,
          drum * 0.86,
        );
    if (kind === 'point')
      at.use(cover).lathe(
        0,
        drum,
        0,
        [
          [r, 0],
          [0.02, cap],
        ],
        n,
      );
    else if (r < 2.6)
      at.use(cover).lathe(
        0,
        drum,
        0,
        [
          [r * 0.84, 0],
          [r * 1.06, cap * 0.2],
          [r * 0.96, cap * 0.42],
          [r * 0.46, cap * 0.7],
          [r * 0.12, cap * 0.88],
          [0.02, cap],
        ],
        n,
      );
    else at.use(cover).dome(0, drum, 0, r, cap, { sides: n });
  }
  if (crossed) cross(out, x, top - 0.1, z, Math.max(1.3, Math.min(2.6, r * 0.7)));
}

function tower(out, x, z, y0, wide, top, yaw, L, cap) {
  const high = top - y0;
  const rise =
    { spire: Math.min(high * 0.42, wide * 1.7), pyramid: wide * 0.55, onion: wide * 0.95, slant: high * 0.3 }[cap] ?? 0;
  const [w, y1] = [wide, top - rise];
  const at = out.at(x, 0, z, yaw);
  at.use(L.wall).box(0, y0, 0, w, y1 - y0, w, ['bottom']);
  for (let i = 0; i < 4 && cap !== 'slant'; i++) {
    const s = at.at(0, 0, 0, (i * Math.PI) / 2).at(0, 0, w / 2);
    if (out.lod < 2 && high > 6) arched(s, 0, w * 0.34, y1 - Math.min(5, high * 0.3), y1 - 0.9, L.trim);
    if (out.lod === 0) flat(s, L.trim, -w / 2, w / 2, y1 - 0.5, y1, 0.1);
    if (cap === 'pinnacles' && out.lod < 2)
      at.use(L.trim).spire(w * 0.42 * (i % 2 ? 1 : -1), y1, w * 0.42 * (i > 1 ? 1 : -1), w * 0.2, w * 0.2, w * 0.45);
  }
  if (cap === 'spire' || cap === 'pyramid') at.use(shingle).spire(0, y1, 0, w + 0.3, w + 0.3, rise);
  if (cap === 'onion') dome(out, x, y1, z, w * 0.42, top, COPPER.green, { sides: 12 });
  if (cap === 'slant') at.use(look('steel.brushed', [196, 200, 204])).roof('shed', w, w, y1, rise, { over: 0 });
  if (cap === 'spire' || cap === 'pyramid') cross(out, x, top - 0.1, z);
}

function prepare(s) {
  if (s.ready) return s.ready;
  const terraces = s.t
    .map(([y0, y1, ring, ...holes]) => ({ y0, y1, ring: points(ring), holes: holes.map(points) }))
    .map((t) => ({
      ...t,
      area: area(t.ring),
      mid: [t.ring.reduce((a, p) => a + p[0], 0) / t.ring.length, t.ring.reduce((a, p) => a + p[1], 0) / t.ring.length],
    }));
  const near = ([x, z], [a, b, c, d, w]) => {
    const l = Math.hypot(c - a, d - b);
    const [u, v] = [(c - a) / l, (d - b) / l];
    const along = (x - a) * u + (z - b) * v;
    return along > -2 && along < l + 2 && Math.abs((z - b) * u - (x - a) * v) < w * 0.45;
  };
  const list = [];
  terraces.forEach((t, i) => {
    let y1 = t.y1;
    for (const g of s.G ?? []) {
      const size = Math.hypot(g[2] - g[0], g[3] - g[1]) * g[4];
      if (near(t.mid, g) && t.area < size * 1.7) y1 = Math.min(y1, g[5]);
    }
    if (i && y1 - t.y0 < 0.6) return;
    for (const [x, z, r] of [...(s.D ?? []), ...(s.T ?? [])])
      if (i && t.area < Math.PI * r * r * 1.7 && Math.hypot(t.mid[0] - x, t.mid[1] - z) < r) return;
    list.push({ ...t, y1 });
  });
  const roofAt = (x, z) => list.reduce((y, t) => (inside([x, z], t.ring) ? Math.max(y, t.y1) : y), list[0].y1);
  let [long, yaw] = [0, 0];
  outward(list[0].ring).forEach(([x, z], i, r) => {
    const [x2, z2] = r[(i + 1) % r.length];
    const l = Math.hypot(x2 - x, z2 - z);
    if (l > long) [long, yaw] = [l, Math.atan2(z2 - z, x2 - x)];
  });
  return (s.ready = { list, roofAt, yaw });
}

const DIRECTIONS = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] };
function lettering(out, s, L, list, b) {
  if (out.lod === 2) return;
  for (const key of ['sign', 'sign2']) {
    if (!s[key]) continue;
    const [to, text] = [DIRECTIONS[s[key][0]], s[key].slice(2)];
    let best = null;
    for (const t of list)
      edges(out, t.ring, (w, long, p, q) => {
        const n = [-(q[1] - p[1]) / long, (q[0] - p[0]) / long];
        const seen = n[0] * to[0] + n[1] * to[1];
        const out1 = ((p[0] + q[0]) / 2) * to[0] + ((p[1] + q[1]) / 2) * to[1];
        const worth = Math.min(long, 30) + out1 * 0.35 + Math.min(20, t.y1) * 0.6;
        if (seen > 0.8 && long > 5 && t.y1 - t.y0 > 1.5 && (!best || worth > best.worth)) best = { w, long, t, worth };
      });
    if (!best) continue;
    const { w, long, t } = best;
    const high = Math.min(1.7, (t.y1 - t.y0) * 0.24, (long * 0.8) / (text.length * 0.72));
    const c = L.wall.tint;
    const pale =
      (c[0] + c[1] + c[2]) / 3 > 175 && !['maroon', 'redbrick', 'charcoal', 'victoria', 'brownbrick'].includes(s.look);
    w.sign(long / 2, b + t.y1 - high * 0.85, 0.12, text.length * high * 0.72, high, {
      text,
      letters: 'grotesk.bold',
      board: null,
      ink: s.red ? [186, 40, 36] : pale ? [48, 52, 58] : [238, 236, 228],
      raised: true,
    });
  }
}

export function shell(o, s, { style = s.style, L = LOOKS[s.look], cover, skip } = {}) {
  const { lod } = o;
  const { list, roofAt, yaw } = prepare(s);
  const top = cover ?? look('roof.gravel', [158, 152, 144], 0.4);
  const cutAway = (a, b) =>
    (s.cut ?? []).some(
      ([x, z, d]) => Math.abs(a[0] * x + a[1] * z - d) < 0.3 && Math.abs(b[0] * x + b[1] * z - d) < 0.3,
    );
  const byLid = (t) => {
    const under = list.filter((u) => u !== t && u.y1 <= t.y0 + 0.5 && inside(t.mid, u.ring));
    return under.length ? Math.max(...under.map((u) => u.y1)) : t.y0;
  };
  list.forEach((t, i) => {
    if (skip?.(t, i) || (s.M && i)) return;
    if (lod === 2 && i && t.area < list[0].area * 0.1) return;
    const ring = coarse(t.ring, lod === 2 ? 1.8 : lod === 1 ? 0.5 : 0);
    const foot = i && t.y0 > 0.5 ? byLid(t) : Math.min(0, s.g[0]) - 1.2;
    const lip = 0.5;
    const seen = i && t.y0 > 0.5 ? foot : Math.max(0.1, s.g[1]);
    const wall = (w, long, a, b) => {
      if (cutAway(a, b)) return;
      w.use(L.wall).wall(0, long, foot, t.y1 + lip, []);
      dress(w, long, seen, t.y1, style, L, !i || t.y0 < 0.5);
    };
    edges(o, ring, wall);
    const holes = lod === 2 ? [] : t.holes;
    for (const h of holes) edges(o, h, wall, true);
    if (holes.length) o.use(top).prism(outward(ring), t.y1 - 0.3, t.y1, { holes });
    else o.use(top).face(outward(ring).map(([x, z]) => [x, t.y1, z]));
    if (lod === 0 && !s.cut && t.area > 60)
      o.use(L.wall).sweep(
        outward(ring),
        t.y1 - 0.02,
        [
          [0, lip],
          [-0.35, lip],
          [-0.35, 0],
        ],
        { closed: true },
      );
  });
  const churchy = ['church', 'byz'].includes(style);
  const slates = s.roof === 'dark' ? look('roof.shingle', [58, 54, 52]) : shingle;
  (s.G ?? []).forEach(([x0, z0, x1, z1, w, eave, ridge], i) => {
    const long = Math.hypot(x1 - x0, z1 - z0);
    const turn = Math.atan2(z1 - z0, x1 - x0);
    const g = o.at((x0 + x1) / 2, 0, (z0 + z1) / 2, turn);
    const y = roofAt((x0 + x1) / 2, (z0 + z1) / 2);
    if (eave - y > 0.3) g.use(L.wall).box(0, y - 0.3, 0, long, eave - y + 0.3, w, ['bottom', 'top']);
    const metal = !churchy;
    if (s.barrel)
      g.use(look('panel.metal', [198, 200, 198])).roof('barrel', long, w, eave, ridge - eave, { ends: L.wall });
    else
      g.use(metal ? look('panel.metal', [150, 150, 146]) : slates).roof('gable', long, w, eave, ridge - eave, {
        ends: L.wall,
        over: churchy ? 0.5 : 0.2,
      });
    if (style === 'church' && lod < 2)
      for (const k of [-1, 1]) {
        const end = g.at(0, 0, 0, (k * Math.PI) / 2).at(0, 0, long / 2);
        if (ridge - eave > 2.6)
          arched(end, 0, Math.min(1.8, w * 0.16), eave - 0.6, eave + (ridge - eave) * 0.6, L.trim);
      }
    if (churchy && !i && !s.T && !s.D) cross(o, x0, ridge, z0, 1.6, turn + Math.PI / 2);
  });
  for (const [x, z, r, , peak] of s.D ?? []) {
    const y = Math.max(roofAt(x, z), 0) - 0.1;
    const kind = s.style === 'cone' ? 'cone' : { cone: 'point' }[s.dome];
    if (peak - y > r * 0.45 || s.dome === 'plain' || kind === 'cone' || r > 9) {
      if (kind === 'point' && r > 9)
        o.use(COPPER.cone).lathe(
          x,
          y,
          z,
          [
            [r, 0],
            [0.02, peak - y],
          ],
          lod === 2 ? 8 : 20,
        );
      else
        dome(o, x, y, z, r, peak, COPPER[s.dome] ?? COPPER.green, {
          wall: L.wall,
          sides: lod ? 10 : 14,
          kind,
          crossed: churchy,
        });
    }
  }
  for (const [x, z, w, , peak] of s.T ?? [])
    tower(o, x, z, -1, w, peak, s.G ? Math.atan2(s.G[0][3] - s.G[0][1], s.G[0][2] - s.G[0][0]) : yaw, L, s.cap);
  if (s.M) sloped(o, s, L);
  if (lod === 0 && list[0].area < 6000 && !['shop', 'deck', 'curtain'].includes(style)) {
    let best = [0];
    edges(o, list[0].ring, (w, long, a, b) => long > best[0] && !cutAway(a, b) && (best = [long, w]));
    if (best[0] > 7) {
      const [long, w] = best;
      sheet(w, long / 2 - 1.8, long / 2 + 1.8, s.g[1], s.g[1] + 2.7, 0.9, 2.7, { like: shop, z: 0.14 });
      w.use(L.trim).box(long / 2, s.g[1] + 2.8, 0.7, 4.4, 0.25, 1.4, ['back']);
    }
  }
  lettering(o, s, L, list, 0);
}

function sloped(o, s, L, cover = look('roof.silver', [188, 186, 178], 0.3)) {
  const [nx, nz, m] = s.M;
  const step = o.lod === 2 ? 2 : 1;
  const at = (i, j) => m.slice(3 * (j * (nx + 1) + i), 3 * (j * (nx + 1) + i) + 3);
  const p = (i, j) => {
    const [x, z, y] = at(Math.min(nx, i), Math.min(nz, j));
    return [x, y, z];
  };
  const up = (q) => {
    const n = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]);
    return n > 0 ? q : [...q].reverse();
  };
  for (let j = 0; j < nz; j += step)
    for (let i = 0; i < nx; i += step) {
      const [a, b, c, d] = [p(i, j), p(i + step, j), p(i + step, j + step), p(i, j + step)];
      o.use(cover).face(up([a, b, c]));
      o.use(cover).face(up([a, c, d]));
    }
  const rim = [];
  for (let i = 0; i < nx; i += step) rim.push(p(i, 0));
  for (let j = 0; j < nz; j += step) rim.push(p(nx, j));
  for (let i = nx; i > 0; i -= step) rim.push(p(i, nz));
  for (let j = nz; j > 0; j -= step) rim.push(p(0, j));
  const sum = rim.reduce(
    (t, [x, , z], i) => t + x * rim[(i + 1) % rim.length][2] - rim[(i + 1) % rim.length][0] * z,
    0,
  );
  const round = sum > 0 ? rim.reverse() : rim;
  round.forEach((a, i) => {
    const b = round[(i + 1) % round.length];
    o.use(L.wall).face([[a[0], 0, a[2]], [b[0], 0, b[2]], b, a]);
  });
}

export function site(key, s, draw, more = {}) {
  const id = Number(String(key).split('-')[0]);
  const ring = points(s.r).map(([x, z]) => [x + s.at[0], z + s.at[1]]);
  const top =
    Math.max(s.h, ...(s.D ?? []).map((d) => d[4] + 3), ...(s.T ?? []).map((d) => d[4] + 2), more.top ?? 0) + 3;
  return campus({
    id: `north-${key}`,
    name: s.n,
    at: s.at,
    base: s.b,
    radius: s.w + 6,
    height: top,
    replaces: s.part ? [] : [id],
    stop: [ring],
    build(out, lod, base, ground) {
      const o = out.at(s.at[0], s.b, s.at[1]);
      (draw ?? shell)(o, s, (x, z) => ground(x + s.at[0], z + s.at[1]) - s.b);
    },
  });
}
