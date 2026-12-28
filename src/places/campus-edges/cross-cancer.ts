// @ts-nocheck
import { band, house } from '../uofa/kit.ts';
import { bays, box, drum, flat, glazed, lights, look, mass, site, slope } from './kit.ts';

const brick = look('brick.red', [160, 100, 74], 0.25);
const cream = look('paint.matt', [226, 212, 178], 0.2);
const cap = look('paint.matt', [238, 232, 214], 0.15);
const strip = look('panel.metal', [226, 223, 212], 0.15);
const metal = look('panel.metal', [214, 206, 180], 0.2);
const patch = look('brick.brown', [138, 92, 70], 0.2);
const navy = look('paint.matt', [38, 34, 74], 0.05);
const pale = look('paint.gloss', [232, 234, 230], 0.1);
const aqua = { tint: [120, 176, 170], mirror: 0.3, room: 'office' };
const smoke = { tint: [52, 62, 76], mirror: 0.45, room: 'office' };
const plain = { tint: [130, 146, 152], mirror: 0.3, room: 'office' };
const frame = look('steel.painted', [232, 226, 206], 0.1);

const yaw = (15.4 * Math.PI) / 180;
const words = (w, x, y, wide, high, text, ink = [238, 236, 240]) =>
  w.lod < 2 && w.sign(x, y, 0.16, wide, high, { text, letters: 'sans', board: null, ink });

function banner(w, x0, lines) {
  flat(w, navy, x0, x0 + 4.7, 80.2, 91, 0.1);
  if (w.lod < 2) {
    for (const [i, colour] of [
      [238, 130, 186],
      [120, 160, 226],
      [238, 130, 186],
      [120, 160, 226],
      [238, 130, 186],
    ].entries()) {
      const a = Math.PI + (i * Math.PI) / 8;
      const b = a + Math.PI / 11;
      const p = (t, r) => [x0 + 4.6 + Math.cos(t) * r, 90.9 + Math.sin(t) * r, 0.13];
      w.use(look('paint.matt', colour, 0)).face([p(a, 0.9), p(a, 2.1), p(b, 2.1), p(b, 0.9)].reverse());
    }
    lines.forEach((t, i) => words(w, x0 + 2.1, 87.3 - i * 1.15, 3.3, 0.72, t, i > 3 ? [244, 168, 206] : undefined));
    words(w, x0 + 2.35, 81, 2.4, 0.4, 'ALBERTA CANCER FOUNDATION');
  }
}

export const crossCancer = site(
  88817,
  'cross-cancer',
  'Cross Cancer Institute',
  97,
  (world, lod, base, ground) => {
    const out = world.at(-2695.7, 0, 2970.1, -0 + yaw);
    const west = box(0, 26.6, -100.2, 0);
    mass(
      out,
      west,
      70,
      92.4,
      brick,
      (w, long, i, a, b) => {
        band(w, 0, long, 91.4, 93.2, 0.18);
        flat(w, cap, 0, long, 91.5, 93.1, 0.2);
        if (a[1] === 0 && b[1] === 0) {
          flat(w, cream, 0, long, 70, 79.6, 0.06);
          const n = lod === 2 ? 4 : 11;
          const p = (k) => {
            const t = k / n;
            return [7 + 12.6 * t, Math.sin(Math.PI * t) * 1.9 + 0.25];
          };
          for (let k = 0; k < n; k++) {
            const [[x0, z0], [x1, z1]] = [p(k), p(k + 1)];
            const f = w.at(x0, 0, z0, Math.atan2(z1 - z0, x1 - x0));
            const l = Math.hypot(x1 - x0, z1 - z0);
            if (lod === 2) flat(f, look('paint.matt', [70, 76, 88], 0), 0, l, 77.5, 90.9, 0);
            else glazed(f, 0, l, 77.5, 90.9, 1.2, 1.35, { frame, glass: smoke, deep: 0.12 });
            flat(f, cap, 0, l, 90.9, 93.2, 0.12);
            w.use(cap).face([
              [x0, 93.2, z0 + 0.12],
              [x1, 93.2, z1 + 0.12],
              [x1, 93.2, -0.4],
              [x0, 93.2, -0.4],
            ]);
          }
          banner(w, 1.3, ['More', 'clinical trials.', 'More', 'innovation.', 'More hope.']);
          banner(w, 20.6, ['More', 'research.', 'More', 'discoveries.', 'More hope.']);
          if (lod < 2) for (const x of [1.1, 22.9]) glazed(w, x, x + 2.7, 71, 78.6, 0.9, 1.25, { frame, glass: aqua });
          lights(w, [6, 9, 17.5, 20.6], 2, [[71, 74.6]], { frame, glass: aqua, n: 3, m: 4, trim: patch, edge: 0.3 });
          flat(w, pale, 11, 15.6, 70.6, 74, 0.08);
          lights(w, [12.2, 14.4], 2, [[70.7, 73.8]], { frame, glass: aqua, n: 2, m: 2, z: 0.1 });
          return;
        }
        if (long > 60) {
          const xs = bays(1, long - 1, 6.5);
          const levels = [76.4, 79.4, 82.4, 85.4, 88.4];
          flat(w, cream, 0, long, 70, 75.2, 0.05);
          for (const x of xs) flat(w, strip, x - 1.7, x + 1.7, 75.2, 91.5, 0.08);
          const pairs = xs.flatMap((x) => [x - 0.75, x + 0.75]);
          if (lod === 2) for (const x of xs) lights(w, [x], 1.5, [[76.4, 90.3]], {});
          else
            lights(
              w,
              pairs,
              1.05,
              levels.map((y) => [y, y + 1.9]),
              { frame, glass: plain, m: 2, z: 0.11 },
            );
          if (lod === 0)
            for (const x of xs)
              for (const s of [-1.7, 1.7])
                w.use(strip).box(x + s, 75.2, 0.14, 0.18, 16.3, 0.28, ['back', 'bottom', 'top']);
        } else
          lights(
            w,
            bays(2, long - 2, 5),
            1.4,
            [76.4, 79.4, 82.4, 85.4, 88.4].map((y) => [y, y + 1.9]),
            { frame, glass: plain },
          );
      },
      { parapet: 0.8 },
    );
    house(out, box(10.5, 20, -84, -70), 92.4, 95.8, brick);
    house(out, box(26.8, 35, -74, -62), 92.4, 95.6, brick);
    if (lod < 2) house(out, box(4, 9, -35, -27), 92.4, 94.6, brick);
    if (lod < 2) for (let i = 0; i < 4; i++) drum(out, 11 + i * 2.6, -40, 0.55, 92.4, 94.6, pale, 8);

    mass(
      out,
      box(26.6, 106.8, -97, -60),
      70,
      92.4,
      brick,
      (w, long, i, a, b) => {
        flat(w, cap, 0, long, 91.7, 93.1, 0.12);
        band(w, 0, long, 92.7, 93.15, 0.25);
        if (long < 5) return;
        const xs = bays(2, long - 1, 3.05);
        if (lod < 2) for (const x of xs) flat(w, cream, x - 0.42, x + 0.42, 89.9, 90.75, 0.05);
        lights(
          w,
          xs,
          1.25,
          [
            [87.2, 88.8],
            [82.7, 84.2],
          ],
          { frame, glass: plain, trim: cream, edge: 0.2 },
        );
        flat(w, cream, 0, long, 79.4, 81.4, 0.05);
        lights(w, xs, 1.1, [[79.8, 81]], { frame, glass: plain });
      },
      { parapet: 0.7 },
    );
    house(out, box(62, 76, -78, -65), 92.4, 95.4, brick);
    if (lod < 2)
      for (let i = 0; i < 9; i++) {
        drum(out, 38 + i * 2.7, -70, 0.75, 92.4, 95.4, pale, 10);
        if (lod === 0) drum(out, 38 + i * 2.7, -70, 0.9, 95, 95.25, pale, 10);
      }

    const low = (ring, top, y0 = 70) =>
      mass(
        out,
        ring,
        y0,
        top,
        brick,
        (w, long) => {
          flat(w, cream, 0, long, top - 0.9, top + 0.75, 0.08);
          if (long < 4) return;
          const xs = bays(1, long - 1, 5.6);
          lights(w, xs, 2.9, [[top - 2.9, top - 1.05]], { frame, glass: aqua, n: 4, m: 2, trim: cream, edge: 0.12 });
          if (lod < 2) for (const x of xs.slice(1)) flat(w, patch, x - 3.2, x - 2.4, top - 0.6, top + 0.2, 0.1);
        },
        { parapet: 0.8 },
      );
    low(box(44.2, 84, -118, -97), 76.6);
    low(box(26.6, 107, -60, -6), 76.6);
    low(
      [
        [-14.8, -90.2],
        [0, -90.2],
        [0, -47],
        [-4, -47],
        [-4, -70],
        [-14.8, -70],
      ],
      76.6,
    );
    low(
      [
        [-21.3, -46],
        [0, -46],
        [0, -3],
        [-13, -3],
        [-21.3, -14],
      ],
      76.6,
    );
    const deck = box(26.6, 107, -6, 7.1);
    mass(
      out,
      deck,
      69.5,
      73.3,
      brick,
      (w, long) => {
        flat(w, cream, 0, long, 73, 74, 0.08);
        if (lod < 2 && long > 20)
          for (const x of bays(0, long, 5.5)) flat(w, cream, x - 0.5, x + 0.5, 71.4, 72.4, 0.05);
      },
      { parapet: 0.7 },
    );
    if (lod < 2)
      for (const x of [33, 42, 54, 63, 78, 90]) {
        out.use(cream).box(x, 73.3, 1.5, 5.6, 0.5, 7);
        const t = [x, 74.9, -4.2];
        const q = [
          [x - 1.2, 73.8, -3],
          [x + 1.2, 73.8, -3],
          [x + 1.2, 73.8, -5.4],
          [x - 1.2, 73.8, -5.4],
        ];
        if (lod === 0)
          q.forEach((p, i) => out.use(look('paint.gloss', [150, 186, 190], 0)).face([p, q[(i + 1) % 4], t]));
      }
    if (lod < 2)
      for (let i = 0; i < 5; i++)
        out.use(pale).lathe(
          52 + i * 1.9 + (i > 1 ? 1.4 : 0),
          76.6,
          -40,
          [
            [0.6, 0],
            [0.35, 0.9],
            [0.35, 2.6],
            [0.6, 2.9],
            [0, 3],
          ],
          8,
        );

    const [px, pz, pr] = [-19.8, -6.6, 8.9];
    const n = lod === 2 ? 6 : 16;
    for (let k = 0; k < n; k++) {
      const p = (i) => {
        const t = (-i * 2 * Math.PI) / n;
        return [px + pr * Math.cos(t), pz + pr * Math.sin(t)];
      };
      const [a, b] = [p(k + 1), p(k)];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      w.use(k % 2 ? brick : cream).wall(0, l, 69.5, 78.2, []);
      flat(w, cream, 0, l, 75.4, 78.2, 0.04);
      flat(w, brick, 0, l, 69.5, 71.8, 0.04);
      if (k % 2 === 0) lights(w, [l / 2], l - 0.2, [[71.8, 75.3]], { frame, glass: aqua, n: 4, m: 3, z: 0.08 });
      else flat(w, brick, 0.4, l - 0.4, 69.5, 78, 0.12);
      band(w, 0, l, 77.8, 78.3, 0.4);
      slope(
        out,
        metal,
        [
          [a[0] + (a[0] - px) * 0.05, 78.3, a[1] + (a[1] - pz) * 0.05],
          [b[0] + (b[0] - px) * 0.05, 78.3, b[1] + (b[1] - pz) * 0.05],
          [px, 81, pz],
        ],
        { under: cap },
      );
    }
    if (lod < 2)
      out.use(pale).lathe(
        px,
        81,
        pz,
        [
          [0.12, -0.2],
          [0.09, 1.6],
          [0, 2.4],
        ],
        6,
      );

    const m = lod === 2 ? 6 : 20;
    const [cx, cz, cr] = [13.5, 0, 10.7];
    const q = (i, y) => [cx - cr * Math.cos((Math.PI * i) / m), y, cz + cr * Math.sin((Math.PI * i) / m)];
    for (let i = 0; i < m; i++) {
      out.use(cap).face([q(i, 75.6), q(i + 1, 75.6), q(i + 1, 77.5), q(i, 77.5)]);
      out.use('roof.gravel').face([q(i, 77.2), q(i + 1, 77.2), [cx, 77.2, cz]]);
      out.use(cap).face([q(i + 1, 75.7), q(i, 75.7), [cx, 75.7, cz]]);
    }
    for (const s of [-1, 1]) out.use(brick).box(cx + s * 1.9, 69.5, cz + cr, 1.5, 9.2, 2.2);
    out.use(brick).box(cx, 75.6, cz + cr, 2.4, 3.1, 1.6);
    if (lod < 2) {
      for (const s of [-1, 1])
        out.use(brick).face(
          [
            [cx + s * 1.15, 75, cz + cr + 0.8],
            [cx + s * 1.15, 75.7, cz + cr + 0.8],
            [cx + s * 0.4, 75.7, cz + cr + 0.8],
          ].sort((a, b) => s * (a[0] - b[0]) || a[1] - b[1]),
        );
      out.use(cap).box(cx, 78.7, cz + cr, 5.4, 0.25, 2.4);
    }

    const wall = (x, z, turn, long, text) => {
      const g = ground(x, z);
      const w = world.at(x, g, z, turn);
      w.use(brick).box(0, -0.4, 0, long, 1.9, 0.5);
      w.use(cream).box(0, 1.5, 0, long + 0.2, 0.28, 0.7);
      for (const s of [-1, 1]) w.use(brick).box((s * long) / 2, -0.4, 0, 1, 2.4, 1);
      for (const s of [-1, 1]) w.use(cream).box((s * long) / 2, 2, 0, 1.2, 0.25, 1.2);
      if (lod < 2)
        w.sign(0, 0.6, 0.27, long * 0.72, 0.62, {
          text,
          letters: 'sans',
          board: null,
          ink: [226, 226, 222],
          raised: 0.03,
        });
    };
    wall(-2607, 3018, yaw, 12, 'CROSS CANCER INSTITUTE');
    wall(-2734, 2986, yaw + 0.35, 13, 'CROSS CANCER INSTITUTE');
  },
  { radius: 92 },
);
