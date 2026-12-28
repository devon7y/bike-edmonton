// @ts-nocheck
import {
  beige,
  brick,
  brown,
  buff,
  cast,
  flat,
  glasses,
  gold,
  green,
  metal,
  paint,
  shingle,
  side,
  slate,
  tops,
  under,
  white,
} from './kit.ts';

const clinker = brick([134, 82, 66]);
const stone = cast([212, 204, 184]);
const pale = paint([224, 218, 202]);
const copper = metal([104, 150, 130]);
const cedar = metal([116, 84, 62]);

const basil = under(215738, {
  name: 'St. Basil Ukrainian Catholic Church',
  wall: brick([164, 94, 74]),
  roof: 'roof.gravel',
  trim: null,
  windows: 'none',
  tops: { 0: ['none'] },
  over: 4,
  entry: { kind: 'box', w: 9, h: 4, deep: 1, c: stone },
  build(out, { g, x, z, ring, lod }) {
    ring.forEach((_, i) => {
      const [w, long] = side(out, ring, i);
      w.use(stone).box(long / 2, g + 12.2, 0, long + 0.6, 1.9, 1.6);
      const n = Math.max(1, Math.round(long / 6));
      for (let k = 0; k <= n; k++)
        w.use(stone).box((long * k) / n, g - 1, 0.5, 0.8, 13.4, 1.4, ['top', 'bottom', 'back']);
      if (lod < 2) {
        w.use(stone).box(long / 2, g + 4, 0.3, long, 0.6, 0.6, ['back']);
        for (let k = 0; k < n; k++)
          if (k % 2)
            flat(w, paint([70, 86, 98]), (long * (k + 0.32)) / n, (long * (k + 0.68)) / n, g + 5, g + 11, 0.06);
      }
    });
    out.use(brick([164, 94, 74])).lathe(
      x + 4,
      g + 14,
      z,
      [
        [8.4, 0],
        [8.4, 2.6],
        [8.6, 2.8],
      ],
      lod === 2 ? 12 : 24,
    );
    out.use(gold).dome(x + 4, g + 16.8, z, 8.6, 11, { sides: lod === 2 ? 12 : 24, ribs: lod ? 0 : 12 });
    tops.cross(out, x + 4, z, g + 27.6, g + 32.5, 0, gold);
  },
});

const trinity = under(220560, {
  name: 'Holy Trinity Anglican Church',
  wall: clinker,
  roof: shingle,
  trim: stone,
  foot: stone,
  tall: 4.5,
  tops: { 0: ['none'] },
  build(out, { g, x, z, lod }) {
    const [tx, tz] = [x - 17.4, z - 11.2];
    out.use(clinker).box(tx, g, tz, 6.6, 17.2, 6.6, ['bottom']);
    for (let i = 0; i < 4; i++) {
      const w = out.at(tx, 0, tz, (i * Math.PI) / 2);
      if (lod < 2) {
        for (const s of [-1, 1]) w.use(stone).box(s * 3.3, g, 3.3, 1.1, 9, 1.1, ['bottom']);
        flat(w, stone, -1.3, 1.3, g + 11, g + 15, 3.35);
        flat(w, paint([78, 66, 58]), -1, 1, g + 11.3, g + 14.7, 3.4);
        flat(w, paint([84, 98, 108]), -0.9, 0.9, g + 4, g + 8.4, 3.4);
      }
      for (const k of [-2.7, -0.9, 0.9, 2.7]) w.use(clinker).box(k, g + 17.2, 3, 1, 1.1, 0.6, ['bottom']);
    }
  },
});

const temple = under(80984, {
  name: 'Edmonton Alberta Temple',
  wall: white,
  roof: white,
  trim: null,
  windows: 'tall',
  bay: 5,
  tall: 5,
  tops: { 0: ['none'] },
  over: 16,
  entry: { kind: 'box', w: 8, h: 3.6, deep: 4, c: white, glass: glasses.dark },
  build(out, { g, x, z }) {
    for (const [r, a, b] of [
      [4.2, 7, 11],
      [3.2, 11, 13.6],
      [2.2, 13.6, 22],
      [1.7, 22, 24],
    ])
      out.use(white).box(x, g + a, z - 6.2, r * 2, b - a, r * 2, ['bottom']);
    out.use(gold).lathe(
      x,
      g + 24,
      z - 6.2,
      [
        [0.7, 0],
        [0.35, 0.8],
        [0.5, 1.8],
        [0.25, 3],
        [0, 3.4],
      ],
      8,
    );
  },
});

const church = (id, wall = buff, spec = {}) => under(id, { wall, ...spec });
const spire = (c = shingle, w = white) => ({ tops: { 0: ['spire', c, w] } });
const cross = (c = white) => ({ tops: { 0: ['cross', c] } });
const tower = (c, t = stone) => ({ tops: { 0: ['tower', c, t], 1: ['tower', c, t] } });

export const worship = [
  basil,
  trinity,
  temple,
  church(228076, brick([168, 82, 62]), {
    name: 'Knox Evangelical Free Church',
    trim: stone,
    foot: stone,
    ...tower(brick([168, 82, 62])),
  }),
  church(217196, brown, { name: 'Strathcona Baptist Church', tall: 7, bay: 3, trim: white }),
  church(216908, brown, { name: "St. Anthony's Church", roof: 'roof.gravel', trim: slate, ...tower(brown, slate) }),
  church(193802, white, {
    roof: metal([196, 192, 184]),
    tops: { 0: ['dome', gold, white] },
    entry: { kind: 'arch', w: 7, h: 3.6, c: white },
  }),
  church(199341, white, {
    roof: 'roof.gravel',
    tops: { 0: ['dome', white, white] },
    entry: { kind: 'arch', w: 7, h: 3.6, c: white },
  }),
  church(226609, cast([222, 206, 176]), {
    name: 'Hindu Society of Alberta',
    roof: 'roof.gravel',
    top: ['sikhara', cast([224, 206, 170])],
    entry: { kind: 'arch', w: 5, h: 3.2, c: cast([200, 140, 90]) },
  }),
  church(176101, cast([216, 200, 170]), { roof: 'roof.gravel', top: ['sikhara', cast([222, 200, 160])], taller: 3 }),
  church(226535, cast([214, 190, 150])),
  church(180904, cast([214, 196, 164]), {
    name: 'Masjid Al Fatima',
    roof: 'roof.gravel',
    tops: { 0: ['dome', copper, white], 1: ['minaret', copper, cast([214, 196, 164])] },
    entry: { kind: 'arch', w: 6, h: 3.4, c: white },
  }),
  church(227838, buff, { entry: { kind: 'arch', w: 4, h: 3, c: green } }),
  church(245632, white, {
    name: 'Markaz-Ul-Islam',
    roof: 'roof.gravel',
    top: ['minaret', green, white],
    taller: 4,
    entry: { kind: 'arch', w: 5, h: 3.2, c: green },
  }),
  church(201989, buff, { entry: { kind: 'arch', w: 4, h: 3, c: copper } }),
  church(200426, cast([222, 186, 116]), {
    name: 'Phat Quang Temple',
    roof: metal([164, 72, 48]),
    entry: { kind: 'porch', w: 8, h: 3.4, c: metal([170, 48, 40]) },
  }),
  church(52405, white, {
    name: "St. Anthony's Ukrainian Orthodox Church",
    roof: metal([90, 110, 118]),
    tops: { 0: ['onion', gold, white] },
  }),
  church(185322, cast([216, 200, 168]), {
    name: 'St. Mary & St. Mark Coptic Church',
    roof: 'roof.gravel',
    tops: { 0: ['tower', cast([216, 200, 168]), white], 1: ['dome', copper, white] },
  }),
  church(215737, buff),
  church(66133, brick([176, 128, 94]), { name: 'St. Thomas More Church', roof: metal([98, 108, 110]), tall: 5 }),
  church(199544, cast([204, 190, 162]), { name: 'Corpus Christi Church', roof: metal([104, 110, 114]), tall: 6 }),
  church(6807, brown),
  church(182255, brown, tower(brown)),
  church(210925, buff, spire(cedar, buff)),
  church(82883),
  church(220681, brown),
  church(251734, white),
  church(211786, buff),
  church(222091, white),
  church(245315, buff, { roof: cedar }),
  church(254324, brick([176, 128, 94]), spire(copper, white)),
  church(184656, cast([200, 190, 170]), { roof: metal([130, 134, 134]), windows: 'strip', head: 3.4 }),
  church(24835, beige, { windows: 'strip', head: 3.4 }),
  church(262655, buff, { roof: metal([124, 116, 104]), ...cross() }),
  church(178345, buff, { windows: 'strip', head: 3.4 }),
  church(164156, brick([170, 122, 92]), { roof: cedar, ...spire(cedar, white) }),
  church(172098, beige, { windows: 'strip' }),
  church(204944, buff, { roof: metal([80, 100, 96]) }),
  church(182972, buff),
  church(178340, beige),
  church(213743, brown, spire(copper, white)),
  church(93120, buff, cross()),
  church(227103, brown, { roof: cedar }),
  church(226950, brown, { roof: cedar }),
  church(225058, beige, { windows: 'strip' }),
  church(258385, brown, { roof: cedar }),
  church(74608, buff, cross()),
  church(63678, buff, { roof: cedar }),
  church(176410, brown, { roof: cedar }),
  church(186829),
  church(207092, brown),
  church(199078, brown),
  church(188153, buff),
  church(174634, buff),
  church(46722, beige),
  church(263191, buff, { roof: cedar, ...cross() }),
  church(247786, brown),
  church(201509, brown, cross()),
  church(182164, brown, { roof: cedar }),
  church(245580, brown),
  church(198192, brown, { roof: cedar }),
  church(191539, white, { ...tower(white, slate), roof: slate }),
  church(64073, buff, { roof: cedar }),
  church(179656, brown),
  church(212890, buff),
  church(92113, brown, { roof: cedar }),
  church(91944, buff),
  church(211410, buff),
  church(210641, buff),
  church(89975, buff),
  church(86603, brown),
  church(252096, brick([138, 92, 66]), {
    roof: 'roof.gravel',
    trim: cast([190, 176, 150]),
    tops: { 0: ['none'] },
    over: 12,
    build(out, { g, x, z }) {
      out.use(brick([138, 92, 66])).box(x + 14.9, g, z + 12.9, 2.2, 20, 1.2, ['bottom']);
      out.use(brick([138, 92, 66])).box(x + 16, g, z + 14, 1.2, 18, 2.2, ['bottom']);
    },
  }),
  church(196105, brick([164, 110, 82]), { tops: { 0: ['spire', white, white] }, taller: 5 }),
  church(80983, brick([164, 110, 82])),
  church(55958, cast([210, 196, 168]), {
    name: 'Beth Israel Synagogue',
    roof: 'roof.gravel',
    entry: { kind: 'box', w: 6, h: 3.4 },
  }),
  church(220220, buff),
  church(83250, buff),
  church(255356, buff, { roof: metal([120, 126, 128]) }),
  church(252055, brown, { roof: cedar }),
  church(254393, brown, spire(copper, white)),
  church(23569, buff, cross()),
  church(222039, brown),
  church(5047, buff, { roof: cedar }),
  church(224003, buff),
  church(215093, buff),
  church(225283, white),
  church(221916, brown),
  church(223488, brown, tower(brown)),
  church(62686, buff, tower(brown)),
  church(24815, buff, { roof: cedar }),
  church(256773, buff),
  church(217092, white),
  church(223645, white, spire(shingle, white)),
  church(222492, white),
  church(221874, brick([150, 78, 60])),
  church(254331, white),
  church(87479, buff),
  church(223274, buff, { windows: 'strip' }),
  church(224566, white, spire(shingle, white)),
];
