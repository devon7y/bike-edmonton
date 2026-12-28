// @ts-nocheck
import { campus, pane, sides } from '../uofa/kit.ts';
import { lid, run } from '../uofa/facade.ts';
import { even, glazed, grid, slabs, strip, under } from './kit.ts';

const office = { room: 'office', blinds: 0.3 };
const dark = { room: 'office', mirror: 0.3, tint: [74, 82, 88] };
const black = { surface: 'steel.painted', tint: [52, 54, 56] };
const rect = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];
const cream = (r, g, b) => ({ surface: 'panel.stone', tint: [r, g, b], wear: 0.25 });

function box(out, look, x0, x1, z0, z1, y0, y1) {
  out.use(look).box((x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, ['bottom']);
}

const tower = (id, name, replaces, ring, base, high, build) => {
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return campus({
    id,
    name,
    at: [(x0 + x1) / 2, (z0 + z1) / 2],
    base,
    radius: Math.hypot(x1 - x0, z1 - z0) / 2 + 2,
    height: high,
    replaces: [].concat(replaces),
    stop: [ring],
    build,
  });
};

const nine = rect(-1137.1, -1104.4, 705.4, 769.2);
const tower109 = tower('leg-tower-109', '9925 109 Street', 228261, nine, 68.8, 50, (b) => {
  const c = cream(196, 188, 172);
  const [y0, y1, top] = [76.4, 110.6, 114.6];
  const floors = 11;
  const step = (y1 - y0) / floors;
  sides(b, nine, (w, l) => {
    const wide = l < 40;
    const n = wide ? 3 : 14;
    const inset = wide ? 5.2 : 1.2;
    const xs = Array.from({ length: n + 1 }, (_, i) => inset + (i * (l - 2 * inset)) / n);
    glazed(w, inset, l - inset, 68.6, y0 - 0.6, -1.6, 2.4, 3.6, black, { room: 'shop' });
    w.use(c).face([
      [0, y0 - 0.6, -1.6],
      [l, y0 - 0.6, -1.6],
      [l, y0 - 0.6, 0],
      [0, y0 - 0.6, 0],
    ]);
    w.wall(0, l, y0 - 0.6, y0, []);
    w.wall(0, l, y1, top, []);
    const z = w.lod === 2 ? 0.03 : -0.55;
    if (w.lod < 2)
      for (const [p, q] of [
        [0, inset],
        [l - inset, l],
      ])
        w.wall(p, q, 67.8, y1, []);
    else w.wall(0, l, 67.8, y1, []);
    for (let f = 0; f < floors; f++) {
      const y = y0 + f * step;
      for (let i = 0; i < n; i++) {
        if (w.lod === 2 && !wide) {
          if (!i) pane(w, inset, l - inset, y + 1.3, y + step, z, { n: 14, m: 1, frame: c, glass: dark });
          continue;
        }
        pane(w, xs[i] + 0.4, xs[i + 1] - 0.4, y + 1.25, y + step, z, {
          n: wide ? 5 : 2,
          m: 1,
          frame: black,
          glass: dark,
        });
      }
      if (w.lod < 2) w.use(c).box(l / 2, y - 0.02, z + 0.12, l - 2 * inset, 1.28, 0.3, ['back', 'left', 'right']);
    }
    slabs(w.use(c), xs, 67.8, y1, wide ? 0.9 : 0.8, 0.95, w.lod === 2 ? 0.02 : -0.7);
  });
  lid(b, nine, top - 0.5, 'roof.gravel');
  box(b, cream(176, 172, 164), -1126, -1113, 716, 744, 113.8, 117.4);
});

const lab = rect(-1089.7, -1052.6, 762.9, 788.7);
const labour = tower('leg-labour', 'Labour Building', 228266, lab, 68.3, 45, (b) => {
  const c = cream(222, 218, 206);
  sides(b, lab, (w, l) => {
    const n = Math.round(l / 2.65);
    const xs = Array.from({ length: n + 1 }, (_, i) => 0.55 + (i * (l - 1.1)) / n);
    const z = w.lod === 2 ? 0.02 : -0.7;
    glazed(w, 1.5, l - 1.5, 68.2, 73, w.lod === 2 ? 0.02 : -3, 2.6, 4, black, { room: 'lobby' });
    w.use(c).face([
      [0, 73, -3],
      [l, 73, -3],
      [l, 73, 0],
      [0, 73, 0],
    ]);
    glazed(w, 0, l, 73, 106, z, 1.33, 1.75, black, dark);
    for (const [y0, y1] of [
      [73.6, 87.2],
      [89.4, 102.6],
    ]) {
      slabs(w.use(c), xs, y0, y1, 1.15, 0.7, z);
      if (w.lod === 2) continue;
      w.use(c).box(l / 2, y0 - 0.6, -0.33, l, 0.75, 0.75, ['back']);
      w.use(c).box(l / 2, y1 - 0.2, -0.33, l, 0.9, 0.75, ['back']);
      if (!w.lod)
        for (const x of xs.slice(0, -1))
          for (const [d, s] of [
            [0.575, 1],
            [(l - 1.1) / n - 0.575, -1],
          ]) {
            const q = [
              [x + d, y1 - 0.9, 0.01],
              [x + d + s * 0.4, y1 - 0.2, 0.01],
              [x + d, y1 - 0.2, 0.01],
            ];
            w.use(c).face(s > 0 ? q : [...q].reverse());
          }
    }
    slabs(w.use(c), xs, 67.8, 107, 0.5, w.lod === 2 ? 0.75 : 0.85, z);
    w.use(c).box(l / 2, 106.1, 0.05, l + 0.3, 0.9, 1.0, ['back']);
  });
  lid(b, lab, 106.6, 'roof.gravel');
  box(b, cream(214, 212, 206), -1080, -1066, 771, 780.5, 106.6, 112);
});

const gwl = rect(-1085.8, -1057.2, 705.4, 748.4);
const greatWest = tower('leg-great-west', 'Great West Life Building', [228265, 228267], gwl, 68.3, 46, (b) => {
  const c = cream(170, 170, 166);
  sides(b, gwl, (w, l) => {
    glazed(w, 0, l, 77, 107.6, 0, 1.55, 1.8, black, { room: 'office', mirror: 0.75, tint: [62, 70, 78] });
    const z = w.lod === 2 ? 0 : -3.4;
    glazed(w, 1, l - 1, 68, 77, z, 2.4, 3, black, { room: 'lobby', mirror: 0.3 });
    w.use(black).face([
      [0, 77, -3.4],
      [l, 77, -3.4],
      [l, 77, 0],
      [0, 77, 0],
    ]);
    slabs(
      w.use(c),
      even(0, l, Math.round(l / 7)).flatMap((x) => [x]),
      67.8,
      77,
      1.1,
      1.1,
      -1.3,
    );
    w.use(black).wall(0, l, 107.6, 108.3, []);
  });
  lid(b, gwl, 107.7, 'roof.gravel');
  box(b, cream(216, 216, 212), -1081, -1060, 714, 742, 107.7, 112.6);
  box(b, cream(120, 110, 102), -1063.9, -1061, 748.4, 762.8, 67, 94);
});

const petro = [
  [-1012.3, 641.7],
  [-1012.2, 687.2],
  [-1006, 690.4],
  [-1006, 714.6],
  [-1019, 717.5],
  [-1019, 749.5],
  [-1009.6, 752.4],
  [-989.9, 752.4],
  [-981.9, 749.3],
  [-981.9, 715.2],
  [-980, 709],
  [-980, 697.2],
  [-984.6, 679.5],
  [-984.7, 641.5],
];
const petroleum = tower('leg-petroleum', 'Petroleum Plaza', 228268, petro, 68, 52, (b) => {
  const c = cream(224, 222, 214);
  const shaft = (ring, top) => {
    sides(b, ring, (w, l) => {
      const z = 0.02;
      glazed(w, 0, l, 72.5, top - 0.7, z, 1.2, 3.6, black, { ...dark, mirror: 0.2 });
      const n = Math.max(1, Math.round(l / (w.lod === 2 ? 2.4 : 1.2)));
      slabs(
        w.use(c),
        Array.from({ length: n + 1 }, (_, i) => (i * l) / n),
        w.lod === 2 ? 72 : 71.2,
        top,
        w.lod === 2 ? 1.1 : 0.56,
        w.lod === 2 ? 0.1 : 0.42,
      );
      glazed(w, 0, l, 67.8, 72.5, 0.01, 2.4, 4, black, { room: 'lobby' });
      w.use(black).wall(0, l, top - 0.8, top - 0.2, []);
    });
    lid(b, ring, top - 0.4, 'roof.gravel');
  };
  const cut = (x0, x1, z0, z1, k) => [
    [x0, z0 + k],
    [x0, z1 - k],
    [x0 + k, z1],
    [x1 - k, z1],
    [x1, z1 - k],
    [x1, z0 + k],
    [x1 - k, z0],
    [x0 + k, z0],
  ];
  shaft(cut(-1012.2, -986.4, 641.6, 690.3, 2.6), 115.4);
  shaft(cut(-1018.9, -983, 715.2, 751.4, 2.6), 115.4);
  box(b, black, -1009, -989.6, 650, 687, 115, 118.6);
  box(b, black, -1012, -987, 721, 747, 115, 119);
  box(b, c, -1005.9, -980, 690.3, 715.2, 71.6, 73.4);
  b.use(c).box(-985, 67, 703, 9, 6, 18, ['bottom']);
  run(b, [-1005, 690.4], [-1005, 715.1], (w, l) => glazed(w, 0, l, 67.8, 71.6, 0, 2.2, 3.8, black, { room: 'lobby' }));
});

const wcb = [
  [-969.1, 726.6],
  [-969, 762],
  [-972.3, 762],
  [-972.3, 785.5],
  [-933, 785.3],
  [-933, 726.3],
];
const compensation = tower('leg-107-street', '9912 107 Street', 228270, wcb, 68.3, 37, (b) => {
  const c = cream(226, 214, 192);
  const bands = (ring, y0, y1, blank = []) => {
    sides(b, ring, (w, l) => {
      w.use(c).wall(0, l, y0, y1, []);
      const [p, q] = [0.05, l - 0.05];
      for (let y = 70.4; y < y1 - 1.8; y += 3.62)
        if (y > y0 && l > 5)
          glazed(
            w,
            p,
            q,
            y,
            y + 1.45,
            0.03,
            1.5,
            2,
            { surface: 'bronze', tint: [120, 104, 88] },
            { room: 'office', blinds: 0.6, tint: [120, 112, 104] },
          );
      if (w.lod === 0)
        for (let y = 73.2; y < y1; y += 3.62)
          if (y > y0) strip(w.use(cream(168, 158, 140)), 0, l, y - 0.1, y - 0.06, 0.02);
      void blank;
    });
    lid(b, ring, y1 - 0.5, 'roof.gravel');
    sides(b, ring, (w, l) => w.use(c).box(l / 2, y1 - 0.5, -0.2, l, 0.5, 0.4, ['bottom']));
  };
  bands(rect(-969.1, -933, 726.6, 762), 67.6, 104.2);
  bands(rect(-972.3, -933, 762.1, 785.4), 67.6, 81.4);
  box(b, c, -957.2, -944.9, 718.8, 727, 67, 104.4);
  box(b, c, -956.5, -945.5, 761.5, 770.5, 81, 104.4);
  box(b, c, -953.5, -947.6, 785, 788, 67, 82.4);
  box(b, cream(200, 196, 186), -953, -946, 742, 752, 103.7, 105.6);
  b.use(c).box(-930.4, 72, 765.6, 5.2, 1.9, 8.6, []);
  for (const z of [762.2, 769]) b.use(c).box(-928.6, 67.4, z, 0.7, 4.7, 0.7, ['top', 'bottom']);
  if (b.lod < 2)
    run(b, [-927.8, 769.9], [-927.8, 761.3], (w) => {
      strip(w.use(cream(240, 240, 238)), 2.6, 6.2, 72.2, 73.7, 0.03);
      if (!w.lod) w.sign(4.4, 72.95, 0.05, 2.4, 1.0, { text: 'wcb', letters: 'grotesk.bold', ink: [40, 92, 170] });
    });
});

const ox = rect(-842.3, -810.1, 908, 958.2);
const oxbridge = tower('leg-oxbridge', 'Oxbridge Place', 228274, ox, 67.8, 52, (b) => {
  const c = cream(126, 110, 94);
  sides(b, ox, (w, l) => {
    glazed(
      w,
      0,
      l,
      72,
      115.4,
      0.02,
      1.4,
      3.35,
      { surface: 'panel.stone', tint: [104, 90, 78] },
      { room: 'office', mirror: 0.35, tint: [70, 66, 62] },
    );
    const n = Math.round(l / 2.85);
    for (let i = 0; i < 13 && w.lod < 2; i++) strip(w.use(c), 0, l, 72 + i * 3.35 - 0.1, 72 + i * 3.35 + 1.25, 0.05);
    slabs(
      w.use(c),
      Array.from({ length: n + 1 }, (_, i) => (i * l) / n),
      67.4,
      115.4,
      0.62,
      0.6,
    );
    glazed(w, 0, l, 67.4, 71.9, 0.01, 2.4, 4, black, { room: 'lobby' });
    w.use(c).wall(0, l, 115.4, 117.8, []);
  });
  lid(b, ox, 117.3, 'roof.gravel');
  box(b, cream(112, 100, 88), -833, -819, 922, 944, 117.3, 119.4);
});

const hau = rect(-1126, -1056.4, 940.2, 957.8);
const haultain = tower('leg-haultain', 'Sir Frederick W. Haultain Building', 228254, hau, 65.7, 36, (b) => {
  const c = cream(214, 204, 182);
  const t = cream(198, 188, 166);
  const roofLook = { surface: 'panel.metal', tint: [74, 68, 64], wear: 0.2 };
  const rows = Array.from({ length: 7 }, (_, i) => 68.2 + i * 3.55);
  const frame = { surface: 'steel.painted', tint: [196, 198, 196] };
  const [G, H] = [64.6, 93.2];
  const strips = (w, x0, n) => {
    for (const y of rows)
      for (let i = 0; i < n; i++)
        pane(w, x0 + i * 6.1, x0 + i * 6.1 + 5.5, y, y + 1.9, 0.02, {
          n: 4,
          m: 2,
          frame,
          glass: { ...office, tint: [120, 140, 150] },
        });
    if (w.lod < 2)
      for (const y of rows) w.use(t).box(x0 + n * 3.05 - 0.3, y - 0.25, 0.08, n * 6.1 - 0.2, 0.25, 0.2, ['back']);
  };
  sides(b, hau, (w, l) => {
    w.use(c).wall(0, l, G, H, []);
    if (l > 30) {
      strips(w, 2.2, 4);
      strips(w, l - 26, 4);
    } else
      for (const x of [3.6, 8.8, 14])
        for (const y of rows) pane(w, x - 1.3, x + 1.3, y, y + 1.9, 0.02, { n: 2, m: 2, frame, glass: office });
  });
  const mid = rect(-1096, -1083.9, 935.8, 958.6);
  sides(b, mid, (w, l) => {
    w.use(c).wall(0, l, G, 97.6, []);
    if (l < 15)
      for (const y of rows.concat(93.2))
        for (const x of [2.2, 5.2, 8.6])
          pane(w, x - 0.45, x + 0.45, y + 0.6, y + 1.5, 0.02, { n: 1, m: 1, frame, glass: office });
  });
  lid(b, mid, 97.6, 'roof.gravel');
  box(b, c, -1095.5, -1084.4, 941, 951, 97, 100.6);
  for (const [x0, x1] of [
    [-1123, -1096],
    [-1083.9, -1058.6],
  ]) {
    const low = rect(x0, x1, 941.4, 956.6);
    const high = rect(x0 + 1.6, x1 - (x1 > -1070 ? 1.6 : 0), 943, 955);
    low.forEach((p, i) => {
      const j = (i + 1) % 4;
      b.use(roofLook).face([
        [p[0], H, p[1]],
        [low[j][0], H, low[j][1]],
        [high[j][0], 97.7, high[j][1]],
        [high[i][0], 97.7, high[i][1]],
      ]);
    });
    lid(b, high, 97.7, 'roof.gravel');
  }
  lid(b, hau, H, 'roof.gravel');
  sides(b, hau, (w, l) => w.use(c).box(l / 2, H - 0.1, -0.2, l, 0.6, 0.4, ['bottom']));
});

const wave = rect(-1129.8, -1105.1, 916.4, 935.8);
const annex = tower('leg-annex', 'Service entrance of the Government Centre', 228253, wave, 65.9, 11, (b) => {
  const c = cream(214, 206, 186);
  const orange = { surface: 'paint.matt', tint: [206, 122, 56], wear: 0.1 };
  const G = 64.9;
  const line = (n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [t, 72.0 + (t < 0.45 ? 3.2 * Math.sin((Math.PI * t) / 0.45) : 0)];
    });
  const pts = line(b.lod ? 10 : 20);
  run(b, [-1128.6, 916.4], [-1128.6, 935.8], (w, l) => {
    w.use(c).wall(0, l, G, 72, []);
    w.use({ surface: 'panel.metal', tint: [188, 186, 176] }).face([
      [0, 72, 0],
      ...pts
        .filter((p) => p[0] <= 0.46)
        .map(([t, y]) => [t * l, y, 0])
        .reverse()
        .slice(0, -1)
        .reverse()
        .reverse(),
    ]);
    strip(w.use({ surface: 'steel.painted', tint: [168, 160, 140] }), 9.4, 15.4, G + 0.8, 69.6, 0.04);
    strip(w.use(black), 16.6, 18.4, G + 0.8, 68.4, 0.04);
    if (!w.lod)
      for (let y = 70; y < 74.4; y += 0.35)
        strip(
          w.use({ surface: 'steel.painted', tint: [140, 140, 134] }),
          2.4 + Math.max(0, y - 72.4) * 0.9,
          6.6 - Math.max(0, y - 72.4) * 0.9,
          y,
          y + 0.12,
          0.05,
        );
  });
  for (const [p, q] of [
    [
      [-1128.6, 935.8],
      [-1105.1, 935.8],
    ],
    [
      [-1105.1, 935.8],
      [-1105.1, 916.4],
    ],
    [
      [-1105.1, 916.4],
      [-1128.6, 916.4],
    ],
  ])
    run(b.use(c), p, q, (w, l) => w.wall(0, l, G, 72, []));
  for (let i = 0; i + 1 < pts.length; i++) {
    const [[t0, y0], [t1, y1]] = [pts[i], pts[i + 1]];
    const [z0, z1] = [916.1 + t0 * 20, 916.1 + t1 * 20];
    const [x0, x1] = [-1130.4, -1105];
    b.use({ surface: 'panel.metal', tint: [150, 146, 138] }).face([
      [x0, y0 + 0.5, z0],
      [x0, y1 + 0.5, z1],
      [x1, y1 + 0.5, z1],
      [x1, y0 + 0.5, z0],
    ]);
    b.use(orange).face([
      [x0, y0 - 0.1, z0],
      [x0, y1 - 0.1, z1],
      [x0, y1 + 0.5, z1],
      [x0, y0 + 0.5, z0],
    ]);
    under(b.use(orange), [
      [x0, y0 - 0.1, z0],
      [x0, y1 - 0.1, z1],
      [-1128.5, y1 - 0.1, z1],
      [-1128.5, y0 - 0.1, z0],
    ]);
  }
});

const point = [
  [-978.8, 950.9],
  [-994.5, 965.9],
  [-981.8, 979.1],
  [-966.1, 964.1],
];
const prospect = tower('leg-prospect-point', 'Prospect Point', 228250, point, 65.9, 6, (b) => {
  sides(b, point, (w, l) => {
    w.use(cream(176, 176, 172)).wall(0, l, 60, 70.25, []);
    if (w.lod < 2) w.use(cream(204, 204, 200)).box(l / 2, 70.05, -0.2, l, 0.3, 0.6, ['bottom']);
  });
  lid(b, point, 70.26, 'ground.granite');
  if (b.lod < 2)
    b.balustrade(
      [
        [-993.9, 965.9],
        [-981.8, 978.5],
        [-966.8, 964.1],
      ],
      70.3,
      1.1,
      'glass',
    );
});

const ter = [
  [-827.5, 1341.8],
  [-827.5, 1379.4],
  [-820, 1379.5],
  [-819.8, 1420],
  [-859.2, 1452.8],
  [-883.2, 1452.8],
  [-883.2, 1449.6],
  [-931.6, 1447.6],
  [-931.5, 1461],
  [-924.3, 1465],
  [-924.3, 1478.2],
  [-886.4, 1478.2],
  [-886.4, 1475.8],
  [-852.7, 1475.4],
  [-844.7, 1469.4],
  [-801.2, 1428.6],
  [-801.5, 1379.7],
  [-800, 1379.7],
  [-800, 1341.8],
];
const terrace = tower('leg-terrace', 'Terrace Building', 228227, ter, 38, 26, (b) => {
  const metal = { surface: 'panel.metal', tint: [196, 194, 186], wear: 0.12 };
  const low = { surface: 'panel.metal', tint: [112, 114, 116], wear: 0.12 };
  const frame = { surface: 'steel.painted', tint: [70, 74, 78] };
  sides(b, ter, (w, l, i) => {
    w.use(low).wall(0, l, 37, 47.4, []);
    const n = Math.floor(l / 3.1);
    if (l < 5) return w.use(metal).wall(0, l, 47.4, 60.7, []);
    const xs = even(0.4, l - 0.4, n);
    grid(w.use(metal), l, 47.4, 60.7, xs, [48.6, 51.8, 55, 58.1], 1.7, 1.75, {
      near: 60,
      n: 2,
      m: 1,
      frame,
      glass: office,
    });
    grid(w.use(low), l, 37, 47.4, xs, [40.6, 44], 1.7, 1.9, { n: 2, m: 1, frame, glass: office });
    if (w.lod < 2) w.use(low).box(l / 2, 60.5, 0, l, 0.35, 0.25, ['back']);
    void i;
  });
  lid(b, ter, 60.2, 'roof.gravel');
  box(b, metal, -915, -889, 1478, 1489.1, 37, 51.2);
  box(b, low, -907.5, -901, 1461, 1470, 60, 63.2);
  b.use(low).box(-857, 49.6, 1448, 9, 0.35, 4, []);
});

export const offices = [
  tower109,
  labour,
  greatWest,
  petroleum,
  compensation,
  oxbridge,
  haultain,
  annex,
  prospect,
  terrace,
];
