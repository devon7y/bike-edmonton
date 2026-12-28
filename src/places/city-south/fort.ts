// @ts-nocheck
import {
  brick,
  brown,
  campus,
  cast,
  flat,
  glasses,
  green,
  metal,
  paint,
  silver,
  slate,
  tank,
  tiers,
  tops,
  under,
  white,
} from './kit.ts';

const log = { surface: 'wood.painted', tint: [122, 92, 62], wear: 0.6 };
const plank = (c) => ({ surface: 'wood.painted', tint: c, wear: 0.3 });
const shake = { surface: 'roof.shingle', tint: [168, 150, 130], wear: 0.5 };

const house = (id, c, spec = {}) =>
  tiers(id, {
    kind: 'grid',
    wall: plank(c),
    glass: glasses.home,
    frame: white,
    floor: 3.2,
    bay: 2.8,
    share: 0.55,
    pier: 0.62,
    entry: {
      kind: 'porch',
      w: 3.4,
      h: 2.8,
      deep: 1.4,
      c: plank([200, 192, 172]),
      t: spec.t,
      letters: 0.6,
      ink: spec.ink,
    },
    parts: { 0: { hip: spec.falseFront ? undefined : { type: 'gable', rise: 3, c: shake, ...spec.top } } },
    ...spec,
    build(out, info) {
      if (spec.falseFront) {
        const [w, long] = info.front;
        w.use(plank(c)).box(long / 2, info.list[0].top - 0.5, 0.1, long, 1.9, 0.3);
        w.use(white).box(long / 2, info.list[0].top + 1.4, 0.2, long + 0.5, 0.35, 0.8);
      }
      spec.more?.(out, info);
    },
  });

const rowand = tiers(63177, {
  name: 'Rowand House',
  kind: 'grid',
  wall: log,
  glass: glasses.home,
  frame: white,
  floor: 3,
  bay: 3,
  share: 0.5,
  pier: 0.62,
  drop: [1],
  tops: { 0: 7.6 },
  entry: null,
  parts: { 0: { hip: { type: 'hip', rise: 4.6, c: shake, over: 0.6 } } },
  build(out, { g, front: [w, long] }) {
    for (const y of [2.9, 5.9]) w.use(log).box(long / 2, g + y, 1.2, long, 0.25, 2.6);
    if (w.lod < 2)
      for (let i = 0; i <= 6; i++)
        w.use(plank([206, 198, 178])).box((long * i) / 6, g, 2.3, 0.2, 6, 0.2, ['top', 'bottom']);
  },
});
const wallLine = [
  [-6329, 4947],
  [-6295, 4936],
  [-6285, 4987],
  [-6288, 4992],
  [-6319, 5028],
  [-6343, 5056],
  [-6370, 5035],
  [-6370, 4993],
  [-6350, 4971],
  [-6333, 4951],
];
const palisade = campus({
  id: 'south-fort-palisade',
  name: 'Fort Edmonton, palisade',
  at: [-6328, 4996],
  base: 27.2,
  radius: 78,
  height: 11,
  replaces: [],
  stop: [],
  build(out, lod, base, ground) {
    wallLine.forEach((a, i) => {
      const b = wallLine[(i + 1) % wallLine.length];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      const n = Math.max(1, Math.round(long / 9));
      for (let k = 0; k < n; k++) {
        const [p, q] = [k / n, (k + 1) / n];
        const y = ground(a[0] + (b[0] - a[0]) * (p + 0.5 / n), a[1] + (b[1] - a[1]) * (p + 0.5 / n));
        if (i === 2) continue;
        w.use(log).box(long * (p + q) * 0.5, y - 0.8, 0, long / n, 5.2, 0.3, ['bottom']);
        if (!lod)
          for (let j = 0; j < 9; j++)
            w.use(log).box(long * p + (j + 0.5) * (long / n / 9), y, 0, 0.22, 4.7, 0.42, ['bottom']);
      }
    });
    for (const [x, z] of [
      [-6329, 4947],
      [-6285, 4987],
      [-6343, 5056],
      [-6370, 5035],
    ]) {
      const y = ground(x, z);
      const at = out.at(x, 0, z, Math.PI / 4);
      at.use(log).box(0, y - 0.8, 0, 5, 5.8, 5, ['bottom']);
      at.use(log).box(0, y + 5, 0, 6, 2.6, 6);
      at.use(shake).spire(0, y + 7.6, 0, 6.8, 6.8, 3.2);
    }
  },
});

const selkirk = tiers(62589, {
  name: 'Hotel Selkirk',
  kind: 'grid',
  wall: brick([164, 88, 66]),
  glass: glasses.home,
  frame: white,
  floor: 3.3,
  bay: 2.9,
  share: 0.56,
  pier: 0.58,
  edge: cast([214, 204, 180]),
  edgeHigh: 0.9,
  drop: [1],
  tops: { 0: 10.6 },
  entry: {
    on: 'e',
    kind: 'porch',
    w: 12,
    h: 3.6,
    deep: 2.6,
    c: plank([222, 214, 194]),
    t: 'HOTEL SELKIRK',
    letters: 0.9,
  },
  signs: [
    { t: 'HOTEL SELKIRK', on: 'e', h: 1, down: 0.4, ink: [60, 40, 34] },
    { t: 'HOTEL SELKIRK', on: 'n', h: 0.8, down: 0.4, ink: [60, 40, 34] },
  ],
});

export const fort = [
  rowand,
  palisade,
  selkirk,
  house(63186, [122, 92, 62], { tops: { 0: 4.6 } }),
  house(63176, [122, 92, 62], { tops: { 0: 4.4 } }),
  house(63188, [122, 92, 62], { tops: { 0: 3.4 } }),
  under(62580, {
    name: 'Blatchford Field Air Hangar',
    wall: plank([226, 220, 204]),
    roof: metal([110, 116, 118]),
    trim: green,
    windows: 'strip',
    head: 3,
    tops: {},
    entry: { kind: 'none', w: 4, y: 6, t: 'EDMONTON', letters: 1.6, ink: [40, 60, 50] },
  }),
  tiers(62585, {
    name: 'Capitol Theatre',
    kind: 'plain',
    wall: brick([168, 120, 92]),
    edge: cast([220, 210, 186]),
    edgeHigh: 1,
    entry: {
      kind: 'box',
      w: 8,
      h: 3.4,
      deep: 2,
      c: cast([220, 210, 186]),
      t: 'CAPITOL',
      letters: 1.4,
      ink: [180, 40, 40],
    },
  }),
  under(81560, {
    name: 'Streetcar barn',
    wall: brown,
    roof: metal([110, 112, 112]),
    windows: 'strip',
    head: 3.2,
    entry: { kind: 'none', w: 4, y: 5, t: 'EDMONTON RADIAL RAILWAY', letters: 0.8 },
  }),
  tiers(63171, {
    name: 'Indigenous Peoples Experience',
    kind: 'curtain',
    wall: metal([140, 104, 74]),
    glass: glasses.pale,
    floor: 4.5,
    share: 0.6,
    tops: { 0: 9 },
    edge: plank([170, 116, 68]),
    edgeHigh: 1.6,
    lid: 'roof.gravel',
    entry: { kind: 'box', w: 8, h: 4 },
  }),
  under(81377, {
    name: 'John Janzen Nature Centre',
    wall: plank([140, 100, 70]),
    roof: shake,
    windows: 'strip',
    head: 2.8,
    tops: {},
  }),
  under(63319, {
    name: 'Henderson Round Barn',
    wall: plank([158, 52, 44]),
    roof: shake,
    trim: white,
    tall: 3,
    bay: 3,
    entry: { kind: 'none', w: 3 },
    build(out, { g, x, z }) {
      out.use(white).box(x, g + 10, z, 1.8, 2, 1.8, ['bottom']);
      out.use(shake).spire(x, g + 12, z, 2.4, 2.4, 1.6);
    },
  }),
  tiers(63315, {
    name: 'Masonic Hall',
    kind: 'grid',
    wall: brick([160, 92, 70]),
    glass: glasses.home,
    floor: 3.6,
    bay: 3,
    share: 0.55,
    edge: cast([214, 204, 180]),
    entry: { kind: 'porch', w: 3, h: 2.8 },
  }),
  house(62596, [206, 196, 168], {
    drop: [1],
    tops: { 0: 7.4 },
    over: 8,
    t: 'FIRE HALL No. 1',
    ink: [150, 34, 34],
    more(out, { list, g, front: [w, long] }) {
      w.use(plank([206, 196, 168])).box(long * 0.25, g, -2.4, 3, 13, 3, ['bottom']);
      w.use(shake).spire(long * 0.25, g + 13, -2.4, 3.8, 3.8, 3);
      flat(w, metal([160, 34, 34]), long * 0.55, long * 0.9, g, g + 3.2, 0.12);
    },
  }),
  house(63299, [150, 166, 150], { falseFront: 1, t: "KELLY'S SALOON", ink: [60, 40, 30] }),
  house(63301, [214, 206, 184], { falseFront: 1, t: 'JASPER HOUSE HOTEL', ink: [60, 40, 30] }),
  house(63317, [222, 218, 204]),
  house(63313, [226, 222, 210], {
    over: 6,
    more(out, { list, front: [w, long] }) {
      w.use(plank([226, 222, 210])).box(long / 2, list[0].top - 1, -1.2, 2, 5, 2, ['bottom']);
      w.use(shake).spire(long / 2, list[0].top + 4, -1.2, 2.5, 2.5, 3.4);
    },
  }),
  tiers(62591, {
    kind: 'grid',
    wall: cast([206, 194, 166]),
    floor: 3.6,
    bay: 2.6,
    share: 0.6,
    entry: { kind: 'porch', w: 3, h: 2.8, t: 'BANK OF MONTREAL', letters: 0.5, ink: [50, 40, 34] },
  }),
  house(63310, [150, 60, 48], { top: { type: 'gable', rise: 4, c: shake } }),
  house(63300, [168, 92, 60], { falseFront: 1, t: 'LIVERY', ink: [240, 234, 214] }),
  tiers(81612, {
    name: 'Midway Big Top',
    kind: 'plain',
    wall: paint([232, 226, 210]),
    drop: [1],
    entry: null,
    parts: { 0: { hip: { type: 'hip', rise: 5, c: paint([198, 54, 48]), over: 0.6 } } },
  }),
  house(63348, [214, 206, 190], {
    name: 'Al Rashid Mosque of 1938',
    tops: { 0: 5.4 },
    over: 5,
    more(out, { list, x, z, front: [w, long] }) {
      for (const s of [0.12, 0.88])
        tops.onion(w, long * s, -0.6, list[0].top - 1, list[0].top + 5, 1.1, silver, brick([164, 104, 80]));
      tops.dome(out, x, z, list[0].top + 1, list[0].top + 5, 1.8, silver, white);
    },
  }),
  house(63295, [190, 170, 130], { falseFront: 1, t: "McDOUGALL & CO'Y", ink: [50, 40, 34] }),
  house(62597, [176, 190, 184], { falseFront: 1, t: "REED'S BAZAAR", ink: [50, 40, 34] }),
  house(63298, [196, 180, 140], { falseFront: 1, t: "DALY'S DRUG STORE", ink: [50, 40, 34] }),
  house(63293, [168, 150, 120], { falseFront: 1, t: 'ROSS BROS HARDWARE', ink: [50, 40, 34] }),
  house(62590, [186, 160, 120], { falseFront: 1 }),
  house(62588, [200, 190, 160], { falseFront: 1, t: 'SUN DRUG STORE', ink: [50, 40, 34] }),
  house(62592, [178, 164, 136], { falseFront: 1, t: 'POST OFFICE', ink: [50, 40, 34] }),
  house(62598, [204, 196, 172], { falseFront: 1, t: 'ERNEST BROWN', ink: [50, 40, 34] }),
  house(62583, [214, 206, 184]),
];

import { relief } from './relief.ts';
const [ax, az, ag, an, aq, at3] = relief[87044];
const tent = campus({
  id: 'south-87044',
  name: 'Heritage Amphitheatre',
  at: [ax, az],
  base: ag,
  radius: 42,
  height: 27,
  replaces: [87044],
  stop: [],
  build(out, lod, base, ground) {
    const p = [];
    for (let i = 0; i < aq.length; i += 3) p.push([ax + aq[i] / 10, ag + aq[i + 1] / 10, az + aq[i + 2] / 10]);
    const cloth = paint([236, 236, 232], 0.05);
    for (let i = 0; i < at3.length; i += 3) {
      let t = [p[at3[i]], p[at3[i + 1]], p[at3[i + 2]]];
      const [u, v] = [t[1].map((c, k) => c - t[0][k]), t[2].map((c, k) => c - t[0][k])];
      if (u[2] * v[0] - u[0] * v[2] < 0) t = [t[0], t[2], t[1]];
      out.use(cloth).face(t);
      out.use(cloth).face([...t].reverse().map(([x, y, z]) => [x, y - 0.12, z]));
    }
    const crown = p.reduce((a, b) => (b[1] > a[1] ? b : a));
    out.use(white).tube(
      [
        [crown[0], ground(crown[0], crown[2]), crown[2]],
        [crown[0], crown[1] + 2, crown[2]],
      ],
      0.45,
      8,
    );
    const far = p.slice(0, an).filter(([x, y, z], i) => {
      const r = Math.hypot(x - ax, z - az);
      return [i - 1, i + 1].every((k) => {
        const q = p[(k + an) % an];
        return Math.hypot(q[0] - ax, q[2] - az) <= r;
      });
    });
    for (const [x, y, z] of far) {
      const f = 1.09;
      const [bx, bz] = [ax + (x - ax) * f, az + (z - az) * f];
      out.use(white).tube(
        [
          [bx, ground(bx, bz), bz],
          [x, y + 1.6, z],
        ],
        0.32,
        6,
      );
    }
  },
});

const velodrome = campus({
  id: 'south-velodrome',
  name: 'Argyll Velodrome',
  at: [1889, 4124],
  base: 65,
  radius: 75,
  height: 6,
  replaces: [],
  stop: [],
  build(out, lod, base, ground) {
    const yaw = Math.atan2(-60, 90);
    const m = out.at(1889, 0, 4124, yaw);
    const g = ground(1889, 4124);
    const [half, r, wide] = [31, 24, 7];
    const n = lod === 2 ? 16 : lod === 1 ? 32 : 56;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const bend = Math.abs(Math.cos(a)) ** 1.5;
      const c = [Math.sign(Math.cos(a)) * half * Math.min(1, Math.abs(Math.cos(a)) * 2.2), 0];
      return { c, u: [Math.cos(a), Math.sin(a)], bank: 0.21 + 0.45 * bend };
    });
    pts.forEach((s, i) => {
      const t = pts[(i + 1) % n];
      const q = (v, d, y) => [v.c[0] + v.u[0] * (r + d), g + y, v.u[1] * (r + d)];
      m.use(cast([176, 172, 164])).face(
        [q(s, 0, 0.1), q(s, wide, 0.1 + wide * s.bank), q(t, wide, 0.1 + wide * t.bank), q(t, 0, 0.1)].reverse(),
      );
      m.use(cast([176, 172, 164])).face([
        q(s, wide, -0.6),
        q(s, wide, 0.1 + wide * s.bank),
        q(t, wide, 0.1 + wide * t.bank),
        q(t, wide, -0.6),
      ]);
      if (lod < 2) {
        const h = (v, y) => q(v, wide, 0.1 + wide * v.bank + y);
        m.use(white).face([h(s, 0), h(s, 1), h(t, 1), h(t, 0)]);
        m.use(white).face([h(s, 0), h(s, 1), h(t, 1), h(t, 0)].reverse());
      }
    });
  },
});

const farm = [
  [51779, -8318, 8039.1, 3.3, 29.7, 23.8],
  [51778, -8325.8, 8028.4, 3.2, 29, 24.2],
  [51777, -8332.6, 8031.7, 3.3, 29, 24.1],
  [51771, -8482.8, 7934.1, 9.9, 30.3, 4.9],
];
const round = (x, z, r) =>
  Array.from({ length: 12 }, (_, i) => [x + Math.cos((i / 6) * Math.PI) * r, z + Math.sin((i / 6) * Math.PI) * r]);
const tanks = farm.map(([id, x, z, r, g, high]) =>
  campus({
    id: 'south-tank-' + id,
    name: 'Storage tank',
    at: [x, z],
    base: g,
    radius: r + 3,
    height: high + 2,
    replaces: [id],
    stop: [round(x, z, r)],
    build(out, lod) {
      tank(out, x, z, r, g, high, id < 60000 ? cast([186, 176, 156]) : white);
      if (!lod && r > 8)
        for (let i = 0; i < 14; i++)
          out
            .use(slate)
            .box(
              x + Math.cos(i * 0.07) * (r + 0.5),
              g + ((i + 0.5) * high) / 14,
              z + Math.sin(i * 0.07) * (r + 0.5),
              1.2,
              0.12,
              1.2,
            );
    },
  }),
);

export const sights = [
  tent,
  velodrome,
  ...tanks,
  under(228107, {
    name: 'Ritchie Mill',
    wall: plank([150, 84, 66]),
    roof: metal([108, 112, 114]),
    windows: 'floors',
    kind: 'grid',
    bay: 3.4,
    floor: 3.4,
    share: 0.45,
    foot: brick([150, 90, 68]),
    entry: { kind: 'porch', w: 4, h: 3 },
  }),
  under(214809, {
    name: 'City Arts Centre',
    wall: brick([156, 100, 76]),
    roof: 'roof.gravel',
    windows: 'strip',
    head: 3,
  }),
  under(217240, { name: 'Loyal Orange Hall', wall: plank([222, 216, 200]), roof: shake, tall: 3.4, bay: 3 }),
  tiers(87041, {
    name: 'Hawrelak Park Pavilion',
    kind: 'curtain',
    wall: cast([170, 156, 134]),
    floor: 4.5,
    share: 0.7,
    edge: plank([120, 86, 60]),
    edgeHigh: 1,
    entry: { kind: 'porch', w: 8, h: 3 },
  }),
  tiers(228088, {
    name: 'The Roxy on Gateway',
    kind: 'plain',
    wall: brick([176, 92, 66]),
    edge: slate,
    entry: { kind: 'box', w: 6, h: 3.4, c: metal([120, 34, 44]), t: 'THE ROXY', letters: 1.2 },
  }),
];
