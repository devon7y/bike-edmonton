// @ts-nocheck

import { blockersNumber2 } from './blockers.ts';

export const planNumber = 1024;
const planNumber2 = 1000000000;
const planList = [0.14, 0.135, 0.13];
const planList2 = [0.14, 0.135, 0.125];
const changed = [];
export function makePlan(cell, n, n2) {
  const fn = () => new Float32Array(n * n);
  return {
    x0: 0,
    z0: 0,
    cell,
    n,
    ground: fn(),
    top: fn(),
    block: new Int32Array(n * n),
    wall: [],
    cover: new Float32Array(n2 ? n * n * 3 : 0),
    under: fn(),
    over: fn(),
    leafy: new Uint8Array(n * n),
    shade: fn(),
  };
}
function doPlan(plan, point, xz, ring, ring2, fn) {
  const { x0, z0, cell, n } = plan;
  const point2 = point[ring];
  const point3 = point[ring2];
  let f = Infinity;
  let p = -1 / 0;
  let m = Infinity;
  let h = -1 / 0;
  for (let point = point2; point < point3; point++) {
    const t = xz[2 * point];
    const r = xz[2 * point + 1];
    if (t < f) {
      f = t;
    }
    if (t > p) {
      p = t;
    }
    if (r < m) {
      m = r;
    }
    if (r > h) {
      h = r;
    }
  }
  if (p < x0 || h < z0 || f > x0 + n * cell || m > z0 + n * cell) {
    return;
  }
  const g = Math.max(0, Math.ceil((m - z0) / cell - 0.5));
  const _ = Math.min(n - 1, Math.floor((h - z0) / cell - 0.5));
  for (let e = g; e <= _; e++) {
    const z0_2 = z0 + (e + 0.5) * cell;
    changed.length = 0;
    for (let ring3 = ring; ring3 < ring2; ring3++) {
      for (let r = point[ring3 + 1] - 1, point2 = point[ring3]; point2 < point[ring3 + 1]; r = point2++) {
        const e = xz[2 * r + 1];
        const t = xz[2 * point2 + 1];
        if (e > z0_2 != t > z0_2) {
          changed.push(xz[2 * r] + ((xz[2 * point2] - xz[2 * r]) * (z0_2 - e)) / (t - e));
        }
      }
    }
    changed.sort((a, b) => a - b);
    for (let i = 0; i + 1 < changed.length; i += 2) {
      const n2 = Math.min(n - 1, Math.ceil((changed[i + 1] - x0) / cell - 0.5) - 1);
      for (let r = Math.max(0, Math.ceil((changed[i] - x0) / cell - 0.5)); r <= n2; r++) {
        fn(e * n + r);
      }
    }
  }
}
function doPlan2(plan, roofs) {
  const { x0, z0, cell, n, under, over } = plan;
  for (let i = 0; i < roofs.length; i += 7) {
    const roof = roofs[i];
    const roof2 = roofs[i + 1];
    const roof3 = roofs[i + 2];
    const roof4 = roofs[i + 3];
    const roof5 = Math.max(roofs[i + 4], cell * 0.5);
    const roof6 = roof3 - roof;
    const roof7 = roof4 - roof2;
    const g = roof6 * roof6 + roof7 * roof7 || 1;
    const _ = Math.max(0, Math.floor((Math.min(roof, roof3) - roof5 - x0) / cell));
    const v = Math.min(n - 1, Math.floor((Math.max(roof, roof3) + roof5 - x0) / cell));
    const y = Math.max(0, Math.floor((Math.min(roof2, roof4) - roof5 - z0) / cell));
    const b = Math.min(n - 1, Math.floor((Math.max(roof2, roof4) + roof5 - z0) / cell));
    for (let d = y; d <= b; d++) {
      for (let f = _; f <= v; f++) {
        const _ = x0 + (f + 0.5) * cell - roof;
        const v = z0 + (d + 0.5) * cell - roof2;
        const y = Math.min(1, Math.max(0, (_ * roof6 + v * roof7) / g));
        if (Math.hypot(_ - y * roof6, v - y * roof7) > roof5) {
          continue;
        }
        const b = d * n + f;
        if (!(plan.block[b] || roofs[i + 5] < plan.ground[b] + 2)) {
          under[b] = Math.min(under[b], roofs[i + 5]);
          over[b] = Math.max(over[b], roofs[i + 6]);
        }
      }
    }
  }
}
function doPlan3(plan, crowns) {
  const { x0, z0, cell, n, ground, block, under, over, leafy } = plan;
  for (let i = 0; i < crowns.length; i += 5) {
    const d = (crowns[i] - x0) / cell - 0.5;
    const f = (crowns[i + 1] - z0) / cell - 0.5;
    const crown = Math.max(0.8, crowns[i + 2] / cell);
    for (let n2 = Math.max(0, Math.ceil(f - crown)); n2 <= Math.min(n - 1, f + crown); n2++) {
      for (let r = Math.max(0, Math.ceil(d - crown)); r <= Math.min(n - 1, d + crown); r++) {
        const i2 = n2 * n + r;
        if (!(Math.hypot(r - d, n2 - f) > crown || block[i2] || (under[i2] < planNumber2 && !leafy[i2]))) {
          leafy[i2] = 1;
          under[i2] = Math.min(under[i2], ground[i2] + crowns[i + 3]);
          over[i2] = Math.max(over[i2], ground[i2] + crowns[i + 4]);
        }
      }
    }
  }
}
export function doPlan4(plan, x0, z0, fn, ways) {
  const { cell, n, ground, top, block, cover, under, over } = plan;
  const p = cover.length > 0;
  plan.x0 = x0;
  plan.z0 = z0;
  for (let i = 0; i < n; i++) {
    for (let i2 = 0; i2 < n; i2++) {
      const x0_2 = x0 + (i2 + 0.5) * cell;
      const z0_2 = z0 + (i + 0.5) * cell;
      const x0_3 = Math.floor(x0_2 / planNumber);
      const z0_3 = Math.floor(z0_2 / planNumber);
      const h = fn(x0_3, z0_3);
      const g = i * n + i2;
      let _ = 0;
      if (h) {
        const e = (x0_2 - x0_3 * planNumber) / 8;
        const t = (z0_2 - z0_3 * planNumber) / 8;
        const n = Math.min(blockersNumber2 - 2, e | 0);
        const r = Math.min(blockersNumber2 - 2, t | 0);
        const i = e - n;
        const a = t - r;
        const o = r * blockersNumber2 + n;
        const terrain = h.terrain;
        _ =
          (terrain[o] * (1 - i) + terrain[o + 1] * i) * (1 - a) +
          (terrain[o + blockersNumber2] * (1 - i) + terrain[o + blockersNumber2 + 1] * i) * a;
      }
      ground[g] = top[g] = _;
      if (p) {
        for (let i = 0; i < 3; i++) {
          cover[3 * g + i] = planList2[i];
        }
      }
    }
  }
  block.fill(0);
  under.fill(planNumber2);
  over.fill(-1000000000);
  plan.wall.length = 0;
  const list = [];
  for (let e = Math.floor((z0 - 60) / planNumber); e <= Math.floor((z0 + n * cell + 60) / planNumber); e++) {
    for (let n2 = Math.floor((x0 - 60) / planNumber); n2 <= Math.floor((x0 + n * cell + 60) / planNumber); n2++) {
      const t = fn(n2, e);
      if (t) {
        list.push(t);
      }
    }
  }
  if (p) {
    for (const t of list) {
      for (let i = 0; i + 1 < t.patchRing.length; i++) {
        const patchColour = t.patchColour[3 * i];
        const patchColour2 = t.patchColour[3 * i + 1];
        const patchColour3 = t.patchColour[3 * i + 2];
        doPlan(plan, t.patchPoint, t.patchXZ, t.patchRing[i], t.patchRing[i + 1], (e) => {
          cover[3 * e] = patchColour;
          cover[3 * e + 1] = patchColour2;
          cover[3 * e + 2] = patchColour3;
        });
      }
    }
  }
  for (const t of list) {
    for (let i = 0; i < t.high.length; i++) {
      const high = t.high[i];
      const low = t.low[i];
      if (low > -1000) {
        doPlan(plan, t.point, t.xz, t.ring[i], t.ring[i + 1], (e) => {
          under[e] = Math.min(under[e], low);
          over[e] = Math.max(over[e], high);
        });
        continue;
      }
      plan.wall.push(t.colour[3 * i], t.colour[3 * i + 1], t.colour[3 * i + 2]);
      const count = plan.wall.length / 3;
      doPlan(plan, t.point, t.xz, t.ring[i], t.ring[i + 1], (e) => {
        if (!(high <= top[e] && block[e]) && ((top[e] = Math.max(high, ground[e] + 2)), (block[e] = count), p)) {
          for (let i = 0; i < 3; i++) {
            cover[3 * e + i] = planList[i];
          }
        }
      });
    }
  }
  for (let i = 0; i < n * n; i++) {
    if (block[i] && over[i] > -1000 && under[i] < top[i] + 3) {
      top[i] = Math.max(top[i], over[i]);
      under[i] = planNumber2;
      over[i] = -1000000000;
    }
  }
  doPlan2(plan, ways);
  for (const t of list) {
    doPlan2(plan, t.roofs);
  }
  plan.leafy.fill(0);
  if (p) {
    for (const tree of list) {
      doPlan3(plan, tree.crowns);
    }
  }
}
export function doPlan5(plan, dir, fn) {
  const { n, cell, top, over, leafy, shade, ground, x0, z0 } = plan;
  const distance = Math.hypot(dir[0], dir[2]);
  if (dir[1] <= 0.02) {
    shade.fill(5000);
    return;
  }
  if (distance < 0.001) {
    shade.set(ground);
    return;
  }
  const p = dir[0] / distance;
  const m = dir[2] / distance;
  const h = Math.abs(m) >= Math.abs(p);
  const g = h ? m : p;
  const _ = (h ? p : m) / Math.abs(g);
  const v = ((dir[1] / distance) * cell) / Math.abs(g);
  const y = g > 0 ? 1 : -1;
  const b = Math.floor(_);
  const x = _ - b;
  const fn2 = h ? (e, t) => e * n + t : (e, t) => t * n + e;
  const fn3 = (e) => Math.max(top[e], over[e] > -1000 && !leafy[e] ? over[e] : -10000, shade[e]);
  for (let i = 0; i < n; i++) {
    const t = y > 0 ? n - 1 - i : i;
    const a = t + y;
    for (let i2 = 0; i2 < n; i2++) {
      const s = fn2(t, i2);
      const f = i2 + b;
      const p = f + 1;
      if (i === 0 || f < 0 || p >= n) {
        const x0_2 = x0 + ((s % n) + 0.5) * cell;
        const z0_2 = z0 + (Math.floor(s / n) + 0.5) * cell;
        shade[s] = fn ? fn(x0_2, z0_2) : ground[s] - 1;
      } else {
        shade[s] = fn3(fn2(a, f)) * (1 - x) + fn3(fn2(a, p)) * x - v;
      }
    }
  }
}
