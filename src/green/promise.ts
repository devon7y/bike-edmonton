// @ts-nocheck
import { Ground, Paving, Thing, TreeKind } from '../world/schema.ts';
import { foundOf4 } from '../places/found.ts';
import { surfaceOf } from '../street/ground-height.ts';
import { clamp, smoothNoise, smoothstep } from './kit.ts';

export const promise = new Set([
  Ground.Park,
  Ground.Lawn,
  Ground.Path,
  Ground.Water,
  Ground.Pitch,
  Ground.Bed,
  Ground.Pier,
]);
export class Side {
  cells = new Map();
  count;
  tile;
  constructor(tile) {
    const points = tile.data.t.points;
    this.tile = tile;
    let count = 0;
    const fn = (e, t, n) => {
      const clamp2 = clamp(n / 2.6, 2.5, 7.5);
      count++;
      for (let n = Math.floor((e - clamp2) / 8); n <= Math.floor((e + clamp2) / 8); n++) {
        for (let i = Math.floor((t - clamp2) / 8); i <= Math.floor((t + clamp2) / 8); i++) {
          const a = n * 65536 + i;
          const cell = this.cells.get(a);
          if (cell) {
            cell.push(e, t, clamp2);
          } else {
            this.cells.set(a, [e, t, clamp2]);
          }
        }
      }
    };
    for (let i = 0; i < points.kind.length; i++) {
      if (points.kind[i] === Thing.Tree && (points.sub[i] & -129) !== TreeKind.Pine) {
        fn(points.xz[2 * i] / 100, points.xz[2 * i + 1] / 100, (points.a[i] || 1100) / 100);
      }
    }
    for (const [t, r, i, o] of foundOf4(tile.tx, tile.tz)) {
      if (i !== TreeKind.Pine) {
        fn(t, r, o);
      }
    }
    this.count = count;
  }
  share(e, t) {
    const { x0, z0, size } = this.tile;
    return smoothstep(0, 5, Math.min(e - x0, t - z0, x0 + size - e, z0 + size - t));
  }
  at(e, t) {
    const cell = this.cells.get(Math.floor(e / 8) * 65536 + Math.floor(t / 8));
    if (!cell) {
      return 0;
    }
    let r = 0;
    for (let i = 0; i < cell.length; i += 3) {
      const distance = Math.hypot(e - cell[i], t - cell[i + 1]) / cell[i + 2];
      if (distance < 1) {
        r += (1 - distance * distance) * 1.1;
      }
    }
    return r * this.share(e, t);
  }
  litter(x0, z0) {
    const smoothstep2 = smoothstep(0.42, 0.78, smoothNoise(x0, z0, 5.5, 51) * 0.6 + smoothNoise(x0, z0, 1.4, 53) * 0.4);
    const r = this.at(x0, z0);
    return clamp(0.03 + 0.3 * smoothstep2 + r * (0.5 + 0.5 * smoothstep2));
  }
  foot(e, t) {
    const cell = this.cells.get(Math.floor(e / 8) * 65536 + Math.floor(t / 8));
    if (!cell) {
      return 0;
    }
    let r = 0;
    for (let i = 0; i < cell.length; i += 3) {
      r = Math.max(r, 1 - Math.hypot(e - cell[i], t - cell[i + 1]) / 1.7);
    }
    return r * this.share(e, t);
  }
}
export function makePromise(roadway, surface) {
  const surface2 = surfaceOf(roadway, surface);
  const name =
    roadway === Ground.Bed && surface2 === 'ground.dirt'
      ? 'ground.mulch'
      : roadway === Ground.Path && surface2 === 'ground.asphalt'
        ? 'ground.asphaltOld'
        : surface2;
  const o = name === 'ground.grass';
  const laid =
    name === 'ground.hex' ||
    name === 'ground.brick' ||
    name === 'ground.flags' ||
    name === 'ground.bluestone' ||
    name === 'ground.setts' ||
    name === 'ground.timber';
  return {
    name,
    turf: o && surface !== Paving.Turf,
    pile: surface === Paving.Turf,
    wear: o ? 0.15 : roadway === Ground.Path ? 0.45 : 0.35,
    laid,
  };
}
export function doPromise(x0, z0, n, foot, point) {
  const a = smoothNoise(x0, z0, 23, 3) * 0.6 + smoothNoise(x0, z0, 7.3, 5) * 0.4;
  const o = smoothNoise(x0, z0, 2.6, 7);
  const smoothstep2 = smoothstep(0.45, 0.85, a * 0.75 + o * 0.25);
  const smoothstep3 = smoothstep(0.5, 0.2, a);
  let l = 228 + smoothstep2 * 27 - smoothstep3 * 46;
  let u = 244 + smoothstep2 * 2 - smoothstep3 * 20;
  let d = 206 + smoothstep2 * 8 - smoothstep3 * 14;
  const f = clamp(n * (0.35 + 0.75 * o)) * 0.6 + 0.1 * smoothstep(0.5, 0.8, o);
  l += (246 - l) * f;
  u += (184 - u) * f;
  d += (170 - d) * f;
  const clamp2 = clamp(foot * (0.7 + 0.6 * o));
  l += (200 - l) * clamp2;
  u += (146 - u) * clamp2;
  d += (170 - d) * clamp2;
  point[0] = l;
  point[1] = u;
  point[2] = d;
}
export function doPromise2(x0, z0, n, foot, point) {
  const value = smoothNoise(x0, z0, 17, 71) * 0.55 + smoothNoise(x0, z0, 5.2, 73) * 0.45;
  const o = smoothNoise(x0, z0, 2.3, 75);
  const s = 0.58 + 0.3 * smoothstep(0.3, 0.75, value) + 0.16 * o + 0.06 * clamp(n);
  const smoothstep2 = smoothstep(0.62, 0.8, smoothNoise(x0, z0, 7.7, 77)) * 0.55;
  const clamp2 = clamp(smoothstep(0.42, 0.24, value) * 0.8 + foot);
  const smoothstep3 = smoothstep(0.35, 0.7, smoothNoise(x0, z0, 11, 79));
  let d = (244 - 26 * smoothstep3) * s;
  let f = (236 - 2 * smoothstep3) * s;
  let p = (232 + 23 * smoothstep3) * s;
  d += (150 - d) * smoothstep2;
  f += (200 - f) * smoothstep2;
  p += (140 - p) * smoothstep2;
  point[0] = d + (128 - d) * clamp2 * 0.6;
  point[1] = f + (118 - f) * clamp2 * 0.6;
  point[2] = p + (126 - p) * clamp2 * 0.6;
}
export function doPromise3(x0, z0, point) {
  const r = 1 - 0.12 * smoothNoise(x0, z0, 9, 13);
  point[0] = 158 * r;
  point[1] = 214 * r;
  point[2] = 196 * r;
}
export function doPromise4(x0, z0, point) {
  point[0] =
    point[1] =
    point[2] =
      255 * (1 - 0.17 * (smoothNoise(x0, z0, 11, 9) * 0.6 + smoothNoise(x0, z0, 3.1, 11) * 0.4));
}
