// @ts-nocheck
import { lookupOf9 } from '../places/lookup.ts';
import { Ground } from '../world/schema.ts';
import { groundHeight, isGroundHeight } from '../street/ground-height.ts';
import { doKit, hashCell, kitOf, kitOf2, kitOf3, kitOf5, kitOf6, kitOf7, kitOf8, makeKit, smoothNoise } from './kit.ts';
import { doBeds } from './beds.ts';
import { bedDataValue } from './bed-data.ts';
import { Side, doPromise, doPromise2, doPromise3, doPromise4, makePromise, promise } from './promise.ts';
import { y } from '../street/kerb-height.ts';
import { inGap } from '../places/gaps.ts';

export const groundNumber = 0.03;
const groundNumber2 = 2;
const groundNumber3 = 16;
const groundNumber4 = 4;
const groundNumber5 = 6;
const groundNumber6 = 0.22;
const groundList = [255, 255, 255];
const groundList2 = [
  [0.18, 0.07],
  [0, 0.012],
  [-0.55, -0.3],
  [-1.5, -0.95],
];
function groundOf(list) {
  let t = 0;
  let n = 0;
  for (let r = 0, count = list.length - 2; r < list.length; count = r, r += 2) {
    const a = list[r] - list[count];
    const o = list[r + 1] - list[count + 1];
    const distance = Math.hypot(a, o);
    const angle = Math.atan2(o, a) * 4;
    t += Math.cos(angle) * distance;
    n += Math.sin(angle) * distance;
  }
  return Math.atan2(n, t) / 4;
}
export function drawGround(tile, out, ground = tile.ground, ground2 = tile.ground) {
  const { areas } = tile.data.t;
  const o = out.lod === 0;
  let c = false;
  for (let i = 0; i < areas.kind.length && !c; i++) {
    c = promise.has(areas.kind[i]);
  }
  if (!c) {
    return;
  }
  const list = kitOf5(tile.x0, tile.z0, tile.x0 + tile.size, tile.z0 + tile.size);
  const side = new Side(tile);
  const d = {
    ...tile,
    ground,
  };
  const out2 = out.pen('solid', {
    shadow: 'none',
  });
  const m = [];
  const fn = lookupOf9(tile.x0, tile.z0, tile.x0 + tile.size, tile.z0 + tile.size);
  const fn2 = (x0, z0) =>
    fn !== null && fn(x0 + 5 * (smoothNoise(x0, z0, 3.4, 61) - 0.5), z0 + 5 * (smoothNoise(x0, z0, 3.4, 63) - 0.5));
  const fn3 = (front, t, n) => {
    const r = o ? 1.5 : 6;
    const i = -(front.ground(t + r, n) - front.ground(t - r, n)) / (2 * r);
    const a = -(front.ground(t, n + r) - front.ground(t, n - r)) / (2 * r);
    const s = 1 / Math.hypot(i, 1, a);
    return [i * s, s, a * s];
  };
  for (let i = 0; i < areas.kind.length; i++) {
    const plaza = areas.kind[i];
    const surface = areas.surface[i];
    if (!promise.has(plaza)) {
      continue;
    }
    const front = areas.cut?.[i] ? d : tile;
    const list2 = kitOf(front, i);
    if (!list2.length) {
      continue;
    }
    if (plaza === Ground.Water) {
      drawGround4(front, out, list2, list);
      continue;
    }
    const deck = makePromise(plaza, surface);
    const C = (isGroundHeight(plaza) ? y : 0) + (areas.layer[i] ? 0.006 : 0) + (deck.turf ? groundNumber : 0);
    const w = deck.laid ? groundOf(list2[0]) : 0;
    const cos = Math.cos(w);
    const sin = Math.sin(w);
    const k = list2[0][0];
    const M = list2[0][1];
    const byKey = new Map();
    const fn4 = (x, z, n) => {
      const r = (n ? 'w' : '') + Math.round(x * 500) + ',' + Math.round(z * 500);
      let vertex = byKey.get(r);
      if (vertex !== undefined) {
        return vertex;
      }
      const [nx, ny, nz] = fn3(front, x, z);
      const l = side.at(x, z);
      if (n) {
        doPromise2(x, z, l, o ? side.foot(x, z) : 0, groundList);
      } else if (deck.turf) {
        doPromise(x, z, l, o ? side.foot(x, z) : 0, groundList);
      } else if (deck.pile) {
        doPromise3(x, z, groundList);
      } else {
        doPromise4(x, z, groundList);
      }
      const x2 = x - k;
      const z2 = z - M;
      out2
        .surface(n ? 'ground.leaves' : deck.name, deck.wear)
        .tint(groundList[0], groundList[1], groundList[2])
        .shade(1 - 0.16 * Math.min(1, l))
        .data(0, 0, 0, 0.5);
      vertex = out2.vertex(
        x,
        front.ground(x, z) + C,
        z,
        nx,
        ny,
        nz,
        deck.laid ? x2 * cos + z2 * sin : x,
        deck.laid ? x2 * sin - z2 * cos : -z,
      );
      byKey.set(r, vertex);
      return vertex;
    };
    const list3 = o ? (deck.turf ? groundNumber2 : groundNumber4) : deck.turf && fn ? groundNumber5 : groundNumber3;
    const fn5 = (list) => {
      const turf = deck.turf && fn2((list[0] + list[2] + list[4]) / 3, (list[1] + list[3] + list[5]) / 3);
      const n = fn4(list[0], list[1], turf);
      let r = fn4(list[2], list[3], turf);
      for (let i = 4; i < list.length; i += 2) {
        const a = fn4(list[i], list[i + 1], turf);
        if (a !== r && a !== n && r !== n) {
          out2.triangle(n, r, a);
        }
        r = a;
      }
    };
    for (const e of kitOf3(list2)) {
      for (const t of list.length ? kitOf6(e, list) : [e]) {
        doKit(t, list3, (list) => {
          if (o && deck.turf && fn && list.length >= 6) {
            let t = 0;
            for (let i = 0; i < list.length; i += 2) {
              t += +fn2(list[i], list[i + 1]);
            }
            if (t && t < list.length / 2) {
              doKit(list, 0.4, fn5);
              return;
            }
          }
          fn5(list);
        });
      }
    }
    if (o || isGroundHeight(plaza)) {
      drawGround3(front, out2, list2, C, deck.turf, o, m, list, ground2, side);
    }
    if (o && areas.cut?.[i]) {
      drawGround2(front, out2, list2, ground, tile.ground, C, deck.turf);
    }
    for (const list4 of list2) {
      for (let count = list4.length - 2, n = 0; n < list4.length; count = n, n += 2) {
        if (!kitOf8(front, list4[count], list4[count + 1], list4[n], list4[n + 1])) {
          continue;
        }
        const r = Math.max(1, Math.ceil(Math.hypot(list4[n] - list4[count], list4[n + 1] - list4[count + 1]) / list3));
        let vertex = -1;
        let d = -1;
        for (let i = 0; i <= r; i++) {
          const x = list4[count] + ((list4[n] - list4[count]) * i) / r;
          const z = list4[count + 1] + ((list4[n + 1] - list4[count + 1]) * i) / r;
          const c = fn4(x, z, deck.turf && fn2(x, z));
          const vertex2 = out2.vertex(x, front.ground(x, z) + C - (o ? 0.12 : 0.4), z, 0, 1, 0, x, -z);
          const x0 = x - (list4[n] - list4[count]) / r / 2;
          const z0 = z - (list4[n + 1] - list4[count + 1]) / r / 2;
          if (i && !list.some((e) => kitOf7(e, x0, z0))) {
            out2.quad(vertex, vertex2, c, d);
          }
          vertex = vertex2;
          d = c;
        }
      }
    }
  }
  if (o) {
    doBeds(tile, out, m, side, list, fn && fn2);
  }
}
function drawGround2(tile, out, n, ground, ground2, a, turf) {
  for (const list of n) {
    for (let n = 0, count = list.length - 2; n < list.length; count = n, n += 2) {
      const l = list[count];
      const u = list[count + 1];
      const d = list[n];
      const f = list[n + 1];
      const distance = Math.hypot(d - l, f - u);
      if (distance < 0.05 || kitOf8(tile, l, u, d, f)) {
        continue;
      }
      const h = -(f - u) / distance;
      const g = (d - l) / distance;
      const _ = groundHeight(tile.data, (l + d) / 2 + h * 0.15, (u + f) / 2 + g * 0.15);
      if (_ >= 0 && tile.data.t.areas.cut?.[_]) {
        continue;
      }
      const v = Math.max(1, Math.ceil(distance / 1.5));
      const point = turf ? [206, 202, 192] : [196, 192, 184];
      out
        .surface(turf ? 'stone.schist' : 'ground.kerb', 0.6)
        .tint(point[0], point[1], point[2])
        .shade(0.75)
        .data(0, 0.3, 0, 0.5);
      let b = null;
      for (let i = 0; i <= v; i++) {
        const x = l + ((d - l) * i) / v;
        const z = u + ((f - u) * i) / v;
        const ground3 = ground(x, z);
        const ground4 = ground2(x, z);
        const ground5 = Math.abs(ground4 - ground3);
        const y = Math.min(ground3, ground4) - 0.06;
        const y2 = Math.max(ground3, ground4) + a - 0.004;
        const x2 =
          ground5 > 1.4
            ? null
            : [1, -1].flatMap((r) => [
                out.vertex(x, y, z, h * r, 0, g * r, (distance * i) / v, 0),
                out.vertex(x, y2, z, h * r, 0, g * r, (distance * i) / v, y2 - y),
              ]);
        if (b && x2) {
          out.quad(b[0], x2[0], x2[1], b[1]);
          out.quad(x2[2], b[2], b[3], x2[3]);
        }
        b = x2;
      }
    }
  }
}
function drawGround3(tile, out, n, r, turf, o, list, list2, ground, side) {
  const { areas } = tile.data.t;
  for (const list3 of n) {
    for (let n = 0, count = list3.length - 2; n < list3.length; count = n, n += 2) {
      const g = list3[count];
      const _ = list3[count + 1];
      const v = list3[n];
      const y = list3[n + 1];
      const distance = Math.hypot(v - g, y - _);
      if (distance < 0.02 || kitOf8(tile, g, _, v, y)) {
        continue;
      }
      const x = -(y - _) / distance;
      const S = (v - g) / distance;
      const C = groundHeight(tile.data, (g + v) / 2 + x * 0.12, (_ + y) / 2 + S * 0.12);
      const plaza = C < 0 ? null : areas.kind[C];
      if (
        turf &&
        o &&
        !(plaza !== null && promise.has(plaza) && plaza !== Ground.Water && makePromise(plaza, areas.surface[C]).turf)
      ) {
        list.push(g, _, v, y);
      }
      if (plaza === Ground.Water) {
        continue;
      }
      const T = (g + v) / 2 + x * 0.6;
      const E = (_ + y) / 2 + S * 0.6;
      if (tile.ground(T, E) - ground(T, E) > 0.6) {
        continue;
      }
      const D = plaza !== null && !isGroundHeight(plaza);
      if (!D && (!turf || !o || (plaza !== null && makePromise(plaza, areas.surface[C]).turf))) {
        continue;
      }
      const v2 = D ? r + 0.05 : 0.19;
      const k = Math.max(1, Math.ceil(distance / (o ? 4 : 16)));
      const turf2 = turf && D && plaza === Ground.Roadway;
      if (turf && D && !turf2 && o) {
        const n = Math.max(1, Math.ceil(distance / 2));
        for (let i = 0, vertex = -1, vertex2 = -1; i <= n; i++) {
          const u = g + ((v - g) * i) / n;
          const z = _ + ((y - _) * i) / n;
          const ground = tile.ground(u, z) + r;
          const ground2 = ground - tile.street(u + x * 0.3, z + S * 0.3);
          const f = Math.min(0.7, Math.max(0.22, ground2 * 1.2));
          const y2 = tile.street(u + x * f, z + S * f) - 0.02;
          const m = Math.min(0.5, Math.max(0, ground - y2) / f);
          const h = side.at(u, z);
          doPromise(u, z, h, side.foot(u, z), groundList);
          out
            .surface('ground.grass', 0.15)
            .tint(groundList[0], groundList[1], groundList[2])
            .shade(0.96 - 0.16 * Math.min(1, h))
            .data(0, 0, 0, 0.5);
          const vertex3 = out.vertex(u + x * f, y2, z + S * f, x * m * 0.5, 0.95, S * m * 0.5, u, -z);
          const vertex4 = out.vertex(
            u - x * 0.2,
            tile.ground(u - x * 0.2, z - S * 0.2) + r + 0.006,
            z - S * 0.2,
            0,
            1,
            0,
            u - x * 0.2,
            -z + S * 0.2,
          );
          if (i) {
            out.quad(vertex, vertex3, vertex4, vertex2);
          }
          vertex = vertex3;
          vertex2 = vertex4;
        }
        continue;
      }
      if (turf2) {
        out.surface('ground.kerb', 0.5).tint(214, 211, 204);
      } else if (turf) {
        out.surface('ground.dirt', 0.3).tint(214, 208, 166);
      } else {
        out.surface('ground.concrete', 0.5).tint(225, 225, 225);
      }
      const j = turf && !turf2 ? 0.4 : 1;
      const ny = turf && !turf2 ? 0.917 : 0;
      out.shade(turf && !turf2 ? 0.95 : 0.7).data(0, 0, 0, 0.5);
      let vertex = -1;
      let vertex2 = -1;
      for (let i = 0; i <= k; i++) {
        const x2 = g + ((v - g) * i) / k;
        const z = _ + ((y - _) * i) / k;
        const y2 = tile.ground(x2, z) + r;
        const vertex3 = out.vertex(x2, y2 - v2, z, x * j, ny, S * j, (distance * i) / k, 0);
        const vertex4 = out.vertex(x2, y2, z, x * j, ny, S * j, (distance * i) / k, v2);
        const x0 = x2 - (v - g) / k / 2;
        const z0 = z - (y - _) / k / 2;
        if (i && !list2.some((e) => kitOf7(e, x0, z0))) {
          out.quad(vertex, vertex3, vertex4, vertex2);
        }
        vertex = vertex3;
        vertex2 = vertex4;
      }
      if (turf2 && o) {
        out.shade(1);
        for (let i = 0; i <= k; i++) {
          const x2 = g + ((v - g) * i) / k;
          const z = _ + ((y - _) * i) / k;
          const y2 = tile.ground(x2, z) + r + 0.008;
          const vertex3 = out.vertex(x2, y2, z, 0, 1, 0, (distance * i) / k, 0);
          const vertex4 = out.vertex(x2 - x * 0.15, y2, z - S * 0.15, 0, 1, 0, (distance * i) / k, 0.15);
          if (i) {
            out.quad(vertex, vertex3, vertex4, vertex2);
          }
          vertex = vertex3;
          vertex2 = vertex4;
        }
      }
    }
  }
}
function groundOf2(front, list) {
  let n = 0;
  let r = 0;
  let ground = Infinity;
  for (let i = 0; i < list.length; i += 2) {
    n += (2 * list[i]) / list.length;
    r += (2 * list[i + 1]) / list.length;
    ground = Math.min(ground, front.ground(list[i], list[i + 1]));
  }
  let a = Infinity;
  let ground2 = ground;
  for (const [e, t, s, c, l] of bedDataValue) {
    const u = (s - e) * (c - t);
    if (n >= e - 1 && n <= s + 1 && r >= t - 1 && r <= c + 1 && u < a && l < ground + 0.5) {
      a = u;
      ground2 = l;
    }
  }
  return ground2 + y - groundNumber6;
}
function drawGround4(front, out, list, list2) {
  const i = out.lod === 0;
  const pen = out.pen('water');
  const o = Math.abs(kitOf2(list[0]));
  const y2 = groundOf2(front, list[0]);
  const l = Math.min(0.16, 0.03 + o / 60000);
  pen.surface('glass.dark').tint(255, 255, 255).shade(1).data(1, l, 0, 0);
  const byKey = new Map();
  const fn = (x, z) => {
    const n = Math.round(x * 500) + ',' + Math.round(z * 500);
    let vertex = byKey.get(n);
    if (vertex === undefined) {
      byKey.set(n, (vertex = pen.vertex(x, y2, z, 0, 1, 0, x, -z)));
    }
    return vertex;
  };
  for (const e of kitOf3(list)) {
    for (const t of list2.length ? kitOf6(e, list2) : [e]) {
      doKit(t, 64, (list) => {
        const list2 = [];
        for (let i = 0; i < list.length; i += 2) {
          list2.push(fn(list[i], list[i + 1]));
        }
        for (let i = 2; i < list2.length; i++) {
          if (list2[0] !== list2[i - 1] && list2[i - 1] !== list2[i] && list2[i] !== list2[0]) {
            pen.triangle(list2[0], list2[i - 1], list2[i]);
          }
        }
      });
    }
  }
  const out2 = out.pen('solid', {
    shadow: 'none',
  });
  list.forEach((n, index) => {
    const a = makeKit(n, true, i ? 1.6 : 12);
    const count = a.x.length;
    let list = null;
    for (let i2 = 0; i2 < count; i2++) {
      const n = Math.min(i2, count - 2);
      const r = kitOf8(front, a.x[n], a.z[n], a.x[n + 1], a.z[n + 1]);
      const o = i2 > 0 && kitOf8(front, a.x[i2 - 1], a.z[i2 - 1], a.x[i2], a.z[i2]);
      if ((r && (o || i2 === 0)) || inGap(a.x[i2], a.z[i2], 'shore')) {
        list = null;
        continue;
      }
      const d = a.x[i2];
      const p = a.z[i2];
      const x0 = Math.round(d * 10);
      const z0 = Math.round(p * 10);
      const ground = front.ground(d, p) + y;
      const v = Math.min(3, Math.max(0.2, (ground - y2) * 1.25));
      const y3 = Math.max(0.06, v - 0.45);
      const b = (y3 - 0.05) / Math.max(0.1, v - 0.2);
      const list2 = i
        ? [
            [-0.35, ground + 0.012],
            [0.05, ground - 0.05],
            [y3, ground - 0.05 + (y2 + 0.07 - ground + 0.05) * b],
            ...groundList2.map(([e, t]) => [Math.max(0.1, v - e), y2 + t]),
          ]
        : [
            [-0.1, ground + 0.01],
            [v, y2],
            [v + 1.4, y2 - 0.9],
          ];
      const list3 = list2.map(([n, r], index) => {
        const c = n + (i && index > 2 ? (hashCell(x0, z0, index) - 0.5) * 0.3 : 0);
        const x = d - a.rx[i2] * c;
        const z = p - a.rz[i2] * c;
        const _ = r < y2 + 0.1;
        const v = 1 - 0.25 * hashCell(x0, z0, 9);
        const y3 = !_ && hashCell(x0, z0, 5) < 0.5 ? 0.82 : 1;
        out2
          .surface('ground.dirt', 0.3)
          .tint((_ ? 120 : 205 * y3) * v, (_ ? 118 : 205) * v, (_ ? 100 : 165 * y3) * v)
          .shade(_ ? 0.7 : 0.9)
          .data(0, 0, 0, 0.5);
        return out2.vertex(
          x,
          index ? r : front.ground(x, z) + y + 0.012,
          z,
          -a.rx[i2] * 0.35,
          0.93,
          -a.rz[i2] * 0.35,
          a.s[i2],
          -n,
        );
      });
      const point = [+!!i, i ? 2 : 1].map((e) => {
        const n = list2[e][0];
        const x = d - a.rx[i2] * n;
        const z = p - a.rz[i2] * n;
        doPromise(x, z, 0.3, 0, groundList);
        out2
          .surface('ground.grass', 0.2)
          .tint(groundList[0] * 0.84, groundList[1] * 0.84, groundList[2] * 0.8)
          .shade(0.92)
          .data(0, 0, 0, 0.5);
        return out2.vertex(x, list2[e][1] + (i ? 0.004 : 0), z, -a.rx[i2] * 0.35, 0.93, -a.rz[i2] * 0.35, a.s[i2], -n);
      });
      if (list && !o) {
        for (let i2 = 0; i2 + 1 < list3.length; i2++) {
          const t = i2 === +!!i;
          out2.quad(
            t ? list[list3.length] : list[i2],
            t ? point[0] : list3[i2],
            t ? point[1] : list3[i2 + 1],
            t ? list[list3.length + 1] : list[i2 + 1],
          );
        }
      }
      list = [...list3, ...point];
    }
    if (i) {
      for (let i = 0; i + 1 < count; i++) {
        if (!kitOf8(front, a.x[i], a.z[i], a.x[i + 1], a.z[i + 1])) {
          if ((index > 0 || o > 40) && !inGap((a.x[i] + a.x[i + 1]) / 2, (a.z[i] + a.z[i + 1]) / 2, 'wall')) {
            out.wall(a.x[i], a.z[i], a.x[i + 1], a.z[i + 1], 0.1, 2.5);
          }
        }
      }
    }
  });
}
