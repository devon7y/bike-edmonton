// @ts-nocheck
import {
  about,
  beige,
  brick,
  brown,
  buff,
  cast,
  entry,
  flat,
  glasses,
  green,
  grey,
  longest,
  metal,
  paint,
  red,
  side,
  silver,
  slate,
  tank,
  tiers,
  white,
} from './kit.ts';

const plain = { kind: 'plain', floor: 5 };
const cream = cast([222, 214, 194]);
const night = [40, 42, 46];
const mall = (id, wall, name, spec = {}) =>
  tiers(id, {
    ...plain,
    wall,
    foot: cast([150, 142, 130]),
    edge: slate,
    entry: { kind: 'box', w: 16, h: 5, deep: 3, t: name, letters: 1.6 },
    ...spec,
  });

export const southgate = tiers(210158, {
  ...plain,
  wall: cream,
  foot: grey,
  edge: silver,
  name: 'Southgate Centre',
  doors: [
    {
      on: 'w',
      kind: 'box',
      w: 22,
      h: 7,
      deep: 4,
      c: silver,
      t: 'SOUTHGATE CENTRE',
      ink: night,
      letters: 1.8,
      y: 9.4,
      tz: 4.2,
    },
    {
      on: 'e',
      kind: 'box',
      w: 20,
      h: 7,
      deep: 4,
      c: silver,
      t: 'SOUTHGATE CENTRE',
      ink: night,
      letters: 1.6,
      y: 9.2,
      tz: 4.2,
    },
    { on: 's', kind: 'box', w: 14, h: 5, deep: 3, c: silver },
    { on: 'n', kind: 'box', w: 14, h: 5, deep: 3, c: silver },
  ],
  build(out, { list, g }) {
    const ring = list[0].ring;
    const [w, long] = side(out, ring, longest(ring, 's'));
    flat(w, slate, 1, long * 0.6, g + 1.1, g + 2.6, 0.06);
    flat(w, slate, 1, long * 0.6, g + 4.2, g + 5.6, 0.06);
  },
});
export const bonnieDoon = tiers(252008, {
  ...plain,
  wall: cream,
  foot: red,
  edge: white,
  name: 'Bonnie Doon Shopping Centre',
  doors: [
    { on: 'w', kind: 'gable', w: 18, h: 6, deep: 4, c: white, t: 'BONNIE DOON', ink: [30, 92, 70], letters: 1.7 },
    { on: 'e', kind: 'gable', w: 16, h: 6, deep: 4, c: white, t: 'BONNIE DOON', ink: [30, 92, 70], letters: 1.5 },
    { on: 'n', kind: 'box', w: 12, h: 5, deep: 2 },
  ],
});
export const millWoods = tiers(183572, {
  ...plain,
  wall: white,
  foot: grey,
  edge: silver,
  name: 'Mill Woods Town Centre',
  build(out, { list, g }) {
    for (const [way, x] of [
      ['s', 0.4],
      ['n', 0.5],
      ['w', 0.5],
    ]) {
      const [w, long] = side(out, list[0].ring, longest(list[0].ring, way));
      entry(w, long, g, {
        kind: 'arch',
        x,
        w: 15,
        h: 5.5,
        deep: 5,
        c: white,
        t: 'MILL WOODS TOWN CENTRE',
        ink: [150, 40, 44],
        letters: 1.4,
        y: 5.6,
        tz: 5.2,
      });
      flat(w, paint([178, 84, 70]), 0, long, g + 5.4, g + 5.9, 0.1);
    }
  },
});
export const malls = [
  mall(246888, buff, 'MILLBOURNE MARKET MALL', { foot: brown }),
  mall(211471, buff, 'LENDRUM', { foot: brown }),
  mall(58929, cream, 'MEADOWLARK', {
    foot: red,
    edge: green,
    doors: [
      { on: 'n', w: 14, h: 5, deep: 3, t: 'MEADOWLARK' },
      { on: 's', w: 14, h: 5, deep: 3, t: 'MEADOWLARK' },
    ],
  }),
  mall(61957, buff, 'LYNNWOOD'),
  mall(60607, beige, undefined),
  mall(219262, brown, 'ARGYLL PLAZA', { entry: { kind: 'gable', w: 12, h: 5, t: 'ARGYLL PLAZA', c: green } }),
  mall(225954, grey, 'POINT 51'),
  mall(208728, buff, 'DUGGAN', { foot: brown }),
  mall(259347, buff, 'OTTEWELL'),
  mall(217295, white, 'UNITED SPORT & CYCLE', { foot: slate, edge: metal([186, 36, 44]), edgeHigh: 1.8 }),
  mall(219281, cast([150, 146, 138]), 'ALLEY KAT', { foot: slate, edge: metal([196, 128, 40]) }),
  mall(223440, brown, 'RITCHIE MARKET', {
    kind: 'bands',
    share: 0.6,
    floor: 4.5,
    edge: slate,
    entry: { kind: 'porch', w: 8, h: 3.4, t: 'RITCHIE MARKET', letters: 0.9 },
  }),
  mall(248810, buff, undefined),
  mall(220366, buff, undefined),
];

const inn = (id, wall, name, spec = {}) =>
  tiers(id, {
    kind: 'grid',
    wall,
    glass: glasses.home,
    floor: 3,
    bay: 3.8,
    share: 0.5,
    pier: 0.5,
    pod: { kind: 'bands', floor: 4.5, share: 0.5 },
    entry: { kind: 'porch', w: 10, h: 4, deep: 6 },
    signs: name
      ? [
          { t: name, on: 'e', down: 1.9, h: 1.7 },
          { t: name, on: 'w', down: 1.9, h: 1.7 },
        ]
      : [],
    ...spec,
  });
const ink = { ink: night };
const two = (t, h = 1.7, more = {}) => ['e', 'w'].map((on) => ({ t, on, h, down: 1.9, ...more }));

export const hotels = [
  inn(209022, cast([196, 176, 140]), 'WYNDHAM', { kind: 'bands', share: 0.42, floor: 3.4, signs: two('WYNDHAM') }),
  inn(209020, white, 'DELTA', { bay: 3.4, share: 0.45, signs: two('DELTA', 2.4, ink) }),
  inn(226343, cast([224, 212, 172]), undefined, {
    name: 'Holiday Inn',
    lid: green,
    build: (out, { list, tallest, angle }) => greenRoof(out, tallest, angle),
  }),
  inn(209006, buff, undefined, { up: { edge: green } }),
  inn(209220, cream, 'RAMADA', { signs: two('RAMADA', 1.8, { ink: [190, 30, 40] }) }),
  inn(261645, cream, 'RADISSON', { signs: two('RADISSON', 1.8, ink), edge: slate }),
  inn(258332, cast([176, 160, 134]), 'FOUR POINTS', { kind: 'grid', signs: two('FOUR POINTS', 1.4) }),
  inn(164261, white, 'SANDMAN', { signs: two('SANDMAN', 1.7, { ink: [170, 30, 40] }), edge: slate }),
  inn(164333, cream, 'Holiday Inn', { signs: two('HOLIDAY INN', 1.5, { ink: [30, 120, 70] }) }),
  inn(164282, brick([150, 78, 56]), 'FOUR POINTS', { stripe: [{ on: 'ew', at: [0.3, 0.7], wide: 3, c: cream }] }),
  inn(226452, cast([196, 176, 138]), 'SAWRIDGE', {
    base: red,
    parts: { 0: { wall: brick([128, 60, 48]) } },
    build(out, { list, angle }) {
      const b = list[0];
      const [x, z] = corner(b.ring, -1, -1);
      out.use(cast([196, 176, 138])).box(x + 4, b.top - 8, z + 4, 9, 11, 9, ['bottom']);
      out.use(metal([112, 128, 122])).spire(x + 4, b.top + 3, z + 4, 10.5, 10.5, 8);
    },
    over: 11,
  }),
  inn(209213, brown, 'CEDAR PARK INN', { signs: two('CEDAR PARK INN', 1.3) }),
  inn(179024, cream, undefined, {
    signs: two('HOLIDAY INN EXPRESS', 1.1, { ink: [40, 70, 150] }),
    edge: metal([40, 74, 150]),
  }),
  inn(216945, brick([164, 112, 84]), undefined, {
    name: 'Varscona Hotel',
    share: 0.55,
    signs: [
      { t: 'VARSCONA', on: 's', h: 1.4 },
      { t: 'VARSCONA', on: 'w', h: 1.4 },
    ],
  }),
  inn(217181, cast([206, 190, 160]), undefined, {
    name: 'Metterra Hotel',
    kind: 'curtain',
    share: 0.7,
    floor: 3.2,
    signs: [{ t: 'METTERRA', on: 's', h: 1.2 }],
  }),
  inn(11120, cast([206, 178, 132]), undefined, {
    name: 'River Cree Resort',
    kind: 'bands',
    glass: glasses.sea,
    share: 0.55,
    floor: 3.4,
    signs: ['n', 's', 'e', 'w'].map((on) => ({ t: 'RIVER CREE', on, h: 2.2, down: 2.4 })),
  }),
  tiers(11119, {
    ...plain,
    wall: cast([190, 160, 116]),
    foot: cast([130, 110, 90]),
    edge: metal([70, 96, 92]),
    doors: [
      { on: 's', kind: 'gable', w: 22, h: 8, deep: 8, c: cast([130, 100, 70]), t: 'RIVER CREE CASINO', letters: 1.8 },
      { on: 'n', w: 16, h: 6, deep: 4 },
    ],
  }),
  inn(164262, cream, undefined, {
    signs: two('BEST WESTERN', 1.3, { ink: [30, 60, 130] }),
    edge: metal([150, 40, 44]),
  }),
  inn(164269, buff, undefined, { signs: two('HAMPTON', 1.5) }),
  inn(164229, white, undefined, {
    signs: two('HOME2', 1.8, { ink: [70, 140, 50] }),
    stripe: [{ on: 'news', at: [0.25], wide: 4, c: metal([94, 150, 62]) }],
  }),
  inn(164241, buff, undefined, { signs: two('TOWNEPLACE', 1.3) }),
  inn(209025, cream, 'TRAVELODGE', { signs: two('TRAVELODGE', 1.2, ink) }),
  inn(208322, cream, 'SUPER 8', { signs: two('SUPER 8', 1.4, { ink: [190, 140, 30] }), edge: metal([150, 30, 40]) }),
];

function corner(ring, sx, sz) {
  return ring.reduce((a, p) => (p[0] * sx + p[1] * sz > a[0] * sx + a[1] * sz ? p : a));
}
function greenRoof(out, b, angle) {
  const [x, z, long, wide, yaw] = about(b.ring, (angle * 180) / Math.PI);
  const at = out.at(x, 0, z, yaw);
  at.use(green).roof('mansard', long + 0.8, wide + 0.8, b.top - 3, 3.6, { over: 0 });
  for (const s of [-1, 1])
    at.at(s * long * 0.36, 0, 0, Math.PI / 2)
      .use(green)
      .roof('gable', wide + 1.4, 9, b.top - 1.5, 5, { over: 0.4, ends: cast([224, 212, 172]) });
}

export const works = [
  tiers(226345, {
    ...plain,
    name: 'Labatt Brewery',
    wall: buff,
    foot: brown,
    edge: slate,
    over: 40,
    up: { wall: cast([176, 172, 164]) },
    doors: [{ on: 'w', kind: 'none', y: 10, w: 4, x: 0.6, t: 'LABATT', letters: 3, ink: [30, 60, 140] }],
    build(out, { list, g }) {
      const [x, z] = corner(list[0].ring, -1, 1);
      out.use(cast([188, 180, 168])).lathe(
        x + 6,
        g,
        z - 5,
        [
          [1.9, 0],
          [1.3, 56],
          [0, 56],
        ],
        12,
      );
      for (let i = 0; i < 4; i++) tank(out, x + 8, z - 22 - i * 7, 2.8, g, 16, silver);
    },
  }),
  tiers(187470, {
    kind: 'bands',
    wall: cast([176, 164, 144]),
    floor: 4.4,
    share: 0.36,
    up: { kind: 'plain', wall: metal([120, 110, 98]) },
    entry: { kind: 'box', w: 14, h: 5, t: 'ALBERTA INNOVATES' },
  }),
  tiers(164253, {
    ...plain,
    wall: metal([190, 192, 188]),
    foot: grey,
    edge: metal([40, 84, 140]),
    entry: { w: 8, t: 'CITY OF EDMONTON' },
  }),
  tiers(226308, { ...plain, wall: cast([170, 160, 144]), foot: grey, up: { wall: slate } }),
];
