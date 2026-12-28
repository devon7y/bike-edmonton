// @ts-nocheck
import { inGap } from '../places/gaps.ts';
import { parkWallsOf2 } from '../street/park-walls.ts';
import { BridgeKind, BuildingFlag, Line, RoadFlag, Side } from '../world/schema.ts';
import { gridOf, isGrid } from './grid.ts';

const solidsNumber = 4;
const solidsNumber2 = -10000;
const solidsNumber3 = 6;
const solidsNumber4 = 2.4;
const solidsNumber5 = 1 << 20;
export const solidsOf = (decks) => makeDecks(decks, new Uint32Array(decks.length / 9));
const solidsNumber6 = 0.9;
const solidsNumber7 = 12;
const solidsArray = new Uint32Array(solidsNumber7);
const solidsArray2 = new Float64Array(solidsNumber7);
const solidsArray3 = new Float64Array(solidsNumber7);
const solidsArray4 = new Float64Array(solidsNumber7);
const solidsArray5 = new Float64Array(solidsNumber7);
const solidsArray6 = new Float64Array(solidsNumber7);
const solidsArray7 = new Float64Array(solidsNumber7);
const solidsArray8 = new Float64Array(solidsNumber7);
function solidsOf2(from) {
  let t = Infinity;
  let n = Infinity;
  let r = -1 / 0;
  let i = -1 / 0;
  let a = solidsNumber;
  for (let i2 = 0; i2 < from.length; i2 += 4) {
    t = Math.min(t, from[i2]);
    n = Math.min(n, from[i2 + 1]);
    r = Math.max(r, from[i2 + 2]);
    i = Math.max(i, from[i2 + 3]);
  }
  while (from.length && ((r - t) / a + 2) * ((i - n) / a + 2) > solidsNumber5) {
    a *= 2;
  }
  return a;
}
export function makeSolids(wall, owner) {
  const count = wall.length / 8;
  const from = new Float32Array(count * 4);
  for (let t = 0, i = 0, a = 0; t < count; t++, i += 8, a += 4) {
    const wall2 = wall[i + 4];
    from[a] = Math.min(wall[i], wall[i + 2]) - wall2;
    from[a + 1] = Math.min(wall[i + 1], wall[i + 3]) - wall2;
    from[a + 2] = Math.max(wall[i], wall[i + 2]) + wall2;
    from[a + 3] = Math.max(wall[i + 1], wall[i + 3]) + wall2;
  }
  return {
    wall,
    owner,
    grid: gridOf(from, solidsOf2(from), (t, n, r, i) => {
      const a = t * 8;
      return isGrid(wall[a], wall[a + 1], wall[a + 2], wall[a + 3], wall[a + 4], n, r, i);
    }),
  };
}
export function solidsOf3(e, fn) {
  const list = [];
  const list2 = [];
  const { buildings, rings, ringPoints, lines, linePoints } = e;
  for (let i = 0; i < buildings.rows; i++) {
    if (buildings.flags[i] & BuildingFlag.HasParts) {
      continue;
    }
    const t = buildings.baseY[i] / 100;
    const i2 = buildings.bottom[i] > 20 ? t + buildings.bottom[i] / 100 : solidsNumber2;
    const u = t + (buildings.top[i] + buildings.roofH[i]) / 100;
    for (let ring = buildings.ring[i]; ring < buildings.ring[i + 1]; ring++) {
      const point = rings.point[ring];
      const point2 = rings.point[ring + 1];
      for (let point3 = point; point3 < point2; point3++) {
        const point4 = point3 + 1 < point2 ? point3 + 1 : point;
        list.push(
          ringPoints.xz[2 * point3] / 100,
          ringPoints.xz[2 * point3 + 1] / 100,
          ringPoints.xz[2 * point4] / 100,
          ringPoints.xz[2 * point4 + 1] / 100,
          0,
          i2,
          u,
          ringPoints.edge[point3] === Side.Party && ringPoints.hidden[point3] > 25 ? 2 : 1,
        );
        list2.push(buildings.parent[i] || buildings.id[i]);
      }
    }
  }
  for (let i = 0; i < lines.rows; i++) {
    const a = lines.kind[i];
    if (a !== Line.Wall && a !== Line.Fence && a !== Line.Barrier && a !== Line.Quay) {
      continue;
    }
    const o = a === Line.Fence ? 0.04 : Math.max(0.06, lines.width[i] / 200);
    for (let point = lines.point[i]; point + 1 < lines.point[i + 1]; point++) {
      const c = linePoints.xz[2 * point] / 100;
      const l = linePoints.xz[2 * point + 1] / 100;
      const f = linePoints.xz[2 * point + 2] / 100;
      const p = linePoints.xz[2 * point + 3] / 100;
      const m = fn(c, l);
      const h = fn(f, p);
      const g =
        Math.max(m, h) +
        (a === Line.Quay ? solidsNumber4 : lines.a[i] ? lines.a[i] / 100 : a === Line.Barrier ? 0.85 : 1.1);
      const distance = Math.ceil(Math.hypot(f - c, p - l));
      const from = Array.from(
        {
          length: distance,
        },
        (_, index) =>
          !parkWallsOf2(
            c + ((f - c) * (index + 0.5)) / distance,
            Math.max(m, h),
            l + ((p - l) * (index + 0.5)) / distance,
          ),
      );
      for (let i = 0, t; i < distance; i = t) {
        t = i + 1;
        for (; t < distance && from[t] === from[i]; t++) {}
        if (from[i]) {
          list.push(
            c + ((f - c) * i) / distance,
            l + ((p - l) * i) / distance,
            c + ((f - c) * t) / distance,
            l + ((p - l) * t) / distance,
            o,
            Math.min(m, h) - 1.5,
            g,
            0,
          );
          list2.push(a);
        }
      }
    }
  }
  return makeSolids(Float32Array.from(list), Uint32Array.from(list2));
}
export function solidsOf4(walls) {
  const count = walls.length / 7;
  const wall = new Float32Array(count * 8);
  for (let i = 0; i < count; i++) {
    const wall2 = walls[7 * i + 5];
    const wall3 = walls[7 * i + 6];
    for (let i2 = 0; i2 < 5; i2++) {
      wall[i * 8 + i2] = walls[7 * i + i2];
    }
    wall[i * 8 + 5] = wall2 - 1;
    wall[i * 8 + 6] = wall2 + (wall3 > 500 ? solidsNumber3 : wall3);
  }
  return makeSolids(wall, new Uint32Array(count));
}
export function makeDecks(tri, row) {
  const count = tri.length / 9;
  const from = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    const n = 9 * i;
    from[4 * i] = Math.min(tri[n], tri[n + 3], tri[n + 6]);
    from[4 * i + 1] = Math.min(tri[n + 2], tri[n + 5], tri[n + 8]);
    from[4 * i + 2] = Math.max(tri[n], tri[n + 3], tri[n + 6]);
    from[4 * i + 3] = Math.max(tri[n + 2], tri[n + 5], tri[n + 8]);
  }
  return {
    tri,
    row,
    grid: gridOf(from, solidsOf2(from)),
  };
}
export function bandOf(from, t) {
  const count = from.length / 3;
  const table = new Float32Array(count * 6);
  for (let i = 0; i < count; i++) {
    let a = 0;
    let o = 0;
    let s = 0;
    let c = 0;
    if (i > 0) {
      a = from[3 * i] - from[3 * i - 3];
      o = from[3 * i + 2] - from[3 * i - 1];
      const distance = Math.hypot(a, o) || 1;
      a /= distance;
      o /= distance;
    }
    if (i < count - 1) {
      s = from[3 * i + 3] - from[3 * i];
      c = from[3 * i + 5] - from[3 * i + 2];
      const distance = Math.hypot(s, c) || 1;
      s /= distance;
      c /= distance;
    }
    if (!i) {
      a = s;
      o = c;
    }
    if (i === count - 1) {
      s = a;
      c = o;
    }
    let l = a + s;
    let u = o + c;
    const distance = Math.hypot(l, u) || 1;
    l /= distance;
    u /= distance;
    const f = t / Math.max(0.5, l * s + u * c);
    table.set(
      [
        from[3 * i] + u * f,
        from[3 * i + 1],
        from[3 * i + 2] - l * f,
        from[3 * i] - u * f,
        from[3 * i + 1],
        from[3 * i + 2] + l * f,
      ],
      6 * i,
    );
  }
  return table;
}
export function doSolids(list, list2, n, band) {
  for (let i = 0; i + 12 <= band.length; i += 6) {
    const band2 = band.subarray(i, i + 3);
    const band3 = band.subarray(i + 3, i + 6);
    const band4 = band.subarray(i + 6, i + 9);
    const band5 = band.subarray(i + 9, i + 12);
    list.push(...band2, ...band3, ...band5, ...band2, ...band5, ...band4);
    list2.push(n, n);
  }
}
export function solidsOf5(e, graph) {
  const { decks, deckPoints } = e;
  const list = [];
  const s = [];
  const bands = [];
  const seen = new Set();
  function fn(d, list2, n, r, i) {
    if (r - n < 2) {
      return;
    }
    const from = new Float32Array((r - n) * 3);
    for (let i = 0; i < from.length; i++) {
      from[i] = list2[3 * n + i] / 100;
    }
    if (inGap((from[0] + from[from.length - 3]) / 2, (from[2] + from[from.length - 1]) / 2, 'deck')) {
      return;
    }
    const band = bandOf(from, i);
    bands.push({
      d,
      band,
    });
    doSolids(list, s, d + 1, band);
  }
  for (let i = 0; i < decks.rows; i++) {
    if (decks.edge[i]) {
      seen.add(decks.edge[i] - 1);
    }
    if (!graph?.decks.has(i)) {
      if (decks.kind[i] !== BridgeKind.ElevatedRail && decks.kind[i] !== BridgeKind.Cable) {
        fn(i, deckPoints.xyz, decks.point[i], decks.point[i + 1], decks.width[i] / 200);
      }
    }
  }
  const { edges, strips } = e;
  for (let i = 0; i < edges.rows; i++) {
    if (!(edges.flags[i] & RoadFlag.Bridge) || edges.flags[i] & RoadFlag.Tunnel || seen.has(i) || graph?.edges.has(i)) {
      continue;
    }
    let i2 = -edges.width[i] / 2;
    let a = edges.width[i] / 2;
    for (let strip = edges.strip[i]; strip < edges.strip[i + 1]; strip++) {
      i2 = Math.min(i2, strips.at[strip] - strips.width[strip] / 2);
      a = Math.max(a, strips.at[strip] + strips.width[strip] / 2);
    }
    fn(decks.rows + i, e.edgePoints.xyz, edges.point[i], edges.point[i + 1], Math.max(1.6, a / 100, -i2 / 100));
  }
  return list.length
    ? {
        decks: makeDecks(Float32Array.from(list), Uint32Array.from(s)),
        bands,
      }
    : null;
}
export function solidsOf6(decks, bands, fn, r = 3) {
  const list = [];
  const footing = {
    y: 0,
    nx: 0,
    ny: 1,
    nz: 0,
    row: 0,
  };
  for (const { d, band } of bands) {
    for (let i = 0; i < 2; i++) {
      for (let c = i * 3; c + 9 <= band.length; c += 6) {
        const band2 = band[c];
        const band3 = band[c + 1];
        const band4 = band[c + 2];
        const band5 = band[c + 6];
        const band6 = band[c + 7];
        const band7 = band[c + 8];
        const g = Math.max(1, Math.round(Math.hypot(band5 - band2, band7 - band4) / r));
        const band8 = i ? -(band7 - band4) : band7 - band4;
        const band9 = i ? band5 - band2 : -(band5 - band2);
        const distance = Math.hypot(band8, band9) || 1;
        for (let i = 0; i < g; i++) {
          const r = (i + 0.5) / g;
          const band = band2 + (band5 - band2) * r;
          const band10 = band3 + (band6 - band3) * r;
          const band11 = band4 + (band7 - band4) * r;
          if (
            !(band10 - fn(band, band11) >= 0.7) ||
            inGap(band, band11, 'deckrail') ||
            (solidsOf7(
              decks,
              band + (band8 / distance) * 0.6,
              band11 + (band9 / distance) * 0.6,
              band10 + 0.6,
              footing,
              d + 1,
            ) &&
              band10 - footing.y < 1.2)
          ) {
            continue;
          }
          const band12 =
            solidsOf7(decks, band, band11, band10 + 8, footing, d + 1) && footing.y > band10 + 0.6
              ? Math.min(band10 + 3, footing.y - 0.3)
              : band10 + 3;
          const S = i / g;
          const C = (i + 1) / g;
          list.push(
            band2 + (band5 - band2) * S,
            band4 + (band7 - band4) * S,
            band2 + (band5 - band2) * C,
            band4 + (band7 - band4) * C,
            0.1,
            band10 - 0.15,
            band12,
            0,
          );
        }
      }
    }
  }
  return makeSolids(Float32Array.from(list), new Uint32Array(list.length / 8));
}
export function solidsOf7(decks, band, band2, band3, footing, a = -1) {
  const grid = decks.grid;
  const s = Math.floor((band - grid.x0) / grid.cell);
  const c = Math.floor((band2 - grid.z0) / grid.cell);
  if (s < 0 || c < 0 || s >= grid.cols || c >= grid.rows) {
    return false;
  }
  const tri = decks.tri;
  let u = false;
  for (let start = grid.start[c * grid.cols + s], start2 = grid.start[c * grid.cols + s + 1]; start < start2; start++) {
    const item = grid.items[start];
    const c = 9 * item;
    if (decks.row[item] === a) {
      continue;
    }
    const f = tri[c + 3] - tri[c];
    const p = tri[c + 5] - tri[c + 2];
    const m = tri[c + 6] - tri[c];
    const h = tri[c + 8] - tri[c + 2];
    const x = band - tri[c];
    const z = band2 - tri[c + 2];
    const v = f * h - p * m;
    if (v > -1e-9 && v < 1e-9) {
      continue;
    }
    const y = (x * h - z * m) / v;
    const b = (f * z - p * x) / v;
    if (y < -0.0001 || b < -0.0001 || y + b > 1.0001) {
      continue;
    }
    const x2 = tri[c + 4] - tri[c + 1];
    const S = tri[c + 7] - tri[c + 1];
    const y2 = tri[c + 1] + y * x2 + b * S;
    if (y2 > band3 || (u && y2 <= footing.y)) {
      continue;
    }
    u = true;
    let nx = x2 * h - p * S;
    let ny = p * m - f * h;
    let nz = f * S - x2 * m;
    const D = (ny < 0 ? -1 : 1) * Math.sqrt(nx * nx + ny * ny + nz * nz);
    nx /= D;
    ny /= D;
    nz /= D;
    footing.y = y2;
    footing.nx = nx;
    footing.ny = ny;
    footing.nz = nz;
    footing.row = decks.row[item];
  }
  return u;
}
export function drawSolids(out, x, z, r, i, a, promise, building, spot) {
  const grid = out.grid;
  const wall = out.wall;
  const d = Math.max(r, solidsNumber6);
  const f = Math.max(0, Math.floor((x - d - grid.x0) / grid.cell));
  const cols = Math.min(grid.cols - 1, Math.floor((x + d - grid.x0) / grid.cell));
  const m = Math.max(0, Math.floor((z - d - grid.z0) / grid.cell));
  const rows = Math.min(grid.rows - 1, Math.floor((z + d - grid.z0) / grid.cell));
  let g = 0;
  for (let _ = m; _ <= rows; _++) {
    for (let m = f; m <= cols; m++) {
      for (
        let start = grid.start[_ * grid.cols + m], start2 = grid.start[_ * grid.cols + m + 1];
        start < start2;
        start++
      ) {
        const item = grid.items[start];
        const m = item * 8;
        if (i >= wall[m + 6] || a <= wall[m + 5]) {
          continue;
        }
        const wall2 = wall[m];
        const wall3 = wall[m + 1];
        const v = wall[m + 2] - wall2;
        const y = wall[m + 3] - wall3;
        const b = v * v + y * y;
        const x2 = x - wall2;
        const z2 = z - wall3;
        const C = b > 0 ? (x2 * v + z2 * y) / b : 0;
        const w = C < 0 ? 0 : C > 1 ? 1 : C;
        const x3 = x2 - v * w;
        const z3 = z2 - y * w;
        const D = x3 * x3 + z3 * z3;
        if (wall[m + 7]) {
          if (D >= d * d || b === 0) {
            continue;
          }
          const owner = out.owner[item];
          if ((promise !== null && promise.has(owner)) || (building !== 0 && building === owner)) {
            continue;
          }
          let n = 0;
          while (n < g && solidsArray[n] !== owner) {
            n++;
          }
          if (n === solidsNumber7) {
            continue;
          }
          if (n === g) {
            solidsArray[g++] = owner;
            solidsArray2[n] = solidsArray6[n] = Infinity;
            solidsArray3[n] = 0;
          }
          const r = Math.sqrt(D);
          const i = (z2 * v - x2 * y) / Math.sqrt(b);
          const a = Math.sqrt(b);
          const c = r < 0.0001 || (C >= 0 && C <= 1);
          const l = i < 0 ? -1 : 1;
          const f = c ? -y / a : (x3 / r) * l;
          const h = c ? v / a : (z3 / r) * l;
          if (wall[m + 7] === 1 && r < solidsArray6[n]) {
            solidsArray6[n] = r;
            solidsArray7[n] = f;
            solidsArray8[n] = h;
          }
          if (
            r > solidsArray2[n] + 0.0001 ||
            (r > solidsArray2[n] - 0.0001 && Math.abs(i) <= Math.abs(solidsArray3[n]))
          ) {
            continue;
          }
          solidsArray2[n] = r;
          solidsArray3[n] = i;
          solidsArray4[n] = f;
          solidsArray5[n] = h;
          continue;
        }
        const O = r + wall[m + 4];
        if (D >= O * O || spot.inside) {
          continue;
        }
        const k = Math.sqrt(D);
        const by = O - k;
        if (!(by <= spot.by)) {
          if (k > 0.00001) {
            spot.x = x3 / k;
            spot.z = z3 / k;
          } else {
            const e = Math.sqrt(b) || 1;
            spot.x = -y / e;
            spot.z = b ? v / e : 1;
          }
          spot.by = by;
        }
      }
    }
  }
  for (let i = 0; i < g; i++) {
    const inside = solidsArray3[i] < 0;
    const by = inside ? r + solidsArray6[i] : r - solidsArray2[i];
    if (!(
      by <= 0 ||
      by === Infinity ||
      (spot.by > 0 && (inside ? spot.inside && spot.by <= by : spot.inside || spot.by >= by))
    )) {
      spot.x = inside ? solidsArray7[i] : solidsArray4[i];
      spot.z = inside ? solidsArray8[i] : solidsArray5[i];
      spot.by = by;
      spot.inside = inside;
    }
  }
}
export function drawSolids2(out, x, z, sees, i, a, ledge) {
  const grid = out.grid;
  const wall = out.wall;
  const l = Math.max(0, Math.floor((x - sees - grid.x0) / grid.cell));
  const cols = Math.min(grid.cols - 1, Math.floor((x + sees - grid.x0) / grid.cell));
  const d = Math.max(0, Math.floor((z - sees - grid.z0) / grid.cell));
  const rows = Math.min(grid.rows - 1, Math.floor((z + sees - grid.z0) / grid.cell));
  for (let e = d; e <= rows; e++) {
    for (let d = l; d <= cols; d++) {
      for (
        let start = grid.start[e * grid.cols + d], start2 = grid.start[e * grid.cols + d + 1];
        start < start2;
        start++
      ) {
        const e = grid.items[start] * 8;
        const top = wall[e + 6];
        if (wall[e + 7] || top < i || top > a) {
          continue;
        }
        const d = wall[e + 2] - wall[e];
        const f = wall[e + 3] - wall[e + 1];
        const x2 = x - wall[e];
        const z2 = z - wall[e + 1];
        const h = d * d + f * f;
        if (h < 0.09) {
          continue;
        }
        const g = Math.max(0, Math.min(1, (x2 * d + z2 * f) / h));
        const x3 = x2 - d * g;
        const z3 = z2 - f * g;
        const y = Math.max(0, Math.sqrt(x3 * x3 + z3 * z3) - wall[e + 4]);
        if (!(y >= sees)) {
          sees = y;
          ledge.x0 = wall[e];
          ledge.z0 = wall[e + 1];
          ledge.x1 = wall[e + 2];
          ledge.z1 = wall[e + 3];
          ledge.top = top;
          ledge.radius = wall[e + 4];
        }
      }
    }
  }
  return sees;
}
export function drawSolids3(out, x, n, z, x2, a, z2, s, promise, building, u) {
  const grid = out.grid;
  const wall = out.wall;
  const x3 = x2 - x;
  const z3 = z2 - z;
  let h = 0;
  let g = u;
  const x0 = grid.x0 + grid.cols * grid.cell;
  const z0 = grid.z0 + grid.rows * grid.cell;
  if (x3 !== 0) {
    const e = (grid.x0 - x) / x3;
    const n = (x0 - x) / x3;
    h = Math.max(h, Math.min(e, n));
    g = Math.min(g, Math.max(e, n));
  } else if (x < grid.x0 || x > x0) {
    return u;
  }
  if (z3 !== 0) {
    const e = (grid.z0 - z) / z3;
    const t = (z0 - z) / z3;
    h = Math.max(h, Math.min(e, t));
    g = Math.min(g, Math.max(e, t));
  } else if (z < grid.z0 || z > z0) {
    return u;
  }
  if (h > g) {
    return u;
  }
  let cols = Math.min(grid.cols - 1, Math.max(0, Math.floor((x + x3 * h - grid.x0) / grid.cell)));
  let rows = Math.min(grid.rows - 1, Math.max(0, Math.floor((z + z3 * h - grid.z0) / grid.cell)));
  const x4 = x3 > 0 ? 1 : -1;
  const S = z3 > 0 ? 1 : -1;
  const cell = x3 === 0 ? Infinity : grid.cell / Math.abs(x3);
  const cell2 = z3 === 0 ? Infinity : grid.cell / Math.abs(z3);
  let T = x3 === 0 ? Infinity : (grid.x0 + (cols + +(x4 > 0)) * grid.cell - x) / x3;
  let E = z3 === 0 ? Infinity : (grid.z0 + (rows + +(S > 0)) * grid.cell - z) / z3;
  while (true) {
    for (
      let start = grid.start[rows * grid.cols + cols], start2 = grid.start[rows * grid.cols + cols + 1];
      start < start2;
      start++
    ) {
      const item = grid.items[start];
      const h = item * 8;
      if (s && wall[h + 6] - Math.max(wall[h + 5], Math.min(n, a) - 2) < 4) {
        continue;
      }
      const wall2 = wall[h];
      const wall3 = wall[h + 1];
      const v = wall[h + 2] - wall2;
      const y = wall[h + 3] - wall3;
      const wall4 = wall[h + 4];
      const x2 = x3 * y - z3 * v;
      const wall5 = wall2 - x;
      const wall6 = wall3 - z;
      let w = Infinity;
      if (x2 > 1e-9 || x2 < -1e-9) {
        const e = (wall5 * y - wall6 * v) / x2;
        const t = (wall5 * z3 - wall6 * x3) / x2;
        if (e >= 0 && t >= 0 && t <= 1) {
          w = e;
        }
      }
      if (wall4 > 0) {
        for (let i = 0; i < 2; i++) {
          const wall = i ? wall5 + v : wall5;
          const wall2 = i ? wall6 + y : wall6;
          const r = x3 * x3 + z3 * z3 || 1e-9;
          const i2 = (wall * x3 + wall2 * z3) / r;
          const a = i2 * i2 - (wall * wall + wall2 * wall2 - wall4 * wall4) / r;
          if (a >= 0) {
            const e = i2 - Math.sqrt(a);
            if (e >= 0 && e < w) {
              w = e;
            }
          }
        }
      }
      if (w >= u) {
        continue;
      }
      const T = n + (a - n) * w;
      if (!(
        T >= wall[h + 6] ||
        T <= wall[h + 5] ||
        (promise !== null && promise.has(out.owner[item])) ||
        (building !== 0 && building === out.owner[item])
      )) {
        u = w;
      }
    }
    if (u <= Math.min(T, E)) {
      return u;
    }
    if (T < E) {
      cols += x4;
      if (cols < 0 || cols >= grid.cols || T > g) {
        return u;
      }
      T += cell;
    } else {
      rows += S;
      if (rows < 0 || rows >= grid.rows || E > g) {
        return u;
      }
      E += cell2;
    }
  }
}
