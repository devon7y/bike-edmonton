// @ts-nocheck
import { Material, Style, Trade, Use } from '../world/schema.ts';
import '../places/chinatown/part-03.ts';
import { randomOf3 } from '../core/random.ts';
import { beside, edgesOf, isShop } from './claim.ts';
import { frontOf2, frontOf3, listFront } from './front.ts';
import { allOf, allTable } from './trades/all.ts';
import { Rooms, makeLook as makeLook2 } from './make-look.ts';
import { looksOf } from '../buildings/looks.ts';

const byKey = new WeakMap();
const byKey2 = new WeakMap();
const sideOf = (side) =>
  side.street + (Math.abs(side.nx) > Math.abs(side.nz) ? (side.nx > 0 ? '/e' : '/w') : side.nz > 0 ? '/s' : '/n');
const frontsOf = (side) => (Math.abs(side.nx) > Math.abs(side.nz) ? side.az + side.bz : side.ax + side.bx);
const frontsOf2 = (edge, beside, n) => n * (edge.nz * beside.nx - edge.nx * beside.nz);
const isFronts = (edge, beside, n) => frontsOf2(edge, beside, n) > 0.93;
const isFronts2 = (edge, beside, n) => frontsOf2(edge, beside, n) > 0.2;
const makeLook = (look, iron) => ({
  ...look,
  entry: {
    ...look.entry,
    wide: 0,
    deep: 0,
    splay: 0,
  },
  body: look.body === 'iron' && !iron ? 'metal' : look.body,
  outside: [],
});
export function frontsOf3(tile) {
  const t = byKey.get(tile.data);
  if (t) {
    return t;
  }
  const { id, style } = tile.data.t.buildings;
  const byKey2 = new Map();
  const list = [...edgesOf(tile).values()]
    .map((side) => ({
      e: side,
      side: sideOf(side),
      at: frontsOf(side),
    }))
    .sort((a, b) => (a.side < b.side ? -1 : a.side > b.side ? 1 : a.at - b.at));
  const byKey3 = new Map();
  const s = list.map(({ e: edge, side }) => {
    let rooms = byKey2.get(side);
    if (!rooms) {
      byKey2.set(side, (rooms = new Rooms()));
    }
    const house = makeFronts(tile, edge.building);
    const l = {
      place: tile.placeAt((edge.ax + edge.bx) / 2, (edge.az + edge.bz) / 2) ?? '',
      style: style[edge.building],
      iron: house.iron !== null,
      wall: house.wall,
    };
    const u = {
      edge,
      house,
      plans: edge.bays.map((bay, index) => {
        const a = id[edge.building] + '.' + edge.point + '.' + index;
        const draw = (e) => randomOf3(a + e, 1);
        if (!isShop(bay.kind) || bay.room) {
          return {
            bay,
            draw,
            look: null,
          };
        }
        for (const n of [-1, 1]) {
          if (index !== (n < 0 ? 0 : edge.bays.length - 1)) {
            continue;
          }
          const beside2 = beside(tile, edge, n);
          const beside3 = beside2 && byKey3.get(beside2);
          const beside4 = beside3 && beside3.plans[n < 0 ? beside3.plans.length - 1 : 0];
          if (
            beside4?.look &&
            isFronts(edge, beside2, n) &&
            (!bay.name || !beside4.bay.name || bay.name === beside4.bay.name)
          ) {
            return {
              bay,
              draw,
              look: makeLook(beside4.look, l.iron),
            };
          }
        }
        return {
          bay,
          draw,
          look: makeLook2(bay, edge, l, rooms, draw('look')),
        };
      }),
    };
    byKey3.set(edge, u);
    return u;
  });
  for (const { edge, plans } of s) {
    if (tile.data.t.buildings.top[edge.building] / 100 - edge.top < 3) {
      for (const plan of plans) {
        if (plan.look?.banner || plan.look?.tall) {
          plan.look = {
            ...plan.look,
            banner: false,
            tall: false,
          };
        }
      }
    }
  }
  for (const { edge, plans } of s) {
  }
  for (const beside2 of s) {
    for (const n of [-1, 1]) {
      const beside3 = beside(tile, beside2.edge, n);
      const beside4 = beside3 && byKey3.get(beside3);
      const plan = beside2.plans[n < 0 ? 0 : beside2.plans.length - 1];
      const plan2 = beside4?.plans[n < 0 ? beside4.plans.length - 1 : 0];
      if (plan.look && plan2?.look) {
        if (isFronts(beside2.edge, beside3, n)) {
          plan.meets = {
            ...plan.meets,
            [n < 0 ? 'left' : 'right']: frontOf2(plan2.look),
          };
        } else if (isFronts2(beside2.edge, beside3, n)) {
          plan.flat = beside2.edge.length < beside3.length;
        }
      }
    }
  }
  byKey.set(tile.data, s);
  return s;
}
export function frontsOf4(tile) {
  const t = byKey2.get(tile.data);
  if (t) {
    return t;
  }
  const n = frontsOf3(tile).flatMap(({ edge, plans }) =>
    plans.map(({ bay, look }, index) => {
      const a = (edge.bx - edge.ax) / edge.length;
      const o = (edge.bz - edge.az) / edge.length;
      const fn = (t) => ({
        x: edge.ax + a * t,
        z: edge.az + o * t,
      });
      const c = (bay.from + bay.to) / 2;
      const [l, d] = listFront(edge, bay, index, plans.length);
      const point = look ? frontOf3(look, d - l) : null;
      const doors =
        point && point[1] && look.gate !== 'down'
          ? [
              {
                ...fn(l + (point[0] + point[1]) / 2),
                wide: point[1] - point[0],
              },
            ]
          : !look && bay.kind !== Trade.Blank
            ? [
                {
                  ...fn(c),
                  wide: bay.kind === Trade.HomesDoor ? 1.2 : Math.min(3, d - l),
                },
              ]
            : [];
      return {
        trade: look?.trade ?? '',
        kind: look && allOf(look.trade) ? allTable[look.trade].kind : bay.kind,
        building: edge.building,
        ...fn(c),
        nx: edge.nx,
        nz: edge.nz,
        width: bay.to - bay.from,
        doors,
        awning: look?.awning?.deep ?? 0,
        shut: look?.gate === 'down',
      };
    }),
  );
  byKey2.set(tile.data, n);
  return n;
}
function makeFronts(pen, building) {
  const buildings = pen.data.t.buildings;
  const text = looksOf(pen, buildings.id[building]);
  const i = buildings.style[building] === Style.CastIron || buildings.wall[building] === Material.CastIron;
  const foot = text?.own.foot ??
    text?.own.flats?.baseFinish ??
    text?.wall ?? {
      surface: 'brick.red',
    };
  return {
    wall: foot,
    trim: text?.trim ?? {
      surface: 'stone.limestone',
    },
    homes: buildings.use[building] === Use.Homes || buildings.use[building] === Use.HomesOverShops,
    iron: i
      ? {
          surface: 'iron.painted',
          tint:
            foot.surface === 'iron.painted'
              ? foot.tint
              : [
                  buildings.wallRGB[building * 3],
                  buildings.wallRGB[building * 3 + 1],
                  buildings.wallRGB[building * 3 + 2],
                ],
          wear: 0.4,
        }
      : null,
  };
}
