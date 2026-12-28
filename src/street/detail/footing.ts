// @ts-nocheck
import { Ground, Paving } from '../../world/schema.ts';
import { groundHeight } from '../ground-height.ts';
import { markOf } from '../marks.ts';
import { outlineOf6, outlineOf8 } from '../outline.ts';
import { makeGround } from '../ground.ts';
import { groundSurfacesOf, hashCell } from '../ground-surfaces.ts';
import { Kerbs } from './kerbs.ts';

export enum Footing {
  Nothing = 0,
  Road = 1,
  Stone = 2,
  Walk = 3,
  Path = 4,
  Soft = 5,
}
const promise = new Set([Ground.Roadway, Ground.BusLane, Ground.BikeLane, Ground.Parking]);
const promise2 = new Set([Ground.Pavement, Ground.Plaza, Ground.Refuge, Ground.Median]);
const promise3 = new Set([Ground.Park, Ground.Lawn, Ground.Bed]);
const promise4 = new Set([Paving.Setts, Paving.Brick, Paving.HexBlock]);
const footingList = [0, 0, 1, 1];
const footingList2 = [255, 255, 255];
const footingNumber = 0.003;
const footingNumber2 = 0.015;
const footingNumber3 = 2;
export class Bus {
  kerbs;
  ground;
  lod;
  tile;
  pen;
  bend;
  lift;
  holes;
  kept;
  constructor(tile, kit) {
    this.tile = tile;
    this.lod = kit.lod;
    this.kerbs = new Kerbs(tile);
    this.ground = makeGround(tile);
    this.pen = kit.pen('decal', {
      shadow: 'none',
    });
    this.bend = kit.lod ? 4 : 2;
    this.lift = kit.lod ? footingNumber2 : footingNumber;
    this.holes = this.ground.inlays;
    this.kept = 1.1;
  }
  on(ax, az) {
    const n = groundHeight(this.tile.data, ax, az);
    if (n < 0) {
      return 0;
    }
    const { kind, surface, cut } = this.tile.data.t.areas;
    if (cut?.[n]) {
      return 0;
    }
    const o = kind[n];
    const surface2 = surface[n];
    return promise.has(o)
      ? promise4.has(surface2)
        ? 2
        : 1
      : promise2.has(o)
        ? 3
        : o === Ground.Path
          ? 4
          : promise3.has(o)
            ? 5
            : 0;
  }
  fits(e, t, n, r, i, a, o) {
    for (let s = -1; s <= 1; s++) {
      for (let c = -1; c <= 1; c++) {
        const l = (c * i) / 2;
        const u = (s * a) / 2;
        if (this.on(e - r * l + n * u, t + n * l + r * u) !== o) {
          return false;
        }
      }
    }
    return o === 1 || o === 2 || this.clear(e, t, Math.max(i, a) / 2);
  }
  clear(e, t, n) {
    for (const hole of this.holes) {
      if (hole.what === 'gap') {
        for (let i = 0; i < hole.outline.length; i += 2) {
          if (Math.hypot(hole.outline[i] - e, hole.outline[i + 1] - t) < n + 1) {
            return false;
          }
        }
        continue;
      }
      const i = e - hole.x;
      const a = t - hole.z;
      const o = i * hole.fx + a * hole.fz;
      const s = a * hole.fx - i * hole.fz;
      if (Math.abs(s) < hole.half + n && o < 0.6 + n && o > -hole.deep - n) {
        return false;
      }
    }
    return true;
  }
  y(e, t, n) {
    const open = this.ground.open;
    if (n) {
      return open.walk(e, t);
    }
    if (!this.lod) {
      return open.road(e, t);
    }
    const i = Math.floor(e / this.bend);
    const a = Math.floor(t / this.bend);
    const o = e / this.bend - i;
    const s = t / this.bend - a;
    const corner = this.corner(i, a);
    const corner2 = this.corner(i + 1, a + 1);
    if (s < o) {
      const corner3 = this.corner(i + 1, a);
      return corner + (corner3 - corner) * o + (corner2 - corner3) * s;
    }
    const corner3 = this.corner(i, a + 1);
    return corner + (corner3 - corner) * s + (corner2 - corner3) * o;
  }
  corners = new Map();
  corner(e, t) {
    const n = e * 65536 + t;
    const corner = this.corners.get(n);
    if (corner !== undefined) {
      return corner;
    }
    const road = this.ground.open.road(e * this.bend, t * this.bend);
    this.corners.set(n, road);
    return road;
  }
  rough(x, z) {
    return Math.min(1, this.kept * (0.65 * groundSurfacesOf(x, z, 110, 41) + 0.35 * groundSurfacesOf(x, z, 31, 43)));
  }
  each(e, t, fn) {
    const { x0, z0, size } = this.tile;
    const o = Math.ceil(x0 / e - 1);
    const s = Math.ceil(z0 / e - 1);
    const c = (x0 + size) / e;
    const l = (z0 + size) / e;
    for (let u = s; u <= l; u++) {
      for (let s = o; s <= c; s++) {
        const o = (s + hashCell(s, u, t)) * e;
        const c = (u + hashCell(s, u, t + 1)) * e;
        if (!(o < x0 || c < z0 || o >= x0 + size || c >= z0 + size)) {
          fn(o, c, this.tile.random((hashCell(s, u, t + 2) * 4294967296) >>> 0));
        }
      }
    }
  }
  mark(e, t, n, r, i, a, o, s, walker = {}) {
    if (this.lod && Math.max(a, o) < footingNumber3) {
      return;
    }
    const l = (-i * a) / 2;
    const u = (r * a) / 2;
    const d = (r * o) / 2;
    const f = (i * o) / 2;
    const [p, m, h, g] = walker.part ?? footingList;
    this.dress(e, walker);
    this.flat(
      [t - l - d, n - u - f, t + l - d, n + u - f, t + l + d, n + u + f, t - l + d, n - u + f],
      s,
      walker.lift ?? 0,
      (e, s) => {
        const c = e - t;
        const l = s - n;
        const u = (-c * i + l * r) / a + 0.5;
        const d = (c * r + l * i) / o + 0.5;
        return [p + (h - p) * u, m + (g - m) * d];
      },
      walker.mottle
        ? (x, z) => {
            const strength = walker.strength ?? 1;
            const i = 0.5 * groundSurfacesOf(x, z, 1.9, 83) + 0.5 * groundSurfacesOf(x, z, 5.3, 87);
            this.pen.data(markOf(e) / 255, strength * Math.min(1.1, 1 + walker.mottle * (2.4 * i - 1.4)), 0, 0.5);
          }
        : undefined,
    );
  }
  dress(e, t) {
    this.pen
      .surface('ground.asphalt', t.wear ?? 0, t.gloss ?? 0)
      .tint(...(t.tint ?? footingList2))
      .data(markOf(e) / 255, t.strength ?? 1, 0, 0.5);
  }
  flat(e, t, n, fn, i) {
    const a = t !== 1 && t !== 2;
    const { pen } = this;
    const s = outlineOf8(e);
    const cut = this.cut(s, a);
    const list = [];
    const list2 = [];
    const fn2 = (x, z) => {
      for (let i = 0; i < list2.length; i++) {
        if (Math.abs(list[2 * i] - x) < 0.0001 && Math.abs(list[2 * i + 1] - z) < 0.0001) {
          return list2[i];
        }
      }
      const [u, v] = fn(x, z);
      i?.(x, z);
      list.push(x, z);
      list2.push(pen.vertex(x, this.y(x, z, a) + this.lift + n, z, 0, 1, 0, u, v));
      return list2[list2.length - 1];
    };
    for (const list of cut) {
      const t = fn2(list[0], list[1]);
      for (let i = 4, r = fn2(list[2], list[3]); i < list.length; i += 2) {
        const i2 = fn2(list[i], list[i + 1]);
        if (t !== r && r !== i2 && i2 !== t) {
          pen.triangle(t, r, i2);
        }
        r = i2;
      }
    }
  }
  cut(e, t) {
    const bend = t ? 4 : this.bend;
    let r = [e];
    for (const [e, i] of t ? footingList3 : footingList4) {
      const list = [];
      for (let outline of r) {
        let r = Infinity;
        let o = -1 / 0;
        for (let i2 = 0; i2 < outline.length; i2 += 2) {
          const n = e * outline[i2] + i * outline[i2 + 1];
          if (n < r) {
            r = n;
          }
          if (n > o) {
            o = n;
          }
        }
        for (let s = Math.floor(r / bend + 0.0001) + 1; s * bend < o - 0.001 && outline.length; s++) {
          const list2 = outlineOf6(outline, -e, -i, -s * bend);
          if (list2.length) {
            list.push(list2);
          }
          outline = outlineOf6(outline, e, i, s * bend);
        }
        if (outline.length) {
          list.push(outline);
        }
      }
      r = list;
    }
    return r;
  }
  strip(e, list, n, r, i, a, part = {}) {
    const count = list.length / 2;
    const list2 = [0];
    for (let i = 1; i < count; i++) {
      list2.push(list2[i - 1] + Math.hypot(list[2 * i] - list[2 * i - 2], list[2 * i + 1] - list[2 * i - 1]));
    }
    const l = list2[count - 1];
    const fade = part.fade ?? 0;
    const strength = part.strength ?? 1;
    const phase = part.phase ?? 0;
    const mark = markOf(e) / 255;
    if (l < 0.1 || (this.lod && l < 4)) {
      return;
    }
    this.dress(e, part);
    const fn = (e) => {
      let n = 0;
      let r = 0;
      let i = 0;
      for (const a of [e - 1, e]) {
        if (a >= 0 && a < count - 1) {
          const e = list2[a + 1] - list2[a];
          if (e < 0.0001) {
            continue;
          }
          n += (list[2 * a + 3] - list[2 * a + 1]) / e;
          r -= (list[2 * a + 2] - list[2 * a]) / e;
          i++;
        }
      }
      const a = i > 1 ? Math.min(1.6, (2 / Math.max(0.5, n * n + r * r)) * 1) : 1;
      return [n * a, r * a];
    };
    for (let i2 = 0; i2 + 1 < count; i2++) {
      const h = list[2 * i2];
      const g = list[2 * i2 + 1];
      const _ = list2[i2 + 1] - list2[i2];
      if (_ < 0.001) {
        continue;
      }
      const v = (list[2 * i2 + 2] - h) / _;
      const y = (list[2 * i2 + 3] - g) / _;
      const point = fn(i2);
      const point2 = fn(i2 + 1);
      const S = Math.max(1, Math.ceil(fade ? Math.min(_ / fade, +(i2 === 0) + +(i2 === count - 2) + 1) : 1));
      const list3 = [0];
      if (S > 1 && i2 === 0) {
        list3.push(Math.min(fade, _ * 0.45));
      }
      if (S > 1 && i2 === count - 2) {
        list3.push(_ - Math.min(fade, _ * 0.45));
      }
      list3.push(_);
      for (let i3 = 0; i3 + 1 < list3.length; i3++) {
        const fn = (e, t) => {
          const n = e / _;
          const r = point[0] + (point2[0] - point[0]) * n;
          const i = point[1] + (point2[1] - point[1]) * n;
          return [h + v * e + r * t, g + y * e + i * t];
        };
        const m = list3[i3];
        const S = list3[i3 + 1];
        this.flat(
          [...fn(m, n), ...fn(S, n), ...fn(S, r), ...fn(m, r)],
          a,
          part.lift ?? 0,
          (t, a) => {
            const o = (t - h) * v + (a - g) * y;
            const s = (t - h) * y - (a - g) * v;
            return [phase + (list2[i2] + o) / i, (s - n) / (r - n)];
          },
          fade
            ? (t, n) => {
                const r = list2[i2] + (t - h) * v + (n - g) * y;
                this.pen.data(mark, strength * Math.min(1, Math.max(0, Math.min(r, l - r) / fade)), 0, 0.5);
              }
            : undefined,
        );
      }
    }
  }
  patch(e, t, n, r, i, a, o, s, walker = {}) {
    if (this.lod) {
      this.mark(e, t, n, r, i, a, o, s, walker);
      return;
    }
    const l = footingOf(a);
    const u = footingOf(o);
    const [d, f, p, m] = walker.part ?? footingList;
    for (const [h, g, _, v] of l) {
      for (const [l, y, b, x] of u) {
        const u = (h + g) / 2 - a / 2;
        const S = (l + y) / 2 - o / 2;
        this.mark(e, t - i * u + r * S, n + r * u + i * S, r, i, g - h, y - l, s, {
          ...walker,
          part: [d + (p - d) * _, f + (m - f) * b, d + (p - d) * v, f + (m - f) * x],
        });
      }
    }
  }
  card(e, t, n, r, i, a, o, fn, c, walker = {}) {
    if (this.lod) {
      return;
    }
    const cos = Math.cos(r);
    const sin = Math.sin(r);
    const f = this.y(t, n, o !== 1 && o !== 2) + this.lift + 0.002;
    const [p, m, h, g] = walker.part ?? footingList;
    this.dress(e, walker);
    const list = [0, 1, 2, 3].map(() => fn() * fn() * c);
    const list2 = [];
    for (let i2 = 0; i2 < 4; i2++) {
      const r = i2 === 1 || i2 === 2 ? 1 : -1;
      const o = i2 > 1 ? 1 : -1;
      const s = (r * i) / 2;
      const c = (-o * a) / 2;
      const l = (list[0] + list[3] - list[1] - list[2]) / (2 * i);
      const y = (list[2] + list[3] - list[0] - list[1]) / (2 * a);
      const b = l * cos - y * sin;
      const x = l * sin + y * cos;
      const distance = Math.hypot(b, 1, x);
      list2.push(
        this.pen.vertex(
          t + s * cos - c * sin,
          f + list[i2],
          n + s * sin + c * cos,
          b / distance,
          1 / distance,
          x / distance,
          r < 0 ? p : h,
          o < 0 ? m : g,
        ),
      );
    }
    this.pen.quad(list2[0], list2[1], list2[2], list2[3]);
  }
}
const footingList3 = [
  [1, 0],
  [0, 1],
];
const footingList4 = [
  [1, 0],
  [0, 1],
  [1, -1],
];
function footingOf(e) {
  const t = Math.min(0.3, e / 2);
  const n = t / 1.2;
  const r = e - 2 * t;
  const i = r < 0.05 ? 0 : Math.max(1, Math.round(r / (r > 3 ? 1.9 : 0.8)));
  const list = [[0, i ? t : e / 2, 0, n]];
  let o = 0.25;
  let s = 0.75;
  for (let i2 = 0; i2 < i; i2++) {
    list.push([t + (r * i2) / i, t + (r * (i2 + 1)) / i, o, s]);
    [o, s] = [s, o];
  }
  list.push(i === 0 || o > 0.5 ? [i ? e - t : e / 2, e, 1 - n, 1] : [e - t, e, n, 0]);
  return list;
}
