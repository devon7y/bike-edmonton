// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { RoadClass } from '../world/schema.ts';
import { lookupOf8 } from '../places/lookup.ts';
import { busyTable } from './busy.ts';
import { data } from '../places/all-data.ts';

const waysNumber = 0.42;
const waysNumber2 = 0.3;
const waysNumber3 = 1.1;
const waysNumber4 = 26;
const waysNumber5 = 0.16;
const waysTable = {
  road: false,
  bike: false,
  walk: true,
  plaza: true,
  park: true,
  path: true,
  grass: false,
  water: false,
  deck: true,
  stairs: true,
  floor: false,
};
const waysTable2 = {
  still: true,
};
export function makeWays(world, ways) {
  const list = Array(ways.count).fill(null);
  const list2 = new Uint8Array(ways.count).fill(1);
  const byKey = new Map();
  const a = {
    y: 0,
    surface: '',
    kind: 'walk',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  const vector3 = new Vector3();
  const list3 = new Uint8Array(waysNumber4);
  const c = new Float64Array(512);
  const on = {
    edge: 0,
    s: 0,
    offset: 0,
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    distance: 0,
  };
  const list4 = data
    .flatMap((e) => e.pits ?? [])
    .map(({ outline }) => {
      const t = outline.map((e) => e[0]);
      const n = outline.map((point) => point[1]);
      return {
        outline,
        x0: Math.min(...t),
        x1: Math.max(...t),
        z0: Math.min(...n),
        z1: Math.max(...n),
      };
    });
  function inPit(e, t) {
    for (let i = 0; i < list4.length; i++) {
      const { outline, x0, x1, z0, z1 } = list4[i];
      if (e < x0 || e > x1 || t < z0 || t > z1) {
        continue;
      }
      let c = false;
      for (let n = 0, count = outline.length - 1; n < outline.length; count = n++) {
        if (
          outline[n][1] > t != outline[count][1] > t &&
          e <
            ((outline[count][0] - outline[n][0]) * (t - outline[n][1])) / (outline[count][1] - outline[n][1]) +
              outline[n][0]
        ) {
          c = !c;
        }
      }
      if (c) {
        return true;
      }
    }
    return false;
  }
  function fn(t, n, r, i) {
    world.footing(t, n, r, a);
    if (
      (!waysTable[a.kind] && !(i && a.kind !== 'water' && a.kind !== 'grass')) ||
      a.y < r - 1 ||
      (list4.length && a.kind !== 'deck' && inPit(t, n))
    ) {
      return false;
    }
    vector3.set(t, a.y + 0.25, n);
    world.push(vector3, waysNumber2, waysTable2);
    return Math.abs(vector3.x - t) + Math.abs(vector3.z - n) < 0.04;
  }
  const fn2 = (t, n, r) => world.footing(t, n, r, a).kind === 'deck';
  function fn3(e, n, i, a) {
    if (!(i < 0.6 || ways.up[e] === ways.up[e])) {
      ways.up[e] = a;
      for (let first = ways.first[e]; first < ways.first[e + 1]; first++) {
        if (ways.list[first] !== n) {
          list2[ways.list[first]] = 1;
        }
      }
    }
  }
  function fn4(n, r, i) {
    const node = ways.node[n];
    if (node < 0) {
      return -1;
    }
    const node2 = world.graph.nodes[node];
    let distance = Infinity;
    let edge = -1;
    for (const edge2 of node2.edges) {
      const edge3 = world.graph.edges[edge2];
      const u = edge3.to === node;
      world.graph.at(
        edge2,
        u
          ? Math.max(0, edge3.length - Math.hypot(r - node2.x, i - node2.z))
          : Math.min(edge3.length, Math.hypot(r - node2.x, i - node2.z)),
        0,
        on,
      );
      const distance2 = Math.hypot(on.x - r, on.z - i);
      if (distance2 < distance) {
        distance = distance2;
        edge = edge2;
      }
    }
    return edge;
  }
  function fn5(n) {
    const from = ways.from[n];
    const i = ways.to[n];
    const count = ways.length[n];
    const u = ways.kind[n];
    const d = u === busyTable.Crossing;
    const g = ways.x[from];
    const _ = ways.z[from];
    const v = (ways.x[i] - g) / count;
    const y = (ways.z[i] - _) / count;
    const x = g + (v * count) / 2;
    const z = _ + (y * count) / 2;
    world.footing(x, z, world.groundY(x, z), a);
    const S = a.kind === 'water';
    const C = ways.up[from];
    const w = ways.up[i];
    const T = C === C || w === w;
    const groundY = C === C ? C : world.groundY(g, _);
    const groundY2 = w === w ? w : world.groundY(ways.x[i], ways.z[i]);
    const n2 = Math.max(2, Math.ceil(count / waysNumber3) + 1);
    const step = count / (n2 - 1);
    const square = !d && a.kind === 'plaza';
    const k = Math.min(
      ways.half[n] + (d ? 0.3 : square ? 3 : u === busyTable.Pavement && !T ? 0.8 : 0),
      (25 * waysNumber) / 2,
    );
    const A = Math.max(3, Math.floor((2 * k) / waysNumber) + 1);
    const j = (2 * k) / (A - 1);
    const lo = new Float32Array(n2);
    const hi = new Float32Array(n2);
    const y2 = new Float32Array(n2);
    const fn5 = (open, wall = 0, busy = 0, road = -1) => ({
      step,
      n: n2,
      lo,
      hi,
      y: y2,
      open,
      wall,
      busy,
      road,
      square,
    });
    if (
      S &&
      !T &&
      world.graph.nearest(x, z, 30, on) &&
      world.graph.edges[on.edge].bridge &&
      world.graph.edges[on.edge].cls < RoadClass.Pedestrian
    ) {
      return fn5(false);
    }
    if (C === C && w === w && ways.busy.has(n) && world.liveTile(x, z)?.lod !== 0) {
      for (let i = 0; i < n2; i++) {
        y2[i] = groundY + ((groundY2 - groundY) * i) / (n2 - 1);
        lo[i] = -Math.min(k, 1.8);
        hi[i] = -lo[i];
      }
      return fn5(true, 0, ways.busy.get(n));
    }
    if (T && Math.abs(groundY2 - groundY) > 0.8 + count * 0.6) {
      return fn5(false);
    }
    const list = c;
    for (let i = 0; i < n2; i++) {
      const n = g + v * step * i;
      const r = _ + y * step * i;
      list[i] = T
        ? world.footing(n, r, groundY + ((groundY2 - groundY) * i) / (n2 - 1) + 0.15, a).y
        : S
          ? world.footing(n, r, 10000, a).y
          : world.groundY(n, r);
      if (
        !T &&
        !S &&
        fn2(n, r, list[i] + 2.6) &&
        fn2(n + 1.3, r, list[i] + 2.6) &&
        fn2(n - 1.3, r, list[i] + 2.6) &&
        a.y > list[i] + 0.5
      ) {
        list[i] = a.y;
      }
    }
    for (let i = 1; i < n2; i++) {
      fn6(i, i - 1);
    }
    for (let e = n2 - 2; e >= 0; e--) {
      fn6(e, e + 1);
    }
    function fn6(t, n) {
      if (
        list[n] > list[t] + 0.5 &&
        world.footing(g + v * step * t, _ + y * step * t, list[n] + 0.25, a).y > list[t] + 0.5
      ) {
        list[t] = a.y;
      }
    }
    if (!S && !d) {
      fn3(from, n, list[0] - world.groundY(g, _), list[0]);
      fn3(i, n, list[n2 - 1] - world.groundY(ways.x[i], ways.z[i]), list[n2 - 1]);
    }
    let ae = -k;
    let oe = k;
    let se = 0;
    let F = 0;
    let ce = 0;
    for (let i = 0; i < n2; i++) {
      const n = g + v * step * i;
      const r = _ + y * step * i;
      const i2 = list[i] + 0.1;
      for (let i = 0; i < A; i++) {
        const t = -k + j * i;
        list3[i] = +!!fn(n - y * t, r + v * t, i2, d || T);
      }
      let o = -1;
      let c = -1;
      let l = -1;
      for (let i2 = 0; i2 < A; i2++) {
        if (!list3[i2] || (i2 && list3[i2 - 1])) {
          continue;
        }
        let i3 = i2;
        while (i3 + 1 < A && list3[i3 + 1]) {
          i3++;
        }
        const r = -k + j * i2;
        const i4 = -k + j * i3;
        const a = Math.min(i4, oe) - Math.max(r, ae);
        const u = (i ? a * 2 : 0) + (i4 - r);
        if ((!i || a >= 0) && u > o) {
          o = u;
          c = i2;
          l = i3;
        }
      }
      if (c < 0) {
        if (++ce * step > 2.4) {
          return fn5(false);
        }
        lo[i] = hi[i] = i ? (lo[i - 1] + hi[i - 1]) / 2 : 0;
        y2[i] = list[i];
        continue;
      }
      ce = 0;
      ae = -k + j * c;
      oe = -k + j * l;
      lo[i] = ae + (c ? waysNumber5 : 0);
      hi[i] = oe - (l < A - 1 ? waysNumber5 : 0);
      if (hi[i] < lo[i]) {
        lo[i] = hi[i] = (ae + oe) / 2;
      }
      const u = (lo[i] + hi[i]) / 2;
      world.footing(n - y * u, r + v * u, i2, a);
      y2[i] = a.y;
      if (!d && i % 3 == 1) {
        world.footing(n + y * (k + 1), r - v * (k + 1), i2, a);
        if (a.kind === 'road' || a.kind === 'bike') {
          se++;
        }
        world.footing(n - y * (k + 1), r + v * (k + 1), i2, a);
        if (a.kind === 'road' || a.kind === 'bike') {
          F++;
        }
      }
    }
    for (let i = 1; i < n2; i++) {
      hi[i] = Math.min(hi[i], hi[i - 1] + step * 1.2);
      lo[i] = Math.max(lo[i], lo[i - 1] - step * 1.2);
    }
    for (let e = n2 - 2; e >= 0; e--) {
      hi[e] = Math.min(hi[e], hi[e + 1] + step * 1.2);
      lo[e] = Math.max(lo[e], lo[e + 1] - step * 1.2);
    }
    for (let i = 0; i < n2; i++) {
      if (lo[i] > hi[i]) {
        lo[i] = hi[i] = (lo[i] + hi[i]) / 2;
      }
    }
    const le = ways.busy.get(n);
    const edge = le === undefined && world.graph.nearest(x, z, 40, on) ? world.graph.edges[on.edge] : null;
    const feet =
      le ?? (edge ? (/ Transverse$/.test(edge.name) && on.distance < edge.width / 2 + 5 ? 0.01 : edge.feet) : 0.3);
    return fn5(
      true,
      se > F ? 1 : F > se ? -1 : 0,
      Math.max(0.04, feet) * (lookupOf8(x, z)?.mood?.crowd ?? 1),
      d ? fn4(n, x, z) : -1,
    );
  }
  function kerb(n, r) {
    const seed = n * 2 + +!!r;
    const s = byKey.get(seed);
    if (s) {
      return s;
    }
    const from = r ? ways.from[n] : ways.to[n];
    const from2 = r ? ways.to[n] : ways.from[n];
    const count = ways.length[n];
    const d = (ways.x[from2] - ways.x[from]) / count;
    const p = (ways.z[from2] - ways.z[from]) / count;
    const m = ways.half[n] + 0.5;
    const list = [];
    const groundY = world.groundY(ways.x[from], ways.z[from]) + 0.1;
    let _ = 0;
    for (let n = -2; n <= Math.min(7, count * 0.45); n += 0.25) {
      world.footing(ways.x[from] + d * n, ways.z[from] + p * n, groundY, a);
      if (a.kind === 'road' || a.kind === 'bike') {
        _ = n;
        break;
      }
    }
    for (let i = 0; i < 4; i++) {
      for (let n = -m; n <= m; n += 0.72) {
        const step = stepOf(seed * 31 + i * 7, Math.round(n * 100));
        const i2 = _ - 0.4 - i * 0.78 - step * 0.3;
        const a = n + (stepOf(seed, i * 97 + Math.round(n * 50)) - 0.5) * 0.4;
        const x = ways.x[from] + d * i2 - p * a;
        const z = ways.z[from] + p * i2 + d * a;
        if (fn(x, z, groundY, false)) {
          list.push({
            x,
            z,
            rank: i + stepOf(Math.round(n * 100), seed * 13 + i) * 1.7,
          });
        }
      }
    }
    list.sort((a, b) => a.rank - b.rank);
    list.length = Math.min(list.length, 5 + Math.floor(stepOf(seed, 3) ** 1.6 * 13));
    const v = {
      at: Float32Array.from(list.flatMap((e) => [e.x, e.z])),
      taken: new Int16Array(list.length).fill(-1),
    };
    byKey.set(seed, v);
    return v;
  }
  return {
    inPit,
    of: (e) => list[e],
    now(e) {
      if (list2[e]) {
        list2[e] = 0;
        list[e] = fn5(e);
      }
      return list[e];
    },
    stale: (e) => list2[e] === 1,
    kerb,
    changed(e, n, a, list) {
      for (let s = ways.near(e, n, a, list) - 1; s >= 0; s--) {
        const e = list[s];
        list2[e] = 1;
        for (let i = 0; i < 2; i++) {
          const spot = byKey.get(e * 2 + i);
          if (spot && spot.taken.every((e) => e < 0)) {
            byKey.delete(e * 2 + i);
          }
        }
      }
    },
  };
}
export function stepOf(seed, seed2) {
  let n = Math.imul(seed | 0, 668265263) ^ Math.imul((seed2 | 0) + 374761393, 2246822507);
  n = Math.imul(n ^ (n >>> 15), 739982445);
  n = Math.imul(n ^ (n >>> 12), 695872825);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}
