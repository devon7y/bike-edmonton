// @ts-nocheck
import { campus, creeper } from './kit.ts';
import { clad, lid, panel, run, sheet } from './facade.ts';

const brick = { surface: 'brick.white', tint: [192, 118, 94], wear: 0.25 };
const stone = { surface: 'panel.stone', tint: [172, 156, 128], wear: 0.3 };
const white = { surface: 'wood.painted', tint: [240, 240, 236], wear: 0.1 };
const green = { surface: 'wood.painted', tint: [44, 66, 62] };
const wood = { surface: 'wood.painted', tint: [86, 58, 44] };
const shingle = { surface: 'roof.shingle', tint: [140, 134, 124] };
const g = 70;
const foot = 69.3;
const eave = g + 8.5;
const [ground, first] = [
  [g + 1.2, g + 3.4],
  [g + 5, g + 7],
];

const P = (u, n) => [-1934.3 - 0.754 * u + 0.657 * n, 1898.9 - 0.657 * u - 0.754 * n];
const sash = (x, [a, b], w = 0.95) => ({
  x: x - w / 2,
  y: a,
  w,
  h: b - a,
  fill: 'sash',
  frame: green,
  panes: [2, 2],
  sill: false,
  glass: { room: 'office', blinds: 0.4 },
});
const belts = (wall, length, tall = eave) => {
  if (wall.lod === 2) return;
  wall.use(stone).box(length / 2, g + 4.75, 0.05, length + 0.04, 0.25, 0.12, ['back']);
  wall.use(stone).box(length / 2, tall - 0.22, 0.05, length + 0.1, 0.24, 0.2, ['back']);
  wall.use(stone).box(length / 2, foot, 0.04, length, 1.2, 0.08, ['back']);
};

export const rutherford = campus({
  id: 'uofa-rutherford-house',
  name: 'Rutherford House',
  at: [-1936, 1889],
  base: g,
  radius: 28,
  height: 14,
  replaces: [227358, 227357],
  stop: [[P(0, 0), P(0, 12.7), P(16.6, 13.8), P(16.6, 8), P(17.6, 3), P(16.4, 0)]],
  build(out, lod, base, level) {
    const side = (a, b, fn) => run(out, P(...a), P(...b), fn);
    const N = 12.65;
    side([5, N], [11.7, N], (wall, length) => {
      const m = length / 2;
      const list =
        lod < 2
          ? [
              {
                x: m - 0.4,
                y: g + 5.1,
                w: 0.8,
                h: 2,
                fill: 'fixed',
                head: 'arch',
                frame: green,
                panes: [2, 3],
                sill: false,
                glass: { room: 'office' },
              },
              ...[-1.35, 1.35].map((d) => ({
                x: m + d - 0.26,
                y: g + 5.1,
                w: 0.52,
                h: 1.5,
                fill: 'fixed',
                head: 'arch',
                frame: green,
                panes: [1, 3],
                sill: false,
                glass: { room: 'office' },
              })),
              {
                x: m - 0.55,
                y: g + 0.75,
                w: 1.1,
                h: 2.7,
                fill: 'door',
                frame: wood,
                sill: false,
                glass: { room: 'lobby' },
              },
              ...[-1.5, 1.5].map((d) => ({
                x: m + d - 0.32,
                y: g + 1.4,
                w: 0.64,
                h: 1.8,
                fill: 'fixed',
                frame: green,
                panes: [1, 2],
                sill: false,
                glass: { room: 'office' },
              })),
            ]
          : [];
      clad(wall, brick, length, foot, eave, list);
      const steps = [
        [0.7, eave],
        [0.7, eave + 0.35],
        [1.6, eave + 0.35],
        [1.6, eave + 0.75],
        [m - 0.35, eave + 2.05],
        [m - 0.35, eave + 2.35],
      ];
      const ring = [...steps, ...steps.map(([x, y]) => [length - x, y]).reverse()];
      wall.use(brick).face(ring.map(([x, y]) => [x, y, 0]).reverse());
      wall
        .at(length, 0, -0.35, Math.PI)
        .use(brick)
        .face(ring.map(([x, y]) => [x, y, 0]).reverse());
      if (lod === 2) return;
      wall.use(stone).tube(
        ring.map(([x, y]) => [x, y, -0.15]),
        0.13,
        4,
      );
      wall.use(stone).box(m, eave + 0.3, 0.04, 3.2, 0.16, 0.08, ['back']);
      wall.use(stone).box(m, g + 7.1, 0.08, 0.3, 0.9, 0.14, ['back']);
      belts(wall, length);
      if (lod < 1)
        for (const [x, w] of [
          [m, 1.1],
          [m - 1.35, 0.8],
          [m + 1.35, 0.8],
        ])
          wall.use(stone).box(x, g + 4.95, 0.06, w, 0.15, 0.12, ['back']);
      const [w, d] = [5.4, 2.7];
      for (const s of [-1, 1])
        for (const [x, z] of [
          [2.45, d - 0.3],
          [1.75, d - 0.3],
          [2.45, d - 1],
        ])
          wall.use(white).column(m + s * x, g + 0.6, z, 3.2, 0.19, 'doric');
      wall.use(white).box(m, g + 3.8, d / 2, w, 0.75, d);
      wall.use(white).box(m, g + 4.45, d / 2 + 0.1, w + 0.4, 0.18, d + 0.2);
      wall.use('concrete').box(m, foot, d / 2, w + 0.2, 1.3, d + 0.2);
      wall.use('concrete').steps(m, foot, d + 0.1, 3.4, 5, 0.17, 0.34);
      const rail = (x0, z0, x1, z1) => {
        const l = Math.hypot(x1 - x0, z1 - z0);
        const r = wall.at(x0, 0, z0, z0 === z1 ? 0 : -Math.PI / 2);
        const k = z0 === z1 ? 1 : 1;
        r.use(white).box((l * k) / 2, g + 5.4, 0, l, 0.12, 0.24);
        r.use(white).box((l * k) / 2, g + 4.63, 0, l, 0.1, 0.24);
        if (lod === 0)
          for (let i = 0; i <= l / 0.3; i++)
            r.use(white).lathe(
              0.1 + i * 0.3,
              g + 4.7,
              0,
              [
                [0.05, 0],
                [0.09, 0.25],
                [0.04, 0.5],
                [0.06, 0.7],
              ],
              6,
            );
        else r.use(white).box(l / 2, g + 4.7, 0, l * 0.98, 0.7, 0.05);
      };
      rail(m - w / 2, d, m + w / 2, d);
      rail(m - w / 2, 0.1, m - w / 2, d);
      rail(m + w / 2, 0.1, m + w / 2, d);
      for (const s of [-1, 1]) wall.use(white).box(m + (s * w) / 2, g + 4.6, d, 0.34, 1.05, 0.34);
    });
    const tall = eave + 0.25;
    for (const [a, b] of [
      [0, 5],
      [11.7, 16.6],
    ]) {
      const pts = [
        [a, N],
        [a + 0.5, N],
        [a + 1.3, 13.8],
        [b - 1.3, 13.8],
        [b - 0.5, N],
        [b, N],
      ];
      for (let i = 0; i < 5; i++)
        side(pts[i], pts[i + 1], (wall, length) => {
          const xs = i === 2 ? [length / 2 - 0.62, length / 2 + 0.62] : i === 1 || i === 3 ? [length / 2] : [];
          clad(
            wall,
            brick,
            length,
            foot,
            tall,
            [ground, first].flatMap((r) => xs.map((x) => sash(x, r, i === 2 ? 1.05 : 0.7))),
          );
          belts(wall, length, tall);
        });
      lid(
        out,
        pts.map(([u, n]) => P(u, n)),
        eave - 0.1,
        'roof.tar',
      );
    }
    side([0, 0], [0, 3.35], (wall, length) => {
      clad(wall, brick, length, foot, eave, [sash(1.6, ground, 0.6), sash(1.6, first, 0.6)]);
      belts(wall, length);
    });
    side([0, 8.4], [0, N], (wall, length) => {
      clad(wall, brick, length, foot, eave, [sash(1.4, ground), sash(1.4, first)]);
      belts(wall, length);
    });
    side([0, 3.35], [-0.8, 3.35], (wall, length) => clad(wall, brick, length, foot, eave));
    side([-0.8, 8.4], [0, 8.4], (wall, length) => clad(wall, brick, length, foot, eave));
    side([-0.8, 3.35], [-0.8, 8.4], (wall, length) => {
      const m = length / 2;
      clad(
        wall,
        brick,
        length,
        foot,
        eave,
        [ground, first].flatMap((r) => [sash(m - 0.75, r, 1.05), sash(m + 0.75, r, 1.05)]),
      );
      wall.use(brick).face([
        [0, eave, 0],
        [length, eave, 0],
        [length, eave + 0.3, 0],
        [m, eave + 2, 0],
        [0, eave + 0.3, 0],
      ]);
      wall
        .at(length, 0, -0.35, Math.PI)
        .use(brick)
        .face([
          [0, eave, 0],
          [length, eave, 0],
          [length, eave + 0.3, 0],
          [m, eave + 2, 0],
          [0, eave + 0.3, 0],
        ]);
      belts(wall, length);
      if (lod < 2)
        wall.use(stone).tube(
          [
            [0, eave + 0.35, -0.15],
            [m, eave + 2.05, -0.15],
            [length, eave + 0.35, -0.15],
          ],
          0.13,
          4,
        );
    });
    side([13, 0], [0, 0], (wall, length) => {
      clad(
        wall,
        brick,
        length,
        foot,
        eave,
        [ground, first].flatMap((r) => [2, 5, 8, 11].map((x) => sash(x, r))),
      );
      belts(wall, length);
    });
    side([16.6, N], [16.6, 8], (wall, length) => {
      clad(wall, brick, length, foot, tall, [sash(2.2, ground), sash(3.4, ground), sash(2.8, first)]);
      const gable = [
        [0, tall, 0],
        [length, tall, 0],
        [length / 2, tall + 2.3, 0],
      ];
      wall.use(brick).face(gable);
      wall.at(length, 0, -0.35, Math.PI).use(brick).face(gable);
      belts(wall, length, tall);
      if (lod < 2)
        wall.use(stone).tube(
          [
            [0, tall + 0.05, -0.15],
            [length / 2, tall + 2.35, -0.15],
            [length, tall + 0.05, -0.15],
          ],
          0.13,
          4,
        );
    });
    side([16.6, 8], [13, 8], (wall, length) => clad(wall, brick, length, foot, eave));
    side([13, 8], [13, 0], (wall, length) => {
      clad(wall, brick, length, foot, eave, [sash(2.2, [g + 5.6, g + 7], 0.7), sash(5.4, [g + 5.6, g + 7], 0.7)]);
      belts(wall, length);
    });
    const room = [
      [17, 7.9],
      [17.6, 5.4],
      [17.5, 2.9],
      [16.4, 0.3],
      [13, 0.3],
    ];
    for (let i = 0; i + 1 < room.length; i++)
      side(room[i], room[i + 1], (wall, length) => {
        clad(wall, white, length, foot, g + 5.2);
        panel(wall, {
          x: 0.2,
          y: g + 1.7,
          w: length - 0.4,
          h: 2.4,
          cols: Math.max(3, Math.round(length / 0.55)),
          rows: 3,
          frame: white,
          glass: { room: 'lobby', tint: [160, 172, 170] },
          deep: -0.04,
        });
        if (lod < 2) {
          wall.use(white).box(length / 2, g + 4.9, 0.12, length + 0.2, 0.3, 0.4);
          wall.use(white).column(0.05, g + 1, 0.12, 3.3, 0.16, 'plain');
        }
      });
    lid(
      out,
      [...room, [13, 8]].map(([u, n]) => P(u, n)),
      g + 5.2,
      'roof.tar',
    );
    const hip = (u0, u1, n0, n1, y0, y1, k) => {
      const q = (u, n, y) => [P(u, n)[0], y, P(u, n)[1]];
      const o = [
        [u0, n0],
        [u1, n0],
        [u1, n1],
        [u0, n1],
      ];
      const t = [
        [u0 + k, n0 + k],
        [u1 - k, n0 + k],
        [u1 - k, n1 - k],
        [u0 + k, n1 - k],
      ];
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4;
        sheet(out, shingle, [q(...o[i], y0), q(...o[j], y0), q(...t[j], y1), q(...t[i], y1)]);
      }
      sheet(
        out,
        'roof.tar',
        t.map((p) => q(...p, y1)),
      );
    };
    hip(-0.3, 13.2, -0.3, N - 0.4, eave - 0.2, g + 12, 4.1);
    hip(9.5, 16.4, 8, N - 0.4, eave - 0.2, g + 10.3, 2);
    for (const [u, n] of [
      [0.9, 9.6],
      [12.4, 3.4],
      [10, 2.6],
    ]) {
      const [x, z] = P(u, n);
      const c = out.at(x, 0, z, -0.717);
      c.use(brick).box(0, eave - 0.4, 0, 0.85, 3.9, 1.25);
      if (lod < 2)
        for (const [y, w] of [
          [2.4, 0.16],
          [3, 0.3],
          [3.3, 0.42],
        ])
          c.use(brick).box(0, eave + y, 0, 0.85 + w, 0.3, 1.25 + w);
      c.use(stone).box(0, eave + 3.6, 0, 1.15, 0.12, 1.55);
    }
    if (lod === 2) return;
    const U = 8.35;
    const lawn = level(...P(U, 24));
    const top = g + 0.05;
    const n = Math.max(3, Math.min(7, Math.round((top - lawn) / 0.16)));
    const yard = out.at(P(U, 15.45)[0], 0, P(U, 15.45)[1], Math.atan2(-0.657, -0.754));
    const rubble = { surface: 'stone.schist', tint: [150, 138, 120], wear: 0.4 };
    const cap = { surface: 'stone.sandstone', tint: [206, 178, 122], wear: 0.2 };
    yard
      .use({ surface: 'ground.gravel', tint: [176, 160, 136] })
      .box(0, lawn - 0.4, 1.1, 4.4, top - lawn + 0.4, 2.2, ['bottom']);
    for (let i = 0; i < n; i++)
      yard
        .use({ surface: 'concrete', tint: [150, 136, 116] })
        .box(0, lawn - 0.3, 2.2 + (n - i - 0.5) * 0.36, 4.2, ((top - lawn) * (i + 1)) / (n + 1) + 0.3, 0.36, [
          'bottom',
          'back',
        ]);
    const end = 2.2 + n * 0.36;
    for (const s of [-1, 1]) {
      for (const [z0, z1, y] of [
        [0.9, 2.4, top + 0.45],
        [2.4, end + 0.5, lawn + 0.75],
      ]) {
        yard.use(rubble).box(s * 2.45, lawn - 0.3, (z0 + z1) / 2, 0.42, y - lawn + 0.3, z1 - z0, ['bottom']);
        yard.use(cap).box(s * 2.45, y, (z0 + z1) / 2, 0.62, 0.16, z1 - z0 + 0.1);
      }
      yard
        .use({ surface: 'paint.matt', tint: [48, 64, 36], wear: 0.5 })
        .box(s * 6.9, lawn, 1.5, 8, top - lawn + 1.55, 1.3, ['bottom']);
      yard.use(rubble).box(s * 6.9, lawn - 0.3, 2.4, 8.4, top - lawn + 0.35, 0.4, ['bottom']);
      const edge = yard.at(s * 6.9 - 4, lawn - 0.05, 3);
      creeper(edge, 0, 8, 0, 0.75, { size: 0.42, cover: (x, y) => 0.95 - y * 0.7, tint: [96, 126, 58] });
      creeper(edge.at(0, 0, 0.35), 0, 8, 0, 0.45, {
        size: 0.36,
        cover: () => 0.55,
        tint: s < 0 ? [206, 156, 60] : [168, 96, 110],
      });
      creeper(yard.at(s * 6.9 - 4, top - 0.2, 2.14), 0, 8, 0, 1.55, {
        size: 0.5,
        cover: () => 0.9,
        tint: [78, 104, 52],
      });
    }
    const bed = yard.at(0, lawn, end + 7.5);
    bed.use('ground.mulch').lathe(
      0,
      -0.1,
      0,
      [
        [2.7, 0],
        [2.6, 0.24],
        [1.4, 0.4],
        [0, 0.45],
      ],
      lod === 0 ? 20 : 10,
    );
    for (let i = 0; i < 5; i++) {
      const tints = [
        [122, 138, 66],
        [170, 104, 56],
        [104, 124, 62],
        [186, 92, 104],
        [150, 136, 78],
      ];
      const cut = bed.at(0, 0.2, 0, (i * Math.PI) / 5).at(-2.4, 0, 0);
      for (const turned of [cut, cut.at(4.8, 0, 0, Math.PI)])
        creeper(turned, 0, 4.8, 0, 1.4, {
          size: 0.42,
          cover: (x, y) => (y < 1.45 - Math.abs(x - 2.4) * 0.48 ? 0.8 : 0),
          tint: tints[i],
        });
    }
  },
});
