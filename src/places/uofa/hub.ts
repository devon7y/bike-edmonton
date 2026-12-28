// @ts-nocheck
import { band, campus, pane, pedway, roof, sides } from './kit.ts';

const wallLook = { surface: 'concrete.precast', tint: [247, 235, 216], wear: 0.45 };
const lowLook = { surface: 'concrete.precast', tint: [222, 218, 212], wear: 0.6 };
const light = { surface: 'concrete.precast', tint: [240, 232, 218], wear: 0.6 };
const dark = { surface: 'concrete.precast', tint: [128, 124, 122], wear: 0.5 };
const metal = { surface: 'paint.matt', tint: [34, 36, 44], wear: 0.4 };
const frame = { surface: 'steel.painted', tint: [150, 146, 136] };
const pale = { surface: 'steel.painted', tint: [214, 218, 220] };
const panel = { surface: 'panel.metal', tint: [222, 226, 232], wear: 0.15 };
const green = { surface: 'paint.matt', tint: [30, 72, 55], wear: 0.2 };
const LONG = 293.7;
const BAY = 4.5894;
const blocks = [
  { from: 0, to: 114.735, roof: 90.4, vault: 94.6 },
  { from: 114.735, to: 270.77, roof: 89.1, vault: 93.3 },
  { from: 270.77, to: LONG, roof: 87.8, vault: 92 },
];
const ground = { w: [73.2, 72.4, 71.7, 71.2, 70.7, 70.4], e: [71.6, 71.4, 71.5, 70.2, 70.2, 69.8] };
const BAY0 = 229.47;
const BAY1 = 247.83;
const ways = [
  { from: 113, to: 118.6, top: 75.1 },
  { from: 198.7, to: 203.3, top: 75.1 },
  { from: 234.51, to: 239.21, top: 75.1 },
  { from: 269.2, to: 274.8, top: 73.2 },
];
const at = (x, t) => [-1962.71 + x - 0.0111 * t, 2183.64 - t - 0.0111 * x];
const northern = [
  [70.31, 70.28, 70.14, 70.3, 70.19, 69.92, 70.24],
  [70.32, 70.34, 70.36, 70.11, 69.39, 69.45, 69.71],
  [70.38, 70.38, 70.22, 69.71, 69.13, 69.98, 70.26],
  [70.41, 70.41, 70.23, 70.01, 69.78, 70.02, 70.31],
  [70.47, 70.5, 70.48, 70.46, 70.42, 70.36, 70.45],
];
const northAt = (x, z) => {
  const [i, k] = [
    Math.min(5, Math.max(0, Math.floor((x + 1984) / 8))),
    Math.min(3, Math.max(0, Math.floor((z - 1888) / 8))),
  ];
  const [u, v] = [(x + 1984) / 8 - i, (z - 1888) / 8 - k];
  const [a, b] = [northern[k], northern[k + 1]];
  return (a[i] * (1 - u) + a[i + 1] * u) * (1 - v) + (b[i] * (1 - u) + b[i + 1] * u) * v;
};
const footAt = (list, t) => {
  const k = Math.min(list.length - 1.001, Math.max(0, (t / LONG) * (list.length - 1)));
  const i = Math.floor(k);
  return list[i] + (list[i + 1] - list[i]) * (k - i);
};

function flank(wall, west) {
  const x = (t) => (west ? LONG - t : t);
  const span = (t0, t1) => (west ? [x(t1), x(t0)] : [t0, t1]);
  for (const b of blocks) {
    const bays = Math.round((b.to - b.from) / BAY);
    const step = (b.to - b.from) / bays;
    const top = b.roof + 0.55;
    const floors = [0, 1, 2, 3, 4].map((k) => b.roof - 2.9 - 2.72 * k);
    const [a0, a1] = span(b.from, b.to);
    const tall = west && b.roof < 88;
    const rows = tall ? floors.slice(0, 3) : floors;
    let above = top;
    for (const f of rows) {
      const [y0, y1] = [f + 0.95, f + 2.5];
      wall.use(wallLook).wall(a0, a1, y1, above, []);
      if (wall.lod === 2) {
        pane(wall, a0, a1, y0, y1, -0.1, { n: 8, frame });
        above = y0;
        continue;
      }
      wall.use(wallLook).face([
        [a0, y0, 0],
        [a1, y0, 0],
        [a1, y0, -0.3],
        [a0, y0, -0.3],
      ]);
      if (wall.lod === 0)
        wall.use(wallLook).face([
          [a0, y1, -0.3],
          [a1, y1, -0.3],
          [a1, y1, 0],
          [a0, y1, 0],
        ]);
      for (let i = 0; i < bays; i++) {
        const [p, q] = span(b.from + i * step, b.from + (i + 1) * step);
        const mid = (p + q) / 2;
        if (wall.lod === 1) pane(wall, p + 0.2, q - 0.2, y0, y1, -0.2, { n: 6, frame, shade: 0.92 });
        else {
          pane(wall, p + 0.2, mid - 0.12, y0, y1, -0.24, { n: 3, frame, glass: { room: 'home' } });
          pane(wall, mid + 0.12, q - 0.2, y0, y1, -0.24, { n: 3, frame, glass: { room: 'home' } });
          wall.use(wallLook).box(mid, y0, -0.15, 0.26, y1 - y0, 0.2, ['back', 'top', 'bottom']);
        }
        wall.use(wallLook).box(p, y0, -0.13, 0.42, y1 - y0, 0.26, ['back', 'top', 'bottom']);
      }
      wall.use(wallLook).box(a1 - 0.1, y0, -0.13, 0.22, y1 - y0, 0.26, ['back', 'top', 'bottom']);
      above = y0;
    }
    let low = above;
    if (tall) {
      const y0 = 74.4;
      wall.use(wallLook).wall(a0, a1, above - 0.5, above, []);
      for (let i = 0; i < bays; i++) {
        const [p, q] = span(b.from + i * step, b.from + (i + 1) * step);
        pane(wall, p + 0.3, q - 0.3, y0, above - 0.5, -0.25, { n: 4, m: 3, frame });
        wall.use(wallLook).box(p, y0, -0.12, 0.62, above - 0.5 - y0, 0.3, ['back', 'top', 'bottom']);
      }
      wall.use(wallLook).box(a1 - 0.15, y0, -0.12, 0.31, above - 0.5 - y0, 0.3, ['back', 'top', 'bottom']);
      low = y0;
    }
    const slab = low - 1.15;
    wall.use(wallLook).wall(a0, a1, slab, low, []);
    if (wall.lod < 2)
      wall.use(dark).face([
        [a0, slab, -0.18],
        [a1, slab, -0.18],
        [a1, slab, 0],
        [a0, slab, 0],
      ]);
    for (const e of [a0 + 0.05, a1 - 0.05])
      wall.use(wallLook).box(e, slab, -0.27, 0.1, top - slab, 0.5, ['back', 'front', 'top', 'bottom']);
    foot(wall, b, bays, step, slab, span, west);
  }
}

function foot(wall, b, bays, step, top, span, west) {
  const back = wall.at(0, 0, -0.18);
  const open = west && b.from === 0 ? 5 : 0;
  const cuts = ways.map((w, i) => (west && i === 2 ? { from: BAY0, to: BAY1, top: Infinity } : w));
  const groups = [];
  for (let i = open; i < bays; i += 5) groups.push([i, Math.min(bays, i + 5)]);
  for (const [i0, i1] of groups) {
    const [a0, a1] = span(b.from + i0 * step, b.from + i1 * step);
    const y0 = footAt(west ? ground.w : ground.e, b.from + ((i0 + i1) / 2) * step) - 0.6;
    const [t0, t1] = [b.from + i0 * step, b.from + i1 * step];
    if (!west && b.to === LONG)
      for (const [p, q] of [
        [t0, ways[3].from],
        [ways[3].to, t1],
      ])
        if (q > p) back.use(dark).wall(p, q, 68.6, y0, []);
    const parts = [];
    let t = t0;
    for (const c of cuts) {
      if (c.to <= t0 || c.from >= t1) continue;
      if (c.from > t) parts.push(span(t, c.from));
      if (c.top < top) back.use(light).wall(...span(Math.max(t0, c.from), Math.min(t1, c.to)), c.top, top, []);
      t = Math.max(t, c.to);
    }
    if (t < t1) parts.push(span(t, t1));
    if (wall.lod === 2) {
      for (const [p, q] of parts) back.use({ ...light, tint: [180, 172, 156] }).wall(p, q, y0, top, []);
      continue;
    }
    const n = Math.max(3, Math.round((top - y0) / 0.46));
    for (const [p, q] of parts)
      for (let k = 0; k < n; k++)
        back.use(k % 2 ? dark : light).wall(p, q, top - ((k + 1) * (top - y0)) / n, top - (k * (top - y0)) / n, []);
    for (let i = i0; i < i1; i++) {
      if (cuts.some((c) => c.from < b.from + (i + 1) * step - 0.05 && c.to > b.from + i * step + 0.05)) continue;
      const [p, q] = span(b.from + i * step, b.from + (i + 1) * step);
      const y = y0 + 0.6;
      if (i % 5 === 2) {
        pane(back, p + 1.1, p + 2.9, y, y + 2.8, 0.04, { n: 2, m: 3, frame: pale, glass: { room: 'lobby' } });
        if (wall.lod === 0) {
          back.use(frame).box(p + 2, y + 2.8, 0.5, 3, 0.16, 1.1);
          if (!west && b.to === LONG)
            for (const k of [1, 2, 3])
              back.use(light).box(p + 2, 68.6, 0.35 * k, 2.4, y - 68.6 - 0.17 * (k - 1), 0.7 * k, ['back', 'bottom']);
          back.use(dark).louvres(p + 3.1, p + 4, y + 0.15, y + 2.2, 0.05);
        }
      } else {
        const [w0, w1] = [Math.min(y + 0.95, top - 2.1), Math.min(y + 2.75, top - 0.3)];
        if (wall.lod === 0)
          back.use(frame).box((p + q) / 2, w0 - 0.08, 0.13, q - p - 0.6, w1 - w0 + 0.16, 0.26, ['back', 'front']);
        pane(back, p + 0.3, q - 0.3, w0 - 0.08, w1 + 0.08, 0.27, {
          n: 5,
          frame,
          glass: { room: 'office', mirror: 0.2 },
        });
      }
    }
  }
  if (open) {
    const [a0, a1] = span(0, open * step);
    const y = footAt(ground.w, 10) - 0.5;
    const deep = wall.at(0, 0, -6.3);
    deep.use(dark).wall(a0, a1, y, top, []);
    wall.use(lowLook).face([
      [a0, top, -6.3],
      [a1, top, -6.3],
      [a1, top, 0],
      [a0, top, 0],
    ]);
    const cheek = wall.at(a0, 0, 0, -Math.PI / 2);
    cheek.use(light).wall(0, 6.3, y, top, []);
    if (wall.lod < 2)
      for (let i = 0; i <= open; i++)
        wall.use(lowLook).box(a0 + 0.35 + ((a1 - a0 - 1.8) * i) / open, y, -0.4, 0.6, top - y, 0.75, ['top', 'bottom']);
  }
}

function gable(wall, roofAt, vault, y0, south) {
  const wide = 29.94;
  const top = roofAt + 0.75;
  const d = south ? 0 : roofAt - 90.4;
  const [s0, s1] = south ? [10.7, 19.3] : [10.64, 19.24];
  const [g0, g1] = [81.6 + d, 90.05 + d];
  const beam = 76.95 + d;
  wall.use(wallLook).wall(0, s0, 76.05 + d, top, []);
  wall.use(wallLook).wall(s1, wide, beam, top, []);
  wall.use(wallLook).wall(s0, s1, beam, g0, []);
  wall.use(wallLook).wall(s0, s1, g1, top, []);
  const cols = [s0, s0 + 1.35, s0 + 3.32, s0 + 5.28, s0 + 7.25, s1];
  if (wall.lod === 2)
    pane(wall, s0, s1, g0, g1, 0.02, { n: 5, m: 4, frame: pale, glass: { room: 'none', mirror: 0.5 } });
  else {
    for (let i = 0; i < 5; i++)
      for (let k = 0; k < 6; k++)
        pane(wall, cols[i], cols[i + 1], g0 + ((g1 - g0) * k) / 6, g0 + ((g1 - g0) * (k + 1)) / 6, 0.02, {
          frame: pale,
          glass: { room: 'hall', mirror: 0.35 },
        });
    if (wall.lod === 0) {
      for (const x of cols) wall.use(pale).box(x, g0, 0.07, 0.08, g1 - g0, 0.12, ['back', 'bottom']);
      for (let k = 0; k <= 6; k++)
        wall.use(pale).box((s0 + s1) / 2, g0 + ((g1 - g0) * k) / 6 - 0.03, 0.06, s1 - s0, 0.06, 0.1, ['back']);
    }
    for (const y of [89.5, 86.65, 83.8, 81.1, 78.5]) {
      for (const [a, b] of [[0, y + d < g0 ? wide : s0], ...(y + d < g0 ? [] : [[s1, wide]])])
        wall.use({ ...wallLook, tint: [150, 138, 116] }).face([
          [a, y + d - 0.025, 0.006],
          [b, y + d - 0.025, 0.006],
          [b, y + d + 0.025, 0.006],
          [a, y + d + 0.025, 0.006],
        ]);
    }
  }
  const c = (s0 + s1) / 2;
  const h0 = 89.75 + d;
  const arc = [];
  for (let i = 0; i <= 8; i++) arc.push([s0 - 0.85 + ((s1 - s0 + 1.7) * i) / 8, 0.75 * Math.sin((i / 8) * Math.PI)]);
  for (let i = 0; i < 8; i++) {
    const [[p, u], [q, v]] = [arc[i], arc[i + 1]];
    wall.use(panel).face([
      [p, h0 + u, 1.1],
      [q, h0 + v, 1.1],
      [q, h0 + 2 + v, 0.9],
      [p, h0 + 2 + u, 0.9],
    ]);
    if (wall.lod === 2) continue;
    wall.use(panel).face([
      [p, h0 + u, 0],
      [q, h0 + v, 0],
      [q, h0 + v, 1.1],
      [p, h0 + u, 1.1],
    ]);
    wall.use(panel).face([
      [p, h0 + 2 + u, 0.9],
      [q, h0 + 2 + v, 0.9],
      [q, h0 + 2.2 + v, -0.6],
      [p, h0 + 2.2 + u, -0.6],
    ]);
  }
  if (wall.lod < 2) {
    wall.use(panel).face([
      [arc[0][0], h0, 0],
      [arc[0][0], h0, 1.1],
      [arc[0][0], h0 + 2, 0.9],
      [arc[0][0], h0 + 2.2, 0],
    ]);
    wall.use(panel).face([
      [arc[8][0], h0, 1.1],
      [arc[8][0], h0, 0],
      [arc[8][0], h0 + 2.2, 0],
      [arc[8][0], h0 + 2, 0.9],
    ]);
  }
  wall.use(panel).box(c, top, -0.5, s1 - s0 + 2.5, vault + 0.25 - top, 0.7);
  if (wall.lod === 0)
    for (let i = 1; i < 7; i++)
      wall.use(dark).box(s0 - 1.25 + ((s1 - s0 + 2.5) * i) / 7, top, -0.148, 0.02, vault + 0.25 - top, 0.01, ['back']);
  const foot0 = y0 - 0.6;
  wall
    .use(lowLook)
    .wall(1.55, 8.4, foot0, 76.05 + d, [
      { x: 2.9, y: foot0 + 0.05, w: 3.7, h: 75.35 + d - foot0, fill: 'none', depth: 0.3 },
    ]);
  wall
    .at(0, 0, -0.3)
    .use(metal)
    .wall(2.9, 6.6, foot0, 75.45 + d, []);
  wall.use(lowLook).face([
    [0, 76.05 + d, -6],
    [1.55, 76.05 + d, -6],
    [1.55, 76.05 + d, 0],
    [0, 76.05 + d, 0],
  ]);
  wall
    .at(1.55, 0, 0, Math.PI / 2)
    .use(lowLook)
    .wall(-6, 0, foot0, 76.05 + d, []);
  const deep = south ? 7 : LONG - ways[3].to;
  wall.use(wallLook).box(8.75, foot0, -0.3, 0.8, beam - foot0, 0.7, ['top', 'bottom', 'back']);
  wall.use(lowLook).face([
    [9.1, beam, -deep],
    [wide, beam, -deep],
    [wide, beam, 0],
    [9.1, beam, 0],
  ]);
  wall
    .at(9.1, 0, 0, -Math.PI / 2)
    .use(lowLook)
    .wall(0, deep, foot0, beam, []);
  const end = wall.at(0, 0, -deep);
  if (south) end.use(dark).wall(9.1, 21.4, foot0, beam, []);
  wall.at(0, 0, -2.2).use(lowLook).wall(21.4, wide, foot0, beam, []);
  wall
    .at(21.4, 0, -deep, Math.PI / 2)
    .use(lowLook)
    .wall(0, deep - 2.2, foot0, beam, []);
  if (south && wall.lod < 2) {
    for (let k = 0; k < 4; k++) band(end.use(light), 12.7, 18.6, y0 + 0.35 + k * 0.86, y0 + 0.8 + k * 0.86, 0.05);
    pane(end, 10, 12.1, y0 + 0.2, y0 + 1.9, 0.03, { n: 8, m: 4, frame: pale });
    pane(end, 19, 21, y0, y0 + 2.35, 0.04, { n: 2, m: 2, frame: pale, glass: { room: 'lobby', lit: 1 } });
  }
  wall.use(lowLook).box(wide - 0.45, foot0, -0.6, 0.9, beam - foot0, 1.2, ['top', 'bottom']);
}

function board(wall, x0, x1, y0, y1, apex, deep, lines) {
  const mid = (x0 + x1) / 2;
  const shape = [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [mid, apex],
    [x0, y1],
  ];
  wall.use(green).face(shape.map(([x, y]) => [x, y, deep]));
  shape.forEach(([x, y], i) => {
    const [x2, y2] = shape[(i + 1) % 5];
    wall.use(green).face([
      [x, y, 0],
      [x2, y2, 0],
      [x2, y2, deep],
      [x, y, deep],
    ]);
  });
  if (wall.lod === 2) return;
  for (const [text, y, w, h, letters] of lines)
    wall.sign(mid, y, deep + 0.01, w, h, { text, letters, board: null, ink: [240, 240, 236], raised: 0.02 });
}

function footbridge(out) {
  const run = (a, b, bays, back, { y0 = 77.9, y1 = 81.05, beam = 1.1 } = {}) => {
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const face = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
    const other = face.at(long, 0, -back, Math.PI);
    for (const w of [face, other]) {
      w.use(metal).wall(0, long, y0, y0 + 0.62, []);
      w.use(metal).wall(0, long, y1 - 0.62, y1, []);
      w.use(wallLook).wall(0, long, y0 - beam, y0, []);
      for (let i = 0; i < bays; i++)
        pane(w, (long * i) / bays, (long * (i + 1)) / bays, y0 + 0.62, y1 - 0.62, -0.04, {
          m: 2,
          frame: metal,
          glass: { room: 'hall', mirror: 0.2 },
        });
      if (w.lod === 0)
        for (let i = 0; i <= bays; i++)
          w.use(metal).box((long * i) / bays, y0, 0.03, 0.08, y1 - y0, 0.08, ['back', 'bottom']);
    }
    face.use(metal).box(long / 2, y1, -back / 2, long + 0.1, 0.14, back + 0.2);
    face.use(lowLook).face([
      [0, y0 - beam, -back],
      [long, y0 - beam, -back],
      [long, y0 - beam, 0],
      [0, y0 - beam, 0],
    ]);
    return [face, long];
  };
  const [south] = run([-1969.7, 2186.4], [-1957.6, 2186.28], 9, 2.6);
  south
    .at(0, 0, -2.6, Math.PI / 2)
    .use(metal)
    .wall(-0, 2.6, 76.8, 81.05, []);
  const [a, b] = [
    [-1957.6, 2186.28],
    [-1943.4, 2205],
  ];
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const on = (t) => [a[0] + ((b[0] - a[0]) * t) / long, a[1] + ((b[1] - a[1]) * t) / long];
  run(a, on(9.4), 7, 3.2);
  run(on(13.4), b, 8, 3.2);
  const t = out.at(...[on(9.4)[0], 0, on(9.4)[1]], Math.atan2(b[1] - a[1], b[0] - a[0])).at(0, 0, 0.12);
  const y = 72.95;
  t.use(wallLook).wall(0, 0.35, y - 0.4, 77.1, []);
  t.use(wallLook).wall(3.65, 4, y - 0.4, 77.1, []);
  t.use(metal).wall(0.35, 3.65, 75.9, 78.6, []);
  t.use(metal).wall(0, 4, 77.1, 78.6, []);
  t.use(metal).wall(0, 4, 80.4, 81.05, []);
  for (let i = 0; i < 3; i++) {
    pane(t, 0.3 + i * 1.133, 0.3 + (i + 1) * 1.133, 78.6, 80.4, 0.01, { m: 2, frame: metal, glass: { room: 'stair' } });
    pane(t, 0.35 + i * 1.1, 0.35 + (i + 1) * 1.1, y, 75.2, -0.1, {
      m: 2,
      frame: metal,
      glass: { room: 'stair', lit: 0.9 },
    });
  }
  t.use(metal).wall(0, 0.3, 78.6, 80.4, []);
  t.use(metal).wall(3.7, 4, 78.6, 80.4, []);
  t.use(wallLook).box(2, 81.05, -1.7, 4.2, 1.35, 3.9);
  t.use(metal).box(2, 82.4, -1.7, 4.35, 0.35, 4.05);
  t.use(wallLook).box(0.2, y - 0.4, -1.72, 0.4, 77.3 - y, 3.3, ['front', 'top']);
  t.use(wallLook).box(3.8, y - 0.4, -1.72, 0.4, 77.3 - y, 3.3, ['front', 'top']);
  t.use(wallLook).box(2, y - 0.4, -3.35, 4, 78 - y, 0.2, ['top']);
  board(t.at(0, 0, 0), -0.1, 4.1, 75.15, 76.55, 77.2, 0.75, [
    ['HUB', 76.25, 3.8, 1.45, 'serif'],
    ['ENTRANCE', 75.46, 3.9, 0.66, 'serif'],
  ]);
  const [m, n] = [
    [-1949.3, 2191.9],
    [-1947.9, 2183.6],
  ];
  for (const [u, v] of [
    [m, n],
    [n, m],
  ])
    out
      .at(u[0], 0, u[1], Math.atan2(v[1] - u[1], v[0] - u[0]))
      .use(lowLook)
      .wall(0, Math.hypot(v[0] - u[0], v[1] - u[1]), y - 1, 76.9, []);
  const p = on(19);
  out
    .at(p[0], 0, p[1], Math.atan2(b[1] - a[1], b[0] - a[0]))
    .use(wallLook)
    .box(0, y - 0.6, -1.6, 0.8, 77.1 - y + 0.4, 1.6, ['top', 'bottom']);
}

function vault(house) {
  for (const b of blocks) {
    const [z0, z1] = [-b.from - (b.from ? 0 : 0.6), -b.to + (b.to === LONG ? 0.6 : 0)];
    const n = Math.round((z0 - z1) / 9.18);
    const shape = [
      [-6, b.roof],
      [-6, b.roof + 1.9],
      [-5.2, b.roof + 2.25],
      [-1.9, b.vault],
      [1.9, b.vault],
      [5.2, b.roof + 2.25],
      [6, b.roof + 1.9],
      [6, b.roof],
    ];
    for (let i = 0; i + 1 < shape.length; i++) {
      const [[x, y], [x2, y2]] = [shape[i], shape[i + 1]];
      const glazed = i >= 2 && i <= 4;
      const quad = (za, zb, up = 0) => [
        [x, y + up, zb],
        [x, y + up, za],
        [x2, y2 + up, za],
        [x2, y2 + up, zb],
      ];
      if (!glazed || house.lod === 2)
        house.use(glazed ? { surface: 'glass.dark', tint: [150, 170, 220] } : panel).face(quad(z0, z1));
      else
        for (let k = 0; k < n; k++) {
          const [za, zb] = [z0 + ((z1 - z0) * k) / n, z0 + ((z1 - z0) * (k + 1)) / n];
          house.use({ surface: 'glass.dark', tint: [150, 170, 220] }).face(quad(za, zb));
          house.use(panel).face(quad(za, za - 1.3, 0.05));
          if (house.lod === 0)
            for (let m = 1; m < 6; m++) house.use(pale).face(quad(za - 1.3 - m * 1.313, za - 1.38 - m * 1.313, 0.03));
        }
    }
    for (const [z, way] of [
      [z0, 1],
      [z1, -1],
    ]) {
      const cap = shape.map(([x, y]) => [x, y, z]);
      house.use(panel).face(way > 0 ? cap.reverse() : cap);
    }
    if (house.lod === 0)
      for (let k = 0; k < n; k++) {
        const z = z0 + ((z1 - z0) * (k + 0.55)) / n;
        house.use(panel).box(k % 2 ? 9.5 : -9.5, b.roof, z, 1.1, 0.7, 1.4);
      }
  }
}

const RECESS = -12.47;
const smooth = { surface: 'concrete.precast', tint: [246, 230, 204], wear: 0.2 };
const floorLook = { surface: 'ground.concrete', tint: [206, 200, 190], wear: 0.5 };
const red = { surface: 'steel.painted', tint: [186, 34, 36], wear: 0.1 };
const black = { surface: 'steel.painted', tint: [30, 30, 32] };

function passage(h, ground, { from, to, top }, i) {
  const x0 = i === 2 ? RECESS : -14.97;
  const x1 = 14.97;
  const foot = 68.8;
  const [south, north] = [h.at(x1, 0, -from, Math.PI), h.at(x0, 0, -to)];
  south.use(smooth).wall(0, x1 - x0, foot, top, []);
  if (i < 3) north.use(smooth).wall(0, x1 - x0, foot, top, []);
  else {
    north.use(smooth).wall(0, -6.43 - x0, foot, top, []);
    north.use(smooth).wall(5.87 - x0, x1 - x0, foot, top, []);
    h.at(5.87, 0, -to, Math.PI).use(smooth).wall(0, 12.3, top, 74.35, []);
  }
  h.use(lowLook).face([
    [x0, top, -to],
    [x1, top, -to],
    [x1, top, -from],
    [x0, top, -from],
  ]);
  const n = h.lod === 2 ? 2 : 8;
  const level = (x) => (x < -7 ? 71.68 + (0.08 * (-7 - x)) / 8 : 71.68 - (0.12 * (x + 7)) / 22);
  const under = [level, (x, t) => ground(...at(x, t)), (x, t) => ground(...at(x, t)), (x, t) => northAt(...at(x, t))][
    i
  ];
  const lift = i === 1 || i === 2 ? 0.17 : 0.2;
  const y = (x, t) => under(x, t) + (Math.abs(x) > 15 || t > LONG ? 0.02 : lift);
  const floor = (a, b, t0, t1) =>
    h.use(floorLook).face([
      [a, y(a, t0), -t0],
      [b, y(b, t0), -t0],
      [b, y(b, t1), -t1],
      [a, y(a, t1), -t1],
    ]);
  if (i !== 2)
    for (const [a, b] of [
      [-16, x0],
      [x1, 16],
    ])
      floor(a, b, from, to);
  if (i === 2)
    for (const [p, q] of [
      [BAY1 - 15.6, from],
      [to, BAY1 - 3.6],
    ])
      floor(-15.9, RECESS, p, q);
  if (i === 3) {
    floor(-6.43, 5.87, LONG, LONG + 1);
    const [n, m] = h.lod === 2 ? [4, 4] : [12, 12];
    const [t0, t1] = [2183.64 - 1920, LONG];
    for (let j = 0; j < n; j++)
      for (let k = 0; k < m; k++)
        floor(
          x0 + ((x1 - x0) * j) / n,
          x0 + ((x1 - x0) * (j + 1)) / n,
          t0 + ((t1 - t0) * k) / m,
          t0 + ((t1 - t0) * (k + 1)) / m,
        );
  } else {
    const n = h.lod === 2 ? 2 : 8;
    const [w0, mid] = [i === 2 ? -15.9 : x0, (from + to) / 2];
    for (let k = 0; k < n; k++)
      for (const [p, q] of [
        [from, mid],
        [mid, to],
      ])
        floor(w0 + ((x1 - w0) * k) / n, w0 + ((x1 - w0) * (k + 1)) / n, p, q);
  }
  if (h.lod === 2) return;
  for (let x = x0 + 4; x < x1; x += 6) lamp(h, x, top, -(from + to) / 2);
}

function lamp(out, x, y, z) {
  out.use(black).box(x, y - 0.2, z, 0.45, 0.2, 0.45, ['top', 'bottom']);
  out.use({ surface: 'paint.gloss', tint: [255, 250, 232] }).face([
    [x - 0.2, y - 0.2, z - 0.2],
    [x + 0.2, y - 0.2, z - 0.2],
    [x + 0.2, y - 0.2, z + 0.2],
    [x - 0.2, y - 0.2, z + 0.2],
  ]);
}

function stairs(w, x0, x1, y, z, back) {
  const [rise, going, count] = [0.17, 0.3, 8];
  const mid = (x0 + x1) / 2;
  const up = y + rise * count;
  const edge = z - going * (count - 1);
  w.use(smooth).box(mid, y - 0.6, (edge + back) / 2, x1 - x0, up - y + 0.6, edge - back, ['back', 'bottom']);
  if (w.lod === 2) return;
  for (let k = 0; k < count - 1; k++) {
    const front = z - k * going;
    w.use(smooth).box(mid, y - 0.6, (front + edge) / 2, x1 - x0, rise * (k + 1) + 0.6, front - edge, [
      'back',
      'bottom',
    ]);
  }
  for (const x of [x0 + 0.1, x1 - 0.1])
    for (const high of [0.95, 0.5]) {
      w.use(red).tube(
        [
          [x, y + high + 0.1, z - 0.1],
          [x, up + high, edge - 0.1],
          [x, up + high, back + 0.9],
        ],
        0.028,
        w.lod ? 3 : 6,
      );
      if (high > 0.6)
        for (const [pz, py] of [
          [z - 0.1, y],
          [edge - 0.1, up],
          [back + 0.9, up],
        ])
          w.use(red).tube(
            [
              [x, py, pz],
              [x, py + high, pz],
            ],
            0.028,
            w.lod ? 3 : 6,
          );
    }
}

function entrance(w) {
  const wide = BAY1 - BAY0;
  const [a, b, c, d] = [3.6, 8.62, 13.32, 15.6];
  const [y, top, back] = [70.95, 75.1, -3.4];
  const plain = { sill: false, frame: pale, glass: { room: 'lobby' } };
  w.use(smooth).wall(0, a, y - 0.5, 77, []);
  w.use(smooth).wall(d, wide, y - 0.5, 77, []);
  w.use(smooth).wall(a, d, top, 77, []);
  w.use(smooth).wall(0, wide, 81.9, 82.6, []);
  pane(w, 0.3, 3.3, y + 0.9, y + 3.2, 0.03, { n: 3, m: 2, frame, glass: { room: 'lobby' } });
  pane(w, d + 0.25, wide - 0.25, y + 1.3, y + 2.9, 0.03, { n: 2, m: 2, frame: pale, glass: { room: 'office' } });
  for (let i = 0; i < 4; i++)
    pane(w, 0.1 + (i * (wide - 0.2)) / 4, 0.1 + ((i + 1) * (wide - 0.2)) / 4, 77, 81.9, -0.05, {
      n: 3,
      m: 2,
      frame,
      glass: { room: 'hall', mirror: 0.45 },
    });
  w.use(smooth).face([
    [0, 82.6, 0],
    [wide, 82.6, 0],
    [wide, 82.6, -0.9],
    [0, 82.6, -0.9],
  ]);
  w.at(0, 0, -1.3, Math.PI / 2)
    .use(smooth)
    .wall(0, 1.3, y - 0.5, 82.6, []);
  w.at(wide, 0, 0, -Math.PI / 2)
    .use(smooth)
    .wall(0, 1.3, y - 0.5, 82.6, []);
  w.use(smooth).face([
    [a, top, back],
    [d, top, back],
    [d, top, 0],
    [a, top, 0],
  ]);
  w.at(a, 0, 0, -Math.PI / 2)
    .use(smooth)
    .wall(0, -back, y - 0.5, top, []);
  w.at(d, 0, back, Math.PI / 2)
    .use(smooth)
    .wall(0, -back, y - 0.5, top, []);
  const rear = w.at(0, 0, back);
  const up = y + 8 * 0.17;
  rear.use(smooth).wall(a, b, y - 0.5, top, []);
  rear.use(smooth).wall(c, d, y - 0.5, top, []);
  pane(rear, a + 0.25, a + 2.4, y + 0.85, y + 2.75, 0.03, { n: 2, m: 2, frame: pale, glass: { room: 'office' } });
  if (w.lod === 2) pane(rear, 6.7, 8.4, up, up + 2.6, 0.03, { n: 3, m: 2, ...plain });
  else
    for (const [p, q] of [
      [6.5, 8.45],
      [c + 0.3, d - 0.35],
    ]) {
      pane(rear, p, p + 0.42, up, up + 2.6, 0.03, { m: 2, ...plain });
      pane(rear, p + 0.42, q - 0.3, up, up + 2.1, 0.05, { m: 2, ...plain });
      pane(rear, p + 0.42, q - 0.3, up + 2.1, up + 2.6, 0.03, plain);
      pane(rear, q - 0.3, q, up, up + 2.6, 0.03, { m: 2, ...plain });
    }
  stairs(w, 6.2, b, y, 0.8, back);
  stairs(w, c, d, y, 0, back);
  const round = w.lod === 0 ? 16 : 8;
  w.use(smooth).lathe(
    11.35,
    0,
    -1.1,
    [
      [0.26, y - 0.4],
      [0.26, top],
    ],
    round,
  );
  w.use(smooth).lathe(
    c + 0.3,
    0,
    back + 0.55,
    [
      [0.24, up],
      [0.24, top],
    ],
    round,
  );
  const [px, pz] = [b - 0.42, back + 1.15];
  w.use(green).lathe(
    px,
    0,
    pz,
    [
      [0.27, up + 0.42],
      [0.27, top],
    ],
    round,
  );
  w.use({ surface: 'paint.matt', tint: [238, 200, 28] }).lathe(
    px,
    0,
    pz,
    [
      [0.275, up],
      [0.275, up + 0.42],
    ],
    round,
  );
  if (w.lod === 2) return;
  for (const [x, long] of [
    [b + 0.12, 2],
    [c - 0.12, 1.9],
  ]) {
    const steel = w.use({ surface: 'steel.galvanised', tint: [168, 172, 172] });
    for (const h of [0.12, 1.1, 2.15])
      steel.tube(
        [
          [x, y + h, back - 0.1],
          [x, y + h, back - 0.1 - long],
        ],
        0.025,
        4,
      );
    for (let k = 0; k <= (w.lod ? 4 : 14); k++) {
      const z = back - 0.1 - (long * k) / (w.lod ? 4 : 14);
      steel.tube(
        [
          [x, y + 0.05, z],
          [x, y + 2.2, z],
        ],
        k % 14 ? 0.01 : 0.03,
        3,
      );
    }
  }
  w.use(black).box(12.2, y - 0.3, -0.75, 0.26, 2.75, 0.26, ['bottom']);
  if (w.lod === 0) {
    const ink = { letters: 'grotesk.bold', board: null, ink: [236, 236, 232], raised: 0.01 };
    w.sign(12.2, y + 2.2, -0.61, 0.22, 0.13, { text: 'HUB', ...ink });
    w.sign(12.2, y + 2.03, -0.61, 0.22, 0.13, { text: 'Mall', ...ink });
    w.sign(px, up + 1.9, pz + 0.285, 0.42, 0.16, { text: 'ONEcard', ...ink, ink: [246, 214, 40] });
    w.sign(px, up + 2.6, pz + 0.285, 0.4, 0.07, { text: 'UNIVERSITY OF ALBERTA', ...ink });
    for (let k = 1; k < 8; k++) w.use(dark).box(1.8, y + k * 0.78, 0.004, 3.6, 0.02, 0.008, ['back']);
  }
  for (const [x, z] of [
    [7.6, -1.2],
    [10, -2.6],
    [13.2, -1.3],
  ])
    lamp(w, x, top, z);
}

export const hub = campus({
  id: 'uofa-hub',
  name: 'HUB Mall',
  at: [-1964, 2036],
  base: 69,
  radius: 172,
  height: 26,
  replaces: [227329],
  stop: [
    [
      [-1977.68, 2183.79],
      [-1968.9, 2183.7],
      [-1968.9, 2160],
      [-1978.2, 2160],
    ],
    [
      [-1957, 2183.5],
      [-1947.74, 2183.49],
      at(14.97, ways[0].from),
      at(-14.97, ways[0].from),
      [-1978.2, 2160],
      [-1957, 2160],
    ],
    [
      at(14.97, ways[0].to),
      [-1949, 2052.4],
      [-1934.35, 2052.67],
      [-1934.3, 2059.2],
      [-1916.11, 2059.06],
      [-1914.9, 2042.15],
      [-1917.59, 2038.1],
      [-1949.3, 2039.1],
      at(14.97, ways[1].from),
      at(-14.97, ways[1].from),
      at(-14.97, ways[0].to),
    ],
    [
      at(14.97, ways[1].to),
      at(14.97, ways[2].from),
      at(-15.87, ways[2].from),
      at(-15.87, BAY0),
      at(-14.97, BAY0),
      at(-14.97, ways[1].to),
    ],
    [
      at(14.97, ways[2].to),
      at(14.97, ways[3].from),
      at(-14.97, ways[3].from),
      at(-14.97, BAY1),
      at(-15.87, BAY1),
      at(-15.87, BAY1 - 3.6),
      at(RECESS, BAY1 - 3.6),
      at(RECESS, BAY1 - 6.2),
      at(-16.7, BAY1 - 6.2),
      at(-16.7, ways[2].to),
    ],
    [at(14.97, ways[3].to), at(14.97, LONG), at(5.87, LONG), at(5.87, ways[3].to)],
    [at(-6.43, ways[3].to), at(-6.43, LONG), at(-14.97, LONG), at(-14.97, ways[3].to)],
    [at(-15, BAY1 - 11.6), at(-14.5, BAY1 - 11.6), at(-14.5, BAY1 - 11.1), at(-15, BAY1 - 11.1)],
  ],
  build(out, lod, base, ground) {
    const h = out.at(-1962.71, 0, 2183.64, -0.0111);
    flank(h.at(-14.97, 0, -LONG, Math.PI / 2), true);
    flank(h.at(14.97, 0, 0, -Math.PI / 2), false);
    const south = h.at(-14.97, 0, 0);
    gable(south, 90.4, 94.6, 73, true);
    gable(h.at(14.97, 0, -LONG, Math.PI), 87.8, 92, 70.2, false);
    board(south, 1.45, 7.55, 83.95, 87.15, 88.25, 0.75, [
      ['HUB', 86.55, 4.6, 1.75, 'grotesk.bold'],
      ['Mall & Residence', 85.42, 4.5, 0.62, 'sans'],
      ['UNIVERSITY OF ALBERTA', 84.72, 4.5, 0.36, 'serif'],
    ]);
    for (const b of blocks) {
      const ring = [
        [-14.97, -b.from],
        [14.97, -b.from],
        [14.97, -b.to],
        [-14.97, -b.to],
      ];
      roof(h.use(wallLook), ring, b.roof, { parapet: 0.57, thick: 0.3 });
    }
    vault(h);
    footbridge(out);
    pedway(out, [-2006.5, 1888.1], [-1980.6, 1888.1], {
      wide: 3.7,
      y0: 78.4,
      y1: 82.3,
      sill: 1,
      head: 0.8,
      bay: 2.1,
      metal,
    });
    ways.forEach((way, i) => passage(h, ground, way, i));
    entrance(h.at(-15.87, 0, -BAY1, Math.PI / 2));
    const wing = [
      [-1949, 2052.4],
      [-1934.35, 2052.67],
      [-1934.3, 2059.2],
      [-1916.11, 2059.06],
      [-1916.2, 2047.92],
      [-1914.68, 2047.93],
      [-1914.9, 2042.15],
      [-1917.59, 2038.1],
      [-1926.96, 2038.05],
      [-1949, 2039.14],
    ];
    sides(out, wing, (wall, long, i) => {
      if (i === wing.length - 1 && long > 12) return;
      wall.use(lowLook).wall(0, long, 70, 80.9, []);
      if (long > 9) pane(wall, 1.2, long - 1.2, 75.2, 76.7, 0.02, { n: Math.min(8, Math.round(long / 1.5)), frame });
    });
    roof(out.use(lowLook), wing, 80.6, { parapet: 0.4 });
  },
});
