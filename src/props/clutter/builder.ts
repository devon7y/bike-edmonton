// @ts-nocheck
import { Thing } from '../../world/schema.ts';
import { makeOut } from '../../core/make/make.ts';
import { lookupOf8 } from '../../places/lookup.ts';
import '../../shops/fronts.ts';
import { spotOf3 } from '../spot.ts';
import '../../street/ground-height.ts';
import { Room } from './room.ts';
import { drawShed, drawShed2, makeShed, y0 } from './shed.ts';
import '../../street/kerb-use.ts';
import { inGap } from '../../places/gaps.ts';

const builderNumber = (Math.PI * 2) / 65536;
const builderNumber2 = Math.PI / 2;
const builderList = ['newsRed', 'newsBlue', 'newsYellow', 'newsGreen', 'newsWhite', 'newsBlack'];
const builderList2 = ['bagA', 'bagB', 'bagC', 'bagD'];
const builderList3 = ['bagClearA', 'bagClearB'];
const builderList4 = ['bikeBlack', 'bikeBlack', 'bikeRed', 'bikeBlue', 'bikeGreen'];
const builderList5 = ['courierBlack', 'courierOrange', 'courierTeal', 'courierBlack'];
class Cues {
  tile;
  out;
  room;
  steam = [];
  birds = [];
  keepers = [];
  constructor(tile, out) {
    this.tile = tile;
    this.out = out;
    this.room = new Room(tile.data);
  }
  nearCorner(e, t) {
    const points = this.tile.data.t.points;
    let distance = 99;
    for (let i = 0; i < points.rows; i++) {
      if (points.kind[i] === Thing.Ramp) {
        distance = Math.min(distance, Math.hypot(points.xz[2 * i] / 100 - e, points.xz[2 * i + 1] / 100 - t));
      }
    }
    return distance > 4.5 && distance < 17;
  }
  mood(x, z) {
    return lookupOf8(x, z)?.mood ?? builderTable;
  }
  put(e, x, y, yaw, i = 1, a = 0, o = 16777215) {
    this.out.stand('clutter.' + e, x, this.tile.street(x, y) + a, y, yaw, i, o);
  }
  cart(e, t, n, r) {
    const i = e === 'cartHalal' || e === 'cartGyro' || e === 'cartCoffee';
    const street = this.tile.street(t, n);
    const cos = -Math.cos(r);
    const sin = -Math.sin(r);
    const sin2 = Math.sin(r);
    const cos2 = -Math.cos(r);
    this.put(e, t, n, r);
    this.block(t, n, r, i ? 2.7 : e === 'cartFruit' ? 2.4 : 1.8, i ? 0.7 : 0.45, 2);
    if (i && e !== 'cartCoffee') {
      this.steam.push(t - cos * 0.7 - sin2 * 0.2, street + 2.7, n - sin * 0.7 - cos2 * 0.2, 0.34);
    }
    const u = e === 'cartCoffee' ? 0.55 : i ? 0.15 : e === 'cartFruit' ? -1.35 : -1.2;
    const d = i ? 0.35 : 0.1;
    this.keepers.push(t + cos * u - sin2 * d, street + (i ? 0.4 : 0), n + sin * u - cos2 * d, r);
  }
  block(e, t, n, r, i, a) {
    if (this.out.lod) {
      return;
    }
    const o = (Math.cos(n) * Math.max(0, r - i * 2)) / 2;
    const s = (Math.sin(n) * Math.max(0, r - i * 2)) / 2;
    this.out.wall(e - o, t - s, e + o, t + s, i, a);
  }
}
const builderTable = {};
const builderOf = (random, t = 0.22) => {
  const n = Math.round(255 * (1 - t * random()));
  return (n << 16) | (n << 8) | n;
};
export const builder = {
  owner: 'clutter',
  lods: [0, 1],
  build(tile, out) {
    if (!tile.data.t.points.rows && !tile.data.t.lines.rows) {
      return;
    }
    const cues = new Cues(tile, out);
    doBuilder(cues);
    if (cues.steam.length || cues.birds.length || cues.keepers.length) {
      out.keep({
        steam: Float32Array.from(cues.steam),
        birds: Float32Array.from(cues.birds),
        keepers: Float32Array.from(cues.keepers),
      });
    }
  },
};
function builderOf2({ tile }, x, z, r, i, a) {
  const sin = Math.sin(r);
  const cos = -Math.cos(r);
  const cos2 = Math.cos(r);
  const sin2 = Math.sin(r);
  for (let i2 = 0; i2 < 2.6; i2 += 0.2) {
    const x2 = x - sin * i2;
    const z2 = z - cos * i2;
    if (
      [-0.5, 0, 0.5].every((t) =>
        [-0.5, 0.5].every((n) => !spotOf3(tile, x2 + cos2 * i * t + sin * a * n, z2 + sin2 * i * t + cos * a * n)),
      )
    ) {
      return [x2, z2];
    }
  }
  return null;
}
function doBuilder(extra) {
  const { tile } = extra;
  const points = tile.data.t.points;
  for (let i = 0; i < points.rows; i++) {
    const i2 = points.kind[i];
    const x = points.xz[2 * i] / 100;
    const z = points.xz[2 * i + 1] / 100;
    const angle = points.yaw[i] * builderNumber;
    if (i2 === Thing.Tree || i2 === Thing.ParkedCar || i2 === Thing.Lamp) {
      continue;
    }
    const text = Thing[i2];
    const random = tile.random('point' + points.xz[2 * i] + ',' + points.xz[2 * i + 1]);
    if (i2 === Thing.Shed) {
      if (!inGap(x, z, text)) {
        doBuilder5(extra, x, z, angle, (points.a[i] || 1200) / 100, (points.b[i] || 300) / 100, random);
      }
    } else if (i2 === Thing.FoodCart) {
      if (inGap(x, z, text)) {
        continue;
      }
      const point = builderOf2(extra, x, z, angle, 2.6, 1.7);
      if (point) {
        extra.cart(
          random.choose([
            'cartHalal',
            'cartHalal',
            'cartGyro',
            'cartDogs',
            'cartDogs',
            'cartDogsRed',
            'cartCoffee',
            'cartFruit',
            'cartFruit',
            'cartNuts',
          ]),
          point[0],
          point[1],
          angle + Math.PI + random.between(-0.04, 0.04),
        );
      }
    } else if (i2 === Thing.Newsstand) {
      if (inGap(x, z, text)) {
        continue;
      }
      const point = builderOf2(extra, x, z, angle, 3.9, 2.1);
      if (point) {
        extra.put(random.chance(0.8) ? 'newsstand' : 'newsstandShut', point[0], point[1], angle + Math.PI);
        extra.block(point[0], point[1], angle, 3.9, 0.75, 2.6);
      }
    } else if (i2 === Thing.NewsBox) {
      if (inGap(x, z, text)) {
        continue;
      }
      doBuilder2(extra, x, z, angle, Math.max(1, Math.min(5, points.a[i] || 1 + random.whole(3))), random);
    } else if (i2 === Thing.LinkKiosk) {
      if (inGap(x, z, text)) {
        continue;
      }
      extra.put('pillar', x, z, angle);
      extra.block(x, z, angle + builderNumber2, 0.9, 0.16, 2.9);
    } else if (i2 === Thing.SteamStack) {
      if (inGap(x, z, text)) {
        continue;
      }
      const [n, r] = builderOf3(extra, x, z);
      extra.put('chimney', n, r, angle);
      extra.block(n, r, angle, 0.6, 0.4, 3);
      extra.room.add(n, r, 1.4);
      extra.steam.push(n, tile.street(n, r) + 3.1, r, 1);
      for (let i = 0; i < 4; i++) {
        if (random.chance(0.7)) {
          const i2 = angle + builderNumber2 / 2 + i * builderNumber2;
          extra.put(
            random.chance(0.6) ? 'cone' : 'drum',
            n + Math.sin(i2) * 0.85,
            r - Math.cos(i2) * 0.85,
            random() * 6,
          );
        }
      }
    } else if (i2 === Thing.TrashBags) {
      if (!inGap(x, z, text)) {
        doBuilder4(extra, x, z, angle, Math.max(2, points.a[i]), random);
      }
    } else if (i2 === Thing.BikeRack) {
      const t = Math.max(1, (points.a[i] || 90) / 100);
      const i2 = Math.max(1, Math.round(t / 0.9));
      for (let i = 0; i < i2; i++) {
        for (const n of [-1, 1]) {
          if (random.chance(0.42)) {
            const r = (i - (i2 - 1) / 2) * 0.9 + n * 0.2;
            doBuilder3(
              extra,
              x + Math.cos(angle) * r,
              z + Math.sin(angle) * r,
              i2 > 1
                ? angle - builderNumber2 + (random.chance(0.5) ? Math.PI : 0)
                : angle + (random.chance(0.5) ? Math.PI : 0),
              random,
            );
          }
        }
      }
    } else if (i2 === Thing.Manhole && points.sub[i] === 0 && random() < 0.035 * (extra.mood(x, z).steam ?? 1)) {
      extra.steam.push(x, tile.street(x, z) + 0.02, z, 0.42);
    }
  }
}
function builderOf3(extra, x, z) {
  const points = extra.tile.data.t.points;
  for (let i = 0.5; i < 14; i += 0.5) {
    for (let i2 = 0; i2 < 16; i2++) {
      const o = (i2 * Math.PI) / 8;
      const sin = Math.sin(o);
      const cos = -Math.cos(o);
      if (!extra.room.walk(x + sin * i, z + cos * i)) {
        continue;
      }
      const x2 = x + sin * (i - 1.2);
      const z2 = z + cos * (i - 1.2);
      let f = i < 1.3;
      for (let i = 0; !f && i < points.rows; i++) {
        f =
          points.kind[i] === Thing.ParkedCar &&
          Math.hypot(points.xz[2 * i] / 100 - x2, points.xz[2 * i + 1] / 100 - z2) < 3.9;
      }
      return f ? [x + sin * (i + 0.6), z + cos * (i + 0.6)] : [x2, z2];
    }
  }
  return [x, z];
}
function doBuilder2(extra, x, z, r, i, random) {
  if (i > 3 && random.chance(0.3)) {
    extra.put('newsRack', x, z, r);
    extra.block(x, z, r, 1.9, 0.25, 1.2);
    return;
  }
  let whole = -1;
  for (let i2 = 0; i2 < i; i2++) {
    let whole2 = random.whole(builderList.length);
    if (whole2 === whole) {
      whole2 = (whole2 + 1) % builderList.length;
    }
    whole = whole2;
    const l = (i2 - (i - 1) / 2) * 0.54;
    extra.put(
      builderList[whole2],
      x + Math.cos(r) * l,
      z + Math.sin(r) * l,
      r + random.between(-0.1, 0.1),
      random.between(0.95, 1.03),
      0,
      builderOf(random),
    );
  }
  extra.block(x, z, r, i * 0.54, 0.24, 1.1);
}
function doBuilder3(extra, x, z, angle, random, a = false) {
  extra.put(
    a || random.chance(0.16) ? random.choose(builderList5) : random.choose(builderList4),
    x,
    z,
    angle + builderNumber2 + random.between(-0.09, 0.09),
    random.between(0.97, 1.04),
    0,
    builderOf(random, 0.3),
  );
  extra.block(x, z, angle + builderNumber2, 1.6, 0.12, 1);
}
function doBuilder4(extra, x, z, angle, i, random) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const sin2 = Math.sin(angle);
  const cos2 = -Math.cos(angle);
  const chance = random.chance(0.34);
  const chance2 = random.chance(0.3);
  const f = Math.max(2, Math.ceil(i * 0.7));
  const p = f > 5 ? 2 : 1;
  const m = Math.ceil(f / p);
  const fn = (r, i, f) => {
    const choose = (chance2 ? random.chance(0.5) : chance) ? random.choose(builderList3) : random.choose(builderList2);
    extra.put(
      choose,
      x + cos * r - sin2 * i,
      z + sin * r - cos2 * i,
      random() * 6.28,
      random.between(0.86, 1.12),
      f,
      builderOf(random, 0.1),
    );
  };
  for (let i = 0; i < f; i++) {
    fn(
      ((i % m) - (m - 1) / 2) * 0.56 + random.between(-0.09, 0.09),
      Math.floor(i / m) * 0.5 - (p - 1) * 0.25 + random.between(-0.07, 0.07),
      -0.01,
    );
  }
  for (let e = f; e < i; e++) {
    fn((e - f - (i - f - 1) / 2) * 0.6 + random.between(-0.15, 0.15), random.between(-0.1, 0.1), 0.36);
  }
  const g = (m / 2) * 0.56 + 0.55;
  const random2 = random();
  if (random2 < 0.5) {
    const i = random.chance(0.5) ? g : -g;
    extra.put(
      random2 < 0.2 ? 'flats' : random2 < 0.36 ? 'cartons' : 'flatsUp',
      x + cos * i,
      z + sin * i,
      angle + random.between(-0.4, 0.4),
      random.between(0.8, 1),
      0,
      builderOf(random),
    );
  }
  extra.block(x, z, angle, (f / p) * 0.56, 0.28 * p, 0.55);
}
function doBuilder5(glass, x, z, r, length, a, random) {
  const { tile, out } = glass;
  const point = [Math.cos(r), Math.sin(r)];
  const point2 = [Math.sin(r), -Math.cos(r)];
  const fn = (e, r) => [x - point[0] * e + point2[0] * r, z - point[1] * e + point2[1] * r];
  const depth = Math.max(2, Math.min(a, 5));
  const m = length / 2;
  const point3 = fn(-m + 0.3, depth * 0.6);
  const point4 = fn(m - 0.3, depth * 0.6);
  const street = tile.street(point3[0], point3[1]);
  const street2 = tile.street(point4[0], point4[1]);
  const seed = random.whole(997);
  const glow = {
    length,
    depth,
    seed,
  };
  const out2 = makeOut(out, random)
    .at(x, (street + street2) / 2, z, r - Math.PI)
    .turn(0, 0, Math.atan2(street2 - street, length - 0.6));
  drawShed(out2, glow);
  const bay = makeShed(glow);
  for (const t of bay.x) {
    for (const n of [bay.front, bay.back]) {
      const [r, i] = fn(-t, n);
      glass.room.add(r, i, 0.25);
      if (!out.lod) {
        out.wall(r, i, r, i, 0.07, 2.6);
      }
    }
  }
  const C = builderOf4(glass, x, z);
  if (length > 8 && C > 9 && random.chance(0.45)) {
    drawShed2(out2, {
      length,
      y0,
      y1: Math.min(C + 0.6, y0 + 4 + 2 * random.whole(9)),
      seed,
    });
  }
}
function builderOf4(glass, x, z) {
  const { buildings, rings, ringPoints } = glass.tile.data.t;
  let distance = 1.2;
  let s = 0;
  for (let i = 0; i < buildings.rows; i++) {
    for (
      let point = rings.point[buildings.ring[i]], point2 = point, point3 = rings.point[buildings.ring[i] + 1];
      point < point3;
      point++
    ) {
      const point4 = point + 1 < point3 ? point + 1 : point2;
      const d = ringPoints.xz[2 * point] / 100;
      const f = ringPoints.xz[2 * point + 1] / 100;
      const p = ringPoints.xz[2 * point4] / 100 - d;
      const m = ringPoints.xz[2 * point4 + 1] / 100 - f;
      const h = p * p + m * m || 1;
      const g = Math.max(0, Math.min(1, ((x - d) * p + (z - f) * m) / h));
      const distance2 = Math.hypot(d + p * g - x, f + m * g - z);
      if (distance2 < distance) {
        distance = distance2;
        s = buildings.top[i] / 100;
      }
    }
  }
  return s;
}
