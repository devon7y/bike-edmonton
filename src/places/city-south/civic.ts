// @ts-nocheck
import {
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
  side,
  silver,
  slate,
  tiers,
  under,
  white,
} from './kit.ts';

const wood = { surface: 'wood.painted', tint: [196, 122, 62], wear: 0.15 };
const pink = cast([206, 156, 126]);

const greyNuns = tiers(183347, {
  name: 'Grey Nuns Community Hospital',
  kind: 'bands',
  wall: pink,
  floor: 4.2,
  share: 0.4,
  glass: glasses.dark,
  base: brick([164, 98, 78]),
  foot: brick([164, 98, 78]),
  footHigh: 4,
  over: 6,
  parts: {
    3: { kind: 'bands', wall: pink },
    4: { kind: 'curtain', wall: green, glass: glasses.sea, share: 0.7 },
    5: { kind: 'plain', wall: green },
  },
  build(out, { list, g, front: [w, long] }) {
    const b = list[3] ?? list[1];
    const xs = b.ring.map((p) => p[0]);
    const zs = b.ring.map((p) => p[1]);
    for (const x of [Math.min(...xs) + 9, Math.max(...xs) - 9])
      for (const z of [Math.min(...zs) + 9, Math.max(...zs) - 9]) out.use(green).spire(x, g + 30, z, 11, 11, 6.5);
    entry(w, long, g, { kind: 'gable', w: 22, h: 5, deep: 8, c: white, t: 'GREY NUNS HOSPITAL', letters: 1.4, y: 14 });
  },
});

const kinsmen = under(227855, {
  name: 'Kinsmen Sports Centre',
  wall: metal([104, 78, 62]),
  roof: metal([112, 124, 130]),
  trim: slate,
  foot: brown,
  windows: 'none',
  entry: { on: 'n', kind: 'box', w: 14, h: 5, deep: 4, t: 'KINSMEN SPORTS CENTRE', letters: 1.5 },
});

const terwillegar = under(67034, {
  name: 'Terwillegar Community Recreation Centre',
  wall: metal([196, 202, 204]),
  roof: metal([206, 210, 212]),
  trim: metal([70, 104, 128]),
  windows: 'strip',
  sill: 0.4,
  head: 4.2,
  glass: glasses.pale,
  entry: null,
  over: 2,
  build(out, { g, front: [w, long] }) {
    const p = w.at(long / 2, 0, 0.4);
    const [a, b, h, d] = [-13, 13, 17, 11];
    p.use(white).face(
      [
        [a, g, d],
        [a, g, 0],
        [a - 1, g + 7, 0],
        [a - 1, g + 7, d],
      ].reverse(),
    );
    p.use(white).face([
      [a - 1, g + 7, d],
      [2, g + h, d + 2],
      [2, g + h - 3, 0],
      [a - 1, g + 7, 0],
    ]);
    p.use(white).face([
      [2, g + h, d + 2],
      [b + 1, g + 8, d - 2],
      [b + 1, g + 8, 0],
      [2, g + h - 3, 0],
    ]);
    p.use(white).face([
      [b, g, d - 3],
      [b, g, 0],
      [b + 1, g + 8, 0],
      [b + 1, g + 8, d - 2],
    ]);
    p.use(wood).face(
      [
        [a, g, d - 0.3],
        [a - 0.7, g + 6.8, d - 0.3],
        [a - 0.7, g + 6.8, 0.3],
        [a, g, 0.3],
      ].reverse(),
    );
    p.use(wood).face([
      [a - 0.8, g + 6.8, 0],
      [2, g + h - 3.3, 0],
      [2, g + h - 0.3, d + 1.9],
      [a - 0.8, g + 6.8, d - 0.1],
    ]);
    p.use(wood).face([
      [2, g + h - 3.3, 0],
      [b + 0.8, g + 7.8, 0],
      [b + 0.8, g + 7.8, d - 2.1],
      [2, g + h - 0.3, d + 1.9],
    ]);
    flat(p, metal([150, 180, 192]), a, b, g, g + 6.5, 0.5);
    p.use(metal([150, 180, 192])).face([
      [a, g + 6.5, 0.5],
      [b, g + 6.5, 0.5],
      [2, g + h - 3.6, 0.5],
    ]);
    if (p.lod < 2) for (let i = -6; i <= 6; i++) p.use(slate).box(i * 2, g, 0.6, 0.12, 7, 0.12, ['back', 'bottom']);
  },
});

const meadows = under(203811, {
  name: 'Meadows Community Recreation Centre',
  wall: cast([206, 196, 176]),
  roof: metal([150, 156, 158]),
  trim: wood,
  windows: 'strip',
  sill: 0.3,
  head: 4.5,
  glass: glasses.pale,
  entry: null,
  build(out, { g, ring }) {
    const [w, long] = side(out, ring, longest(ring, 's'));
    w.use(wood).box(long / 2, g + 11, 2.6, long * 0.94, 1.2, 5.6);
    w.use(slate).box(long / 2, g + 12.2, 2.6, long * 0.95, 0.25, 6);
    if (w.lod < 2)
      for (let i = 0; i < 5; i++) {
        const x = long * (0.14 + i * 0.18);
        for (const s of [-1, 1])
          w.use(white).tube(
            [
              [x, g, 4],
              [x + s * 1.8, g + 11, 4.4],
            ],
            0.22,
            6,
          );
      }
    entry(w, long, g, { kind: 'box', w: 16, h: 5, deep: 1, t: 'MEADOWS', letters: 1.5, y: 8.6, ink: [70, 60, 50] });
  },
});

const hall = (id, wall, t, spec = {}) =>
  tiers(id, {
    kind: 'plain',
    wall,
    foot: grey,
    edge: slate,
    entry: { kind: 'box', w: 8, h: 3.6, t, letters: 1.1 },
    ...spec,
  });
const vault = (id, wall, t, spec = {}) =>
  under(id, {
    wall,
    roof: silver,
    trim: slate,
    foot: grey,
    windows: 'none',
    entry: { kind: 'box', w: 9, h: 3.8, t, letters: 1.2 },
    ...spec,
  });

export const recreation = [
  kinsmen,
  terwillegar,
  meadows,
  vault(183606, brick([150, 100, 74]), 'MILL WOODS RECREATION CENTRE', { windows: 'strip', head: 3.4 }),
  vault(94270, beige, 'DERRICK', { windows: 'strip', roof: metal([96, 88, 80]) }),
  vault(176320, cast([170, 158, 138]), 'KINSMEN ARENA', { trim: metal([40, 80, 140]) }),
  vault(216247, brown, 'GEORGE S. HUGHES ARENA'),
  hall(206429, brown, 'CONFEDERATION'),
  hall(248684, metal([188, 190, 186]), 'EDMONTON SOCCER CENTRE', { edge: metal([34, 90, 60]), edgeHigh: 2.4 }),
  hall(248685, metal([188, 190, 186]), undefined, { edge: metal([34, 90, 60]) }),
  hall(252075, brown, 'BONNIE DOON POOL', { up: { kind: 'bands', share: 0.5 } }),
  hall(257636, brown, 'KENILWORTH ARENA'),
  hall(223887, brown, 'DONNAN ARENA'),
  hall(214857, brown, 'TIPTON ARENA'),
  hall(227836, brick([140, 90, 66]), 'GRANITE CURLING CLUB'),
  hall(223638, metal([192, 188, 176]), 'SHAMROCK CURLING CLUB', { edge: green }),
  hall(27290, buff, 'CALLINGWOOD ARENA'),
  hall(176323, buff, 'YMCA', { kind: 'bands', floor: 4.6, edge: metal([40, 90, 160]) }),
  hall(15952, metal([150, 152, 150]), 'LEWIS FARMS', {
    kind: 'bands',
    floor: 6,
    share: 0.4,
    glass: glasses.pale,
    edge: wood,
  }),
  under(85759, {
    name: 'Snow Valley Lodge',
    wall: metal([128, 92, 64]),
    roof: metal([64, 92, 76]),
    windows: 'strip',
    head: 3.4,
    entry: { kind: 'gable', w: 7, h: 3.4, t: 'SNOW VALLEY', c: brown },
  }),
];

const fire = (id, wall, n = 3) =>
  tiers(id, {
    kind: 'plain',
    wall,
    edge: slate,
    entry: null,
    build(out, { g, front: [w, long] }) {
      const k = Math.min(n, Math.max(1, Math.floor(long / 5.4)));
      for (let i = 0; i < k; i++) {
        const x = long * 0.5 + (i - (k - 1) / 2) * 5.2;
        flat(w, metal([172, 34, 36]), x - 2, x + 2, g, g + 4, 0.1);
        if (w.lod < 2) flat(w, paint([110, 130, 140]), x - 1.7, x + 1.7, g + 2, g + 2.8, 0.13);
      }
    },
  });

const library = (id, wall, spec = {}) =>
  tiers(id, {
    kind: 'curtain',
    share: 0.82,
    floor: 4,
    glass: glasses.pale,
    wall,
    entry: { kind: 'box', w: 6, h: 3.4, t: 'EPL', letters: 1.6 },
    ...spec,
  });

export const civic = [
  greyNuns,
  tiers(183367, { wall: pink, foot: brick([164, 98, 78]), entry: { kind: 'box', w: 8 } }),
  tiers(183350, { wall: pink, glass: glasses.dark, floor: 3.8, entry: { kind: 'box', w: 8 } }),
  tiers(222620, { kind: 'grid', wall: buff, floor: 3.2, bay: 3.4, entry: { kind: 'porch', w: 9, h: 3.4, deep: 5 } }),
  tiers(211215, {
    name: 'Alberta School for the Deaf',
    wall: cast([196, 162, 116]),
    floor: 4.4,
    share: 0.36,
    up: { kind: 'plain' },
    entry: { kind: 'box', w: 8, t: 'ALBERTA SCHOOL FOR THE DEAF', letters: 0.9 },
  }),
  tiers(248838, {
    name: 'Provincial Archives of Alberta',
    kind: 'plain',
    wall: cast([186, 176, 156]),
    foot: brown,
    edge: slate,
    entry: { kind: 'box', w: 14, h: 5, deep: 3, t: 'PROVINCIAL ARCHIVES OF ALBERTA', letters: 1 },
  }),
  vault(248825, brick([150, 96, 72]), 'DEBNEY ARMOURY', { windows: 'strip', head: 3.2, roof: metal([120, 124, 120]) }),
  vault(47853, metal([196, 198, 194]), 'CENTENNIAL GARAGE', { trim: metal([36, 80, 150]), foot: grey }),
  hall(248916, cast([172, 162, 146]), 'FERRIER GARAGE', { edge: metal([36, 80, 150]) }),
  hall(248849, cast([172, 162, 146]), 'WICKMAN GARAGE', { edge: metal([36, 80, 150]) }),
  tiers(42263, {
    wall: cast([178, 170, 154]),
    glass: glasses.blue,
    share: 0.4,
    floor: 4.6,
    edge: slate,
    entry: { w: 8, t: 'POLICE', letters: 1.5 },
  }),
  tiers(200280, { wall: brown, floor: 4.4, entry: { w: 8, t: 'POLICE', letters: 1.5 } }),
  library(183561, metal([150, 154, 156]), {
    name: 'Mill Woods Library',
    floor: 3.7,
    share: 0.68,
    up: { kind: 'plain', wall: slate },
  }),
  library(203810, metal([86, 90, 94]), {
    stripe: [
      [0.2, [40, 130, 190]],
      [0.4, [130, 70, 150]],
      [0.6, [200, 50, 50]],
      [0.8, [140, 190, 60]],
    ].map(([at, c]) => ({ on: 'news', at: [at], wide: 0.8, c: metal(c) })),
  }),
  library(208673, buff, { kind: 'bands', share: 0.45 }),
  library(52944, slate, { up: { kind: 'curtain' } }),
  library(59401, white, { name: 'Jasper Place Library', floor: 7, share: 0.85, edge: white, edgeHigh: 1.1 }),
  library(252074, brown, { kind: 'bands', share: 0.5 }),
  tiers(227856, { name: 'Prince of Wales Armouries annex', wall: brown, floor: 4.4, entry: { w: 6 } }),
  fire(228127, brown, 4),
  fire(188143, cast([170, 160, 146]), 4),
  fire(262473, brown),
  fire(66070, buff),
  fire(70680, slate),
  fire(27629, brown),
  fire(223470, brown),
  fire(199660, buff),
  tiers(92852, {
    name: 'Providence Renewal Centre',
    kind: 'grid',
    wall: buff,
    floor: 3.4,
    bay: 3,
    entry: { kind: 'porch', w: 6 },
  }),
  tiers(245309, {
    kind: 'grid',
    wall: brick([164, 104, 78]),
    floor: 3.3,
    bay: 3.4,
    entry: { kind: 'porch', w: 8, h: 3.4 },
  }),
  tiers(54687, {
    kind: 'grid',
    wall: buff,
    floor: 3.2,
    bay: 3.4,
    entry: { kind: 'porch', w: 8, h: 3.4, t: 'VILLA CARITAS', letters: 0.9 },
  }),
  tiers(54250, {
    name: 'Misericordia, west tower',
    kind: 'grid',
    wall: beige,
    floor: 3.6,
    bay: 3.2,
    share: 0.42,
    entry: { w: 6 },
  }),
];

export const water = [
  tiers(51774, {
    name: 'E.L. Smith Water Treatment Plant',
    kind: 'plain',
    wall: cast([178, 164, 140]),
    foot: brown,
    edge: metal([96, 74, 58]),
    edgeHigh: 1.6,
    up: { wall: metal([110, 88, 70]) },
    entry: { kind: 'box', w: 8, h: 4, t: 'EPCOR', letters: 1.8 },
  }),
];
