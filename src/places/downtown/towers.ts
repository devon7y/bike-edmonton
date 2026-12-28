// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { blocks, brick, building, cast, facade, flat, glasses, metal, paint, tan } from './kit.ts';

const white = paint([232, 232, 228]);
const chalk = cast([222, 218, 206]);
const cream = cast([222, 208, 176]);
const sand = cast([198, 180, 146]);
const stone = cast([172, 164, 148]);
const grey = cast([150, 150, 146]);
const steel = metal([196, 202, 206]);
const silver = metal([222, 226, 228]);
const black = metal([42, 44, 48]);
const coal = metal([66, 70, 76]);
const crownGrey = metal([178, 184, 190]);
const epcorNet = metal([126, 142, 154]);
const redBrick = brick([142, 66, 52]);
const brown = brick([116, 84, 66]);
const granite = cast([150, 92, 78]);

const bands = (wall, glass = glasses.dark, more = {}) => ({ kind: 'bands', wall, glass, ...more });
const grid = (wall, glass = glasses.dark, more = {}) => ({
  kind: 'grid',
  wall,
  glass,
  bay: 1.7,
  share: 0.52,
  pier: 0.34,
  ...more,
});
const skin = (glass, line = steel, more = {}) => ({
  kind: 'curtain',
  glass,
  line,
  wall: line,
  frame: line,
  share: 0.9,
  bay: 1.6,
  ...more,
});
const flats = (wall, balc = {}, more = {}) => ({
  kind: 'grid',
  wall,
  glass: glasses.home,
  frame: silver,
  bay: 3.3,
  floor: 2.8,
  share: 0.55,
  pier: 0.46,
  shop: false,
  balc: { every: 9, wide: 4, c: silver, ...balc },
  ...more,
});
const pod = (wall, glass = glasses.shop, more = {}) => ({
  kind: 'grid',
  wall,
  glass,
  bay: 4,
  floor: 4.5,
  share: 0.6,
  pier: 0.3,
  shop: true,
  ...more,
});

const circle = (x, z, r, n = 24) =>
  Array.from({ length: n }, (_, i) => [
    x + r * Math.cos((-i * 2 * Math.PI) / n),
    z + r * Math.sin((-i * 2 * Math.PI) / n),
  ]);
const middle = (ring) => [
  ring.reduce((s, p) => s + p[0], 0) / ring.length,
  ring.reduce((s, p) => s + p[1], 0) / ring.length,
];

function hip(out, ring, y, high, inset) {
  const [xs, zs] = [ring.map((p) => p[0]), ring.map((p) => p[1])];
  const [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const low = [
    [a, y, c],
    [a, y, d],
    [b, y, d],
    [b, y, c],
  ];
  const top = [
    [a + inset, y + high, c + inset],
    [a + inset, y + high, d - inset],
    [b - inset, y + high, d - inset],
    [b - inset, y + high, c + inset],
  ];
  for (let i = 0; i < 4; i++) out.face([low[i], low[(i + 1) % 4], top[(i + 1) % 4], top[i]]);
  out.face(top);
}

function mast(out, x, z, y0, y1, r = 0.9, c = white) {
  if (out.lod === 2) return out.use(c).box(x, y0, z, r, y1 - y0, r, ['bottom']);
  for (const [a, b] of [
    [-r, -r],
    [r, -r],
    [r, r],
    [-r, r],
  ])
    out.use(c).box(x + a, y0, z + b, 0.18, (y1 - y0) * 0.75, 0.18, ['bottom']);
  for (let y = y0 + 1.5; y < y0 + (y1 - y0) * 0.75; y += 2.2)
    out.use(c).box(x, y, z, r * 2 + 0.2, 0.14, r * 2 + 0.2, ['bottom']);
  out.use(c).box(x, y0, z, 0.22, y1 - y0, 0.22, ['bottom']);
}

const epcorBlocks = blocks(232459);
const hat = [
  [797, -186],
  [803, -165],
  [825, -171],
  [819, -192],
];
const lacombe = [-225, 605.2];

export const towers = [
  building(232459, {
    name: 'EPCOR Tower',
    also: [232458],
    over: 24,
    ...skin(glasses.slate, epcorNet, { floor: 3.9, share: 0.88, bay: 1.5 }),
    mech: crownGrey,
    pod: { ...skin(glasses.slate, epcorNet), shop: true },
    parts: { 3: { cap: 7, capLook: crownGrey } },
    tops: { 3: 194 },
    signs: [
      { t: 'EPCOR', on: 's', k: 3, down: 3.4, h: 4.2, ink: [30, 60, 140] },
      { t: 'EPCOR', on: 'n', k: 3, down: 3.4, h: 4.2, ink: [30, 60, 140] },
    ],
    build(out, { list, lod, floor }) {
      for (const b of list.filter((b) => b.i > 3)) {
        const [x, z] = middle(b.ring);
        out.use(crownGrey).box(x, 194, z, 9, 8, 9, ['bottom']);
        out.use(crownGrey).box(x, 202, z, 5.5, 4, 5.5, ['bottom']);
        mast(out, x, z, 206, 224, 1.1);
      }
      if (lod === 2) return;
      const b = list.find((q) => q.i === 1) ?? list[0];
      sides(out, epcorBlocks[2].ring, (w, long, i, p, q) => {
        if (long < 14 || Math.abs(q[0] - p[0]) < Math.abs(q[1] - p[1])) return;
        for (let y = floor + 30; y < epcorBlocks[2].top - 2; y += 3.9)
          flat(w, white, long / 2 - 1.7, long / 2 + 1.7, y, y + 1.5, 0.5);
      });
    },
  }),
  building(228575, {
    name: 'Manulife Place',
    drop: [1, 2, 3],
    tops: { 4: 214.6 },
    kind: 'curtain',
    glass: glasses.folds,
    wall: metal([38, 78, 92]),
    line: metal([44, 98, 116]),
    frame: metal([34, 66, 78]),
    share: 0.62,
    floor: 3.9,
    bay: 1.5,
    cap: 2.2,
    capLook: metal([52, 104, 116]),
    pod: pod(granite, glasses.dark),
  }),
  building(228470, {
    ...flats(cast([146, 122, 98]), { every: 6, wide: 3.6, least: 8, c: cast([206, 198, 180]), deep: 1.2 }, { cap: 3 }),
  }),
  building(228570, {
    name: 'Commerce Place',
    drop: [2],
    ...skin(glasses.teal, metal([72, 122, 132]), { share: 0.4, floor: 3.8 }),
    mech: metal([52, 108, 118]),
    pod: pod(granite, glasses.dark, { floor: 5 }),
    over: 4,
    build: (out, { list }) => hip(out.use(metal([46, 96, 106])), list.at(-1).ring, list.at(-1).top, 4, 7),
  }),
  building(228581, {
    ...bands(black, glasses.dark, { share: 0.5, cap: 7, floor: 3.75 }),
    signs: [
      { t: 'MNP', on: 'n', x: 0.82, down: 3.5, h: 4 },
      { t: 'MNP', on: 's', x: 0.82, down: 3.5, h: 4 },
    ],
    pod: pod(chalk),
  }),
  ...[
    [228527, 'Icon Tower II'],
    [228526, 'Icon Tower I'],
  ].map(([id, name]) =>
    building(id, {
      name,
      ...flats(white, { every: 9, wide: 5 }, { stripe: [{ on: 'ew', at: [0.5], wide: 3.2, c: glassy(glasses.grey) }] }),
      mech: chalk,
      pod: pod(tan([176, 142, 104])),
      over: 5,
      build(out, { list, floor }) {
        const b = list.filter((q) => q.part === 'main').at(-1);
        const [x, z] = middle(b.ring);
        const y = Math.max(...list.map((q) => q.top));
        out.use(white).box(x, y, z, 15, 0.6, 15);
      },
    }),
  ),
  building(228597, {
    name: 'Ultima',
    ...skin(glasses.pale, silver, { floor: 2.95, share: 0.8 }),
    balc: { every: 11, wide: 4.4, c: glassy(glasses.pale) },
    pod: pod(chalk),
    mech: coal,
  }),
  building(228598, {
    name: 'Encore Tower',
    ...skin(glasses.sky, metal([150, 172, 188]), { floor: 2.85, share: 0.86 }),
    balc: { every: 9, wide: 7, least: 6, deep: 1.3, on: 'esw', c: white },
    pod: pod(brick([104, 70, 58]), glasses.shop, { cap: 1.2, capLook: chalk }),
    over: 8,
    build(out, { list }) {
      const [x, z, y] = [-465, 184.5, list[1].top];
      const glass = { ...skin(glasses.sky, metal([150, 172, 188]), { floor: 2.6 }), blank: '' };
      const crown = [
        [x - 11, z - 11],
        [x - 11, z + 9],
        [x + 9, z + 9],
        [x + 9, z - 11],
      ];
      sides(out, crown, (w, long) => facade(w, long, y, y + 5, glass, 'n', 4));
      roof(out.use(silver), crown, y + 5, { parapet: 0 });
      if (out.lod === 2) return;
      for (const [a, b] of crown) out.use(white).box(a, y, b, 0.5, 7.2, 0.5, ['bottom']);
      sides(out, crown, (w, long) => w.use(white).box(long / 2, y + 6.8, 0, long, 0.5, 0.5));
    },
  }),
  building(228549, {
    name: 'Falcon One',
    ...bands(white, glasses.dark, { share: 0.6, floor: 2.95, deep: 0.18, cap: 3, capLook: coal }),
    stripe: [{ on: 'nsew', at: [0.5], wide: 3, c: glassy(glasses.grey) }],
    shop: false,
    pod: pod(paint([226, 226, 222]), glasses.dark),
  }),
  building(228672, {
    name: 'The Parks',
    ...bands(cast([178, 176, 172]), glasses.dark, { share: 0.58, floor: 3.1, deep: 0.18, cap: 2.4 }),
    stripe: [
      { on: 'ew', at: [0.5], wide: 2.6, c: coal },
      { on: 'ns', at: [0.34, 0.66], wide: 2.2, c: coal },
    ],
    shop: false,
    pod: pod(cast([196, 184, 164]), glasses.shop),
  }),
  building(228576, {
    ...skin(glasses.sky, metal([168, 188, 204]), { share: 0.86, floor: 3.9 }),
    mech: steel,
    pod: pod(brick([150, 78, 58]), glasses.dark, { cap: 1.2, capLook: chalk }),
  }),
  building(241257, {
    name: 'Telus Toll Building',
    kind: 'ribs',
    wall: cast([200, 186, 168]),
    glass: glasses.dark,
    panel: cast([168, 130, 116]),
    bay: 3.2,
    pier: 0.66,
    share: 0.4,
    floor: 4.6,
    cap: 7,
    deep: 0.4,
    mech: cast([190, 178, 160]),
  }),
  building(241298, {
    ...bands(sand, glasses.dark, { share: 0.42, cap: 5, deep: 0.4 }),
    pod: pod(sand),
    signs: [{ t: 'Sun Life', on: 's', down: 2.6 }],
  }),
  building(241252, {
    ...grid(grey, glasses.grey, { bay: 1.5, share: 0.66, pier: 0.16, cap: 6, capLook: coal }),
    signs: [
      { t: 'ATB Financial', on: 'n', down: 3, h: 2.6 },
      { t: 'ATB Financial', on: 'e', down: 3, h: 2.6 },
    ],
  }),
  building(228558, {
    name: 'Chateau Lacombe',
    rings: { 1: circle(...lacombe, 17), 2: circle(...lacombe, 10.5, 18) },
    kind: 'grid',
    wall: white,
    glass: glasses.deep,
    frame: silver,
    bay: 2.2,
    floor: 2.95,
    share: 0.74,
    pier: 0.08,
    cap: 5.5,
    capLook: chalk,
    deep: 0.18,
    shop: false,
    parts: {
      0: { ...bands(chalk, glasses.dark, { floor: 4.6, share: 0.4 }) },
      2: { kind: 'ribs', wall: chalk, panel: stone, bay: 1.4, pier: 0.5, floor: 6, share: 0.2, cap: 0 },
    },
    build(out, { list, lod }) {
      const red = paint([186, 42, 52]);
      const b = list[1];
      if (lod < 2)
        sides(out, b.ring, (w, long, i) => {
          for (let y = b.foot + 3 * (1 + ((i * 5) % 9)); y < b.top - 8; y += 26.5)
            flat(w, i % 3 ? red : white, 0.2, long - 0.2, y, y + 1.1, 0.3);
        });
    },
  }),
  building(228605, {
    name: 'FOX Towers',
    kind: 'grid',
    wall: white,
    glass: glasses.dark,
    frame: silver,
    bay: 2.9,
    floor: 2.9,
    share: 0.6,
    pier: 0.4,
    stripe: [{ on: 'ns', at: [0.5], wide: 4, c: coal }],
    balc: { every: 11, wide: 4, c: silver },
    pod: pod(tan([160, 128, 98])),
    mech: coal,
    shop: false,
  }),
  building(228539, {
    name: '103 Street Centre',
    ...skin(glasses.deep, metal([58, 70, 92]), { share: 0.6, floor: 3.8, posts: 3.2, pierLook: metal([96, 110, 134]) }),
    pod: pod(coal),
    mech: metal([44, 52, 70]),
  }),
  building(241249, {
    kind: 'ribs',
    wall: white,
    glass: glasses.sea,
    panel: metal([70, 96, 88]),
    bay: 3.1,
    pier: 0.62,
    share: 0.55,
    floor: 2.75,
    cap: 4,
    shop: false,
    pod: pod(stone, glasses.shop, { band: paint([34, 142, 176]) }),
    mech: chalk,
  }),
  building(232673, {
    name: 'The Hat at Five Corners',
    ...pod(black, glasses.dark),
    kind: 'curtain',
    line: black,
    tops: { 0: 66 },
    over: 74,
    build: (out) => {
      sides(out, hat, (w, long, i) => {
        facade(
          w,
          long,
          66,
          82,
          {
            kind: 'curtain',
            wall: black,
            line: black,
            frame: black,
            glass: glasses.dark,
            bay: 2,
            floor: 2.9,
            share: 0.8,
            pier: 0.4,
            blank: '',
          },
          'nesw'[i],
          4,
        );
        facade(
          w,
          long,
          82,
          138,
          {
            kind: 'grid',
            wall: white,
            frame: silver,
            glass: glasses.dark,
            bay: 3,
            floor: 2.9,
            share: 0.66,
            pier: 0.4,
            blank: '',
            balc: { every: 8, wide: 3.4, c: silver },
          },
          'nesw'[i],
          4,
        );
      });
      roof(out.use(black), hat, 138, { parapet: 1 });
    },
  }),
  building(241256, {
    name: 'Phipps McKinnon Building',
    ...grid(cast([206, 178, 148]), glasses.dark, { bay: 2.7, share: 0.6, pier: 0.34, deep: 0.45, cap: 1.2 }),
    mech: glassy(glasses.pale),
  }),
  building(228580, {
    name: 'Sandman Signature',
    ...grid(cast([194, 172, 138]), glasses.grey, { bay: 3.6, floor: 2.8, share: 0.55, pier: 0.4, cap: 5, blank: 'w' }),
    pod: pod(cast([206, 186, 152])),
    signs: [
      { t: 'Sandman Signature', on: 'n', down: 2.8, h: 2, ink: [190, 40, 50] },
      { t: 'Sandman Signature', on: 's', down: 2.8, h: 2, ink: [190, 40, 50] },
    ],
  }),
  building(241296, { ...flats(cream, { every: 7, c: cream }, { blank: 'ew', slit: true, cap: 3 }) }),
  building(228490, {
    ...flats(paint([206, 218, 226]), { every: 8, c: glassy(glasses.pale) }, { glass: glasses.pale }),
  }),
  building(228565, {
    ...bands(cast([218, 210, 190]), glasses.dark, { share: 0.44, cap: 6, floor: 3.8 }),
    pod: pod(chalk),
    signs: [{ t: 'JACOBS', on: 'e', x: 0.25, down: 3, h: 2.8, ink: [40, 70, 130] }],
  }),
  building(228469, {
    ...bands(paint([232, 200, 116]), glasses.home, {
      floor: 2.8,
      share: 0.42,
      shop: false,
      stripe: [{ on: 'nsew', at: [0.5], wide: 3, c: paint([188, 48, 48]) }],
    }),
    pod: { kind: 'bands', wall: paint([232, 200, 116]), band: paint([188, 48, 48]), shop: true },
    mech: paint([232, 200, 116]),
  }),
  building(232450, { ...flats(white, { every: 6, wide: 5.4, on: 'ns', c: white }, { blank: 'ew' }), pod: pod(chalk) }),
  building(232343, {
    ...flats(
      cast([224, 206, 164]),
      { every: 8, wide: 5, c: silver },
      { stripe: [{ on: 'nsew', at: [0.06, 0.94], wide: 2, c: metal([74, 96, 122]) }] },
    ),
    pod: pod(brick([166, 92, 74])),
    mech: cream,
  }),
  building(228579, {
    name: 'HSBC Place',
    drop: [1],
    ...skin(glasses.deep, metal([40, 66, 106]), { share: 0.88 }),
    pod: pod(chalk),
    mech: metal([44, 70, 110]),
  }),
  building(228503, { ...flats(cast([204, 190, 158]), { every: 7, wide: 5.6, c: cast([214, 202, 172]) }) }),
  building(228606, {
    name: 'The Century',
    ...flats(white, { every: 8, wide: 4 }),
    pod: pod(tan([170, 130, 98])),
    mech: chalk,
  }),
  building(241281, {
    name: 'Cambridge Lofts',
    kind: 'ribs',
    wall: chalk,
    glass: glasses.dark,
    panel: chalk,
    bay: 2.6,
    pier: 0.6,
    share: 0.66,
    floor: 3.7,
    blank: 'e',
    cap: 5,
    pod: pod(chalk, glasses.shop, { band: paint([44, 84, 160]) }),
  }),
  building(239436, {
    ...flats(
      brick([152, 62, 50]),
      { every: 11, wide: 4, c: coal },
      { bay: 2.6, cap: 2, capLook: chalk, stripe: [{ on: 'nsew', at: [0.03, 0.97], wide: 3, c: chalk }] },
    ),
    mech: coal,
  }),
  building(241272, {
    name: 'The Westin Edmonton',
    drop: [1, 3, 4],
    over: 6,
    ...grid(brown, glasses.grey, { bay: 3.7, floor: 2.75, share: 0.52, pier: 0.44, cap: 5 }),
    shop: true,
    pod: pod(brown),
    wall: brick([88, 70, 60]),
    mech: brick([88, 70, 60]),
    parts: { 6: { kind: 'plain', wall: brick([88, 70, 60]) } },
    signs: [
      { t: 'WESTIN', on: 'n', down: 3, h: 2.2, x: 0.2 },
      { t: 'WESTIN', on: 'w', down: 3, h: 2.2 },
    ],
  }),
  building(228830, {
    kind: 'ribs',
    wall: chalk,
    glass: glasses.dark,
    panel: coal,
    bay: 3,
    pier: 0.5,
    share: 0.6,
    cap: 1,
    ...grandin(),
  }),
  building(241297, {
    name: '9Triple8 Jasper',
    ...grid(cream, glasses.dark, { bay: 2.6, share: 0.5, pier: 0.42, cap: 4 }),
    pod: pod(cream),
    mech: cream,
  }),
  building(228544, {
    ...bands(cast([214, 206, 188]), glasses.dark, { floor: 2.9, share: 0.4, cap: 3, shop: true, blank: 'w' }),
    balc: { on: 's', every: 30, wide: 5, c: cast([214, 206, 188]) },
  }),
  building(228511, {
    ...bands(cast([232, 216, 176]), glasses.home, {
      floor: 2.7,
      share: 0.42,
      shop: false,
      balc: { every: 13, wide: 3.4, c: coal },
    }),
    mech: stone,
  }),
  building(228907, {
    ...flats(
      cast([186, 186, 180]),
      { every: 8, c: grey },
      { stripe: [{ on: 'nsew', at: [0.3, 0.7], wide: 1.4, c: brown }] },
    ),
  }),
  building(241293, {
    name: 'Courtyard Marriott',
    ...grid(cream, glasses.grey, { bay: 3.6, floor: 2.9, share: 0.5, pier: 0.5 }),
    mech: cream,
  }),
  building(228616, {
    name: 'The Legacy',
    ...flats(
      brick([140, 54, 50]),
      { every: 5.5, wide: 4.6, on: 'ew', c: coal },
      { stripe: [{ on: 'ns', at: [0.5], wide: 3, c: stone, over: true }], bay: 6, share: 0.4, pier: 0.7 },
    ),
    pod: pod(redBrick),
  }),
  building(228902, { ...flats(cast([188, 176, 156]), { every: 8, c: stone }) }),
  building(228938, { ...flats(cast([180, 160, 136]), { every: 7, wide: 4.6, c: cast([190, 172, 148]) }) }),
  building(228834, {
    ...flats(cast([196, 176, 138]), { every: 5, wide: 4.4, on: 'ew', c: cast([204, 186, 150]) }, { blank: 'ns' }),
  }),
  building(228828, { name: 'Harley Court', ...flats(cast([200, 180, 150]), { every: 9, c: coal }) }),
  building(228468, {
    ...flats(cast([214, 194, 146]), { every: 6.4, wide: 6, on: 'ew', c: cast([222, 204, 160]) }, { blank: 'ns' }),
    shop: false,
  }),
  building(228283, { ...skin(glasses.grey, metal([174, 176, 174]), { posts: 7, share: 0.82 }), mech: grey, signs: [] }),
  building(228812, { ...flats(cast([136, 116, 100]), { every: 6, wide: 4.6, c: cast([170, 140, 100]) }) }),
  building(228729, {
    ...flats(
      cast([186, 176, 160]),
      { every: 7, wide: 4, on: 'ns', c: grey },
      {
        stripe: [
          { on: 'ew', at: [0.5], wide: 6, c: paint([164, 84, 74]) },
          { on: 'ns', at: [0.2, 0.5, 0.8], wide: 2.4, c: paint([164, 84, 74]) },
        ],
      },
    ),
    mech: chalk,
  }),
  building(228724, { ...flats(cast([206, 186, 166]), { every: 7, wide: 4, c: coal }), mech: chalk }),
  building(228719, {
    ...flats(
      cast([196, 184, 166]),
      { every: 8, wide: 4, c: coal },
      { stripe: [{ on: 'nsew', at: [0.5], wide: 3, c: brick([150, 70, 58]) }] },
    ),
  }),
  building(228269, {
    ...bands(cast([214, 190, 158]), glasses.dark, {
      share: 0.4,
      stripe: [{ on: 'ns', at: [0.42], wide: 7, c: cast([222, 200, 170]), over: true }],
    }),
  }),
  building(228688, { ...bands(metal([206, 212, 216]), glasses.pale, { share: 0.46 }), mech: steel }),
  building(228263, { ...bands(cast([152, 148, 138]), glasses.dark, { share: 0.48, cap: 3, posts: 6 }), shop: true }),
  building(228683, {
    name: 'Seventh Street Plaza',
    ...grid(cast([212, 200, 170]), glasses.dark, { bay: 2, share: 0.44, pier: 0.24, cap: 2 }),
    pod: pod(cast([170, 120, 88])),
  }),
  building(228692, {
    name: 'Peace Hills Trust Tower',
    ...bands(cast([224, 206, 154]), glasses.dark, {
      wall: brick([120, 78, 62]),
      share: 0.52,
      posts: 6.5,
      pierLook: cast([224, 206, 154]),
      cap: 7,
      capLook: cast([224, 206, 154]),
    }),
    signs: [
      { t: 'PEACE HILLS TRUST', on: 'n', h: 1.8, ink: [170, 50, 40] },
      { t: 'PEACE HILLS TRUST', on: 'e', h: 1.8, ink: [170, 50, 40] },
    ],
  }),
  building(228520, { ...bands(sand, glasses.dark, { share: 0.44 }), pod: pod(sand), mech: sand }),
  building(228662, { name: '106 Street Tower', ...skin(glasses.pale, silver, { share: 0.9, floor: 1.9, bay: 2 }) }),
  building(228686, { name: 'Centre West', ...bands(cast([198, 184, 156]), glasses.dark, { share: 0.42 }), shop: true }),
  building(228842, {
    name: 'WSP Place',
    ...bands(metal([140, 142, 148]), glasses.sea, {
      share: 0.6,
      cap: 3,
      stripe: [{ on: 'nsew', at: [0.3, 0.78], wide: 7, c: glassy(glasses.sea) }],
    }),
    signs: [{ t: 'wsp', on: 'e', h: 2.4, ink: [210, 40, 50] }],
  }),
  building(228264, { ...bands(cast([204, 192, 168]), glasses.dark, { share: 0.4, cap: 2 }), mech: grey }),
  building(228856, { ...flats(cast([164, 150, 132]), { every: 7, wide: 5, on: 'ew', c: white }) }),
  building(228658, {
    ...bands(cast([222, 214, 196]), glasses.dark, { share: 0.42 }),
    pod: { ...skin(glasses.pale, silver), shop: true },
  }),
  building(228666, {
    ...grid(paint([228, 226, 222]), glasses.dark, { bay: 1.8, share: 0.5, blank: 'n', cap: 2 }),
    pod: pod(chalk),
    build(out, { main }) {
      if (out.lod < 2)
        sides(out, main.ring, (w, long, i, p, q) => {
          if ((long > 20 && p[1] === q[1]) || (Math.abs(p[1] - q[1]) < 2 && long > 20)) {
            flat(w, paint([180, 50, 56]), 2, 9, main.top - 4.2, main.top - 3.4, 0.2);
            flat(w, paint([180, 50, 56]), 3.4, 4.2, main.top - 6.5, main.top - 1.5, 0.2);
          }
        });
    },
  }),
  building(228281, { ...bands(brick([164, 112, 90]), glasses.grey, { share: 0.42, blank: 'n' }) }),
  building(228282, {
    name: 'Financial Building',
    ...grid(paint([224, 222, 216]), glasses.dark, { bay: 1.7, share: 0.5, blank: 'n' }),
  }),
  building(228799, { ...flats(cast([194, 176, 144]), { every: 7, wide: 5, c: cast([202, 186, 156]) }) }),
  building(229030, {
    ...flats(
      cast([176, 170, 158]),
      { every: 9, c: coal },
      { stripe: [{ on: 'nsew', at: [0.35, 0.65], wide: 1.2, c: coal }] },
    ),
  }),
  building(241233, {
    name: 'Chancery Hall',
    ...grid(cast([210, 206, 196]), glasses.dark, { bay: 3.3, share: 0.5, pier: 0.5, deep: 0.4, cap: 2 }),
    mech: grey,
  }),
  building(228664, {
    ...skin(glasses.grey, chalk, { wall: brick([160, 128, 120]), posts: 7, share: 0.82, blank: 'nw' }),
  }),
  building(228651, { ...bands(cast([222, 204, 180]), glasses.grey, { bay: 2.4, share: 0.5 }), mech: cream }),
  building(228859, {
    name: 'Tegler Manor',
    ...grid(brick([164, 72, 52]), glasses.home, { bay: 4, floor: 2.9, share: 0.5, pier: 0.62, cap: 5, capLook: cream }),
    shop: false,
    mech: cream,
  }),
  building(228857, {
    ...grid(brick([146, 68, 52]), glasses.home, { bay: 4, floor: 2.9, share: 0.5, pier: 0.62, cap: 4, capLook: cream }),
    shop: false,
    mech: cream,
  }),
  building(228291, { ...flats(cast([222, 214, 194]), { every: 6, wide: 5.4, c: glassy(glasses.pale) }) }),
  building(228488, { ...flats(cast([206, 190, 146]), { every: 5.4, wide: 5.2, on: 'ew', c: cast([214, 200, 158]) }) }),
  building(228876, {
    ...flats(cast([166, 166, 156]), { every: 6, wide: 5.6, on: 'ew', c: cast([178, 178, 168]) }),
    shop: false,
  }),
  building(228685, {
    name: 'Blue Cross Place',
    ...bands(cast([176, 150, 124]), glasses.dark, { share: 0.5 }),
    signs: [{ t: 'BLUE CROSS', on: 's', h: 1.6, ink: [30, 90, 170] }],
  }),
  building(228945, { ...flats(cast([184, 168, 146]), { every: 8 }) }),
  building(228532, {
    ...bands(cast([222, 212, 190]), glasses.dark, {
      share: 0.42,
      stripe: [{ on: 's', at: [0.3], wide: 2.6, c: coal, over: true }],
    }),
    mech: cream,
  }),
  building(228821, { ...bands(cast([170, 156, 146]), glasses.dark, { share: 0.36, cap: 2 }) }),
  building(241259, { ...grid(stone, glasses.dark, { bay: 2.2, share: 0.5, blank: 'n' }) }),
  building(228695, {
    name: 'Intact Insurance Building',
    drop: [1, 2, 4, 6],
    kind: 'ribs',
    wall: white,
    glass: glasses.dark,
    panel: coal,
    bay: 3,
    pier: 0.4,
    share: 0.56,
    floor: 3.8,
    cap: 2,
    pod: pod(chalk),
  }),
  building(228486, { ...flats(brick([158, 100, 74]), { every: 6, wide: 4.6, c: cream }) }),
  building(228704, {
    name: 'Civic Employees Legacy Tower',
    ...bands(cast([186, 172, 144]), glasses.dark, { share: 0.44, posts: 5, deep: 0.5, floor: 4.2, cap: 2 }),
    mech: stone,
    pod: pod(stone),
  }),
  building(228525, {
    name: 'Coast Edmonton Plaza',
    ...grid(cast([206, 186, 146]), glasses.grey, { bay: 3.6, floor: 2.8, share: 0.5, pier: 0.4, blank: 'n' }),
    pod: pod(white, glasses.shop),
    mech: cream,
    signs: [{ t: 'COAST', on: 's', h: 2.4, ink: [180, 40, 60] }],
  }),
  building(228609, {
    name: 'The Ten',
    ...bands(cast([210, 192, 152]), glasses.dark, { share: 0.42, blank: 's' }),
    pod: pod(chalk),
    mech: cream,
  }),
  building(228618, { ...bands(cast([182, 160, 124]), glasses.dark, { share: 0.42, posts: 5.4, cap: 1 }), shop: false }),
  building(228292, { ...flats(cast([196, 170, 146]), { every: 7 }) }),
  building(229059, { ...flats(cast([204, 186, 150]), { every: 8 }) }),
  building(229060, { ...flats(cast([204, 186, 150]), { every: 8 }) }),
  building(228832, {
    ...flats(cast([222, 206, 166]), { every: 7, wide: 3.4, c: cast([228, 214, 176]) }, { blank: 'e' }),
    pod: pod(brick([170, 88, 62])),
  }),
  building(232439, {
    ...grid(paint([234, 234, 230]), glasses.home, { bay: 3.2, floor: 2.8, share: 0.55, pier: 0.62 }),
    shop: false,
  }),
  building(228862, { ...flats(brick([158, 104, 84]), { every: 8 }) }),
  building(228473, {
    ...flats(coal, { every: 4.4, wide: 3.6, c: paint([188, 78, 96]) }, { wall: brick([92, 70, 66]) }),
  }),
  building(241211, { ...flats(brick([128, 58, 48]), { every: 8 }), mech: brick([128, 58, 48]) }),
];

function glassy(glass) {
  return { surface: 'paint.gloss', tint: glass.tint, wear: 0.05 };
}
function grandin() {
  return { tops: { 0: blocks(228830)[0].foot + 64 }, capLook: chalk };
}
