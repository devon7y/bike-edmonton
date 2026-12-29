// @ts-nocheck

import '../../places/lookup.ts';
import { foundOf4 } from '../../places/found.ts';
import { hashCell } from '../../street/ground-surfaces.ts';
import { groundHeight } from '../../street/ground-height.ts';
import { keys } from './keys.ts';
import { chooseTree } from './sizes.ts';
import { Ground, Thing, TreeKind } from '../../world/schema.ts';
import { inGap } from '../../places/gaps.ts';

const builderNumber = Math.PI / 32768;
const builderTable2 = {
  [TreeKind.Plane]: 'plane',
  [TreeKind.Ginkgo]: 'ginkgo',
  [TreeKind.Pear]: 'pear',
  [TreeKind.Oak]: 'oak',
  [TreeKind.Maple]: 'maple',
};
const builderList2 = [
  ['shrub.laurel', 'shrub.privet'],
  ['shrub.autumn', 'shrub.bare'],
  ['shrub.yew', 'shrub.laurel'],
  ['shrub.privet', 'shrub.autumn'],
  ['shrub.bare', 'shrub.laurel'],
  ['shrub.grass', 'shrub.autumn'],
];
const builderTable4 = {
  'shrub.box': 0.6,
  'shrub.yew': 0.9,
  'shrub.laurel': 1.3,
  'shrub.autumn': 1.6,
  'shrub.bare': 1.5,
  'shrub.privet': 1.2,
  'shrub.grass': 0.85,
  'shrub.mums': 0.36,
  'shrub.mumsRed': 0.36,
  'shrub.ivy': 0.28,
};
export const builder = {
  owner: 'trees',
  lods: [0, 1],
  build(tile, sheet) {
    const { points } = tile.data.t;
    const list = [];
    for (let i = 0; i < points.kind.length; i++) {
      const a = points.kind[i];
      if (a !== Thing.Tree && a !== Thing.Shrub) {
        continue;
      }
      const x = points.xz[i * 2] / 100;
      const y = points.xz[i * 2 + 1] / 100;
      if (a === Thing.Tree) {
        if (
          !plantTree(tile, i, sheet) ||
          (points.sub[i] & 128 ||
            doBuilder(tile, i, sheet, tile.random('pit ' + points.xz[i * 2] + ',' + points.xz[i * 2 + 1])),
          sheet.lod)
        ) {
          continue;
        }
        const a = points.sub[i] & -129;
        if (a !== TreeKind.Pine) {
          list.push(x, tile.street(x, y), y, (points.a[i] || 900) / 100, keys.indexOf(builderTable2[a] ?? 'oval'));
        }
        doBuilder2(tile, i, sheet, tile.random('fallen ' + points.xz[i * 2] + ',' + points.xz[i * 2 + 1]));
        sheet.wall(x, y, x, y, Math.max(0.09, Math.min(0.6, points.b[i] / 200)), 4);
      } else if (!inGap(x, y, 'shrub')) {
        const random = tile.random(points.xz[i * 2] + ',' + points.xz[i * 2 + 1]);
        const point =
          builderList2[
            Math.floor(hashCell(Math.floor(x / 14), Math.floor(y / 14), 9) * builderList2.length) % builderList2.length
          ];
        const c = random.chance(0.75) ? point[0] : point[1];
        const l = Math.min(3, Math.max(0.4, (points.a[i] || 120) / 100));
        const thing = c;
        sheet.stand(
          thing,
          x,
          tile.ground(x, y) - 0.03,
          y,
          random.between(0, 6.28),
          Math.min(2, l / builderTable4[thing]),
        );
      }
    }
    for (const n of foundOf4(tile.tx, tile.tz)) {
      const [i, a, o, s] = n;
      plantExtra(n, tile.ground(i, a), tile.random(Math.round(i * 10) + ',' + Math.round(a * 10)), sheet);
      if (!sheet.lod) {
        if (o !== TreeKind.Pine) {
          list.push(i, tile.street(i, a), a, s, keys.indexOf(builderTable2[o] ?? 'oval'));
        }
        sheet.wall(i, a, i, a, 0.12 + s * 0.011, 4);
      }
    }
    if (list.length) {
      sheet.keep({
        crowns: new Float32Array(list),
      });
    }
  },
};
export function plantTree(tile, t, sheet) {
  const { points } = tile.data.t;
  const x = points.xz[t * 2] / 100;
  const z = points.xz[t * 2 + 1] / 100;
  if (inGap(x, z, 'tree')) {
    return false;
  }
  const o = (points.sub[t] & 128) > 0;
  const random = tile.random(points.xz[t * 2] + ',' + points.xz[t * 2 + 1]);
  const ground = o ? tile.ground(x, z) : tile.street(x, z) - 0.02;
  const u = Math.min(26, Math.max(3.2, (points.a[t] || 900) / 100));
  const yaw = o ? random.between(0, 6.283) : points.yaw[t] * builderNumber + random.between(-0.6, 0.6);
  chooseTree(sheet, points.sub[t] & -129, x, ground, z, u, yaw, random, (points.lift?.[t] ?? 0) / 10, !o);
  return true;
}
export function plantExtra([x, z, honeyLocust, r], ground, random, sheet) {
  chooseTree(sheet, honeyLocust, x, ground, z, r, random.between(0, 6.283), random);
}
function doBuilder(tile, t, sheet, random) {
  const { points } = tile.data.t;
  const a = points.xz[t * 2];
  const o = points.xz[t * 2 + 1];
  const x = a / 100;
  const y = o / 100;
  const yaw = points.yaw[t] * builderNumber;
  const u = 0.28;
  const d = groundHeight(tile.data, x, y);
  if (d < 0 || tile.data.t.areas.kind[d] !== Ground.Pavement) {
    return;
  }
  const f = 0.75 + 0.45 * Math.round(hashCell(a, o, 5) * 1.4);
  const street = tile.street(x, y);
  const chance = random.chance(u);
  if (chance) {
    sheet.stand(f > 1 ? 'tree.guardLong' : 'tree.guard', x, street, y, yaw);
  }
  if (!random.chance(chance ? 0.5 : 0.08)) {
    return;
  }
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const choose = random.choose([
    ['shrub.ivy'],
    ['shrub.mums', 'shrub.mumsRed'],
    ['shrub.ivy', 'shrub.mums'],
    ['shrub.mumsRed'],
    ['shrub.box'],
    ['shrub.ivy'],
  ]);
  for (const e of [-1, 1]) {
    for (let i = 0; i < (f > 1 ? 2 : 1); i++) {
      const i2 = e * (0.42 + i * 0.42 + random.between(-0.05, 0.05));
      const a = random.between(-0.14, 0.2);
      const x2 = x + cos * i2 - Math.sin(yaw) * a;
      const y2 = y + sin * i2 + Math.cos(yaw) * a;
      sheet.stand(random.choose(choose), x2, street - 0.04, y2, random.between(0, 6.28), random.between(0.6, 0.85));
    }
  }
}
function doBuilder2(tile, t, sheet, random) {
  const { points } = tile.data.t;
  const x = points.xz[t * 2] / 100;
  const z = points.xz[t * 2 + 1] / 100;
  const s = (points.sub[t] & 128) > 0;
  const l = points.sub[t] & -129;
  const u = points.yaw[t] * builderNumber;
  if (l === TreeKind.Pine) {
    return;
  }
  const d = builderTable2[l] ?? 'oval';
  const f = Math.round((s ? 5 : 4.5) * (d === 'ginkgo' ? 1.7 : 1) * random.between(0.5, 1.5));
  const p = Math.min(4.5, 1.4 + (points.a[t] || 900) / 500);
  for (let i = 0; i < f; i++) {
    const t = random.between(0, 6.283);
    const i = p * Math.sqrt(random());
    let cos = Math.cos(t) * i;
    let sin = Math.sin(t) * i;
    if (!s) {
      const e = random.between(-1, 1) * p;
      const t = random.chance(0.3) ? random.between(-4.2, -2) : random.between(-0.1, 2.1);
      cos = Math.cos(u) * e - Math.sin(u) * t;
      sin = Math.sin(u) * e + Math.cos(u) * t;
    }
    const f = groundHeight(tile.data, x + cos, z + sin);
    if (!(
      f < 0 ||
      (!s && tile.data.t.areas.kind[f] !== Ground.Pavement && tile.data.t.areas.kind[f] !== Ground.Roadway) ||
      tile.data.t.areas.kind[f] === Ground.Water
    )) {
      sheet.stand(
        'litter.' + d,
        x + cos,
        s ? tile.ground(x + cos, z + sin) : tile.street(x + cos, z + sin),
        z + sin,
        random.between(0, 6.283),
        random.between(0.8, 1.15),
      );
    }
  }
}
