// @ts-nocheck
import { groundHeight } from '../street/ground-height.ts';
import { Ground } from '../world/schema.ts';
import { clamp, kitOf7 } from './kit.ts';
import { doPromise, makePromise, promise } from './promise.ts';

export const bedsNumber = 1.25;
export function doBeds(tile, sheet, list, side, list2, fn = null) {
  const { areas } = tile.data.t;
  const size = tile.size / 256;
  const edge = new Uint8Array(65536);
  const list3 = new Float32Array(65536).fill(bedsNumber);
  const list4 = new Uint8Array(areas.kind.length + 1);
  const list5 = new Uint8Array(areas.kind.length + 1);
  let p = false;
  for (let i = 0; i < areas.kind.length; i++) {
    if (!promise.has(areas.kind[i]) || areas.kind[i] === Ground.Water) {
      continue;
    }
    const t = makePromise(areas.kind[i], areas.surface[i]);
    list4[i] = +t.turf;
    list5[i] = t.turf || areas.kind[i] === Ground.Bed ? 255 : areas.kind[i] === Ground.Path ? 110 : 60;
    p ||= t.turf;
  }
  if (!p) {
    return;
  }
  for (let i = 0; i < list.length; i += 4) {
    const r = (list[i] - tile.x0) / size - 0.5;
    const i2 = (list[i + 1] - tile.z0) / size - 0.5;
    const a = (list[i + 2] - tile.x0) / size - 0.5;
    const o = (list[i + 3] - tile.z0) / size - 0.5;
    const s = bedsNumber / size;
    const l = a - r;
    const d = o - i2;
    const f = l * l + d * d || 1;
    for (
      let e = Math.max(0, Math.ceil(Math.min(i2, o) - s));
      e <= Math.min(255, Math.floor(Math.max(i2, o) + s));
      e++
    ) {
      for (
        let t = Math.max(0, Math.ceil(Math.min(r, a) - s));
        t <= Math.min(255, Math.floor(Math.max(r, a) + s));
        t++
      ) {
        const clamp2 = clamp(((t - r) * l + (e - i2) * d) / f);
        const distance = Math.hypot(t - r - l * clamp2, e - i2 - d * clamp2) * size;
        const o = e * 256 + t;
        if (distance < list3[o]) {
          list3[o] = distance;
        }
      }
    }
  }
  const leaves = new Uint8Array(16384);
  const wood = fn ? new Uint8Array(16384) : undefined;
  if (wood) {
    for (let i = 0; i < 128; i++) {
      for (let i2 = 0; i2 < 128; i2++) {
        wood[i * 128 + i2] = +fn(tile.x0 + (i2 + 0.5) * 2 * size, tile.z0 + (i + 0.5) * 2 * size);
      }
    }
  }
  for (let i = 0; i < 256; i++) {
    for (let i2 = 0; i2 < 256; i2++) {
      const x0 = tile.x0 + (i2 + 0.5) * size;
      const z0 = tile.z0 + (i + 0.5) * size;
      const s = list2.length && list2.some((e) => kitOf7(e, x0, z0)) ? -1 : groundHeight(tile.data, x0, z0);
      const p = i * 256 + i2;
      const _ = wood !== undefined && s >= 0 && list4[s] === 1 && wood[(i >> 1) * 128 + (i2 >> 1)] === 1;
      const v = s >= 0 && list4[s] === 1 && !_;
      edge[p] = Math.round(127.5 + ((v ? list3[p] : -list3[p]) / bedsNumber) * 127.5);
      if (!(i2 & 1) && !(i & 1) && s >= 0 && list5[s]) {
        leaves[(i >> 1) * 128 + (i2 >> 1)] = _ ? 255 : Math.min(255, list5[s] * side.litter(x0, z0));
      }
      if (wood && !_ && !(i2 & 1) && !(i & 1)) {
        wood[(i >> 1) * 128 + (i2 >> 1)] = 0;
      }
    }
  }
  const tint = new Uint8Array(12288);
  const list6 = [0, 0, 0];
  const size2 = tile.size / 64;
  for (let i = 0; i < 64; i++) {
    for (let i2 = 0; i2 < 64; i2++) {
      const x0 = tile.x0 + (i2 + 0.5) * size2;
      const z0 = tile.z0 + (i + 0.5) * size2;
      doPromise(x0, z0, side.at(x0, z0), side.foot(x0, z0), list6);
      tint.set(list6.map(Math.round), (i * 64 + i2) * 3);
    }
  }
  sheet.keep({
    green: true,
    edge,
    tint,
    leaves,
    wood,
  });
}
