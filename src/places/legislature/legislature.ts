// @ts-nocheck
import { campus, pane } from '../uofa/kit.ts';
import { lid, run, walls } from '../uofa/facade.ts';
import { archivolt, both, column, cornice, flagpole, gable, globes, parapet, pilaster, strip } from './kit.ts';

const X = -1033.65;
const DZ = 1198;
const stone = { surface: 'stone.ashlar', tint: [255, 234, 196], wear: 0.25 };
const smooth = { surface: 'stone.ashlar', tint: [255, 232, 192], wear: 0.25 };
const rustic = { surface: 'stone.rusticated', tint: [255, 238, 202], wear: 0.25 };
const granite = { surface: 'panel.stone', tint: [166, 167, 166], wear: 0.3 };
const steps = { surface: 'panel.stone', tint: [176, 178, 178], wear: 0.35 };
const dome = { surface: 'terracotta', tint: [206, 178, 150], wear: 0.45 };
const deck = { surface: 'concrete.precast', tint: [255, 226, 190], wear: 0.4 };
const metal = { surface: 'panel.metal', tint: [158, 146, 134], wear: 0.3 };
const white = { surface: 'wood.painted', tint: [224, 222, 212] };
const green = { surface: 'wood.painted', tint: [40, 62, 54] };
const oak = { surface: 'wood.varnished', tint: [150, 96, 62] };

const G = 59.1;
const L1 = 63.3;
const L2 = 68.2;
const COL = 68.6;
const ENT = 76.0;
const COR = 77.7;
const TOP = 78.7;
const DECK = 79.5;

const glass = { room: 'office', blinds: 0.35 };

function front(wall, long, bays, { pairs = [], cap = true, w = 1.42, doors = [], low = true, arch = 'sash' } = {}) {
  const near = wall.lod === 0;
  const face = (look, y0, y1, list) => wall.use(look).wall(0, long, y0, y1, list, { thick: 0.35 });
  const like = { fill: 'sash', sill: false, frame: white, glass, depth: 0.2 };
  if (wall.lod === 2) {
    face(granite, G, L1, []);
    face(rustic, L1, L2, []);
    face(stone, L2, cap ? COR : ENT, []);
    for (const x of bays)
      for (const [a, b] of [[69.2, 75.3]])
        pane(wall, x - 0.6, x + 0.6, a, b, 0.05, { n: 1, m: 2, frame: white, glass });
    return;
  }
  face(
    granite,
    G,
    L1 - 0.35,
    low
      ? bays.map((x) => ({
          x: x - 0.75,
          y: 60.75,
          w: 1.5,
          h: 1.6,
          head: 'segment',
          parts: 2,
          ...like,
          fill: near ? 'none' : 'sash',
        }))
      : [],
  );
  face(
    rustic,
    L1,
    L2,
    bays.map((x) => ({
      x: x - 0.78,
      y: 64.55,
      w: 1.56,
      h: 2.75,
      head: 'arch',
      parts: near ? 4 : 2,
      ...like,
      ...(near ? { fill: 'none' } : {}),
    })),
  );
  face(
    stone,
    L2,
    ENT,
    bays.flatMap((x) => [
      { x: x - w / 2, y: 69.1, w, h: 2.75, ...like, ...(near ? { fill: 'none' } : {}) },
      ...(near ? [] : [{ x: x - w / 2, y: 73.4, w, h: 2.0, ...like }]),
    ]),
  );
  if (near)
    for (const x of bays)
      pane(wall, x - w / 2, x + w / 2, 73.4, 75.4, 0.015, { n: 1, m: 2, frame: white, glass, kind: 'sash' });
  if (near)
    for (const x of bays)
      pane(wall, x - w / 2, x + w / 2, 69.1, 71.85, -0.19, { n: 1, m: 2, frame: white, glass, kind: 'sash' });
  if (near)
    for (const x of bays)
      pane(wall, x - 0.78, x + 0.78, 64.55, 67.3, -0.19, { n: 1, m: 2, frame: white, glass, kind: 'sash' });
  if (cap) face(smooth, ENT, COR, []);
  const t = wall.use(smooth);
  wall.use(granite).box(long / 2, L1 - 0.35, 0.02, long, 0.35, 0.28, ['bottom']);
  t.box(long / 2, L2 - 0.05, 0.02, long, 0.38, 0.36);
  if (near && low)
    for (const x of bays) pane(wall, x - 0.75, x + 0.75, 60.75, 62.35, -0.2, { n: 2, m: 2, frame: green, glass });
  if (near) t.box(long / 2, ENT + 0.5, 0, long, 0.12, 0.2, ['back']);
  for (const x of bays) {
    if (near) {
      archivolt(t, x, 66.52, 0.78, 0.34, 0.08);
      t.box(x, 71.95, 0.06, w + 0.7, 0.24, 0.3, ['back', 'left', 'right']);
      t.box(x, 68.86, 0.06, w + 0.4, 0.2, 0.2, ['back', 'left', 'right']);
      t.box(x, 73.2, 0.06, w + 0.4, 0.18, 0.18, ['back', 'left', 'right']);
      for (const s of [-1, 1])
        for (const [y, h] of [
          [69.05, 2.9],
          [73.35, 2.3],
        ])
          strip(t, x + s * (w / 2 + 0.11) - 0.1, x + s * (w / 2 + 0.11) + 0.1, y, y + h, 0.06);
      strip(t, x - w / 2 - 0.2, x + w / 2 + 0.2, 75.42, 75.62, 0.07);
    } else strip(t, x - w / 2 - 0.3, x + w / 2 + 0.3, 71.95, 72.25, 0.12);
  }
  for (const x of pairs) for (const s of [-0.48, 0.48]) pilaster(t, x + s, COL, ENT, 0.68, 0.24);
}

const even = (long, n, inset = 0) => Array.from({ length: n }, (_, i) => inset + ((i + 0.5) * (long - 2 * inset)) / n);

function body(b) {
  both(b, [-12.2, 1181.2], [-12.2, 1186.8], (w, l) => front(w, l, [l * 0.55], { pairs: [] }));
  both(b, [-12.2, 1186.8], [-31.9, 1186.8], (w, l) => front(w, l, even(l, 5, 0.35)));
  both(b, [-31.9, 1186.8], [-31.9, 1184.9], (w, l) => front(w, l, []));
  both(b, [-31.9, 1184.9], [-47.9, 1184.9], (w, l) =>
    front(w, l, [l / 2 - 4.4, l / 2, l / 2 + 4.4], { pairs: [1.0, l / 2 - 2.2, l / 2 + 2.2, l - 1.0] }),
  );
  both(b, [-47.9, 1184.9], [-47.9, 1192.3], (w, l) => front(w, l, [l * 0.56], { pairs: [0.95] }));
  both(b, [-47.9, 1192.3], [-47.9, 1203.4], (w, l) => front(w, l, [l / 2 - 3.3, l / 2, l / 2 + 3.3], { low: false }));
  both(b, [-47.9, 1203.4], [-47.9, 1211.6], (w, l) => front(w, l, [l * 0.44], { pairs: [l - 0.95] }));
  both(b, [-47.9, 1211.6], [-32, 1211.6], (w, l) =>
    front(w, l, [l / 2 - 4.4, l / 2, l / 2 + 4.4], { pairs: [1.0, l / 2 - 2.2, l / 2 + 2.2, l - 1.0] }),
  );
  both(b, [-32, 1211.6], [-32, 1203.6], (w, l) => front(w, l, [l * 0.5]));
  both(b, [-32, 1203.6], [-12, 1203.6], (w, l) => front(w, l, even(l, 5, 0.4)));
  both(b, [-12, 1203.6], [-12, 1225.5], (w, l) => front(w, l, even(l, 5, 0.6)));
  both(b, [-12, 1225.5], [-13.4, 1225.5], (w, l) => front(w, l, []));
  both(b, [-13.4, 1225.5], [-13.4, 1243.9], (w, l) =>
    front(w, l, even(l, 4, 1.4), { pairs: [0.95, ...[1, 2, 3].map((i) => 1.4 + (i * (l - 2.8)) / 4), l - 0.95] }),
  );
  both(b, [-13.4, 1243.9], [-12.0, 1243.9], (w, l) => front(w, l, []));
  both(b, [-12.0, 1243.9], [-12.0, 1247.8], (w, l) => front(w, l, [l / 2]));
  both(b, [-12.0, 1247.8], [-9.2, 1247.8], (w, l) => front(w, l, []));
  both(b, [-9.2, 1247.8], [-9.2, 1251.4], (w, l) => front(w, l, []));
}
const west = [
  [-12.2, 1181.2],
  [-12.2, 1186.8],
  [-31.9, 1186.8],
  [-31.9, 1184.9],
  [-47.9, 1184.9],
  [-47.9, 1192.3],
  [-50.7, 1192.3],
  [-50.7, 1203.4],
  [-47.9, 1203.4],
  [-47.9, 1211.6],
  [-32, 1211.6],
  [-32, 1203.6],
  [-12, 1203.6],
  [-12, 1225.5],
  [-13.4, 1225.5],
  [-13.4, 1243.9],
  [-12, 1243.9],
  [-12, 1247.8],
  [-9.2, 1247.8],
  [-9.2, 1251.4],
];

function northPortico(b) {
  const F = 62.95;
  const zf = 1176.35;
  const s = b.use(smooth);
  run(b, [12.2, 1181.2], [-12.2, 1181.2], (w, l) => {
    const c = l / 2;
    const at = [-8.3, -4.15, 0, 4.15, 8.3].map((d) => c + d);
    const like = { fill: 'sash', sill: false, frame: white, glass, depth: 0.2 };
    w.use(rustic).wall(
      0,
      l,
      F,
      L2,
      at.map((x, i) =>
        i % 4
          ? { x: x - 0.85, y: F + 0.05, w: 1.7, h: 3.95, head: 'arch', fill: 'doors', frame: oak, depth: 0.35 }
          : { x: x - 0.78, y: 64.55, w: 1.56, h: 2.75, head: 'arch', parts: 6, ...like },
      ),
      { thick: 0.4 },
    );
    w.use(stone).wall(
      0,
      l,
      L2,
      ENT,
      at.flatMap((x) => [
        { x: x - 0.75, y: 69.1, w: 1.5, h: 2.75, ...like },
        { x: x - 0.75, y: 73.4, w: 1.5, h: 2.0, ...like },
      ]),
      { thick: 0.35 },
    );
    w.use(smooth).wall(0, l, ENT, COR, []);
    if (w.lod === 2) return;
    const t = w.use(smooth);
    t.box(c, L2 - 0.05, 0.02, l, 0.38, 0.3);
    at.forEach((x, i) => {
      if (i % 4) {
        t.pediment(x, 72.1, 2.5, 0.75, 0.3);
        t.box(x, L2 - 0.15, 0.5, 3.0, 0.3, 1.0);
        if (w.lod === 0) {
          for (const d of [-1.15, 1.15]) t.box(x + d, L2 - 0.9, 0.3, 0.3, 0.75, 0.6, ['back']);
          parapet(t.at(0, 0, 1.15), x - 1.45, x + 1.45, L2 + 0.15, {
            high: 0.95,
            bay: 9,
            open: 0.8,
            n: 6,
            thick: 0.25,
          });
        }
      } else t.box(x, 71.95, 0.06, 2.1, 0.26, 0.26, ['back']);
      if (!w.lod) archivolt(t, x, i % 4 ? 66.1 : 66.52, i % 4 ? 0.85 : 0.78);
    });
    for (const x of [1.2, l - 1.2]) pilaster(t, x, F + 0.6, ENT, 1.05, 0.3);
  });
  for (const x of [-10, -6, -2, 2, 6, 10]) {
    if (b.lod < 2) b.use(granite).box(x, F, 1177.45, 1.75, 1.05, 1.75, ['bottom']);
    column(b.use(smooth), x, 1177.45, F + 1.05, ENT, 0.66, { sides: 11 });
  }
  const ring = [
    [-11.3, zf],
    [-11.3, 1181.2],
    [11.3, 1181.2],
    [11.3, zf],
  ];
  walls(s, ring, [undefined, () => {}], (w, l) => {
    w.wall(0, l, ENT, COR, []);
    if (w.lod < 2) w.box(l / 2, ENT + 0.62, 0, l, 0.12, 0.16, ['back']);
  });
  if (b.lod < 2) {
    b.use(stone).face([
      [-11.3, ENT, zf],
      [11.3, ENT, zf],
      [11.3, ENT, 1181.2],
      [-11.3, ENT, 1181.2],
    ]);
    if (!b.lod)
      run(s, ring[3], ring[0], (w, l) =>
        [-10, -6, -2, 2, 6, 10].forEach((x) =>
          w.lathe(
            l / 2 + x,
            ENT + 1.2,
            0,
            [
              [0.1, -0.42],
              [0.36, -0.15],
              [0.42, 0.2],
              [0.3, 0.42],
            ],
            8,
          ),
        ),
      );
  }
  cornice(
    s,
    [
      [-12.2, 1186.8],
      [-12.2, 1181.2],
      [-11.3, 1181.2],
      [-11.3, zf],
      [11.3, zf],
      [11.3, 1181.2],
      [12.2, 1181.2],
      [12.2, 1186.8],
    ].reverse(),
    COR,
    1,
    { closed: false },
  );
  run(s, [12.2, zf], [-12.2, zf], (w, l) => {
    gable(w, 0, l, TOP, 4.55, { size: 0.8, reach: 0.75 });
    if (!w.lod) {
      w.lathe(
        l / 2,
        TOP + 2.1,
        0,
        [
          [0.05, -1.1],
          [0.7, -0.55],
          [0.95, 0.2],
          [0.85, 0.85],
        ],
        8,
      );
      for (const d of [-1, 1]) {
        w.box(l / 2 + d * 1.15, TOP + 0.75, 0.1, 0.55, 1.7, 0.25, ['back']);
        w.box(l / 2 + d * 1.75, TOP + 0.6, 0.08, 0.7, 0.6, 0.2, ['back']);
      }
      w.box(l / 2, TOP + 2.85, 0.12, 0.8, 0.55, 0.3, ['back']);
      w.box(l / 2, TOP + 0.65, 0.08, 1.7, 0.4, 0.2, ['back']);
    }
  });
  const e = 0.8;
  const back = 1187.4;
  for (const d of [-1, 1]) {
    const f = [
      [d * 13, TOP + 0.02, zf - e],
      [0, TOP + 4.88, zf - e],
      [0, TOP + 4.88, back],
      [d * 13, TOP + 0.02, back],
    ];
    b.use(deck).face(d < 0 ? [...f].reverse() : f);
  }
  flagpole(b, 0, 1178.4, TOP + 4.8, 13.5, 'flag.cloth.navy', { size: 3.4, turn: Math.PI });
  const st = b.use(steps);
  const n = b.lod === 0 ? 11 : 3;
  const flight = (z0, z1, y0, y1) => {
    if (b.lod === 2)
      return st.face([
        [9.4, y0, z0],
        [-9.4, y0, z0],
        [-9.4, y1, z1],
        [9.4, y1, z1],
      ]);
    for (let i = 0; i < n; i++) {
      const [h, d] = [(y1 - y0) / n, (z1 - z0) / n];
      const [y, z] = [y0 + i * h, z0 + i * d];
      st.at(0, 0, 0, Math.PI).face([
        [-9.4, y, -z],
        [9.4, y, -z],
        [9.4, y + h, -z],
        [-9.4, y + h, -z],
      ]);
      st.face([
        [-9.4, y + h, z + d],
        [9.4, y + h, z + d],
        [9.4, y + h, z],
        [-9.4, y + h, z],
      ]);
    }
  };
  flight(1165.6, 1169.4, 59.3, 61.1);
  st.face([
    [-9.4, 61.1, 1171.2],
    [9.4, 61.1, 1171.2],
    [9.4, 61.1, 1169.4],
    [-9.4, 61.1, 1169.4],
  ]);
  flight(1171.2, 1175.3, 61.1, F);
  st.face([
    [-12.2, F, 1181.3],
    [12.2, F, 1181.3],
    [12.2, F, 1175.3],
    [-12.2, F, 1175.3],
  ]);
  for (const d of [-1, 1]) {
    b.use(granite).box(d * 10.75, 58.8, 1178.3, 3, F - 58.8 - 0.02, 6, ['bottom']);
    b.use(granite).box(d * 10.6, 58.8, 1172.9, 2.4, 4.6, 5, ['bottom']);
    b.use(granite).box(d * 10.6, 58.8, 1167.9, 2.4, 2.9, 5, ['bottom']);
    if (b.lod === 2) continue;
    b.use(granite).box(d * 10.6, 63.3, 1172.9, 2.7, 0.3, 5.3);
    b.use(granite).box(d * 10.6, 61.6, 1167.9, 2.7, 0.3, 5.3);
    globes(b, d * 10.6, 1172.3, 63.6, 3.3, { r: 0.28 });
    globes(b, d * 10.6, 1167.4, 61.9, 3.3, { r: 0.28 });
  }
}

function endPortico(b, side) {
  const f = side < 0 ? b : b.at(0, 0, 2 * 1197.85, Math.PI);
  const [z0, z1, xf] = [1192.3, 1203.4, -50.7];
  const s = f.use(smooth);
  const c = (z0 + z1) / 2;
  walls(
    f,
    [
      [-47.9, z1],
      [-47.9, z0],
      [xf, z0],
      [xf, z1],
    ],
    [
      () => {},
      undefined,
      (w, l) => {
        w.use(granite).wall(0, l, G, L1, []);
        w.use(rustic).wall(
          0,
          l,
          L1,
          L2,
          [-3.1, 0, 3.1].map((d) => ({
            x: l / 2 + d - 1.05,
            y: L1,
            w: 2.1,
            h: 3.9,
            head: 'arch',
            fill: 'none',
            depth: 0.7,
            sill: false,
          })),
          { thick: 0.7 },
        );
        if (w.lod) return;
        for (const d of [-3.1, 0, 3.1]) archivolt(w.use(smooth), l / 2 + d, 66.15, 1.05, 0.4, 0.08);
        for (const d of [-1.55, 1.55]) {
          w.use(smooth).box(l / 2 + d, 66.6, 0.06, 0.7, 1.0, 0.16, ['back']);
          w.lamp(l / 2 + d, 65.5, 0.55, 0.17, [255, 244, 220]);
          w.use(green).box(l / 2 + d, 64.7, 0.3, 0.12, 0.7, 0.5, ['back']);
        }
      },
    ],
    (w, l) => {
      w.use(granite).wall(0, l, G, L1, []);
      w.use(rustic).wall(0, l, L1, L2, []);
    },
  );
  f.at(-47.7, 0, 0, Math.PI / 2)
    .use({ surface: 'stone.rusticated', tint: [92, 80, 62] })
    .wall(
      z0,
      z1,
      L1,
      L2,
      [-3.1, 0, 3.1].map((d) => ({
        x: c + d - 0.8,
        y: L1,
        w: 1.6,
        h: 3.4,
        head: 'arch',
        fill: 'doors',
        frame: green,
        depth: 0.2,
      })),
    );
  f.use(steps).face([
    [xf, L1, z1],
    [-47.9, L1, z1],
    [-47.9, L1, z0],
    [xf, L1, z0],
  ]);
  f.use(rustic).face([
    [xf, L2 - 0.5, z0],
    [-47.9, L2 - 0.5, z0],
    [-47.9, L2 - 0.5, z1],
    [xf, L2 - 0.5, z1],
  ]);
  s.box((xf - 47.9) / 2, L2 - 0.15, c, 3.1, 0.5, z1 - z0 + 0.4);
  const x = xf + 0.62;
  for (const d of [-4.95, -3.8, -1.55, 1.55, 3.8, 4.95]) column(s, x, c + d, COL - 0.2, ENT, 0.46, { sides: 8 });
  if (f.lod === 0)
    run(s, [x, c - 5], [x, c + 5], (w) => {
      for (const [p, q] of [
        [1.7, 2.95],
        [3.9, 6.1],
        [7.05, 8.3],
      ])
        parapet(w.at(0, 0, 0.2), p, q, L2 + 0.35, {
          high: 0.95,
          bay: 9,
          open: 0.92,
          n: q - p > 2 ? 6 : 3,
          thick: 0.24,
        });
    });
  walls(
    s,
    [
      [-47.9, z1],
      [-47.9, z0],
      [xf, z0],
      [xf, z1],
    ],
    [() => {}],
    (w, l) => w.wall(0, l, ENT, COR, []),
  );
  f.use(stone).face([
    [xf, ENT, z0],
    [-47.9, ENT, z0],
    [-47.9, ENT, z1],
    [xf, ENT, z1],
  ]);
  run(s, [xf, z0 - 0.4], [xf, z1 + 0.4], (w, l) => gable(w, 0, l, TOP, 2.25, { size: 0.65, reach: 0.6 }));
  for (const d of [-1, 1]) {
    const g = [
      [xf - 0.6, TOP + 2.45, c],
      [xf - 0.6, TOP, c + d * 6.4],
      [-46, TOP, c + d * 6.4],
      [-46, TOP + 2.45, c],
    ];
    f.use(deck).face(d > 0 ? g : [...g].reverse());
  }
  s.box(-46.6, TOP, c, 2.4, 2.1, 12.4, ['bottom']);
  s.box(-46.6, TOP + 2.1, c, 2.4, 0.9, 6.4, ['bottom']);
  if (f.lod < 2) s.box(-46.6, TOP + 3.0, c, 2.7, 0.2, 6.7);
  flagpole(f, -44.8, c, DECK, 9.5, side < 0 ? 'flag.uk' : 'flag.cloth.navy', { size: 2.6, turn: Math.PI / 2 });

  const g = f.use(granite);
  const P = 62.75;
  for (const d of [-1, 1]) g.box(-53.2, G - 0.2, c + d * 4.4, 5.2, P - G + 1.1, 0.7, ['bottom']);
  if (f.lod < 2)
    for (const d of [-1, 1])
      f.use({ surface: 'panel.stone', tint: [44, 46, 46] }).box(-52.4, G, c + d * 4.4, 2.3, 2.55, 0.74, [
        'bottom',
        'top',
      ]);
  f.use(steps).face([
    [-56, P, c + 4.4],
    [-50.6, P, c + 4.4],
    [-50.6, P, c - 4.4],
    [-56, P, c - 4.4],
  ]);
  const mid = -47.6;
  const half = 0.66;
  const count = f.lod === 0 ? 10 : f.lod === 1 ? 5 : 2;
  const arc = (r, a) => [mid - Math.cos(a) * r, c + Math.sin(a) * r];
  const seg = f.lod === 0 ? 8 : 4;
  for (let i = 0; i < count; i++) {
    const [r0, r1] = [6.2 + (9.6 * i) / count, 6.2 + (9.6 * (i + 1)) / count];
    const y1 = P - ((P - 59.2) * i) / count;
    const y0 = P - ((P - 59.2) * (i + 1)) / count;
    for (let k = 0; k < seg; k++) {
      const [a, b2] = [-half + (2 * half * k) / seg, -half + (2 * half * (k + 1)) / seg];
      const [p, q, u, v] = [arc(r1, a), arc(r1, b2), arc(r0, b2), arc(r0, a)];
      const st = f.use(steps);
      st.face([
        [p[0], y0, p[1]],
        [q[0], y0, q[1]],
        [q[0], y1, q[1]],
        [p[0], y1, p[1]],
      ]);
      st.face([
        [p[0], y1, p[1]],
        [q[0], y1, q[1]],
        [u[0], y1, u[1]],
        [v[0], y1, v[1]],
      ]);
    }
  }
  for (const d of [-1, 1]) {
    const list = [
      [6.6, P + 0.95],
      [8.6, P + 0.85],
      [11, 62.0],
      [13.6, 60.9],
      [16, 60.2],
    ];
    const point = (r, off) => arc(r, d * (half + off / r));
    for (let i = 0; i + 1 < list.length; i++) {
      const [[r0, h0], [r1, h1]] = [list[i], list[i + 1]];
      const [a, b2, a2, b3] = [point(r0, 0), point(r1, 0), point(r0, 0.7), point(r1, 0.7)];
      const quads = [
        [
          [b2[0], 58.9, b2[1]],
          [a[0], 58.9, a[1]],
          [a[0], h0, a[1]],
          [b2[0], h1, b2[1]],
        ],
        [
          [a2[0], 58.9, a2[1]],
          [b3[0], 58.9, b3[1]],
          [b3[0], h1, b3[1]],
          [a2[0], h0, a2[1]],
        ],
        [
          [a2[0], h0, a2[1]],
          [b3[0], h1, b3[1]],
          [b2[0], h1, b2[1]],
          [a[0], h0, a[1]],
        ],
      ];
      for (const q of quads) g.face(d < 0 ? [...q].reverse() : q);
    }
    const e = arc(16, d * (half + 0.022));
    if (f.lod < 2) {
      g.box(e[0], 58.8, e[1], 1.1, 1.9, 1.1, ['bottom']);
      globes(f, e[0], e[1], 60.7, 2.6, { r: 0.22 });
    }
  }
}

function southFront(b) {
  const s = b.use(smooth);
  const z = 1251.4;
  const five = [-7.2, -3.6, 0, 3.6, 7.2];
  run(b, [-9.2, z], [9.2, z], (w, l) => {
    const c = l / 2;
    const like = { fill: 'sash', sill: false, frame: white, glass, depth: 0.25 };
    w.use(granite).wall(
      0,
      l,
      G,
      L1 - 0.35,
      five.map((d) =>
        d
          ? { x: c + d - 0.8, y: 60.6, w: 1.6, h: 1.7, head: 'segment', ...like }
          : { x: c - 0.95, y: G + 0.25, w: 1.9, h: 2.9, fill: 'doors', frame: green, depth: 0.3 },
      ),
      { thick: 0.35 },
    );
    w.use(rustic).wall(
      0,
      l,
      L1,
      L2,
      five.map((d) => ({
        x: c + d - 1.05,
        y: 64.1,
        w: 2.1,
        h: 3.4,
        head: 'arch',
        ...like,
        fill: 'fixed',
        panes: [3, 4],
      })),
      { thick: 0.35 },
    );
    const back = w.at(0, 0, -2.2);
    back.use(stone).wall(
      0,
      l,
      L2,
      ENT,
      five.flatMap((d) => [
        { x: c + d - 0.85, y: 68.9, w: 1.7, h: 2.9, ...like },
        { x: c + d - 0.85, y: 73.3, w: 1.7, h: 2.1, ...like },
      ]),
      { thick: 0.35 },
    );
    w.use(smooth).wall(0, l, ENT, COR, []);
    w.use(stone).wall(0, l, TOP, 81.2, []);
    if (w.lod === 2) return;
    const t = w.use(smooth);
    w.use(granite).box(c, L1 - 0.35, 0.02, l, 0.35, 0.28, ['bottom']);
    t.box(c, L2 - 0.1, -1.0, l + 0.2, 0.4, 2.5);
    w.use(stone).face([
      [0, ENT, -2.2],
      [l, ENT, -2.2],
      [l, ENT, 0],
      [0, ENT, 0],
    ]);
    t.box(c, 81.2, -0.1, l + 0.3, 0.3, 0.7);
    for (const d of five) {
      const o = w.at(c + d, 80.0, 0.02).turn(0, -Math.PI / 2);
      o.use(smooth).lathe(
        0,
        0,
        0,
        [
          [0.72, 0],
          [0.72, 0.12],
          [0.5, 0.1],
          [0.5, 0.02],
        ],
        12,
      );
      o.use({ surface: 'glass.dark', tint: [120, 130, 136] }).lathe(
        0,
        0,
        0,
        [
          [0.5, 0.04],
          [0, 0.04],
        ],
        12,
      );
      if (!w.lod) {
        archivolt(t, c + d, 66.45, 1.05, 0.34, 0.08);
      }
    }
  });
  for (const d of [-9.0, -8.05, -5.4, -1.8, 1.8, 5.4, 8.05, 9.0])
    column(s, d * 0.965, z - 0.55, COL - 0.15, ENT, 0.44, { sides: 8 });
  if (!b.lod)
    for (const d of five)
      parapet(s.at(0, 0, z - 0.3), d - 1.25, d + 1.25, L2 + 0.3, { high: 0.9, bay: 9, open: 0.92, n: 6, thick: 0.24 });
  for (const d of [-1, 1]) {
    run(b.use(stone), d < 0 ? [-9.2, 1244] : [9.2, z], d < 0 ? [-9.2, z] : [9.2, 1244], (w, l) =>
      w.wall(0, l, TOP, 81.2, []),
    );
  }
  lid(
    b,
    [
      [-9.2, z - 0.3],
      [9.2, z - 0.3],
      [9.2, 1244],
      [-9.2, 1244],
    ],
    81.2,
    deck,
  );
  const cz = 1234.6;
  b.use(smooth).lathe(
    0,
    0,
    cz,
    [
      [10.9, DECK - 0.2],
      [10.9, 80.6],
      [10.6, 80.9],
    ],
    [28, 20, 12][b.lod],
  );
  b.use(metal).lathe(
    0,
    0,
    cz,
    [
      [10.6, 80.9],
      [2.1, 86.2],
      [2.1, 87.0],
      [2.3, 87.1],
      [0, 87.9],
    ],
    [28, 20, 12][b.lod],
  );
  if (b.lod === 0)
    for (let k = 0; k < 28; k++) {
      const r = b.at(0, 0, cz, (k * 2 * Math.PI) / 28);
      r.use({ surface: 'panel.metal', tint: [132, 120, 110] }).face([
        [-0.08, 80.98, 10.6],
        [0.08, 80.98, 10.6],
        [0.05, 86.28, 2.1],
        [-0.05, 86.28, 2.1],
      ]);
    }
  flagpole(b, 0, cz, 87.7, 10, 'canada', { size: 3.4 });
}

function theDome(b) {
  const s = b.use(smooth);
  const a = b.use(stone);
  const block = [
    [-12.2, 1210.6],
    [12.2, 1210.6],
    [12.2, 1187],
    [-12.2, 1187],
  ];
  walls(a, block, [], (w, l) => {
    w.wall(0, l, TOP, 82.3, []);
    if (w.lod < 2) w.use(smooth).box(l / 2, 82.3, -0.1, l + 0.3, 0.35, 0.7);
  });
  lid(b, block, 82.4, deck);
  const o = b.at(0, 0, DZ);
  const oct = (r) =>
    Array.from({ length: 8 }, (_, k) => {
      const t = ((k + 0.5) * Math.PI) / 4;
      return [(Math.sin(t) * r) / Math.cos(Math.PI / 8), (Math.cos(t) * r) / Math.cos(Math.PI / 8)];
    });
  const face = (k, fn) => fn(o.at(0, 0, 0, (-k * Math.PI) / 4));
  const corner = (k, fn) => fn(o.at(0, 0, 0, (-(k + 0.5) * Math.PI) / 4));
  const poly = (look, r, y0, y1) => walls(o.use(look), oct(r), [], (w, l) => w.wall(0, l, y0, y1, []));
  const ringOf = oct(1).reverse();
  const out8 = (r) => ringOf.map(([x, z]) => [x * r, z * r]);
  const area = ringOf.reduce((sum, [x, z], i) => sum + x * ringOf[(i + 1) % 8][1] - ringOf[(i + 1) % 8][0] * z, 0);
  const R = (r) => (area > 0 ? out8(r).reverse() : out8(r));
  const polygon = (look, r, y0, y1) => walls(o.use(look), R(r), [], (w, l) => w.wall(0, l, y0, y1, []));
  polygon(stone, 10.4, 82.2, 85.9);
  s.at(0, 0, DZ).sweep(
    R(10.4),
    85.7,
    [
      [0, 0],
      [0.25, 0.1],
      [0.25, 0.35],
      [-2.6, 0.35],
    ],
    { closed: true },
  );
  walls(o.use(smooth), R(10.35), [], (w, l) =>
    parapet(w, 0, l, 86.05, { high: 1.75, bay: 8.6, open: 0.74, n: 11, thick: 0.45 }),
  );
  if (b.lod < 2)
    for (const [x, z] of R(10.05)) {
      s.box(x, 86.05, DZ + z, 0.95, 1.85, 0.95, ['bottom']);
      if (Math.abs(x) > 8 || b.lod === 0)
        s.lathe(
          x,
          87.9,
          DZ + z,
          [
            [0.16, 0],
            [0.12, 0.12],
            [0.33, 0.35],
            [0.33, 0.6],
            [0, 0.92],
          ],
          7,
        );
    }
  const r = 7.9;
  walls(o, R(r), [], (w, l) => {
    const c = l / 2;
    w.use(stone).wall(
      0,
      l,
      86.0,
      93.9,
      [
        {
          x: c - 1.15,
          y: 88.4,
          w: 2.3,
          h: 4.7,
          head: 'arch',
          fill: 'fixed',
          sill: false,
          panes: [4, 4],
          frame: { surface: 'wood.painted', tint: [206, 208, 200] },
          glass: { room: 'hall' },
          depth: 0.45,
        },
      ],
      { thick: 0.6 },
    );
    if (w.lod === 2) return;
    const t = w.use(smooth);
    t.box(c, 88.05, 0.12, 3.0, 0.32, 0.35, ['back']);
    for (const d of [-1, 1]) {
      t.box(c + d * 1.55, 88.35, 0.12, 0.5, 5.5, 0.3, ['back', 'bottom', 'top']);
      t.box(c + d * 2.55, 88.35, 0.15, 0.62, 5.5, 0.35, ['back', 'bottom', 'top']);
      if (!w.lod) t.box(c + d * 2.55, 92.2, 0.25, 0.8, 1.0, 0.5, ['back']);
    }
    if (!w.lod) {
      archivolt(t, c, 91.95, 1.15, 0.4, 0.16);
      t.box(c, 93.2, 0.3, 2.6, 0.6, 0.55, ['back']);
    }
    w.use(smooth).at(0, 0, 0.75).pediment(c, 95.0, 4.3, 1.15, 0.6);
  });
  if (b.lod < 2)
    for (let k = 0; k < 8; k++)
      corner(k, (p) => {
        const q = p.use(smooth);
        const prof = b.lod
          ? [
              [10.6, 87.2],
              [8.9, 90.6],
              [9.3, 93.9],
            ]
          : [
              [10.9, 87.2],
              [11.0, 88.2],
              [10.6, 88.9],
              [9.9, 89.3],
              [9.3, 90.4],
              [9.05, 91.8],
              [9.25, 92.6],
              [9.75, 93.1],
              [9.75, 93.9],
            ];
        for (const d of [-1, 1]) {
          const side = prof.map(([rr, y]) => [d * 0.52, y, rr]);
          const full = [[d * 0.52, 87.2, 8.0], ...side, [d * 0.52, 93.9, 8.0]];
          q.face(d > 0 ? [...full].reverse() : full);
        }
        for (let i = 0; i + 1 < prof.length; i++)
          q.face([
            [-0.52, prof[i][1], prof[i][0]],
            [0.52, prof[i][1], prof[i][0]],
            [0.52, prof[i + 1][1], prof[i + 1][0]],
            [-0.52, prof[i + 1][1], prof[i + 1][0]],
          ]);
        if (!b.lod)
          for (const d of [-1, 1])
            q.at(d * 0.53, 88.35, 10.1, (d * -Math.PI) / 2)
              .turn(0, -Math.PI / 2)
              .lathe(
                0,
                0,
                0,
                [
                  [0.62, 0],
                  [0.62, 0.08],
                  [0.42, 0.08],
                  [0.4, 0.02],
                  [0.2, 0.02],
                  [0.18, 0.1],
                  [0, 0.1],
                ],
                10,
              );
      });
  s.at(0, 0, DZ).sweep(
    R(r),
    93.8,
    [
      [0, 0],
      [0.75, 0],
      [0.75, 0.55],
      [0.85, 0.6],
      [1.35, 0.72],
      [1.45, 1.2],
      [0.2, 1.45],
    ],
    { closed: true },
  );
  s.lathe(
    0,
    0,
    DZ,
    [
      [8.25, 95.0],
      [8.25, 97.5],
      [8.45, 97.55],
      [8.45, 97.85],
      [8.2, 97.95],
    ],
    [32, 24, 12][b.lod],
  );
  if (b.lod < 2)
    for (let k = 0; k < 8; k++)
      face(k, (p) => {
        const q = p.use(smooth);
        q.box(0, 96.0, 7.85, 2.2, 1.6, 1.1, ['bottom', 'back']);
        const w = p.at(0, 97.6, 8.36).turn(0, -Math.PI / 2);
        if (!b.lod)
          w.use(smooth).lathe(
            0,
            0,
            0,
            [
              [1.12, -0.7],
              [1.12, 0.08],
              [0.9, 0.14],
              [0.55, 0.08],
              [0.55, -0.05],
            ],
            12,
          );
        else
          w.use(smooth).lathe(
            0,
            0,
            0,
            [
              [1.12, -0.7],
              [1.12, 0.08],
              [0.55, 0.08],
            ],
            8,
          );
        w.use({ surface: 'glass.dark', tint: [96, 104, 108] }).lathe(
          0,
          0,
          0,
          [
            [0.55, 0.03],
            [0, 0.03],
          ],
          8,
        );
      });
  const curve = [
    [8.2, 97.9],
    [8.12, 99.0],
    [7.8, 100.4],
    [7.2, 101.8],
    [6.3, 103.1],
    [5.1, 104.3],
    [3.9, 105.2],
    [2.9, 105.8],
  ];
  b.use(dome).lathe(
    0,
    0,
    DZ,
    b.lod === 2 ? [curve[0], curve[2], curve[4], curve[6], curve[7]] : curve,
    [32, 24, 12][b.lod],
  );
  const rib = { surface: 'terracotta', tint: [190, 160, 132], wear: 0.45 };
  if (b.lod < 2)
    for (let k = 0; k < 8; k++)
      corner(k, (p) => {
        for (const d of b.lod ? [0] : [-1, 1])
          for (let i = 0; i + 1 < curve.length; i++) {
            const at = ([rr, y]) => {
              const wide = (b.lod ? 0.55 : 0.2) * (0.5 + (0.5 * rr) / 8.2);
              const m = d * 0.42 * (0.35 + (0.65 * rr) / 8.2);
              return [m - wide, m + wide, y + 0.12, rr + 0.12];
            };
            const [l0, r0, y0, z0] = at(curve[i]);
            const [l1, r1, y1, z1] = at(curve[i + 1]);
            const q = p.use(rib);
            q.face([
              [l0, y0, z0],
              [r0, y0, z0],
              [r1, y1, z1],
              [l1, y1, z1],
            ]);
            if (b.lod) continue;
            q.face([
              [r0, y0, z0],
              [r0, y0 - 0.15, z0 - 0.2],
              [r1, y1 - 0.15, z1 - 0.2],
              [r1, y1, z1],
            ]);
            q.face([
              [l0, y0 - 0.15, z0 - 0.2],
              [l0, y0, z0],
              [l1, y1, z1],
              [l1, y1 - 0.15, z1 - 0.2],
            ]);
          }
      });
  const t = b.use({ surface: 'terracotta', tint: [196, 164, 128], wear: 0.45 });
  t.lathe(
    0,
    0,
    DZ,
    [
      [2.8, 105.6],
      [3.15, 105.9],
      [3.15, 106.3],
      [2.85, 106.5],
      [2.6, 107.2],
      [2.75, 107.3],
      [2.75, 107.6],
      [0, 107.6],
    ],
    [20, 12, 6][b.lod],
  );
  if (b.lod === 2)
    t.lathe(
      0,
      0,
      DZ,
      [
        [1.8, 107.5],
        [1.8, 111.6],
      ],
      8,
    );
  else
    for (let k = 0; k < 8; k++) {
      corner(k, (p) => p.use(t.look).box(0, 107.6, 1.55, 0.72, 4.0, 0.6, ['top', 'bottom']));
      corner(k, (p) =>
        p.use(t.look).lathe(
          0,
          0,
          2.3,
          [
            [0.26, 107.6],
            [0.2, 111.6],
          ],
          b.lod ? 5 : 8,
        ),
      );
      if (!b.lod) face(k, (p) => p.use(t.look).box(0, 110.7, 1.45, 0.75, 0.95, 0.4, ['top']));
    }
  t.lathe(
    0,
    0,
    DZ,
    [
      [0, 111.5],
      [2.2, 111.5],
      [2.45, 111.6],
      [2.45, 112.1],
      [2.75, 112.3],
      [2.75, 112.6],
      [2.05, 112.8],
      [2.05, 113.5],
      [2.2, 113.6],
      [2.1, 113.8],
      [1.95, 114.4],
      [1.55, 115.1],
      [0.9, 115.6],
      [0.35, 115.8],
      [0.3, 116.0],
      [0.42, 116.2],
      [0.3, 116.5],
      [0.05, 116.65],
      [0.03, 117.3],
      [0, 117.3],
    ],
    [16, 8, 5][b.lod],
  );
  if (b.lod === 0)
    for (let k = 0; k < 8; k++) corner(k, (p) => p.use(t.look).box(0, 112.75, 2.3, 0.45, 0.75, 0.5, ['bottom']));
}

export const legislature = campus({
  id: 'leg-building',
  name: 'Alberta Legislature Building',
  at: [-1033.6, 1205],
  base: 59.1,
  radius: 66,
  height: 59,
  replaces: [228247],
  stop: [
    west.concat([...west].reverse().map(([x, z]) => [-x, z])).map(([x, z]) => [X + x, z]),
    [
      [X - 12, 1181],
      [X - 12, 1165.4],
      [X + 12, 1165.4],
      [X + 12, 1181],
    ],
    [
      [X - 50.7, 1193],
      [X - 57, 1191],
      [X - 63, 1188],
      [X - 63, 1207.7],
      [X - 57, 1204.7],
      [X - 50.7, 1202.7],
    ],
    [
      [X + 50.7, 1193],
      [X + 57, 1191],
      [X + 63, 1188],
      [X + 63, 1207.7],
      [X + 57, 1204.7],
      [X + 50.7, 1202.7],
    ],
  ],
  build(world, lod) {
    const b = world.at(X, 0, 0);
    body(b);
    northPortico(b);
    endPortico(b, -1);
    endPortico(b, 1);
    southFront(b);
    theDome(b);
    const half = west.slice(1);
    const s = b.use(smooth);
    cornice(s, half, COR, 1, { closed: false });
    cornice(s, half.map(([x, z]) => [-x, z]).reverse(), COR, 1, { closed: false });
    cornice(
      s,
      [
        [-9.2, 1251.4],
        [9.2, 1251.4],
      ],
      COR,
      1,
      { closed: false },
    );
    const skip = (i) => i === 4 + 1 || i === 6 || i === 7 || i > 17;
    for (let i = 1; i < west.length - 1; i++) {
      if (skip(i)) continue;
      both(s, west[i], west[i + 1], (w, l) =>
        l < 1.6 ? w.box(l / 2, TOP, -0.3, l, 1.6, 0.42, ['bottom']) : parapet(w, 0, l, TOP, { high: 1.6, bay: 3.8 }),
      );
    }
    both(s, [-47.9, 1192.3], [-47.9, 1191.2], (w, l) => w.box(l / 2, TOP, -0.3, l, 1.6, 0.42, ['bottom']));
    for (const d of [-1, 1]) {
      const flat = (q) =>
        lid(
          b,
          q.map(([x, z]) => [d * x, z]),
          DECK,
          deck,
        );
      flat([
        [12, 1186.8],
        [31.9, 1186.8],
        [31.9, 1203.6],
        [12, 1203.6],
      ]);
      flat([
        [31.9, 1184.9],
        [47.9, 1184.9],
        [47.9, 1211.6],
        [31.9, 1211.6],
      ]);
      if (lod < 2) {
        b.use(metal).box(d * 24, DECK, 1195, 9, 0.6, 2.6, ['bottom']);
        b.use({ surface: 'panel.metal', tint: [226, 226, 222] }).lathe(
          d * 38,
          0,
          1190,
          [
            [0.8, DECK],
            [0.8, DECK + 0.9],
            [1.0, DECK + 1.0],
            [0.4, DECK + 1.5],
            [0, DECK + 1.5],
          ],
          8,
        );
      }
    }
    lid(
      b,
      [
        [-13.4, 1247.8],
        [13.4, 1247.8],
        [13.4, 1225.5],
        [12, 1225.5],
        [12, 1203.6],
        [-12, 1203.6],
        [-12, 1225.5],
        [-13.4, 1225.5],
      ],
      DECK,
      deck,
    );
    if (lod < 2)
      b.use({ surface: 'panel.metal', tint: [70, 72, 78] }).lathe(
        9.6,
        0,
        1212.6,
        [
          [1.8, DECK],
          [1.8, 81.2],
          [1.5, 82.4],
          [0.8, 83.2],
          [0, 83.5],
        ],
        10,
      );
  },
});
