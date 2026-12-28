// @ts-nocheck
import { BuildingFlag, Side, Style, Trade, Use } from '../world/schema.ts';
import { foundOf2 } from '../places/found.ts';

export const isShop = (kind) => kind < Trade.HomesDoor;
const claimNumber = 3.05;
const byKey = new WeakMap();
const claimOf = (e, point) => e + '/' + point;
const makeClaim = (from, to) => ({
  from,
  to,
  kind: Trade.Blank,
  name: '',
  houseNo: 0,
});
const claimTable = {
  lobby: Trade.OfficeLobby,
  gate: Trade.GarageDoor,
  blank: Trade.Blank,
  stoop: Trade.HomesDoor,
  loading: Trade.Loading,
};
const claimOf2 = (trade) => claimTable[trade] ?? Trade.Other;
const claimList = [4.2, 8.5];
const claimList2 = [
  Trade.Fashion,
  Trade.Shoes,
  Trade.Cafe,
  Trade.Restaurant,
  Trade.Bar,
  Trade.Deli,
  Trade.Bakery,
  Trade.Beauty,
  Trade.Books,
  Trade.Hardware,
  Trade.Florist,
  Trade.Laundry,
  Trade.Pizza,
  Trade.Liquor,
  Trade.Gallery,
  Trade.Jewellery,
  Trade.Pharmacy,
  Trade.Furniture,
  Trade.Vacant,
];
export function edgesOf(tile) {
  let t = byKey.get(tile.data);
  if (!t) {
    byKey.set(tile.data, (t = claimOf3(tile)));
  }
  return t;
}
export function shopTop(tile, t, point) {
  const { id } = tile.data.t.buildings;
  return edgesOf(tile).get(claimOf(t < id.length ? id[t] : t, point))?.top ?? 0;
}
export function beside(pen, edge, n) {
  const count = edge.count ?? 0;
  return count
    ? edgesOf(pen).get(claimOf(pen.data.t.buildings.id[edge.building], (edge.point + n + count) % count))
    : undefined;
}
function claimOf3(tile) {
  const { buildings, rings, ringPoints, shops } = tile.data.t;
  const strings = tile.data.strings;
  const byKey = new Map();
  const byKey2 = new Map();
  for (let i = 0; i < shops.rows; i++) {
    const t = shops.building[i] + '/' + shops.edge[i];
    let list = byKey2.get(t);
    if (!list) {
      byKey2.set(t, (list = []));
    }
    list.push({
      from: shops.from[i] / 100,
      to: shops.to[i] / 100,
      kind: shops.kind[i],
      name: strings[shops.name[i]],
      houseNo: shops.houseNo[i],
    });
  }
  for (let building = 0; building < buildings.rows; building++) {
    const override = tile.override(buildings.id[building]);
    if (buildings.flags[building] & BuildingFlag.Part || override?.gone || override?.settings?.shops === false) {
      continue;
    }
    const point = rings.point[buildings.ring[building]];
    const count = rings.point[buildings.ring[building] + 1] - point;
    const list = foundOf2(buildings.id[building]);
    const fn2 = (e) => ringPoints.edge[point + ((e + count) % count)];
    const from = list.length
      ? Array.from(
          {
            length: count,
          },
          (_, index) => index,
        )
          .filter((e) => fn2(e) === Side.Street || fn2(e) === Side.Open)
          .sort((a, b) => fn(point + b, point + ((b + 1) % count)) - fn(point + a, point + ((a + 1) % count)))
      : [];
    for (let point2 = 0; point2 < count; point2++) {
      const o = fn2(point2);
      if (o === Side.Party || o === Side.Court || o === Side.Rear) {
        continue;
      }
      const point3 = point + point2;
      const point4 = point + ((point2 + 1) % count);
      const to = fn(point3, point4);
      if (to < 1.6) {
        continue;
      }
      const list2 = list.filter((e) => from[e.edge ?? 0] === point2);
      if (list2.some((look) => look.trade === 'none')) {
        continue;
      }
      const bays =
        byKey2.get(buildings.id[building] + '/' + point2) ??
        (shops.rows ? [] : claimOf5(tile, building, point3, to, o));
      const bays2 = list2.length ? claimOf4(list2, bays, to) : bays;
      if (
        !bays2.some((bay) => bay.kind !== Trade.HomesDoor && bay.kind !== Trade.Blank) ||
        (!list2.length &&
          bays2.every((bay) => !isShop(bay.kind) && bay.kind !== Trade.GarageDoor && bay.kind !== Trade.Loading))
      ) {
        continue;
      }
      const ax = ringPoints.xz[point3 * 2] / 100;
      const az = ringPoints.xz[point3 * 2 + 1] / 100;
      const bx = ringPoints.xz[point4 * 2] / 100;
      const bz = ringPoints.xz[point4 * 2 + 1] / 100;
      const nx = -(bz - az) / to;
      const nz = (bx - ax) / to;
      const base = buildings.baseY[building] / 100;
      const M = Math.max(tile.street(ax + nx * 0.4, az + nz * 0.4), tile.street(bx + nx * 0.4, bz + nz * 0.4)) - base;
      const front = tile.override(buildings.id[building])?.groundFloor ?? buildings.groundH[building] / 100;
      const front2 = Math.max(front, M + claimNumber);
      if (!(buildings.top[building] / 100 < front2 + 0.2 && buildings.top[building] / 100 < claimNumber)) {
        byKey.set(claimOf(buildings.id[building], point2), {
          building,
          point: point2,
          ax,
          az,
          bx,
          bz,
          nx,
          nz,
          length: to,
          base,
          top: Math.min(front2, buildings.top[building] / 100),
          street: strings[ringPoints.street[point3]] ?? '',
          setback: ringPoints.setback[point3] / 10,
          cornerLeft: fn2(point2 - 1) !== Side.Party,
          cornerRight: fn2(point2 + 1) !== Side.Party,
          count,
          bays: bays2,
        });
      }
    }
  }
  return byKey;
  function fn(e, t) {
    return (
      Math.hypot(ringPoints.xz[t * 2] - ringPoints.xz[e * 2], ringPoints.xz[t * 2 + 1] - ringPoints.xz[e * 2 + 1]) / 100
    );
  }
}
function claimOf4(list, bays, to) {
  const r = list
    .map((front) => ({
      from: Math.max(0, front.from ?? 0),
      to: Math.min(to, front.to ?? to),
      kind: claimOf2(front.trade),
      name: '',
      houseNo: 0,
      front,
    }))
    .filter((e) => e.to - e.from > 0.6)
    .sort((a, b) => a.from - b.from);
  const list2 = [];
  let to2 = 0;
  const fn = (e, n) => {
    for (const bay of bays) {
      const from = Math.max(e, bay.from);
      const to = Math.min(n, bay.to);
      if (to - from > 1.4) {
        list2.push({
          ...bay,
          from,
          to,
        });
      }
    }
  };
  for (const e of r) {
    if (e.from > to2 + 0.05) {
      fn(to2, e.from);
    }
    list2.push({
      ...e,
      from: Math.max(to2, e.from),
    });
    to2 = e.to;
  }
  if (to > to2 + 0.05) {
    fn(to2, to);
  }
  const list3 = [];
  to2 = 0;
  for (const e of list2) {
    if (e.from > to2 + 0.05) {
      list3.push(makeClaim(to2, e.from));
    } else {
      e.from = to2;
    }
    list3.push(e);
    to2 = e.to;
  }
  if (to > to2 + 0.05) {
    list3.push(makeClaim(to2, to));
  }
  return list3;
}
function claimOf5(tile, building, point, to, c) {
  const { buildings, ringPoints } = tile.data.t;
  const use = buildings.use[building];
  const style = buildings.style[building];
  if (c !== Side.Street || to < 3) {
    return [];
  }
  const random = tile.random(buildings.id[building] + point);
  const string2 = tile.data.strings[ringPoints.street[point]] ?? '';
  const h =
    /Avenue|Broadway|Bowery|Canal|Houston|Delancey|Grand|Spring|Prince|Bleecker|Orchard|Mott|Mulberry|Ludlow|Greene|Wooster|Mercer/.test(
      string2,
    );
  const g =
    use === Use.HomesOverShops ||
    use === Use.Shops ||
    use === Use.Hotel ||
    ((use === Use.Loft || use === Use.Office) && (h || random() < 0.5)) ||
    (use === Use.Unknown && h);
  if (use === Use.Garage) {
    return [
      {
        from: 0,
        to,
        kind: Trade.GarageDoor,
        name: '',
        houseNo: 0,
      },
    ];
  }
  if (!g) {
    return use === Use.Office ||
      use === Use.Loft ||
      (use === Use.Homes && (style === Style.PostwarFlats || style === Style.PrewarFlats))
      ? [
          {
            from: 0,
            to,
            kind: Trade.OfficeLobby,
            name: '',
            houseNo: 0,
          },
        ]
      : [];
  }
  const voice = [];
  const v =
    use === Use.HomesOverShops && to > 5
      ? 1.9
      : use === Use.Office || use === Use.Loft || use === Use.Hotel
        ? Math.min(6, to * 0.3)
        : 0;
  const to2 = to - v;
  const b = Math.max(1, Math.round(to2 / random.between(claimList[0], claimList[1])));
  const x = random() < 0.5;
  let from = x ? v : 0;
  for (let i = 0; i < b; i++) {
    voice.push({
      from,
      to: from + to2 / b,
      kind: random.choose(claimList2),
      name: '',
      houseNo: ringPoints.houseNo[point],
    });
    from += to2 / b;
  }
  if (v) {
    const e = {
      from: x ? 0 : to2,
      to: x ? v : to,
      kind: use === Use.HomesOverShops ? Trade.HomesDoor : Trade.OfficeLobby,
      name: '',
      houseNo: ringPoints.houseNo[point],
    };
    if (x) {
      voice.unshift(e);
    } else {
      voice.push(e);
    }
  }
  return voice;
}
