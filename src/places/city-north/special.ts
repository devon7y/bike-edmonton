// @ts-nocheck

import { COPPER, LOOKS, dark, dome, edges, flat, look, points, sheet, shell, white } from './kit.ts';

const silver = look('panel.metal', [196, 200, 202]);
const roofGrey = look('roof.tar', [84, 86, 90]);
const slate = look('roof.shingle', [74, 72, 72]);
const night = look('paint.matt', [44, 50, 56]);
const lobby = { tint: [130, 156, 166], mirror: 0.3, room: 'lobby' };
const n = (o, near, mid, far) => [near, mid, far][o.lod];

function coliseum(o, s) {
  const N = n(o, 36, 36, 18);
  const R = 64;
  const panel = look('concrete.precast', [204, 198, 184]);
  const ring = Array.from({ length: N }, (_, i) => [
    R * Math.cos((i * 2 * Math.PI) / N),
    R * Math.sin((i * 2 * Math.PI) / N),
  ]);
  edges(o, ring, (w, long) => {
    w.use(panel).wall(0, long, 0, 28, []);
    if (o.lod === 2) return;
    flat(w, night, 0, 0.55, 9.6, 27.4, 0.05);
    sheet(w, 0, long, 5, 9, 1.8, 2, { like: lobby });
    if (o.lod === 0)
      for (const k of [0.27, 0.52, 0.77]) w.use(panel).box(long * k, 9.6, 0.14, 0.5, 18, 0.28, ['back', 'bottom']);
    w.use(look('concrete', [150, 146, 138])).box(long / 2, 9, 1.4, long, 0.6, 2.8, ['back']);
  });
  o.use(roofGrey).lathe(
    0,
    0,
    0,
    [
      [R + 0.3, 27.4],
      [R - 1.2, 29.6],
      [48, 31],
      [22, 31.9],
      [0, 32.2],
    ],
    n(o, 48, 32, 18),
  );
}

function science(o, s) {
  shell(o, s, {
    L: { ...LOOKS.silver, wall: silver, frame: dark },
    style: 'blank',
    skip: (t, i) => i && t.area < 3000 && Math.hypot(t.mid[0] - 28, t.mid[1] - 22) < 24,
  });
  const c = o.at(28, 0, 22);
  c.use(silver).lathe(
    0,
    0,
    0,
    [
      [27, 3.2],
      [31, 4],
      [33, 6],
      [33, 8],
      [31, 10],
      [26, 11.6],
      [19, 13.4],
    ],
    n(o, 40, 24, 12),
  );
  c.use(night).lathe(
    0,
    0,
    0,
    [
      [27, 0],
      [27, 3.4],
    ],
    n(o, 32, 20, 10),
  );
  const [a, b, y0] = [17, 13, 12.5];
  const plan = [
    [-a, -8],
    [-b, -11],
    [b, -11],
    [a, -8],
    [a, 18],
    [b, 27],
    [-b, 27],
    [-a, 18],
  ];
  const high = (z) => 35.4 - Math.max(0, z + 11) * 0.36;
  edges(c, plan, (w, long, p, q) =>
    w.use(silver).face([
      [0, y0, 0],
      [long, y0, 0],
      [long, high(q[1]), 0],
      [0, high(p[1]), 0],
    ]),
  );
  c.use(roofGrey).face([...plan].reverse().map(([x, z]) => [x, high(z), z]));
  c.use(roofGrey).face(plan.map(([x, z]) => [x, high(z), z]));
  if (o.lod < 2) {
    for (const k of [-1, 1]) c.use(silver).box(k * 6, 11, -12.4, 1, 16, 3, ['bottom']);
    c.at(0, 0, -11.05, Math.PI)
      .use(night)
      .face([
        [-2, 13, 0],
        [2, 13, 0],
        [2, 22, 0],
        [-2, 22, 0],
      ]);
    const N = n(o, 20, 0);
    for (let i = 0; i < N; i++)
      c.at(0, 0, 0, (i * 2 * Math.PI) / N)
        .use(silver)
        .box(0, 9.4, 32.6, 0.25, 0.5, 5, []);
  }
  const mast = o.at(55.5, 0, 33).use(look('steel.galvanised', [150, 152, 150]));
  if (o.lod === 2) return void mast.box(0, 0, 0, 0.5, 43, 0.5, ['bottom']);
  const leg = (k, y) => [Math.cos(k * 2.094) * (1.3 - y * 0.02), y, Math.sin(k * 2.094) * (1.3 - y * 0.02)];
  for (let k = 0; k < 3; k++) {
    mast.tube([leg(k, 0), leg(k, 43)], 0.09, 4);
    if (o.lod === 0) for (let y = 0; y < 42; y += 3) mast.tube([leg(k, y), leg(k + 1, y + 3)], 0.045, 3);
  }
}

function coronation(o, s) {
  const ring = points(s.r);
  const gold = look('panel.metal', [190, 158, 104]);
  const ribs = look('panel.metal', [160, 130, 82]);
  const [cx, cz] = [ring.reduce((a, p) => a + p[0], 0) / ring.length, ring.reduce((a, p) => a + p[1], 0) / ring.length];
  const crown = (x) => 11.5 + (x / 60) * 1.8;
  const wide = ring.map(([x, z]) => [cx + (x - cx) * 1.035, cz + (z - cz) * 1.035]);
  edges(o, ring, (w, long) => sheet(w, 0, long, 0, 3.8, 1.5, 3.8, { like: lobby, z: 0 }));
  edges(o, wide, (w, long, a, b) => {
    w.use(gold).face([
      [0, 3.8, 0],
      [long, 3.8, 0],
      [long, crown(b[0]), 0],
      [0, crown(a[0]), 0],
    ]);
    if (o.lod === 0)
      for (let x = 0.8; x < long; x += 1.6)
        w.use(ribs).box(x, 3.8, 0.1, 0.12, crown(a[0]) - 4, 0.2, ['back', 'bottom', 'top']);
  });
  const lid = (k, y) => wide.map(([x, z]) => [cx + (x - cx) * k, crown(x) + y, cz + (z - cz) * k]);
  const steps = [
    [1, 0],
    [0.8, 2.2],
    [0.5, 3.8],
  ].map(([k, y]) => lid(k, y));
  const cover = look('roof.silver', [206, 206, 200], 0.2);
  const area = ring.reduce(
    (t, [x, z], i) => t + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z,
    0,
  );
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < ring.length; i++) {
      const j = (i + 1) % ring.length;
      const q = [steps[k][i], steps[k][j], steps[k + 1][j], steps[k + 1][i]];
      o.use(cover).face(area > 0 ? q.reverse() : q);
    }
  o.use(cover).face(area > 0 ? [...steps[2]].reverse() : steps[2]);
}

function planetarium(o, s) {
  const N = n(o, 32, 20, 10);
  o.use(look('stone.ashlar', [150, 140, 124])).lathe(
    0,
    0,
    0,
    [
      [9.2, -0.5],
      [9.2, 3.5],
    ],
    N,
  );
  if (o.lod < 2)
    for (let i = 0; i < 16; i++)
      if (i % 4 !== 1)
        sheet(o.at(0, 0, 0, (i * Math.PI) / 8).at(0, 0, 9.1), -1.7, 1.7, 0.4, 3.3, 0.85, 2.9, {
          frame: white,
          like: lobby,
          z: 0.12,
        });
  o.use(white).lathe(
    0,
    0,
    0,
    [
      [9.3, 3.4],
      [10.3, 3.45],
      [10.3, 4],
      [6, 4.2],
    ],
    N,
  );
  o.use(silver).dome(0, 4.1, 0, 5, 4.2, { sides: N });
}

function controlTower(o, s) {
  const L = LOOKS.cast;
  shell(o, { ...s, T: undefined }, { L, style: 'ribbon' });
  const c = o.at(2, 0, -6.5);
  c.use(L.wall).lathe(
    0,
    0,
    0,
    [
      [4.6, 0],
      [4.6, 20.5],
      [6.2, 21.6],
      [6.2, 23.4],
    ],
    8,
  );
  for (let i = 0; i < 8; i++) {
    const w = c.at(0, 0, 0, (i * Math.PI) / 4);
    if (o.lod < 2) flat(w.at(0, 0, 4.25), night, -0.6, 0.6, 7, 19, 0.06);
  }
  c.use(night).lathe(
    0,
    0,
    0,
    [
      [5.2, 23.4],
      [6.3, 26.6],
    ],
    8,
  );
  c.use(L.wall).lathe(
    0,
    0,
    0,
    [
      [6.7, 26.5],
      [6.7, 27.4],
      [0, 27.8],
    ],
    8,
  );
  if (o.lod < 2) c.use(white).box(0, 27.6, 0, 0.12, 4, 0.12, ['bottom']);
}

function armouries(o, s) {
  const L = LOOKS.redbrick;
  shell(o, s, { L, style: 'punched', skip: (t) => t.y0 > 12 });
  for (const x of [-38.5, 36.5])
    for (const z of [-22, 21.5]) {
      const t = o.at(x, 0, z);
      t.use(L.wall).box(0, -1, 0, 7.4, 14.2, 7.4, ['bottom']);
      if (o.lod === 2) continue;
      for (let k = 0; k < 4; k++) {
        const w = t.at(0, 0, 0, (k * Math.PI) / 2).at(0, 0, 3.7);
        flat(w, L.trim, -3.7, 3.7, 11.8, 12.2, 0.1);
        flat(w, night, -0.6, 0.6, 6.6, 9.2, 0.06);
        if (o.lod === 0) for (const c of [-3, -1, 1, 3]) w.use(L.trim).box(c, 13.2, -0.25, 1.1, 0.9, 0.5, ['bottom']);
      }
    }
}

function josaphat(o, s) {
  const L = { ...LOOKS.redbrick, trim: look('concrete.precast', [220, 208, 180]) };
  const domes = s.D;
  shell(o, { ...s, D: [] }, { L, style: 'byz' });
  for (const [x, z, r, , top] of domes) {
    const big = r > 3;
    dome(o, x, big ? 12.5 : 11.4, z, big ? 5 : 2.1, top, COPPER.green, { wall: L.wall, sides: 8 });
  }
  const turn = Math.atan2(-8.5, 34.1);
  const p = o.at(-19.5, 0, 9.1, turn - Math.PI / 2);
  if (o.lod < 2)
    for (let i = 0; i < 8; i++)
      p.use(L.trim).lathe(
        -4.9 + 1.4 * i,
        0.3,
        3,
        [
          [0.36, 0],
          [0.3, 4.4],
        ],
        o.lod ? 5 : 8,
      );
  p.use(L.trim).box(0, 4.7, 1.6, 11, 0.9, 4, []);
}

function rashid(o, s) {
  const L = LOOKS.white;
  shell(o, { ...s, D: [], T: [] }, { L, style: 'mosque' });
  const [x, z, r, , top] = s.D[0];
  dome(o, x, 9, z, r * 0.8, top, look('steel.painted', [70, 88, 86]), { wall: L.wall, sides: 16 });
  const [mx, mz] = s.T[0];
  const m = o.at(mx, 0, mz);
  m.use(L.wall).lathe(
    0,
    0,
    0,
    [
      [1.3, 0],
      [1.05, 14.5],
      [1.9, 15.4],
      [1.9, 16.2],
      [0.9, 16.3],
      [0.9, 19.4],
    ],
    n(o, 10, 8, 5),
  );
  m.use(look('steel.painted', [70, 88, 86])).lathe(
    0,
    0,
    0,
    [
      [1.1, 19.4],
      [1, 20.3],
      [0.1, 21.8],
    ],
    n(o, 10, 8, 5),
  );
}

function temple(o, s) {
  const L = LOOKS.cream;
  const tile = look('roof.tile', [138, 66, 46]);
  shell(o, s, { L, style: 'punched', skip: (t, i) => i });
  const tier = (w, d, y, rise) => {
    o.use(tile).roof('hip', w, d, y, rise, { over: 1.8 });
    if (o.lod < 2)
      for (const x of [-1, 1])
        for (const z of [-1, 1])
          o.use(tile).tube(
            [
              [x * (w / 2 + 0.4), y - 0.1, z * (d / 2 + 0.4)],
              [x * (w / 2 + 1.8), y, z * (d / 2 + 1.8)],
              [x * (w / 2 + 2.5), y + 1.1, z * (d / 2 + 2.5)],
            ],
            0.2,
            4,
          );
  };
  tier(36, 31, 11.6, 3);
  o.use(L.wall).box(0, 12.5, -2, 22, 3.6, 15, ['bottom']);
  const up = o.at(0, 0, -2).use(tile);
  up.roof('hip', 23, 16, 15.8, 3.8, { over: 1.8 });
}

function mansion(o, s, { L, eave, ridge, cover, wide, deep, x = 0, z = 0, gables = [], porch, turn = 0, timber }) {
  shell(
    o,
    { ...s, t: [[...s.t[0].slice(0, 1), Math.min(eave, s.t[s.t.length - 1][1]), ...s.t[0].slice(2)]], ready: null },
    { L, style: 'punched' },
  );
  const h = o.at(x, 0, z, turn);
  h.use(cover).roof('hip', wide, deep, eave + 0.3, ridge - eave, { over: 0.8 });
  for (const [gx, gz, yaw, w, high] of gables) {
    const g = h.at(gx, 0, gz, yaw);
    g.use(cover).roof('gable', 7, w, eave, high, { ends: L.wall, over: 0.3 });
    if (o.lod < 2) {
      const f = g.at(3.5, 0, 0, Math.PI / 2);
      flat(f, night, -0.8, 0.8, eave - 0.2, eave + high * 0.42, 0.08);
      if (timber)
        for (const k of [-0.3, -0.12, 0.12, 0.3])
          flat(f, dark, k * w - 0.1, k * w + 0.1, eave, eave + high * (1 - 2 * Math.abs(k)) - 0.1, 0.05);
    }
  }
  for (const k of [-0.3, 0.3])
    h.use(LOOKS.redbrick.wall).box(k * wide, eave, deep * 0.12, 1.1, ridge - eave + 1.4, 0.9, ['bottom']);
  porch?.(h);
}
const government = (o, s) =>
  mansion(o, s, {
    L: { ...LOOKS.stone, trim: white },
    eave: 11,
    ridge: 16,
    cover: slate,
    wide: 31,
    deep: 18,
    turn: Math.PI / 2,
    gables: [
      [-10, 5.6, -Math.PI / 2, 7, 4.2],
      [10, 5.6, -Math.PI / 2, 7, 4.2],
      [-10, -5.6, Math.PI / 2, 7, 4.2],
      [10, -5.6, Math.PI / 2, 7, 4.2],
    ],
  });
const magrath = (o, s) =>
  mansion(o, s, {
    L: LOOKS.redbrick,
    eave: 7.6,
    ridge: 10.7,
    cover: slate,
    wide: 21,
    deep: 19,
    x: -0.7,
    z: -1.5,
    porch(h) {
      if (o.lod < 2)
        for (let i = 0; i < 6; i++)
          h.use(white).lathe(
            -6 + 2.4 * i,
            0,
            13.4,
            [
              [0.32, 0],
              [0.26, 5.6],
            ],
            o.lod ? 6 : 10,
          );
      h.use(white).box(0, 5.6, 12, 14, 0.7, 4, []);
    },
  });
const holgate = (o, s) =>
  mansion(o, s, {
    L: { ...LOOKS.creamstucco, trim: dark },
    eave: 7,
    ridge: 10.4,
    cover: look('roof.shingle', [106, 72, 56]),
    wide: 21,
    deep: 19,
    timber: true,
    gables: [
      [-5, 6.8, -Math.PI / 2, 7, 3.2],
      [5, 6.8, -Math.PI / 2, 7, 3.2],
      [7.2, 0, 0, 7, 3.2],
    ],
  });

function rossdale(o, s) {
  const L = LOOKS.clinker;
  shell(o, s, { L, style: 'slots' });
  const steel = look('steel.painted', [96, 92, 88]);
  for (const z of [-44, -30, -16, 0, 13, 28, 43])
    o.use(steel).lathe(
      -7,
      23,
      z,
      [
        [2, 0],
        [1.9, 7.6],
        [1.6, 7.6],
      ],
      n(o, 14, 9, 6),
    );
}

const elevator = (paint, x, z, wide, deep, top, text) => (o, s) => {
  const wood = { ...LOOKS.creamstucco, wall: paint };
  shell(o, { ...s, T: undefined, t: [[s.t[0][0], 5.4, ...s.t[0].slice(2)]] }, { L: wood, style: 'blank' });
  const e = o.at(x, 0, z);
  const shoulder = top * 0.7;
  const cover = look('roof.shingle', [96, 92, 88]);
  e.use(paint).box(0, 0, 0, wide, shoulder, deep, ['bottom', 'top']);
  e.use(cover).roof('gable', deep, wide, shoulder, top * 0.12, { ends: paint, over: 0.3 });
  e.use(paint).box(0, shoulder, 0, wide * 0.5, top * 0.2, deep * 0.9, ['bottom', 'top']);
  e.use(cover).roof('gable', deep * 0.9, wide * 0.5, top * 0.9, top * 0.1, { ends: paint, over: 0.3 });
  if (o.lod < 2)
    for (const yaw of [0, Math.PI])
      e.at(0, 0, 0, yaw).sign(0, shoulder - 2.4, deep / 2 + 0.08, wide * 0.86, 1, {
        text,
        letters: 'grotesk.bold',
        board: null,
        ink: [240, 238, 230],
      });
};

export const special = {
  320122: coliseum,
  132756: science,
  131246: coronation,
  131245: (o, s) => shell(o, s, { L: { ...LOOKS.cast, frame: dark }, style: 'curtain' }),
  131248: planetarium,
  230762: controlTower,
  231936: armouries,
  233750: josaphat,
  284580: rashid,
  307508: temple,
  148442: government,
  274028: magrath,
  274040: holgate,
  228124: rossdale,
  35223: elevator(look('wood.painted', [138, 62, 48]), 2, -6, 11, 10, 26, 'ALBERTA GRAIN CO.'),
  35738: elevator(look('wood.painted', [96, 120, 104]), 0, -7, 11, 10, 24, 'ALBERTA WHEAT POOL'),
};
