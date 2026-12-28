// @ts-nocheck
import { yawOfFrame } from './look-colours.ts';
import { mannequinsList } from './things/mannequins.ts';
import { picturesList } from './things/pictures.ts';
import './things/all.ts';
import { keys } from './things/groceries.ts';
import { flowersValue } from './things/flowers.ts';

const makeOutside = (prop, wide, n = {}) => ({
  prop,
  wide,
  ...n,
});
const makeMeat =
  (...e) =>
  (random) =>
    random.choose(e);
const makeJars = (text) => () => makeOutside('steps.' + text, 0.92);
const outsideTable = {
  bottles: (random) => makeOutside(random.chance(0.7) ? 'steps.bottles' : 'steps.spirits', 0.92),
  jars: makeJars('jars'),
  tins: makeJars('tins'),
  packets: makeJars('packets'),
  drinks: makeJars('drinks'),
  sweets: makeJars('sweets'),
  polish: makeJars('polish'),
  pots: makeJars('pots'),
  boxes: makeJars('boxes'),
  fruit: (random) =>
    makeOutside('in.crate.' + random.choose(keys), 0.54, {
      up: 0.2,
    }),
  meat: makeMeat(
    makeOutside('hams', 1.02, {
      hang: true,
    }),
    makeOutside('counter.meat', 1.22),
  ),
  fish: makeMeat(makeOutside('counter.fish', 1.22)),
  ducks: makeMeat(
    makeOutside('ducks', 1.02, {
      hang: true,
    }),
  ),
  cheese: makeJars('cheese'),
  bread: makeMeat(makeOutside('counter.bread', 1.22), makeOutside('steps.pastries', 0.92)),
  cakes: makeMeat(
    makeOutside('steps.cakes', 0.92),
    makeOutside('steps.pastries', 0.92),
    makeOutside('steps.cakes', 0.92),
  ),
  ices: makeMeat(makeOutside('counter.ices', 1.22)),
  pizzas: makeMeat(makeOutside('counter.pizza', 1.22)),
  menus: makeMeat(
    makeOutside('plant.3', 0.5),
    makeOutside('lamp.hang', 0.8, {
      hang: true,
    }),
  ),
  tables: makeMeat(makeOutside('laid', 1.5), makeOutside('laid', 1.5), makeOutside('laid', 1.5)),
  stools: makeMeat(makeOutside('stools', 1.35)),
  counter: makeMeat(makeOutside('counter.deli', 1.22)),
  machine: makeMeat(
    makeOutside('machine', 1.25, {
      most: 1,
    }),
  ),
  plants: (random) => makeOutside('plant.' + random.whole(4), 0.55),
  flowers: (random) =>
    random.chance(0.5)
      ? makeOutside('vase', 0.4, {
          up: 0.35,
        })
      : makeOutside('in.bucket.' + random.whole(flowersValue.length), 0.4),
  lanterns: makeMeat(
    makeOutside('lantern', 0.55, {
      hang: true,
    }),
  ),
  cat: makeMeat(
    makeOutside('cat', 0.4, {
      most: 1,
    }),
  ),
  mannequins: (random) =>
    makeOutside('figure.' + random.whole(mannequinsList.length), 0.78, {
      turn: 0.5,
    }),
  racks: makeMeat(
    makeOutside('rail', 1.5, {
      back: 0.25,
    }),
  ),
  folded: makeMeat(makeOutside('piles', 1.3)),
  bags: makeJars('bags'),
  hats: makeJars('hats'),
  shoes: makeJars('shoes'),
  glasses: makeJars('pots'),
  fabric: makeMeat(makeOutside('bolts', 1.1)),
  sewing: makeMeat(makeOutside('bolts', 1.1), makeOutside('bagged', 1.5)),
  jewels: makeJars('jewels'),
  watches: makeJars('jewels'),
  paintings: (random) =>
    makeOutside('picture.' + random.whole(5), 1.6, {
      up: 0.7,
      back: 0.35,
    }),
  frames: (random) =>
    makeOutside('picture.' + random.whole(5), 1.4, {
      up: 0.25,
      scale: 0.7,
    }),
  sculpture: makeMeat(
    makeOutside('sculpture', 0.9, {
      most: 2,
    }),
  ),
  books: makeMeat(
    makeOutside('steps.covers', 0.92),
    makeOutside('steps.books', 0.92),
    makeOutside('steps.covers', 0.92),
  ),
  papers: makeJars('papers'),
  records: makeJars('records'),
  guitars: makeMeat(
    makeOutside('guitars', 1.5, {
      hang: true,
    }),
  ),
  toys: makeJars('toys'),
  souvenirs: makeMeat(
    makeOutside('steps.souvenirs', 0.92),
    makeOutside('shirts', 1.3, {
      back: 0.2,
    }),
  ),
  cases: makeMeat(makeOutside('luggage', 1.1)),
  balls: makeMeat(makeOutside('balls', 1.15)),
  bikes: makeMeat(makeOutside('balls', 1.15)),
  sofas: makeMeat(makeOutside('sofa', 2.1), makeOutside('lamp.floor', 0.6)),
  chairs: (random) =>
    makeOutside('chair.' + random.whole(4), 1, {
      turn: 0.7,
    }),
  lamps: makeMeat(
    makeOutside('lamp.hang', 0.55, {
      hang: true,
    }),
    makeOutside('lamp.floor', 0.6),
    makeOutside('lamp.table', 0.45),
  ),
  rugs: makeMeat(
    makeOutside('rugs', 1.7, {
      back: 0.2,
    }),
  ),
  china: makeJars('china'),
  pans: makeJars('pans'),
  tiles: makeMeat(makeOutside('tiles', 1.25)),
  beds: makeMeat(makeOutside('bed', 1.7)),
  curios: makeMeat(makeOutside('steps.china', 0.92), makeOutside('lamp.table', 0.45), makeOutside('vase', 0.4)),
  tools: makeMeat(makeOutside('tools', 1.4)),
  paint: makeJars('paint'),
  keys: makeJars('boxes'),
  phones: makeJars('phones'),
  cameras: makeJars('cameras'),
  screens: makeMeat(makeOutside('screens', 1.3)),
  barberchairs: makeMeat(
    makeOutside('barber', 1.5, {
      back: 0.25,
      most: 3,
    }),
  ),
  dryers: makeMeat(
    makeOutside('barber', 1.5, {
      back: 0.25,
    }),
    makeOutside('steps.pots', 0.92),
  ),
  washers: makeMeat(
    makeOutside('washers', 1.42, {
      back: 0.15,
    }),
  ),
  shirts: makeMeat(
    makeOutside('bagged', 1.5, {
      back: 0.2,
    }),
  ),
  weights: makeMeat(makeOutside('weights', 1.35)),
  mats: makeMeat(makeOutside('plant.1', 0.5)),
  teller: makeMeat(
    makeOutside('teller', 0.8, {
      most: 2,
    }),
  ),
  posters: () => outsideValue,
  blinds: () => outsideValue,
  notices: () => outsideValue,
  paper: () => outsideValue,
};
const outsideValue = makeOutside('', 0.5);
const outsideTable2 = {
  packets: 'grocer',
  drinks: 'grocer',
  tins: 'grocer',
  boxes: 'chemist',
  pots: 'chemist',
  books: 'books',
  bottles: 'wine',
  jars: 'jars',
  shoes: 'shoes',
  bags: 'bags',
  tools: 'iron',
  keys: 'iron',
  paint: 'paint',
  souvenirs: 'gifts',
  toys: 'gifts',
  pans: 'pans',
  records: 'records',
  sweets: 'jars',
};
function drawOutside(out, t, n, y, i, z, random) {
  const choose = random.choose(picturesList);
  const c = n - t;
  const l = random.chance(0.35) ? 0 : Math.min(random.chance(0.5) ? 1 : 3, Math.floor(c / (choose.wide + 1.3)));
  const whole = random.whole(3);
  for (let i2 = 0; i2 < l; i2++) {
    out.sheet.stand(
      'shop.art.' + choose.name + '.' + ((whole + i2) % 3),
      ...out.where(t + (c * (i2 + 0.5)) / l + random.between(-0.3, 0.3), y, i - 0.25),
      z,
      1,
    );
  }
}
export function drawOutside2(out, goods, n, r, y, head, o, s, random) {
  if (!goods.length || r - n < 0.45) {
    return;
  }
  const z = yawOfFrame(out);
  const u = o - 0.12 - (o - s - 0.12) * 0.42;
  const head2 = head - y;
  if (goods[0] === 'paintings' && head2 > 2.4 && y < 0.75) {
    drawOutside(out, n, r, y, u, z, random);
    return;
  }
  const seen = new Set();
  const byKey = new Map();
  let m = n + 0.08;
  let prop = '';
  let g = 0;
  let whole = random.whole(2);
  const fn = (t, x) => {
    const scale = (t.scale ?? 1) * (t.hang ? 1 : t.prop.startsWith('figure') ? Math.min(1, (head2 - 0.08) / 1.9) : 1);
    if (!(scale < 0.78 && t.prop.startsWith('figure'))) {
      out.sheet.stand(
        'shop.' + t.prop + (t.prop.startsWith('steps.') ? '.' + (whole++ % 2) : ''),
        ...out.where(x, t.hang ? head - 0.05 : y + (t.up ?? 0), u - (t.back ?? 0)),
        z + (t.turn ? random.between(-t.turn, t.turn) : random.between(-0.05, 0.05)),
        scale,
      );
    }
  };
  while (m < r - 0.3 && g++ < 14) {
    const choose = g % 3 == 0 ? random.choose(goods) : goods[0];
    let prop2 = outsideTable[choose](random);
    for (let i = 0; i < 4 && seen.has(prop2.prop) && /^(figure|picture|chair|in|plant)/.test(prop2.prop); i++) {
      prop2 = outsideTable[choose](random);
    }
    seen.add(prop2.prop);
    if (prop2.prop === prop && random.chance(0.6)) {
      prop2 = outsideTable[random.choose(goods)](random);
    }
    const o = byKey.get(prop2.prop) ?? 0;
    if (prop2 === outsideValue || (prop2.most && o >= prop2.most)) {
      m += 0.6;
    } else {
      byKey.set(prop2.prop, o + 1);
      if (m + prop2.wide > r - 0.02) {
        const e = outsideTable[random.choose(goods)](random);
        if (e === outsideValue || m + e.wide > r - 0.02) {
          break;
        }
        prop2 = e;
      }
      if (prop2.up && prop2.prop.startsWith('in.crate')) {
        for (let i = 0; i < 2; i++) {
          out.sheet.stand(
            'shop.' + outsideTable.fruit(random).prop,
            ...out.where(m + prop2.wide / 2, y + 0.12 + i * 0.26, u + 0.16 - i * 0.34),
            z,
            1,
          );
        }
      } else {
        fn(prop2, m + prop2.wide / 2);
      }
      prop = prop2.prop;
      m += prop2.wide + random.between(0.04, 0.3);
    }
  }
  const y2 = goods.map((good) => outsideTable2[good]).find((e) => e);
  let whole2 = random.whole(3);
  if (y2 && y < 0.3 && head2 > 2.1 && (goods[0] !== 'mannequins' || random.chance(0.3))) {
    for (let x = n + 0.55; x < r - 0.5; x += 1.03) {
      out.sheet.stand('shop.case.' + y2 + '.' + (whole2++ % 3), ...out.where(x, y, s + 0.17), z, 1);
    }
  }
}
