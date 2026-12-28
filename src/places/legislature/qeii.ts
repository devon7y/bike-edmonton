// @ts-nocheck
import { campus, pane } from '../uofa/kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { even, flagpole, glazed, grid, strip, under } from './kit.ts';

const stone = { surface: 'panel.stone', tint: [220, 203, 172], wear: 0.25 };
const trim = { surface: 'panel.stone', tint: [208, 190, 158], wear: 0.2 };
const granite = { surface: 'panel.stone', tint: [138, 141, 144], wear: 0.2 };
const frame = { surface: 'steel.painted', tint: [116, 124, 128] };
const metal = { surface: 'panel.metal', tint: [168, 174, 180], wear: 0.1 };
const bluish = { surface: 'panel.metal', tint: [196, 206, 216], wear: 0.1 };
const pale = { surface: 'steel.painted', tint: [216, 218, 218] };
const wood = { surface: 'wood.varnished', tint: [214, 164, 104], wear: 0.1 };
const plants = { surface: 'roof.green' };
const glass = { room: 'office', blinds: 0.35 };
const clear = { room: 'lobby', mirror: 0.3, tint: [96, 128, 138] };

const G = 69.4;
const TOP = 110.6;
const floors = Array.from({ length: 10 }, (_, i) => 105.9 - 3.4 * i);

function side(out, a, b, low, xs, { piers = [], ground = true, top = TOP } = {}) {
  run(out.use(stone), a, b, (w, l) => {
    const rows = floors.filter((y) => y > low + 0.8);
    grid(w, l, low, top, xs, rows, 1.25, 1.85, { near: 83, frame, glass, sill: trim });
    if (ground && low < 72)
      for (const x of xs) pane(w, x - 0.7, x + 0.7, 71.3, 73.7, 0.02, { n: 1, m: 2, frame, glass });
    if (low < 72) w.use(granite).box(l / 2, G - 0.8, 0.06, l, 1.6 + 0.8, 0.14, ['back', 'bottom']);
    if (w.lod === 2) return;
    if (low < 72) w.use(trim).box(l / 2, 74.5, 0.06, l, 0.35, 0.14, ['back']);
    for (const x of piers) w.use(trim).box(x, 75.1, 0.09, 0.62, 34.6, 0.2, ['back', 'bottom']);
    w.use(trim).box(l / 2, top - 0.28, 0.05, l, 0.28, 0.14, ['back']);
    if (w.lod === 0)
      for (let x = 1.6; x < l - 1; x += 1.7) strip(w.use(trim), x - 0.3, x + 0.3, top - 1.35, top - 0.95, 0.04);
  });
}

function tower(b) {
  const five = [2.4, 4.6, 6.9, 9.1, 11.3];
  const eight = [3.9, 6.2, 8.5, 10.8, 13.1, 15.4, 17.7, 20.0];
  const between = (xs, list) => list.map((i) => (xs[i] + xs[i + 1]) / 2);
  const W = 81.3;
  const E = 80.3;
  side(b, [-971.9, 822.4], [-971.9, 836.3], G - 1, five, { piers: between(five, [0, 1, 2, 3]) });
  side(b, [-971.9, 836.3], [-957.5, 836.3], W, [2.6, 4.6, 8, 10.2, 12.6]);
  side(b, [-957.5, 836.3], [-957.5, 855.4], W, even(0.8, 18.3, 8), { top: 109.4 });
  side(b, [-957.5, 855.4], [-974.7, 855.4], W, [4.2, 6.2, 11.8, 14]);
  side(b, [-974.7, 855.4], [-974.7, 879.3], W - 0.2, eight, { piers: between(eight, [0, 1, 2, 3, 4, 5, 6]) });
  side(b, [-974.7, 879.3], [-957.5, 879.3], W, [3.2, 5.4, 11, 13]);
  side(b, [-957.5, 879.3], [-957.5, 895.3], W, even(0.8, 15.2, 7), { top: 109.4 });
  side(b, [-957.5, 895.3], [-971.7, 895.3], W, [1.8, 4.2, 6.4, 9.8, 11.8]);
  side(
    b,
    [-971.7, 895.3],
    [-971.7, 908],
    G - 1,
    five.map((x) => x - 0.4),
    { piers: between(five, [0, 1, 2, 3]).map((x) => x - 0.4) },
  );
  const long = [2.2, 4.4, 6.6, 8.8, 13, 15.2, 24, 26.2, 30.4, 32.6, 34.8, 37];
  const piers = [10.9, 17.4, 21.8, 28.3];
  side(b, [-971.7, 908], [-932.6, 908], G - 1, long, { piers });
  side(b, [-932.6, 822.4], [-971.9, 822.4], G - 1, long, { piers });
  for (const [p, q] of [
    [
      [-971.7, 908],
      [-932.6, 908],
    ],
    [
      [-932.6, 822.4],
      [-971.9, 822.4],
    ],
  ])
    run(b, p, q, (w) => pane(w, 19.25, 19.95, 76, 106.8, 0.03, { n: 1, m: 18, frame, glass }));
  side(
    b,
    [-932.6, 908],
    [-932.6, 895.3],
    G - 1,
    five.map((x) => x - 0.4),
    { piers: between(five, [0, 1, 2, 3]).map((x) => x - 0.4) },
  );
  side(b, [-932.6, 895.3], [-942, 895.3], E, [2.4, 4.6, 7]);
  side(b, [-942, 895.3], [-942, 877.2], E, even(0.6, 17.5, 8), { top: 109.4 });
  side(b, [-942, 877.2], [-934.2, 877.2], E, [2.6, 5]);
  const nine = even(1.2, 22.6, 9);
  side(b, [-934.2, 877.2], [-934.2, 853.4], E, nine, { piers: between(nine, [0, 1, 2, 3, 4, 5, 6, 7]) });
  side(b, [-934.2, 853.4], [-942, 853.4], E, [2.6, 5]);
  side(b, [-942, 853.4], [-942, 836.3], E, even(0.6, 16.5, 8), { top: 109.4 });
  side(b, [-942, 836.3], [-932.6, 836.3], E, [2.4, 4.8, 7]);
  side(b, [-932.6, 836.3], [-932.6, 822.4], G - 1, five, { piers: between(five, [0, 1, 2, 3]) });
  const flat = (x0, x1, z0, z1, y, look) =>
    lid(
      b,
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      y,
      look,
    );
  flat(-971.8, -932.7, 822.5, 836.2, TOP - 0.5, plants);
  flat(-971.6, -932.7, 895.4, 907.9, TOP - 0.5, plants);
  flat(-974.6, -934.3, 853.5, 879.2, TOP - 0.5, plants);
  flat(-957.4, -942.1, 836.3, 853.4, 109.1, 'roof.gravel');
  flat(-957.4, -942.1, 877.2, 895.3, 109.1, 'roof.gravel');
  for (const [z0, z1] of [
    [836.3, 855.4],
    [879.3, 895.3],
  ]) {
    const ring = [
      [-955, z0],
      [-955, z1],
      [-944, z1],
      [-944, z0],
    ];
    for (const [i, j] of [
      [0, 1],
      [2, 3],
    ])
      run(b, ring[i], ring[j], (w, l) => glazed(w, 0, l, 109, 112.2, 0, 1.6, 3, frame, clear));
    b.use(metal).box(-949.5, 112.3, (z0 + z1) / 2, 16.4, 0.35, z1 - z0 - 0.1);
  }
  for (const [x, z, w, d, y] of [
    [-951, 830.5, 11, 9, 113.6],
    [-945.5, 867, 11, 16, 115.8],
    [-951, 900.5, 13, 9, 113.4],
  ])
    b.use(bluish).box(x, 110, z, w, y - 110, d, ['bottom']);
  if (b.lod < 2) b.use(metal).box(-968.5, 110.4, 867, 4, 1.0, 4, ['bottom']);
}

function eastFront(b) {
  const H = 80.6;
  const s = b.use(stone);
  for (const [z0, z1] of [
    [895.3, 878.4],
    [851.9, 836.3],
  ])
    run(s, [-932.5, z0], [-932.5, z1], (w, l) => {
      const xs = even(0.4, l - 0.4, 6);
      grid(w, l, G - 1, H, xs, [71.2], 1.45, 3.4, { near: 80, frame, glass });
      for (const x of xs) pane(w, x - 0.65, x + 0.65, 76.7, 78.6, 0.02, { n: 1, m: 2, frame, glass });
      w.use(granite).box(l / 2, G - 0.8, 0.06, l, 2.1, 0.14, ['back', 'bottom']);
      if (w.lod < 2) w.use(trim).box(l / 2, 75.6, 0.06, l, 0.4, 0.2, ['back']);
      if (w.lod < 2) w.use(trim).box(l / 2, H - 0.3, 0.06, l, 0.3, 0.2, ['back']);
    });
  lid(
    b,
    [
      [-942, 836.4],
      [-932.6, 836.4],
      [-932.6, 853.4],
      [-942, 853.4],
    ],
    H - 0.3,
    'roof.gravel',
  );
  lid(
    b,
    [
      [-942, 877.2],
      [-932.6, 877.2],
      [-932.6, 895.2],
      [-942, 895.2],
    ],
    H - 0.3,
    'roof.gravel',
  );
  const [z0, z1, x] = [878.4, 851.9, -930.6];
  for (const [p, q] of [
    [
      [-934.4, z0],
      [x, z0],
    ],
    [
      [x, z1],
      [-934.4, z1],
    ],
  ])
    run(s, p, q, (w, l) => w.wall(0, l, G - 1, H + 1.2, []));
  lid(
    b,
    [
      [-934.3, z1],
      [x, z1],
      [x, z0],
      [-934.3, z0],
    ],
    H + 1.05,
    'roof.gravel',
  );
  run(s, [x, z0], [x, z1], (w, l) => {
    const holes = [
      { x: 2.2, y: 71.0, w: 6.7, h: 8.6 },
      { x: 10.4, y: 69.6, w: 5.6, h: 9.3 },
      { x: 17.6, y: 71.0, w: 6.7, h: 8.6 },
    ];
    w.wall(
      0,
      l,
      G - 1,
      H + 1.2,
      w.lod === 2 ? [] : holes.map((q) => ({ ...q, fill: 'none', sill: false, depth: 1.1 })),
      { thick: 1.1 },
    );
    const back = w.at(0, 0, w.lod === 2 ? 0.03 : -1.1);
    for (const q of [holes[0], holes[2]]) {
      if (w.lod < 2) back.use(stone).wall(q.x, q.x + q.w, q.y, q.y + q.h, []);
      for (let i = 0; i < 3; i++) {
        const m = q.x + 1.1 + i * 2.25;
        pane(back, m - 0.75, m + 0.75, 71.3, 74.9, 0.02, { n: 1, m: 2, frame: pale, glass });
        pane(back, m - 0.75, m + 0.75, 76.4, 78.8, 0.02, { n: 1, m: 2, frame: pale, glass });
      }
      for (const m of [q.x + 2.25, q.x + 4.5]) w.use(granite).box(m, 71.0, -0.35, 0.62, 8.6, 1.3, ['top', 'bottom']);
    }
    if (w.lod < 2) {
      back.use(stone).wall(10.4, 16, 69.6, 78.9, []);
      for (const d of [-1, 1]) {
        pane(back, 13.2 + d * 1.35 - 1.2, 13.2 + d * 1.35 + 1.2, 69.7, 72.3, 0.04, {
          n: 2,
          m: 1,
          frame: { surface: 'bronze' },
          glass: { room: 'lobby' },
          kind: 'doors',
        });
        pane(back, 13.2 + d * 1.35 - 1.2, 13.2 + d * 1.35 + 1.2, 72.6, 74.8, 0.04, {
          n: 2,
          m: 2,
          frame: { surface: 'bronze' },
          glass: { room: 'lobby' },
        });
      }
      back.use(granite).box(13.2, 74.85, 0.1, 5.5, 0.3, 0.24, ['back']);
      for (const d of [-1.55, 0, 1.55])
        pane(back, 13.2 + d - 0.65, 13.2 + d + 0.65, 76.6, d ? 78.2 : 78.6, 0.03, { n: 1, m: 2, frame: pale, glass });
      for (const d of [-1, 1])
        w.use(stone).face(
          d < 0
            ? [
                [10.4, 77.8, 0.01],
                [13.2, 78.95, 0.01],
                [10.4, 78.95, 0.01],
              ]
            : [
                [16, 77.8, 0.01],
                [16, 78.95, 0.01],
                [13.2, 78.95, 0.01],
              ],
        );
      w.use(trim).box(l / 2, H + 0.95, 0.06, l, 0.28, 0.2, ['back']);
      w.use(trim).box(13.2, 79.7, 0.2, 1.3, 1.9, 0.4, ['back']);
      for (const d of [-1, 1]) w.use(trim).box(13.2 + d * 1.05, 79.6, 0.15, 0.7, 1.7, 0.3, ['back']);
      w.use(trim).box(13.2, 81.6, 0.2, 0.8, 0.7, 0.35, ['back']);
    }
    if (!w.lod)
      for (const [t, m, k] of [
        ['FEDERAL', 5.7, 5.3],
        ['PUBLIC', 13.2, 4.3],
        ['BUILDING', 20.6, 5.7],
      ])
        w.sign(m, 80.05, 0.03, k, 0.62, { text: t, letters: 'grotesk.bold', ink: [150, 132, 104] });
    w.use(granite).box(1.1, G - 0.8, 0.06, 2.2, 2.3, 0.14, ['back', 'bottom']);
    w.use(granite).box(l - 1.1, G - 0.8, 0.06, 2.2, 2.3, 0.14, ['back', 'bottom']);
    if (w.lod < 2) {
      const g = w.use(granite);
      for (let i = 0; i < 6; i++)
        g.box(13.2, 68.2, 0.25 + (5 - i) * 0.36 + 0.18, 6.4, 0.25 + i * 0.22 + 0.05, 0.38, ['back', 'bottom']);
      for (const d of [-1, 1]) g.box(13.2 + d * 8.1, 68, 2.3, 9.4, 2.1, 0.5, ['bottom']);
    }
  });
  if (!b.lod)
    run(b, [-934.2, 877.2], [-934.2, 853.4], (w) => {
      for (const m of even(1.2, 22.6, 9).slice(2, 7)) w.use(trim).box(m, 84.0, 0.06, 1.0, 1.0, 0.16, ['back']);
    });
}

function pavilion(b) {
  const f = 69.55;
  run(b, [-1000.8, 836.2], [-1000.8, 896.4], (w, l) => {
    const white = pale;
    glazed(w, 4.5, 55, 78, 81.0, -0.6, 1.62, 1.6, frame, clear);
    glazed(w, 16.6, 55, f, 78, -0.6, 1.62, 2.1, frame, clear);
    const s = w.use({ surface: 'panel.stone', tint: [206, 200, 190], wear: 0.15 });
    s.wall(
      0,
      16.6,
      f - 1,
      78,
      w.lod === 2
        ? []
        : [3.45, 6.05, 8.75, 11.4, 14.05].map((x) => ({
            x: x - 0.25,
            y: 72.2,
            w: 0.5,
            h: 3.7,
            fill: 'none',
            sill: false,
            depth: 0.5,
          })),
      { thick: 0.5 },
    );
    if (w.lod < 2) {
      w.use({ surface: 'glass.dark' }).face([
        [0.3, 72, -0.48],
        [16.4, 72, -0.48],
        [16.4, 76.2, -0.48],
        [0.3, 76.2, -0.48],
      ]);
      for (const [p, q] of [
        [0, 3.1],
        [3.75, 5.75],
        [6.4, 8.45],
        [9.05, 11.1],
        [11.75, 13.75],
        [14.4, 16.6],
      ])
        strip(w.use(granite), p, q, f - 0.5, 72.15, 0.03);
    }
    w.use(metal).box(8.3, 78, -0.3, 16.6, 0.12, 1.2);
    for (const x of [1.4, 9.8, 19.5, 29.2, 38.9, 48.6, 58.3])
      w.use(white).lathe(
        x,
        x < 16 ? 78 : f,
        0.9,
        [
          [0.24, 0],
          [0.24, x < 16 ? 3.2 : 11.6],
        ],
        w.lod ? 6 : 10,
      );
    w.use(metal).box(51.2, 75.5, 0.4, 18, 0.5, 3.4);
    if (w.lod < 2)
      w.balustrade(
        [
          [42.2, 2.0],
          [60.2, 2.0],
        ],
        76,
        1.15,
        'glass',
      );
    if (w.lod === 2) return;
    const portal = (x0, x1, h) => {
      w.use(pale).box((x0 + x1) / 2, f, -0.35, x1 - x0, h, 0.6, ['back', 'bottom']);
      const n = Math.round((x1 - x0) / 2.7);
      for (let i = 0; i < n; i++) {
        const m = x0 + ((i + 0.5) * (x1 - x0)) / n;
        pane(w, m - 1.05, m + 1.05, f + 0.05, f + 2.3, -0.03, {
          n: 2,
          m: 1,
          frame: pale,
          glass: { room: 'lobby' },
          kind: 'doors',
        });
        pane(w, m - 1.05, m + 1.05, f + 2.45, f + h - 0.2, -0.03, {
          n: 1,
          m: 1,
          frame: pale,
          glass: { room: 'lobby' },
        });
      }
    };
    portal(25, 33.3, 3.6);
    portal(40.5, 46, 2.6);
    const shape = (tint, list) => {
      const q = list.map(([x, y]) => [16.6 + (x - 657) / 22.3, f + (890 - y) / 22.3, -0.55]);
      const area = q.reduce((sum, p, i) => sum + p[0] * q[(i + 1) % q.length][1] - q[(i + 1) % q.length][0] * p[1], 0);
      w.use({ surface: 'paint.gloss', tint, wear: 0 }).face(area < 0 ? q.reverse() : q);
    };
    for (const [tint, q] of [
      [
        [40, 120, 92],
        [
          [782, 740],
          [782, 712],
          [846, 765],
          [846, 793],
        ],
      ],
      [
        [232, 126, 44],
        [
          [806, 826],
          [806, 800],
          [844, 762],
          [844, 790],
        ],
      ],
      [
        [36, 128, 100],
        [
          [877, 702],
          [877, 668],
          [914, 700],
          [914, 734],
        ],
      ],
      [
        [70, 62, 150],
        [
          [877, 758],
          [877, 730],
          [914, 700],
          [914, 728],
        ],
      ],
      [
        [226, 150, 40],
        [
          [916, 760],
          [932, 745],
          [916, 736],
        ],
      ],
      [
        [60, 170, 190],
        [
          [958, 770],
          [958, 736],
          [981, 706],
          [981, 744],
        ],
      ],
      [
        [196, 60, 130],
        [
          [958, 788],
          [958, 762],
          [985, 778],
          [985, 806],
        ],
      ],
      [
        [214, 74, 52],
        [
          [1016, 700],
          [1016, 668],
          [1036, 684],
          [1036, 712],
        ],
      ],
      [
        [52, 150, 84],
        [
          [1004, 770],
          [1004, 748],
          [1033, 726],
          [1033, 748],
        ],
      ],
      [
        [70, 150, 210],
        [
          [1060, 730],
          [1076, 712],
          [1060, 692],
        ],
      ],
      [
        [230, 140, 50],
        [
          [1082, 696],
          [1102, 694],
          [1082, 680],
        ],
      ],
      [
        [90, 80, 170],
        [
          [948, 712],
          [962, 706],
          [948, 696],
        ],
      ],
      [
        [150, 196, 60],
        [
          [846, 730],
          [862, 714],
          [846, 700],
        ],
      ],
    ])
      shape(tint, q);
    for (const x of [29.5, 43.5, 57.4]) {
      w.use({ surface: 'plastic', tint: [30, 30, 32] }).lathe(
        x,
        f - 0.1,
        5,
        [
          [0.6, 0],
          [1.05, 0.5],
          [1.25, 1.2],
          [1.1, 1.2],
        ],
        12,
      );
      w.use({ surface: 'ground.grass', tint: [190, 220, 170] }).lathe(
        x,
        f + 0.95,
        5,
        [
          [1.1, 0],
          [0.8, 0.7],
          [0, 1.1],
        ],
        8,
      );
    }
  });
  run(b, [-1000.8, 896.4], [-972, 896.4], (w, l) => {
    glazed(w, 0.6, l, f, 81, -5, 1.62, 2.1, frame, clear);
    w.use(metal).box(l / 2 - 1, 75.5, -2.3, l - 4, 0.5, 5);
    if (w.lod < 2)
      w.balustrade(
        [
          [1, 0.1],
          [l - 2, 0.1],
        ],
        76,
        1.15,
        'glass',
      );
    for (const x of [9, 18])
      w.use(pale).lathe(
        x,
        f,
        -0.6,
        [
          [0.24, 0],
          [0.24, 11.6],
        ],
        8,
      );
  });
  run(b, [-972, 836.2], [-1000.8, 836.2], (w, l) => {
    w.use({ surface: 'panel.stone', tint: [206, 200, 190], wear: 0.15 }).wall(0, l, f - 1, 78, []);
    glazed(w, 0, l - 0.6, 78, 81, -0.6, 1.62, 1.6, frame, clear);
  });
  const [x0, x1, z0, z1] = [-1005.4, -971, 831.8, 900.8];
  const edge = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  b.use(metal).sweep(
    edge,
    0,
    [
      [0, 81.75],
      [0, 82.35],
      [-0.6, 82.35],
      [-0.6, 82.1],
    ],
    { closed: true },
  );
  under(b.use(metal), [
    [x0, 81.75, z0],
    [x0 + 4.6, 80.95, z0 + 4.4],
    [x0 + 4.6, 80.95, z1 - 4.4],
    [x0, 81.75, z1],
  ]);
  under(b.use(metal), [
    [x0, 81.75, z1],
    [x0 + 4.6, 80.95, z1 - 4.4],
    [x1, 80.95, z1 - 4.4],
    [x1, 81.75, z1],
  ]);
  under(b.use(metal), [
    [x1, 81.75, z0],
    [x1, 80.95, z0 + 4.4],
    [x0 + 4.6, 80.95, z0 + 4.4],
    [x0, 81.75, z0],
  ]);
  under(b.use(wood), [
    [x0 + 4.6, 80.96, z0 + 4.4],
    [x0 + 4.6, 80.96, z1 - 4.4],
    [x1, 80.96, z1 - 4.4],
    [x1, 80.96, z0 + 4.4],
  ]);
  lid(
    b,
    [
      [x0 + 0.6, z0 + 0.6],
      [x1, z0 + 0.6],
      [x1, z1 - 0.6],
      [x0 + 0.6, z1 - 0.6],
    ],
    82.12,
    plants,
  );
  if (b.lod < 2)
    for (const z of [848, 866, 884]) {
      const q = [
        [-990, z - 2.4],
        [-990, z + 2.4],
        [-985, z + 2.4],
        [-985, z - 2.4],
      ];
      for (let i = 0; i < 4; i++)
        b.use({ surface: 'glass.dark', tint: [150, 170, 180] }).face([
          [q[i][0], 82.2, q[i][1]],
          [q[(i + 1) % 4][0], 82.2, q[(i + 1) % 4][1]],
          [-987.5, 83.9, z],
        ]);
    }
  if (b.lod < 2)
    ['canada', 'flag.cloth.navy', 'flag.cloth.navy', 'canada'].forEach((t, i) =>
      flagpole(b, -998 + i * 4.5, 912, 69.4, 9, t, { size: 2.2 }),
    );
}

export const qeii = campus({
  id: 'leg-queen-elizabeth',
  name: 'Queen Elizabeth II Building',
  at: [-962, 866],
  base: 69.4,
  radius: 66,
  height: 48,
  replaces: [228271],
  stop: [
    [
      [-1000.8, 836.2],
      [-972, 836.2],
      [-972, 822.4],
      [-932.5, 822.4],
      [-932.5, 851.9],
      [-930.6, 851.9],
      [-930.6, 878.4],
      [-932.5, 878.4],
      [-932.5, 908],
      [-971.8, 908],
      [-971.8, 896.4],
      [-1000.8, 896.4],
    ],
  ],
  build(b) {
    tower(b);
    eastFront(b);
    pavilion(b);
  },
});

function gatehouse(b, x0, x1, z0, z1, y, high, solid = [], tilt = 1.3) {
  const [a, c, d, e] = [x0 + 2.2, x1 - 2.2, z0 + 1.6, z1 - 2.2];
  const ring = [
    [a, d],
    [a, e],
    [c, e],
    [c, d],
  ];
  ring.forEach((p, i) =>
    run(b, p, ring[(i + 1) % 4], (w, l) => {
      if (solid.includes(i))
        return w
          .use({ surface: 'panel.stone', tint: [214, 202, 176], wear: 0.15 })
          .wall(0, l, y - 0.8, y + high - tilt, []);
      glazed(w, 0, l, y, y + high - tilt, 0, 1.6, 3.8, frame, clear);
      if (w.lod === 0)
        for (const x of [0.15, l - 0.15]) w.use(frame).box(x, y, 0, 0.3, high - tilt, 0.3, ['bottom', 'top']);
      w.use(granite).wall(0, l, y - 0.8, y, []);
    }),
  );
  const [top, low] = [y + high, y + high - tilt];
  const o = [
    [x0, z0],
    [x0, z1],
    [x1, z1],
    [x1, z0],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    under(b.use(wood), [
      [o[j][0], top - 0.3, o[j][1]],
      [o[i][0], top - 0.3, o[i][1]],
      [ring[i][0], low, ring[i][1]],
      [ring[j][0], low, ring[j][1]],
    ]);
  }
  b.use({ surface: 'panel.metal', tint: [226, 228, 226], wear: 0.1 }).sweep(
    o,
    0,
    [
      [0, top - 0.32],
      [0, top],
      [-0.9, top],
      [-0.9, top - 0.25],
    ],
    { closed: true },
  );
  lid(
    b,
    [
      [x0 + 0.9, z0 + 0.9],
      [x1 - 0.9, z0 + 0.9],
      [x1 - 0.9, z1 - 0.9],
      [x0 + 0.9, z1 - 0.9],
    ],
    top - 0.24,
    plants,
  );
}

const gate = (id, name, replaces, [x0, x1, z0, z1], y, high, solid, tilt) =>
  campus({
    id,
    name,
    at: [(x0 + x1) / 2, (z0 + z1) / 2],
    base: y,
    radius: Math.hypot(x1 - x0, z1 - z0) / 2 + 1,
    height: high + 1,
    replaces: [replaces],
    stop: [
      [
        [x0 + 2, z0 + 1.5],
        [x1 - 2, z0 + 1.5],
        [x1 - 2, z1 - 2],
        [x0 + 2, z1 - 2],
      ],
    ],
    build: (b) => gatehouse(b, x0, x1, z0, z1, y, high, solid, tilt),
  });

export const gatehouses = [
  gate('leg-gatehouse-east', 'East Gatehouse', 228272, [-1023, -1003.1, 821.3, 836.5], 68.75, 5.3, [3]),
  gate('leg-gatehouse-west', 'West Gatehouse', 228257, [-1097.7, -1049, 822.2, 836.6], 68.5, 5.2, [0, 3]),
  gate(
    'leg-garden-house',
    'Garden house by the Bowker Building',
    228256,
    [-1096.1, -1076.2, 898.7, 912.2],
    68.3,
    5.2,
    [0, 1],
  ),
  gate('leg-gatehouse-south', 'South Gatehouse', 228255, [-1068, -1047.7, 923.4, 929], 67.9, 4.0, [0, 3], 0.7),
];
