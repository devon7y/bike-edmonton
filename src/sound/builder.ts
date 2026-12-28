// @ts-nocheck
import { Thing, Trade } from '../world/schema.ts';
import { SoundSource } from './sources.ts';

export const ROW = 5;
const builderNumber = 32;
export const builder = {
  owner: 'sound',
  lods: [0, 1],
  build(e, runner) {
    const { points, shops, buildings, rings, ringPoints } = e.data.t;
    const list = [];
    const random = e.random('sound');
    const fn = (t, n, r, i, a = 1) => {
      list.push(t, n, e.street(n, r) + i, r, a);
    };
    const byKey = new Map();
    for (let i = 0; i < points.rows; i++) {
      const r = points.xz[2 * i] / 100;
      const i2 = points.xz[2 * i + 1] / 100;
      switch (points.kind[i]) {
        case Thing.Grate:
          fn(SoundSource.Grate, r, i2, 0, Math.min(1.5, 0.6 + points.a[i] / 1500));
          break;
        case Thing.SubwayEntrance:
          fn(SoundSource.Grate, r, i2, -1, 0.7);
          break;
        case Thing.Fountain:
          fn(SoundSource.Fountain, r, i2, 0.6);
          break;
        case Thing.SteamStack:
          fn(SoundSource.Steam, r, i2, 2);
          break;
        case Thing.FoodCart:
          fn(SoundSource.Cart, r, i2, 1);
          break;
        case Thing.Shed:
          if (random.chance(0.16)) {
            fn(SoundSource.Works, r, i2, random.between(5, 22));
          }
          break;
        case Thing.Bench:
          if (random.chance(0.1)) {
            fn(SoundSource.Bench, r, i2, 0.3);
          }
          break;
        case Thing.Tree: {
          const a = Math.floor((r - e.x0) / builderNumber) * 64 + Math.floor((i2 - e.z0) / builderNumber);
          byKey.set(a, (byKey.get(a) ?? 0) + Math.min(1.6, points.a[i] / 900));
          break;
        }
      }
    }
    for (const [t, n] of byKey) {
      fn(
        SoundSource.Tree,
        e.x0 + (Math.floor(t / 64) + 0.5) * builderNumber,
        e.z0 + ((t % 64) + 0.5) * builderNumber,
        6,
        n / 6,
      );
    }
    const byKey2 = new Map();
    for (let i = 0; i < buildings.rows; i++) {
      byKey2.set(buildings.id[i], i);
    }
    for (let i = 0; i < shops.rows; i++) {
      const t = shops.kind[i];
      const fan =
        t === Trade.Restaurant || t === Trade.Pizza || t === Trade.Asian || t === Trade.Deli || t === Trade.Bakery
          ? SoundSource.Fan
          : t === Trade.Laundry
            ? SoundSource.Dryer
            : t === Trade.Bar
              ? SoundSource.Bar
              : -1;
      if (fan === -1 || !random.chance(fan === SoundSource.Fan ? 0.35 : 1)) {
        continue;
      }
      const s = byKey2.get(shops.building[i]);
      if (s === undefined) {
        continue;
      }
      const point = rings.point[buildings.ring[s]];
      const point2 = rings.point[buildings.ring[s] + 1];
      const point3 = point + shops.edge[i];
      if (point3 >= point2) {
        continue;
      }
      const point4 = point3 + 1 < point2 ? point3 + 1 : point;
      const g = ringPoints.xz[2 * point3] / 100;
      const _ = ringPoints.xz[2 * point3 + 1] / 100;
      const v = ringPoints.xz[2 * point4] / 100 - g;
      const y = ringPoints.xz[2 * point4 + 1] / 100 - _;
      const distance = Math.hypot(v, y) || 1;
      const x = (shops.from[i] + shops.to[i]) / 200;
      fn(
        fan,
        g + (v * x - y * 0.5) / distance,
        _ + (y * x + v * 0.5) / distance,
        fan === SoundSource.Fan ? 3.2 : 1.4,
        random.between(0.6, 1.2),
      );
    }
    if (list.length) {
      runner.keep(Float32Array.from(list));
    }
  },
};
