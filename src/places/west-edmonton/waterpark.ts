// @ts-nocheck

import { run } from '../uofa/facade.ts';
import { arch, plate } from '../lrt/kit.ts';
import { RING } from './outline.ts';
import { cast, flat, glaze, joints, look, piece, sidesOf, white, words, yellow } from './kit.ts';

const stone = look('stucco', [158, 142, 120], 0.35);
const gold = look('panel.metal', [186, 156, 98], 0.3);
const cream = look('panel.metal', [226, 212, 182], 0.2);
const blue = look('panel.metal', [24, 112, 204], 0.15);
const deep = look('paint.gloss', [22, 84, 176]);
const aqua = look('paint.gloss', [58, 176, 214]);
const smoke = { tint: [62, 72, 78], mirror: 0.4, room: 'none' };
const bars = look('steel.painted', [120, 116, 104]);
const [CX, CZ, TURN] = [-8940, 2560.6, 0.0666];
const TOP = 84.5;

const SECTION = [
  [-38.5, 94.3, 'gold'],
  [-33, 95.5, 'gold'],
  [-28, 98.5, 'glass'],
  [-22, 102, 'glass'],
  [-15.5, 104.7, 'glass'],
  [-9.5, 106.2, 'glass'],
  [-4.8, 107, 'gold'],
  [0, 107.3, 'gold'],
  [6.8, 106.9, 'glass'],
  [12, 105.8, 'glass'],
  [18, 103.9, 'glass'],
  [24, 101.2, 'glass'],
  [30.5, 97.4, 'gold'],
  [36.5, 94.3],
];
const [U0, U1] = [-62, 58];

function rim(off) {
  const [w, e, s, n, r] = [-98.2 + off, 100.2 - off, 42.2 - off, -44, 6.5];
  const bend = (cu, cv, from) =>
    Array.from({ length: 5 }, (_, i) => [
      cu + Math.cos(from - (i * Math.PI) / 8) * (r - off),
      cv + Math.sin(from - (i * Math.PI) / 8) * (r - off),
    ]);
  return [[w, -1], ...bend(-98.2 + r, 42.2 - r, Math.PI), ...bend(100.2 - r, 42.2 - r, Math.PI / 2), [e, n]].map(
    ([u, v]) => [Math.max(w, Math.min(e, u)), Math.min(s, v)],
  );
}

function shell(out) {
  const lift = (u, y) => y + Math.max(0, (y - 94.3) / 13) * u * 0.0045;
  const west = (v) => (v > -1 ? -92.7 : -92.7 + ((-1 - v) / 37.5) * 32);
  const strip = (u0, u1, at0, at1, pieces, skinOf) => {
    for (let i = 0; i + 1 < SECTION.length; i++) {
      const [[v0, , skin], [v1]] = [SECTION[i], SECTION[i + 1]];
      const n = out.lod === 2 ? 1 : pieces;
      for (let k = 0; k < n; k++) {
        const p = (t, j) => {
          const [a, b] = [
            typeof u0 === 'function' ? u0(SECTION[j][0]) : u0,
            typeof u1 === 'function' ? u1(SECTION[j][0]) : u1,
          ];
          const s = at0 + (at1 - at0) * t;
          return [a + (b - a) * t, 94.3 + (lift(a + (b - a) * t, SECTION[j][1]) - 94.3) * s, SECTION[j][0]];
        };
        const q = [p(k / n, i + 1), p((k + 1) / n, i + 1), p((k + 1) / n, i), p(k / n, i)];
        if (skinOf(skin, k, (v0 + v1) / 2) === 'glass') glaze(out, q, { n: 8, m: 4, frame: bars, glass: smoke });
        else out.use(gold).face(q);
      }
    }
  };
  strip(U0, U1, 1, 1, 10, (skin) => skin);
  const eye = (skin, k, v) => (out.lod < 2 && k === 1 && v > -16 && v < 27 ? 'glass' : 'gold');
  strip(west, U0, 0, 1, 3, eye);
  strip(U1, 94.7, 1, 0, 3, (skin, k, v) => (out.lod < 2 && k === 1 && v > -20 && v < 27 ? 'glass' : 'gold'));
  if (out.lod < 2)
    for (const u of [U0, U1])
      for (let i = 0; i + 1 < SECTION.length; i++) {
        const [[v0, y0], [v1, y1]] = [SECTION[i], SECTION[i + 1]];
        plate(out, white, [
          [u - 0.7, lift(u, y0) + 0.2, v0],
          [u + 0.7, lift(u, y0) + 0.2, v0],
          [u + 0.7, lift(u, y1) + 0.2, v1],
          [u - 0.7, lift(u, y1) + 0.2, v1],
        ]);
      }
  const round = arch(-3.2, 3.6, 107, 109.7, out.lod === 0 ? 8 : 4);
  for (let i = 0; i + 1 < round.length; i++) {
    const [[a, h], [b, k]] = [round[i], round[i + 1]];
    plate(out, cream, [
      [-59, h - 0.3, a],
      [55, h + 0.25, a],
      [55, k + 0.25, b],
      [-59, k - 0.3, b],
    ]);
  }
  for (const [u, d, s] of [
    [-59, -0.3, 1],
    [55, 0.25, -1],
  ]) {
    const f = round.map(([v, h]) => [u, h + d, v]);
    out.use(cream).face(s > 0 ? f : [...f].reverse());
  }
}

function waterpark(wall, x, y) {
  if (wall.lod === 2) return;
  words(wall, x + 2.2, y + 0.3, 0.12, 10.4, 2.3, 'Waterpark', [30, 104, 206]);
  const n = 14;
  const line = (t) => y - 1.45 + Math.sin(t * Math.PI * 2 + 0.5) * 0.45 + t * 0.5;
  for (let i = 0; i < n; i++) {
    const [s, t] = [i / n, (i + 1) / n];
    const [a, b] = [x - 7.6 + 15.4 * s, x - 7.6 + 15.4 * t];
    const [p, q] = [0.7 * (1 - s) + 0.12, 0.7 * (1 - t) + 0.12];
    wall.use(aqua).face([
      [a, line(s) - p, 0.12],
      [b, line(t) - q, 0.12],
      [b, line(t), 0.12],
      [a, line(s), 0.12],
    ]);
    wall.use(deep).face([
      [a, line(s) - p * 0.45, 0.16],
      [b, line(t) - q * 0.45, 0.16],
      [b, line(t) + 0.1, 0.16],
      [a, line(s) + 0.1, 0.16],
    ]);
  }
  const curl = (r, w, skin, z) => {
    for (let i = 0; i < 9; i++) {
      const [s, t] = [i / 9, (i + 1) / 9];
      const at = (k, d) => {
        const g = Math.PI * (1.05 - 1.35 * k);
        const rr = r - d * w * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * (1 - k)));
        return [x - 4.7 + Math.cos(g) * rr, y + 0.2 + Math.sin(g) * rr * 1.15, z];
      };
      wall.use(skin).face([at(s, 1), at(t, 1), at(t, 0), at(s, 0)]);
    }
  };
  curl(2, 1.2, deep, 0.18);
  curl(1.75, 0.6, aqua, 0.22);
}

export const waterpark_ = piece({
  id: 'waterpark',
  name: 'World Waterpark',
  at: [CX, CZ],
  radius: 112,
  height: 36,
  stops: [[107, 118]],
  build(out, lod, ground) {
    const f = out.at(CX, 0, CZ, TURN);
    shell(f);
    const profile =
      lod === 2
        ? [
            [0, TOP],
            [1.2, 91],
            [5.5, 94.3],
          ]
        : [
            [0, TOP],
            [0.35, 87.6],
            [1.3, 90.6],
            [3, 92.9],
            [5.5, 94.3],
          ];
    for (let j = 0; j + 1 < profile.length; j++) {
      const [low, high] = [rim(profile[j][0]), rim(profile[j + 1][0])];
      for (let i = 0; i + 1 < low.length; i++) {
        const long = Math.hypot(low[i + 1][0] - low[i][0], low[i + 1][1] - low[i][1]);
        const n = lod === 2 ? 1 : Math.max(1, Math.round(long / 8));
        const mix = (list, t) => [
          list[i][0] + (list[i + 1][0] - list[i][0]) * t,
          list[i][1] + (list[i + 1][1] - list[i][1]) * t,
        ];
        for (let k = 0; k < n; k++) {
          const [a, b, c, d] = [mix(low, k / n), mix(low, (k + 1) / n), mix(high, (k + 1) / n), mix(high, k / n)];
          const [y, z] = [profile[j][1], profile[j + 1][1]];
          glaze(
            f,
            [
              [a[0], y, a[1]],
              [b[0], y, b[1]],
              [c[0], z, c[1]],
              [d[0], z, d[1]],
            ],
            {
              n: Math.max(1, Math.round(long / n / 1.35)),
              m: 1,
              frame: look('steel.painted', [92, 88, 80]),
              glass: { tint: [46, 48, 50], mirror: 0.45, room: 'none' },
            },
          );
        }
      }
    }
    glaze(
      f,
      [
        [100, 87, -48.5],
        [-62, 87, -48.5],
        [-62, 94.3, -38.5],
        [100, 94.3, -38.5],
      ],
      { n: 8, m: 3, glass: { tint: [46, 48, 50], mirror: 0.45, room: 'none' } },
    );
    out.use(gold).face([
      [-9000.5, 86, 2518],
      [-9034, 86, 2553.5],
      [-9034, 94.3, 2553.5],
      [-9000.5, 94.3, 2518],
    ]);

    sidesOf(out, 108, 117, (wall, long, side) => {
      wall.use(cast).wall(0, long, 73.8, 76.1, []);
      wall.use(stone).wall(0, long, 76.1, TOP, []);
      if (long > 20) joints(wall, 0, long, 76.1, TOP, 2.1);
      if (lod < 2)
        wall.use(look('panel.metal', [110, 104, 92])).box(long / 2, TOP - 0.12, 0.06, long, 0.3, 0.24, ['back']);
      if (long < 20 || lod === 2) return;
      const east = side === 116;
      const to = east ? long - 3 : side === 113 ? long - 14 : long - 1;
      if (lod === 0)
        for (let x = east ? 21 : 1.6; x < to; x += 2.1)
          flat(wall, look('paint.matt', [42, 38, 34]), x, x + 1.35, 82.3, 82.8, 0.03);
    });
    const south = [RING[113], RING[114]];
    run(out, south[0], south[1], (wall, long) => {
      const at = (x) => (x - south[0][0]) / Math.cos(0.0753);
      for (const x of [-8985, -8958.5, -8932, -8905.5, -8879, -8852]) {
        const c = at(x);
        const ring = [
          [-1.6, 0],
          [-1.6, 1.5],
          [-1.1, 2.3],
          [-0.4, 2.6],
          [0.4, 2.6],
          [1.1, 2.3],
          [1.6, 1.5],
          [1.6, 0],
        ].map(([a, b]) => [c + a, b]);
        wall.use(cast).prism(ring, 73.6, 76.3, { top: false });
        wall.use(stone).prism(ring, 76.3, 83.1);
      }
      if (lod === 2) return;
      waterpark(wall, at(-8865.5), 79.6);
      wall.use(blue).box(at(-8856), 83, 0.35, 17, 1.05, 0.7, ['back']);
      const grey = look('steel.painted', [150, 140, 130]);
      for (const x of [-8936, -8932.9 - 6.4, -8995])
        for (let i = 0; i < 2; i++) wall.use(grey).box(at(x) + i * 2.9, 75.3, 0.05, 2.7, 2.7, 0.12, ['back', 'bottom']);
      if (lod === 0)
        for (const [x, y] of [
          [-8944, 80.6],
          [-8970, 80.6],
          [-8918, 80.6],
        ])
          wall.use(char_).box(at(x), y, 0.5, 0.9, 0.6, 0.9, ['back']);
      const [a, b] = [south[0], south[1]];
      for (let i = 0; i < 24; i++) {
        const s = [i / 24, (i + 1) / 24].map((t) => t * (long + 3));
        const y = s.map((x) => ground(a[0] + ((b[0] - a[0]) * x) / long, a[1] + ((b[1] - a[1]) * x) / long + 4.2));
        wall.use(yellow).face([
          [s[0], y[0] - 0.2, 4.2],
          [s[1], y[1] - 0.2, 4.2],
          [s[1], y[1] + 0.16, 4.2],
          [s[0], y[0] + 0.16, 4.2],
        ]);
        wall.use(yellow).face([
          [s[0], y[0] + 0.16, 4.2],
          [s[1], y[1] + 0.16, 4.2],
          [s[1], y[1] + 0.16, 3.95],
          [s[0], y[0] + 0.16, 3.95],
        ]);
        wall.use(look('stucco', [168, 162, 150], 0.4)).face([
          [s[0], y[0] + 0.15, 3.95],
          [s[1], y[1] + 0.15, 3.95],
          [s[1], y[1] + 0.2, 0],
          [s[0], y[0] + 0.2, 0],
        ]);
        if (lod === 0 && i % 3)
          for (let k = 0; k < 4; k++) {
            const x = s[0] + 0.8 + k * 1.6 + ((i * 7 + k * 5) % 5) * 0.12;
            wall
              .use(look('concrete', [150 + ((i + k) % 3) * 14, 134, 118], 0.5))
              .dome(x, y[0] + 0.1, 0.9 + ((i * 3 + k) % 4) * 0.2, 0.32 + ((i + k * 2) % 3) * 0.1, 0.36, { sides: 6 });
          }
      }
    });
    run(out, RING[116], RING[117], (wall, long) => {
      waterpark(wall, 11.5, 79.8);
      if (lod === 2) return;
      wall.use(blue).box(9, 83, 0.35, 20, 1.05, 0.7, ['back']);
      for (const x of [long - 14, long - 22])
        wall.use(look('steel.painted', [150, 140, 130])).box(x, 75.6, 0.05, 2.4, 2.6, 0.12, ['back', 'bottom']);
    });
    sidesOf(
      out,
      114,
      116,
      (wall, long) => lod < 2 && wall.use(blue).box(long / 2, 83, 0.35, long + 0.5, 1.05, 0.7, ['back']),
    );
  },
});
const char_ = look('steel.painted', [90, 86, 80]);
