// @ts-nocheck
import { groundHeight, isGroundHeight } from '../street/ground-height.ts';

export class Spot {
  tile;
  out;
  x;
  z;
  yaw;
  fx;
  fz;
  rx;
  rz;
  y;
  constructor(tile, out, x, z, yaw) {
    this.tile = tile;
    this.out = out;
    this.x = x;
    this.z = z;
    this.yaw = yaw;
    this.fx = Math.sin(yaw);
    this.fz = -Math.cos(yaw);
    this.rx = Math.cos(yaw);
    this.rz = Math.sin(yaw);
    this.y = tile.street(x, z);
  }
  r(e) {
    return spotOf4(this.x, this.z, e);
  }
  at(e, t) {
    return [this.x + this.rx * e + this.fx * t, this.z + this.rz * e + this.fz * t];
  }
  roadway(e, t) {
    const [ax, az] = this.at(e, t);
    return spotOf3(this.tile, ax, az);
  }
  under(e, t) {
    const [ax, az] = this.at(e, t);
    return isSpot(this.tile, ax, az);
  }
  stand(thing, x = 0, z = 0, y = 0, yaw = 0, a, o) {
    const [x2, y2] = this.at(x, z);
    this.out.stand(thing, x2, this.y + y, y2, this.yaw + yaw, o, a ?? spotOf6(this.x, this.z));
  }
  post(e, t, n = 0, r = 0) {
    if (this.out.lod > 0) {
      return;
    }
    const [i, a] = this.at(n, r);
    this.out.wall(i, a, i, a, e, t);
  }
  bar(e, t, n, r = 0) {
    if (this.out.lod > 0) {
      return;
    }
    const point = this.at(-e / 2, r);
    const point2 = this.at(e / 2, r);
    this.out.wall(point[0], point[1], point2[0], point2[1], t, n);
  }
}
export const spotOf = (tile, ax, az) =>
  ax >= tile.x0 && az >= tile.z0 && ax < tile.x0 + tile.size && az < tile.z0 + tile.size;
export const spotOf2 = (tile, ax, az) => {
  const r = groundHeight(tile.data, ax, az);
  return r < 0 ? -1 : tile.data.t.areas.kind[r];
};
export const spotOf3 = (tile, ax, az) => {
  const r = spotOf2(tile, ax, az);
  return r >= 0 && !isGroundHeight(r);
};
const isSpot = (tile, x0, z0) => spotOf2(tile, x0, z0) === -1;
function spotOf4(x, z, n) {
  let r =
    Math.imul(Math.round(x * 100) | 0, 668265261) ^
    Math.imul(Math.round(z * 100) | 0, 374761393) ^
    Math.imul(n + 1, 2654435761);
  r = Math.imul(r ^ (r >>> 15), 2246822507);
  r = Math.imul(r ^ (r >>> 13), 3266489909);
  return ((r ^ (r >>> 16)) >>> 0) / 4294967296;
}
export function spotOf5(e, r) {
  let n = 0;
  for (const [, t] of e) {
    n += t;
  }
  let r2 = r * n;
  for (const [t, n] of e) {
    if ((r2 -= n) < 0) {
      return t;
    }
  }
  return e[0][0];
}
function spotOf6(x, z, n = 0.18) {
  const r = Math.round(255 * (1 - n * spotOf4(x, z, 77)));
  return (r << 16) | (r << 8) | r;
}
export function spotOf7(tile, x, z, yaw, i) {
  const fn = (ax, az) =>
    !isSpot(tile, ax, az) &&
    !spotOf3(tile, ax, az) &&
    !spotOf3(tile, ax + i, az) &&
    !spotOf3(tile, ax - i, az) &&
    !spotOf3(tile, ax, az + i) &&
    !spotOf3(tile, ax, az - i);
  if (fn(x, z)) {
    return [x, z];
  }
  const sin = Math.sin(yaw);
  const cos = -Math.cos(yaw);
  for (let i = 0.3; i < 2.9; i += 0.3) {
    for (const [i2, c] of [
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 0],
      [-0.7, 0.7],
      [-0.7, -0.7],
    ]) {
      const x2 = x + (sin * i2 - cos * c) * i;
      const z2 = z + (cos * i2 + sin * c) * i;
      if (spotOf(tile, x2, z2) && fn(x2, z2)) {
        return [x2, z2];
      }
    }
  }
  return null;
}
