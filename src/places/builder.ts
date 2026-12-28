// @ts-nocheck
import { makeOut } from '../core/make/make.ts';
import { foundOf3, foundOf6 } from './found.ts';
import { LampKind } from '../world/schema.ts';

const builderTable = {
  'lamp.park': [0, 3.4, LampKind.Park],
  'lamp.bishop': [1.2, 6.1, LampKind.Bishop],
  'lamp.cobra': [2.8, 8.85, LampKind.Cobra],
  'lamp.shielded': [0.95, 6.1, LampKind.Shielded],
  'lamp.double': [2.8, 8.85, LampKind.Cobra],
};
export const builder = {
  owner: 'places',
  lods: [0, 1, 2],
  build(tile, sheet) {
    const n = foundOf6(tile.tx, tile.tz);
    const list = [];
    const fn = (e, fn) => {
      try {
        fn();
      } catch (error) {
        list.push(e + ': ' + (error.stack ?? error));
      }
    };
    for (const landmark of n.landmarks) {
      fn(landmark.id, () => buildLandmark(landmark, tile, sheet));
    }
    if (sheet.lod < 2) {
      const posts = [];
      for (const n of foundOf3(tile.tx, tile.tz)) {
        const y = n.y ?? tile.street(n.x, n.z);
        const point = builderTable[n.prop];
        sheet.stand(n.prop, n.x, y, n.z, n.yaw ?? 0, n.scale, n.tint);
        if (!point) {
          continue;
        }
        const yaw = n.yaw ?? 0;
        posts.push(n.x + Math.sin(yaw) * point[0], y + point[1], n.z - Math.cos(yaw) * point[0], point[2]);
        if (n.prop === 'lamp.double') {
          posts.push(n.x - Math.sin(yaw) * point[0], y + point[1], n.z + Math.cos(yaw) * point[0], point[2]);
        }
        sheet.wall(n.x, n.z, n.x, n.z, 0.15, 4);
      }
      if (posts.length) {
        sheet.keep({
          posts,
        });
      }
    }
    if (list.length) {
      throw Error(
        list.join(`
`),
      );
    }
  },
};
export function buildLandmark(landmark, tile, sheet) {
  const { x0 = 0, z0 = 0, size = Infinity } = tile;
  const fn = (e, t) => (size === Infinity ? e : Math.min(t + size - 0.1, Math.max(t + 0.1, e)));
  if (landmark.radius <= 45) {
    sheet.anchor?.(landmark.x, landmark.z);
  } else {
    sheet.anchor?.();
  }
  landmark.build(
    makeOut(sheet, tile.random(landmark.id), {
      x: landmark.x,
      y: tile.ground(landmark.x, landmark.z),
      z: landmark.z,
      yaw: landmark.yaw ?? 0,
    }),
    sheet.lod,
    sheet,
    (e, n) => (tile.street ?? tile.ground)(fn(e, x0), fn(n, z0)),
  );
}
