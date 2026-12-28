// @ts-nocheck
import { campus } from './kit.ts';
import { block, clad, coping, lid, panel, ribbon, run } from './facade.ts';

const brick = { surface: 'brick.white', tint: [204, 104, 78], wear: 0.1 };
const metal = { surface: 'panel.metal', tint: [176, 180, 182], wear: 0.1 };
const grey = { surface: 'panel.metal', tint: [140, 143, 147], wear: 0.15 };
const beige = { surface: 'panel.metal', tint: [166, 164, 148], wear: 0.1 };
const white = { surface: 'panel.metal', tint: [214, 217, 218], wear: 0.05 };
const dark = { surface: 'steel.painted', tint: [52, 58, 62] };
const concrete = { surface: 'panel.stone', tint: [170, 164, 152], wear: 0.2 };
const lime = { surface: 'panel.stone', tint: [186, 170, 128], wear: 0.3 };
const moss = { surface: 'panel.metal', tint: [70, 82, 78], wear: 0.1 };
const clear = { tint: [116, 146, 144], mirror: 0.3, room: 'office' };
const smoke = { tint: [70, 86, 84], mirror: 0.3, room: 'office' };
const teal = { tint: [84, 150, 150], mirror: 0.35, room: 'office' };
const hall = { tint: [96, 110, 100], mirror: 0.2, room: 'lobby' };

const shelter = (out, x0, x1, z, y) => out.use(metal).box((x0 + x1) / 2, y, z, x1 - x0, 0.25, 1.8);
const seams = (wall, length, y0, y1) => {
  if (wall.lod === 0)
    for (let y = y0 + 4.7; y < y1 - 1; y += 4.7)
      wall.use({ ...brick, tint: [130, 62, 46] }).box(length / 2, y, 0.004, length, 0.05, 0.012, ['back']);
};

function tower(out, ring, y0, y1, open = []) {
  ring.forEach((a, i) => {
    if (open.includes(i)) return;
    run(out, a, ring[(i + 1) % ring.length], (wall, length) => {
      clad(wall, brick, length, y0, y1);
      seams(wall, length, y0, y1);
    });
  });
  lid(out, ring, y1 - 0.4);
  coping(out, ring, y1, metal, { drop: 0.4 });
}
const oblong = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

function flue(out, x, z, y, h, r) {
  const n = out.lod === 0 ? 14 : out.lod === 1 ? 8 : 4;
  out.use(white).lathe(
    x,
    y,
    z,
    [
      [r, 0],
      [r, h * 0.86],
      [r * 1.12, h * 0.87],
      [r * 0.7, h],
      [0, h],
    ],
    n,
  );
}

function south(out, lod) {
  const f = 71.6;
  const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
  tower(out, oblong(-2328.2, -2322.4, 1833, 1846), f, 102);
  tower(out, oblong(-2269.2, -2263.1, 1838, 1850), f, 98.7);
  for (const [a, b, c] of [
    [-2322.5, -2308.4, -2304.6],
    [-2304.6, -2290.4, -2287],
    [-2287, -2272.5, -2269.2],
  ]) {
    side(a, 1850.5, b, 1850.4, (wall, length) => {
      ribbon(wall, {
        x: 0,
        y: 82.1,
        w: length,
        h: 16,
        floors: 3,
        cols: 5,
        metal: 0.18,
        green: 0.2,
        rows: 2,
        glass: clear,
        shade: 0.7,
      });
      wall.use(metal).box(length / 2, 98.1, -0.4, length + 0.5, 0.55, 2);
      wall.use(metal).box(length / 2, 81.7, -0.9, length, 0.45, 1.8);
    });
    for (const [x, s] of [
      [a, 1],
      [b, -1],
    ])
      run(out, s > 0 ? [x, 1847.6] : [x, 1850.45], s > 0 ? [x, 1850.45] : [x, 1847.6], (wall, length) =>
        ribbon(wall, {
          x: 0,
          y: 82.1,
          w: length,
          h: 16,
          floors: 3,
          cols: 2,
          metal: 0.18,
          green: 0.2,
          rows: 1,
          glass: clear,
        }),
      );
    side(b, 1848.4, c, 1848.4, (wall, length) =>
      ribbon(wall, {
        x: 0,
        y: 82.1,
        w: length,
        h: 16,
        floors: 3,
        cols: 2,
        metal: 0.3,
        green: 0,
        rows: 2,
        glass: smoke,
        look: white,
      }),
    );
    out.use(metal).face([
      [a, 98.3, 1850.4],
      [c, 98.3, 1850.4],
      [c, 98.3, 1846],
      [a, 98.3, 1846],
    ]);
  }
  out.use(grey).face([
    [-2322.5, 81.7, 1843],
    [-2269.2, 81.7, 1843],
    [-2269.2, 81.7, 1850.5],
    [-2322.5, 81.7, 1850.5],
  ]);
  side(-2322.4, 1845.4, -2269.2, 1845.4, (wall, length) => {
    panel(wall, { x: 0, y: f, w: length, h: 10.1, cols: 30, rows: 5, frame: dark, glass: hall, deep: 0, band: dark });
    if (lod === 2) return;
    for (const x of [13, 33]) {
      wall
        .at(0, 0, 0.12)
        .use(white)
        .wall(
          x - 0.3,
          x + 4.5,
          f,
          75,
          [0, 1].map((i) => ({
            x: x + 0.1 + i * 2.15,
            y: f + 0.1,
            w: 1.95,
            h: 2.5,
            fill: 'doors',
            frame: white,
            glass: { room: 'lobby' },
            panes: [1, 1],
            sill: false,
          })),
        );
    }
    for (let i = 0; i < 5; i++) shelter(wall, i * 10.6 + 1, i * 10.6 + 9.6, 2, 78.6);
  });
  for (let i = 0; i < 6; i++) out.use(concrete).column(-2316.4 + i * 9.6, f, 1849, 10.2, 0.42, 'plain');
  side(-2322.4, 1846.6, -2263.4, 1846.6, (wall, length) =>
    panel(wall, { x: 0, y: 98.4, w: length, h: 2.9, cols: 26, rows: 2, frame: white, glass: teal, deep: 0 }),
  );
  side(-2263.4, 1846.6, -2263.4, 1838, (wall, length) =>
    panel(wall, { x: 0, y: 98.4, w: length, h: 2.9, cols: 4, rows: 2, frame: white, glass: teal, deep: 0 }),
  );
  out.use(white).prism(oblong(-2323.2, -2263, 1832, 1849.4), 101.3, 101.65);
  const lift = (z) => 105.6 + 0.052 * (z - 1826);
  const edge = [
    [-2332.3, 1833.2],
    [-2248.8, 1845.2],
    [-2248.8, 1809],
    [-2327, 1809],
  ];
  const top = edge.map(([x, z]) => [x, lift(z), z]);
  out.use(white).face(top);
  out.use(white).face(edge.map(([x, z]) => [x, lift(z) - 0.55, z]).reverse());
  edge.forEach(([x, z], i) => {
    const [x2, z2] = edge[(i + 1) % 4];
    out.use(white).face([
      [x, lift(z) - 0.55, z],
      [x2, lift(z2) - 0.55, z2],
      [x2, lift(z2), z2],
      [x, lift(z), z],
    ]);
  });
  side(-2330.3, 1831.6, -2250.2, 1843, (wall, length) =>
    panel(wall, { x: 0, y: 101.4, w: length, h: 4.2, cols: 32, rows: 3, frame: white, glass: teal, deep: 0 }),
  );
  side(-2326, 1810, -2330.3, 1831.6, (wall, length) =>
    panel(wall, { x: 0, y: 97.5, w: length, h: 7.4, cols: 9, rows: 4, frame: white, glass: teal, deep: 0 }),
  );
  side(-2250.2, 1843, -2250.2, 1810, (wall, length) => clad(wall, grey, length, 101, 105));
  const lean = (z0, z1) => {
    const [a, b, c] = [
      [-2263.1, z1],
      [-2250.4, z1],
      [-2248.6, z1],
    ];
    const step = lod === 0 ? 8 : lod === 1 ? 4 : 1;
    for (let i = 0; i < step; i++)
      for (let j = 0; j < (lod === 2 ? 1 : 8); j++) {
        const n = lod === 2 ? 1 : 8;
        const at = (u, v) => [a[0] + (b[0] + (c[0] - b[0]) * v - a[0]) * u, 79.8 + 24.8 * v, z1];
        const q = [
          at(i / step, j / n),
          at((i + 1) / step, j / n),
          at((i + 1) / step, (j + 1) / n),
          at(i / step, (j + 1) / n),
        ];
        out.glass(q, smoke);
        if (lod === 0) {
          out.use(metal).tube([q[0], q[1]], 0.05, 4);
          out.use(metal).tube([q[0], q[3]], 0.05, 4);
        }
      }
    out.glass(
      [
        [b[0], 79.8, z1],
        [b[0], 79.8, z0],
        [c[0], 104.6, z0],
        [c[0], 104.6, z1],
      ],
      smoke,
    );
    out.use(metal).tube(
      [
        [b[0], 79.8, z1],
        [c[0], 104.6, z1],
      ],
      0.12,
      5,
    );
  };
  lean(1838.8, 1844.2);
  out.use(grey).face([
    [-2263.1, 79.8, 1838.8],
    [-2250.4, 79.8, 1838.8],
    [-2250.4, 79.8, 1844.2],
    [-2263.1, 79.8, 1844.2],
  ]);
  out.use(metal).box(-2256.7, 79.4, 1841.6, 12.8, 0.45, 5.5);
  side(-2263.1, 1841.4, -2249.4, 1841.4, (wall, length) => {
    panel(wall, { x: 0, y: f, w: length, h: 7.8, cols: 8, rows: 4, frame: metal, glass: hall, deep: 0 });
    if (lod < 2)
      wall
        .at(0, 0, 0.1)
        .use(white)
        .wall(
          2,
          11.4,
          f,
          74.8,
          [0, 1, 2, 3].map((i) => ({
            x: 2.2 + i * 2.3,
            y: f + 0.1,
            w: 2,
            h: 2.5,
            fill: 'doors',
            frame: white,
            glass: { room: 'lobby' },
            panes: [1, 1],
            sill: false,
          })),
        );
  });
}

function middle(out, lod) {
  const f = 70.6;
  const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
  const plant = [
    [-2327, 1830],
    [-2263, 1830],
    [-2263, 1797.7],
    [-2290.7, 1797.7],
    [-2290.7, 1813.8],
    [-2299.4, 1813.8],
    [-2299.4, 1797.7],
    [-2327, 1797.7],
  ];
  plant.forEach((a, i) =>
    run(out, a, plant[(i + 1) % 8], (wall, length) => {
      clad(wall, grey, length, i > 2 && i < 6 ? 104 : 97, 107.6);
      if (i === 6 && lod < 2) wall.use(dark).louvres(1, 9, 99, 105, 0.03);
    }),
  );
  lid(out, plant, 107.2);
  coping(out, plant, 107.6, metal, { drop: 0.4 });
  lid(out, oblong(-2299.4, -2290.7, 1797.7, 1813.8), 104.2);
  side(-2290.7, 1797.7, -2299.4, 1797.7, (wall, length) => clad(wall, grey, length, 97, 104.6));
  for (const x of [-2319.3, -2316.2])
    for (const z of [1812, 1820, 1828]) flue(out, x, z, 107.2, z > 1815 ? 5.8 : 4.6, 0.55);
  for (const x of [-2279.4, -2276.3]) flue(out, x, 1828, 107.2, 3.4, 0.45);
  side(-2265.8, 1793.7, -2322.8, 1793.7, (wall, length) => {
    clad(wall, beige, length, f - 0.5, 73);
    ribbon(wall, {
      x: 0,
      y: 73,
      w: length,
      h: 24.4,
      floors: 5,
      cols: 27,
      glass: smoke,
      shade: 0.35,
      posts: 9,
      metal: 0.3,
    });
  });
  side(-2322.8, 1793.7, -2322.8, 1797.7, (wall, length) =>
    ribbon(wall, { x: 0, y: f, w: length, h: 26.8, floors: 5, cols: 2, glass: smoke }),
  );
  lid(out, oblong(-2322.8, -2265.8, 1793.7, 1797.8), 97.4, metal);
  side(-2322.8, 1797.7, -2328.2, 1797.7, (wall, length) => clad(wall, grey, length, f, 98));
  side(-2328.2, 1797.7, -2328.2, 1806.6, (wall, length) => clad(wall, grey, length, f, 98));
  tower(out, oblong(-2265.8, -2259, 1793.5, 1799), f, 101.2);
  side(-2252.6, 1795.6, -2259, 1795.6, (wall, length) =>
    panel(wall, { x: 0, y: f, w: length, h: 30.5, cols: 4, rows: 16, frame: dark, glass: smoke, deep: 0 }),
  );
  lid(out, oblong(-2264, -2249.8, 1795.6, 1807.2), 101.1);
  side(-2249.8, 1807, -2263, 1807, (wall, length) => clad(wall, grey, length, 101.1, 104.6));
  side(-2328.2, 1806.6, -2338.2, 1806.6, (wall, length) =>
    panel(wall, { x: 0, y: f, w: length, h: 27, cols: 5, rows: 12, frame: dark, glass: smoke, deep: 0 }),
  );
  side(-2338.2, 1840.9, -2328.2, 1840.9, (wall, length) => {
    panel(wall, { x: 0, y: 71.6, w: length, h: 21.1, cols: 6, rows: 8, frame: metal, glass: smoke, deep: 0 });
    if (lod === 2) return;
    wall.use(white).box(6.9, 75, 0.2, 5.4, 0.35, 0.7);
    for (const x of [4.4, 9.5]) wall.use(white).box(x, 75, 0.2, 0.35, 12.4, 0.7);
    wall.use(white).box(6.9, 87.3, 0.2, 5.4, 0.35, 0.7);
    wall
      .at(0, 0, 0.08)
      .use(white)
      .wall(
        4.7,
        9.3,
        71.6,
        74.6,
        [0, 1].map((i) => ({
          x: 4.9 + i * 2.2,
          y: 71.7,
          w: 2,
          h: 2.5,
          fill: 'doors',
          frame: white,
          glass: { room: 'lobby' },
          panes: [1, 1],
          sill: false,
        })),
      );
  });
  side(-2338.4, 1836.5, -2328.2, 1836.5, (wall, length) =>
    panel(wall, { x: 0, y: 92.7, w: length, h: 4.8, cols: 6, rows: 3, frame: white, glass: teal, deep: 0 }),
  );
  lid(out, oblong(-2338.4, -2328.2, 1836.5, 1840.9), 92.7);
  lid(
    out,
    [
      [-2339, 1836.5],
      [-2328, 1836.5],
      [-2326, 1806.6],
      [-2339, 1806.6],
    ],
    97.5,
  );
}

function west(out, lod) {
  const f = 70.4;
  const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
  tower(out, oblong(-2347.6, -2338.2, 1799.7, 1806.7), f, 94.9);
  tower(out, oblong(-2366.7, -2359.2, 1799.9, 1806), f, 94.9);
  side(-2347.6, 1800, -2359.2, 1800, (wall, length) =>
    ribbon(wall, { x: 0, y: f, w: length, h: 22.1, floors: 5, cols: 6, glass: clear, metal: 0.3, shade: 0.3 }),
  );
  side(-2338.2, 1840.9, -2338.2, 1799.7, (wall, length) => clad(wall, beige, length, 92, 97.6));
  side(-2370.5, 1806, -2370.4, 1833, (wall, length) => {
    ribbon(wall, {
      x: 0,
      y: f,
      w: 21.6,
      h: 22.4,
      floors: 5,
      cols: 9,
      glass: clear,
      metal: 0.3,
      green: 0.24,
      shade: 0.4,
    });
    ribbon(wall, { x: 22, y: f, w: length - 22, h: 22.4, floors: 5, cols: 3, glass: smoke, metal: 0.2, green: 0.24 });
    if (lod < 2) wall.use(metal).box(21.8, f, 0.15, 0.4, 22.4, 0.5, ['back']);
    if (lod === 0) wall.use(metal).box(length / 2, 92.6, 0.2, length + 0.4, 0.3, 0.9);
  });
  side(-2366.7, 1806, -2370.5, 1806, (wall, length) =>
    ribbon(wall, { x: 0, y: f, w: length, h: 22.4, floors: 5, cols: 2, glass: clear }),
  );
  tower(
    out,
    [
      [-2370.4, 1840.3],
      [-2364.3, 1840.3],
      [-2364.3, 1833],
      [-2370.4, 1833],
    ],
    f,
    94,
  );
  side(-2364.3, 1840.3, -2364.3, 1844.4, (wall, length) =>
    ribbon(wall, { x: 0, y: 71.4, w: length, h: 21.3, floors: 5, cols: 2, glass: smoke }),
  );
  side(-2364.3, 1844.4, -2346.5, 1844.3, (wall, length) =>
    ribbon(wall, {
      x: 0,
      y: 71,
      w: length,
      h: 21.7,
      floors: 5,
      cols: 9,
      glass: smoke,
      metal: 0.26,
      green: 0.2,
      shade: 0.35,
    }),
  );
  tower(out, oblong(-2346.5, -2338.1, 1838, 1844.3), 71, 93.6);
  lid(
    out,
    [
      [-2370.4, 1833],
      [-2364.3, 1840.3],
      [-2364.3, 1844.4],
      [-2338.2, 1844.3],
      [-2338.2, 1833],
    ],
    92.7,
  );
  side(-2366.4, 1802.7, -2366.4, 1827, (wall, length) => clad(wall, beige, length, 92.5, 98.1));
  side(-2338.2, 1802.7, -2366.4, 1802.7, (wall, length) => clad(wall, beige, length, 92, 98.1));
  side(-2366.4, 1827, -2361, 1827, (wall, length) => clad(wall, beige, length, 92, 98.1));
  lid(out, oblong(-2366.4, -2338.2, 1802.7, 1827), 98);
  coping(out, oblong(-2366.4, -2338.2, 1802.7, 1827), 98.1, metal, { out: 0.8 });
  side(-2361, 1827, -2361, 1837.6, (wall, length) =>
    panel(wall, { x: 0, y: 92.7, w: length, h: 4.8, cols: 5, rows: 3, frame: white, glass: teal, deep: 0 }),
  );
  side(-2361, 1837.6, -2338.2, 1837.6, (wall, length) =>
    panel(wall, { x: 0, y: 92.7, w: length, h: 4.8, cols: 12, rows: 3, frame: white, glass: teal, deep: 0 }),
  );
  lid(out, oblong(-2361, -2338.2, 1826, 1837.6), 97.5);
  coping(out, oblong(-2361, -2338.2, 1826, 1837.6), 97.7, white, { drop: 0.2 });
  block(out, grey, -2361, -2339, 1807, 1832, 97, 101.4);
  for (const x of [-2355.4, -2352.1, -2348.8]) flue(out, x, 1811, 101, 3.2, 0.42);
  for (const x of [-2355.1, -2346.8, -2340.6]) {
    const n = lod === 0 ? 24 : lod === 1 ? 14 : 8;
    out.use(white).lathe(
      x,
      92.7,
      1841,
      [
        [2.4, 0],
        [2.4, 3.4],
        [2.1, 4.6],
        [1.3, 5.6],
        [0, 6],
      ],
      n,
    );
  }
}

function east(out, lod) {
  const f = 71;
  const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
  const top = [
    [-2245, 1835],
    [-2231, 1835],
    [-2231, 1792.6],
    [-2244.8, 1792.6],
    [-2244.8, 1800],
    [-2251, 1800],
    [-2251, 1825.3],
    [-2245, 1825.3],
  ];
  top.forEach((a, i) =>
    run(out, a, top[(i + 1) % 8], (wall, length) => {
      clad(wall, i === 1 ? beige : grey, length, i === 1 ? 107.6 : 101, 111.3);
      if (i === 5 && lod < 2) wall.use(dark).louvres(0.6, length - 0.6, 102, 110.6, 0.04);
    }),
  );
  lid(out, top, 111);
  tower(out, oblong(-2231.5, -2226.5, 1794.2, 1804), f, 108.1);
  side(-2231.5, 1793.4, -2239, 1793.4, (wall, length) => {
    panel(wall, { x: 0, y: 75, w: length, h: 32, cols: 5, rows: 20, frame: metal, glass: clear, deep: 0 });
    wall.use(metal).box(2, f, 0.35, 0.45, 37.4, 0.45);
    panel(wall, { x: 0, y: f, w: length + 5.8, h: 4, cols: 10, rows: 3, frame: white, glass: teal, deep: -0.1 });
  });
  tower(out, oblong(-2245.1, -2239, 1791.6, 1800), 75, 111.3);
  side(-2245.1, 1795.6, -2252.6, 1795.6, (wall, length) => {
    clad(wall, beige, length, f - 0.4, 75.5);
    ribbon(wall, {
      x: 0,
      y: 75.5,
      w: length,
      h: 26.8,
      floors: 6,
      cols: 5,
      look: white,
      frame: white,
      glass: smoke,
      metal: 0.42,
      green: 0,
      rows: 1,
    });
  });
  lid(out, oblong(-2252.6, -2245.1, 1795.6, 1800), 102.3);
  side(-2226.5, 1836, -2226.5, 1804, (wall, length) => {
    ribbon(wall, {
      x: 0,
      y: 77.5,
      w: length,
      h: 23.8,
      floors: 4,
      cols: 12,
      glass: clear,
      metal: 0.06,
      green: 0.18,
      rows: 3,
      shade: 0.4,
      posts: 3,
    });
    clad(wall, beige, length, 101.3, 108.1);
    if (lod === 0)
      for (let y = 101.8; y < 108; y += 0.6) wall.use(beige).box(length / 2, y, 0.03, length, 0.12, 0.07, ['back']);
  });
  lid(out, oblong(-2231.5, -2226.5, 1804, 1836), 108);
  side(-2223.4, 1833.6, -2223.4, 1807.6, (wall, length) => {
    ribbon(wall, {
      x: 0,
      y: 81,
      w: length,
      h: 15.6,
      floors: 3,
      cols: 12,
      glass: clear,
      metal: 0.06,
      green: 0.18,
      rows: 3,
      shade: 0.4,
      posts: 3,
    });
    ribbon(wall, {
      x: 0,
      y: 77.4,
      w: length,
      h: 3.6,
      floors: 1,
      cols: 12,
      glass: teal,
      metal: 0.22,
      green: 0,
      rows: 1,
    });
    for (let i = 0; i < 4; i++) wall.use(concrete).box(0.4 + (i * (length - 0.8)) / 3, f - 0.4, -0.4, 0.6, 7, 0.7);
  });
  for (const [z, s] of [
    [1833.6, 1],
    [1807.6, -1],
  ])
    run(out, s > 0 ? [-2226.5, z] : [-2223.4, z], s > 0 ? [-2223.4, z] : [-2226.5, z], (wall, length) =>
      clad(wall, metal, length, 77.4, 96.6),
    );
  out.use(metal).face([
    [-2226.6, 96.6, 1833.6],
    [-2223.4, 96.6, 1833.6],
    [-2223.4, 96.6, 1807.6],
    [-2226.6, 96.6, 1807.6],
  ]);
  out.use(grey).face([
    [-2226.6, 77.4, 1807.6],
    [-2223.4, 77.4, 1807.6],
    [-2223.4, 77.4, 1833.6],
    [-2226.6, 77.4, 1833.6],
  ]);
  side(-2226.6, 1836, -2226.6, 1804, (wall, length) =>
    panel(wall, { x: 0, y: f, w: length, h: 6.5, cols: 14, rows: 3, frame: metal, glass: hall, deep: 0 }),
  );
  side(-2249.4, 1839, -2226.5, 1839, (wall, length) => {
    clad(wall, brick, length, f, 108.1);
    seams(wall, length, f, 108.1);
  });
  side(-2226.5, 1839, -2226.5, 1835.9, (wall, length) => clad(wall, brick, length, f, 108.1));
  side(-2249.4, 1825.3, -2249.4, 1839, (wall, length) => clad(wall, brick, length, 101, 108.1));
  lid(out, oblong(-2249.4, -2226.5, 1835, 1839), 108);
  coping(out, oblong(-2249.4, -2226.5, 1825.3, 1839), 108.1, metal, { drop: 0.3 });
  const hung = oblong(-2238.4, -2229.5, 1839, 1841.3);
  tower(out, hung, 90.2, 106, [2]);
  out.use(brick).face([
    [-2238.4, 90.2, 1839],
    [-2229.5, 90.2, 1839],
    [-2229.5, 90.2, 1841.3],
    [-2238.4, 90.2, 1841.3],
  ]);
  for (const [a, b] of [
    [
      [-2242.6, 1839],
      [-2242.6, 1842],
    ],
    [
      [-2242.6, 1842],
      [-2238.4, 1842],
    ],
    [
      [-2238.4, 1842],
      [-2238.4, 1839],
    ],
  ])
    run(out, a, b, (wall, length) =>
      ribbon(wall, {
        x: 0,
        y: 92.8,
        w: length,
        h: 9,
        floors: 3,
        cols: length > 4 ? 2 : 1,
        look: white,
        frame: white,
        glass: clear,
        metal: 0.24,
        green: 0,
        rows: 1,
      }),
    );
  out.use(white).prism(oblong(-2242.7, -2238.3, 1839, 1842.1), 101.8, 103.6);
  out.use(white).face([
    [-2242.6, 92.8, 1839],
    [-2238.4, 92.8, 1839],
    [-2238.4, 92.8, 1842],
    [-2242.6, 92.8, 1842],
  ]);
  side(-2223.1, 1858.8, -2223.1, 1836.2, (wall, length) => {
    clad(
      wall,
      metal,
      length,
      f - 0.3,
      77.6,
      [],
      [
        [0.8, 5],
        [6.6, 9.8],
        [17.4, 4.4],
      ].map(([x, w]) => ({ x, y: 72, w, h: 3.6, cols: Math.round(w / 1.3), rows: 2, frame: metal, glass: hall })),
    );
    panel(wall, { x: 12.6 - 1, y: f, w: 4.8, h: 4.4, cols: 3, rows: 2, frame: white, glass: hall, deep: -0.06 });
  });
  side(-2227.8, 1839, -2227.8, 1858.8, (wall, length) =>
    clad(
      wall,
      metal,
      length,
      f - 0.3,
      77.6,
      [],
      [{ x: 2.5, y: 72, w: length - 3.5, h: 3.6, cols: 12, rows: 2, frame: metal, glass: hall }],
    ),
  );
  side(-2227.8, 1858.8, -2223.1, 1858.8, (wall, length) => clad(wall, metal, length, f - 0.3, 77.6));
  side(-2223.1, 1836.2, -2226.5, 1836.2, (wall, length) => clad(wall, metal, length, f - 0.3, 77.6));
  lid(out, oblong(-2227.8, -2223.1, 1836.2, 1858.8), 77.6, metal);
  for (const [a, b] of [
    [
      [-2223.4, 1833],
      [-2212, 1833],
    ],
    [
      [-2212, 1829.4],
      [-2223.4, 1829.4],
    ],
  ])
    run(out, a, b, (wall, length) =>
      clad(
        wall,
        metal,
        length,
        77.6,
        81.2,
        [],
        [{ x: 0.4, y: 78.3, w: length - 0.8, h: 2.2, cols: 6, rows: 1, frame: metal, glass: smoke }],
      ),
    );
  lid(out, oblong(-2223.4, -2212, 1829.4, 1833), 81.2, metal);
  out.use(grey).face([
    [-2223.4, 77.6, 1829.4],
    [-2212, 77.6, 1829.4],
    [-2212, 77.6, 1833],
    [-2223.4, 77.6, 1833],
  ]);
}

function pavilion(out, lod) {
  const [x0, x1, z0, z1, f] = [-2267.4, -2249.4, 1780, 1791.6, 70.4];
  [
    [
      [x0, z1],
      [x1, z1],
    ],
    [
      [x1, z1],
      [x1, z0],
    ],
    [
      [x1, z0],
      [x0, z0],
    ],
    [
      [x0, z0],
      [x0, z1],
    ],
  ].forEach(([a, b], i) =>
    run(out, a, b, (wall, length) => {
      panel(wall, {
        x: 0,
        y: f,
        w: length,
        h: 6.4,
        cols: Math.round(length / 1.5),
        rows: 3,
        frame: metal,
        glass: hall,
        deep: 0,
      });
      if (lod < 2 && i % 2) {
        wall.use(white).box(length / 2, 73.7, 0.8, 7, 0.25, 1.8);
        wall
          .at(0, 0, 0.1)
          .use(white)
          .wall(
            length / 2 - 3,
            length / 2 + 3,
            f,
            73.4,
            [0, 1, 2].map((k) => ({
              x: length / 2 - 2.9 + k * 2,
              y: f + 0.1,
              w: 1.8,
              h: 2.5,
              fill: 'doors',
              frame: white,
              glass: { room: 'lobby' },
              panes: [1, 1],
              sill: false,
            })),
          );
      }
    }),
  );
  const arc = [
    [x0 - 1, 76.7],
    [x0 + 3, 77.4],
    [x0 + 7, 78],
    [x0 + 12, 78.6],
    [x1 + 1, 78.9],
  ];
  for (let i = 0; i < 4; i++) {
    const [[a, h], [b, g]] = [arc[i], arc[i + 1]];
    out.use(moss).face([
      [a, h, z1 + 1],
      [b, g, z1 + 1],
      [b, g, z0 - 1],
      [a, h, z0 - 1],
    ]);
    out.use(metal).face([
      [a, h - 0.5, z0 - 1],
      [b, g - 0.5, z0 - 1],
      [b, g - 0.5, z1 + 1],
      [a, h - 0.5, z1 + 1],
    ]);
    out.use(moss).face([
      [a, h - 0.5, z1 + 1],
      [b, g - 0.5, z1 + 1],
      [b, g, z1 + 1],
      [a, h, z1 + 1],
    ]);
    out.use(moss).face([
      [b, g - 0.5, z0 - 1],
      [a, h - 0.5, z0 - 1],
      [a, h, z0 - 1],
      [b, g, z0 - 1],
    ]);
    for (const [z, s] of [
      [z1, 1],
      [z0, -1],
    ]) {
      const q = [
        [a, 76.6, z],
        [b, 76.6, z],
        [b, g - 0.4, z],
        [a, h - 0.4, z],
      ];
      out.glass(s > 0 ? q : q.reverse(), hall);
    }
  }
  out.use(moss).face([
    [x0 - 1, 76.2, z0 - 1],
    [x0 - 1, 76.2, z1 + 1],
    [x0 - 1, 76.7, z1 + 1],
    [x0 - 1, 76.7, z0 - 1],
  ]);
  out.use(moss).face([
    [x1 + 1, 78.4, z1 + 1],
    [x1 + 1, 78.4, z0 - 1],
    [x1 + 1, 78.9, z0 - 1],
    [x1 + 1, 78.9, z1 + 1],
  ]);
  out.glass(
    [
      [x1, 76.7, z1],
      [x1, 76.7, z0],
      [x1, 78.4, z0],
      [x1, 78.4, z1],
    ],
    hall,
  );
  for (const [a, b, c, d, y] of [
    [-2262, -2253.2, 1791.6, 1795.6, 75.6],
    [-2263, -2252.9, 1773.9, 1780, 75.6],
  ]) {
    run(out, [b, d], [b, c], (wall, length) =>
      panel(wall, { x: 0, y: f - 1, w: length, h: y - f + 1, cols: 4, rows: 3, frame: white, glass: hall, deep: 0 }),
    );
    run(out, [a, c], [a, d], (wall, length) =>
      panel(wall, { x: 0, y: f - 1, w: length, h: y - f + 1, cols: 4, rows: 3, frame: white, glass: hall, deep: 0 }),
    );
    lid(out, oblong(a, b, c, d), y, moss);
  }
}

export const ccis = campus({
  id: 'uofa-ccis',
  name: 'Centennial Centre for Interdisciplinary Science',
  at: [-2296, 1820],
  base: 71,
  radius: 88,
  height: 43,
  replaces: [88927],
  stop: [
    [
      [-2370.7, 1800.1],
      [-2370.3, 1840.3],
      [-2364.3, 1844.5],
      [-2338.1, 1844.2],
      [-2338.1, 1840.8],
      [-2328.2, 1846],
      [-2322.4, 1846],
      [-2322.4, 1845.4],
      [-2269.2, 1845.4],
      [-2269.2, 1850],
      [-2263.1, 1850],
      [-2263.1, 1841.4],
      [-2249.4, 1841.4],
      [-2249.4, 1839],
      [-2227.8, 1839],
      [-2227.8, 1858.8],
      [-2223.1, 1858.8],
      [-2223.1, 1804],
      [-2226.5, 1794.2],
      [-2245.1, 1791.7],
      [-2253.2, 1795.6],
      [-2263.2, 1793.8],
      [-2322.8, 1793.7],
      [-2338.2, 1806.7],
      [-2338.2, 1799.7],
    ],
    [
      [-2267.4, 1791.6],
      [-2249.4, 1791.6],
      [-2249.4, 1780],
      [-2267.4, 1780],
    ],
  ],
  build(out, lod) {
    south(out, lod);
    middle(out, lod);
    west(out, lod);
    east(out, lod);
    pavilion(out, lod);
  },
});

function shell(out, inner, outer, rise, foot) {
  const n = out.lod === 2 ? 3 : 10;
  const m = rise.length - 1;
  const along = (line, t) => {
    const k = Math.min(line.length - 2, Math.floor(t * (line.length - 1)));
    const u = t * (line.length - 1) - k;
    return [line[k][0] + (line[k + 1][0] - line[k][0]) * u, line[k][1] + (line[k + 1][1] - line[k][1]) * u];
  };
  const height = (t) => {
    const k = Math.min(m - 1, Math.max(0, Math.floor(t * m)));
    return rise[k] + (rise[k + 1] - rise[k]) * (t * m - k);
  };
  const at = (s, t, d = 0) => {
    const c = Math.min(1, Math.max(0, s));
    const [a, b] = [along(inner, c), along(outer, c)];
    const [p, q] = [along(inner, c < 0.5 ? 0.02 : 0.98), along(inner, c < 0.5 ? 0 : 1)];
    const o = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const e = (Math.abs(s - c) * 30) / o;
    return [a[0] + (b[0] - a[0]) * t + (q[0] - p[0]) * e, height(t) + d, a[1] + (b[1] - a[1]) * t + (q[1] - p[1]) * e];
  };
  const ss = [-0.03, ...Array.from({ length: n - 1 }, (_, i) => (i + 1) / n), 1.03];
  const ts = [-0.02, ...Array.from({ length: m - 1 }, (_, i) => (i + 1) / m), 1.05];
  const roof = { surface: 'panel.metal', tint: [190, 186, 180], wear: 0.1 };
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const q = [at(ss[i], ts[j]), at(ss[i], ts[j + 1]), at(ss[i + 1], ts[j + 1]), at(ss[i + 1], ts[j])];
      out.use(roof).face(q);
      if (out.lod < 2) out.use(metal).face(q.map(([x, y, z]) => [x, y - 0.45, z]).reverse());
    }
  const fascia = (a, b) => out.use(moss).face([[a[0], a[1] - 0.45, a[2]], [b[0], b[1] - 0.45, b[2]], b, a]);
  for (let i = 0; i < n; i++) {
    fascia(at(ss[i + 1], 1.05), at(ss[i], 1.05));
    fascia(at(ss[i], -0.02), at(ss[i + 1], -0.02));
  }
  for (let j = 0; j < m; j++) {
    fascia(at(1.03, ts[j]), at(1.03, ts[j + 1]));
    fascia(at(-0.03, ts[j + 1]), at(-0.03, ts[j]));
  }
  return { at, height };
}

const xz = ([x, , z]) => [x, z];

export const theatres = campus({
  id: 'uofa-ccis-theatres',
  name: 'CCIS lecture theatres',
  at: [-2240, 1743],
  base: 69,
  radius: 46,
  height: 13,
  replaces: [88928],
  stop: [
    [
      [-2265.4, 1773.9],
      [-2247.7, 1773.9],
      [-2218.4, 1778.8],
      [-2216.3, 1762.2],
      [-2216.3, 1753.4],
      [-2217.4, 1741],
      [-2221.8, 1731],
      [-2228.9, 1715.9],
      [-2237.2, 1703.9],
      [-2262.7, 1726.9],
    ],
  ],
  build(out, lod) {
    const f = 68.6;
    const lobes = [
      {
        inner: [
          [-2259, 1723.6],
          [-2254.5, 1731],
          [-2250.4, 1743],
        ],
        outer: [
          [-2237.2, 1703.9],
          [-2228.9, 1715.9],
          [-2223.5, 1727],
          [-2219.7, 1738.6],
        ],
        rise: [80, 80.2, 80, 79.3, 78.2, 76.7],
        ends: ['louvre', 'metal'],
      },
      {
        inner: [
          [-2245.2, 1745.4],
          [-2244.6, 1760],
          [-2246.4, 1773.7],
        ],
        outer: [
          [-2217, 1744.8],
          [-2216, 1757],
          [-2216.6, 1767],
          [-2218.4, 1778.8],
        ],
        rise: [81, 81.4, 81.2, 80.5, 79.4, 77.9],
        ends: ['metal', 'glass'],
      },
    ];
    for (const { inner, outer, rise, ends } of lobes) {
      const { at, height } = shell(out, inner, outer, rise, f);
      const eave = height(1) - 0.45;
      const n = lod === 2 ? 3 : 9;
      const round = lod === 2 ? [] : [0];
      for (let i = 0; i < n; i++)
        run(out, xz(at((i + 1) / n, 1)), xz(at(i / n, 1)), (wall, length) => {
          clad(wall, lime, length, f, 71.4);
          if (lod === 0)
            for (let y = 69.2; y < 71.4; y += 0.55)
              wall.use(lime).box(length / 2, y, 0.03, length, 0.06, 0.08, ['back']);
          if (lod < 2)
            wall.glass(
              [
                [0, 71.4, 0],
                [length, 71.4, 0],
                [length, 72.5, 0],
                [0, 72.5, 0],
              ],
              { tint: [120, 176, 160], mirror: 0.2, room: 'lobby' },
            );
          panel(wall, {
            x: 0,
            y: 72.4,
            w: length,
            h: eave - 72.4,
            cols: 3,
            rows: 3,
            frame: metal,
            glass: smoke,
            deep: 0,
          });
          if (lod < 2) wall.use(metal).box(length / 2, eave - 1.5, 0.1, length, 0.3, 0.3, ['back']);
        });
      [0, 1].forEach((s) => {
        const steps = rise.length - 1;
        for (let j = 0; j < steps; j++) {
          const [a, b] = s
            ? [at(1, j / steps, -0.4), at(1, (j + 1) / steps, -0.4)]
            : [at(0, (j + 1) / steps, -0.4), at(0, j / steps, -0.4)];
          const glazed = ends[s] === 'glass' ? j > 0 : ends[s] === 'louvre' ? j > 2 : false;
          const y = glazed ? 71.4 : f;
          const q = [[a[0], y, a[2]], [b[0], y, b[2]], b, a];
          if (glazed) {
            out.glass(q, hall);
            out.use(lime).face([
              [a[0], f, a[2]],
              [b[0], f, b[2]],
              [b[0], y, b[2]],
              [a[0], y, a[2]],
            ]);
            if (lod === 0) {
              for (let k = 0; k <= 3; k++) {
                const p = [a[0] + ((b[0] - a[0]) * k) / 3, 0, a[2] + ((b[2] - a[2]) * k) / 3];
                out.use(metal).tube(
                  [
                    [p[0], y, p[2]],
                    [p[0], a[1] + ((b[1] - a[1]) * k) / 3, p[2]],
                  ],
                  k % 3 ? 0.05 : 0.12,
                  4,
                );
              }
              for (const h of [73.4, 75.4])
                out.use(metal).tube(
                  [
                    [a[0], h, a[2]],
                    [b[0], h, b[2]],
                  ],
                  0.05,
                  4,
                );
            }
          } else out.use(grey).face(q);
        }
        if (ends[s] === 'louvre' && lod < 2)
          run(out, xz(at(0, 0.56)), xz(at(0, 0.16)), (wall, length) =>
            wall.use(dark).louvres(0, length, 71.5, 76, 0.06),
          );
      });
      const back = lod === 2 ? 2 : 6;
      for (let i = 0; i < back; i++)
        run(out, xz(at(i / back, 0)), xz(at((i + 1) / back, 0)), (wall, length) =>
          clad(wall, grey, length, 76, rise[0] - 0.3),
        );
    }
    const ring = [
      [-2262, 1773.9],
      [-2246, 1773.9],
      [-2244.6, 1760],
      [-2222, 1744.8],
      [-2222, 1739],
      [-2250.4, 1743],
      [-2259, 1723.6],
      [-2262.7, 1726.9],
    ];
    lid(out, ring, 76.2);
    run(out, [-2262.7, 1726.9], [-2262, 1773.9], (wall, length) => clad(wall, grey, length, f, 76.6));
    run(out, [-2259, 1723.6], [-2262.7, 1726.9], (wall, length) => clad(wall, grey, length, f, 76.6));
    run(out, [-2265.4, 1773.9], [-2246, 1773.9], (wall, length) => clad(wall, brick, length, f, 76.8));
    const pane = (q) => out.glass(q, { tint: [70, 170, 130], mirror: 0.25, room: 'lobby' });
    pane([
      [-2255, 76.3, 1766],
      [-2255, 76.3, 1743],
      [-2261.6, 81.4, 1745],
      [-2261.6, 81.4, 1764],
    ]);
    pane(
      [
        [-2262.3, 76.3, 1766],
        [-2255, 76.3, 1766],
        [-2261.6, 81.4, 1764],
      ].concat([[-2261.6, 81.4, 1764]]),
    );
    pane(
      [
        [-2255, 76.3, 1743],
        [-2262.3, 76.3, 1743],
        [-2261.6, 81.4, 1745],
      ].concat([[-2261.6, 81.4, 1745]]),
    );
    out.use(grey).face([
      [-2262.3, 76.3, 1743],
      [-2262.3, 76.3, 1766],
      [-2261.6, 81.4, 1764],
      [-2261.6, 81.4, 1745],
    ]);
    if (lod < 2) out.use(dark).box(-2251.5, 76.2, 1759.5, 2.8, 0.4, 16);
    run(out, [-2219.2, 1745], [-2221, 1738.4], (wall, length) => {
      panel(wall, { x: 0, y: 71, w: length, h: 5.4, cols: 4, rows: 3, frame: metal, glass: hall, deep: 0 });
      wall.use(moss).box(length / 2, 76.2, 1, length + 1, 0.4, 4);
      if (lod < 2) {
        wall
          .at(0, 0, 0.1)
          .use(white)
          .wall(
            length / 2 - 2.1,
            length / 2 + 2.1,
            71,
            74,
            [0, 1].map((k) => ({
              x: length / 2 - 2 + k * 2.05,
              y: 71.05,
              w: 1.9,
              h: 2.5,
              fill: 'doors',
              frame: white,
              glass: { room: 'lobby' },
              panes: [1, 1],
              sill: false,
            })),
          );
        wall.use(concrete).box(length / 2, f - 0.5, 1, length, 2.9, 2);
        wall.use(concrete).steps(length / 2, f - 0.4, 6.2, length - 1, 14, 0.19, 0.33);
        for (const x of [0.2, length - 0.2]) wall.use(lime).box(x, f - 0.5, 3.4, 0.6, 3.4, 5);
      }
    });
  },
});
