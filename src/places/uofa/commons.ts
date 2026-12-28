// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run } from './facade.ts';

const brick = { surface: 'brick.white', tint: [134, 82, 70], wear: 0.3 };
const stone = { surface: 'panel.stone', tint: [214, 200, 172], wear: 0.25 };
const white = { surface: 'panel.metal', tint: [216, 220, 222], wear: 0.05 };
const night = { surface: 'panel.metal', tint: [48, 56, 64], wear: 0.05 };
const lead = { surface: 'panel.metal', tint: [74, 82, 86], wear: 0.2 };
const sheet = { surface: 'panel.metal', tint: [78, 84, 92], wear: 0.1 };
const wood = { surface: 'wood.painted', tint: [196, 134, 78], wear: 0.1 };
const line = { surface: 'steel.painted', tint: [30, 42, 48] };
const concrete = { surface: 'panel.stone', tint: [168, 164, 156], wear: 0.2 };
const trim = { surface: 'wood.painted', tint: [236, 234, 226] };
const oak = { surface: 'wood.painted', tint: [176, 112, 52] };
const lobby = { tint: [170, 176, 170], mirror: 0.15, room: 'lobby' };

const foot = 72;
const [plinth, cornice, top] = [76.5, 90.2, 92.3];
const high = (m) => 73.7 + 1.235 * m;

const sash = (x, w, y0, y1, like = {}) => ({
  x: x - w / 2,
  y: y0,
  w,
  h: y1 - y0,
  fill: 'sash',
  panes: [2, 2],
  frame: trim,
  sill: false,
  glass: { room: 'office', blinds: 0.3 },
  ...like,
});
const plate = (wall, x0, x1, y0, y1, look = stone, z = 0.03) => {
  if (wall.lod < 2)
    wall.use(look).face([
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ]);
};

function bands(wall, length, { y = top, rail = false, pales = [] } = {}) {
  const s = wall.use(stone);
  if (wall.lod === 2) {
    s.box(length / 2, cornice, 0.1, length, 0.7, 0.3, ['back']);
    return;
  }
  s.box(length / 2, plinth, 0.06, length, 0.3, 0.12, ['back']);
  s.box(length / 2, cornice - 0.1, 0.12, length, 0.35, 0.24, ['back']);
  s.box(length / 2, cornice + 0.25, 0.28, length, 0.35, 0.56, ['back']);
  s.box(length / 2, y - 0.25, 0.06, length, 0.25, 0.3);
  if (!rail) return;
  plate(wall, 0, length, cornice + 0.6, y - 0.2);
  for (const [x0, x1] of pales) {
    plate(wall, x0, x1, cornice + 0.85, y - 0.35, { surface: 'panel.stone', tint: [92, 82, 70] }, 0.045);
    if (wall.lod === 0)
      for (let x = x0 + 0.15; x < x1; x += 0.32)
        s.box(x, cornice + 0.85, 0.07, 0.17, y - 1.2 - cornice, 0.08, ['back', 'top', 'bottom']);
  }
}

function end(wall, length) {
  const list = [];
  const xs = [5.2, 8, 10.8].map((x) => (x * length) / 16);
  const outer = [2.3, 13.7].map((x) => (x * length) / 16);
  const rows = [
    [high(3.5), high(5.6)],
    [high(7), high(9)],
    [high(10.4), high(12.2)],
  ];
  for (const x of xs) for (const [a, b] of rows) list.push(sash(x, 1.35, a, b));
  for (const x of outer) for (const [a, b] of rows.slice(0, 2)) list.push(sash(x, 1.35, a, b));
  for (const x of [...xs, ...outer]) list.push(sash(x, 1.5, 74, 75.6, { panes: [3, 1], fill: 'fixed' }));
  wall.use(stone).wall(
    0,
    length,
    foot,
    plinth,
    list.filter((o) => o.y < plinth),
  );
  wall.use(brick).wall(
    0,
    length,
    plinth,
    top,
    list.filter((o) => o.y > plinth),
  );
  for (const x of xs) {
    plate(wall, x - 0.95, x - 0.7, rows[0][0], rows[2][1]);
    plate(wall, x + 0.7, x + 0.95, rows[0][0], rows[2][1]);
    plate(wall, x - 0.95, x + 0.95, rows[0][1], rows[1][0]);
    plate(wall, x - 0.95, x + 0.95, rows[1][1], rows[2][0]);
    plate(wall, x - 1.1, x + 1.1, rows[2][1], rows[2][1] + 0.35);
    if (wall.lod === 0)
      for (const y of [(rows[0][1] + rows[1][0]) / 2, (rows[1][1] + rows[2][0]) / 2])
        wall.use(stone).box(x, y - 0.45, 0.08, 0.9, 0.9, 0.12, ['back']);
  }
  for (const x of outer) {
    for (const [a, b] of rows.slice(0, 2)) {
      for (const e of [-1, 1]) plate(wall, x + e * 0.82 - 0.14, x + e * 0.82 + 0.14, a, b);
      plate(wall, x - 1.05, x + 1.05, b, b + 0.4);
      plate(wall, x - 1.05, x + 1.05, a - 0.25, a);
    }
    oval(wall, x, high(11.4), 0.62, 1.15);
  }
  bands(wall, length, {
    rail: true,
    pales: [
      [0.6, 4],
      [length - 4, length - 0.6],
    ],
  });
  gable(wall, length / 2, 7.2, top, 0.9);
}

function oval(wall, x, y, r, h) {
  if (wall.lod === 2) return;
  const n = wall.lod === 0 ? 18 : 8;
  wall
    .use(stone)
    .face(
      Array.from({ length: n }, (_, i) => [
        x + r * Math.cos((i / n) * 6.2832),
        y + h * Math.sin((i / n) * 6.2832),
        0.05,
      ]),
    );
}

function gable(wall, x, w, y, rise) {
  const n = wall.lod === 0 ? 12 : 4;
  const low = cornice + 0.6;
  const arc = Array.from({ length: n + 1 }, (_, i) => [
    x + w / 2 - (w * i) / n,
    y + rise * Math.sin((i / n) * Math.PI) ** 0.7,
  ]);
  const front = [[x - w / 2, low], [x + w / 2, low], ...arc];
  const z = 0.16;
  wall.use(brick).face(front.map(([a, b]) => [a, b, z]));
  wall.use(brick).face(front.map(([a, b]) => [a, b, z - 0.6]).reverse());
  for (let i = 0; i < n; i++) {
    const [[a, b], [c, d]] = [arc[i], arc[i + 1]];
    const s = wall.use(stone);
    s.face([
      [a, b + 0.12, z + 0.2],
      [a, b + 0.12, z - 0.7],
      [c, d + 0.12, z - 0.7],
      [c, d + 0.12, z + 0.2],
    ]);
    s.face([
      [a, b - 0.18, z + 0.2],
      [a, b + 0.12, z + 0.2],
      [c, d + 0.12, z + 0.2],
      [c, d - 0.18, z + 0.2],
    ]);
  }
  plate(wall, x - w * 0.36, x + w * 0.36, low + 0.35, y - 0.1, stone, z + 0.03);
}

function centre(wall, length) {
  const c = length / 2;
  const list = [];
  const rows = [
    [high(6.8), high(9.1)],
    [high(10.4), high(12.3)],
  ];
  for (const x of [c - 3.1, c, c + 3.1]) {
    list.push(sash(x, 1.35, ...rows[0]), sash(x, 1.35, ...rows[1]));
    list.push({
      x: x - 0.95,
      y: 76.5,
      w: 1.9,
      h: 3.4,
      head: 'arch',
      fill: x === c ? 'doors' : 'fixed',
      frame: x === c ? oak : trim,
      panes: [3, 3],
      sill: false,
      depth: 0.35,
      glass: { room: 'lobby' },
    });
  }
  for (const x of [c - 6.4, c + 6.4]) list.push(sash(x, 1.35, ...rows[0]));
  wall.use(stone).wall(0, length, foot, plinth, []);
  wall.use(brick).wall(0, length, plinth, top, list);
  for (const x of [c - 3.1, c, c + 3.1]) {
    for (const e of [-1, 1]) plate(wall, x + e * 0.95 - 0.27, x + e * 0.95 + 0.27, rows[0][0] - 0.7, rows[1][0]);
    plate(wall, x - 0.7, x + 0.7, rows[0][0] - 0.7, rows[0][0]);
    plate(wall, x - 0.7, x + 0.7, rows[0][1], rows[1][0]);
    for (const e of [-1, 1]) plate(wall, x + e * 0.85 - 0.16, x + e * 0.85 + 0.16, rows[1][0], rows[1][1]);
  }
  for (const x of [c - 6.4, c + 6.4]) {
    for (const e of [-1, 1]) plate(wall, x + e * 0.88 - 0.2, x + e * 0.88 + 0.2, rows[0][0] - 0.2, rows[0][1] + 0.4);
    plate(wall, x - 0.7, x + 0.7, rows[0][1], rows[0][1] + 0.4);
    plate(wall, x - 0.7, x + 0.7, rows[0][0] - 0.3, rows[0][0]);
    oval(wall, x, high(11.4), 0.7, 1.2);
  }
  if (wall.lod < 2) {
    const n = wall.lod === 0 ? 12 : 5;
    for (const x of [c - 3.1, c, c + 3.1])
      for (let i = 0; i < n; i++) {
        const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n];
        const at = (t, r) => [x + r * Math.cos(t), 78.95 + r * Math.sin(t), 0.06];
        wall.use(stone).face([at(a, 0.97), at(a, 1.42), at(b, 1.42), at(b, 0.97)]);
      }
    for (const x of [c - 4.75, c - 1.55, c + 1.55, c + 4.75]) plate(wall, x - 0.62, x + 0.62, 76.5, 78.95, stone, 0.06);
    plate(wall, 0, length, 81, 81.35);
    if (wall.lod === 0) for (const x of [c - 5.7, c + 5.7]) wall.use('iron.painted').box(x, 78.6, 0.35, 0.3, 0.8, 0.3);
  }
  bands(wall, length, {
    rail: true,
    pales: [
      [0.5, 2.8],
      [length - 2.8, length - 0.5],
    ],
  });
  gable(wall, c, 9.4, top + 0.2, 2.1);
  wall.use(concrete).box(c, foot - 0.5, 1.3, 9, 5, 2.6);
  if (wall.lod < 2) {
    wall.use(concrete).steps(c, foot - 0.2, 10.6, 9, 27, 0.17, 0.29);
    for (const e of [-1, 1]) wall.use(concrete).box(c + e * 4.8, foot - 0.5, 4.6, 0.6, 3.6, 9);
  }
}

function bow(out, x0, x1) {
  const c = (x0 + x1) / 2;
  const n = out.lod === 0 ? 12 : out.lod === 1 ? 6 : 4;
  const [z0, z1, half] = [2160, 2162.6, 7.6];
  const at = (t) => [c + half * t, z0 + (z1 - z0) * (1 - t * t)];
  const front = Array.from({ length: n + 1 }, (_, i) => at(-1 + (2 * i) / n));
  const ring = [[x0, 2156.3], [x0, z0], ...front, [x1, z0], [x1, 2156.3]];
  const y = 88.3;
  for (let i = 0; i < ring.length - 1; i++)
    run(out, ring[i], ring[i + 1], (wall, length) => {
      wall.use(stone).wall(0, length, foot, 77, []);
      wall.use(brick).wall(0, length, 77, y, []);
      if (out.lod === 2) return plate(wall, 0, length, 86, 87);
      const s = wall.use(stone);
      s.box(length / 2, 78.1, 0.05, length, 0.25, 0.1, ['back']);
      s.box(length / 2, 86, 0.08, length, 0.9, 0.16, ['back']);
      s.box(length / 2, 86.9, 0.2, length, 0.25, 0.4, ['back']);
      s.box(length / 2, y - 0.1, 0.05, length, 0.15, 0.4);
    });
  if (out.lod < 2)
    for (const t of [-0.62, 0, 0.62]) {
      const [a, b] = [at(t - 0.14), at(t + 0.14)];
      run(out, a, b, (wall, length) => {
        const w = wall.at(0, 0, 0.12);
        w.use(stone).wall(
          -0.2,
          length + 0.2,
          78.4,
          81,
          [0, 1, 2].map((i) => ({
            ...sash(length * (0.18 + 0.32 * i), length * 0.26, 78.6, 80.7),
            panes: [1, 2],
            depth: 0.1,
          })),
        );
        if (t === 0) wall.use(stone).box(length / 2, 83.4, 0.12, 1.4, 1.5, 0.2, ['back']);
      });
    }
  if (out.lod === 0)
    for (const t of [-0.98, -0.88, -0.38, -0.28, 0.28, 0.38, 0.88, 0.98]) {
      const [x, z] = at(t);
      out
        .at(x, 0, z, Math.atan2((-2 * (z1 - z0) * t) / half, 1))
        .use(brick)
        .box(0, 78.4, 0.05, 0.45, 7.6, 0.3);
    }
  lid(out, ring, 86.6);
  const m = out.lod === 0 ? 8 : 4;
  const up = Array.from({ length: m + 1 }, (_, i) => {
    const t = -1 + (2 * i) / m;
    return [c + 6 * t, 2157 + 2.2 * (1 - t * t)];
  });
  const crown = [[c - 6, 2150], ...up, [c + 6, 2150]];
  for (let i = 0; i < crown.length - 1; i++)
    run(out, crown[i], crown[i + 1], (wall, length) =>
      clad(
        wall,
        white,
        length,
        86.5,
        89.7,
        i && i <= m && out.lod < 2 ? [sash(length / 2, length * 0.7, 87.4, 89, { panes: [2, 2], fill: 'fixed' })] : [],
      ),
    );
  lid(out, crown, 89.5);
}

function flank(wall, length, south) {
  const at = (m) => (south === 'left' ? m : length - m);
  const list = [];
  const slim = [3.6, 7.4, 11.8].map(at);
  const wide = [18.3, 22.5, 27.1, 31.3].map(at);
  const rows = [
    [high(4), high(5.9)],
    [high(7.5), high(9.4)],
    [high(11.1), high(12.8)],
  ];
  for (const x of slim) for (const [a, b] of rows) list.push(sash(x, 1.25, a, b));
  for (const x of wide) {
    for (const [a, b] of rows.slice(0, 2)) list.push(sash(x, 2.3, a, b, { panes: [4, 3], fill: 'fixed' }));
    list.push(sash(x, 1.4, ...rows[2]));
    list.push(sash(x, 2.1, high(0.8), high(2.5), { panes: [4, 2], fill: 'fixed' }));
  }
  wall.use(brick).wall(0, length, foot, top, list);
  if (wall.lod < 2) {
    plate(wall, 0, length, high(10.6), high(10.85));
    for (const x of wide)
      if (wall.lod === 0)
        for (let i = 0; i < 7; i++) {
          const t = (i - 3) / 3;
          wall.use(stone).box(x + t * 1.5, high(9.55) + 0.35 * (1 - t * t), 0.03, 0.3, 0.32, 0.06, ['back']);
        }
      else plate(wall, x - 1.6, x + 1.6, high(9.6), high(9.85));
  }
  bands(wall, length);
}

function lattice(wall, length, y0, y1, x0 = 0) {
  const tints = [
    [58, 96, 98],
    [84, 128, 126],
    [40, 66, 74],
    [102, 146, 140],
  ];
  const pane = (q, i) => wall.glass(q, { tint: tints[i % 4], mirror: 0.4, room: 'office' });
  if (wall.lod === 2) {
    pane(
      [
        [x0, y0, 0],
        [x0 + length, y0, 0],
        [x0 + length, y1, 0],
        [x0, y1, 0],
      ],
      0,
    );
    return;
  }
  const n = wall.lod === 1 ? Math.max(1, Math.round(length / 6)) : Math.max(1, Math.round(length / 1.43));
  const m = wall.lod === 1 ? 4 : 12;
  const h = (y1 - y0) / m;
  const wave = (i, k) => {
    if (wall.lod === 1 || k === 0 || k === m) return 0;
    const p = ((i + (k % 2 ? 3 : 0)) % 6) / 3;
    return (p < 1 ? p - 0.5 : 1.5 - p) * h * 0.95;
  };
  const at = (i, k) => [x0 + (length * i) / n, y0 + k * h + wave(i, k), 0];
  for (let k = 0; k < m; k++)
    for (let i = 0; i < n; i++)
      pane([at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1)], (i * 7 + k * 5 + ((i * k) % 3)) % 4);
  if (wall.lod === 1) return;
  const dark = wall.use(line);
  const flat = (a, b, w, up) =>
    dark.face(
      up
        ? [
            [a[0] - w, a[1], 0.05],
            [a[0] + w, a[1], 0.05],
            [b[0] + w, b[1], 0.05],
            [b[0] - w, b[1], 0.05],
          ]
        : [
            [a[0], a[1] - w, 0.04],
            [b[0], b[1] - w, 0.04],
            [b[0], b[1] + w, 0.04],
            [a[0], a[1] + w, 0.04],
          ],
    );
  for (let i = 0; i <= n; i++) flat([at(i, 0)[0], y0], [at(i, 0)[0], y1], 0.035, true);
  for (let k = 1; k < m; k++) for (let i = 0; i < n; i++) flat(at(i, k), at(i + 1, k), 0.045);
  for (const k of [3, 6, 9]) dark.box(x0 + length / 2, y0 + k * h, 0.03, length, 0.06, 0.05, ['back']);
}

function glassBlock(out, lod) {
  const [w, e, n, s, y0, y1] = [-2190, -2086.5, 2090, 2119, 85.6, 104.4];
  const face = (a, b, fn) => run(out, a, b, fn);
  const long = (cuts) => (wall, length) => {
    let x = 0;
    for (const [a, b] of [...cuts, [length, length]]) {
      lattice(wall, a - x, y0, y1, x);
      if (b > a) {
        panel(wall, {
          x: a,
          y: y0 - 4,
          w: b - a,
          h: y1 - y0 + 4,
          cols: 5,
          rows: 6,
          frame: white,
          glass: { tint: [120, 146, 146], mirror: 0.4, room: 'office' },
          deep: 1.6,
        });
        for (const p of [a, b]) wall.use(white).box(p, y0 - 0.3, -0.7, 0.45, y1 - y0 + 0.5, 1.9);
      }
      x = b;
    }
    wall.use(white).box(length / 2, y1, -0.1, length, 0.25, 0.4);
    wall.use(white).box(length / 2, y0 - 0.25, -0.1, length, 0.25, 0.4);
  };
  face(
    [w, s],
    [e, s],
    long([
      [16, 21.8],
      [81.7, 87.5],
    ]),
  );
  face(
    [e, n],
    [w, n],
    long([
      [38, 42.7],
      [58.5, 63.1],
    ]),
  );
  face([e, s], [e, n], long([]));
  face([w, n], [w, s], long([]));
  out.use(wood).face([
    [w, y0 - 0.25, n],
    [e, y0 - 0.25, n],
    [e, y0 - 0.25, s],
    [w, y0 - 0.25, s],
  ]);
  const ring = [
    [w, s],
    [e, s],
    [e, n],
    [w, n],
  ];
  lid(out, ring, y1, { surface: 'panel.metal', tint: [52, 62, 84], wear: 0.05 });
  face([-2129.2, n - 0.3], [-2145, n - 0.3], (wall, length) => {
    lattice(wall, length, y1, 109.9);
    for (const x of [0, length]) wall.use(white).box(x, y1, 0, 0.45, 5.6, 0.6);
    wall.use(white).box(length / 2, 109.9, -0.1, length + 0.4, 0.25, 0.5);
  });
  const house = [
    [-2166.8, 2114.5],
    [-2108, 2114.5],
    [-2108, n + 1],
    [-2166.8, n + 1],
  ];
  house.forEach((a, i) => face(a, house[(i + 1) % 4], (wall, length) => clad(wall, night, length, y1, 109.4)));
  lid(out, house, 109.4, { surface: 'panel.metal', tint: [52, 62, 84], wear: 0.05 });
  const [w2, e2, n2, s2] = [w + 3, e - 3, n + 3.4, s + 3.4];
  for (const [a, b] of [
    [
      [e2, n2],
      [w2, n2],
    ],
    [
      [w2, n2],
      [w2, s2],
    ],
    [
      [e2, s2],
      [e2, n2],
    ],
  ])
    face(a, b, (wall, length) => {
      const cols = Math.round(length / 1.4);
      panel(wall, {
        x: 0,
        y: 81.6,
        w: length,
        h: 4,
        cols,
        rows: 1,
        frame: line,
        glass: { tint: [52, 66, 78], mirror: 0.35, room: 'office' },
        deep: 0,
      });
      if (lod === 0)
        for (let i = 0; i <= cols; i++) wall.use(white).box((length * i) / cols, 81.6, 0.08, 0.07, 4, 0.16, ['back']);
      clad(wall, brick, length, foot, 81.6);
      wall.use(stone).box(length / 2, 81.3, 0.06, length, 0.3, 0.12, ['back']);
    });
  face([w2, s2], [-2174, s2], (wall, length) => clad(wall, night, length, 81, 86));
  for (const [a, b] of [
    [-2174, -2151.4],
    [-2130, -2107],
  ]) {
    face([a, 2139.5], [b, 2139.5], (wall, length) => {
      clad(wall, brick, length, 90, 92.2);
      panel(wall, {
        x: 0,
        y: 92.2,
        w: length,
        h: 2.7,
        cols: 16,
        rows: 2,
        frame: white,
        glass: { tint: [84, 120, 116], mirror: 0.35, room: 'lobby' },
        deep: 0,
      });
    });
    out.use(lead).box((a + b) / 2, 94.9, 2129, b - a + 0.6, 0.25, 21.6);
    for (const x of [a, b])
      run(out, x === a ? [x, 2119] : [x, 2139.5], x === a ? [x, 2139.5] : [x, 2119], (wall, length) =>
        panel(wall, {
          x: 0,
          y: 91.4,
          w: length,
          h: 3.5,
          cols: 14,
          rows: 2,
          frame: white,
          glass: { tint: [84, 120, 116], mirror: 0.35, room: 'lobby' },
          deep: 0,
        }),
      );
  }
  face([-2151.4, 2141], [-2130, 2141], (wall, length) =>
    panel(wall, {
      x: 0,
      y: 91,
      w: length,
      h: 5.2,
      cols: 14,
      rows: 3,
      frame: white,
      glass: { tint: [84, 120, 116], mirror: 0.35, room: 'lobby' },
      deep: 0,
    }),
  );
  for (const [x, way] of [
    [-2130, 1],
    [-2151.4, -1],
  ])
    run(out, way > 0 ? [x, 2141] : [x, 2119], way > 0 ? [x, 2119] : [x, 2141], (wall, length) =>
      panel(wall, {
        x: 0,
        y: 94.5,
        w: length,
        h: 1.7,
        cols: 14,
        rows: 1,
        frame: white,
        glass: { tint: [84, 120, 116], mirror: 0.35, room: 'lobby' },
        deep: 0,
      }),
    );
  out.use(concrete).box(-2140.7, 96.2, 2130, 21.8, 0.3, 22);
}

function pavilion(out, lod) {
  const [w, e, n, s] = [-2090, -2083, 2091.6, 2145.2];
  const y = 78.4;
  for (const [a, b] of [
    [
      [e, s],
      [e, n],
    ],
    [
      [e, n],
      [w, n],
    ],
    [
      [w, s],
      [e, s],
    ],
  ])
    run(out, a, b, (wall, length) => {
      wall.use(concrete).box(length / 2, foot - 0.8, 0.1, length + 0.2, 2.1, 0.5);
      panel(wall, {
        x: 0,
        y: 73.3,
        w: length,
        h: y - 73.3,
        cols: Math.round(length / 1.9),
        rows: 1,
        frame: white,
        glass: lobby,
        deep: 0,
        mullion: 0.09,
      });
    });
  if (lod < 2)
    run(out, [e + 2.2, s], [e + 2.2, 2108], (wall, length) =>
      wall.use(concrete).box(length / 2, foot - 0.8, 0, length, 2, 0.3),
    );
  const [x1, z0, z1] = [e + 2.4, n - 4.2, s + 1];
  const [a, b] = [y, y + 1.5];
  out.use(wood).face([
    [e, a, z1],
    [e, a, n],
    [x1, b, z0],
    [x1, b, z1],
  ]);
  out.use(wood).face([
    [e, a, n],
    [w, a, n],
    [w, b, z0],
    [x1, b, z0],
  ]);
  const edge = [
    [w, z1],
    [x1, z1],
    [x1, z0],
    [w, z0],
  ];
  edge.slice(0, 3).forEach((p, i) => run(out, p, edge[i + 1], (wall, length) => clad(wall, white, length, b, b + 0.4)));
  run(out, [w, z1], [x1, z1], (wall, length) => clad(wall, white, length, a, b));
  lid(out, edge, b + 0.4, { surface: 'panel.metal', tint: [150, 154, 156], wear: 0.1 });
}

function stacks(out, x, z, y0, y1) {
  for (const e of [-1, 1]) out.use(brick).box(x + e * 1.55, y0, z, 1.5, y1 - y0, 1.5);
  if (out.lod < 2) out.use(brick).box(x, y1 - 1.6, z, 1.7, 1.6, 1.3);
  out.use(stone).box(x, y1, z, 5, 0.25, 1.9);
  out.use(lead).box(x, y1 + 0.25, z, 4.4, 1.1, 1.5);
  out.use(lead).spire(x, y1 + 1.35, z, 5, 2, 0.6, 4);
}

function lantern(out, lod) {
  const [x, z] = [-2141.6, 2147];
  out.use(brick).box(x, 93, z, 3.7, 4.9, 3.7);
  out.use(stone).box(x, 97.9, z, 4.1, 0.35, 4.1);
  oval(out.at(x, 0, z + 1.9), 0, 96.6, 0.8, 0.55);
  out.use(white).box(x, 98.25, z, 2.7, 4.6, 2.7);
  if (lod < 2)
    for (let i = 0; i < 4; i++) {
      const wall = out.at(x, 0, z, (i * Math.PI) / 2);
      wall.use(lead).louvres(-0.55, 0.55, 99, 101.9, 1.38);
      for (const a of [-1.35, 1.35]) wall.use(white).box(a, 98.25, 1.35, 0.5, 4.6, 0.5);
    }
  out.use(white).box(x, 102.85, z, 3.4, 0.3, 3.4);
  const n = lod === 0 ? 16 : 8;
  out.use(lead).lathe(
    x,
    103.1,
    z,
    [
      [1.75, 0],
      [1.75, 0.7],
      [1.5, 0.9],
      [1.35, 1.7],
      [0.8, 2.6],
      [0.45, 3.1],
      [0.4, 3.9],
      [0.12, 4.4],
      [0.05, 6],
    ],
    n,
  );
}

export const commons = campus({
  id: 'uofa-university-commons',
  name: 'University Commons',
  at: [-2140, 2126],
  base: 72.4,
  radius: 66,
  height: 40,
  replaces: [227344],
  stop: [
    [
      [-2193.5, 2093],
      [-2192.7, 2157.8],
      [-2177.4, 2157.7],
      [-2173.6, 2156.3],
      [-2173.6, 2160],
      [-2163.5, 2162.6],
      [-2153.7, 2160],
      [-2153.7, 2156.3],
      [-2129.9, 2156.4],
      [-2129.9, 2160],
      [-2120, 2162.6],
      [-2109.8, 2160],
      [-2109.8, 2156.4],
      [-2106.1, 2157.5],
      [-2088.2, 2157.3],
      [-2088.2, 2145.2],
      [-2083, 2145.2],
      [-2083, 2091.6],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    side(-2193.2, 2157.7, -2177.4, 2157.7, end);
    side(-2106.1, 2157.7, -2088.2, 2157.7, (wall, length) => end(wall, length));
    side(-2149.6, 2156.4, -2133.9, 2156.4, centre);
    for (const [a, b] of [
      [-2177.4, -2173.6],
      [-2153.7, -2149.6],
      [-2133.9, -2129.9],
      [-2109.8, -2106.1],
    ]) {
      side(a, 2155.6, b, 2155.6, (wall, length) => {
        const list = [sash(length / 2, 1.3, high(3.5), high(5.6)), sash(length / 2, 1.3, high(7.2), high(9.4))];
        wall.use(stone).wall(0, length, foot, plinth, []);
        wall.use(brick).wall(0, length, plinth, 90.6, list);
        plate(wall, length / 2 - 0.75, length / 2 + 0.75, high(5.6), high(7.2));
        if (lod < 2) {
          wall.use(stone).box(length / 2, plinth, 0.06, length, 0.3, 0.12, ['back']);
          wall.use(stone).box(length / 2, 86.2, 0.08, length, 0.7, 0.16, ['back']);
          wall.use(stone).box(length / 2, 90, 0.1, length, 0.6, 0.2, ['back']);
          if (lod === 0) {
            for (let i = 0; i < 4; i++)
              wall.use(line).box(length * (0.2 + 0.2 * i), 87.6, 0.01, 0.4, 1.2, 0.04, ['back']);
            wall.use(stone).lathe(
              length / 2,
              90.6,
              -0.4,
              [
                [0.3, 0],
                [0.2, 0.3],
                [0.45, 0.8],
                [0.35, 1.2],
                [0, 1.6],
              ],
              8,
            );
          }
        }
      });
      out.use('roof.gravel').box((a + b) / 2, 90.2, 2152.6, b - a, 0.2, 6);
    }
    for (const [x, z0, z1, way] of [
      [-2177.4, 2157.7, 2149, 1],
      [-2149.6, 2156.4, 2149, -1],
      [-2133.9, 2156.4, 2149, 1],
      [-2106.1, 2157.7, 2149, -1],
    ])
      side(x, way > 0 ? z0 : z1, x, way > 0 ? z1 : z0, (wall, length) => {
        clad(wall, brick, length, foot, top);
        if (lod < 2) wall.use(stone).box(length / 2, cornice, 0.1, length, 0.6, 0.2, ['back']);
      });
    bow(out, -2173.6, -2153.7);
    bow(out, -2129.9, -2109.8);
    for (const [a, b] of [
      [-2177.4, -2149.6],
      [-2133.9, -2106.1],
    ])
      side(a, 2149.6, b, 2149.6, (wall, length) => {
        clad(wall, brick, length, 86, 92.4);
        for (let i = -1; i <= 1; i++) plate(wall, length / 2 + i * 3.4 - 1.4, length / 2 + i * 3.4 + 1.4, 90.8, 91.6);
        wall.use(stone).box(length / 2, 92.2, 0, length, 0.3, 0.4);
      });
    side(-2088.2, 2157.7, -2088.2, 2122.4, (wall, length) => flank(wall, length, 'left'));
    side(-2193.2, 2122.4, -2193.2, 2157.7, (wall, length) => flank(wall, length, 'right'));
    side(-2088.2, 2122.4, -2106.9, 2122.4, (wall, length) => clad(wall, brick, length, foot, top));
    side(-2174.4, 2122.4, -2193.2, 2122.4, (wall, length) => clad(wall, brick, length, foot, top));
    side(-2174.4, 2139.5, -2174.4, 2122.4, (wall, length) => clad(wall, brick, length, 88, top));
    side(-2106.9, 2122.4, -2106.9, 2139.5, (wall, length) => clad(wall, brick, length, 88, top));
    const roof = [
      [-2193.2, 2157.7],
      [-2177.4, 2157.7],
      [-2177.4, 2149.6],
      [-2149.6, 2149.6],
      [-2149.6, 2156.4],
      [-2133.9, 2156.4],
      [-2133.9, 2149.6],
      [-2106.1, 2149.6],
      [-2106.1, 2157.7],
      [-2088.2, 2157.7],
      [-2088.2, 2122.4],
      [-2106.9, 2122.4],
      [-2106.9, 2139.5],
      [-2174.4, 2139.5],
      [-2174.4, 2122.4],
      [-2193.2, 2122.4],
    ];
    lid(out, roof, 91.6);
    coping(out, roof, top, sheet, { high: 0.1, drop: 0.7 });
    const m = lod === 0 ? 10 : 4;
    for (let i = 0; i < m; i++) {
      const at = (k) => [-2141.7 - 4.6 * Math.cos((k / m) * Math.PI), 92.4 + 1.9 * Math.sin((k / m) * Math.PI) ** 0.8];
      const [[a, h], [b, g]] = [at(i), at(i + 1)];
      out.use(sheet).face([
        [a, h, 2155.8],
        [b, g, 2155.8],
        [b, g, 2140.5],
        [a, h, 2140.5],
      ]);
    }
    lantern(out, lod);
    for (const [x, z, y] of [
      [-2185.2, 2148.6, 96.4],
      [-2095.8, 2148.6, 96.4],
      [-2191, 2123.6, 94],
      [-2104.5, 2123.6, 94],
      [-2090.6, 2123.6, 94],
    ])
      stacks(out, x, z, 91.5, y);
    glassBlock(out, lod);
    pavilion(out, lod);
  },
});
