// @ts-nocheck
import { band, house, outward, sides } from '../uofa/kit.ts';
import { bays, box, decks, drum, flat, glazed, lights, look, mass, site } from './kit.ts';

const buff = look('concrete.precast', [206, 192, 162], 0.35);
const clad = look('panel.metal', [226, 222, 204], 0.25);
const louvre = look('steel.painted', [172, 170, 164], 0.3);
const slot = look('paint.matt', [84, 82, 78], 0.2);
const steel = look('steel.painted', [120, 122, 122], 0.3);
const shaft = look('steel.brushed', [186, 192, 194], 0.15);
const green = look('steel.painted', [40, 120, 72], 0.15);

function louvres(w, x0, x1, y0, y1) {
  flat(w, slot, x0, x1, y0, y1, 0.03);
  if (w.lod === 2) return;
  const step = w.lod ? 1.2 : 0.55;
  for (let y = y0 + 0.1; y < y1 - 0.2; y += step) flat(w, louvre, x0, x1, y, y + step * 0.68, 0.07);
  const n = Math.max(1, Math.round((x1 - x0) / 2.2));
  for (let i = 0; i <= n; i++)
    flat(w, buff, x0 + ((x1 - x0) * i) / n - 0.07, x0 + ((x1 - x0) * i) / n + 0.07, y0, y1, 0.12);
  for (let y = y0 + 3; y < y1 - 1; y += 3) flat(w, buff, x0, x1, y - 0.12, y + 0.12, 0.13);
}

function stack(out, x, z, top) {
  drum(out, x, z, 4.7, 73, 80, buff, 18);
  out.use(shaft).lathe(
    x,
    0,
    z,
    [
      [2.7, 80],
      [2.4, 90],
      [2.3, top - 3],
      [2.3, top - 0.6],
      [0, top - 0.6],
    ],
    20,
  );
  out.use(green).lathe(
    x,
    0,
    z,
    [
      [2.35, top - 3],
      [2.7, top - 2.9],
      [2.5, top - 1.4],
      [2.75, top],
      [2.2, top],
    ],
    20,
  );
  const g = top - 11;
  out.use(green).lathe(
    x,
    0,
    z,
    [
      [2.4, g - 0.9],
      [4.3, g - 0.2],
      [4.6, g],
      [4.6, g + 0.25],
      [2.3, g + 0.25],
    ],
    20,
  );
  if (out.lod < 2) {
    for (const y of [0.9, 1.6])
      out.use(green).lathe(
        x,
        0,
        z,
        [
          [4.62, g + y - 0.06],
          [4.7, g + y],
          [4.62, g + y + 0.06],
          [4.55, g + y],
          [4.62, g + y - 0.06],
        ],
        20,
      );
    for (let i = 0; i < (out.lod ? 12 : 36); i++) {
      const t = (i * Math.PI * 2) / (out.lod ? 12 : 36);
      out.at(x, 0, z, t).use(green).box(4.62, g, 0, 0.07, 1.7, 0.12, ['bottom']);
    }
  }
}

export const heatingPlant = site(
  88849,
  'heating-plant',
  'Heating Plant',
  123.5,
  (out, lod) => {
    const works = (ring, top, open = 2) =>
      mass(
        out,
        ring,
        73,
        top,
        buff,
        (w, long) => {
          const lip = top - 4.4;
          if (long > 5) {
            louvres(w, 0.9, long - 0.9, 74, lip - 0.6);
            for (const x of bays(0, long, 13).slice(1)) flat(w, buff, x - 7, x - 6, 73, lip, 0.16);
          }
          w.use(clad).box(long / 2, lip, 0.35, long + 0.7, top + 0.7 - lip, 0.7, ['back']);
          if (lod === 0)
            for (let x = 0.3; x < long; x += 1.2)
              flat(w, look('panel.metal', [204, 200, 184], 0.2), x, x + 0.1, lip, top + 0.7, 0.72);
          if (lod < 2 && long > 8) {
            w.use(steel).box(long / 2, lip - 0.25, 1.05, long, 0.22, 0.9, ['back']);
            if (lod === 0)
              w.use(steel).railing(
                [
                  [0, lip, 1.45],
                  [long, lip, 1.45],
                ],
                1.1,
                'pipe',
              );
          }
        },
        { parapet: 0.7 },
      );
    works(
      [
        [-2468.9, 2727],
        [-2446.8, 2727],
        [-2446.6, 2764.7],
        [-2454.4, 2764.7],
        [-2454.5, 2780],
        [-2449.8, 2780.3],
        [-2449.5, 2811.6],
        [-2515.8, 2811.6],
        [-2516.2, 2741.2],
        [-2468.9, 2741.2],
      ],
      87,
    );
    works(
      [
        [-2500.3, 2811.7],
        [-2455.5, 2811.6],
        [-2455.4, 2824.5],
        [-2500.2, 2825],
      ],
      90.6,
    );
    works(
      [
        [-2533.8, 2730.5],
        [-2502.4, 2727],
        [-2501.7, 2741.2],
        [-2516.2, 2753.5],
        [-2533.8, 2754.9],
      ],
      86,
    );
    house(out, box(-2480.5, -2462.5, 2771, 2783), 87, 99, clad);
    house(out, box(-2477, -2466, 2773, 2781.5), 99, 105.6, clad);
    house(out, box(-2483, -2472, 2790, 2804), 87, 96.6, clad);
    house(out, box(-2503, -2491, 2747, 2760), 87, 89.4, steel);
    for (const [ring, y] of [
      [box(-2449.8, -2433.5, 2775.8, 2779.5), 82.5],
      [box(-2487.6, -2481.4, 2734, 2742), 82.5],
    ])
      house(out, ring, 73, y + 4, clad);
    stack(out, -2484.3, 2732, 123.6);
    stack(out, -2430.8, 2778, 121);
    if (lod < 2) for (let i = 0; i < 4; i++) drum(out, -2455 - i * 6, 2738, 0.7, 87, 90, shaft, 8);
  },
  { radius: 74 },
);

const gold = look('panel.metal', [214, 150, 44], 0.1);
const seam = look('paint.matt', [168, 112, 26], 0.1);
const grey = look('panel.metal', [132, 138, 144], 0.15);
const line = look('steel.painted', [92, 97, 102], 0.1);
const char = look('panel.metal', [56, 59, 64], 0.15);
const wash = { tint: [36, 58, 84], mirror: 0.55, room: 'office' };
const thin = look('steel.painted', [222, 226, 230], 0.05);

export const coolingPlant = site(
  88936,
  'cooling-plant',
  'Cooling Plant on Campus',
  98,
  (out, lod) => {
    const section = [
      [0, 0],
      [0.2, 1.5],
      [0.45, 2.4],
      [0.65, 2.3],
      [0.82, 1.4],
      [1, -0.4],
    ];
    const foot = -2416.4;
    const crest = [
      [2649, 95.2],
      [2664, 95],
      [2680, 96.3],
      [2695, 97],
      [2710, 95.4],
      [2725, 94],
      [2738.6, 92.6],
    ];
    const top = (z) => {
      for (let i = 0; i + 1 < crest.length; i++)
        if (z <= crest[i + 1][0]) {
          const [[a, h], [b, k]] = [crest[i], crest[i + 1]];
          return h + ((k - h) * (z - a)) / (b - a);
        }
      return 92.6;
    };
    const lean = (z, t) => (z < 2651 ? z + 2.2 - 3.4 * t : z > 2737 ? z - 1.6 + 2.6 * t : z);
    const p = (z, k, d = 0) => {
      const [t, dx] = section[k];
      return [foot + dx + d, 73 + (top(z) - 73) * t, lean(z, t)];
    };
    const cuts =
      lod === 2
        ? [2649, 2663.5, 2665.5, 2695, 2722, 2738.6]
        : [
            2649, 2653, 2656.6, 2660, 2663.5, 2665.5, 2673, 2680, 2687, 2695, 2702, 2710, 2716, 2722, 2726, 2730, 2734,
            2738.6,
          ];
    const cover = (z) => (z < 2663 || z >= 2722 ? gold : z < 2665 ? null : grey);
    for (let i = 0; i + 1 < cuts.length; i++)
      for (let k = 0; k + 1 < section.length; k++) {
        const [a, b] = [cuts[i], cuts[i + 1]];
        const c = cover(a);
        const q = [p(b, k), p(a, k), p(a, k + 1), p(b, k + 1)];
        if (c) out.use(c).face(q);
        else out.use(look('glass.dark', [170, 215, 255], 0)).face(q);
        if (c)
          out
            .use(look('panel.metal', [120, 122, 124]))
            .face([p(a, k, -1.1), p(b, k, -1.1), p(b, k + 1, -1.1), p(a, k + 1, -1.1)]);
        if (lod === 2) continue;
        const n = lod === 0 ? 3 : 1;
        const mix = (u, v, s) => u.map((x, j) => x + (v[j] - x) * s);
        const j = c === gold ? seam : c ? line : thin;
        for (let r = 0; r < n; r++) {
          const s = r / n;
          const [u, v] = [mix(q[1], q[2], s), mix(q[0], q[3], s)];
          out.use(j).face([
            [v[0] + 0.03, v[1], v[2]],
            [u[0] + 0.03, u[1], u[2]],
            [u[0] + 0.03, u[1] + 0.08, u[2]],
            [v[0] + 0.03, v[1] + 0.08, v[2]],
          ]);
        }
        out.use(j).face([
          [q[1][0] + 0.03, q[1][1], q[1][2] + 0.07],
          [q[1][0] + 0.03, q[1][1], q[1][2]],
          [q[2][0] + 0.03, q[2][1], q[2][2]],
          [q[2][0] + 0.03, q[2][1], q[2][2] + 0.07],
        ]);
      }
    for (let k = 0; k + 1 < section.length; k++) {
      out.use(gold).face([p(2649, k), p(2649, k, -1.1), p(2649, k + 1, -1.1), p(2649, k + 1)]);
      out.use(gold).face([p(2738.6, k, -1.1), p(2738.6, k), p(2738.6, k + 1), p(2738.6, k + 1, -1.1)]);
    }
    for (let i = 0; i + 1 < cuts.length; i++)
      out
        .use(cover(cuts[i]) ?? thin)
        .face([p(cuts[i], 5), p(cuts[i], 5, -1.1), p(cuts[i + 1], 5, -1.1), p(cuts[i + 1], 5)]);

    const x0 = -2443.6;
    const x1 = -2417;
    const w = out.at(x1, 0, 2652.6, Math.PI);
    const n = lod === 2 ? 3 : 9;
    const height = (x) => 88 + 6.4 * Math.pow(Math.max(0, 1 - x / (x1 - x0)), 1.7);
    for (let i = 0; i < n; i++) {
      const [a, b] = [((x1 - x0) * i) / n, ((x1 - x0) * (i + 1)) / n];
      const [h, k] = [height(a), height(b)];
      w.use(look('glass.dark', [170, 215, 255], 0)).face([
        [a, 73, 0],
        [b, 73, 0],
        [b, k, 0],
        [a, h, 0],
      ]);
      w.use(thin).face([
        [a, h - 0.15, 0.1],
        [b, k - 0.15, 0.1],
        [b, k + 0.1, 0.1],
        [a, h + 0.1, 0.1],
      ]);
      if (lod === 2) continue;
      flat(w, line, b - 0.03, b + 0.03, 73, k, 0.04);
      for (let y = 74.3; y < h - 0.3; y += 1.28)
        flat(w, thin, a, y > k ? a + ((b - a) * (h - y)) / (h - k + 0.001) : b, y, y + 0.09, 0.08);
    }
    lights(w, [3], 2.2, [[73.4, 75.9]], { frame: grey, glass: wash, n: 2, m: 2, z: 0.12 });
    if (lod < 2)
      for (const x of [0.9, 24.8])
        out.use(look('concrete', [178, 176, 170], 0.3)).box(x1 - x, 73, 2651, 1.6, x > 5 ? 3.6 : 2.2, 1.2);

    const fin = (z, t) => [-2443.6 - 2.4 * t, 73 + 17.2 * t, z];
    const z0 = (t) => 2652 - 2.6 * t;
    const f = [
      [z0(0), 0],
      [2661, 0],
      [2661, 1],
      [z0(1), 1],
    ].map(([z, t]) => fin(z, t));
    out.use(gold).face(f.map(([x, y, z]) => [x + 0.35, y, z]).reverse());
    out.use(gold).face(f.map(([x, y, z]) => [x - 0.35, y, z]));
    out.use(gold).face([
      [f[0][0] + 0.35, f[0][1], f[0][2]],
      [f[0][0] - 0.35, f[0][1], f[0][2]],
      [f[3][0] - 0.35, f[3][1], f[3][2]],
      [f[3][0] + 0.35, f[3][1], f[3][2]],
    ]);
    out.use(gold).face([
      [f[3][0] + 0.35, f[3][1], f[3][2]],
      [f[3][0] - 0.35, f[3][1], f[3][2]],
      [f[2][0] - 0.35, f[2][1], f[2][2]],
      [f[2][0] + 0.35, f[2][1], f[2][2]],
    ]);
    if (lod < 2)
      for (let t = 0.12; t < 1; t += 0.12)
        for (const s of [0.37, -0.37]) {
          const q = [fin(z0(t), t), fin(2661, t)].map(([x, y, z]) => [x + s, y, z]);
          const up = q.map(([x, y, z]) => [x, y + 0.07, z]);
          out.use(seam).face(s > 0 ? [q[1], q[0], up[0], up[1]] : [q[0], q[1], up[1], up[0]]);
        }

    const hall = [
      [-2445, 2661],
      [-2417.2, 2661],
      [-2417.2, 2736.4],
      [-2447, 2736.4],
    ];
    mass(
      out,
      hall,
      73,
      88.6,
      char,
      (wall, long, i, a, b) => {
        if (Math.abs(a[0] - b[0]) < 3 && a[0] < -2440) {
          flat(wall, grey, 0, long, 78, 89.2, 0.05);
          if (lod < 2) for (const x of bays(0, long, 4)) flat(wall, line, x, x + 0.08, 73, 89.2, 0.07);
        }
      },
      { parapet: 0.6 },
    );
    out.use('roof.gravel').face(outward(box(-2443.4, -2417.4, 2652.7, 2661.2)).map(([x, z]) => [x, 87.8, z]));
    house(out, box(-2442, -2434, 2663, 2698), 88.6, 97.4, char);
    house(out, box(-2429, -2421.5, 2670, 2690), 88.6, 97.4, char);
    if (lod === 0)
      for (const [ring] of [[box(-2442, -2434, 2663, 2698)], [box(-2429, -2421.5, 2670, 2690)]])
        sides(out, ring, (wall, long) => {
          for (let y = 91; y < 97; y += 0.6)
            flat(wall, look('steel.painted', [78, 82, 88], 0.1), 0.2, long - 0.2, y, y + 0.28, 0.04);
        });
  },
  { radius: 52 },
);

const pale = look('concrete.precast', [222, 214, 196], 0.3);
const rose = look('brick.brown', [128, 82, 68], 0.2);
export const southParkade = site(
  88941,
  'south-parkade',
  'Parkade beside the Kaye Clinic',
  103,
  (out, lod) => {
    const ring = box(-2476.5, -2391, 2839.5, 2896);
    const bands = Array.from({ length: 8 }, (_, i) => [76.7 + i * 3.17, 78.1 + i * 3.17]);
    decks(out, ring, 73.5, bands, 99.6, { band: pale, post: pale, bay: 7.5, wide: 0.6, deep: 5 });
    sides(out, ring, (w, long) => {
      const parts =
        long < 70
          ? [[long * 0.66, long]]
          : [
              [0, 7],
              [long * 0.44, long * 0.56],
              [long - 7, long],
            ];
      for (const [a, b] of parts) {
        flat(w, rose, a, b, 73.5, 100.6, 0.14);
        if (lod < 2) for (const s of [a, b]) w.use(rose).box(s, 73.5, -0.2, 0.3, 27.1, 0.7, ['bottom']);
      }
      if (lod < 2)
        for (const x of bays(0, long, 14))
          w.use(look('steel.painted', [150, 152, 150])).tube(
            [
              [x, 100.2, -4],
              [x, 105, -4],
            ],
            0.07,
            5,
          );
    });
    for (const [x, z] of [
      [-2473.6, 2896.3],
      [-2473.6, 2841.8],
      [-2396, 2839],
      [-2394, 2893.5],
    ]) {
      house(out, box(x - 3.6, x + 3.6, z - 3.4, z + 3.4), 73.5, 102.6, pale);
      sides(out, box(x - 3.6, x + 3.6, z - 3.4, z + 3.4), (w, long) => {
        if (lod < 2)
          glazed(w, long / 2 - 1, long / 2 + 1, 75, 101.4, 2, 1.6, {
            frame: look('steel.painted', [120, 124, 124]),
            glass: { tint: [140, 160, 166], mirror: 0.3, room: 'lobby' },
            deep: 0.06,
          });
        band(w, 0, long, 102.2, 102.9, 0.25);
      });
      out.use(green).box(x, 102.86, z, 7.6, 0.2, 7.2);
    }
  },
  { radius: 62 },
);
