// @ts-nocheck
import { outward, sides } from '../uofa/kit.ts';
import { bays, box, eaves, even, flat, gable, lights, look, slope, site, sites } from './kit.ts';

const paint = look('wood.painted', [232, 232, 226], 0.1);
const beige = look('wood.painted', [204, 196, 178], 0.12);
const shake = look('roof.shingle', [122, 108, 82], 0.15);
const coal = look('roof.shingle', [66, 68, 74], 0.12);
const brown = look('roof.shingle', [116, 82, 58], 0.12);
const under = look('paint.matt', [214, 208, 194], 0.1);
const sash = look('paint.gloss', [240, 240, 236], 0.05);
const room = { tint: [120, 138, 148], mirror: 0.28, room: 'home' };
const pergola = look('wood.varnished', [134, 86, 48], 0.2);
const iron = look('steel.painted', [40, 42, 44], 0.1);

function village(w, long, y0, sill, n, top, tone) {
  const rows = Array.from({ length: n }, (_, k) => [sill + k * 3.02, sill + k * 3.02 + 1.75]);
  flat(w, shake, 0, long, y0 - 0.6, sill - 0.55, 0.04);
  const last = rows[n - 1];
  if (long < 5.5) {
    if (long > 2.4) lights(w, [long / 2], 1.3, rows, { frame: sash, glass: room, m: 2, trim: sash, edge: 0.13 });
    flat(w, coal, 0, long, last[0] - 0.6, top, 0.05);
    return;
  }
  flat(w, coal, 0, long, rows[n - 2][1] + 0.6, top, 0.05);
  const xs = bays(0, long, 8.4);
  const half = Math.min(xs.length > 1 ? 2.9 : 2.5, long / xs.length / 2 - 0.4);
  xs.forEach((x, k) => {
    const deep = 0.7;
    const cover = (k + tone) % 2 ? beige : paint;
    const b = (y, h, c, wide = half, d = deep) => w.use(c).box(x, y, d / 2, wide * 2, h, d, ['back', 'bottom']);
    b(sill - 0.55, last[0] - 0.55 - sill + 0.4, cover);
    flat(w, paint, x - half, x + half, rows[n - 2][0] - 0.6, last[0] - 0.4, deep + 0.03);
    gable(w, x - half, x + half, last[0] - 0.35, last[0] + half * 0.42, {
      z0: deep,
      z1: -0.6,
      over: 0.45,
      front: paint,
      cover: coal,
      trim: sash,
    });
    if (w.lod === 2) return;
    b(last[0] - 0.4, 2.6, paint, half * 0.72, 0.42);
    gable(w, x - half * 0.72, x + half * 0.72, last[0] + 2.1, last[0] + 2.1 + half * 0.36, {
      z0: 0.42,
      z1: -2.2,
      over: 0.45,
      front: paint,
      cover: coal,
      trim: sash,
    });
    const lit = [x - 0.78, x + 0.78];
    lights(w, lit, 1.12, rows.slice(0, n - 1), {
      frame: sash,
      glass: room,
      m: 2,
      trim: sash,
      edge: 0.13,
      z: deep + 0.07,
    });
    lights(w, lit, 1.12, [last], { frame: sash, glass: room, m: 2, trim: sash, edge: 0.1, z: 0.49 });
    if (w.lod === 0)
      for (const s of [-1, 1])
        w.use(sash).tube(
          [
            [x + s * (half - 0.2), last[0] - 1.5, deep + 0.05],
            [x + s * (half - 0.2), last[0] - 0.75, deep + 0.4],
          ],
          0.07,
          4,
        );
  });
  const gaps = xs.slice(1).map((x, k) => (x + xs[k]) / 2);
  if (xs.length === 1 && long > 8.4)
    for (const x of [1.05, long - 1.05])
      lights(w, [x], 1, rows, { frame: sash, glass: room, m: 2, trim: sash, edge: 0.1 });
  lights(w, gaps, 1.25, rows, { frame: sash, glass: room, m: 2, trim: sash, edge: 0.13 });
  if (w.lod < 2)
    for (const x of gaps)
      slope(
        w,
        coal,
        [
          [x - 1.5, rows[0][1] + 0.5, 1.2],
          [x + 1.5, rows[0][1] + 0.5, 1.2],
          [x + 1.5, rows[0][1] + 1.1, 0],
          [x - 1.5, rows[0][1] + 1.1, 0],
        ],
        { under: sash },
      );
}

function courtEnd(w, long, y0, top) {
  const mid = long / 2;
  flat(w, paint, 0, long, y0 - 0.5, top, 0.06);
  for (const s of [-1, 1]) flat(w, brown, mid + s * 2.95 - 0.7, mid + s * 2.95 + 0.7, y0 + 6.2, y0 + 10.4, 0.09);
  const xs = [-long * 0.32, 0, long * 0.32].map((x) => mid + x);
  lights(
    w,
    xs,
    3.4,
    [
      [y0 + 0.4, y0 + 1.8],
      [y0 + 2.7, y0 + 4.7],
      [y0 + 6.1, y0 + 8.1],
      [y0 + 8.7, y0 + 10.7],
    ],
    { frame: sash, glass: room, n: 4, m: 2, trim: sash, edge: 0.12, z: 0.13 },
  );
  gable(w, mid - 3.6, mid + 3.6, top - 1.2, top + 1.5, {
    z0: 0.35,
    z1: -3,
    over: 0.6,
    front: paint,
    cover: coal,
    trim: sash,
  });
  if (w.lod < 2) {
    slope(
      w,
      coal,
      [
        [mid - 2, y0 + 5.2, 1.3],
        [mid + 2, y0 + 5.2, 1.3],
        [mid + 2, y0 + 5.7, 0],
        [mid - 2, y0 + 5.7, 0],
      ],
      { under: sash },
    );
    for (const x of [-1.8, -0.9, 0, 0.9, 1.8])
      flat(w, beige, mid + x - 0.06, mid + x + 0.06, top - 1.2, top + 1.2 - Math.abs(x) * 0.7, 0.4);
  }
}

function pergolaAt(out, x0, x1, z, y) {
  if (out.lod === 2) return;
  const mid = (x0 + x1) / 2;
  for (const x of [x0, x1]) for (const d of [0, 1.6]) out.use(pergola).box(x, y - 0.3, z + d, 0.28, 3, 0.28);
  for (const d of [0, 1.6]) out.use(pergola).box(mid, y + 2.55, z + d, x1 - x0 + 1.2, 0.3, 0.14);
  if (out.lod === 0)
    for (let x = x0 - 0.4; x <= x1 + 0.4; x += 0.45) out.use(pergola).box(x, y + 2.85, z + 0.8, 0.09, 0.2, 2.6);
}

const residence = (id, slug, name, top, sill, n, court) =>
  site(id, slug, name, top + 1, (out, lod, base, ground) => {
    const { ring } = sites[id];
    sides(out, ring, (w, long, i, a, b) => {
      w.use(paint).wall(0, long, base - 0.8, top, []);
      const inner =
        Math.abs((a[1] + b[1]) / 2 - court.z) < 0.6 && long > 10 && Math.abs((a[0] + b[0]) / 2 - court.x) < 3;
      if (inner) courtEnd(w, long, base, top);
      else village(w, long, base, sill, n, top, i % 2);
    });
    eaves(out, ring, top, { over: 0.25, thick: 0.3, rise: 0.25, back: 0.6, cover: coal });
    out.use('roof.gravel').face(outward(ring).map(([x, z]) => [x, top + 0.05, z]));
    const y = ground(court.x, court.gate);
    pergolaAt(out, court.x - court.half + 1, court.x + court.half - 1, court.gate, y);
    if (lod === 0)
      for (const s of [-1, 1])
        out.use(iron).railing(
          [
            [court.x + s * (court.half - 0.8), y, court.gate],
            [court.x + s * 3.6, y, court.gate],
          ],
          1.3,
        );
  });
export const pinecrestHouse = residence(227325, 'pinecrest-house', 'Pinecrest House', 86, 74.1, 4, {
  x: -1731.4,
  z: 2227.7,
  half: 9.6,
  gate: 2242,
});
export const tamarackHouse = residence(227423, 'tamarack-house', 'Tamarack House', 83.7, 74.8, 3, {
  x: -1652.6,
  z: 2222,
  half: 6,
  gate: 2234,
});

const teal = look('wood.painted', [86, 122, 122], 0.2);
const stucco = look('paint.matt', [218, 206, 176], 0.25);
const red = look('brick.painted', [156, 58, 44], 0.2);
const roofing = look('roof.shingle', [140, 106, 80], 0.2);
const trim = look('wood.painted', [46, 58, 58], 0.1);
const green = look('steel.painted', [44, 92, 76], 0.1);
const stair = look('concrete', [168, 164, 154], 0.35);
const steel = look('steel.brushed', [196, 200, 202], 0.1);
const pane2 = { tint: [92, 112, 118], mirror: 0.3, room: 'home' };

function fan(w, x, y, r, z, half = 0) {
  const from = half > 0 ? 0 : 0;
  const arc = (a0, a1, q, d, c) => {
    const n = w.lod ? 5 : 9;
    const p = Array.from({ length: n + 1 }, (_, i) => a0 + ((a1 - a0) * i) / n);
    w.use(c).face([[x, y, d], ...p.map((t) => [x + Math.cos(t) * q, y + Math.sin(t) * q, d])]);
  };
  const [a0, a1] = half < 0 ? [Math.PI / 2, Math.PI] : half > 0 ? [0, Math.PI / 2] : [from, Math.PI];
  arc(a0, a1, r + 0.12, z, trim);
  arc(a0, a1, r, z + 0.02, look('paint.gloss', [78, 92, 98], 0));
}

function house2(out, x0, x1, z0, z1, base, eave, ridge, kind, south) {
  const ring = box(x0, x1, Math.min(z0, z1), Math.max(z0, z1));
  const cover = kind % 2 ? stucco : teal;
  const long = x1 - x0;
  sides(out, ring, (w, l, i, a, b) => {
    const front = Math.abs(a[1] - z0) < 0.1 && Math.abs(b[1] - z0) < 0.1;
    const back = Math.abs(a[1] - z1) < 0.1 && Math.abs(b[1] - z1) < 0.1;
    if (back) return;
    w.use(cover).wall(0, l, base - 0.6, eave, []);
    flat(w, red, 0, l, base - 0.6, base + (kind % 3 ? 1.9 : 4.4), 0.05);
    const dress = { frame: trim, glass: pane2, m: 2, trim, edge: 0.1 };
    if (!front) {
      lights(w, [l * 0.35], 0.8, [[base + 3, base + 4.6]], dress);
      return;
    }
    const m = l / 2;
    gable(w, 0, l, eave, ridge, { z0: 0, z1: -Math.abs(z1 - z0), over: 0.7, front: cover, cover: roofing, trim });
    lights(w, [m - 1.5, m + 1.4], 1.5, [[base + 0.3, base + 1.4]], { ...dress, n: 2, m: 1 });
    lights(
      w,
      kind % 2 ? [m - 1.7, m + 1.6] : [m - 1.9, m, m + 1.9],
      1.35,
      [
        [base + 2.9, base + 4.5],
        [base + 5.8, base + 7.3],
      ],
      { ...dress, n: 2 },
    );
    if (w.lod === 2) return;
    if (kind % 2) {
      if (kind === 3) fan(w, m, base + 8.5, 0.85, 0.08);
      else {
        fan(w, m - 0.25, base + 8.5, 1.5, 0.08, -1);
        fan(w, m + 0.25, base + 8.5, 1.5, 0.08, 1);
      }
    } else lights(w, [m - 0.8, m + 0.8], 1, [[base + 8.4, base + 9.6]], { ...dress });
    slope(
      w,
      roofing,
      [
        [-0.4, base + 4.9, 1],
        [l + 0.4, base + 4.9, 1],
        [l + 0.4, base + 5.5, 0],
        [-0.4, base + 5.5, 0],
      ],
      { under: trim },
    );
  });
}

function row(out, lod, base, { x0, x1, front, back, zf, zb, z0, z1, eave, ridge }) {
  const body = box(x0, x1, z0, z1);
  sides(out, body, (w, l) => {
    w.use(teal).wall(0, l, base - 0.6, eave - 0.4, []);
    flat(w, red, 0, l, base - 0.6, base + 1.9, 0.05);
  });
  const mid = (z0 + z1) / 2;
  for (const z of [z0, z1])
    slope(
      out,
      roofing,
      [
        [x0 - 0.4, eave - 0.8, z + Math.sign(z - mid) * 0.6],
        [x1 + 0.4, eave - 0.8, z + Math.sign(z - mid) * 0.6],
        [x1 + 0.4, ridge - 0.3, mid],
        [x0 - 0.4, ridge - 0.3, mid],
      ],
      { under: trim },
    );
  for (const [x, s] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const t = [
      [x, eave - 0.4, z0],
      [x, eave - 0.4, z1],
      [x, ridge - 0.4, mid],
    ];
    out.use(teal).face(s > 0 ? [t[1], t[0], t[2]] : t);
  }
  front.forEach(([a, b, kind, dy = 0]) => house2(out, a, b, zf, mid, base, eave + dy, ridge + dy, kind, true));
  back.forEach(([a, b, kind]) => house2(out, a, b, zb, mid, base, eave - 0.4, ridge - 0.5, kind, false));
  if (lod === 2) return;
  const dir = Math.sign(zf - mid);
  front.slice(1).forEach(([a], k) => {
    const x = (front[k][1] + a) / 2;
    if (Math.abs(front[k][1] - a) < 3) return;
    const wide = Math.min(3, Math.abs(front[k][1] - a) - 1);
    const at = (d) => (dir > 0 ? z1 : z0) + dir * d;
    out.use(stair).box(x, base - 0.5, at(2.4), wide + 0.6, 2.6, 4.8);
    for (let i = 0; i < 7; i++) out.use(stair).box(x, base - 0.5, at(5 + i * 0.32), wide, 2.35 - i * 0.29, 0.32);
    const w = out.at(x, 0, at(0), dir > 0 ? 0 : Math.PI);
    flat(w, green, -0.6, 0.6, base + 2.1, base + 4.3, 0.1);
    slope(
      w,
      roofing,
      [
        [-wide / 2 - 0.8, base + 5, 3],
        [wide / 2 + 0.8, base + 5, 3],
        [wide / 2 + 0.8, base + 6.2, 0],
        [-wide / 2 - 0.8, base + 6.2, 0],
      ],
      { under: trim },
    );
    for (const s of [-1, 1]) {
      w.use(trim).box((s * (wide + 1)) / 2, base + 2, 2.8, 0.18, 3, 0.18);
      if (lod === 0)
        w.use(green).railing(
          [
            [(s * wide) / 2, base + 2.1, 0.6],
            [(s * wide) / 2, base + 2.1, 4.8],
            [(s * wide) / 2, base + 0.1, 7],
          ],
          0.95,
        );
    }
  });
  out.use(steel).tube(
    [
      [(x0 + x1) / 2 - 4, base + 2, zf - dir * 5.4],
      [(x0 + x1) / 2 - 4, ridge + 1.3, zf - dir * 5.4],
    ],
    0.32,
    10,
  );
}

export const aspenHouse = site(227428, 'aspen-house', 'Aspen House', 84.5, (out, lod, base) =>
  row(out, lod, base, {
    x0: -1683.5,
    x1: -1616.8,
    z0: 2262.8,
    z1: 2274,
    zf: 2285,
    zb: 2259.3,
    eave: base + 7.9,
    ridge: base + 11,
    front: [
      [-1678.3, -1671.2, 0],
      [-1669.8, -1664.1, 3, -0.4],
      [-1657.3, -1651.3, 1, 0.5],
      [-1649.8, -1643.1, 2],
      [-1636.2, -1629, 1, -0.2],
      [-1627.5, -1621.7, 5, 0.6],
    ],
    back: [
      [-1680.3, -1673, 1],
      [-1669.5, -1662.5, 2],
      [-1659, -1652, 1],
      [-1648.5, -1641.4, 2],
      [-1637.8, -1630.8, 1],
      [-1627.2, -1620.3, 2],
    ],
  }),
);
export const mapleHouse = site(227431, 'maple-house', 'Maple House', 85, (out, lod, base) =>
  row(out, lod, base, {
    x0: -1722.8,
    x1: -1658.8,
    z0: 2324.8,
    z1: 2335.1,
    zf: 2313.8,
    zb: 2339,
    eave: base + 7.7,
    ridge: base + 10.8,
    front: [
      [-1717.8, -1711.9, 0],
      [-1710.6, -1703.5, 1],
      [-1696.3, -1691, 3, -0.4],
      [-1689.4, -1682.3, 2],
      [-1675.5, -1668.5, 1, 0.3],
      [-1667.1, -1661.2, 0],
    ],
    back: [
      [-1719.4, -1712.4, 1],
      [-1709.1, -1701.9, 2],
      [-1698, -1691.4, 1],
      [-1687.7, -1680.7, 2],
      [-1677.3, -1670.4, 1],
      [-1666.4, -1659.5, 2],
    ],
  }),
);

const olive = look('wood.painted', [112, 108, 92], 0.15);
const ochre = look('wood.painted', [186, 150, 92], 0.15);
const tan = look('wood.painted', [178, 168, 146], 0.15);
const brick = look('brick.red', [150, 66, 50], 0.15);
const ash = look('roof.shingle', [92, 92, 94], 0.15);

const terrace = (id, slug, name, eave, ridge) =>
  site(id, slug, name, ridge + 1, (out, lod, base) => {
    const { ring } = sites[id];
    const xs = ring.map((p) => p[0]);
    const body = box(Math.min(...xs) + 2.7, Math.max(...xs) - 2.4, 2368.7, 2387);
    sides(out, body, (w, long, i, a, b) => {
      const street = a[1] > 2386 && b[1] > 2386;
      const lane = a[1] < 2370 && b[1] < 2370;
      w.use(olive).wall(0, long, base - 0.6, eave, []);
      flat(w, tan, 0, long, base + 1.4, base + 4.4, 0.03);
      flat(w, look('concrete', [150, 148, 142], 0.3), 0, long, base - 0.6, base + 1.2, 0.05);
      const rows = [
        [base + 2.1, base + 3.8],
        [base + 5.1, base + 6.7],
      ];
      if (eave - base > 9.5) rows.push([base + 7.9, base + 9.3]);
      const dress = { frame: sash, glass: room, m: 2, trim: sash, edge: 0.12 };
      const n = Math.round(long / 9.3);
      if (!street && !lane) {
        lights(w, bays(1, long - 1, 4.5), 1.2, rows, dress);
        const y = eave;
        w.use(olive).face([
          [0, y, 0],
          [long, y, 0],
          [long / 2, ridge, 0],
        ]);
        return;
      }
      even(0, long, n).forEach((x, k) => {
        const tone = k % 2 ? ochre : olive;
        if (street) {
          w.use(tone).box(x, base - 0.4, 0.75, 5, eave - base + 0.4, 1.5, ['back', 'bottom']);
          gable(w, x - 2.5, x + 2.5, eave - 0.2, eave + 2, {
            z0: 1.5,
            z1: -5,
            over: 0.55,
            front: olive,
            cover: ash,
            trim: sash,
          });
          flat(w, sash, x - 2.5, x + 2.5, base + 4.4, base + 4.7, 1.53);
          lights(w, [x - 1.15, x + 1.15], 1.6, rows, { ...dress, n: 2, z: 1.58 });
          if (lod < 2)
            for (const s of [-1, 1])
              flat(w, sash, x + s * 2.42 - 0.08, x + s * 2.42 + 0.08, base + 1.2, eave - 0.2, 1.53);
        } else lights(w, [x - 2.4, x + 1.2], 1.4, rows, dress);
        const d = x + long / n / 2;
        if (street && k < n - 1 && lod < 2) {
          for (const s of [-1, 1]) {
            flat(
              w,
              look('paint.gloss', [120, 40, 34], 0.1),
              d + s * 0.9 - 0.5,
              d + s * 0.9 + 0.5,
              base + 1.6,
              base + 3.7,
              0.08,
            );
            w.use(brick).box(d + s * 1.75, base - 0.4, 1.5, 0.5, 2.9, 2.4, ['back']);
            w.use(sash).box(d + s * 1.75, base + 2.5, 2.4, 0.22, 1.6, 0.22);
          }
          w.use(stair).box(d, base - 0.4, 1, 3, 2, 2, ['back']);
          for (let i = 0; i < 6; i++)
            w.use(stair).box(d, base - 0.4, 2.15 + i * 0.3, 2.8, 1.75 - i * 0.29, 0.3, ['back']);
          lights(w, [d - 1, d + 1], 1.1, rows.slice(1), dress);
          slope(
            w,
            ash,
            [
              [d - 2.2, base + 4.1, 2.9],
              [d + 2.2, base + 4.1, 2.9],
              [d + 2.2, base + 4.9, 0],
              [d - 2.2, base + 4.9, 0],
            ],
            { under: sash },
          );
        }
      });
    });
    const [x0, x1] = [Math.min(...body.map((p) => p[0])), Math.max(...body.map((p) => p[0]))];
    const mid = 2377.8;
    for (const [z, d] of [
      [2368.7, -0.7],
      [2387, 0.7],
    ]) {
      const y = eave - ((ridge - eave) * 0.7) / 9.1;
      slope(
        out,
        ash,
        [
          [x0 - 0.5, y, z + d],
          [x1 + 0.5, y, z + d],
          [x1 + 0.5, ridge, mid],
          [x0 - 0.5, ridge, mid],
        ],
        { under: sash },
      );
    }
  });
export const gradBlockOne = terrace(227321, 'graduate-residence-1', 'Graduate Residence Block 1', 83.6, 87.4);
export const gradBlockTwo = terrace(227433, 'graduate-residence-2', 'Graduate Residence Block 2', 83.4, 87);
