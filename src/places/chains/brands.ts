// @ts-nocheck

import { glazing, portal } from './front.ts';
import {
  arches,
  black,
  blue,
  brown,
  disc,
  green,
  leaf,
  mark,
  orange,
  paint,
  quad,
  red,
  slab,
  spark,
  stripes,
  tire,
  white,
  words,
  yellow,
} from './marks.ts';

const pale = paint([214, 210, 200], 'stucco');
const cream = paint([226, 216, 192], 'stucco');
const grey = paint([168, 166, 160], 'concrete.precast');
const ribbed = paint([158, 158, 154]);
const dark = paint([66, 68, 72]);
const tan = paint([190, 168, 136], 'stucco');
const clay = paint([206, 158, 136], 'brick.brown');
const buff = paint([196, 172, 136], 'brick.buff');
const stone = paint([150, 142, 130], 'stone.schist');
const timber = paint([146, 98, 60], 'wood.planks');
const lime = paint([128, 188, 52]);
const deepBlue = paint([0, 82, 165]);
const wine = paint([134, 26, 42]);
const LIGHT = [242, 242, 238];
const RED = [202, 28, 38];
const base =
  (low, wall, foot = 1.1) =>
  (g, top) => [
    [g + foot, low],
    [top, wall],
  ];
const banded =
  (low, wall, band, wide = 1.1, foot = 1.1) =>
  (g, top) => [
    [g + foot, low],
    [top - wide, wall],
    [top, band],
  ];
const name =
  (text, ink, letters = 'grotesk.bold', high = 2) =>
  (w, x, y, wide) =>
    words(w, text, x, y, 0.04, wide, high, ink, letters);

const shop = (title, wall, like, more = {}) => ({
  title,
  wall,
  layers: base(paint([120, 118, 112], 'concrete'), wall),
  end: name(
    like.name ?? title,
    like.endInk ?? (like.look === white || !like.look ? like.ink : like.look.tint),
    like.letters,
    1.7,
  ),
  front(w, x, g, top, long, over = {}) {
    const wide = Math.min(over.wide ?? like.wide, long);
    if (more.windows && w.lod < 2 && !over.wide)
      for (const [a, b] of [
        [Math.max(1, x - wide / 2 - more.windows), x - wide / 2 - 0.6],
        [x + wide / 2 + 0.6, Math.min(long - 1, x + wide / 2 + more.windows)],
      ])
        if (b - a > 2) glazing(w, a, b, g + 0.5, g + 3, 0.05);
    more.behind?.(w, x, g, top, long, wide, over);
    portal(w, x, g, top, { ...like, ...over, wide });
  },
  ...more,
});

export const big = {
  superstore: shop(
    'Real Canadian Superstore',
    white,
    {
      wide: 26,
      up: 1.6,
      look: deepBlue,
      name: 'Superstore',
      ink: LIGHT,
      letters: 'rounded',
      high: 3.2,
      sub: 'REAL CANADIAN',
      over: true,
    },
    {
      layers: banded(grey, white, paint([222, 222, 218]), 0.7),
      behind: (w, x, g, top, long) => {
        if (w.lod === 2) return;
        const way = x > long / 2 ? -1 : 1;
        if (x + way * 32 < 1 || x + way * 32 > long - 1) return;
        quad(w, red, x + way * 19 - 3, x + way * 19 + 3, top - 3.6, top - 1.6, 0.05);
        words(w, 'JOE FRESH', x + way * 19, top - 2.6, 0.07, 5, 1.1, LIGHT);
        quad(w, deepBlue, x + way * 28 - 3.5, x + way * 28 + 3.5, top - 3.6, top - 1.6, 0.05);
        words(w, 'pharmacy', x + way * 28, top - 2.6, 0.07, 5.5, 1.3, LIGHT, 'rounded');
      },
      end: (w, x, y, wide, g, long) => {
        quad(w, deepBlue, long - Math.min(12, long * 0.25), long, g, y + 2.1, 0.04);
        words(w, 'Superstore', x, y - 0.6, 0.04, wide, 2.6, RED, 'rounded');
      },
    },
  ),
  walmart: shop(
    'Walmart',
    pale,
    { wide: 28, up: 1.3, look: deepBlue, name: 'Walmart', letters: 'rounded', high: 2.5, emblem: spark },
    { layers: banded(grey, pale, paint([188, 182, 170], 'stucco'), 1) },
  ),
  costco: shop(
    'Costco Wholesale',
    ribbed,
    {
      wide: 24,
      up: 0.8,
      deep: 3,
      look: ribbed,
      trim: red,
      name: 'COSTCO',
      ink: RED,
      letters: 'grotesk.wide',
      high: 2.4,
      sub: 'WHOLESALE',
      subInk: [0, 84, 150],
    },
    {
      layers: (g, top) => [
        [g + 1.2, grey],
        [top - 2.6, ribbed],
        [top - 2.1, red],
        [top, ribbed],
      ],
      end: (w, x, y, wide) => {
        words(w, 'COSTCO', x, y + 0.6, 0.05, wide, 2.3, RED, 'grotesk.wide');
        words(w, 'WHOLESALE', x + wide * 0.12, y - 1.2, 0.05, wide * 0.6, 0.9, [0, 84, 150]);
      },
    },
  ),
  homedepot: shop(
    'The Home Depot',
    white,
    {
      wide: 30,
      up: 1.6,
      look: white,
      trim: white,
      board: orange,
      name: 'THE HOME DEPOT',
      letters: 'slab',
      high: 2.1,
      door: 0.5,
    },
    {
      layers: (g, top) => [
        [g + 1.3, orange],
        [top - 2.4, white],
        [top - 1.9, orange],
        [top, white],
      ],
      end: name('THE HOME DEPOT', [236, 102, 26], 'slab', 1.9),
    },
  ),
  rona: shop(
    'RONA+',
    pale,
    { wide: 26, up: 1.6, look: paint([0, 70, 140]), trim: white, name: 'RONA+', letters: 'geometric.heavy', high: 2.6 },
    { layers: banded(grey, pale, paint([0, 70, 140]), 0.9) },
  ),
  cdntire: shop(
    'Canadian Tire',
    pale,
    { wide: 24, up: 1.5, look: white, trim: red, name: 'CANADIAN TIRE', ink: RED, high: 1.8, emblem: tire },
    { layers: banded(grey, pale, red, 0.9), windows: 12 },
  ),
  ikea: shop(
    'IKEA',
    paint([0, 86, 168]),
    { wide: 30, up: 0.4, look: paint([0, 86, 168]), high: 1 },
    {
      layers: (g, top) => [[top, paint([0, 86, 168])]],
      behind: (w, x, g, top, long) => {
        if (w.lod < 2) glazing(w, Math.max(1, x - 34), Math.min(long - 1, x + 34), g + 0.2, g + 3.6, 0.06);
        const at = x > long / 2 ? Math.max(17, x - 34) : Math.min(long - 17, x + 34);
        logo(w, at, (g + 4 + top) / 2 + 0.6, Math.min(26, long * 0.5));
      },
      end: (w, x, y, wide, g) => logo(w, x, y - 1.4, wide * 1.2),
    },
  ),
  basspro: shop(
    'Bass Pro Shops',
    timber,
    {
      wide: 30,
      up: 3,
      deep: 3,
      look: timber,
      trim: paint([44, 82, 60]),
      stone,
      name: 'Bass Pro Shops',
      letters: 'script.bold',
      ink: [246, 206, 60],
      high: 2,
    },
    {
      layers: (g, top) => [
        [g + 2.2, stone],
        [top - 0.8, timber],
        [top, paint([44, 82, 60])],
      ],
      cover: 'roof.gravel',
    },
  ),
  cabelas: shop(
    "Cabela's",
    tan,
    {
      wide: 26,
      up: 3,
      deep: 3,
      look: timber,
      trim: paint([44, 82, 60]),
      stone,
      name: "Cabela's",
      letters: 'script.bold',
      ink: [246, 206, 60],
      high: 2.4,
    },
    {
      layers: (g, top) => [
        [g + 2.2, stone],
        [top - 0.8, tan],
        [top, paint([44, 82, 60])],
      ],
    },
  ),
  bestbuy: shop(
    'Best Buy',
    paint([186, 186, 182], 'stucco'),
    {
      wide: 18,
      up: 2,
      deep: 1.5,
      look: paint([0, 60, 130]),
      board: yellow,
      name: 'BEST BUY',
      ink: [24, 24, 28],
      letters: 'grotesk.condensed',
      high: 2,
    },
    { windows: 8, endInk: 0 },
  ),
  winners: shop(
    'Winners',
    cream,
    { wide: 18, up: 1.5, look: cream, trim: white, name: 'WINNERS', ink: RED, letters: 'grotesk', high: 1.9 },
    { windows: 10 },
  ),
  safeway: shop(
    'Safeway',
    tan,
    {
      wide: 22,
      up: 1.8,
      look: cream,
      trim: paint([150, 40, 40]),
      stone: buff,
      name: 'SAFEWAY',
      ink: RED,
      high: 1.9,
      emblem: (w, x, y, s, z) => {
        disc(w, red, x, y, s * 0.6, z);
        words(w, 'S', x, y, z + 0.02, s * 0.7, s * 1.05, LIGHT, 'rounded');
      },
    },
    { windows: 14 },
  ),
  sobeys: shop(
    'Sobeys',
    cream,
    {
      wide: 22,
      up: 1.8,
      look: cream,
      trim: green,
      stone: buff,
      name: 'sobeys',
      ink: [30, 124, 62],
      letters: 'rounded',
      high: 2.4,
    },
    { windows: 14 },
  ),
  saveon: shop(
    'Save-On-Foods',
    cream,
    {
      wide: 24,
      up: 1.8,
      look: paint([228, 224, 212], 'stucco'),
      trim: green,
      stone,
      name: 'save on foods',
      ink: [24, 110, 60],
      letters: 'rounded',
      high: 2,
      emblem: (w, x, y, s, z) => {
        disc(w, orange, x, y, s * 0.5, z);
        leaf(w, green, x, y + s * 0.45, s * 0.4, z + 0.02);
      },
    },
    { windows: 14 },
  ),
  nofrills: shop(
    'No Frills',
    yellow,
    { wide: 20, up: 1.2, look: yellow, name: 'NO FRILLS', ink: [24, 24, 24], letters: 'grotesk.condensed', high: 2.4 },
    { windows: 10, layers: base(black, yellow, 0.7), end: name('NO FRILLS', [24, 24, 24], 'grotesk.condensed') },
  ),
  freshco: shop(
    'FreshCo',
    pale,
    { wide: 20, up: 1.5, look: lime, name: 'FreshCo.', letters: 'rounded', high: 2.3 },
    { windows: 12, layers: banded(grey, pale, lime, 0.8), end: name('FreshCo.', [90, 150, 40], 'rounded') },
  ),
  londondrugs: shop(
    'London Drugs',
    pale,
    { wide: 20, up: 1.6, look: paint([16, 44, 104]), trim: red, name: 'LONDON DRUGS', high: 1.9 },
    { windows: 12 },
  ),
  shoppers: shop(
    'Shoppers Drug Mart',
    cream,
    {
      wide: 14,
      up: 1.3,
      look: cream,
      board: red,
      trim: white,
      name: 'SHOPPERS',
      high: 1.4,
      sub: 'DRUG MART',
      stone: buff,
    },
    { windows: 16, layers: banded(buff, cream, white, 0.4), end: name('SHOPPERS DRUG MART', RED, 'grotesk.bold', 1.1) },
  ),
  cineplex: shop(
    'Cineplex',
    dark,
    {
      wide: 26,
      up: 3,
      deep: 2.5,
      look: paint([24, 44, 92]),
      trim: yellow,
      name: 'CINEPLEX',
      letters: 'geometric.heavy',
      high: 2.4,
    },
    {
      windows: 14,
      layers: (g, top) => [
        [g + 3.6, clay],
        [top - 1, pale],
        [top, paint([24, 44, 92])],
      ],
    },
  ),
  leons: shop(
    "Leon's",
    white,
    { wide: 22, up: 1.6, look: red, name: "LEON'S", letters: 'slab.fat', high: 2.6 },
    { windows: 18, layers: banded(grey, white, red, 1.1) },
  ),
  brick: shop(
    'The Brick',
    pale,
    { wide: 20, up: 1.6, look: red, name: 'THE BRICK', letters: 'grotesk.bold', high: 2.3 },
    { windows: 16, layers: banded(clay, pale, red, 0.8) },
  ),
  coopfood: shop(
    'Co-op',
    cream,
    { wide: 20, up: 1.6, look: red, trim: white, name: 'CO-OP', letters: 'grotesk.bold', high: 2.3 },
    { windows: 12 },
  ),
};

function logo(w, x, y, wide) {
  const high = wide * 0.27;
  if (w.lod < 2) disc(w, yellow, x, y, wide * 0.47, 0.98, high * 0.62);
  else quad(w, yellow, x - wide * 0.35, x + wide * 0.35, y - high * 0.42, y + high * 0.42, 0.98);
  words(w, 'IKEA', x, y, 1.03, wide * 0.74, high * 1.1, [0, 86, 168], 'slab.fat');
}

const hut = (
  title,
  wall,
  { band, bandHigh = 0.9, low = clay, foot = 0.8, tower, up = 1, wide = 5, sign, all, fuel, view = 1 },
) => ({
  title,
  wall,
  fuel,
  cap: band ?? wall,
  layers: (g, top) =>
    band
      ? [
          [g + foot, low],
          [top - bandHigh, wall],
          [top, band],
        ]
      : [
          [g + foot, low],
          [top, wall],
        ],
  wallOf(w, long, g, top, main, at, front) {
    const size = Math.min(wide, long * 0.8);
    const x = Math.min(Math.max(at, size / 2), long - size / 2);
    const high = Math.min(g + 2.7, top - bandHigh - 0.3);
    if (w.lod < 2 && (main || (view > 0.5 && long < 26))) {
      const n = main ? 0.94 : 0.55;
      glazing(w, long * (1 - n) * 0.5, long * (1 + n) * 0.5, g + (main ? 0.25 : 0.9), high, 0.04);
    }
    if (main && tower) {
      slab(w, tower, x - size / 2, x + size / 2, g - 0.3, top + up, 0.7);
      if (w.lod < 2) glazing(w, x - size * 0.32, x + size * 0.32, g, g + 2.5, 0.73);
    }
    if (w.lod < 2 && (main || (all && long > 7)))
      sign(
        w,
        main ? x : long / 2,
        main && tower ? top + up - 1.35 : top - bandHigh / 2,
        main && tower ? 0.74 : 0.05,
        main ? size : Math.min(size, long * 0.6),
        main && tower,
      );
  },
});
const plain =
  (text, ink, letters, high = 0.9) =>
  (w, x, y, z, wide) =>
    words(w, text, x, y, z, wide * 0.9, high, ink, letters);

export const small = {
  mcd: hut("McDonald's", paint([178, 152, 122], 'stucco'), {
    band: dark,
    bandHigh: 1.3,
    low: stone,
    tower: dark,
    up: 1.2,
    wide: 5.5,
    all: true,
    sign: (w, x, y, z, wide, tall) => arches(w, x, y - (tall ? 1 : 0.55), tall ? 2 : 1.1, z + 0.02),
  }),
  tims: hut('Tim Hortons', paint([224, 176, 156], 'brick.red'), {
    band: paint([92, 52, 40]),
    bandHigh: 1.3,
    low: clay,
    tower: paint([236, 196, 170], 'brick.buff'),
    up: 0.8,
    wide: 5,
    all: true,
    sign: (w, x, y, z, wide, tall) => mark.tims(w, x, y, tall ? 2.2 : 1.25, z + 0.02),
  }),
  aw: hut('A&W', paint([196, 180, 152], 'stucco'), {
    band: orange,
    bandHigh: 1,
    tower: brown,
    up: 1.1,
    wide: 4.6,
    all: true,
    sign: (w, x, y, z, wide, tall) => mark.aw(w, x, y, tall ? 1.7 : 0.9, z + 0.02),
  }),
  wendys: hut("Wendy's", tan, {
    band: cream,
    bandHigh: 1,
    low: buff,
    tower: red,
    up: 1.4,
    wide: 4.4,
    all: true,
    sign: (w, x, y, z, wide, tall) =>
      words(w, "Wendy's", x, y, z + 0.02, wide * 0.86, tall ? 1.2 : 0.8, tall ? LIGHT : RED, 'rounded'),
  }),
  bp: hut('Boston Pizza', tan, {
    band: paint([40, 52, 84]),
    bandHigh: 1.2,
    low: stone,
    foot: 1.2,
    tower: stone,
    up: 1.8,
    wide: 8,
    all: true,
    sign: (w, x, y, z, wide, tall) =>
      words(w, 'BOSTON PIZZA', x, y, z + 0.02, wide * 0.92, tall ? 1.3 : 0.9, tall ? RED : LIGHT),
  }),
  petro: hut('Petro-Canada', paint([206, 202, 192], 'stucco'), {
    band: red,
    fuel: true,
    wide: 7,
    sign: plain('PETRO-CANADA', LIGHT, 'grotesk.bold', 0.65),
  }),
  shell: hut('Shell', paint([222, 216, 202], 'stucco'), {
    band: yellow,
    fuel: true,
    wide: 6,
    sign: plain('Shell', RED, 'grotesk.bold', 0.75),
  }),
  esso: hut('Esso', paint([216, 208, 188], 'stucco'), {
    band: paint([232, 184, 48]),
    fuel: true,
    wide: 7,
    sign: plain('On the Run', [30, 58, 130], 'script.bold', 0.8),
  }),
  coop: hut('Co-op Gas Bar', paint([214, 208, 196], 'stucco'), {
    band: red,
    fuel: true,
    wide: 6,
    sign: plain('CO-OP', LIGHT, 'grotesk.bold', 0.75),
  }),
  husky: hut('Husky', paint([214, 212, 206], 'stucco'), {
    band: blue,
    fuel: true,
    wide: 6,
    sign: plain('HUSKY', LIGHT, 'grotesk.bold', 0.75),
  }),
  seven: hut('7-Eleven', clay, {
    band: clay,
    bandHigh: 1.3,
    fuel: true,
    low: clay,
    wide: 9,
    sign: (w, x, y, z, wide) => {
      stripes(w, x - wide / 2, x + wide / 2, y - 0.5, 0.95, z);
      if (!w.lod) mark.seven(w, x, y, 1.05, z + 0.04);
    },
  }),
  circlek: hut('Circle K', paint([206, 198, 184], 'stucco'), {
    band: red,
    bandHigh: 1.1,
    fuel: true,
    wide: 6,
    sign: (w, x, y, z) => {
      mark.circlek(w, x - 2.2, y, 1.05, z + 0.02);
      words(w, 'CIRCLE K', x + 0.7, y, z + 0.04, 3.8, 0.75, LIGHT);
    },
  }),
};

const edge = (title, face, { line, text, ink, letters, emblem, pump, ends }) => ({
  title,
  pump,
  fascia(w, long, y0, y1, named) {
    const h = y1 - y0;
    quad(w, face, 0, long, y0, y1);
    if (line) quad(w, line[2], 0, long, y0 + h * line[0], y0 + h * line[1], 0.02);
    if (!named || w.lod === 2) return;
    const wide = Math.min(long * 0.6, (text?.length ?? 0) * 0.62 + 0.4);
    if (ends && text) quad(w, ends, 0.02, wide + 0.5, y0 + 0.02, y1 - 0.02, 0.04);
    const from = emblem ? h * 1.5 : 0.25;
    if (emblem) emblem(w, h * 0.85, (y0 + y1) / 2, h * 1.15, 0.06);
    if (text) words(w, text, from + wide / 2, (y0 + y1) / 2, 0.06, wide, h * 0.85, ink, letters);
  },
});
const trims = {
  petro: edge('Petro-Canada', red, {
    line: [0, 0.22, white],
    text: 'PETRO-CANADA',
    ink: LIGHT,
    emblem: mark.petro,
    pump: red,
  }),
  shell: edge('Shell', yellow, { line: [0, 0.2, red], text: 'Shell', ink: RED, emblem: mark.shell, pump: yellow }),
  esso: edge('Esso', red, { line: [0, 0.18, white], text: 'ESSO', ink: RED, ends: white, pump: blue }),
  coop: edge('Co-op', red, { line: [0, 0.2, white], text: 'CO-OP', ink: LIGHT, pump: red }),
  husky: edge('Husky', white, {
    line: [0.02, 0.18, blue],
    text: 'Husky',
    ink: [24, 58, 140],
    letters: 'rounded',
    pump: blue,
  }),
  seven: edge('7-Eleven', white, { line: [0.36, 0.62, green], text: null, emblem: mark.seven, pump: green }),
  circlek: edge('Circle K', red, { line: [0, 0.2, orange], text: 'CIRCLE K', ink: LIGHT, pump: red }),
  costco: edge('Costco Gasoline', white, { line: [0, 0.25, red], text: 'COSTCO GASOLINE', ink: RED }),
  cdntire: edge('Canadian Tire Gas+', red, {
    line: [0, 0.2, white],
    text: 'CANADIAN TIRE',
    ink: LIGHT,
    emblem: mark.cdntire,
    pump: red,
  }),
  safeway: edge('Safeway', white, { line: [0, 0.25, red], text: 'SAFEWAY', ink: RED }),
  superstore: edge('Superstore Gas Bar', deepBlue, { line: [0, 0.2, white], text: 'GAS BAR', ink: LIGHT }),
  Mobil: edge('Mobil', white, {
    line: [0, 0.2, blue],
    text: 'Mobil',
    ink: [24, 70, 160],
    letters: 'geometric.heavy',
    pump: blue,
  }),
  Chevron: edge('Chevron', blue, { line: [0, 0.2, white], text: 'CHEVRON', ink: LIGHT, pump: blue }),
  Domo: edge('Domo', white, { line: [0, 0.25, blue], text: 'DOMO', ink: [24, 70, 160], pump: blue }),
  'Flying J': edge('Flying J', red, { line: [0, 0.25, yellow], text: 'FLYING J', ink: LIGHT, pump: red }),
};
export const canopyOf = (brand, title) =>
  trims[brand] ??
  trims[title] ??
  edge(title || 'Petrol station', white, {
    line: [0, 0.3, wine],
    text: title ? title.toUpperCase() : null,
    ink: [134, 26, 42],
  });
