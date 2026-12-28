// @ts-nocheck
import {
  beige,
  brick,
  brown,
  buff,
  cast,
  glasses,
  grey,
  longest,
  metal,
  shingle,
  side,
  slate,
  tiers,
  under,
  white,
} from './kit.ts';

const school = (id, wall, t, spec = {}) =>
  tiers(id, {
    wall,
    floor: 4,
    share: 0.4,
    bay: 1.6,
    frame: white,
    edge: slate,
    edgeHigh: 0.5,
    up: { kind: 'plain', ...spec.gym },
    entry: { kind: 'box', w: 8, h: 3.6, deep: 2.5, t, letters: 1 },
    ...spec,
  });
const fresh = (id, colour, t) =>
  school(id, cast([198, 194, 184]), t, {
    frame: slate,
    base: grey,
    share: 0.46,
    stripe: [{ on: 'news', at: [0.3], wide: 3, c: metal(colour) }],
    gym: { wall: metal([128, 132, 134]) },
    entry: { kind: 'box', w: 10, h: 4.4, deep: 3, c: metal(colour), t, letters: 0.9 },
  });

const strathcona = school(217343, brick([150, 100, 74]), 'STRATHCONA', {
  name: 'Strathcona High School',
  floor: 3.4,
  share: 0.5,
  edge: white,
});
const oldScona = under(216960, {
  name: 'Old Scona Academic',
  wall: brick([158, 88, 64]),
  roof: 'roof.gravel',
  trim: cast([214, 204, 182]),
  windows: 'floors',
  floor: 4,
  share: 0.55,
  kind: 'grid',
  bay: 3.2,
  frame: white,
  foot: cast([188, 180, 162]),
  entry: { on: 's', kind: 'arch', w: 5, h: 3, deep: 1, c: cast([214, 204, 182]) },
  build(out, { g, ring }) {
    for (const way of ['s', 'n']) {
      const [w, long] = side(out, ring, longest(ring, way));
      w.use(brick([158, 88, 64])).box(long / 2, g + 12, -0.6, 9, 4.6, 1.5, ['bottom']);
      w.use(cast([214, 204, 182])).box(long / 2, g + 16.4, -0.6, 9.5, 0.5, 1.8);
      if (w.lod < 2 && way === 's')
        w.sign(long / 2, g + 14.6, 0.2, 7, 0.7, {
          text: 'HIGH SCHOOL',
          ink: [90, 60, 48],
          board: null,
          letters: 'grotesk.bold',
        });
    }
  },
});
const queenAlexandra = under(217068, {
  name: 'Queen Alexandra School',
  wall: brick([160, 86, 62]),
  roof: shingle,
  trim: cast([210, 200, 178]),
  windows: 'floors',
  kind: 'grid',
  bay: 3,
  floor: 4,
  share: 0.55,
  frame: white,
  foot: cast([186, 178, 160]),
  over: 6,
  entry: { on: 's', kind: 'arch', w: 4, h: 3, deep: 1.4, c: cast([210, 200, 178]) },
  build(out, { g, x, z }) {
    const at = out.at(x - 5.4, 0, z + 10.5);
    at.use(brick([160, 86, 62])).box(0, g, 0, 5.4, 18, 5.4, ['bottom']);
    for (const [a, b] of [
      [-2.2, -2.2],
      [2.2, -2.2],
      [-2.2, 2.2],
      [2.2, 2.2],
    ])
      at.use(cast([210, 200, 178])).box(a, g + 18, b, 0.7, 2.8, 0.7, ['bottom', 'top']);
    at.use(shingle).spire(0, g + 20.8, 0, 6.8, 6.8, 4.2);
  },
});
const page = under(183678, {
  name: 'J. Percy Page High School',
  wall: cast([206, 190, 168]),
  roof: metal([128, 136, 140]),
  trim: metal([150, 48, 48]),
  windows: 'strip',
  head: 3.2,
  glass: glasses.blue,
  entry: {
    kind: 'gable',
    w: 15,
    h: 8,
    deep: 3,
    c: metal([150, 48, 48]),
    frame: metal([150, 48, 48]),
    glass: glasses.blue,
    t: 'J. PERCY PAGE',
    y: 9.4,
    tz: 3.2,
    letters: 1,
  },
});

export const schools = [
  strathcona,
  oldScona,
  queenAlexandra,
  page,
  school(206432, brown, 'HARRY AINLAY', {
    name: 'Harry Ainlay High School',
    entry: { on: 'e', kind: 'box', w: 14, h: 4.6, deep: 4, t: 'HARRY AINLAY', letters: 1.4 },
  }),
  school(206371, buff, 'LOUIS ST. LAURENT', { name: 'Louis St. Laurent High School' }),
  school(248765, brown, 'W. P. WAGNER', { name: 'W. P. Wagner School', floor: 4.4 }),
  school(252076, brick([168, 116, 86]), 'VIMY RIDGE ACADEMY'),
  fresh(70386, [190, 60, 50], 'DR. ANNE ANDERSON'),
  school(67035, brick([140, 88, 68]), 'LILLIAN OSBORNE', { gym: { wall: metal([140, 144, 146]) } }),
  school(27286, brown, 'ST. OSCAR ROMERO'),
  school(54834, brown, 'JASPER PLACE', {
    name: 'Jasper Place High School',
    parts: { 4: { kind: 'plain', wall: cast([170, 160, 144]) } },
  }),
  school(183607, brick([166, 122, 90]), 'HOLY TRINITY'),
  school(243234, brick([152, 96, 72]), 'CAMPUS SAINT-JEAN', {
    name: 'Campus Saint-Jean, Pavillon McMahon',
    floor: 3.5,
    gym: { kind: 'grid', wall: brick([152, 96, 72]) },
  }),
  school(245297, brick([152, 96, 72]), undefined, { gym: { kind: 'grid' } }),
  school(245296, brick([152, 96, 72]), undefined, { kind: 'grid', floor: 2.9, bay: 3.4 }),
  school(245292, cast([198, 180, 150]), 'LA CITÉ FRANCOPHONE', {
    name: 'La Cité francophone',
    kind: 'curtain',
    share: 0.7,
    glass: glasses.sea,
    gym: { kind: 'grid', wall: brick([150, 90, 66]), floor: 3.6 },
  }),
  school(243556, buff, 'MAURICE-LAVALLÉE'),
  school(220329, buff, 'J. H. PICARD'),
  school(260880, cast([198, 190, 172]), "THE KING'S UNIVERSITY", {
    name: "The King's University",
    gym: { kind: 'bands' },
    parts: { 4: { kind: 'bands', wall: metal([126, 156, 160]), floor: 3.4 } },
  }),
  tiers(260879, { kind: 'plain', wall: beige, foot: grey, edge: slate }),
  tiers(260883, { kind: 'plain', wall: beige, foot: grey, edge: slate }),
  school(92634, brown, 'TAYLOR'),
  school(227500, brown, 'GARNEAU', { name: 'Garneau School', gym: { kind: 'bands' } }),
  school(242148, brown, 'KING EDWARD'),
  school(242183, brick([158, 88, 64]), undefined, { name: 'Academy at King Edward', gym: { kind: 'grid' } }),
  school(218405, buff, 'ALLENDALE'),
  school(245293, brick([158, 88, 64]), 'RUTHERFORD', { gym: { kind: 'grid' } }),
  school(219882, buff, 'HAZELDEAN'),
  school(250446, buff, 'AVONMORE'),
  school(251717, buff, 'DONNAN'),
  school(88975, brown, 'McKERNAN', { gym: { kind: 'bands' } }),
  ...[
    [257267, 'KENILWORTH'],
    [211034, 'AVALON'],
    [211033, 'LENDRUM'],
    [81472, 'RIVERBEND'],
    [92629],
    [92653, 'ST. TERESA'],
    [181188, 'TIPASKAN'],
    [197808, 'POLLARD MEADOWS'],
    [202195, 'BISSET'],
    [200453, 'KATE CHEGWIN'],
    [201852, 'MARY HANLEY'],
    [260138, 'ST. BRENDAN'],
    [88402, 'WINDSOR PARK'],
    [60598, 'LYNNWOOD'],
    [52342, 'TALMUD TORAH'],
    [79502],
    [74721],
  ].map(([id, t], i) => school(id, [brown, buff, brick([164, 112, 82])][i % 3], t)),
  ...[
    [355491, [60, 110, 150], 'THELMA CHALIFOUX'],
    [195188, [70, 140, 90], 'SVEND HANSEN'],
    [71270, [200, 120, 40], 'JOHNNY BRIGHT'],
    [71354, [60, 130, 170], 'DR. LILA FAHLMAN'],
    [358269, [160, 60, 50], 'A. BLAIR McPHERSON'],
    [173780, [70, 120, 160], 'SHAUNA MAY SENECA'],
    [170085, [190, 90, 50], 'JAN REIMER'],
    [204951, [150, 70, 60], 'ELDER DR. FRANCIS WHISKEYJACK'],
    [167134, [40, 100, 150]],
    [48960, [200, 130, 40], 'DONALD R. GETTY'],
    [69965, [90, 140, 70]],
    [42120, [40, 90, 150], 'CONSTABLE DANIEL WOODALL'],
    [42337, [150, 50, 60], 'ST. JOHN XXIII'],
    [41286, [60, 120, 150], 'JOAN CARR'],
    [356069, [160, 60, 60]],
    [265568, [70, 130, 120], 'ST. KATERI'],
    [19179, [120, 60, 120]],
    [16350, [180, 110, 50]],
  ].map((v) => fresh(...v)),
];
