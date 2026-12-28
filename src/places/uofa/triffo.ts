// @ts-nocheck
import { campus, pane } from './kit.ts';

const brick = { surface: 'brick.buff', tint: [188, 152, 144], wear: 0.2 };
const light = { surface: 'brick.buff', tint: [224, 172, 152], wear: 0.1 };
const stone = { surface: 'stone.limestone', tint: [240, 226, 200], wear: 0.3 };
const black = { surface: 'paint.matt', tint: [36, 36, 36], wear: 0.1 };
const channel = { surface: 'paint.matt', tint: [184, 199, 206], wear: 0.05 };
const line = { surface: 'paint.matt', tint: [118, 138, 138], wear: 0.05 };
const cast = { surface: 'concrete', tint: [236, 230, 220], wear: 0.3 };
const sheet = { surface: 'panel.metal', tint: [186, 184, 178], wear: 0.2 };
const far = { surface: 'glass.dark', tint: [116, 122, 132] };
const G = 72.1;
const [W, E, N, S] = [-2193.45, -2115.8, 2010.95, 2027.1];
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];

function window(w, x, y, wide, high, z = -0.18) {
  if (w.lod === 2)
    return w
      .at(0, 0, 0.03)
      .use(far)
      .wall(x, x + wide, y, y + high, []);
  const m = y + high * 0.6;
  const glass = { room: 'office', mirror: 0.25 };
  pane(w, x, x + wide, m, y + high, z, { frame: black, glass });
  pane(w, x, x + wide * 0.26, y, m, z, { frame: black, glass });
  pane(w, x + wide * 0.26, x + wide, y, m, z, { frame: black, glass });
  w.use(stone).box(x + wide / 2, y - 0.12, 0.06, wide + 0.45, 0.12, 0.16, ['back']);
  if (w.lod === 0) w.use(light).box(x + wide / 2, y + high, 0.015, wide + 0.3, 0.2, 0.03, ['back']);
}
const hole = (x, y, w, h) => ({ x, y, w, h, fill: 'none', sill: false, depth: 0.2 });

function side(out, a, b, top, { door = -1, upper = 77.2, high = 1.4, band = true } = {}) {
  const lod = out.lod;
  const [w, long] = run(out, a, b);
  const step = long / 25;
  const wide = 2.05;
  const cells = [];
  for (let i = 0; i < 25; i++)
    if (i !== door)
      for (const [y, h] of [
        [73.87, 1.38],
        [upper, high],
      ])
        if (!(y < 75 && i % 9 === 1)) cells.push([i * step + (step - wide) / 2, y, wide, h]);
  const slot = door < 0 ? [] : [[door * step + 0.32, G, step - 0.64, 7.3]];
  w.use(brick).wall(0, long, G - 1, top, lod === 2 ? [] : [...cells, ...slot].map((c) => hole(...c)));
  for (const c of cells) window(w, ...c);
  if (band) w.use(stone).box(long / 2, 79.55, 0.03, long, 0.26, 0.24, ['back']);
  if (lod < 2) {
    w.use(black).box(long / 2, top - 0.06, -0.08, long, 0.1, 0.3, []);
    for (let i = 0; i <= 25; i++) {
      const x = Math.min(long - 0.32, Math.max(0.32, i * step));
      w.use(brick).box(x, G - 1, 0.1, 0.64, (band ? 79.35 : top - 0.3) - G + 1, 0.2, ['back', 'bottom', 'top']);
      w.use(stone).box(x, band ? 79.35 : top - 0.3, 0.12, 0.7, 0.2, 0.26, ['back']);
    }
  }
  if (door < 0) return;
  const [x0, x1] = [slot[0][0], slot[0][0] + slot[0][2]];
  const d = w.at(0, 0, lod === 2 ? 0.04 : -0.15);
  d.use(channel).wall(x0, x1, 74.4, 79.4, []);
  if (lod === 2) return d.use(far).wall(x0, x1, G, 74.4, []);
  const l = d.at(0, 0, 0.01).use(line);
  for (let k = 0; k <= 9; k++)
    l.wall(x0 + (k * (x1 - x0)) / 9 - 0.015, x0 + (k * (x1 - x0)) / 9 + 0.015, 74.4, 79.4, []);
  l.wall(x0, x1, 75.35, 75.5, []);
  pane(d, x0 + 0.5, x0 + 1.05, 75.6, 79.3, 0.03, { m: 3, frame: channel, glass: { room: 'lobby', mirror: 0.2 } });
  for (const k of [0, 1])
    pane(d, x0 + 0.3 + k * 0.96, x0 + 1.24 + k * 0.96, G, 74.3, 0.03, {
      m: 2,
      frame: channel,
      glass: { room: 'lobby', lit: 0.5 },
    });
  const c = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    for (const z of [0.5, 2.1, 3.7]) d.use(black).box(c + s * 1.95, G - 0.6, z, 0.15, 75.2 - G + 0.6, 0.15, ['bottom']);
    d.use(black).box(c + s * 1.95, 75.05, 2.1, 0.16, 0.18, 3.5);
    d.use(cast).box(c + s * 1.95, G - 0.8, 2.3, 0.35, 1.05, 4.4, ['bottom']);
  }
  for (const z of [0.5, 3.7]) d.use(black).box(c, 75.05, z, 4, 0.18, 0.16);
  d.use({ surface: 'paint.matt', tint: [150, 182, 178] }).box(c, 75.24, 2.1, 3.9, 0.04, 3.4);
  d.use(cast).box(c, G - 0.8, 2.3, 3.6, 0.84, 4.4, ['bottom']);
  const p = d.at(c + 6.3, 0, 4.2);
  p.use(cast).box(0, G - 0.8, 0, 6.8, 1.45, 0.3, ['bottom']);
  p.use(black).box(-1.75, G + 0.68, 0.06, 3.4, 0.42, 0.24, []);
  if (lod === 0) {
    p.sign(-2.55, G + 0.89, 0.185, 1.5, 0.24, {
      text: 'TRIFFO HALL',
      letters: 'sans',
      board: null,
      ink: [230, 230, 230],
      raised: 0.004,
    });
    p.sign(-1.2, G + 0.42, 0.155, 4, 0.2, {
      text: 'KILLAM CENTRE FOR ADVANCED STUDIES',
      letters: 'sans',
      board: null,
      ink: [84, 82, 80],
      raised: 0.01,
    });
  }
}

const crest = (x) => {
  const d = Math.abs(x);
  if (d < 2.2) return 85.1;
  if (d > 6.4) return 82.4;
  const t = (d - 2.2) / 4.2;
  return 84.9 - 2.3 * Math.sin((t * Math.PI) / 2) ** 0.8;
};
function gable(out, a, b, door) {
  const lod = out.lod;
  const [w0, long] = run(out, a, b);
  const h = long / 2;
  const w = w0.at(h, 0, 0);
  const arches = [-4.4, 0, 4.4];
  const wide = 2.8;
  const holes = arches.flatMap((x, i) => [
    [x - wide / 2, 77.3, wide, 2.55],
    ...(i === 2 && door ? [[x - 1.3, G, 1.15, 3.2]] : [[x - wide / 2, 73.87, wide, 1.5]]),
  ]);
  w.use(brick).wall(-h, h, G - 1, 80, lod === 2 ? [] : holes.map((c) => hole(...c)));
  holes.forEach((c) =>
    c[1] === G
      ? w
          .at(0, 0, lod === 2 ? 0.03 : -0.18)
          .use(black)
          .wall(c[0], c[0] + c[2], c[1], c[1] + c[3], [])
      : window(w, ...c),
  );
  const n = lod === 2 ? 6 : 20;
  const xs = Array.from({ length: n + 1 }, (_, i) => -h + (2 * h * i) / n);
  for (const [s, z] of [
    [1, 0],
    [-1, -0.4],
  ])
    for (let i = 0; i < n; i++) {
      const [p, q] = [xs[i], xs[i + 1]];
      const f = [
        [p, 80, z],
        [q, 80, z],
        [q, crest(q), z],
        [p, crest(p), z],
      ];
      w.use(brick).face(s > 0 ? f : f.reverse());
    }
  for (let i = 0; i < n; i++) {
    const [p, q] = [xs[i], xs[i + 1]];
    const [y, u] = [crest(p) + 0.16, crest(q) + 0.16];
    w.use(stone).face([
      [p, y, 0.12],
      [q, u, 0.12],
      [q, u, -0.45],
      [p, y, -0.45],
    ]);
    w.use(stone).face([
      [p, y - 0.24, 0.12],
      [q, u - 0.24, 0.12],
      [q, u, 0.12],
      [p, y, 0.12],
    ]);
  }
  for (const s of [-1, 1]) {
    w.use(brick).box(s * 2.2, G - 1, 0.16, 0.8, 85.7 - G + 1, 0.32, ['bottom']);
    w.use(stone).box(s * 2.2, 85.7, 0, 1, 0.2, 0.7);
  }
  if (lod === 2) return w.at(0, 0, 0.03).use(stone).wall(-h, h, 79.6, 79.95, []);
  for (const [p, q] of [
    [-h, -5.85],
    [-2.95, -2.6],
    [-1.8, -1.45],
    [1.45, 1.8],
    [2.6, 2.95],
    [5.85, h],
  ])
    w.use(stone).box((p + q) / 2, 79.6, 0.03, q - p, 0.34, 0.1, ['back']);
  for (const x of arches) {
    const cut = lod === 0 ? 13 : 7;
    const at = (r, t) => [x + r * Math.cos(t), 79.9 + r * 0.95 * Math.sin(t)];
    for (let i = 0; i < cut; i++) {
      const [t, u] = [Math.PI - (Math.PI * i) / cut, Math.PI - (Math.PI * (i + 1)) / cut];
      const [p, q, r, o] = [at(1.42, t), at(1.42, u), at(1.92, u), at(1.92, t)];
      w.use(i % 2 ? brick : stone).face([
        [...p, 0.05],
        [...q, 0.05],
        [...r, 0.05],
        [...o, 0.05],
      ]);
      w.use(light).face([
        [x, 79.9, 0.012],
        [...q, 0.012],
        [...p, 0.012],
      ]);
    }
    w.use(stone).box(x, 81.15, 0.12, 0.42, 0.75, 0.24, ['back']);
  }
  if (door) w.use(stone).box(0, 83.1, 0.03, 2.6, 0.5, 0.08, ['back']);
  for (const s of [-1, 1]) {
    w.use(stone).box(s * (h - 0.35), 81.4, 0.1, 0.75, 0.95, 0.6);
    urn(w.at(s * (h - 0.35), 82.5, -0.1));
  }
  if (lod > 0) return;
  const inside = (x, y) =>
    y > 80 &&
    y < crest(x) - 0.2 &&
    Math.abs(x) < h - 0.1 &&
    Math.abs(Math.abs(x) - 2.2) > 0.42 &&
    !(door && Math.abs(x) < 1.35 && Math.abs(y - 83.35) < 0.3) &&
    arches.every((c) => Math.hypot(x - c, (y - 79.9) / 0.95) > 1.95);
  const pen = w.at(0, 0, 0.008).use(light);
  const d = 0.09;
  for (const s of [-1, 1])
    for (let k = -16; k <= 16; k++) {
      let from = null;
      for (let y = 80; y <= 85.4; y += 0.1) {
        const x = k * 0.85 + s * (y - 82.5);
        const ok = inside(x, y);
        if (ok && from === null) from = [x, y];
        if (!ok && from) {
          const [p, q] = [from, [x - s * 0.1, y - 0.1]];
          if (q[1] - p[1] > 0.15)
            pen.face([
              [p[0] - d, p[1], 0],
              [p[0] + d, p[1], 0],
              [q[0] + d, q[1], 0],
              [q[0] - d, q[1], 0],
            ]);
          from = null;
        }
      }
    }
  if (door) {
    w.use(black).box(-6.9, 73.9, 0.04, 0.95, 0.95, 0.06, ['back']);
    w.sign(-6.9, 74.38, 0.075, 0.8, 0.55, {
      text: 'TRIFFO\nHALL',
      letters: 'grotesk.bold',
      board: null,
      ink: [220, 160, 110],
      raised: 0.004,
    });
  }
}
function urn(o) {
  for (const [y, h, w] of [
    [0, 0.18, 0.55],
    [0.18, 0.2, 0.25],
    [0.38, 0.5, 0.5],
    [0.88, 0.12, 0.6],
    [1, 0.2, 0.34],
    [1.2, 0.2, 0.14],
  ])
    o.use(stone).box(0, y, 0, w, h, w, ['bottom']);
}

export const triffo = campus({
  id: 'uofa-triffo-hall',
  name: 'Triffo Hall',
  at: [-2154.6, 2019],
  base: G,
  radius: 42,
  height: 15,
  replaces: [227351],
  stop: [
    [
      [W, N],
      [E, N],
      [E, S],
      [W, S],
    ],
  ],
  build(out) {
    side(out, [W, S], [E, S], 80.65, { door: 17 });
    side(out, [E, N], [W, N], 78.5, { upper: 76.4, high: 1.4, band: false });
    gable(out, [E, S], [E, N], true);
    gable(out, [W, N], [W, S], false);
    const slope = (y0, z0, y1, z1, look) =>
      out.use(look).face([
        [W + 0.3, y0, z0],
        [E - 0.3, y0, z0],
        [E - 0.3, y1, z1],
        [W + 0.3, y1, z1],
      ]);
    slope(80.05, S - 0.1, 83.25, 2019.1, sheet);
    slope(78.9, 2018.5, 81, 2012, sheet);
    const north = (y0, z0, y1, z1) => {
      const n = out.lod === 2 ? 1 : 25;
      const long = E - W - 0.6;
      out.use(far).face([
        [E - 0.3, y0, z0],
        [W + 0.3, y0, z0],
        [W + 0.3, y1, z1],
        [E - 0.3, y1, z1],
      ]);
      if (out.lod === 0)
        for (let i = 0; i <= n; i++)
          out.use(sheet).tube(
            [
              [E - 0.3 - (long * i) / n, y0, z0 - 0.03],
              [E - 0.3 - (long * i) / n, y1, z1 - 0.03],
            ],
            0.05,
            4,
          );
    };
    north(78.45, N + 0.2, 81, 2012);
    north(78.9, 2018.45, 83.25, 2019.1);
  },
});
