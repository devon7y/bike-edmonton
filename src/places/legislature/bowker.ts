// @ts-nocheck
import { campus, pane } from '../uofa/kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { archivolt, column, cornice, even, gable, globes, parapet, strip } from './kit.ts';

const stone = { surface: 'panel.stone', tint: [206, 198, 184], wear: 0.3 };
const trim = { surface: 'panel.stone', tint: [214, 206, 192], wear: 0.25 };
const white = { surface: 'wood.painted', tint: [226, 226, 222] };
const oak = { surface: 'wood.varnished', tint: [206, 142, 78] };
const tin = { surface: 'panel.metal', tint: [128, 106, 98], wear: 0.2 };
const steps = { surface: 'panel.stone', tint: [170, 168, 162], wear: 0.35 };
const glass = { room: 'office', blinds: 0.35 };

const G = 67.4;
const S1 = 71.6;
const S2 = 76.6;
const COR = 88.2;
const TOP = 89.3;

function front(out, a, b, xs, pavilion = false, high = true) {
  run(out.use(stone), a, b, (w, l) => {
    const near = w.lod === 0;
    const c = l / 2;
    const like = { fill: 'none', sill: false, depth: 0.22 };
    const wide = pavilion ? 2.0 : 1.35;
    const list = pavilion ? [c] : xs;
    w.wall(0, l, G - 1, S1, near ? list.map((x) => ({ x: x - wide / 2, y: 69.0, w: wide, h: 1.9, ...like })) : []);
    w.wall(
      0,
      l,
      S1,
      S2,
      near
        ? list.map((x) => ({
            x: x - wide / 2,
            y: 72.4,
            w: wide,
            h: 3.1,
            head: pavilion ? undefined : 'arch',
            parts: 6,
            ...like,
          }))
        : [],
    );
    if (pavilion && near)
      w.wall(0, l, S2, COR, [{ x: c - 2.7, y: 77.2, w: 5.4, h: 9.9, fill: 'none', sill: false, depth: 0.9 }], {
        thick: 0.9,
      });
    else
      w.wall(
        0,
        l,
        S2,
        COR,
        near ? list.flatMap((x) => [78.0, 81.6].map((y) => ({ x: x - wide / 2, y, w: wide, h: 2.2, ...like }))) : [],
      );
    const z = near ? -0.2 : 0.03;
    const light = (x, y, h, ww, d = z) =>
      pane(w, x - ww / 2, x + ww / 2, y, y + h, d, { n: ww > 1.7 ? 2 : 1, m: 2, frame: white, glass, kind: 'sash' });
    for (const x of list) {
      light(x, 69.0, 1.9, wide);
      light(x, 72.4, 3.05, wide, near && !pavilion ? -0.21 : z);
      if (!pavilion) for (const y of [78.0, 81.6, 85.2]) light(x, y, 2.1, wide, y > 85 ? 0.03 : z);
      if (near && !pavilion) {
        archivolt(w.use(trim), x, 74.82, wide / 2, 0.3, 0.06);
        for (const y of [78.0, 81.6, 85.2])
          w.use(trim).box(x, y - 0.2, 0.08, wide + 0.4, 0.2, 0.18, ['back', 'left', 'right']);
      }
    }
    if (pavilion) {
      const back = w.at(0, 0, near ? -0.88 : 0.02);
      if (near) back.use(stone).wall(c - 2.7, c + 2.7, 77.2, 87.1, []);
      for (const y of [77.9, 81.2, 84.5]) {
        light(c, y, 2.2, 2.0, near ? -0.85 : 0.04);
        if (near) back.use(trim).box(c, y - 0.75, 0.1, 2.3, 0.7, 0.2, ['back']);
      }
      if (w.lod < 2)
        for (const d of [-1.85, 1.85]) column(w.use(trim), c + d, near ? -0.35 : 0.2, 77.2, 87.1, 0.42, { sides: 9 });
      if (near)
        for (let y = 77.4; y < 87; y += 0.62)
          for (const d of [-1, 1])
            strip(
              w.use({ surface: 'panel.stone', tint: [150, 143, 130] }),
              c + d * (l / 4 + 1.35) - (l / 4 - 1.45),
              c + d * (l / 4 + 1.35) + (l / 4 - 1.45),
              y,
              y + 0.06,
              0.012,
            );
    }
    if (w.lod === 2) return;
    w.use(trim).box(c, S1, 0.05, l, 0.3, 0.22, ['back', 'left', 'right']);
    w.use(trim).box(c, S2, 0.07, l, 0.4, 0.3, ['back', 'left', 'right']);
    if (!high) return w.use(trim).box(c, TOP, -0.25, l, 1.3, 0.5, ['bottom']);
    if (!pavilion) return parapet(w.use(trim), 0, l, TOP, { high: 1.5, bay: 3.4 });
    w.use(trim).box(c, TOP, -0.3, l, 2.2, 0.55, ['bottom']);
    if (near)
      for (const d of [-1, 1])
        w.use(trim)
          .at(c + d * (l / 2 - 1.3), TOP + 1.1, 0)
          .turn(0, -Math.PI / 2)
          .lathe(
            0,
            0,
            0,
            [
              [0.55, 0],
              [0.5, 0.18],
              [0.3, 0.18],
              [0.25, 0],
            ],
            9,
          );
  });
}

function entrance(b, z0, z1) {
  const x = -1135.2;
  run(b.use(stone), [x, z0], [x, z1], (w, l) => {
    const c = l / 2;
    w.wall(
      0,
      l,
      G - 1,
      S2,
      w.lod === 2
        ? []
        : [
            { x: c - 2.5, y: 70.0, w: 5, h: 5.4, head: 'arch', parts: 10, fill: 'none', sill: false, depth: 1.0 },
            { x: 0.9, y: 71.6, w: 0.9, h: 2.4, fill: 'none', sill: false, depth: 0.2 },
            { x: l - 1.8, y: 71.6, w: 0.9, h: 2.4, fill: 'none', sill: false, depth: 0.2 },
          ],
      { thick: 1 },
    );
    for (const d of [1.35, l - 1.35])
      pane(w, d - 0.45, d + 0.45, 71.6, 74, w.lod === 2 ? 0.03 : -0.18, { n: 1, m: 2, frame: white, glass });
    w.at(0, 0, w.lod === 2 ? 0.03 : -0.95)
      .use(oak)
      .wall(
        c - 2.5,
        c + 2.5,
        70,
        75.4,
        [0, 1, 2].map((i) => ({
          x: c - 2.2 + i * 1.5,
          y: 70.1,
          w: 1.4,
          h: 2.7,
          fill: 'doors',
          frame: oak,
          depth: 0.12,
          sill: false,
        })),
      );
    if (w.lod < 2) pane(w, c - 1.6, c + 1.6, 73.4, 74.9, -0.93, { n: 3, m: 1, frame: oak, glass: { room: 'lobby' } });
    const back = w.at(0, 0, -1.6);
    back.use(stone).wall(0, l, S2, COR, []);
    w.use(stone).wall(0, l, 87.1, COR, []);
    if (w.lod < 2) {
      w.use(trim).box(c, S2, -0.7, l + 0.3, 0.45, 2.0);
      w.use(trim).box(c, 86.95, -0.75, l, 0.2, 1.7);
      for (const d of [-4.7, -3.3, 3.3, 4.7]) column(w.use(trim), c + d, -0.35, S2 + 0.45, 86.95, 0.44, { sides: 10 });
      const bay = [
        [c - 1.9, -1.6],
        [c - 1.0, -0.5],
        [c + 1.0, -0.5],
        [c + 1.9, -1.6],
      ];
      for (let i = 0; i < 3; i++)
        run(w, bay[i], bay[i + 1], (q, n) => {
          q.use(trim).wall(0, n, S2 + 0.4, 84.6, []);
          for (const y of [77.6, 81.2])
            pane(q, 0.18, n - 0.18, y, y + 2.3, 0.02, { n: 1, m: 2, frame: white, glass, kind: 'sash' });
        });
      w.use(trim).box(c, 84.6, -1.0, 4.0, 0.3, 1.3);
      pane(w, c - 1, c + 1, 85.0, 86.6, -1.57, { n: 3, m: 1, frame: white, glass });
    }
    if (w.lod === 0) {
      archivolt(w.use(trim), c, 72.95, 2.55, 0.5, 0.14);
      for (let i = 0; i < 7; i++)
        w.use(steps).box(c, 67, 0.2 + (6 - i) * 0.36 + 0.18, 7.2, 0.75 + i * 0.36, 0.38, ['back', 'bottom']);
      for (const d of [-1, 1]) globes(w, c + d * 4.4, 2.4, 69.0, 3.0, { r: 0.22 });
    }
    w.use(stone).box(c - 4.4, 67, 1.35, 1.4, 2.0, 2.7, ['back', 'bottom']);
    w.use(stone).box(c + 4.4, 67, 1.35, 1.4, 2.0, 2.7, ['back', 'bottom']);
    gable(w.use(trim), 0, l, TOP, 2.7, { size: 0.55, reach: 0.6 });
  });
  for (const z of [z0, z1]) b.use(stone).box(-1134.3, G - 1, z + (z === z0 ? 0.15 : -0.15), 1.7, S2 - G + 1, 0.3);
  for (const s of [0, 1]) {
    const m = (z0 + z1) / 2;
    const q = s
      ? [
          [x - 0.5, TOP + 2.95, m],
          [x - 0.5, TOP, z1 + 0.7],
          [-1130, TOP, z1 + 0.7],
          [-1130, TOP + 2.95, m],
        ]
      : [
          [x - 0.5, TOP + 2.95, m],
          [-1130, TOP + 2.95, m],
          [-1130, TOP, z0 - 0.7],
          [x - 0.5, TOP, z0 - 0.7],
        ];
    b.use(tin).face(s ? q : q);
  }
}

export const bowker = campus({
  id: 'leg-bowker',
  name: 'Bowker Building',
  at: [-1120, 873],
  base: 67.8,
  radius: 50,
  height: 30,
  replaces: [228258],
  stop: [
    [
      [-1134.4, 831.5],
      [-1134.4, 915.3],
      [-1102.4, 915.3],
      [-1102.4, 897.7],
      [-1115, 897.7],
      [-1115, 849.4],
      [-1102.4, 849.4],
      [-1102.4, 831.8],
    ],
  ],
  build(b) {
    const [w0, w1] = [-1134.3, -1133.3];
    front(b, [w0, 831.5], [w0, 843.4], [], true);
    const bays = (l) => even(0.6, l - 0.6, 7);
    front(b, [w1, 843.4], [w1, 867.0], bays(23.6));
    entrance(b, 867.0, 878.2);
    front(b, [w1, 878.2], [w1, 903.4], bays(25.2));
    front(b, [w0, 903.4], [w0, 915.3], [], true);
    front(b, [w0, 915.3], [-1125, 915.3], [], true);
    front(b, [-1125, 914.2], [-1112, 914.2], even(0.3, 12.7, 4));
    front(b, [-1112, 915.3], [-1102.4, 915.3], [], true);
    front(b, [-1102.4, 831.8], [-1111.2, 831.8], [], true);
    front(b, [-1111.2, 833.6], [-1125.5, 833.6], even(0.4, 13.9, 4));
    front(b, [-1125.5, 831.5], [w0, 831.5], [], true);
    for (const [p, q] of [
      [
        [w0, 843.4],
        [w1, 843.4],
      ],
      [
        [w1, 903.4],
        [w0, 903.4],
      ],
      [
        [-1125, 915.3],
        [-1125, 914.2],
      ],
      [
        [-1112, 914.2],
        [-1112, 915.3],
      ],
      [
        [-1111.2, 831.8],
        [-1111.2, 833.6],
      ],
      [
        [-1125.5, 833.6],
        [-1125.5, 831.5],
      ],
    ]) {
      run(b.use(stone), p, q, (w, l) => w.wall(0, l, G - 1, COR, []));
      run(b.use(trim), p, q, (w, l) => w.box(l / 2, TOP, -0.3, l + 0.5, 2.2, 0.55, ['bottom']));
    }
    front(b, [-1102.4, 915.3], [-1102.4, 897.7], even(0.8, 16.8, 5), false, false);
    front(b, [-1102.4, 897.7], [-1115, 897.7], even(0.6, 12, 3), false, false);
    front(b, [-1115, 897.7], [-1115, 849.4], even(1, 47.3, 13), false, false);
    front(b, [-1115, 849.4], [-1102.4, 849.4], even(0.6, 12, 3), false, false);
    front(b, [-1102.4, 849.4], [-1102.4, 831.8], even(0.8, 16.8, 5), false, false);
    const ring = [
      [w0, 831.5],
      [w0, 843.4],
      [w1, 843.4],
      [w1, 867],
      [-1135.2, 867],
      [-1135.2, 878.2],
      [w1, 878.2],
      [w1, 903.4],
      [w0, 903.4],
      [w0, 915.3],
      [-1125, 915.3],
      [-1125, 914.2],
      [-1112, 914.2],
      [-1112, 915.3],
      [-1102.4, 915.3],
      [-1102.4, 897.7],
      [-1115, 897.7],
      [-1115, 849.4],
      [-1102.4, 849.4],
      [-1102.4, 831.8],
      [-1111.2, 831.8],
      [-1111.2, 833.6],
      [-1125.5, 833.6],
      [-1125.5, 831.5],
    ];
    cornice(b.use(trim), ring, COR, TOP - COR, { gap: 1.3, reach: 0.75 });
    lid(b, ring, TOP + 0.05, 'roof.gravel');
    b.use(stone).box(-1110, G - 1, 873.2, 10, 24, 8.2, ['bottom']);
    const low = [
      [-1131.4, 834.4],
      [-1131.4, 912.6],
      [-1105, 912.6],
      [-1105, 900],
      [-1117.4, 900],
      [-1117.4, 847],
      [-1105, 847],
      [-1105, 834.4],
    ];
    const high = [
      [-1128, 837.8],
      [-1128, 909.2],
      [-1108.4, 909.2],
      [-1108.4, 903.4],
      [-1120.8, 903.4],
      [-1120.8, 843.6],
      [-1108.4, 843.6],
      [-1108.4, 837.8],
    ];
    const [y0, y1] = [89.6, 93.9];
    low.forEach((p, i) => {
      const j = (i + 1) % low.length;
      b.use(tin).face([
        [p[0], y0, p[1]],
        [low[j][0], y0, low[j][1]],
        [high[j][0], y1, high[j][1]],
        [high[i][0], y1, high[i][1]],
      ]);
    });
    lid(b, high, y1, tin);
    if (b.lod < 2) {
      const light = (p, q, n) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const d = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
        const inn = [d[1], -d[0]];
        const at = (t, u) => [
          p[0] + d[0] * t + inn[0] * u * 3.4,
          y0 + (y1 - y0) * u + 0.07,
          p[1] + d[1] * t + inn[1] * u * 3.4,
        ];
        for (const t of even(4, l - 4, n))
          b.glass([at(t - 0.55, 0.3), at(t + 0.55, 0.3), at(t + 0.55, 0.72), at(t - 0.55, 0.72)], {
            room: 'none',
            mirror: 0.45,
            tint: [150, 176, 196],
          });
      };
      light(low[0], low[1], 17);
      light(low[1], low[2], 5);
      light(low[7], low[0], 5);
      light(low[4], low[5], 9);
    }
    b.use(tin).box(-1118.5, 90, 873, 9, 6.2, 13, ['bottom']);
  },
});
