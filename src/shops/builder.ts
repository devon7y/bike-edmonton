// @ts-nocheck
import { randomOf3 } from '../core/random.ts';
import { outOf } from '../core/make/make.ts';
import { drawFront } from './front.ts';
import { isShop } from './claim.ts';
import { frontsOf3, frontsOf4 } from './fronts.ts';
import { graffitiOf } from './graffiti.ts';

export const builder = {
  owner: 'shops',
  lods: [0, 1],
  build(tile, out) {
    const {
      buildings: { id, ring },
      rings,
      ringPoints,
    } = tile.data.t;
    const list = [];
    const list2 = [];
    for (const { edge, house, plans } of frontsOf3(tile)) {
      const u = rings.point[ring[edge.building]] * 2;
      out.anchor?.(ringPoints.xz[u] / 100, ringPoints.xz[u + 1] / 100);
      const out2 = outOf(
        out,
        randomOf3(id[edge.building] + '/' + edge.point, 1),
        [edge.ax, edge.az],
        [edge.bx, edge.bz],
        edge.base,
        house.wall,
      );
      const f = (edge.bx - edge.ax) / edge.length;
      const p = (edge.bz - edge.az) / edge.length;
      drawFront(
        out2,
        edge,
        plans,
        house,
        (t) => tile.street(edge.ax + f * t + edge.nx * 0.35, edge.az + p * t + edge.nz * 0.35) - edge.base,
        true,
        graffitiOf(tile.placeAt((edge.ax + edge.bx) / 2, (edge.az + edge.bz) / 2)),
      );
      for (const { bay, look } of plans) {
        if (look && look.gate !== 'down' && look.trade !== 'vacant') {
          for (let i = 0, r = Math.max(1, Math.round((bay.to - bay.from) / 3.5)); i < r; i++) {
            const from = bay.from + ((bay.to - bay.from) * (i + 0.5)) / r;
            const ax = edge.ax + f * from;
            const az = edge.az + p * from;
            list.push(
              ax,
              tile.street(ax + edge.nx * 0.35, az + edge.nz * 0.35) + 1.5,
              az,
              Math.atan2(edge.nx, -edge.nz),
            );
          }
        }
      }
    }
    if (out.lod === 0) {
      for (const shop of frontsOf4(tile)) {
        if (isShop(shop.kind) && !shop.shut) {
          for (const door of shop.doors) {
            list2.push(
              door.x,
              tile.street(door.x + shop.nx * 0.35, door.z + shop.nz * 0.35),
              door.z,
              Math.atan2(shop.nx, -shop.nz),
            );
          }
        }
      }
    }
    if (list2.length) {
      out.keep({
        doors: Float32Array.from(list2),
      });
    }
    if (list.length) {
      out.keep(Float32Array.from(list));
    }
  },
};
