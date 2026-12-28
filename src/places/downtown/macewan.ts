// @ts-nocheck
import { sides } from '../uofa/kit.ts';
import { brick, building, cast, flat, glasses, metal, paint } from './kit.ts';

const concrete = cast([198, 188, 168]);
const orange = brick([178, 78, 52]);
const roofing = metal([186, 194, 198]);
const silver = metal([214, 220, 222]);
const coal = metal([62, 66, 72]);
const white = paint([230, 232, 230]);
const day = { ...glasses.sea, tint: [142, 178, 184] };

function blade(out, x, z, dx, dz, foot, tip) {
  const turn = Math.atan2(dz, dx);
  const w = out.at(x, 0, z, turn);
  const [a, b, d, low] = [-5.2, 5.2, 2.1, tip - 9.5];
  const c = w.use(concrete);
  c.face([
    [a, foot, d],
    [b, foot, d],
    [b, tip, d],
    [b - 1.6, tip, d],
    [a, low, d],
  ]);
  c.face([
    [b, foot, -d],
    [a, foot, -d],
    [a, low, -d],
    [b - 1.6, tip, -d],
    [b, tip, -d],
  ]);
  c.face([
    [b, foot, d],
    [b, foot, -d],
    [b, tip, -d],
    [b, tip, d],
  ]);
  c.face([
    [a, foot, -d],
    [a, foot, d],
    [a, low, d],
    [a, low, -d],
  ]);
  c.face([
    [a, low, d],
    [b - 1.6, tip, d],
    [b - 1.6, tip, -d],
    [a, low, -d],
  ]);
  c.face([
    [b - 1.6, tip, d],
    [b, tip, d],
    [b, tip, -d],
    [b - 1.6, tip, -d],
  ]);
  if (out.lod === 2) return;
  for (const [yaw, s] of [
    [0, 1],
    [Math.PI, -1],
  ])
    for (const i of [0, 1, 2]) {
      const q = w.at(0, 0, 0, yaw);
      const m = s * (0.2 + i * 1.3);
      flat(q, coal, m - 0.4, m + 0.4, tip - 16, tip - 11, d + 0.04);
      if (!out.lod) flat(q, concrete, m - 0.5, m + 0.5, tip - 13.6, tip - 13.3, d + 0.06);
    }
}

const quartet = (x, z, foot) => (out) => {
  for (const [sx, sz, tip] of [
    [-1, -1, 100.6],
    [1, -1, 100],
    [1, 1, 102.3],
    [-1, 1, 100],
  ])
    blade(out, x + sx * 8, z + sz * 7.6, sx, sz * 0.72, foot - 1, tip);
  if (out.lod < 2)
    for (const s of [1, -1]) {
      const w = out.at(x, 0, z, s > 0 ? 0 : Math.PI);
      w.use(silver).box(0, foot + 8.6, 6, 7, 6, 0.4);
      w.clock(0, foot + 11.6, 6.25, 2.3);
    }
};

function vault(out, x0, x1, z0, z1, y, rise, along, cover) {
  const n = out.lod === 2 ? 4 : 8;
  const c = out.use(cover);
  const p = (t, end) => {
    const a = Math.PI * (1 - t);
    const [u, h] = [(1 + Math.cos(a)) / 2, y + rise * Math.sin(a)];
    return along === 'x' ? [end ? x1 : x0, h, z1 + (z0 - z1) * u] : [x0 + (x1 - x0) * u, h, end ? z1 : z0];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    c.face(along === 'x' ? [p(a, 0), p(a, 1), p(b, 1), p(b, 0)] : [p(a, 1), p(b, 1), p(b, 0), p(a, 0)]);
  }
  const ends = Array.from({ length: n + 1 }, (_, i) => i / n);
  const g = out.use({ surface: 'paint.gloss', tint: [120, 150, 156], wear: 0.05 });
  const [one, two] = [ends.map((t) => p(t, 0)), ends.map((t) => p(t, 1))];
  g.face(along === 'x' ? one.reverse() : one.reverse());
  g.face(two);
}

const hall = (id, name, more = {}) =>
  building(id, {
    name,
    kind: 'grid',
    wall: orange,
    glass: day,
    frame: silver,
    bay: 3.2,
    floor: 4.3,
    share: 0.5,
    pier: 0.4,
    cap: 1,
    capLook: concrete,
    shop: false,
    ...more,
    build(out, info) {
      if (out.lod < 2)
        for (const b of info.list.filter((q) => q.part === 'main'))
          sides(out, b.ring, (w, long) => {
            if (long > 6) for (let y = b.foot + 1; y < b.top - 1; y += 4.3) flat(w, coal, 0, long, y, y + 0.22, 0.2);
          });
      more.build?.(out, info);
    },
  });

export const macewan = [
  hall(232339, 'MacEwan University Building 5', {
    drop: [2],
    build: (out) => vault(out, -782, -744, -292, -280, 78, 5, 'x', roofing),
  }),
  hall(232334, 'MacEwan University Building 6', {
    drop: [3],
    build(out) {
      vault(out, -905, -815, -292, -280, 77.5, 5.5, 'x', roofing);
      vault(out, -876, -846, -322, -292, 78, 4.6, 'z', roofing);
    },
  }),
  hall(232325, 'MacEwan University Building 7', {
    drop: [2],
    build(out) {
      vault(out, -1015, -936, -292, -280, 78, 5, 'x', roofing);
      vault(out, -992, -969, -319, -254, 78, 4.8, 'z', roofing);
    },
  }),
  hall(232328, 'MacEwan University Building 8', {
    drop: [4],
    build: (out) => vault(out, -1080, -1058, -293, -279, 78, 5, 'x', roofing),
  }),
  ...[
    [232338, -797.5],
    [232335, -919.4],
    [232326, -1041.4],
  ].map(([id, x]) =>
    building(id, {
      name: 'MacEwan clock towers ' + id,
      kind: 'curtain',
      wall: silver,
      line: silver,
      frame: silver,
      glass: day,
      share: 0.9,
      bay: 1.6,
      floor: 4,
      shop: false,
      over: 30,
      build: quartet(x, -285.8, 63),
    }),
  ),
  building(229264, {
    name: 'Robbins Health Learning Centre',
    kind: 'curtain',
    wall: silver,
    line: silver,
    frame: silver,
    glass: day,
    share: 0.86,
    floor: 4.6,
    bay: 1.7,
    shop: true,
    parts: { 0: { stripe: [{ on: 'w', at: [0.5], wide: 14, c: orange }] } },
    signs: [{ t: 'MacEwan University', on: 's', h: 1.8, down: 1.6, ink: [130, 32, 48] }],
  }),
  building(229265, {
    name: 'MacEwan University Building 10',
    kind: 'bands',
    wall: concrete,
    glass: glasses.dark,
    floor: 3.1,
    share: 0.42,
    cap: 4,
    capLook: silver,
    shop: false,
    stripe: [{ on: 'nsew', at: [0.08, 0.92], wide: 3, c: orange }],
  }),
  building(229259, {
    name: 'Allard Hall',
    kind: 'curtain',
    wall: coal,
    line: coal,
    frame: coal,
    glass: { ...glasses.sea, tint: [120, 158, 164] },
    share: 0.92,
    floor: 5,
    bay: 1.7,
    shop: false,
    build(out, { list }) {
      const beat = [coal, white, null, white, coal, metal([128, 190, 48]), coal, null, white, coal, white];
      const b = list[0];
      sides(out, b.ring, (w, long) => {
        if (long < 4) return;
        const step = out.lod === 2 ? 5.6 : 2.8;
        for (let i = 0, x = 0.6; x < long - 1; x += step, i++) {
          const c = beat[(i * 7) % beat.length];
          if (c) flat(w, c, x, x + step * 0.42, b.foot + 5, b.top - (i % 3) * 2.2, 0.22);
        }
      });
    },
  }),
  building(229269, {
    name: 'MacEwan Residence',
    kind: 'grid',
    wall: brick([156, 84, 64]),
    glass: glasses.home,
    frame: silver,
    bay: 2.9,
    floor: 3,
    share: 0.52,
    pier: 0.5,
    shop: false,
    cap: 2,
    capLook: concrete,
    parts: { 1: { wall: concrete } },
  }),
  building(229253, {
    name: 'Christenson Family Centre for Sport and Wellness',
    kind: 'curtain',
    wall: orange,
    line: silver,
    frame: silver,
    glass: day,
    share: 0.7,
    floor: 6,
    bay: 2,
    shop: false,
  }),
  building(232324, {
    name: 'MacEwan Arts Branch',
    kind: 'bands',
    wall: brick([150, 108, 78]),
    glass: glasses.dark,
    share: 0.36,
    floor: 4.4,
    shop: false,
  }),
  building(228624, {
    name: 'NorQuest College',
    drop: [1],
    kind: 'bands',
    wall: metal([176, 178, 178]),
    glass: glasses.grey,
    share: 0.46,
    shop: true,
  }),
];
