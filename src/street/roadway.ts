// @ts-nocheck
import { edmonton } from '../cities/edmonton.ts';
import { Ground, Paving } from '../world/schema.ts';
import { surfaceOf } from './ground-height.ts';
import { doOutline, listOutline, outlineOf10, outlineOf6, outlineOf7, outlineOf9 } from './outline.ts';
import { backendOf, listGround, makeGround2 } from './ground.ts';
import { groundSurfacesOf } from './ground-surfaces.ts';

const promise = new Set([
  Paving.Setts,
  Paving.Brick,
  Paving.HexBlock,
  Paving.Flags,
  Paving.Granite,
  Paving.Bluestone,
  Paving.Timber,
]);
const weathered = edmonton.roads;
const roadwayOf = (roadway, surface) => {
  if (surface === Paving.Flags || surface === Paving.Granite) return 'ground.granite';
  const found = surfaceOf(roadway, surface);
  return weathered && found === 'ground.asphalt' ? weathered : found;
};
const promise2 = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Parking, Ground.Rail]);
export function drawRoadway(hand, out) {
  const { tile } = hand;
  const { areas, areaRings, areaPoints } = tile.data.t;
  const pen = out.pen('solid', {
    shadow: 'none',
  });
  const p = out.lod ? 4 : 2;
  const grid = {
    cos: 1,
    sin: 0,
    p,
    q: p,
    p0: 0,
    q0: 0,
  };
  const backend = backendOf(
    hand,
    (e) => e / p,
    (e, t) => t / p,
    (inlay) => inlay.what === 'gap',
  );
  const byKey = new Map();
  for (let i = 0; i < areas.rows; i++) {
    if (!promise2.has(areas.kind[i]) || areas.layer[i]) {
      continue;
    }
    const d = promise.has(areas.surface[i]);
    const edge = d ? listGround(hand, i, 1)[0] : undefined;
    const angle = edge
      ? Math.atan2(edge.bz - edge.az, edge.bx - edge.ax)
      : d
        ? outlineOf10(areaPoints.xz, areaRings.point, areas.ring[i], areas.ring[i + 1], 2)
        : 0;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const level = hand.level(i);
    const fn = makeRoadway(pen, hand, level, areas.kind[i], areas.surface[i], cos, sin, edge);
    const v = roadwayOf(areas.kind[i], areas.surface[i]) + angle + (level === hand.open ? '' : '-');
    let y = byKey.get(v);
    if (!y) {
      byKey.set(v, (y = new Map()));
    }
    const table = y;
    const { flat, holes } = makeGround2(tile, i);
    if (!flat.length) {
      continue;
    }
    const list = [0, 0, 0, 0];
    doOutline(flat, holes, grid, (e, t, r) => {
      const i = e * p;
      const a = t * p;
      for (let i2 = 0; i2 < 4; i2++) {
        list[i2] = level.road(i + (i2 & 1) * p, a + (i2 >> 1) * p);
      }
      const fn2 = (r, i, a = i - t < r - e) => {
        const o = r - e;
        const c = i - t;
        const l = r * p;
        const u = i * p;
        const d = Math.round((l - tile.x0) * 10000) * 1310720 + Math.round((u - tile.z0) * 10000);
        const f = table.get(d);
        if (f !== undefined) {
          return f;
        }
        const [p2, m, h, g] = list;
        const v = a ? p2 + (m - p2) * o + (g - m) * c : p2 + (h - p2) * c + (g - h) * o;
        const y = fn(l, v, u);
        table.set(d, y);
        return y;
      };
      const fn3 = (list, t) => {
        if (list.length < 6) {
          return;
        }
        const list2 = listOutline(list, p);
        const r = fn2(list2[0], list2[1], t);
        let i = fn2(list2[2], list2[3], t);
        for (let i2 = 4; i2 < list2.length; i2 += 2) {
          const a = fn2(list2[i2], list2[i2 + 1], t);
          if (r !== i && i !== a && a !== r) {
            pen.triangle(r, i, a);
          }
          i = a;
        }
      };
      const fn4 = (outline) => {
        fn3(outlineOf6(outline, 1, -1, e - t), true);
        fn3(outlineOf6(outline, -1, 1, t - e), false);
      };
      const f = backend.get(e + ',' + t);
      if (!r && !f) {
        const n = fn2(e, t);
        const r = fn2(e, t + 1);
        const i = fn2(e + 1, t + 1);
        const a = fn2(e + 1, t);
        pen.triangle(n, r, i);
        pen.triangle(n, i, a);
        return;
      }
      let p2 = [r ?? [e, t, e, t + 1, e + 1, t + 1, e + 1, t]];
      for (const inlay of f ?? []) {
        const t = [];
        const outline = inlay.outline.map((e) => e / p);
        for (const outline2 of p2) {
          outlineOf9(outline2, outline, t);
        }
        p2 = t;
      }
      for (const e of p2) {
        if (outlineOf7(e) > 0.000001) {
          fn4(e);
        }
      }
    });
    doRoadway(pen, hand, level, fn, flat, holes);
  }
}
function doRoadway(pen, ground, level, fn, flat, holes) {
  const { x0, z0, size } = ground.tile;
  const fn2 = (e, t) => Math.abs(e - t) < 0.015;
  for (let i = 0; i <= holes.length; i++) {
    const hole = i ? holes[i - 1] : 0;
    const hole2 = i < holes.length ? holes[i] : flat.length / 2;
    for (let hole3 = hole2 - 1, hole4 = hole; hole4 < hole2; hole3 = hole4++) {
      const flat2 = flat[2 * hole3];
      const flat3 = flat[2 * hole3 + 1];
      const flat4 = flat[2 * hole4];
      const flat5 = flat[2 * hole4 + 1];
      const m = fn2(flat2, x0) && fn2(flat4, x0) ? 0.02 : fn2(flat2, x0 + size) && fn2(flat4, x0 + size) ? -0.02 : 0;
      const h = fn2(flat3, z0) && fn2(flat5, z0) ? 0.02 : fn2(flat3, z0 + size) && fn2(flat5, z0 + size) ? -0.02 : 0;
      if (!m && !h) {
        continue;
      }
      const g = Math.ceil(Math.hypot(flat4 - flat2, flat5 - flat3) / 2);
      let d = -1;
      let a = -1;
      for (let i = 0; i <= g; i++) {
        const flat = flat2 + ((flat4 - flat2) * i) / g;
        const flat6 = flat3 + ((flat5 - flat3) * i) / g;
        const road = level.road(flat, flat6);
        const c = fn(flat + m, road - 0.002, flat6 + h);
        const b = fn(flat, road - 0.08, flat6);
        if (i) {
          pen.quad(a, b, c, d);
        }
        d = c;
        a = b;
      }
    }
  }
}
function makeRoadway(pen, ground, { road }, plaza, surface, cos, sin, edge) {
  const c = roadwayOf(plaza, surface);
  const { tile } = ground;
  const u = c === 'ground.asphalt' || c === 'ground.asphaltOld';
  const ax = edge ? edge.ax : tile.x0 + 64;
  const az = edge ? edge.az : tile.z0 + 64;
  const p = Math.round((az * cos - ax * sin) / 64) * 64;
  const m = Math.round((ax * cos + az * sin) / 64) * 64;
  const h = u ? 0.05 : 0.16;
  return (x, y, z) => {
    const s = groundSurfacesOf(x, z, 70, 11);
    const l = road(x - 1, z) - road(x + 1, z) + (groundSurfacesOf(x, z, 2.6, 71) - 0.5) * h;
    const d = road(x, z - 1) - road(x, z + 1) + (groundSurfacesOf(x, z, 2.6, 73) - 0.5) * h;
    const f = 1 / Math.hypot(l, 2, d);
    const red = u ? 205 + 45 * s : 222 + 26 * s;
    pen
      .surface(c, 0.55 - 0.3 * s)
      .tint(
        ...(weathered && u ? [222 + 33 * s, 216 + 32 * s, 206 + 30 * s] : [red, red * 0.998, red * (1.004 - 0.02 * s)]),
      )
      .shade(1)
      .data(0, 0, 0, 0.5);
    return pen.vertex(x, y, z, l * f, 2 * f, d * f, z * cos - x * sin - p, x * cos + z * sin - m);
  };
}
