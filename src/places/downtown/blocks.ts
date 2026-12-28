// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { blocks, brick, building, cast, flat, glasses, metal, paint, tan } from './kit.ts';

const white = paint([232, 232, 228]);
const chalk = cast([222, 218, 206]);
const cream = cast([222, 208, 176]);
const sand = cast([198, 180, 146]);
const grey = cast([150, 150, 146]);
const silver = metal([222, 226, 228]);
const steel = metal([186, 192, 196]);
const coal = metal([66, 70, 76]);
const red = brick([146, 66, 50]);
const dark = brick([112, 58, 48]);
const slates = 'roof.shingle';

const lofts = (wall, more = {}) => ({
  kind: 'grid',
  wall,
  glass: glasses.dark,
  bay: 3.2,
  floor: 4,
  share: 0.58,
  pier: 0.42,
  cap: 1.2,
  deep: 0.22,
  ...more,
});
const office = (wall, more = {}) => ({ kind: 'bands', wall, glass: glasses.dark, share: 0.44, floor: 3.8, ...more });
const homes = (wall, more = {}, balc = {}) => ({
  kind: 'grid',
  wall,
  glass: glasses.home,
  frame: silver,
  bay: 3.3,
  floor: 2.85,
  share: 0.52,
  pier: 0.48,
  shop: false,
  balc: { every: 9, wide: 3.6, c: silver, ...balc },
  ...more,
});
const skin = (glass, line, more = {}) => ({
  kind: 'curtain',
  glass,
  line,
  wall: line,
  frame: line,
  share: 0.9,
  bay: 1.7,
  floor: 4,
  ...more,
});
const middle = (ring) => [
  ring.reduce((s, p) => s + p[0], 0) / ring.length,
  ring.reduce((s, p) => s + p[1], 0) / ring.length,
];
const loft = (id, name, wall, sign, on = 'e') =>
  building(id, {
    name,
    ...lofts(wall),
    signs: sign ? [{ t: sign, on, down: 1.6, h: 0.9, ink: [240, 232, 208], letters: 'roman' }] : [],
  });

function hip(out, x0, x1, z0, z1, y, high, cover, flatTop = 0) {
  const [mx, mz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const run = Math.min(x1 - x0, z1 - z0) / 2;
  const [ax, az] = [Math.max(flatTop, (x1 - x0) / 2 - run), Math.max(flatTop, (z1 - z0) / 2 - run)];
  const p = (x, h, z) => [x, h, z];
  const [t, r] = [y + high, out.use(cover)];
  r.face([p(x0, y, z1), p(x1, y, z1), p(mx + ax, t, mz + az), p(mx - ax, t, mz + az)]);
  r.face([p(x1, y, z1), p(x1, y, z0), p(mx + ax, t, mz - az), p(mx + ax, t, mz + az)]);
  r.face([p(x1, y, z0), p(x0, y, z0), p(mx - ax, t, mz - az), p(mx + ax, t, mz - az)]);
  r.face([p(x0, y, z0), p(x0, y, z1), p(mx - ax, t, mz + az), p(mx - ax, t, mz - az)]);
  if (ax && az)
    r.face([p(mx - ax, t, mz + az), p(mx + ax, t, mz + az), p(mx + ax, t, mz - az), p(mx - ax, t, mz - az)]);
}

export const lower = [
  building(232453, {
    name: 'Edmonton City Hall',
    also: [434376],
    drop: [2, 3, 4, 5, 6, 7],
    kind: 'grid',
    wall: cast([214, 206, 190]),
    glass: glasses.blue,
    bay: 3.4,
    floor: 4.6,
    share: 0.6,
    pier: 0.4,
    deep: 0.35,
    cap: 1.4,
    shop: false,
    base: cast([170, 160, 148]),
    signs: [{ t: 'EDMONTON CITY HALL', on: 's', down: 0.8, h: 0.9, ink: [60, 60, 64], letters: 'roman' }],
  }),
  building(241238, {
    kind: 'plain',
    wall: cast([164, 142, 128]),
    shop: false,
    tops: { 0: blocks(241238)[0].foot + 43 },
    over: 16,
    build(out, { main, lod }) {
      const [x, z] = middle(main.ring);
      if (lod === 2) return out.use(steel).box(x, main.top, z, 2.4, 14, 2.4);
      for (const [a, b] of [
        [-1.7, -1.7],
        [1.7, -1.7],
        [1.7, 1.7],
        [-1.7, 1.7],
      ])
        out.use(steel).box(x + a, main.top, z + b, 0.3, 15, 0.3);
      for (let i = 0; i < 6; i++) {
        out.use(steel).box(x, main.top + 2.2 + i * 2.5, z, 3.8, 0.22, 3.8);
        if (i)
          out.use(metal([92, 74, 52])).lathe(
            x,
            main.top + i * 2.5,
            z,
            [
              [0.75, 0],
              [0.5, 0.8],
              [0.2, 1.3],
            ],
            8,
          );
      }
    },
  }),
  building(232617, { ...office(white, { share: 0.5, posts: 7, floor: 4.1 }), mech: chalk, shop: true }),
  building(431484, { ...office(chalk) }),
  building(228578, {
    name: 'Edmonton City Centre',
    ...office(cast([206, 198, 182]), { floor: 6, share: 0.34, glass: glasses.sea, posts: 9 }),
    parts: { 4: { ...office(cast([206, 198, 182]), { floor: 3.4 }) }, 5: { kind: 'plain' } },
    signs: [
      { t: 'City Centre', on: 'n', k: 0, down: 3, h: 2.6, letters: 'grotesk.bold' },
      { t: 'City Centre', on: 's', k: 0, down: 3, h: 2.6, letters: 'grotesk.bold' },
    ],
  }),
  building(228573, {
    name: '102nd Street Centre',
    ...office(cast([202, 190, 168]), { floor: 6, share: 0.4 }),
    signs: [{ t: 'City Centre West', on: 'w', k: 0, h: 1.8 }],
  }),
  building(241251, {
    name: 'City Centre East',
    ...office(cast([196, 188, 172]), { floor: 3.3, share: 0.36, posts: 8 }),
    signs: [{ t: 'City Centre', on: 'e', h: 2.2, k: 0 }],
  }),
  building(228574, {
    name: 'Don Wheaton Family YMCA',
    kind: 'bands',
    wall: metal([124, 132, 138]),
    glass: glasses.pale,
    floor: 5,
    share: 0.5,
    stripe: [{ on: 's', at: [0.14], wide: 13, c: cream }],
    signs: [
      { t: 'YMCA', on: 's', h: 2, ink: [230, 60, 50] },
      { t: 'YMCA', on: 'w', h: 2, ink: [230, 60, 50] },
    ],
  }),
  building(232628, {
    name: 'Downtown Division Station',
    ...office(brick([150, 108, 84]), { share: 0.4, floor: 4.2, deep: 0.35 }),
    shop: false,
    signs: [{ t: 'EDMONTON POLICE SERVICE', on: 's', h: 1.3 }],
  }),
  building(232630, {
    name: 'Edmonton Fire Station 1',
    ...lofts(brick([150, 72, 58])),
    signs: [{ t: 'FIRE STATION 1', on: 's', h: 1.2 }],
  }),
  building(232445, {
    name: 'Downtown Community Arena',
    kind: 'curtain',
    wall: metal([176, 182, 188]),
    line: metal([176, 182, 188]),
    frame: silver,
    glass: glasses.pale,
    share: 0.45,
    floor: 8,
    bay: 2,
    shop: true,
    posts: 6,
    signs: [{ t: 'DOWNTOWN COMMUNITY ARENA', on: 'n', h: 1.6, ink: [40, 50, 70] }],
  }),
  building(232446, {
    name: 'Grand Villa Casino',
    kind: 'bands',
    wall: metal([88, 92, 100]),
    glass: glasses.bronze,
    floor: 6.5,
    share: 0.34,
    shop: true,
    stripe: [{ on: 'e', at: [0.2, 0.8], wide: 5, c: metal([176, 140, 82]) }],
    signs: [{ t: 'GRAND VILLA CASINO', on: 'e', h: 2.4, k: 0, ink: [246, 214, 130] }],
  }),
  building(228822, {
    name: 'Edmonton General',
    kind: 'grid',
    wall: brick([176, 134, 104]),
    glass: glasses.home,
    bay: 2.9,
    floor: 3.7,
    share: 0.5,
    pier: 0.5,
    shop: false,
    drop: [3, 5, 7],
    mech: cream,
    pod: { kind: 'grid', wall: cream, shop: false },
  }),
  building(241205, {
    name: 'Hyatt Place',
    ...skin(glasses.deep, metal([38, 74, 66]), {
      floor: 3,
      wall: metal([38, 74, 66]),
      glass: { tint: [70, 118, 104], mirror: 0.45, room: 'home' },
      share: 0.72,
      bay: 2.4,
      stripe: [{ on: 'ns', at: [0.5], wide: 9, c: white, over: true }],
    }),
    pod: { kind: 'bands', wall: white, shop: true },
    signs: [
      { t: 'HYATT PLACE', on: 'n', k: 0, h: 1.6, ink: [40, 50, 56] },
      { t: 'HYATT PLACE', on: 's', k: 0, h: 1.6, ink: [40, 50, 56] },
    ],
  }),

  building(228559, {
    name: 'McDougall United Church',
    ...lofts(brick([158, 66, 46]), { bay: 4.4, floor: 6, share: 0.66, pier: 0.55, shop: false }),
    drop: [2],
    build(out, { lod, floor }) {
      for (const [z, top] of [
        [505.5, 21.5],
        [529.5, 26],
      ]) {
        const r = [
          [-166, z - 3.4],
          [-166, z + 3.4],
          [-159.2, z + 3.4],
          [-159.2, z - 3.4],
        ];
        sides(out, r, (w, long) => {
          w.use(brick([158, 66, 46])).wall(0, long, floor - 1, floor + top, []);
          for (const y of [top - 1, top - 6]) flat(w, cream, 0, long, floor + y, floor + y + 0.5, 0.15);
          if (lod < 2) flat(w, coal, long / 2 - 0.8, long / 2 + 0.8, floor + top - 5, floor + top - 1.6, 0.04);
        });
        roof(out.use(cream), r, floor + top, { parapet: 0.5 });
      }
    },
  }),
  building(228551, {
    name: 'All Saints Anglican Cathedral',
    ...lofts(brick([116, 76, 66]), { floor: 9, bay: 5, share: 0.5, pier: 0.7, shop: false }),
  }),
  building(228866, {
    name: 'St. Joachim Church',
    ...lofts(brick([152, 76, 58]), { floor: 7, bay: 4.6, share: 0.6, pier: 0.7, shop: false }),
    build(out, { floor, list }) {
      const [x, z] = middle(list.at(-1).ring);
      out.use(brick([152, 76, 58])).box(x, floor, z, 5, 17, 5, ['bottom']);
      out.use({ surface: 'roof.slate', tint: [150, 160, 160], wear: 0.2 }).spire(x, floor + 17, z, 5.4, 5.4, 13, 8);
    },
    over: 18,
  }),
  building(232504, {
    name: 'Croatian Catholic Church',
    ...lofts(cream, { floor: 6, bay: 4, share: 0.5, pier: 0.7, shop: false }),
  }),
  building(241177, { ...lofts(cream, { floor: 7, bay: 3.6, share: 0.55, pier: 0.7, shop: false }) }),
  building(232719, {
    kind: 'plain',
    wall: paint([226, 190, 96]),
    shop: false,
    build(out, { floor, main }) {
      const xs = main.ring.map((p) => p[0]),
        zs = main.ring.map((p) => p[1]);
      hip(
        out,
        Math.min(...xs) - 1,
        Math.max(...xs) + 1,
        Math.min(...zs) - 1,
        Math.max(...zs) + 1,
        main.top - 0.4,
        3.4,
        paint([176, 60, 40]),
      );
    },
    over: 4,
  }),

  loft(228593, 'Horne & Pitfield Building', red, 'HORNE & PITFIELD', 'w'),
  loft(232350, 'Mercer Warehouse', brick([152, 78, 56]), 'JOHN B. MERCER', 'w'),
  loft(228596, 'COBOGO Lofts', tan([176, 146, 108])),
  loft(228600, 'Phillips Lofts', red, 'PHILLIPS', 'w'),
  loft(228602, 'McKenney Building', dark, 'McKENNEY', 'w'),
  loft(228607, 'Metals Building', brick([176, 92, 80]), 'METALS LIMITED', 'e'),
  loft(228537, 'MacKenzie Building', tan([180, 148, 110])),
  loft(228536, 'Great Western Saddlery', brick([150, 70, 52]), 'GREAT WESTERN SADDLERY', 'w'),
  loft(228535, 'Armstrong Block', dark, 'ARMSTRONG BLOCK', 'n'),
  loft(228538, 'Morris Lofts', brick([158, 82, 62])),
  loft(228599, 'Beaver House', brick([164, 88, 66]), 'BEAVER HOUSE', 'e'),
  loft(228604, 'Revillon Boardwalk', brick([140, 66, 52]), 'BOARDWALK', 's'),
  loft(228615, 'Excelsior Lofts', brick([152, 78, 58])),
  building(232345, { name: 'Fifth Street Lofts', ...office(tan([214, 190, 130]), { share: 0.42, floor: 4 }) }),
  loft(232341, 'Jefferson Lofts', brick([160, 88, 64])),
  loft(232344, 'The Manhattan', brick([146, 72, 56])),
  loft(228639, 'Knoll Building', tan([186, 160, 124])),
  loft(232329, 'The Dorchester', brick([140, 62, 48])),
  loft(232444, 'A. MacDonald Building', brick([142, 66, 50]), 'A. MACDONALD CO.', 's'),
  loft(228550, "Freemasons' Hall", brick([128, 62, 50]), 'FREEMASONS HALL', 'w'),
  loft(228556, 'The Starlite Room', brick([150, 84, 64])),
  building(228613, { name: 'Revillon Parkade', ...office(grey, { floor: 3, share: 0.4 }) }),
  building(228608, { name: 'Coast parking', ...office(chalk, { floor: 3, share: 0.3 }) }),
  building(228632, { ...office(cast([190, 176, 150]), { share: 0.4 }) }),
  building(232348, { name: 'Telus Main Wire Centre', ...office(grey, { share: 0.2 }), shop: false, blank: 'e' }),
  building(232346, { ...homes(cast([124, 114, 102])) }),
  building(232358, { ...homes(cast([124, 114, 102])) }),

  building(241201, {
    name: 'Gibson Block',
    ...lofts(brick([148, 74, 56]), { cap: 1.6, capLook: cream, bay: 2.4 }),
    signs: [{ t: 'GIBSON BLOCK', on: 's', h: 0.9, down: 0.9, ink: [60, 40, 34], letters: 'roman' }],
  }),
  building(241230, { name: 'Goodridge Block', ...lofts(brick([146, 68, 52]), { capLook: cream }) }),
  building(241194, {
    name: 'Brighton Block',
    ...lofts(brick([150, 76, 58])),
    signs: [{ t: 'BRIGHTON BLOCK', on: 's', h: 0.8, down: 0.8, ink: [240, 232, 208], letters: 'roman' }],
  }),
  building(241193, { name: 'Lodge Hotel', ...lofts(brick([156, 84, 62]), { capLook: cream }) }),
  building(241208, { name: "Chinese Elders' Mansion", ...homes(brick([112, 72, 60]), { cap: 3 }), mech: dark }),
  building(232654, {
    name: 'Chinatown Care Centre',
    ...homes(tan([190, 160, 122]), { cap: 1.6, capLook: metal([44, 112, 84]) }, { every: 12 }),
  }),
  building(232526, { name: 'Hull Block', ...lofts(brick([146, 70, 54]), { capLook: cream }) }),
  building(232571, {
    name: 'Ambrose Place',
    ...homes(paint([198, 120, 60]), { stripe: [{ on: 'nsew', at: [0.25, 0.75], wide: 3, c: coal }] }),
  }),
  building(232460, { name: 'Immigration Hall', ...lofts(brick([136, 66, 52])) }),
  building(241169, {
    ...homes(brick([176, 102, 76]), { cap: 1 }, { every: 6, wide: 3.2, c: cream }),
    mech: brick([176, 102, 76]),
  }),
  building(232720, { name: 'Pioneer Place', ...homes(brick([160, 98, 70]), {}, { on: 'ns' }), mech: cream }),
  building(232698, { ...homes(tan([190, 158, 120])) }),
  building(232753, { ...homes(brick([150, 102, 84])) }),
  building(232807, { name: 'Renaissance Tower', ...homes(cream) }),
  building(232636, {
    name: 'Melcor YMCA Village',
    ...homes(cast([200, 188, 160]), { stripe: [{ on: 'nsew', at: [0.3, 0.7], wide: 4, c: red }] }),
  }),
  building(241172, { name: 'Grierson Centre', ...lofts(tan([184, 156, 118])), shop: false }),
  building(241175, { ...homes(cream) }),
  building(241182, { ...homes(cream) }),
  building(241155, { ...homes(brick([168, 82, 66])) }),
  building(239443, { ...homes(tan([180, 150, 116])) }),
  building(239435, {
    name: 'Viewpoint',
    ...homes(
      tan([186, 152, 98]),
      { stripe: [{ on: 'nsew', at: [0.35], wide: 1.6, c: brick([120, 56, 46]) }] },
      { every: 6 },
    ),
    mech: grey,
  }),

  building(241295, { ...homes(cream) }),
  building(241290, { ...office(coal, { glass: glasses.grey, share: 0.6 }) }),
  building(241300, {
    name: 'CKUA',
    also: [241304],
    ...lofts(brick([128, 92, 72]), {
      glass: { tint: [170, 150, 206], mirror: 0.4, room: 'office' },
      bay: 5.4,
      share: 0.66,
      pier: 0.36,
      floor: 4.6,
    }),
    signs: [{ t: 'CKUA', on: 'e', h: 1.6, ink: [226, 60, 50] }],
    over: 8,
    build(out, { floor }) {
      const [x, z] = [275, 271];
      const wall = brick([128, 92, 72]);
      out.use(wall).box(x, floor - 1, z, 6, 21, 6, ['bottom']);
      hip(out, x - 3, x + 3, z - 3, z + 3, floor + 20, 4, metal([214, 150, 158]));
      if (out.lod < 2)
        for (const yaw of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
          const w = out.at(x, 0, z, yaw);
          w.use(metal([214, 150, 158])).face([
            [-2, floor + 14.6, 3.05],
            [2, floor + 14.6, 3.05],
            [2, floor + 19, 3.05],
            [-2, floor + 19, 3.05],
          ]);
          w.clock(0, floor + 16.8, 3.1, 1.4);
          w.use(coal).face([
            [-2, floor + 5, 3.05],
            [2, floor + 5, 3.05],
            [2, floor + 13, 3.05],
            [-2, floor + 13, 3.05],
          ]);
        }
    },
  }),
  building(241283, {
    name: 'belairdirect',
    kind: 'ribs',
    wall: metal([190, 160, 96]),
    glass: glasses.deep,
    panel: coal,
    bay: 1.6,
    pier: 0.14,
    floor: 3.8,
    share: 0.72,
    cap: 1,
    capLook: chalk,
    mech: chalk,
  }),
  building(241276, { ...office(cast([176, 146, 124]), { blank: 'n' }) }),
  building(241253, {
    name: 'National Bank',
    ...lofts(cast([190, 178, 158])),
    signs: [{ t: 'NATIONAL BANK', on: 'e', h: 1.2, ink: [200, 40, 40] }],
  }),
  building(241282, { ...office(grey, { floor: 3, share: 0.36 }) }),
  building(241250, { name: 'Williams Hall', ...lofts(cast([198, 180, 148])) }),
  building(228585, { name: 'The Annex', ...skin(glasses.pale, silver), shop: true }),
  building(228582, {
    name: 'Joey',
    ...skin(glasses.bronze, coal),
    shop: true,
    signs: [{ t: 'JOEY', on: 'n', h: 1.8, ink: [240, 240, 240] }],
  }),
  building(228562, { ...office(cast([120, 104, 92])) }),
  building(228561, { ...office(cast([128, 96, 80]), { share: 0.4 }) }),
  building(228557, { ...office(grey, { floor: 3, share: 0.36 }) }),
  building(228548, { ...office(cast([206, 194, 164]), { share: 0.3, blank: 's' }) }),
  building(228519, {
    name: 'Holiday Inn Express',
    ...office(cast([226, 218, 194]), {
      floor: 2.9,
      share: 0.36,
      stripe: [{ on: 'nsew', at: [0.04], wide: 2, c: grey }],
    }),
    signs: [{ t: 'Holiday Inn Express', on: 'w', h: 1.6, ink: [30, 120, 70] }],
  }),
  building(228517, { name: 'Comfort Inn', ...office(coal, { floor: 3, share: 0.42 }) }),
  building(228509, {
    ...homes(cast([228, 218, 180]), { cap: 1.4, capLook: paint([128, 164, 134]), stripe: [] }),
    mech: cream,
  }),
  building(228521, { ...office(chalk) }),
  building(228507, { name: 'Archives and Museum', ...lofts(brick([148, 78, 60])), shop: false }),
  building(228286, { ...lofts(brick([150, 92, 74])), shop: false }),
  building(228276, { ...homes(cast([178, 168, 150]), {}, { c: white }) }),
  building(228279, { ...office(cast([184, 178, 164]), { share: 0.3 }), shop: false }),
  building(228296, { ...homes(brick([160, 100, 80])) }),
  building(228471, { ...homes(cast([206, 188, 148])) }),
  building(228682, {
    name: 'Peace Hills Insurance',
    ...office(brick([164, 92, 74]), { share: 0.44, glass: glasses.bronze }),
    signs: [{ t: 'PEACE HILLS INSURANCE', on: 'e', k: 0, h: 1.4, down: 1.4 }],
  }),
  building(228684, { ...office(cast([176, 156, 134]), { blank: 's', share: 0.4 }) }),
  building(228650, {
    name: 'Jasper Block',
    ...office(cast([214, 192, 150]), { share: 0.5, glass: glasses.grey, bay: 2.4 }),
  }),

  building(228784, {
    name: 'Stantec Centre',
    drop: [1, 2, 3],
    ...office(cast([200, 180, 140]), { share: 0.42 }),
    signs: [{ t: 'Stantec', on: 's', h: 1.8, ink: [210, 110, 40] }],
  }),
  building(228835, {
    ...homes(brick([140, 78, 62]), {}, { every: 7, wide: 6, c: coal }),
    pod: { kind: 'bands', wall: grey, shop: true },
  }),
  building(228837, {
    name: 'Canterra Suites',
    ...lofts(brick([158, 70, 54]), { floor: 3, glass: glasses.home }),
    signs: [{ t: 'Canterra Suites Hotel', on: 'e', h: 1.2, ink: [226, 60, 50] }],
  }),
  building(228831, {
    kind: 'grid',
    wall: cast([176, 158, 130]),
    glass: glasses.dark,
    bay: 3.6,
    floor: 3,
    share: 0.66,
    pier: 0.14,
    deep: 0.9,
    cap: 1.5,
    shop: true,
    band: paint([128, 40, 60]),
  }),
  building(228868, { ...homes(cast([206, 190, 160])) }),
  building(228909, { ...homes(brick([164, 106, 82])) }),
  building(228911, { ...homes(cast([170, 160, 146])) }),
  building(228927, { ...homes(cast([204, 188, 156])) }),
  building(228937, { ...office(cast([216, 200, 162]), { floor: 2.9 }), shop: false }),
  building(228939, { ...homes(cast([196, 190, 174])) }),
  building(228944, { ...homes(brick([150, 86, 66])) }),
  building(228718, {
    name: 'Railtown on the Park',
    ...homes(cast([204, 180, 140]), { stripe: [{ on: 'nsew', at: [0.5], wide: 4, c: brick([170, 74, 60]) }] }),
  }),
  building(228755, {
    name: 'Alta Vista South',
    ...homes(
      cast([212, 184, 140]),
      { stripe: [{ on: 'nsew', at: [0.3, 0.7], wide: 2.6, c: brick([180, 72, 58]) }] },
      { c: coal },
    ),
    mech: cast([200, 176, 140]),
  }),
  building(228756, {
    name: 'Alta Vista North',
    ...homes(
      cast([212, 192, 154]),
      { stripe: [{ on: 'nsew', at: [0.35, 0.65], wide: 2, c: brick([180, 82, 66]) }] },
      { c: coal },
    ),
    mech: cast([200, 176, 140]),
  }),
  building(228758, {
    name: 'The Venetian',
    ...homes(cast([226, 206, 160]), { capLook: brick([176, 92, 66]), cap: 1.6 }),
  }),
  building(228759, { name: 'The Imperial', ...homes(cast([216, 190, 176]), {}, { c: glassy(glasses.pale) }) }),
  building(228763, { ...homes(coal, { glass: glasses.pale }) }),
  building(228736, { ...homes(brick([152, 70, 60]), { mech: { surface: slates, tint: [90, 90, 94] } }) }),
  building(228737, { ...homes(brick([152, 70, 60])) }),
  building(228833, { ...homes(brick([152, 70, 60])) }),
  building(229271, { ...homes(cast([198, 184, 156])) }),
  building(229342, {
    ...homes(cast([190, 172, 142]), { stripe: [{ on: 'nsew', at: [0.4], wide: 4, c: brick([150, 68, 54]) }] }),
  }),
  building(232274, { ...homes(tan([188, 160, 122])) }),
  building(232470, { name: 'Hope Mission Centre', ...lofts(brick([158, 92, 72])) }),
  building(232333, { ...skin(glasses.pale, coal, { cap: 5, capLook: coal }), shop: true }),
];

function glassy(glass) {
  return { surface: 'paint.gloss', tint: glass.tint, wear: 0.05 };
}
