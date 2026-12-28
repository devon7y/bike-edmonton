// @ts-nocheck
import { Trade } from '../world/schema.ts';
import { chineseOf } from './chinese-names.ts';
import { makeWordsOf, wordsOf, wordsOfOf2 } from './words-of.ts';
import { allOf, allOf3, allOf4, allTable } from './trades/all.ts';

const makeWorld = (text) => new Set(text.split(' '));
const world = makeWorld(
  'bistro trattoria pub bar winebar books tea wine apothecary barber tailor hats antiques florist butcher chocolate patisserie bakery cafe coffee gourmet jeweller stationery steakhouse seafood boutique menswear cobbler vintage frames spices toys restaurant soul cheese brewery',
);
const world2 = makeWorld(
  'restaurant bistro cafe taqueria burgers juice coffee trattoria seafood greek barbecue winebar brewery latin',
);
const world3 = makeWorld(
  'designer fashion gallery streetwear sneakers bank furniture cosmetics lighting shoes salads studio gym yoga cannabis bathrooms spa optician beds electronics',
);
const world4 = makeWorld('bar pub club cocktails psychic tattoo ramen school boxing');
const makeLookList = [
  [28, 28, 30],
  [36, 33, 30],
  [44, 40, 36],
  [24, 30, 28],
];
const makeLookList2 = [
  [28, 66, 48],
  [120, 24, 30],
  [24, 40, 78],
  [24, 24, 26],
  [190, 40, 34],
  [222, 212, 190],
  [196, 120, 34],
  [40, 90, 110],
  [88, 30, 46],
  [60, 74, 48],
  [70, 72, 74],
];
export class Rooms {
  lists = new Map();
  names = new Set();
  has(e, t) {
    return this.lists.get(e)?.includes(t) ?? false;
  }
  note(e, t, n) {
    let list = this.lists.get(e);
    if (!list) {
      this.lists.set(e, (list = []));
    }
    list.push(t);
    if (list.length > n) {
      list.shift();
    }
  }
  fresh(e, list, random, r = 5) {
    let list2 = this.lists.get(e);
    if (!list2) {
      this.lists.set(e, (list2 = []));
    }
    const whole = random.whole(list.length);
    let o = list[whole];
    let lastIndexOf = Infinity;
    for (let i = 0; i < list.length; i++) {
      const n = list[(whole + i) % list.length];
      const lastIndexOf2 = list2.lastIndexOf(JSON.stringify(n));
      if (lastIndexOf2 < 0) {
        o = n;
        break;
      }
      if (lastIndexOf2 < lastIndexOf) {
        lastIndexOf = lastIndexOf2;
        o = n;
      }
    }
    list2.push(JSON.stringify(o));
    if (list2.length > r) {
      list2.shift();
    }
    return o;
  }
}
const brightnessOf = (rgb) => rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
function roomOf(trade, spot) {
  switch (spot.kind) {
    case Trade.Fashion:
      return trade === 'bicycles' ? 'hardware' : spot.inside === 'white' ? 'boutique' : 'clothes';
    case Trade.Shoes:
    case Trade.Jewellery:
    case Trade.Souvenir:
      return 'boutique';
    case Trade.Gallery:
      return 'gallery';
    case Trade.Cafe:
      return 'cafe';
    case Trade.Restaurant:
    case Trade.Pizza:
      return spot.inside === 'counter' ? 'kitchen' : spot.inside === 'bar' ? 'bar' : 'restaurant';
    case Trade.Bar:
      return 'bar';
    case Trade.Deli:
      return 'deli';
    case Trade.Bakery:
      return 'bakery';
    case Trade.Grocery:
    case Trade.Liquor:
      return 'grocery';
    case Trade.Pharmacy:
      return 'pharmacy';
    case Trade.Beauty:
      return spot.inside === 'shelves' ? 'pharmacy' : 'salon';
    case Trade.Furniture:
      return 'boutique';
    case Trade.Books:
      return 'books';
    case Trade.Hardware:
      return 'hardware';
    case Trade.Electronics:
      return 'electronics';
    case Trade.Bank:
      return 'bank';
    case Trade.Hotel:
    case Trade.Theatre:
      return 'lobby';
    case Trade.Gym:
      return 'gym';
    case Trade.Florist:
      return 'flowers';
    case Trade.Laundry:
      return 'laundry';
    case Trade.Vacant:
      return 'empty';
    case Trade.Clinic:
      return 'office';
    case Trade.Asian:
      return trade === 'chinese' || trade === 'dumplings'
        ? 'restaurant'
        : trade === 'chinesebakery'
          ? 'bakery'
          : 'grocery';
    default:
      return (
        {
          desks: 'office',
          hall: 'lobby',
          empty: 'empty',
          bar: 'bar',
          chairs: 'salon',
        }[spot.inside] ?? 'shop'
      );
  }
}
export function makeLook(bay, edge, n, rooms, draw) {
  const { front } = bay;
  const to = bay.to - bay.from;
  const { place } = n;
  const look = bay.name ? wordsOfOf2(bay.name) : null;
  let trade = front && allOf(front.trade) ? front.trade : look ? look.trade : 'vacant';
  if (!look && !(front && allOf(front.trade))) {
    for (
      let i = 0;
      i < 3 &&
      ((trade = bay.kind === Trade.Other && i === 0 ? allOf4(place, draw) : allOf3(bay.kind, place, draw)),
      rooms.has('trade', trade));
      i++
    ) {}
  }
  rooms.note('trade', trade, 4);
  const look2 = allTable[trade];
  const look3 = look ?? makeWordsOf(trade, place, draw, rooms.names);
  const sign =
    place === 'chinatown' && !look3.chinese
      ? {
          ...look3,
          chinese: chineseOf(trade, draw),
        }
      : look3;
  const colours = front?.colours ?? {};
  const h = /soho|tribeca|nolita|museum|lenox|midtown|meatpacking|west-village|flatiron|rockefeller|columbus/.test(
    place,
  );
  const g = /chinatown|lower-east|harlem|heights|alphabet|two-bridges|inwood|penn/.test(place);
  const list = [];
  if (n.iron) {
    list.push('iron');
  } else {
    if (world.has(trade)) {
      list.push('wood', 'wood');
    }
    if (world2.has(trade) && to > 4) {
      list.push('folding');
    }
    if (world3.has(trade)) {
      list.push('frameless', 'metal');
    }
    if (world4.has(trade)) {
      list.push('wall');
    }
    if (!list.length || draw.chance(0.25)) {
      list.push('metal');
    }
  }
  const body = rooms.fresh('body', list, draw, 2);
  const y = body !== 'metal' && body !== 'frameless';
  const tint =
    colours.frame ??
    (y
      ? rooms.fresh('frame', look2.frames, draw, 6)
      : draw.chance(0.3)
        ? [168, 170, 170]
        : draw.chance(0.5)
          ? draw.choose(makeLookList)
          : draw.choose(look2.frames));
  const x = brightnessOf(tint) > 135;
  const frame = n.iron
    ? {
        surface: 'iron.painted',
        tint: colours.frame ?? draw.choose(makeLookList),
        wear: 0.3,
      }
    : y
      ? draw.chance(0.12) && body === 'wood'
        ? {
            surface: 'wood.varnished',
            wear: 0.3,
          }
        : {
            surface: 'wood.painted',
            tint,
            wear: draw.between(0.15, g ? 0.6 : 0.4),
          }
      : x
        ? {
            surface: 'steel.brushed',
            wear: draw.between(0.2, 0.6),
          }
        : {
            surface: 'steel.painted',
            tint,
            wear: draw.between(0.15, 0.4),
          };
  const wear = g ? draw.between(0.4, 0.8) : h ? draw.between(0.12, 0.4) : draw.between(0.25, 0.6);
  const w = trade === 'vacant';
  let style = sign.style;
  if (!look && rooms.has('style', style) && look2.styles.length > 1) {
    style = draw.choose(look2.styles);
  }
  if (style === 'box' && !front && /soho|tribeca|nolita|west-village|greenwich|museum|lenox/.test(place)) {
    style = draw.chance(0.6) ? 'cut' : 'board';
  }
  if (front?.awning === true) {
    style = 'awning';
  } else if (front?.awning === false && style === 'awning') {
    style = 'board';
  }
  rooms.note('style', style, 2);
  const sign2 = colours.sign ?? sign.board;
  const letters = colours.letters ?? sign.ink;
  const O = style === 'awning';
  const awning = front?.awning ?? (O || draw.chance(look2.awning * (h ? 0.5 : 0.7)));
  const chance = O && (sign.chinese || to > 8) ? false : h || world.has(trade) ? draw.chance(0.8) : draw.chance(0.25);
  const awning2 =
    !awning || w || (n.iron && !O && draw.chance(0.7))
      ? null
      : chance
        ? {
            kind: 'cloth',
            colour: colours.awning ?? (O ? sign2 : rooms.fresh('cloth', makeLookList2, draw)),
            stripe: draw.chance(0.2) ? [236, 230, 216] : undefined,
            deep: draw.between(1, 1.5),
            drop: draw.between(0.5, 0.8),
            valance: O ? draw.between(0.28, 0.36) : draw.between(0.2, 0.28),
            text: O || draw.chance(0.5),
          }
        : {
            kind: 'vinyl',
            colour: colours.awning ?? sign2,
            stripe: draw.chance(0.3) ? letters : undefined,
            deep: draw.between(0.85, 1.25),
            drop: draw.between(0.4, 0.7),
            valance: O ? draw.between(0.5, 0.75) : 0.4,
            text: true,
          };
  const chance2 = body === 'folding' ? false : y ? draw.chance(0.75) : h ? draw.chance(0.35) : draw.chance(0.2);
  const leaves = to > 5.5 && draw.chance(body === 'iron' ? 0.8 : 0.35) ? 2 : 1;
  const clad =
    body === 'iron' || body === 'wall'
      ? null
      : y
        ? {
            ...frame,
          }
        : draw.chance(0.55)
          ? draw.choose([
              {
                surface: 'stone.granite',
                wear,
              },
              {
                surface: 'stone.graniteDark',
                wear,
              },
              {
                surface: 'panel.stone',
                tint: [206, 198, 182],
                wear,
              },
              {
                surface: 'tile.subway',
                tint: draw.choose([
                  [236, 234, 226],
                  [30, 60, 52],
                  [24, 26, 30],
                ]),
                wear,
              },
              {
                surface: 'panel.metal',
                tint: x ? [190, 192, 192] : tint,
                wear,
              },
            ])
          : null;
  const bulk =
    body === 'folding'
      ? 0
      : body === 'frameless'
        ? draw.between(0.06, 0.2)
        : body === 'iron'
          ? draw.between(0.35, 0.6)
          : body === 'wood'
            ? draw.between(0.45, 0.72)
            : body === 'wall'
              ? draw.between(0.8, 1.05)
              : draw.between(0.12, 0.55);
  const ne = rooms.has('gate', 'down');
  const P = w
    ? ne
      ? 'none'
      : draw.choose(['down', 'half', 'none', 'none'])
    : draw.chance(h ? 0.12 : 0.6)
      ? !ne &&
        draw.chance(
          !front &&
            /alphabet|lower-east|east-village/.test(place) &&
            /^(bar|pub|club|cocktails|tattoo|records|vintage)$/.test(trade)
            ? 0.3
            : 0.06,
        )
        ? 'down'
        : 'up'
      : 'none';
  const gate = P === 'down' && front && !w ? 'up' : P;
  rooms.note('gate', gate, 8);
  return {
    trade,
    body,
    frame,
    clad,
    bulk,
    wear,
    bulkhead: y ? 'panels' : draw.choose(['plain', 'tile', 'stone', 'grille', 'plain']),
    bulkFinish: y
      ? frame
      : draw.choose([
          {
            surface: 'panel.metal',
            tint: x ? [170, 172, 172] : tint,
            wear,
          },
          {
            surface: 'stone.graniteDark',
            wear,
          },
          {
            surface: 'tile.subway',
            tint: draw.choose([
              [230, 226, 214],
              [120, 30, 30],
              [34, 66, 60],
              [60, 64, 70],
            ]),
            wear,
          },
          {
            surface: 'stone.granite',
            wear,
          },
        ]),
    transom: body === 'frameless' ? 0 : y ? draw.choose([1, 2, 3, 4]) : +!!draw.chance(0.7),
    light:
      body === 'frameless'
        ? draw.between(2.2, 3.2)
        : body === 'folding'
          ? draw.between(0.75, 0.95)
          : y
            ? draw.between(1.1, 1.9)
            : draw.between(1.3, 2.3),
    entry: {
      at: to < 4 ? draw.choose([0.2, 0.8]) : draw.choose([0.16, 0.5, 0.5, 0.84]),
      deep: chance2 ? draw.between(0.75, 1.25) : 0,
      splay: draw.chance(0.6) ? draw.between(0.3, 0.5) : 0,
      leaves,
      wide: leaves === 2 ? 1.85 : draw.between(0.98, 1.08),
    },
    sign: {
      name: front?.name?.split('/')[0] ?? sign.name,
      line: sign.line || (style === 'awning' || style === 'box' ? wordsOf(trade, 2, draw, place).join(' • ') : ''),
      chinese: front?.name ? (front.name.split('/')[1] ?? '') : sign.chinese,
      style,
      board: sign2,
      ink: letters,
      lettering: front?.lettering ?? sign.lettering,
    },
    words: wordsOf(trade, 4, draw, place),
    neon: draw.chance(look2.neon),
    late: look2.late,
    blade: draw.chance(h ? 0.45 : 0.3),
    tall:
      !w &&
      !h &&
      draw.chance(
        [
          Trade.Restaurant,
          Trade.Pizza,
          Trade.Asian,
          Trade.Bar,
          Trade.Deli,
          Trade.Liquor,
          Trade.Pharmacy,
          Trade.Electronics,
        ].includes(look2.kind)
          ? 0.22
          : 0.05,
      ),
    banner: !w && draw.chance(h ? 0.16 : 0.07),
    awning: awning2,
    gate,
    room: roomOf(trade, look2),
    goods: look2.goods,
    outside: w || gate === 'down' ? [] : look2.outside,
    lamps: (style === 'board' || style === 'cut') && !awning2 && draw.chance(0.45),
    step: n.iron ? draw.choose([0.16, 0.32, 0.02]) : draw.chance(0.3) ? draw.between(0.08, 0.16) : 0.02,
  };
}
