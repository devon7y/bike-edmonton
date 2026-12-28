// @ts-nocheck
import { lookupOf4, lookupOf5, lookupOf6 } from '../places/lookup.ts';
import { Ground, Paving } from '../world/schema.ts';
import { groundHeightNumber2, isGroundHeight } from './ground-height.ts';
import {
  doOutline,
  listOutline,
  outlineOf,
  outlineOf10,
  outlineOf2,
  outlineOf3,
  outlineOf4,
  outlineOf5,
  outlineOf6,
  outlineOf7,
  outlineOf8,
  outlineOf9,
} from './outline.ts';
import { parkWallsOf2 } from './park-walls.ts';
import { backendOf, groundOf3, listGround, makeGround2 } from './ground.ts';
import { groundSurfacesOf, groundSurfacesOf2, hashCell } from './ground-surfaces.ts';
import { deep, y } from './kerb-height.ts';

const promise = new Set([Ground.Park, Ground.Lawn, Ground.Path, Ground.Water, Ground.Pitch, Ground.Bed, Ground.Pier]);
const pavementNumber = 0.17;
const pavementTable = {
  surface: 'ground.grass',
  p: 4,
  q: 4,
  units: false,
  tint: [226, 238, 200],
  wear: 0.3,
};
const pavementNumber2 = 0.035;
function isPavement(hand, t, flat) {
  const t2 = hand.tile.data.t;
  const cut = t2.areas.cut;
  if (t2.areas.kind[t] !== Ground.Pavement || cut?.[t]) {
    return false;
  }
  const a = groundOf3(t2);
  let o = 0;
  for (let i = 0; i < flat.length; i += 2) {
    for (const edge of a) {
      const flat2 = flat[i];
      const flat3 = flat[i + 1];
      const bx = edge.bx - edge.ax;
      const bz = edge.bz - edge.az;
      const l = Math.min(1, Math.max(0, ((flat2 - edge.ax) * bx + (flat3 - edge.az) * bz) / (bx * bx + bz * bz)));
      if (
        Math.hypot(flat2 - edge.ax - bx * l, flat3 - edge.az - bz * l) < edge.half + 5 &&
        hand.open.bare(flat2, flat3) - edge.ay - (edge.by - edge.ay) * l > 1
      ) {
        o++;
        break;
      }
    }
  }
  return o > 0.85 * (flat.length / 2);
}
export function doPavement(hand, kit) {
  const { tile } = hand;
  const { areas, areaRings, areaPoints, buildings, rings, ringPoints } = tile.data.t;
  const out = kit.pen('solid', {
    shadow: 'none',
  });
  for (let i = 0; i < areas.rows; i++) {
    if (!isGroundHeight(areas.kind[i]) || promise.has(areas.kind[i])) {
      continue;
    }
    const { flat, holes } = makeGround2(tile, i);
    if (!flat.length) {
      continue;
    }
    const list = listGround(hand, i, -1);
    const d = list.length ? 0 : outlineOf10(areaPoints.xz, areaRings.point, areas.ring[i], areas.ring[i + 1], 4);
    drawPavement(
      hand,
      kit,
      out,
      hand.level(i),
      isPavement(hand, i, flat) ? pavementTable : groundSurfacesOf2(areas.kind[i], areas.surface[i]),
      flat,
      holes,
      y + (areas.layer[i] ? 0.006 : 0),
      list,
      d,
    );
  }
  let u = 0;
  for (let i = 0; i < buildings.rows; i++) {
    if (buildings.parent[i] || !tile.override(buildings.id[i])?.gone || buildings.ring[i] === buildings.ring[i + 1]) {
      continue;
    }
    const ring = buildings.ring[i];
    const a = lookupOf5(buildings.id[i]);
    const flat = a
      ? [...a]
      : Array.from(ringPoints.xz.subarray(2 * rings.point[ring], 2 * rings.point[ring + 1]), (_) => _ / 100);
    if (!(flat.length < 6)) {
      drawPavement(
        hand,
        kit,
        out,
        hand.around,
        groundSurfacesOf2(Ground.Plaza, Paving.Default),
        flat,
        [],
        y - 0.012 - 0.003 * (u++ % 4),
        [],
        outlineOf10(ringPoints.xz, rings.point, ring, ring + 1, 4),
      );
    }
  }
  if (!kit.lod) {
    for (const inlay of hand.inlays) {
      if (inlay.what === 'pit') {
        drawPavement5(hand, out, inlay);
      } else if (inlay.meets) {
        out.surface('ground.concrete', 0.4).tint(220, 219, 216).shade(0.9).data(0, 0, 0, 0.35);
        const outline = inlay.outline;
        const r = [0, 2, 4, 6].map((t) =>
          out.vertex(
            outline[t],
            hand.open.bare(outline[t], outline[t + 1]) + 0.005,
            outline[t + 1],
            0,
            1,
            0,
            outline[t],
            outline[t + 1],
          ),
        );
        out.quad(r[0], r[1], r[2], r[3]);
      }
    }
  }
}
function drawPavement(hand, out, out2, around, pen, flat, holes, s, list, l) {
  const fn = (grid) => ({
    cos: grid.cos,
    sin: grid.sin,
    p0: grid.p0,
    q0: grid.q0,
    p: pen.p,
    q: pen.q,
    bond: pen.bond,
  });
  const grid = fn(
    list[0] ?? {
      cos: Math.cos(l),
      sin: Math.sin(l),
      p0: 0,
      q0: 0,
    },
  );
  const fn2 = drawPavement2(out2, around, pen, s);
  for (let i = 0; i <= holes.length; i++) {
    fn2(flat, i ? holes[i - 1] : 0, i < holes.length ? holes[i] : flat.length / 2);
  }
  if (out.lod) {
    drawPavement3(hand, around, out2, pen, grid, flat, holes, s);
    return;
  }
  const list2 = list
    .filter((grid2) => grid2.cos !== grid.cos || grid2.sin !== grid.sin)
    .map((edge) => ({
      grid: fn(edge),
      within: withinOf(edge),
    }));
  list2.forEach((graph, index) =>
    drawPavement4(
      hand,
      around,
      out2,
      pen,
      graph.grid,
      flat,
      holes,
      s,
      graph.within,
      list2.slice(0, index).map((graph) => graph.within),
    ),
  );
  drawPavement4(
    hand,
    around,
    out2,
    pen,
    grid,
    flat,
    holes,
    s,
    null,
    list2.map((graph) => graph.within),
  );
}
function withinOf(edge) {
  const t = (edge.bx - edge.ax) / edge.long;
  const n = (edge.bz - edge.az) / edge.long;
  const fn = (r, i) => [edge.ax + t * r - n * i, edge.az + n * r + t * i];
  let outline = outlineOf8([
    ...fn(-30, -0.5),
    ...fn(edge.long + 30, -0.5),
    ...fn(edge.long + 30, edge.deep),
    ...fn(-30, edge.deep),
  ]);
  if (edge.before) {
    const [t, n, r, a] = edge.before;
    outline = outlineOf6(outline, r, a, t * r + n * a);
  }
  if (edge.after) {
    const [t, n, r, a] = edge.after;
    outline = outlineOf6(outline, -r, -a, -t * r - n * a);
  }
  return outline;
}
function listPavement(e, grid) {
  if (grid.p0 || grid.q0) {
    return [0, 0];
  }
  const x0 = e.tile.x0 + 64;
  const z0 = e.tile.z0 + 64;
  const fn = (e) => Math.round(e / 24) * 24;
  return [fn(outlineOf(grid, x0, z0)) * grid.p, fn(outlineOf2(grid, x0, z0)) * grid.q];
}
function drawPavement2(out, around, pen, r) {
  return (list, a, o) => {
    for (let s = o - 1, c = a; c < o; s = c++) {
      const a = list[2 * s];
      const o = list[2 * s + 1];
      const l = list[2 * c] - a;
      const u = list[2 * c + 1] - o;
      const distance = Math.hypot(l, u);
      if (distance < 0.02) {
        continue;
      }
      const fn = (x, z) => parkWallsOf2(x, around.bare(x, z), z);
      const p = fn((list[2 * c] + a) / 2, (list[2 * c + 1] + o) / 2) || fn(a, o) || fn(list[2 * c], list[2 * c + 1]);
      const distance2 = Math.ceil(distance / (p ? 0.5 : 4));
      const h = (u / distance) * 0.06;
      const g = (-l / distance) * 0.06;
      const _ = Math.min(0.4, 0.06 / distance);
      out
        .surface(pen.surface, pen.wear)
        .tint(...pen.tint)
        .shade(0.7)
        .data(0, 0, 0, 0.5);
      let vertex = -1;
      let vertex2 = -1;
      for (let i = 0; i <= distance2; i++) {
        const i2 = Math.min(1 - _, Math.max(_, i / distance2));
        const s = a + l * i2;
        const c = o + u * i2;
        const bare = around.bare(s, c);
        const x = Math.min(r, around.walk(s, c) - bare) - 0.002;
        const vertex3 = out.vertex(
          s + h,
          bare + x,
          c + g,
          (-u / distance) * 0.3,
          0.954,
          (l / distance) * 0.3,
          (distance * i) / distance2,
          0.2,
        );
        const vertex4 = out.vertex(
          s + h,
          bare - 0.05,
          c + g,
          (-u / distance) * 0.3,
          0.954,
          (l / distance) * 0.3,
          (distance * i) / distance2,
          0,
        );
        const w = distance / distance2 / 2;
        if (
          i &&
          !lookupOf4(s - (l / distance) * w, c - (u / distance) * w) &&
          !(p && fn(s - (l / distance) * w, c - (u / distance) * w))
        ) {
          out.quad(vertex2, vertex4, vertex3, vertex);
        }
        vertex = vertex3;
        vertex2 = vertex4;
      }
    }
  };
}
function drawPavement3(hand, { bare }, out, pen, grid, flat, holes, s) {
  const grid2 = {
    cos: 1,
    sin: 0,
    p: 8,
    q: 8,
    p0: 0,
    q0: 0,
  };
  const [l, u] = listPavement(hand, grid);
  out.surface(pen.surface, pen.wear).shade(1).data(0, 0, 0, 0.5);
  const backend = backendOf(
    hand,
    (e) => e / 8,
    (e, t) => t / 8,
    (inlay) => inlay.what === 'gap',
  );
  doOutline(flat, holes, grid2, (e, t, n) => {
    let list = [n ?? [e, t, e, t + 1, e + 1, t + 1, e + 1, t]];
    for (const inlay of backend.get(e + ',' + t) ?? []) {
      const e = [];
      const outline = inlay.outline.map((e) => e / 8);
      for (const outline2 of list) {
        outlineOf9(outline2, outline, e);
      }
      list = e;
    }
    list.forEach(f);
  });
  function f(list) {
    const count = out.count;
    const count2 = list.length / 2;
    let x = 0;
    let z = 0;
    for (let i = 0; i < list.length; i += 2) {
      x += (list[i] * 8) / count2;
      z += (list[i + 1] * 8) / count2;
    }
    out.surface((pen.surface === 'ground.flags' ? lookupOf6(x, z, 0) : undefined) ?? pen.surface, pen.wear);
    for (let i = 0; i < list.length; i += 2) {
      const x0 = list[i] * 8;
      const z0 = list[i + 1] * 8;
      const d = (pen.units ? 0.9 : 1) - 0.1 * groundSurfacesOf(x0, z0, 40, 23);
      const bare2 = bare(x0 - 2, z0) - bare(x0 + 2, z0);
      const bare3 = bare(x0, z0 - 2) - bare(x0, z0 + 2);
      const m = 1 / Math.hypot(bare2, 4, bare3);
      out
        .tint(pen.tint[0] * d, pen.tint[1] * d, pen.tint[2] * d)
        .vertex(
          x0,
          bare(x0, z0) + s,
          z0,
          bare2 * m,
          4 * m,
          bare3 * m,
          outlineOf(grid, x0, z0) * grid.p - l,
          outlineOf2(grid, x0, z0) * grid.q - u,
        );
    }
    for (let i = 4; i < list.length; i += 2) {
      out.triangle(count, count + i / 2 - 1, count + i / 2);
    }
  }
}
function drawPavement4(hand, around, out, pen, grid, flat, holes, s, within, list) {
  const bare = around.bare;
  const [d, f] = listPavement(hand, grid);
  const backend = backendOf(
    hand,
    (x0, z0) => outlineOf(grid, x0, z0),
    (x0, z0) => outlineOf2(grid, x0, z0),
    () => true,
    pen.bond ? 0.5 : 0,
  );
  const list2 = [0, 0, 0, 0];
  const fn = (list) =>
    list.map((e, index, list) =>
      index & 1 ? outlineOf2(grid, list[index - 1], list[index]) : outlineOf(grid, list[index], list[index + 1]),
    );
  const within2 = within && fn(within);
  const list3 = list.map(fn);
  doOutline(flat, holes, grid, (e, a, o) => {
    const c = outlineOf5(grid, a);
    let list = [o ?? [e - c, a, e - c, a + 1, e - c + 1, a + 1, e - c + 1, a]];
    let h = o;
    if (within2 || list3.length) {
      if (within2) {
        list = list.map((outline) => outlineOf9(outline, within2, [])).filter((list) => list.length);
      }
      for (const outline of list3) {
        const t = [];
        for (const outline2 of list) {
          outlineOf9(outline2, outline, t);
        }
        list = t;
      }
      if (!list.length) {
        return;
      }
      h = list[0];
    }
    for (let i = 0; i < 4; i++) {
      const n = e - c + (i & 1);
      const r = a + (i >> 1);
      list2[i] = bare(outlineOf3(grid, n, r), outlineOf4(grid, n, r)) + s;
    }
    const [v, y, b, x] = list2;
    let S = (y + x - v - b) / (2 * pen.p);
    let C = (b + x - v - y) / (2 * pen.q);
    const w = hashCell(e, a, 3);
    const x2 = outlineOf3(grid, e - c + 0.5, a + 0.5);
    const z = outlineOf4(grid, e - c + 0.5, a + 0.5);
    let D = 0.5;
    if (pen.units) {
      S += (hashCell(e, a, 7) - 0.5) * 0.016;
      C += (hashCell(e, a, 9) - 0.5) * 0.016;
      const t = hashCell(Math.floor(e / 2), Math.floor(a / 3), 21);
      const i = groundSurfacesOf(x2, z, 40, 23);
      const o = t < 0.02 + 0.04 * i || w < 0.012;
      let s = 0.9 + 0.07 * (w - 0.5) - 0.1 * i + 0.03 * (hashCell(e, a, 13) - 0.5);
      let c = 0.02 * (hashCell(e, a, 15) - 0.5);
      let l = pen.wear + 0.35 * (i - 0.4) + 0.2 * (hashCell(e, a, 17) - 0.5);
      if (o) {
        const t = hashCell(Math.floor(e / 2), Math.floor(a / 3), 25);
        s = t < 0.6 ? 0.97 : 0.74;
        c = t < 0.3 ? 0.015 : -0.008;
        l = 0.15;
        D = 0.1 + 0.8 * t;
      }
      const u = pen.surface === 'ground.flags' ? lookupOf6(x2, z, hashCell(e, a, 31)) : undefined;
      if (u === 'ground.hex') {
        const e = 0.97 - 0.1 * i;
        S = (y + x - v - b) / (2 * pen.p);
        C = (b + x - v - y) / (2 * pen.q);
        out.surface(u, 0.35 + 0.2 * i).tint(226 * e, 222 * e, 216 * e);
      } else if (u) {
        const t = hashCell(e, a, 33);
        const r = u === 'ground.granite';
        const o = (r ? 0.98 + 0.1 * hashCell(e, a, 35) : 0.8 + 0.3 * hashCell(e, a, 35)) - 0.08 * i;
        const s = r ? 0.016 * (t - 0.5) : t > 0.82 ? 0.1 : t < 0.3 ? -0.05 : 0;
        D = hashCell(e, a, 37);
        out.surface(u, 0.3 + 0.25 * i).tint(232 * o * (1 + s), 230 * o, 230 * o * (1 - s));
      } else {
        out
          .surface(pen.surface, Math.max(0.08, Math.min(0.9, l)))
          .tint(pen.tint[0] * s * (1 + c), pen.tint[1] * s, pen.tint[2] * s * (1 - c));
      }
    } else {
      const e = groundSurfacesOf(x2, z, 40, 23);
      out
        .surface(pen.surface, pen.wear)
        .tint(pen.tint[0] * (1 - 0.1 * e), pen.tint[1] * (1 - 0.1 * e), pen.tint[2] * (1 - 0.1 * e));
    }
    out.shade(1).data(0, 0, 0, D);
    let nx = -S * grid.cos + C * grid.sin;
    let nz = -S * grid.sin - C * grid.cos;
    const ny = 1 / Math.hypot(nx, 1, nz);
    nx *= ny;
    nz *= ny;
    const fn = (t, r) => {
      const o = t - e + c;
      const s = r - a;
      return out.vertex(
        outlineOf3(grid, t, r),
        (v * (1 - o) + y * o) * (1 - s) + (b * (1 - o) + x * o) * s,
        outlineOf4(grid, t, r),
        nx,
        ny,
        nz,
        t * grid.p - d,
        r * grid.q - f,
      );
    };
    const fn2 = (t) => {
      const list = h || c || pen.bond || backend.has(e + ',' + a) ? listOutline(t, pen.p) : t;
      const count = out.count;
      for (let i = 0; i < list.length; i += 2) {
        fn(list[i], list[i + 1]);
      }
      for (let i = 4; i < list.length; i += 2) {
        out.triangle(count, count + i / 2 - 1, count + i / 2);
      }
    };
    const uRLSearchParam = backend.get(e + ',' + a);
    if (!uRLSearchParam) {
      list.forEach(fn2);
      return;
    }
    let te = list;
    const list4 = [];
    for (const inlay of uRLSearchParam) {
      const t = [];
      const outline = inlay.outline.map((e, index, list) =>
        index & 1 ? outlineOf2(grid, list[index - 1], list[index]) : outlineOf(grid, list[index], list[index + 1]),
      );
      for (const outline2 of te) {
        const list = outlineOf9(outline2, outline, t);
        if (list.length && outlineOf7(list) > 0.00001) {
          list4.push([inlay, list]);
        }
      }
      te = t;
    }
    for (const e of te) {
      fn2(e);
    }
    for (const [inlay, list] of list4) {
      const a = list.map((e, index, list) =>
        index & 1 ? outlineOf4(grid, list[index - 1], list[index]) : outlineOf3(grid, list[index], list[index + 1]),
      );
      if (inlay.what === 'ramp') {
        doPavement2(around, out, inlay, a, s);
      } else if (inlay.what === 'pit') {
        doPavement3(around, out, a);
      }
    }
  });
}
function doPavement2(around, pen, inlay, r, i) {
  const fz = -inlay.fz;
  const fx = inlay.fx;
  const s = inlay.x * fz + inlay.z * fx;
  const c = -(inlay.x * inlay.fx + inlay.z * inlay.fz);
  const fn = (e) => [fz, fx, s + e];
  const fn2 = (e) => [-inlay.fx, -inlay.fz, c + e];
  const deep2 = deep / groundHeightNumber2;
  const fn3 = (e) => [-inlay.fx - e * deep2 * fz, -inlay.fz - e * deep2 * fx, c - e * deep2 * (s + e * inlay.half)];
  let list = [r];
  for (const [e, t, r] of [fn(inlay.half), fn(-inlay.half), fn3(1), fn3(-1), fn2(0), fn2(pavementNumber), fn2(0.78)]) {
    list = list.flatMap((outline) =>
      [outlineOf6(outline, e, t, r), outlineOf6(outline, -e, -t, -r)].filter(
        (list) => list.length && outlineOf7(list) > 0.00001,
      ),
    );
  }
  if (inlay.meets) {
    for (const [e, t, n] of [fn, fn2].flatMap((fn) => {
      const list = [];
      for (let n = -2.25; n < 2.3; n += 0.45) {
        list.push(fn(n));
      }
      return list;
    })) {
      list = list.flatMap((outline) =>
        [outlineOf6(outline, e, t, n), outlineOf6(outline, -e, -t, -n)].filter(
          (list) => list.length && outlineOf7(list) > 0.00001,
        ),
      );
    }
  }
  const m = 0.94 + 0.06 * hashCell(Math.round(inlay.x * 10), Math.round(inlay.z * 10), 31);
  const h = hashCell(Math.round(inlay.x / 60), Math.round(inlay.z / 60), 33);
  for (const r of list) {
    const list = listOutline(r, 1);
    let u = 0;
    let d = 0;
    for (let i = 0; i < list.length; i += 2) {
      u += (2 * list[i]) / list.length;
      d += (2 * list[i + 1]) / list.length;
    }
    const f = u * fz + d * fx - s;
    const p = -(u * inlay.fx + d * inlay.fz) - c;
    const g = Math.abs(f) < inlay.half && p > pavementNumber && p < 0.78;
    const list2 = [];
    for (let i2 = 0; i2 < list.length; i2 += 2) {
      list2.push(around.walk(list[i2], list[i2 + 1]) + i - y);
    }
    let v = 0;
    let y2 = 0;
    let b = 0;
    for (let i = 2; i < list2.length; i++) {
      const t = list[2 * i - 2] - list[0];
      const n = list2[i - 1] - list2[0];
      const r = list[2 * i - 1] - list[1];
      const i2 = list[2 * i] - list[0];
      const a = list2[i] - list2[0];
      const o = list[2 * i + 1] - list[1];
      v += n * o - r * a;
      y2 += r * i2 - t * o;
      b += t * a - n * i2;
    }
    const x = 1 / (Math.hypot(v, y2, b) || 1);
    if (g) {
      if (h < 0.3) {
        pen.surface('ground.tactile', 0.5).tint(134, 76, 62);
      } else if (h < 0.5) {
        pen.surface('ground.tactile', 0.5).tint(104, 104, 102);
      } else {
        pen.surface('ground.tactile', 0.5).tint(206, 168, 70);
      }
    } else {
      pen.surface('ground.concrete', 0.3).tint(232 * m, 231 * m, 228 * m);
    }
    pen.shade(1).data(0, 0, 0, 0.35);
    const count = pen.count;
    for (let i = 0; i < list2.length; i++) {
      pen.vertex(
        list[2 * i],
        list2[i],
        list[2 * i + 1],
        v * x,
        y2 * x,
        b * x,
        list[2 * i] * fz + list[2 * i + 1] * fx - s,
        -(list[2 * i] * inlay.fx + list[2 * i + 1] * inlay.fz) - c - pavementNumber,
      );
    }
    for (let i = 2; i < list2.length; i++) {
      pen.triangle(count, count + i - 1, count + i);
    }
  }
}
function doPavement3(around, pen, list) {
  pen.surface('ground.dirt', 0.4).tint(214, 208, 200).shade(0.85).data(0, 0, 0, 0.5);
  const count = pen.count;
  for (let i = 0; i < list.length; i += 2) {
    pen.vertex(
      list[i],
      around.walk(list[i], list[i + 1]) - pavementNumber2,
      list[i + 1],
      0,
      1,
      0,
      list[i],
      list[i + 1],
    );
  }
  for (let i = 4; i < list.length; i += 2) {
    pen.triangle(count, count + i / 2 - 1, count + i / 2);
  }
}
function drawPavement5(hand, out, inlay) {
  const r = hashCell(Math.round(inlay.x * 10), Math.round(inlay.z * 10), 41) < 0.55;
  const i = r ? 0.1 : 0.012;
  const a = r ? 0.012 : 0.03;
  const outline = inlay.outline;
  const count = outline.length / 2;
  const tile = hand.tile;
  for (let i2 = 0; i2 < count; i2++) {
    const n = (i2 + 1) % count;
    const outline2 = outline[2 * i2];
    const outline3 = outline[2 * i2 + 1];
    const outline4 = outline[2 * n];
    const outline5 = outline[2 * n + 1];
    const distance = Math.hypot(outline4 - outline2, outline5 - outline3);
    const m = (outline4 - outline2) / distance;
    const h = (outline5 - outline3) / distance;
    const g = h;
    const _ = -m;
    const ground = tile.ground(outline2, outline3) + y;
    const ground2 = tile.ground(outline4, outline5) + y;
    out
      .surface(r ? 'stone.granite' : 'iron.worn', 0.5)
      .tint(r ? 205 : 235, r ? 202 : 222, r ? 198 : 212)
      .data(0, 0, 0, 0.5);
    const fn = (e, n, r, i, nx, ny, nz, c, d) => {
      const fn = (e, n, r, i) => {
        const u = e ? distance - n : n;
        out.shade(i);
        return out.vertex(
          outline2 + m * u + g * n,
          (e ? ground2 : ground) + r,
          outline3 + h * u + _ * n,
          nx,
          ny,
          nz,
          u,
          n + r,
        );
      };
      out.quad(fn(0, e, n, c), fn(1, e, n, c), fn(1, r, i, d), fn(0, r, i, d));
    };
    fn(0, -0.01, 0, a, -g, 0, -_, 0.8, 1);
    fn(0, a, i, a, 0, 1, 0, 1, 1);
    fn(i, a, i, -0.035 - 0.02, g, 0, _, 1, 0.5);
  }
}
