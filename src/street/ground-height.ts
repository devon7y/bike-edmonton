// @ts-nocheck
import { deep, y } from './kerb-height.ts';
import { Ground, Paving, Thing } from '../world/schema.ts';
import { cutsOf, makeCuts } from '../world/cuts.ts';
import { crownOf2, crownOf3 } from './crown.ts';

const groundHeightNumber = 0.02;
export const groundHeightNumber2 = 0.9;
const groundHeightNumber3 = 16;
const groundHeightNumber4 = 128 / groundHeightNumber3;
const groundHeightNumber5 = (Math.PI * 2) / 65536;
const promise = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Water, Ground.Parking, Ground.Rail]);
const promise2 = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Parking]);
export const isGroundHeight = (roadway) => !promise.has(roadway);
const byKey = new WeakMap();
const groundHeightNumber6 = 2;
const groundHeightNumber7 = 0.37;
const mixedOf = (list, side) =>
  side > groundHeightNumber6 && list.every((e) => e < 65536) ? Uint16Array.from(list) : Int32Array.from(list);
const groundHeightNumber8 = 8;
const byKey2 = new WeakMap();
const areasOf = (tile) => {
  let areas = byKey2.get(tile);
  if (!areas) {
    byKey2.set(tile, (areas = makeAreas(tile.t, tile.x0, tile.z0, 128, tile.crown)));
  }
  return areas;
};
export const groundHeight = (data, x0, z0) => groundHeightOf3(data.t, areasOf(data), x0, z0);
export const makeGroundHeight = (tile) => {
  const front = areasOf(tile);
  return {
    crown: (n, r) => crownOf3(front.crown, n - tile.x0, r - tile.z0),
    kerb: (way, forward) => y * groundHeightOf4(tile.t, front, way, forward),
  };
};
export const size = 1024;
const groundHeightTable = {
  [Paving.Asphalt]: 'ground.asphalt',
  [Paving.Setts]: 'ground.setts',
  [Paving.Concrete]: 'ground.concrete',
  [Paving.Flags]: 'ground.flags',
  [Paving.Bluestone]: 'ground.bluestone',
  [Paving.Brick]: 'ground.brick',
  [Paving.Granite]: 'stone.granite',
  [Paving.Gravel]: 'ground.gravel',
  [Paving.Dirt]: 'ground.dirt',
  [Paving.Grass]: 'ground.grass',
  [Paving.Sand]: 'ground.sand',
  [Paving.Timber]: 'ground.timber',
  [Paving.HexBlock]: 'ground.hex',
  [Paving.Turf]: 'ground.grass',
};
const groundHeightTable2 = {
  [Ground.Roadway]: 'ground.asphalt',
  [Ground.BusLane]: 'ground.asphalt',
  [Ground.Parking]: 'ground.asphaltOld',
  [Ground.BikeLane]: 'ground.asphalt',
  [Ground.Path]: 'ground.asphalt',
  [Ground.Park]: 'ground.grass',
  [Ground.Lawn]: 'ground.grass',
  [Ground.Pitch]: 'ground.grass',
  [Ground.Bed]: 'ground.mulch',
  [Ground.Pier]: 'ground.timber',
  [Ground.Rail]: 'ground.gravel',
};
export const surfaceOf = (plaza, surface) =>
  groundHeightTable[surface] ?? groundHeightTable2[plaza] ?? 'ground.concrete';
export function groundHeightOf(y, t, n, r) {
  const i = n / groundHeightNumber4;
  const a = r / groundHeightNumber4;
  const o = i < 0 ? 0 : i >= groundHeightNumber3 ? groundHeightNumber3 - 1 : i | 0;
  const s = a < 0 ? 0 : a >= groundHeightNumber3 ? groundHeightNumber3 - 1 : a | 0;
  const c = i - o;
  const l = a - s;
  const u = t * 17 * 17 + s * 17 + o;
  return ((y[u] * (1 - c) + y[u + 1] * c) * (1 - l) + (y[u + 17] * (1 - c) + y[u + 17 + 1] * c) * l) / 100;
}
export function doGroundHeight(y, t, n, r, side) {
  const a = n / groundHeightNumber4;
  const o = r / groundHeightNumber4;
  const s = a < 0 ? 0 : a >= groundHeightNumber3 ? groundHeightNumber3 - 1 : a | 0;
  const c = o < 0 ? 0 : o >= groundHeightNumber3 ? groundHeightNumber3 - 1 : o | 0;
  const l = a - s;
  const u = o - c;
  const d = t * 17 * 17 + c * 17 + s;
  const f = y[d];
  const p = y[d + 1];
  const m = y[d + 17];
  const h = y[d + 17 + 1];
  side.a = ((p - f) * (1 - u) + (h - m) * u) / (100 * groundHeightNumber4);
  side.b = ((m - f) * (1 - l) + (h - p) * l) / (100 * groundHeightNumber4);
}
export function groundHeightOf2(tile, ax, az) {
  let cuts = byKey.get(tile);
  if (cuts === undefined) {
    byKey.set(tile, (cuts = makeCuts(tile.t)));
  }
  const i = cuts ? cutsOf(cuts, ax, az) : NaN;
  return i === i ? i : groundHeightOf(tile.t.terrain.y, 0, ax - tile.x0, az - tile.z0);
}
export function makeAreas(edge, x0, z0, size, crown = crownOf2(edge, x0, z0, size), side = groundHeightNumber6) {
  const side2 = side * 100;
  const { areas, areaRings, areaPoints } = edge;
  const cols = Math.round(size / side);
  const x0_2 = x0 * 100;
  const z0_2 = z0 * 100;
  const xz = areaPoints.xz;
  const square = new Int32Array(cols * cols);
  const list = new Int32Array(cols * cols);
  const list2 = [0, 0, 0, 0];
  const list3 = [0, 0, 0];
  const list4 = new Int32Array(cols * cols);
  const from = Array.from(
    {
      length: cols,
    },
    () => [],
  );
  const fn = (e) => (e < 0 ? 0 : e >= cols ? cols - 1 : e);
  for (let i = 0; i < 2; i++) {
    for (let i2 = 0; i2 < areas.rows; i2++) {
      if (+!!areas.layer[i2] !== i || areas.ring[i2] === areas.ring[i2 + 1]) {
        continue;
      }
      let n = Infinity;
      let r = Infinity;
      let i3 = -1 / 0;
      let a = -1 / 0;
      for (let ring = areas.ring[i2]; ring < areas.ring[i2 + 1]; ring++) {
        for (
          let t = areaRings.point[ring + 1] - 1, point = areaRings.point[ring];
          point < areaRings.point[ring + 1];
          t = point++
        ) {
          const e = xz[2 * t] - x0_2;
          const c = xz[2 * t + 1] - z0_2;
          const l = xz[2 * point] - x0_2;
          const m = xz[2 * point + 1] - z0_2;
          const h = e < l ? e : l;
          const g = e < l ? l : e;
          const x = c < m ? c : m;
          const S = c < m ? m : c;
          if (h < n) {
            n = h;
          }
          if (g > i3) {
            i3 = g;
          }
          if (x < r) {
            r = x;
          }
          if (S > a) {
            a = S;
          }
          const C = l - e;
          const w = m - c;
          const T = (side2 / 2 + 1) * (Math.abs(C) + Math.abs(w));
          const E = fn(Math.floor((x - 1) / side2));
          const D = fn(Math.floor((S + 1) / side2));
          const O = fn(Math.floor((h - 1) / side2));
          const k = fn(Math.floor((g + 1) / side2));
          for (let n = E; n <= D; n++) {
            const r = n * side2 - groundHeightNumber7;
            if (c > r != m > r) {
              from[n].push(e + (C * (r - c)) / w);
            }
            for (let r = O; r <= k; r++) {
              if (Math.abs(C * ((n + 0.5) * side2 - c) - w * ((r + 0.5) * side2 - e)) > T) {
                continue;
              }
              const i = n * cols + r;
              list3.push(t, point, list4[i]);
              list4[i] = list3.length / 3 - 1;
            }
          }
        }
      }
      if (n > i3) {
        continue;
      }
      const l = fn(Math.floor((n - 1) / side2));
      const x = fn(Math.floor((i3 + 1) / side2));
      for (let e = fn(Math.floor((r - 1) / side2)); e <= fn(Math.floor((a + 1) / side2)); e++) {
        const from2 = from[e];
        if (from2.length > 1) {
          from2.sort((a, b) => a - b);
        }
        let r = false;
        let i = 0;
        for (let a = l; a <= x; a++) {
          const s = a * side2 - groundHeightNumber7;
          const c = e * cols + a;
          while (i < from2.length && from2[i] < s) {
            r = !r;
            i++;
          }
          if (list4[c]) {
            list2.push(i2, +r, list4[c], list[c]);
            list[c] = list2.length / 4 - 1;
            list4[c] = 0;
          } else if (r) {
            square[c] = i2 + 1;
            list[c] = 0;
          }
        }
        from2.length = 0;
      }
    }
  }
  const list5 = [0];
  for (let i = 0; i < list.length; i++) {
    if (!list[i]) {
      continue;
    }
    const count = list5.length;
    let n = 0;
    list5.push(0);
    for (let t = list[i]; t; t = list2[4 * t + 3]) {
      const count = list5.length;
      list5.push(list2[4 * t], 0);
      for (let e = list2[4 * t + 2]; e; e = list3[3 * e + 2]) {
        list5.push(list3[3 * e], list3[3 * e + 1]);
      }
      list5[count + 1] = list5.length - count - 2 + list2[4 * t + 1];
      n++;
    }
    if (square[i]) {
      list5.push(square[i] - 1, 1);
      n++;
    }
    list5[count] = n;
    square[i] = ~count;
  }
  return {
    side,
    x0,
    z0,
    cols,
    rows: cols,
    square,
    mixed: mixedOf(list5, side),
    ramps: makeRamps(edge, x0, z0, size),
    crown,
  };
}
export function groundHeightOf3(t, areas, ax, az) {
  const side = areas.side * 100;
  const a = Math.floor((ax - areas.x0) / areas.side);
  const o = Math.floor((az - areas.z0) / areas.side);
  if (a < 0 || o < 0 || a >= areas.cols || o >= areas.rows) {
    return -1;
  }
  const square = areas.square[o * areas.cols + a];
  if (square >= 0) {
    return square - 1;
  }
  const mixed = areas.mixed;
  const xz = t.areaPoints.xz;
  const x0 = ax * 100;
  const z0 = az * 100;
  const f = areas.x0 * 100 + a * side - groundHeightNumber7;
  const p = areas.z0 * 100 + o * side - groundHeightNumber7;
  let m = ~square;
  for (let mixed2 = mixed[m++]; mixed2 > 0; mixed2--) {
    const mixed2 = mixed[m];
    const mixed3 = mixed[m + 1];
    const n = m + 2 + (mixed3 & -2);
    let r = (mixed3 & 1) == 1;
    for (let e = m + 2; e < n; e += 2) {
      const t = 2 * mixed[e];
      const n = 2 * mixed[e + 1];
      const i = xz[t];
      const a = xz[t + 1];
      const o = xz[n];
      const s = xz[n + 1];
      if (i > f != o > f) {
        const e = a + ((s - a) * (f - i)) / (o - i);
        if (e > p && e <= z0) {
          r = !r;
        }
      }
      if (a > z0 != s > z0) {
        const e = i + ((o - i) * (z0 - a)) / (s - a);
        if (e > f && e <= x0) {
          r = !r;
        }
      }
    }
    if (r) {
      return mixed2;
    }
    m = n;
  }
  return -1;
}
function makeRamps(edge, x0, z0, size) {
  const cols = Math.ceil(size / groundHeightNumber8);
  const start = new Uint32Array(cols * cols + 1);
  const { kind, xz } = edge.points;
  const list = [];
  for (let i = 0; i < edge.points.rows; i++) {
    if (kind[i] !== Thing.Ramp) {
      continue;
    }
    const e = xz[2 * i] / 100 - x0;
    const o = xz[2 * i + 1] / 100 - z0;
    const deep2 = deep + 3;
    for (
      let t = Math.max(0, Math.floor((o - deep2) / groundHeightNumber8));
      t <= Math.min(cols - 1, Math.floor((o + deep2) / groundHeightNumber8));
      t++
    ) {
      for (
        let n = Math.max(0, Math.floor((e - deep2) / groundHeightNumber8));
        n <= Math.min(cols - 1, Math.floor((e + deep2) / groundHeightNumber8));
        n++
      ) {
        (list[t * cols + n] ??= []).push(i);
      }
    }
  }
  const list2 = [];
  for (let i = 0; i < cols * cols; i++) {
    start[i] = list2.length;
    if (list[i]) {
      list2.push(...list[i]);
    }
  }
  start[cols * cols] = list2.length;
  return {
    cols,
    start,
    items: Uint32Array.from(list2),
  };
}
function groundHeightOf4(edge, areas, way, forward) {
  const ramps = areas.ramps;
  const a = Math.floor((way - areas.x0) / groundHeightNumber8);
  const o = Math.floor((forward - areas.z0) / groundHeightNumber8);
  if (a < 0 || o < 0 || a >= ramps.cols || o >= ramps.cols) {
    return 1;
  }
  let s = 1;
  for (let start = ramps.start[o * ramps.cols + a]; start < ramps.start[o * ramps.cols + a + 1]; start++) {
    const item = ramps.items[start];
    const o = edge.points.yaw[item] * groundHeightNumber5;
    const way2 = way - edge.points.xz[2 * item] / 100;
    const forward2 = forward - edge.points.xz[2 * item + 1] / 100;
    const sin = Math.sin(o);
    const cos = -Math.cos(o);
    const f = -(way2 * sin + forward2 * cos);
    const p = Math.abs(forward2 * sin - way2 * cos) - (edge.points.a[item] || 150) / 200;
    if (f < -0.6 || f > 1.5 || p > 0.9) {
      continue;
    }
    const m = Math.max(f < 0 ? 0 : f / deep, p < 0 ? 0 : p / groundHeightNumber2);
    const h = groundHeightNumber / y + m * (1 - groundHeightNumber / y);
    if (h < s) {
      s = h;
    }
  }
  return s;
}
export function groundHeightOf5(edge, areas, n, ax, az) {
  if (n < 0) {
    return 0;
  }
  const a = edge.areas.kind[n];
  return isGroundHeight(a)
    ? y * groundHeightOf4(edge, areas, ax, az)
    : promise2.has(a)
      ? crownOf3(areas.crown, ax - areas.x0, az - areas.z0)
      : 0;
}
export function groundHeightOf6(tile, x0, z0) {
  const areas = areasOf(tile);
  const i = groundHeightOf3(tile.t, areas, x0, z0);
  return groundHeightOf2(tile, x0, z0) + (i < 0 ? y : groundHeightOf5(tile.t, areas, i, x0, z0));
}
