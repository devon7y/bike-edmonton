// @ts-nocheck
import { Side, Style, Thing, Trade, Use } from '../../world/schema.ts';
import { ctx } from './places.ts';

const builderNumber = (Math.PI * 2) / 65536;
const byKey = new Map([
  [Trade.Deli, ctx.deli],
  [Trade.Bakery, ctx.deli],
  [Trade.Grocery, ctx.shop],
  [Trade.Pizza, ctx.shop],
  [Trade.Florist, ctx.shop],
  [Trade.Hardware, ctx.shop],
  [Trade.Beauty, ctx.shop],
  [Trade.Laundry, ctx.shop],
  [Trade.Cafe, ctx.cafe],
]);
const byKey2 = new Map([
  [Thing.FoodCart, ctx.cart],
  [Thing.BusStop, ctx.bus],
  [Thing.SubwayEntrance, ctx.subway],
]);
const promise = new Set([Style.PrewarFlats, Style.PostwarFlats, Style.Modern, Style.GlassTower]);
export const builder = {
  owner: 'scenes',
  lods: [0],
  build(tile, runner) {
    const { shops, buildings, rings, ringPoints, points } = tile.data.t;
    const list = [];
    const byKey3 = new Map();
    for (let i = 0; i < buildings.rows; i++) {
      byKey3.set(buildings.id[i], i);
    }
    for (let i = 0; i < shops.rows; i++) {
      const s = byKey3.get(shops.building[i]);
      const d = shops.kind[i];
      if (s === undefined || tile.override(shops.building[i])?.gone) {
        continue;
      }
      const point = rings.point[buildings.ring[s]];
      const point2 = rings.point[buildings.ring[s] + 1];
      const point3 = point + shops.edge[i];
      const point4 = point3 + 1 < point2 ? point3 + 1 : point;
      if (point3 >= point2 || ringPoints.edge[point3] !== Side.Street) {
        continue;
      }
      const _ = ringPoints.xz[2 * point3] / 100;
      const v = ringPoints.xz[2 * point3 + 1] / 100;
      const y = ringPoints.xz[2 * point4] / 100 - _;
      const b = ringPoints.xz[2 * point4 + 1] / 100 - v;
      const distance = Math.hypot(y, b);
      if (distance < 1) {
        continue;
      }
      const S = -b / distance;
      const C = y / distance;
      const w = (shops.to[i] - shops.from[i]) / 100;
      const T = (shops.from[i] + shops.to[i]) / 200;
      const floor = buildings.floors[s];
      const style = buildings.style[s];
      const use = buildings.use[s];
      let doorman = byKey.get(d) ?? -1;
      if (d === Trade.HomesDoor) {
        doorman = floor >= 9 && promise.has(style) ? ctx.doorman : ctx.home;
      }
      if (d === Trade.Hotel || (d === Trade.OfficeLobby && use === Use.Hotel)) {
        doorman = ctx.doorman;
      }
      if (!(doorman < 0)) {
        list.push(doorman, _ + (y / distance) * T, v + (b / distance) * T, Math.atan2(S, -C), w);
      }
    }
    for (let i = 0; i < points.rows; i++) {
      const t = byKey2.get(points.kind[i]);
      if (t !== undefined) {
        list.push(
          t,
          points.xz[2 * i] / 100,
          points.xz[2 * i + 1] / 100,
          points.yaw[i] * builderNumber,
          points.a[i] / 100,
        );
      }
    }
    if (list.length) {
      runner.keep(Float32Array.from(list.length % 5 ? [] : list));
    }
  },
};
