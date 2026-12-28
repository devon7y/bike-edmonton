// @ts-nocheck

import { soffit } from '../uofa/south-kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { black, cast, char, door, flat, front, glaze, look, mass, night, piece, silver, words } from './kit.ts';

const PLAN = [
  [-9061, 2501.5],
  [-9064.5, 2555],
  [-9041.5, 2556.5],
  [-9039.3, 2527],
  [-9000, 2529.8],
  [-8998.3, 2505.5],
];
const bars = look('steel.brushed', [186, 196, 206]);

const curve = (r, n) =>
  PLAN.flatMap((p, i) => {
    const [a, b] = [PLAN[(i + PLAN.length - 1) % PLAN.length], PLAN[(i + 1) % PLAN.length]];
    const to = (q) => {
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      return [p[0] + ((q[0] - p[0]) * r) / d, p[1] + ((q[1] - p[1]) * r) / d];
    };
    const [s, t] = [to(a), to(b)];
    return Array.from({ length: n + 1 }, (_, k) => {
      const u = k / n;
      return [0, 1].map(
        (c) =>
          s[c] * (1 - u) ** 2 +
          p[c] * (2 * u * (1 - u) * 0.82 + 0) +
          t[c] * u ** 2 +
          ((s[c] + t[c]) / 2) * 2 * u * (1 - u) * 0.18,
      );
    });
  });

export const hotel = piece({
  id: 'hotel',
  name: 'Fantasyland Hotel',
  at: [-9036, 2524],
  radius: 48,
  height: 52,
  stops: [[101, 107]],
  build(out, lod) {
    const ring = curve(6, lod === 0 ? 5 : lod === 1 ? 3 : 1);
    ring.forEach((a, i) =>
      run(out, a, ring[(i + 1) % ring.length], (wall, long) => {
        const n = Math.max(1, Math.round(long / 1.5));
        const row = (y0, y1, glass) => {
          for (let k = 0; k < n; k += 4) {
            const [p, q] = [(long * k) / n, (long * Math.min(n, k + 4)) / n];
            glaze(
              wall,
              [
                [p, y0, 0],
                [q, y0, 0],
                [q, y1, 0],
                [p, y1, 0],
              ],
              { n: Math.min(4, n - k), m: 1, frame: bars, glass },
            );
          }
        };
        const indigo = { tint: [30, 36, 92], mirror: 0.35, room: 'none' };
        row(86.2, 89, indigo);
        for (let f = 0; f < 10; f++) {
          const y = 89 + f * 3.2;
          if (lod === 2) row(y, y + 3.2, { tint: [58, 84, 160], mirror: 0.4, room: 'none' });
          else {
            row(y, y + 2.15, { tint: [92, 132, 200], mirror: 0.45, room: lod ? 'none' : 'office', blinds: 0.4 });
            row(y + 2.15, y + 3.2, indigo);
          }
        }
        flat(wall, look('panel.metal', [38, 44, 96]), 0, long, 121, 121.9, 0);
      }),
    );
    lid(out, ring, 121.5, look('roof.gravel', [246, 246, 246]));
    if (lod === 2) return;
    soffit(out.use(black), ring, 86.2);
    const round = Array.from({ length: 20 }, (_, i) => [
      -9043 + Math.cos((i * Math.PI) / 10) * 9.8,
      2515 + Math.sin((i * Math.PI) / 10) * 9.8,
    ]);
    mass(out, round, 121.4, 125.8, char, { cover: look('roof.gravel', [246, 246, 246]), lip: 1.2 });
    for (const [x, z, w, d, h] of [
      [-9014, 2517, 7, 5, 2.6],
      [-9022, 2511, 5, 3, 2],
      [-9053, 2542, 5, 4, 2.4],
      [-9051, 2531, 8, 2, 1.8],
      [-9007, 2522, 5, 4, 2.2],
    ])
      out.use(silver).box(x, 121.4, z, w, h, d, ['bottom']);
    for (const [a, b] of [
      [
        [-9050, 2528],
        [-9036, 2529],
      ],
      [
        [-9030, 2529],
        [-9030, 2510],
      ],
      [
        [-9034, 2504.5],
        [-9050, 2503.5],
      ],
    ])
      run(out, a, b, (wall, long) => {
        wall.use(black).box(long / 2, 121.4, -0.4, long, 4.2, 0.4);
        words(wall, long / 2, 123.7, -0.18, long * 0.72, 2.1, 'HOTEL', [236, 238, 240]);
      });
    run(out, [-9061, 2549.5], [-9044.5, 2550.5], (wall, long) => {
      wall.use(cast).wall(0, long, 74, 86.2, []);
      front(wall, 0.4, long - 0.4, 75.4, 84.8, { bay: 1.7, rows: 4, glass: door });
      for (const x of [2, long - 2])
        wall.use(look('paint.matt', [34, 36, 52])).tube(
          [
            [x, 74.6, 4],
            [x, 86.2, 4],
          ],
          0.45,
          12,
        );
    });
    run(out, [-9063, 2527], [-9061.4, 2549.5], (wall, long) => wall.use(cast).wall(0, long, 74, 86.2, []));
    run(out, [-9044.4, 2550.5], [-9042.2, 2528], (wall, long) => {
      wall.use(cast).wall(0, long, 74, 86.2, []);
      front(wall, 0.5, 9, 75.4, 82.8, { rows: 3, glass: night });
    });
    run(out, [-9058, 2566.5], [-9045.6, 2553], (wall, long) =>
      wall.use(silver).box(long / 2, 86.3, -3.4, long, 0.35, 6),
    );
  },
});

export const hotelSign = (out, ground) => {
  const [x, z] = [-9046.5, 2647.5];
  const y = ground(x, z);
  const f = out.at(x, 0, z, Math.PI / 2 - 0.28);
  const navy = look('steel.painted', [34, 38, 96]);
  for (const s of [-1, 1]) f.use(navy).box(s * 2.6, y - 0.2, 0, 0.6, 9.6, 0.6);
  if (out.lod === 2) return;
  for (const t of [0, Math.PI]) {
    const w = f.at(0, 0, 0, t);
    w.use(navy).box(0, y + 7.2, 0.2, 5, 2.2, 0.24);
    words(w, 0, y + 8.7, 0.33, 4.2, 0.75, 'Fantasyland', [244, 236, 214], 'script');
    words(w, 0, y + 7.75, 0.33, 2.2, 0.75, 'Hotel', [244, 236, 214], 'script');
    w.use(look('paint.gloss', [178, 60, 92])).box(0, y + 6.1, 0.2, 5, 0.9, 0.2);
    words(w, 0, y + 6.55, 0.31, 4.2, 0.5, '1-800-RESERVE');
    w.use(look('paint.gloss', [54, 122, 190])).box(0, y + 4.1, 0.2, 5, 1.8, 0.2);
    words(w, 0, y + 5.4, 0.31, 3.9, 0.5, 'CONFERENCE');
    words(w, 0, y + 4.65, 0.31, 3.6, 0.5, 'FACILITIES');
    w.use(look('plastic', [46, 40, 42])).box(0, y + 1.6, 0.2, 5, 2.2, 0.2);
  }
  out.stop([
    [x - 0.4, z - 2.9],
    [x + 0.4, z - 2.9],
    [x + 0.4, z + 2.9],
    [x - 0.4, z + 2.9],
    [x - 0.4, z - 2.9],
  ]);
};
