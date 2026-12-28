// @ts-nocheck
import { makeLine, pointAlong } from './lines.ts';
import '../../places/lookup.ts';
import { crownOf2, crownOf3 } from '../crown.ts';
import { inGap } from '../../places/gaps.ts';

const penNumber = 2;
export class Awning {
  pen;
  near;
  rim;
  tile;
  crown;
  constructor(tile, out) {
    this.tile = tile;
    this.crown = tile.data.crown ?? crownOf2(tile.data.t, tile.x0, tile.z0, tile.size);
    this.pen = out.pen('decal', {
      shadow: 'none',
    });
    this.near = out.lod === 0;
    this.rim = this.near ? 0.07 : 0.3;
  }
  shape(e, bus, n = 0, look = bus, fn) {
    const a = this.near ? penOf2(penOf2(penOf2([e], 1, 0), 0, 1), 1, -1) : [e];
    const { pen, tile } = this;
    const list = [];
    const list2 = [];
    pen.tint(...bus.rgb);
    for (const list3 of a) {
      if (this.near && inGap((list3[0][0] + list3[2][0]) / 2, (list3[0][1] + list3[2][1]) / 2, 'paint')) {
        continue;
      }
      const list4 = list3.map((e) => {
        for (let count = list.length - 1; count >= 0; count--) {
          if (Math.abs(list[count][0] - e[0]) < 0.0001 && Math.abs(list[count][1] - e[1]) < 0.0001) {
            return list2[count];
          }
        }
        const wear = bus.wear(e[0], e[1]);
        pen
          .surface('paint.matt', fn ? wear + (look.wear(e[0], e[1]) - wear) * fn(e) : wear, bus.gloss ?? 0)
          .data((bus.mark ?? 0) / 255, bus.strength(e[0], e[1]), 0, n);
        list.push(e);
        list2.push(
          pen.vertex(
            e[0],
            tile.ground(e[0], e[1]) + crownOf3(this.crown, e[0] - tile.x0, e[1] - tile.z0),
            e[1],
            0,
            1,
            0,
            e[2],
            e[3],
          ),
        );
        return list2[list2.length - 1];
      });
      for (let i = 2; i < list3.length; i++) {
        const [point, point2, point3] = [list3[0], list3[i - 1], list3[i]];
        const s = (point2[1] - point[1]) * (point3[0] - point[0]) - (point2[0] - point[0]) * (point3[1] - point[1]);
        if (!(Math.abs(s) < 0.000001)) {
          if (s > 0) {
            pen.triangle(list4[0], list4[i - 1], list4[i]);
          } else {
            pen.triangle(list4[0], list4[i], list4[i - 1]);
          }
        }
      }
    }
  }
  stripe(line, t, count, r, i, a, o = 8) {
    t = Math.max(0, t);
    count = Math.min(line.length, count);
    if (count - t < 0.05 || i <= r) {
      return;
    }
    const rim = Math.min(this.rim, (i - r) * 4);
    const count2 = count - t;
    const list = [t - rim];
    for (const r of line.at) {
      if (r > t + 0.05 && r < count - 0.05) {
        list.push(r);
      }
    }
    list.push(count + rim);
    const u = r - rim;
    const d = i + rim;
    const f = (u - r) / (i - r);
    const p = (d - r) / (i - r);
    let point = null;
    for (let i = 0; i < list.length; i++) {
      const r = list[i];
      const i2 = i ? list[i - 1] : r;
      const s = i ? Math.max(1, Math.ceil((r - i2) / o)) : 1;
      for (let i = 1; i <= s; i++) {
        const count = i2 + ((r - i2) * i) / s;
        const l = pointAlong(line, count);
        const h = (count - t) / count2;
        const point2 = [
          [l.x + l.rx * u, l.z + l.rz * u, f, h],
          [l.x + l.rx * d, l.z + l.rz * d, p, h],
        ];
        if (point) {
          this.shape([point[0], point[1], point2[1], point2[0]], a);
        }
        point = point2;
      }
    }
  }
  sheet(line, t, n, r, fn, a, o = 4) {
    const list = [0];
    for (let i = 1; i < line.at.length; i++) {
      const n = line.at[i - 1];
      const r = Math.max(1, Math.ceil((line.at[i] - n) / o));
      for (let i2 = 1; i2 <= r; i2++) {
        list.push(n + ((line.at[i] - n) * i2) / r);
      }
    }
    const from = Array.from(
      {
        length: r + 1,
      },
      (_, index) => t + ((n - t) * index) / r,
    );
    const list2 = from.map(a);
    for (let i = 0; i < r; i++) {
      const n = list2[i];
      const a = list2[i + 1];
      const o = (point) => point[2] * r - i;
      let point = null;
      for (const count of list) {
        const s = pointAlong(line, count);
        const count2 = count / line.length;
        const point2 = [
          [s.x + s.rx * from[i], s.z + s.rz * from[i], i / r, count2],
          [s.x + s.rx * from[i + 1], s.z + s.rz * from[i + 1], (i + 1) / r, count2],
        ];
        if (point && fn((point[0][0] + point2[1][0]) / 2, (point[0][1] + point2[1][1]) / 2)) {
          this.shape([point[0], point[1], point2[1], point2[0]], n, 0, a, o);
        }
        point = point2;
      }
    }
  }
  bar(x, z, x2, z2, i, a, o = 8) {
    const x3 = x2 - x;
    const z3 = z2 - z;
    const distance = Math.hypot(x3, z3);
    if (distance > 0.05) {
      this.stripe(makeLine(x, z, x2, z2), 0, distance, -i / 2, i / 2, a, o);
    }
  }
  picture(e, t, n, r, i, a, o) {
    const s = (-r * i) / 2;
    const c = (n * i) / 2;
    const l = (n * a) / 2;
    const u = (r * a) / 2;
    this.shape(
      [
        [e - s - l, t - c - u, 0, 0],
        [e + s - l, t + c - u, 1, 0],
        [e + s + l, t + c + u, 1, 1],
        [e - s + l, t - c + u, 0, 1],
      ],
      o,
    );
  }
}
function penOf(list, t, n, r, i) {
  const list2 = [];
  for (let i2 = 0; i2 < list.length; i2++) {
    const s = list[i2];
    const c = list[(i2 + 1) % list.length];
    const l = (t * s[0] + n * s[1] - r) * i;
    const u = (t * c[0] + n * c[1] - r) * i;
    if (l >= 0) {
      list2.push(s);
    }
    if ((l > 0 && u < 0) || (l < 0 && u > 0)) {
      const e = l / (l - u);
      list2.push([
        s[0] + (c[0] - s[0]) * e,
        s[1] + (c[1] - s[1]) * e,
        s[2] + (c[2] - s[2]) * e,
        s[3] + (c[3] - s[3]) * e,
      ]);
    }
  }
  return list2;
}
function penOf2(e, t, n) {
  const list = [];
  for (let list2 of e) {
    let e = Infinity;
    let a = -1 / 0;
    for (const point of list2) {
      const i = t * point[0] + n * point[1];
      if (i < e) {
        e = i;
      }
      if (i > a) {
        a = i;
      }
    }
    for (let o = Math.floor(e / penNumber + 0.0001) + 1; o * penNumber < a - 0.001; o++) {
      const list3 = penOf(list2, t, n, o * penNumber, -1);
      if (list3.length > 2) {
        list.push(list3);
      }
      list2 = penOf(list2, t, n, o * penNumber, 1);
    }
    if (list2.length > 2) {
      list.push(list2);
    }
  }
  return list;
}
