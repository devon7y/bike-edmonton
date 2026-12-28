// @ts-nocheck
import { BuildingFlag, Side, Style } from '../world/schema.ts';
import { makeRandom } from '../core/random.ts';

const promise = new Set([Style.PrewarOffice, Style.PrewarFlats, Style.Loft, Style.MidcenturyOffice, Style.Unknown]);
const byKey = new WeakMap();
function ringsOf(list, list2) {
  const count = list.length;
  const list3 = list.map((point, index) => {
    const point2 = list[(index + 1) % count];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]) || 1;
    return [(point2[0] - point[0]) / distance, (point2[1] - point[1]) / distance, distance];
  });
  const list4 = [];
  for (let i = 0; i < count; i++) {
    const o = (i + count - 1) % count;
    const [s, c] = list3[o];
    const [l, u] = list3[i];
    const point = list[i];
    const f = list2[o];
    const p = list2[i];
    const m = s * u - c * l;
    if (Math.abs(m) < 0.08) {
      const e = Math.max(f, p);
      list4.push([point[0] + u * e, point[1] - l * e]);
      continue;
    }
    const h = point[0] + c * f;
    const g = point[1] - s * f;
    const _ = point[0] + u * p;
    const v = point[1] - l * p;
    const y = ((_ - h) * u - (v - g) * l) / m;
    list4.push([h + s * y, g + c * y]);
  }
  for (let i = 0; i < count; i++) {
    const point = list4[i];
    const point2 = list4[(i + 1) % count];
    const o = (point2[0] - point[0]) * list3[i][0] + (point2[1] - point[1]) * list3[i][1];
    if (o < Math.min(list3[i][2] * 0.5, 0.3) || o > list3[i][2] * 1.8 + 4) {
      return null;
    }
  }
  return list4;
}
function ringsOf2(ring, sides, n) {
  const count = ring.length;
  let distance = 0;
  let index = 0;
  ring.forEach((point, index2) => {
    const distance2 = Math.hypot(point[0] - ring[0][0], point[1] - ring[0][1]);
    if (distance2 > distance) {
      distance = distance2;
      index = index2;
    }
  });
  const seen = new Set([0, index]);
  const fn = (t, i) => {
    const ring2 = ring[t];
    const ring3 = ring[i % count];
    const l = ring3[0] - ring2[0];
    const u = ring3[1] - ring2[1];
    const distance = Math.hypot(l, u) || 1;
    let f = n;
    let p = -1;
    for (let n = t + 1; n < i; n++) {
      const t = Math.abs((ring[n][0] - ring2[0]) * u - (ring[n][1] - ring2[1]) * l) / distance;
      if (t > f) {
        f = t;
        p = n;
      }
    }
    if (p >= 0) {
      seen.add(p);
      fn(t, p);
      fn(p, i);
    }
  };
  fn(0, index);
  fn(index, count);
  const list = [...seen].sort((a, b) => a - b);
  return list.length < 3
    ? null
    : {
        ring: list.map((t) => ring[t]),
        sides: list.map((n, index) => {
          const count2 = index + 1 < list.length ? list[index + 1] : count;
          let o = n;
          let distance = 0;
          for (let t = n; t < count2; t++) {
            const ring2 = ring[t];
            const ring3 = ring[(t + 1) % count];
            const distance2 = Math.hypot(ring3[0] - ring2[0], ring3[1] - ring2[1]);
            if (distance2 > distance) {
              distance = distance2;
              o = t;
            }
          }
          return sides[o];
        }),
      };
}
function ringsOf3(ring) {
  let t = 0;
  for (let n = 0, count = ring.length - 1; n < ring.length; count = n++) {
    t += ring[count][0] * ring[n][1] - ring[n][0] * ring[count][1];
  }
  return Math.abs(t / 2);
}
export function ringsOf4(e) {
  const { height, year, ring } = e;
  const i = ringsOf3(ring);
  if (!promise.has(e.style) || year < 1916 || year > 1961 || height < 41 || i < 330 || ring.length > 60) {
    return null;
  }
  const fn = makeRandom(e.id ^ 6192044);
  const floors = e.floors > 4 ? e.floors : Math.round(height / 3.6);
  const ground = Math.max(4, Math.min(7, e.ground || 5));
  const c = (height - ground) / Math.max(1, floors - 1);
  if (fn() < (height > 70 ? 0.06 : 0.28)) {
    return null;
  }
  const fn2 = (e) => ground + Math.round((e - ground) / c) * c;
  const list = [];
  const h = Math.sqrt(i);
  if (height > 84) {
    let height2 = height * (0.36 + fn() * 0.16);
    const n = 2 + Math.floor(fn() * 3);
    for (let i = 0; i < n; i++) {
      list.push({
        at: fn2(height2),
        by: h * (0.045 + fn() * 0.035),
      });
      height2 += c * (2 + Math.floor(fn() * 3));
    }
    if (fn() < 0.7) {
      list.push({
        at: fn2(height - c * (2 + Math.floor(fn() * 3))),
        by: h * 0.06,
      });
    }
  } else {
    let height2 = height * (0.6 + fn() * 0.16);
    const n = height > 56 ? 2 + Math.floor(fn() * 2) : 1 + Math.floor(fn() * 2);
    for (let i = 0; i < n && height2 < height - c * 0.9; i++) {
      list.push({
        at: fn2(height2),
        by: Math.min(4.5, h * (0.055 + fn() * 0.045)),
      });
      height2 += c * (1 + Math.floor(fn() * 3));
    }
  }
  const list2 = [];
  let ring2 = ring;
  let sides = ring.map((e, index) => index);
  let from = 0;
  for (const egg of list) {
    if (egg.at < from + c * 0.9 || egg.at > height - c * 0.9) {
      continue;
    }
    const by = Math.max(1.6, egg.by);
    const fn = (t, list) =>
      ringsOf(
        t,
        list.map((t) => (e.party?.[t] ? 0 : by)),
      );
    let ring = fn(ring2, sides);
    let sides2 = sides;
    for (const e of [by * 0.6, by * 1.1, by * 2]) {
      if (ring) {
        break;
      }
      const tier = ringsOf2(ring2, sides, e);
      if (tier) {
        ring = fn(tier.ring, tier.sides);
        sides2 = tier.sides;
      }
    }
    if (!ring || ringsOf3(ring) < Math.max(130, i * 0.24)) {
      break;
    }
    list2.push({
      ring: ring2,
      sides,
      from,
      to: egg.at,
    });
    ring2 = ring;
    sides = sides2;
    from = egg.at;
  }
  if (list2.length) {
    list2.push({
      ring: ring2,
      sides,
      from,
      to: height,
    });
    return list2;
  }
  return null;
}
export function ringsOf5(tile) {
  let tile2 = byKey.get(tile);
  if (!tile2) {
    const data = ringsOf6(tile);
    byKey.set(
      tile,
      (tile2 =
        data === tile.data
          ? tile
          : {
              ...tile,
              data,
            }),
    );
    byKey.set(tile2, tile2);
  }
  return tile2;
}
function ringsOf6(tile) {
  const { data } = tile;
  const buildings = data.t.buildings;
  const rings = data.t.rings;
  const ringPoints = data.t.ringPoints;
  const list = [];
  for (let i = 0; i < buildings.rows; i++) {
    if (
      buildings.flags[i] & (BuildingFlag.Part | BuildingFlag.HasParts) ||
      buildings.bottom[i] ||
      buildings.ring[i + 1] - buildings.ring[i] !== 1 ||
      buildings.top[i] < 4100
    ) {
      continue;
    }
    const override = tile.override(buildings.id[i]);
    if (override && (override.gone || override.height || override.settings?.steps === false)) {
      continue;
    }
    const point = rings.point[buildings.ring[i]];
    const point2 = rings.point[buildings.ring[i] + 1];
    const ring = [];
    const party = [];
    for (let point3 = point; point3 < point2; point3++) {
      ring.push([ringPoints.xz[point3 * 2] / 100, ringPoints.xz[point3 * 2 + 1] / 100]);
      party.push(ringPoints.edge[point3] === Side.Party && ringPoints.hidden[point3] > 150);
    }
    const tiers = ringsOf4({
      id: buildings.id[i],
      style: buildings.style[i],
      year: override?.year ?? buildings.year[i],
      height: buildings.top[i] / 100,
      floors: buildings.floors[i],
      ground: buildings.groundH[i] / 100,
      ring,
      party,
    });
    if (tiers) {
      list.push({
        i,
        tiers,
      });
    }
  }
  if (!list.length) {
    return data;
  }
  const list2 = [];
  const l = {
    xz: [],
    from: [],
  };
  const list3 = [];
  const list4 = [];
  for (const { i, tiers } of list) {
    tiers.forEach((tier, index) => {
      list2.push(i);
      list3.push(tier.ring.length);
      list4.push([Math.round(tier.from * 100), Math.round(tier.to * 100), +(index === tiers.length - 1)]);
      const point = rings.point[buildings.ring[i]];
      tier.ring.forEach((point2, index) => {
        l.xz.push(Math.round(point2[0] * 100), Math.round(point2[1] * 100));
        l.from.push(point + tier.sides[index]);
      });
    });
  }
  const rows = buildings.rows;
  const rows2 = ringPoints.rows;
  const rows3 = rings.rows;
  const fn = (array, t, fn) => {
    const table = new array.constructor(array.length + t);
    table.set(array);
    fn(table);
    return table;
  };
  const list5 = {
    ...buildings,
    rows: rows + list2.length,
  };
  for (const [key, building] of Object.entries(buildings)) {
    if (typeof building == 'number' || key === 'ring') {
      continue;
    }
    const building2 = building;
    const count = building2.length / rows;
    list5[key] = fn(building2, list2.length * count, (list) =>
      list2.forEach((t, index) => {
        for (let i = 0; i < count; i++) {
          list[(rows + index) * count + i] = building2[t * count + i];
        }
      }),
    );
  }
  const buildings2 = list5;
  list2.forEach((e, index) => {
    const rows2 = rows + index;
    const [i, o] = list4[index];
    buildings2.parent[rows2] = buildings.id[e];
    buildings2.id[rows2] = (buildings.id[e] ^ Math.imul(index + 1, 2654435761)) >>> 0;
    buildings2.flags[rows2] = (buildings.flags[e] | BuildingFlag.Part) & ~BuildingFlag.HasParts;
    buildings2.flags[e] |= BuildingFlag.HasParts;
    buildings2.bottom[rows2] = i;
    buildings2.top[rows2] = o;
    buildings2.floors[rows2] = Math.max(1, Math.round((buildings.floors[e] * (o - i)) / Math.max(1, buildings.top[e])));
    if (o < buildings.top[e]) {
      buildings2.roofH[rows2] = 0;
    }
  });
  buildings2.ring = fn(buildings.ring, list2.length, (list) =>
    list2.forEach((t, index) => {
      list[rows + 1 + index] = rows3 + index + 1;
    }),
  );
  const rings2 = {
    ...rings,
    rows: rows3 + list2.length,
    point: fn(rings.point, list2.length, (list) => {
      let rows = rows2;
      list3.forEach((n, index) => {
        rows += n;
        list[rows3 + 1 + index] = rows;
      });
    }),
  };
  const ringPoints2 = {
    ...ringPoints,
    rows: rows2 + l.from.length,
  };
  for (const [key, ringPoint] of Object.entries(ringPoints)) {
    if (typeof ringPoint == 'number') {
      continue;
    }
    const ringPoint2 = ringPoint;
    const r = key === 'xz' ? 2 : 1;
    ringPoints2[key] = fn(ringPoint2, l.from.length * r, (list) =>
      l.from.forEach((t, index) => {
        if (r === 2) {
          list[(rows2 + index) * 2] = l.xz[index * 2];
          list[(rows2 + index) * 2 + 1] = l.xz[index * 2 + 1];
        } else {
          list[rows2 + index] = ringPoint2[t];
        }
      }),
    );
  }
  return {
    ...data,
    t: {
      ...data.t,
      buildings: buildings2,
      rings: rings2,
      ringPoints: ringPoints2,
    },
  };
}
