// @ts-nocheck
import { campus, pane, roof, sides } from './kit.ts';

const brick = { surface: 'brick.old', tint: [246, 224, 216], wear: 0.3 };
const trim = { surface: 'brick.old', tint: [250, 238, 226], wear: 0.3 };
const metal = { surface: 'paint.matt', tint: [52, 46, 42], wear: 0.3 };
const cover = { surface: 'steel.painted', tint: [110, 108, 106], wear: 0.3 };
const base = 73.35;
const top = 82.05;
const cx = 4.1;

const ring = [
  [-1988.84, 2159.4],
  [-1999.92, 2159.56],
  [-1999.89, 2161.46],
  [-2001.87, 2161.48],
  [-2001.65, 2177.15],
  [-1999.6, 2177.13],
  [-1999.57, 2179.06],
  [-1988.57, 2178.91],
];

function front(wall, long) {
  const strips = [
    [1.05, 2.05],
    [6.35, 7.35],
  ];
  const lod = wall.lod;
  const holes = strips.map(([a, b]) => ({ x: a, y: base, w: b - a, h: 7.15, fill: 'none', depth: 0.35 }));
  holes.push({ x: cx - 1.1, y: base, w: 2.2, h: 9.65, head: 'arch', fill: 'none', depth: 0.35 });
  wall
    .use(brick)
    .wall(
      0,
      long,
      base - 0.6,
      top,
      lod < 2 ? holes.map((o) => (o.head ? { ...o, head: undefined, h: top - base } : o)) : [],
    );
  const spring = 81.85;
  const [ri, ro] = [1.1, 2.4];
  const n = lod === 2 ? 6 : 16;
  const at = (r, i, z) => [cx - r * Math.cos((i / n) * Math.PI), spring + r * Math.sin((i / n) * Math.PI), z];
  for (let i = 0; i < n; i++) {
    const inner =
      lod === 2
        ? [
            [cx, spring, 0.1],
            [cx, spring, 0.1],
          ]
        : [at(ri, i, 0.1), at(ri, i + 1, 0.1)];
    wall
      .use(trim)
      .face(
        lod === 2
          ? [inner[0], at(ro, i + 1, 0.1), at(ro, i, 0.1)]
          : [inner[0], inner[1], at(ro, i + 1, 0.1), at(ro, i, 0.1)],
      );
    if (lod === 2) continue;
    if (lod === 0)
      for (const [a, b] of [
        [1.32, 1.6],
        [1.8, 2.05],
      ])
        wall.use(brick).face([at(a, i, 0.18), at(a, i + 1, 0.18), at(b, i + 1, 0.18), at(b, i, 0.18)]);
    wall.use(metal).face([at(ro, i, 0.12), at(ro, i + 1, 0.12), at(ro, i + 1, -0.5), at(ro, i, -0.5)]);
    wall.use(trim).face([at(ri, i + 1, 0.1), at(ri, i, 0.1), at(ri, i, -0.35), at(ri, i + 1, -0.35)]);
    const g = [at(ri, i, -0.35), at(ri, i + 1, -0.35)];
    wall.use({ surface: 'glass.dark', tint: [170, 180, 200] }).face([[cx, spring, -0.35], g[1], g[0]]);
  }
  if (lod === 2) return;
  for (const [a, b] of [
    [cx - ro, cx - ri],
    [cx + ri, cx + ro],
  ])
    wall.use(trim).box((a + b) / 2, base - 0.6, 0.05, b - a, spring - base + 0.6, 0.1, ['back', 'bottom']);
  if (lod === 0)
    for (const s of [-1, 1])
      for (const x of [1.45, 1.92])
        wall.use(brick).box(cx + s * x, base, 0.14, 0.24, spring - base, 0.1, ['back', 'bottom']);
  const deep = wall.at(0, 0, -0.35);
  const glass = { room: 'stair', mirror: 0.1 };
  pane(deep, cx - 1.1, cx + 1.1, 76.05, spring - 2.2, 0, { n: 3, m: 2, frame: metal, glass });
  pane(deep, cx - 1.1, cx + 1.1, spring - 2.2, spring, 0, { n: 3, m: 1, frame: metal, glass });
  pane(deep, cx - 1.1, cx + 1.1, base, base + 2.2, 0, { n: 2, m: 1, frame: metal, glass: { room: 'lobby' } });
  deep.use(metal).wall(cx - 1.1, cx + 1.1, base + 2.2, 76.05, []);
  for (const [a, b] of strips) {
    pane(deep, a, b, 76.05, base + 7.15, 0, { n: 1, m: 4, frame: metal, glass });
    pane(deep, a, b, base, base + 2.2, 0, { n: 1, m: 2, frame: metal, glass: { room: 'lobby' } });
    deep.use(metal).wall(a, b, base + 2.2, 76.05, []);
  }
  if (lod === 0) {
    for (const x of [-0.37, 0.37]) deep.use(metal).box(cx + x, spring, 0.03, 0.06, 1.02, 0.06, ['back']);
    deep.use(metal).box(cx, spring - 0.03, 0.03, 2.2, 0.06, 0.06, ['back']);
    deep.use(metal).tube(
      [0, 1, 2, 3, 4, 5, 6].map((i) => [
        cx - 0.37 * Math.cos((i * Math.PI) / 6),
        spring + 0.1 + 0.37 * Math.sin((i * Math.PI) / 6),
        0.04,
      ]),
      0.035,
      4,
    );
    for (const x of [-0.12, 0.12]) deep.use('steel.brushed').box(cx + x, base + 0.95, 0.06, 0.04, 0.35, 0.05);
    for (const [x, y, w, h] of [
      [8.05, base + 0.8, 0.12, 7.2],
      [10.35, base + 0.8, 0.12, 7.2],
    ])
      wall.use(trim).box(x, y, 0.04, w, h, 0.08, ['back']);
    wall.use(trim).box(9.2, base + 7.9, 0.04, 2.42, 0.14, 0.08, ['back']);
  }
  wall.use(cover).box(0.85, top, -0.17, 1.7, 0.14, 0.5);
  wall.use(cover).box((cx + ro + long) / 2, top, -0.17, long - cx - ro, 0.14, 0.5);
  const s = wall.at(0, 0, 0.55);
  s.use({ surface: 'paint.gloss', tint: [18, 92, 160] }).box(cx - 0.03, 75.52, -0.1, 4.7, 0.46, 0.2);
  s.use({ surface: 'paint.gloss', tint: [30, 48, 56] }).box(cx - 0.03, 75.46, -0.1, 4.8, 0.06, 0.24);
  s.use({ surface: 'paint.gloss', tint: [30, 48, 56] }).box(cx - 0.03, 75.98, -0.1, 4.8, 0.06, 0.24);
  s.sign(cx - 0.75, 75.76, 0.012, 1.85, 0.3, {
    text: 'University LRT Station',
    letters: 'grotesk.bold',
    board: null,
    ink: [250, 250, 250],
    raised: 0.005,
  });
  s.sign(cx + 0.95, 75.74, 0.012, 1.3, 0.17, {
    text: 'HUB Mall South Entrance',
    letters: 'sans',
    board: null,
    ink: [250, 250, 250],
    raised: 0.005,
  });
  s.use({ surface: 'paint.gloss', tint: [240, 236, 214] }).box(cx - 1.95, 75.58, 0.005, 0.32, 0.34, 0.01, ['back']);
  s.use({ surface: 'paint.gloss', tint: [84, 160, 214] }).box(cx + 1.95, 75.58, 0.005, 0.36, 0.34, 0.01, ['back']);
}

export const lrtHub = campus({
  id: 'uofa-lrt-hub',
  name: 'University LRT Station, HUB Mall south entrance',
  at: [-1995, 2169],
  base: 73,
  radius: 20,
  height: 12,
  replaces: [227332],
  stop: [ring],
  build(out, lod) {
    sides(out, ring, (wall, long, i, a, b) => {
      const south = a[1] > 2178 && b[1] > 2178;
      if (south) return front(wall, long);
      const like = { fill: 'fixed', sill: false, depth: 0.25, frame: metal, glass: { room: 'stair' } };
      const list = [];
      if (long > 15 && a[0] > -1990) list.push({ x: 4.6, y: 77.4, w: 2.2, h: 3.4, panes: [1, 2], ...like });
      else if (long > 15)
        for (const x of [2.5, 7.3, 12]) list.push({ x, y: 76.2, w: 1, h: 4.6, panes: [1, 4], ...like });
      else if (long > 8) for (const x of [2.2, 5, 7.8]) list.push({ x, y: 76.2, w: 1, h: 4.6, panes: [1, 4], ...like });
      wall.use(brick).wall(0, long, base - 0.6, top, list);
      if (lod === 0 && long > 8) {
        for (const x of [0.35, 0.95, long - 0.95, long - 0.35])
          wall.use(trim).box(x, base, 0.04, 0.22, 8.2, 0.08, ['back', 'bottom']);
      }
      wall.use(cover).box(long / 2, top, -0.15, long, 0.14, 0.5);
    });
    roof(out.use(brick), ring, top - 0.05, { parapet: 0, cover: 'roof.gravel' });
    const n = lod === 2 ? 4 : 8;
    const x0 = -1999.57 + cx;
    const arc = (i, r = 2.05) => [x0 - r * Math.cos((i / n) * Math.PI), 81.75 + r * Math.sin((i / n) * Math.PI) * 0.93];
    for (let i = 0; i < n; i++) {
      const [p, q] = [arc(i), arc(i + 1)];
      out.use({ surface: 'glass.dark', tint: [170, 190, 220] }).face(
        [
          [p[0], p[1], 2178.7],
          [q[0], q[1], 2178.7],
          [q[0], q[1], 2162],
          [p[0], p[1], 2162],
        ].reverse(),
      );
      out.use(cover).face(
        [
          [x0, 81.75, 2162],
          [p[0], p[1], 2162],
          [q[0], q[1], 2162],
        ].reverse(),
      );
    }
    if (lod === 0)
      for (let k = 0; k <= 9; k++)
        out.use(cover).tube(
          Array.from({ length: n + 1 }, (_, i) => [arc(i, 2.09)[0], arc(i, 2.09)[1], 2178.2 - k * 1.8]),
          0.04,
          4,
        );
    const w = out.at(-1988.7, 0, 2169.6);
    const far = 10.6;
    for (const side of [w, w.at(far, 0, -5, Math.PI)]) {
      side.use(metal).wall(0, far, 77.6, 78.4, []);
      side.use(metal).wall(0, far, 81.1, 81.9, []);
      for (let i = 0; i < 6; i++)
        pane(side, (far * i) / 6, (far * (i + 1)) / 6, 78.4, 81.1, -0.04, {
          m: 2,
          frame: metal,
          glass: { room: 'hall' },
        });
    }
    w.use(metal).box(far / 2, 81.9, -2.5, far, 0.14, 5.3);
    w.use(metal).face([
      [0, 77.6, -5],
      [far, 77.6, -5],
      [far, 77.6, 0],
      [0, 77.6, 0],
    ]);
    const post = { surface: 'concrete', tint: [220, 210, 190], wear: 0.5 };
    for (const [x, z] of [
      [6.4, -0.5],
      [6.4, -4.5],
    ])
      w.use(post).box(x, base - 0.5, z, 0.55, 4.8, 0.55, ['top', 'bottom']);
  },
});
