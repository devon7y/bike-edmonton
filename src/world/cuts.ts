// @ts-nocheck
import { inGap } from '../places/gaps.ts';
import { gridOf } from '../core/grid.ts';
import { bandOf, makeSolids } from '../core/solids.ts';

const cutsNumber = 0.05;
const isCuts = (from) => Math.abs(from / 128 - Math.round(from / 128)) * 128 < 0.03;
const cutsNumber2 = 1;
export function makeCuts(t, cuts) {
  const { cuts: cuts2, cutPoints } = t;
  const xyz = cutPoints?.xyz;
  if (!cuts2?.rows) {
    return null;
  }
  const list = [];
  const list2 = [];
  const list3 = [];
  const list4 = [0];
  for (let i = 0, r = 0; i < cuts2.rows; i++) {
    while (cuts && i >= cuts[r + 1]) {
      r++;
    }
    const l = cuts2.point[i + 1] - cuts2.point[i];
    const u = cuts2.half[i] / 100 + cutsNumber;
    if (l < 2) {
      continue;
    }
    const from = Float32Array.from(xyz.subarray(3 * cuts2.point[i], 3 * cuts2.point[i + 1]), (e) => e / 100);
    const fn = (e, t) => {
      if (!isCuts(from[e]) && !isCuts(from[e + 2])) {
        return;
      }
      const n = from[e] - from[t];
      const r = from[e + 2] - from[t + 2];
      const i = u / (Math.hypot(n, r) || 1);
      from[e + 1] += (from[e + 1] - from[t + 1]) * i;
      from[e] += n * i;
      from[e + 2] += r * i;
    };
    fn(0, 3);
    fn(3 * l - 3, 3 * l - 6);
    const band = bandOf(from, u);
    for (let i = 0; i + 12 <= band.length; i += 6) {
      const band2 = band.subarray(i, i + 3);
      const band3 = band.subarray(i + 3, i + 6);
      const band4 = band.subarray(i + 6, i + 9);
      const band5 = band.subarray(i + 9, i + 12);
      list.push(...band2, ...band3, ...band5, ...band2, ...band5, ...band4);
      list2.push(r, r);
    }
    list3.push(...band);
    list4.push(list3.length);
  }
  const tri = Float32Array.from(list);
  const from = new Float32Array((tri.length / 9) * 4);
  for (let e = 0, t = 0, n = 0; t < tri.length; e++, t += 9, n += 4) {
    from[n] = Math.min(tri[t], tri[t + 3], tri[t + 6]);
    from[n + 1] = Math.min(tri[t + 2], tri[t + 5], tri[t + 8]);
    from[n + 2] = Math.max(tri[t], tri[t + 3], tri[t + 6]);
    from[n + 3] = Math.max(tri[t + 2], tri[t + 5], tri[t + 8]);
  }
  return {
    tri,
    tile: Uint8Array.from(list2),
    grid: gridOf(from, 4),
    band: Float32Array.from(list3),
    start: Uint32Array.from(list4),
  };
}
export function cutsOf(cuts, x, z, r = -1) {
  const grid = cuts.grid;
  const a = Math.floor((x - grid.x0) / grid.cell);
  const o = Math.floor((z - grid.z0) / grid.cell);
  const tri = cuts.tri;
  if (a < 0 || o < 0 || a >= grid.cols || o >= grid.rows) {
    return NaN;
  }
  let c = NaN;
  for (let start = grid.start[o * grid.cols + a], start2 = grid.start[o * grid.cols + a + 1]; start < start2; start++) {
    const item = grid.items[start];
    const o = 9 * item;
    if (r >= 0 && cuts.tile[item] !== r) {
      continue;
    }
    const u = tri[o + 3] - tri[o];
    const d = tri[o + 5] - tri[o + 2];
    const f = tri[o + 6] - tri[o];
    const p = tri[o + 8] - tri[o + 2];
    const x2 = x - tri[o];
    const z2 = z - tri[o + 2];
    const g = u * p - d * f;
    if (g > -1e-9 && g < 1e-9) {
      continue;
    }
    const _ = (x2 * p - z2 * f) / g;
    const v = (u * z2 - d * x2) / g;
    if (_ < -0.0001 || v < -0.0001 || _ + v > 1.0001) {
      continue;
    }
    const y = tri[o + 1] + _ * (tri[o + 4] - tri[o + 1]) + v * (tri[o + 7] - tri[o + 1]);
    if (!(y >= c)) {
      c = y;
    }
  }
  return c;
}
export function cutsOf2(cuts, fn, fn2) {
  const list = [];
  const band = cuts.band;
  for (let i = 0; i + 1 < cuts.start.length; i++) {
    for (let start = cuts.start[i]; start + 12 <= cuts.start[i + 1]; start += 6) {
      for (let i = 0; i < 6; i += 3) {
        const band2 = band[start + i];
        const band3 = band[start + i + 1];
        const band4 = band[start + i + 2];
        const u = band[start + i + 6] - band2;
        const d = band[start + i + 7] - band3;
        const f = band[start + i + 8] - band4;
        const distance = Math.hypot(u, f);
        if (distance < 0.05) {
          continue;
        }
        const h = i ? 1 : -1;
        const g = (-f / distance) * h;
        const _ = (u / distance) * h;
        const distance2 = Math.max(1, Math.round(distance));
        for (let i = 0; i < distance2; i++) {
          const a = (i + 0.5) / distance2;
          const band = band2 + u * a;
          const band5 = band4 + f * a;
          const band6 = band3 + d * a;
          const y = fn(band + g * 0.6, band5 + _ * 0.6);
          if (
            inGap(band, band5, 'cutwall') ||
            y - band6 < 0.45 ||
            cutsOf(cuts, band + g * 0.4, band5 + _ * 0.4) < y - 0.45
          ) {
            continue;
          }
          const band7 = band + g * 0.15;
          const band8 = band5 + _ * 0.15;
          const S = (u / distance2) * 0.55;
          const C = (f / distance2) * 0.55;
          let w = y + cutsNumber2;
          for (const e of [-1, 0, 1]) {
            w = Math.min(
              w,
              fn2(band7 + S * e, band8 + C * e, band6) - 0.25,
              fn2(band - g * 0.5 + S * e, band5 - _ * 0.5 + C * e, band6) - 0.25,
            );
          }
          list.push(band7 - S, band8 - C, band7 + S, band8 + C, 0.15, band6 - 1, w, 0);
        }
      }
    }
  }
  return makeSolids(Float32Array.from(list), new Uint32Array(list.length / 8));
}
