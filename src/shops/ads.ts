// @ts-nocheck
import { yawOfFrame } from './look-colours.ts';
import { drawQuad, wallQuad } from '../buildings/quads.ts';

const drawAds = (out, art, x, y, i, a, z, s = 0) => {
  (s ? out.at(x, y, z).turn(0, 0, s) : out.at(x, y, z)).sign(0, 0, 0, i, a, {
    art,
    board: null,
    raised: 0,
  });
};
const adsList = ['shelter.ad.a', 'shelter.ad.b', 'shelter.ad.c', 'shelter.ad.d', 'shelter.ad.e', 'shelter.ad.f'];
const adsList2 = [
  'poster.jazz',
  'poster.film.harbor',
  'poster.film.red',
  'poster.theatre',
  'poster.circus',
  'poster.market',
  'poster.ballet',
  'poster.punk',
  'poster.records',
  'poster.soda',
  'poster.museum',
  'poster.cat',
  'poster.moving',
  'poster.vote',
  'poster.run',
  'poster.poetry',
  'poster.books',
  'poster.techno',
];
const adsList3 = ['flyer.room', 'flyer.guitar', 'flyer.yard', 'poster.poetry', 'poster.cat', 'poster.moving'];
const adsTable = {
  pizza: ['menu.pizza'],
  chinese: ['menu.chinese'],
  takeout: ['menu.chinese'],
  dumplings: ['menu.chinese'],
  bistro: ['menu.bistro'],
  restaurant: ['menu.bistro', 'menu.chalk'],
  trattoria: ['menu.bistro'],
  cafe: ['menu.chalk'],
  coffee: ['menu.chalk'],
  deli: ['window.lotto', 'window.atm', 'poster.soda'],
  bodega: ['window.lotto', 'window.atm', 'poster.soda'],
  newsagent: ['window.lotto', 'paper.front'],
  smoke: ['window.lotto', 'window.atm'],
  liquor: ['window.lotto', 'poster.soda'],
  records: ['poster.jazz', 'poster.punk', 'poster.records', 'poster.techno'],
  theatre: ['poster.theatre', 'poster.ballet'],
  cinema: ['poster.film.harbor', 'poster.film.red'],
  club: ['poster.jazz', 'poster.techno', 'poster.punk'],
  books: ['poster.books', 'poster.poetry'],
  gym: ['poster.run'],
  supermarket: ['poster.market', 'window.sale'],
  discount: ['window.closing', 'window.sale', 'window.half'],
  fashion: ['window.sale'],
  shoes: ['window.sale', 'window.half'],
  sneakers: ['poster.run'],
  pub: ['poster.jazz', 'poster.soda'],
  bar: ['poster.punk', 'poster.techno', 'poster.jazz'],
};
const promise = new Set(['clothes', 'boutique', 'gallery', 'flowers', 'bakery', 'books', 'lobby', 'bank']);
const adsTable2 = {
  pizza: ['pizza'],
  coffee: ['coffee'],
  cafe: ['coffee'],
  diner: ['coffee', 'hotdog'],
  donuts: ['donut'],
  bar: ['beer', 'martini', 'cocktail'],
  pub: ['beer'],
  cocktails: ['martini'],
  brewery: ['beer'],
  seafood: ['lobster', 'fish'],
  fishmonger: ['fish'],
  tattoo: ['bolt', 'eye', 'heart'],
  psychic: ['hand.palm', 'eye', 'moon'],
  barber: ['scissors'],
  hair: ['scissors'],
  cleaners: ['shirt'],
  icecream: ['cone'],
  ramen: ['bowl'],
  dumplings: ['bowl'],
  chinese: ['bowl'],
  optician: ['glasses'],
  locksmith: ['key'],
  dentist: ['tooth'],
  instruments: ['guitar', 'note'],
  records: ['note'],
  pharmacy: ['cross'],
  jeweller: ['diamond'],
  taqueria: ['cactus'],
  chicken: ['rooster'],
  florist: ['heart'],
  vintage: ['flamingo'],
};
const adsList4 = ['zook', 'melt', 'oats', 'kiko', 'nerv', 'toad', 'plum', 'sofa', 'hush', 'jinx'];
const adsList5 = ['rusk', 'ember7', 'oslo', 'nova', 'kip', 'dune', 'fable', 'moth', 'yesyes', 'uppa'];
export function doAds(edge, look, n, r, bulk, bar, o, s, random) {
  const l = r - n;
  const goods = look.goods;
  if (l < 0.5 || bar - bulk < 0.5) {
    return;
  }
  if (goods.includes('paper') && look.trade === 'vacant') {
    const pen = edge
      .use({
        surface: 'cardboard',
        tint: [236, 220, 196],
        wear: 0.1,
      })
      .pen('solid', {
        shadow: 'none',
      });
    const u = Math.max(1, Math.round(l / 0.9));
    const bulk2 = bulk + (bar - bulk) * random.between(0.7, 0.96);
    if (random.chance(0.7)) {
      for (let i = 0; i < u; i++) {
        pen.shade(random.between(0.82, 1));
        wallQuad(
          pen,
          n + 0.06 + ((l - 0.12) * i) / u,
          n + 0.06 + ((l - 0.12) * (i + 1)) / u + (i < u - 1 ? 0.03 : 0),
          bulk + 0.06,
          bulk2 - random.between(0, 0.12),
          o - 0.02 + (i % 2) * 0.002,
        );
      }
      edge.sign((n + r) / 2, bulk + (bulk2 - bulk) * 0.6, o - 0.012, Math.min(l * 0.7, 1.6), 0.5, {
        text: look.words[0] ?? 'FOR LEASE',
        letters: 'grotesk.wide',
        ink: [180, 36, 32],
        board: null,
        raised: 0.001,
      });
    }
    return;
  }
  if (goods.includes('blinds') && random.chance(0.75)) {
    const pen = edge
      .use({
        surface: 'paint.matt',
        tint: random.choose([
          [236, 234, 226],
          [214, 204, 184],
          [70, 72, 76],
        ]),
        wear: 0.1,
      })
      .pen('solid', {
        shadow: 'none',
      });
    const bulk2 = bulk + (bar - bulk) * random.between(0.35, 0.7);
    const l = Math.round((bar - bulk2) / 0.055);
    for (let i = 0; i < l; i++) {
      const bulk = bulk2 + i * 0.055;
      pen.shade(0.95);
      drawQuad(
        pen,
        [n + 0.06, bulk, o - 0.05],
        [r - 0.06, bulk, o - 0.05],
        [r - 0.06, bulk + 0.046, o - 0.07],
        [n + 0.06, bulk + 0.046, o - 0.07],
      );
    }
  }
  const list =
    look.room === 'bar' || /tattoo|club|records|comics|smoke|vintage|school|psychic/.test(look.trade)
      ? adsList2
      : adsList;
  const list2 = adsTable[look.trade] ?? [];
  const p = goods.includes('posters')
    ? 3
    : goods.includes('notices')
      ? 5
      : list2.length
        ? promise.has(look.room)
          ? +!!random.chance(0.3)
          : 1 + random.whole(2)
        : 0;
  const whole = random.whole(8);
  const h = goods.includes('notices');
  let g = n + random.between(0.08, 0.3);
  for (let i = 0; i < p && g < r - 0.4; i++) {
    const art = list2.length
      ? list2[(i + whole) % list2.length]
      : h
        ? adsList3[(i + whole) % adsList3.length]
        : list[(i * 5 + whole * 2 + Math.floor(look.wear * 40)) % list.length];
    const l = art.startsWith('window.');
    const u = l ? random.between(0.34, 0.5) : h ? random.between(0.2, 0.27) : random.between(0.36, 0.56);
    const p = l ? u * 0.69 : u * 1.42;
    if (g + u > r - 0.06) {
      break;
    }
    const y = l
      ? random.between(1.5, 1.75)
      : random.chance(0.5) && !h
        ? bulk + 0.14 + p / 2
        : Math.min(bar - p / 2 - 0.15, random.between(1.3, 1.7));
    drawAds(edge, art, g + u / 2, y, u, p, o - 0.026, random.between(-0.02, 0.02));
    g += u + random.between(0.08, h ? 0.16 : 0.6);
  }
  if (s && p < 3 && look.words.length && random.chance(0.6)) {
    const r = Math.max(1, Math.round(l / look.light));
    const i = l / r;
    const s = n + i * (r - 0.5);
    const count = Math.min(look.words.length, l > 1.4 ? 3 : 2);
    const ink = random.choose([
      [246, 244, 236],
      [246, 206, 70],
      [236, 60, 50],
      [246, 244, 236],
    ]);
    const bar2 = Math.min(bar - 0.25, 2.05);
    for (let i2 = 0; i2 < count; i2++) {
      edge.sign(s, bar2 - i2 * 0.16, o, i * 0.8, 0.105, {
        text: look.words[i2],
        letters: i2 ? 'grotesk.condensed' : 'grotesk',
        ink,
        board: null,
        raised: 0.001,
      });
    }
  }
}
export function doAds2(edge, look, n, y, z, a, random) {
  const s = 0.52;
  const c = 0.24;
  const l = adsTable2[look.trade];
  const u = l && a > 1.5;
  if (l) {
    edge.sign(u ? n + 0.55 : n, y - (u ? 0 : 0.1), z, 0.5, 0.5, {
      art: random.choose(l),
      board: null,
      lit: 'neon',
    });
  }
  if (l && !u) {
    return;
  }
  const x = u ? n - 0.35 : n;
  if (random.chance(0.3)) {
    drawAds(edge, 'window.open', x, y, 0.42, 0.26, z);
    return;
  }
  const pen = edge
    .pen('glow', {
      shadow: 'none',
    })
    .tint(90, 150, 255)
    .data(0.5, 0.7, 0.04, random());
  const fn = (e, t) => {
    const n = (e / 20) * Math.PI * 2;
    const cos = Math.cos(n);
    const sin = Math.sin(n);
    return [
      x + Math.sign(cos) * Math.sqrt(Math.abs(cos)) * (s / 2 + t),
      y + Math.sign(sin) * Math.sqrt(Math.abs(sin)) * (c / 2 + t),
      z,
    ];
  };
  for (let i = 0; i < 20; i++) {
    drawQuad(pen, fn(i, 0), fn(i, 0.014), fn(i + 1, 0.014), fn(i + 1, 0));
  }
  edge.sign(x, y, z, s * 0.78, c * 0.6, {
    text: 'OPEN',
    letters: 'grotesk',
    ink: [255, 60, 50],
    board: null,
    lit: 'neon',
    raised: 0.002,
  });
}
export function doAds3(edge, look, x, r, z, random) {
  if (random.chance(0.75)) {
    const choose = random.choose(['7', '8', '9', '10', '11']);
    const choose2 = random.choose(['5', '6', '7', '8', '9', '10']);
    edge.sign(x, 1.55, z, r * 0.62, 0.17, {
      text:
        'MON - SAT ' +
        choose +
        ' - ' +
        choose2 +
        `
SUN 11 - 6`,
      letters: 'plain',
      ink: [240, 240, 236],
      board: null,
      raised: 0.001,
    });
  }
  if (random.chance(0.7)) {
    const pen = edge
      .use({
        surface: 'plastic',
        wear: 0.1,
      })
      .pen('solid', {
        shadow: 'none',
      });
    for (let i = 0, o = 2 + random.whole(3); i < o; i++) {
      const x0 = x - r * 0.3 + i * 0.085;
      pen.tint(
        ...random.choose([
          [240, 240, 240],
          [30, 70, 150],
          [226, 130, 40],
          [40, 120, 110],
        ]),
      );
      wallQuad(pen, x0, x0 + 0.07, 1.08, 1.1280000000000001, z);
    }
  }
  if (/tables|menus|counter/.test(look.goods.join())) {
    drawAds(edge, 'window.grade', x + r * 0.22, 1.78, 0.16, 0.22, z);
  } else if (random.chance(0.2)) {
    drawAds(edge, random.choose(adsList3), x, 1.8, 0.18, 0.25, z);
  }
}
export function drawAds2(out, x0, x1, r, head, z, wear, draw) {
  const x1_2 = x1 - x0;
  const head2 = head - r;
  if (!(head2 < 0.9)) {
    if (draw.chance(wear) && x1_2 > 1.8) {
      const n = Math.min(x1_2 * 0.9, head2 * 1.7) * draw.between(0.75, 1);
      drawAds(
        out,
        'throw.' + draw.choose(adsList4),
        x0 + x1_2 * draw.between(0.45, 0.55),
        r + Math.min(head2 * 0.55, n * 0.3 + 0.2),
        n,
        n * 0.56,
        z,
      );
    }
    for (let i = 0, whole = draw.whole(1 + Math.round(wear * 4)); i < whole; i++) {
      const o = draw.between(0.45, 0.9);
      drawAds(
        out,
        'tag.' + draw.choose(adsList5),
        draw.between(x0 + o / 2, Math.max(x0 + o / 2, x1 - o / 2)),
        draw.between(r + 0.4, Math.min(head - 0.3, r + 2)),
        o,
        o * 0.5,
        z + 0.003 + i * 0.003,
        draw.between(-0.2, 0.2),
      );
    }
  }
}
export function drawAds3(out, look, x0, x1, point, fn, o, draw) {
  const yawOfFrame2 = yawOfFrame(out);
  const fn2 = (t, x, z, i = 0, y = fn(x)) => {
    out.sheet.stand('shop.' + t, ...out.where(x, y, z), yawOfFrame2 + i, 1);
  };
  const u = point[0] - x0 > x1 - point[1];
  const x0_2 = u ? x0 : point[1];
  const x1_2 = u ? point[0] : x1;
  const x1_3 = x1_2 - x0_2;
  const x0_3 = u ? x0_2 : x1_2;
  const h = u ? 1 : -1;
  let g = 0;
  const fn3 = (e) => {
    if (g + e > x1_3 - 0.25) {
      return null;
    }
    const x0 = x0_3 + h * (g + e / 2 + 0.08);
    g += e + 0.12;
    return x0;
  };
  for (const e of look.outside) {
    if (draw.chance(0.25)) {
      continue;
    }
    let a;
    if (e === 'ice' && (a = fn3(1.1)) !== null) {
      fn2('ice', a, 0.42);
    } else if (e === 'cartons' && (a = fn3(1.1)) !== null) {
      fn2('cartons', a, 0.24);
    } else if (e === 'bench' && (a = fn3(1.4)) !== null) {
      fn2('bench', a, 0.28);
    } else if (e === 'rack' && (a = fn3(1.4)) !== null) {
      fn2(
        look.room === 'books'
          ? 'cart'
          : look.trade.startsWith('souv') || look.trade === 'asiangifts'
            ? 'out.shirts'
            : look.room === 'hardware'
              ? 'out.tools'
              : 'out.rail',
        a,
        0.32,
      );
    } else if (e === 'plants') {
      for (const e of [point[0] - 0.5, point[1] + 0.5]) {
        if (e > x0 && e < x1) {
          fn2('planter', e, 0.24);
        }
      }
    }
    if (e === 'pole') {
      fn2('pole', point[0] - x0 > 0.3 ? point[0] - 0.12 : point[1] + 0.12, 0.05, 0, 2.15);
    }
  }
  if (look.goods.includes('menus') && draw.chance(0.5)) {
    fn2('menu', point[1] + 0.3 < x1 ? x1 + 0.085 : x0 - 0.085, 0.05, 0, 1.5);
  }
  if (draw.chance(0.4) && look.sign.style === 'glass' && !look.awning) {
    fn2('cooler', (point[0] + point[1]) / 2, 0, 0, o);
  }
  if (draw.chance(0.3)) {
    fn2('camera', draw.chance(0.5) ? x0 - 0.05 : x1 + 0.05, 0.05, 0, o + 0.05);
  }
}
