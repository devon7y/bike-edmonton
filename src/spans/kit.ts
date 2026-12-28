// @ts-nocheck
import { groundHeight } from '../street/ground-height.ts';
import { Ground } from '../world/schema.ts';

export const raise = (edge, flange) => (typeof edge == 'number' ? edge + flange : (n) => edge(n) + flange);
export const valueAt = (edge, joint) => (typeof edge == 'number' ? edge : edge(joint));
const kitNumber = 0.02;
const kitNumber2 = 3;
export class Way {
  length;
  k;
  along;
  count;
  box;
  constructor(knots, t, n = false) {
    const knots2 = n ? knots : kitOf2(knots);
    const count = (this.count = knots2.length);
    this.k = new Float64Array(count * 5);
    this.along = new Float64Array(count);
    let a = Infinity;
    let o = Infinity;
    let s = -1 / 0;
    let c = -1 / 0;
    for (let i = 0; i < count; i++) {
      if (i) {
        this.along[i] =
          this.along[i - 1] + Math.hypot(knots2[i][0] - knots2[i - 1][0], knots2[i][1] - knots2[i - 1][1]);
      }
      const knot = knots2[Math.max(0, i - 1)];
      const knot2 = knots2[i];
      const knot3 = knots2[Math.min(count - 1, i + 1)];
      const [u, d] = normalise(knot2[0] - knot[0], knot2[1] - knot[1]);
      const [f, p] = normalise(knot3[0] - knot2[0], knot3[1] - knot2[1]);
      const m = i ? u : f;
      const h = i ? d : p;
      const g = i < count - 1 ? f : u;
      const _ = i < count - 1 ? p : d;
      const [y, b] = normalise(m + g, h + _);
      const x = 1 / Math.max(0.5, y * g + b * _);
      this.k.set([knot2[0], knot2[2], knot2[1], -b * x, y * x], i * 5);
      a = Math.min(a, knot2[0]);
      s = Math.max(s, knot2[0]);
      o = Math.min(o, knot2[1]);
      c = Math.max(c, knot2[1]);
    }
    this.length = this.along[count - 1];
    this.box = [a, o, s, c];
    if (t) {
      for (let i = 0; i < count; i++) {
        this.k[i * 5 + 1] = kitOf(t, this.along[i]);
      }
    }
  }
  span(e) {
    let t = 0;
    let count = this.count - 2;
    while (t < count) {
      const r = (t + count + 1) >> 1;
      if (this.along[r] <= e) {
        t = r;
      } else {
        count = r - 1;
      }
    }
    return t;
  }
  y(e) {
    const span = this.span(e);
    const n = (e - this.along[span]) / (this.along[span + 1] - this.along[span]);
    const r = this.k[span * 5 + 1];
    return r + (this.k[span * 5 + 6] - r) * Math.max(0, Math.min(1, n));
  }
  at(x, y, z) {
    const span = this.span(x) * 5;
    const k = this.k;
    const a = (x - this.along[span / 5]) / (this.along[span / 5 + 1] - this.along[span / 5]);
    return [
      k[span] + (k[span + 5] - k[span]) * a + (k[span + 3] + (k[span + 8] - k[span + 3]) * a) * y,
      z,
      k[span + 2] + (k[span + 7] - k[span + 2]) * a + (k[span + 4] + (k[span + 9] - k[span + 4]) * a) * y,
    ];
  }
  heading(e) {
    const span = this.span(e) * 5;
    const n = (e - this.along[span / 5]) / (this.along[span / 5 + 1] - this.along[span / 5]);
    const k = this.k;
    const [i, a] = normalise(
      k[span + 3] + (k[span + 8] - k[span + 3]) * n,
      k[span + 4] + (k[span + 9] - k[span + 4]) * n,
    );
    return [a, -i];
  }
  joints(e, t) {
    const list = [e];
    for (let span = this.span(e) + 1; span < this.count && this.along[span] < t - 0.02; span++) {
      if (this.along[span] > e + 0.02) {
        list.push(this.along[span]);
      }
    }
    list.push(t);
    return list;
  }
}
const kitList = [255, 255, 255];
const kitTable = {
  top: true,
  bottom: true,
  left: true,
  right: true,
};
const kitTable2 = {
  ...kitTable,
  start: true,
  end: true,
};
export class Out {
  sheet;
  way;
  tile;
  ground;
  pens = {};
  pen;
  seed = 0.5;
  constructor(sheet, way, tile = null, ground = () => 0) {
    this.sheet = sheet;
    this.way = way;
    this.tile = tile;
    this.ground = ground;
    this.pen = this.take('all');
  }
  get near() {
    return this.sheet.lod === 0;
  }
  take(shadow) {
    return (this.pens[shadow] ??= this.sheet.pen('solid', {
      shadow,
    }));
  }
  use(material, tint = 1, gloss = 'all') {
    const tint2 = material.tint ?? kitList;
    tint = 1 - (1 - tint) * 0.55;
    this.pen = this.take(gloss);
    this.pen
      .surface(material.surface, material.wear ?? 0.4, material.gloss ?? 0)
      .tint(tint2[0], tint2[1], tint2[2])
      .shade(tint)
      .data(0.3, 0, Math.max(0, (material.wear ?? 0.4) - 0.35) * 0.9, this.seed);
    return this;
  }
  shade(e) {
    this.pen.shade(e);
    return this;
  }
  mine(x, y = 0) {
    if (!this.tile) {
      return true;
    }
    const [n, , r] = this.way.at(x, y, 0);
    const { x0, z0, size } = this.tile;
    return n >= x0 && n < x0 + size && r >= z0 && r < z0 + size;
  }
  each(e, t, n, fn) {
    const i = Math.max(1, Math.round((t - e) / n));
    for (let i2 = 0; i2 < i; i2++) {
      const a = e + ((t - e) * i2) / i;
      const o = e + ((t - e) * (i2 + 1)) / i;
      if (this.mine((a + o) / 2)) {
        fn(a, o, i2);
      }
    }
  }
  marks(e, t, n, fn) {
    for (let i = Math.ceil(e / n - 0.000001); i * n < t - 0.000001; i++) {
      fn(i * n, i);
    }
  }
  groundAt(x, y) {
    const [n, , r] = this.way.at(x, y, 0);
    return this.ground(n, r);
  }
  quad(a, b, c, d, u, v, u2, v2) {
    const c2 = c[0] - a[0];
    const l = c[1] - a[1];
    const u3 = c[2] - a[2];
    const d2 = d[0] - b[0];
    const f = d[1] - b[1];
    const p = d[2] - b[2];
    let nx = l * p - u3 * f;
    let ny = u3 * d2 - c2 * p;
    let nz = c2 * f - l * d2;
    const distance = Math.hypot(nx, ny, nz);
    if (distance < 1e-7) {
      return;
    }
    nx /= distance;
    ny /= distance;
    nz /= distance;
    const out = this.pen;
    out.quad(
      out.vertex(a[0], a[1], a[2], nx, ny, nz, u, v),
      out.vertex(b[0], b[1], b[2], nx, ny, nz, u2, v),
      out.vertex(c[0], c[1], c[2], nx, ny, nz, u2, v2),
      out.vertex(d[0], d[1], d[2], nx, ny, nz, u, v2),
    );
  }
  upright(point, point2, n, r, i, a) {
    const o = point2[2] - point[2];
    const s = point[0] - point2[0];
    const distance = Math.hypot(o, s) || 1;
    const nx = -o / distance;
    const nz = -s / distance;
    const out = this.pen;
    const fn = (point, u) => out.vertex(point[0], point[1], point[2], nx, 0, nz, u, point[1]);
    out.quad(fn(point, i), fn(point2, a), fn(n, a), fn(r, i));
  }
  strip(e, t, edge, edge2, i, a = 'up', o = i) {
    const joints = this.way.joints(e, t);
    const way = this.way;
    for (let i2 = 0; i2 + 1 < joints.length; i2++) {
      const joint = joints[i2];
      const joint2 = joints[i2 + 1];
      const y = way.y(joint);
      const y2 = way.y(joint2);
      const joint3 = joint % 512;
      const p = joint3 + joint2 - joint;
      const y3 = valueAt(edge, joint);
      const y4 = valueAt(edge2, joint);
      const y5 = valueAt(edge, joint2);
      const y6 = valueAt(edge2, joint2);
      if (a === 'up') {
        this.quad(
          way.at(joint, y4, y + o),
          way.at(joint2, y6, y2 + o),
          way.at(joint2, y5, y2 + i),
          way.at(joint, y3, y + i),
          joint3,
          y4,
          p,
          y3,
        );
      } else {
        this.quad(
          way.at(joint, y3, y + i),
          way.at(joint2, y5, y2 + i),
          way.at(joint2, y6, y2 + o),
          way.at(joint, y4, y + o),
          joint3,
          y3,
          p,
          y4,
        );
      }
    }
  }
  side(e, t, edge, r, i, a) {
    const joints = this.way.joints(e, t);
    const way = this.way;
    for (let i2 = 0; i2 + 1 < joints.length; i2++) {
      const joint = a > 0 ? joints[i2] : joints[i2 + 1];
      const joint2 = a > 0 ? joints[i2 + 1] : joints[i2];
      const y = way.y(joint);
      const y2 = way.y(joint2);
      const joint3 = joint % 512;
      const f = joint3 + joint2 - joint;
      const y3 = valueAt(edge, joint);
      const y4 = valueAt(edge, joint2);
      this.quad(
        way.at(joint, y3, y + r),
        way.at(joint2, y4, y2 + r),
        way.at(joint2, y4, y2 + i),
        way.at(joint, y3, y + i),
        joint3,
        r,
        f,
        i,
      );
    }
  }
  beam(e, t, n, r, i, a, o = kitTable) {
    if (o.right !== false) {
      this.side(e, t, r, i, a, 1);
    }
    if (o.left !== false) {
      this.side(e, t, n, i, a, -1);
    }
    if (o.top) {
      this.strip(e, t, n, r, a);
    }
    if (o.bottom) {
      this.strip(e, t, n, r, i, 'down');
    }
    const way = this.way;
    for (const [c, x, u] of [
      [o.start, e, -1],
      [o.end, t, 1],
    ]) {
      if (!c) {
        continue;
      }
      const y = way.y(x);
      const y2 = valueAt(u > 0 ? r : n, x);
      const y3 = valueAt(u > 0 ? n : r, x);
      this.quad(way.at(x, y2, y + i), way.at(x, y3, y + i), way.at(x, y3, y + a), way.at(x, y2, y + a), y2, i, y3, a);
    }
  }
  block(x, y, n, r, i, a, o = kitTable2, point) {
    const [c, , l] = this.way.at(x, y, 0);
    const [u, d] = this.way.heading(x);
    const f = n / 2;
    const p = r / 2;
    const m = (point?.[0] ?? n) / 2;
    const h = (point?.[1] ?? r) / 2;
    const fn = (e, t, n) => [c + u * e - d * t, n, l + d * e + u * t];
    const _ = i % 64;
    const v = _ + a - i;
    if (o.right !== false) {
      this.quad(fn(-f, p, i), fn(f, p, i), fn(m, h, a), fn(-m, h, a), -f, _, f, v);
    }
    if (o.left !== false) {
      this.quad(fn(f, -p, i), fn(-f, -p, i), fn(-m, -h, a), fn(m, -h, a), -f, _, f, v);
    }
    if (o.end !== false) {
      this.quad(fn(f, p, i), fn(f, -p, i), fn(m, -h, a), fn(m, h, a), -p, _, p, v);
    }
    if (o.start !== false) {
      this.quad(fn(-f, -p, i), fn(-f, p, i), fn(-m, h, a), fn(-m, -h, a), -p, _, p, v);
    }
    if (o.top) {
      this.quad(fn(-m, h, a), fn(m, h, a), fn(m, -h, a), fn(-m, -h, a), -m, -h, m, h);
    }
    if (o.bottom) {
      this.quad(fn(-f, -p, i), fn(f, -p, i), fn(f, p, i), fn(-f, p, i), -f, -p, f, p);
    }
  }
  bar(point, point2, n, r = n) {
    const point3 = this.way.at(point[0], point[1], point[2]);
    const point4 = this.way.at(point2[0], point2[1], point2[2]);
    const o = point4[0] - point3[0];
    const s = point4[1] - point3[1];
    const c = point4[2] - point3[2];
    const distance = Math.hypot(o, s, c);
    if (distance < 0.01) {
      return;
    }
    const distance2 = Math.hypot(o, c);
    const [d, f] = this.way.heading(point[0]);
    const p = distance2 < distance * 0.02;
    const m = p ? d : -c / distance2;
    const h = p ? f : o / distance2;
    const g = (-h * s) / distance;
    const _ = (h * o - m * c) / distance;
    const v = (m * s) / distance;
    const y = n / 2;
    const b = r / 2;
    const fn = (point, t) => {
      const n = t === 0 || t === 3 ? -y : y;
      const r = t < 2 ? -b : b;
      return [point[0] + m * n + g * r, point[1] + _ * r, point[2] + h * n + v * r];
    };
    for (let i = 0; i < 4; i++) {
      const t = (i + 1) % 4;
      this.quad(fn(point3, t), fn(point3, i), fn(point4, i), fn(point4, t), 0, 0, n, distance);
    }
  }
  lath(point, point2, n, r) {
    const i = r === 'across' ? point2[1] - point[1] : point2[0] - point[0];
    const a = point2[2] - point[2];
    const distance = Math.hypot(i, a) || 1;
    const s = (-a / distance) * n * 0.5;
    const c = (i / distance) * n * 0.5;
    const fn = (point, t) =>
      r === 'across'
        ? this.way.at(point[0], point[1] + s * t, point[2] + c * t)
        : this.way.at(point[0] + s * t, point[1], point[2] + c * t);
    const u = [fn(point, -1), fn(point2, -1), fn(point2, 1), fn(point, 1)];
    this.quad(u[0], u[1], u[2], u[3], 0, 0, distance, n);
    this.quad(u[1], u[0], u[3], u[2], 0, 0, distance, n);
  }
  plate(list) {
    const list2 = list.map((point) => this.way.at(point[0], point[1], point[2]));
    let n = 0;
    let r = 0;
    let i = 0;
    for (let i2 = 1; i2 + 1 < list2.length; i2++) {
      const a = list2[i2][0] - list2[0][0];
      const o = list2[i2][1] - list2[0][1];
      const s = list2[i2][2] - list2[0][2];
      const c = list2[i2 + 1][0] - list2[0][0];
      const l = list2[i2 + 1][1] - list2[0][1];
      const u = list2[i2 + 1][2] - list2[0][2];
      n += o * u - s * l;
      r += s * c - a * u;
      i += a * l - o * c;
    }
    const distance = Math.hypot(n, r, i);
    if (distance < 1e-7) {
      return;
    }
    const count = this.pen.count;
    const s = Math.abs(list[0][0] - list[1][0]) + Math.abs(list[0][0] - list[2 % list.length][0]) < 0.05;
    list2.forEach((point, index) =>
      this.pen.vertex(
        point[0],
        point[1],
        point[2],
        n / distance,
        r / distance,
        i / distance,
        s ? list[index][1] : list[index][0] % 512,
        r > distance * 0.7 ? list[index][1] : point[1] % 64,
      ),
    );
    for (let i = 1; i + 1 < list2.length; i++) {
      this.pen.triangle(count, count + i, count + i + 1);
    }
  }
  panel(list, t = 0.06) {
    const list2 = list.map((point) => this.way.at(point[0], point[1], point[2]));
    const r = list2[1][0] - list2[0][0];
    const i = list2[1][1] - list2[0][1];
    const a = list2[1][2] - list2[0][2];
    const o = list2[2][0] - list2[0][0];
    const s = list2[2][1] - list2[0][1];
    const c = list2[2][2] - list2[0][2];
    let point = [i * c - a * s, a * o - r * c, r * s - i * o];
    const distance = Math.hypot(...point) || 1;
    const d = t / 2;
    const distance2 = Math.hypot(r, i, a);
    const distance3 = Math.hypot(list2[3][0] - list2[0][0], list2[3][1] - list2[0][1], list2[3][2] - list2[0][2]);
    point = [(point[0] / distance) * d, (point[1] / distance) * d, (point[2] / distance) * d];
    const list3 = list2.map((point2) => [point2[0] + point[0], point2[1] + point[1], point2[2] + point[2]]);
    const list4 = list2.map((point2) => [point2[0] - point[0], point2[1] - point[1], point2[2] - point[2]]);
    this.quad(list3[0], list3[1], list3[2], list3[3], 0, 0, distance2, distance3);
    this.quad(list4[1], list4[0], list4[3], list4[2], 0, 0, distance2, distance3);
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      this.quad(list4[i], list4[n], list3[n], list3[i], 0, 0, 1, t);
    }
  }
  stop(x, y, x2, y2, i, a) {
    if (!this.near) {
      return;
    }
    const point = this.way.at(x, y, 0);
    const point2 = this.way.at(x2, y2, 0);
    const c = Math.min(this.ground(point[0], point[2]), this.ground(point2[0], point2[2])) - 0.4;
    if (a === undefined) {
      this.sheet.wall(point[0], point[2], point2[0], point2[2], i);
    } else if (a > c + 0.5) {
      this.sheet.wall(point[0], point[2], point2[0], point2[2], i, a - c, c);
    }
  }
  onRoad(e, t, n = 0) {
    if (!this.tile) {
      return false;
    }
    for (const [r, i] of n
      ? [
          [0, 0],
          [n, n],
          [-n, n],
          [n, -n],
          [-n, -n],
        ]
      : [[0, 0]]) {
      const [ax, , az] = this.way.at(e + r, t + i, 0);
      const s = groundHeight(this.tile.data, ax, az);
      if (s >= 0 && promise.has(this.tile.data.t.areas.kind[s])) {
        return true;
      }
    }
    return false;
  }
}
const promise = new Set([Ground.Roadway, Ground.BikeLane, Ground.BusLane]);
function kitOf(list, along) {
  let n = 1;
  while (n < list.length - 1 && list[n][0] < along) {
    n++;
  }
  const [r, i] = list[n - 1];
  const [a, o] = list[n];
  const s = Math.max(0, Math.min(1, (along - r) / (a - r)));
  return i + (o - i) * s;
}
function normalise(x, z) {
  const length = Math.hypot(x, z) || 1;
  return [x / length, z / length];
}
function kitOf2(knots) {
  const list = [knots[0]];
  const count = knots.length;
  const fn = (t) => {
    const knot = knots[Math.max(0, t - 1)];
    const knot2 = knots[t];
    const knot3 = knots[Math.min(count - 1, t + 1)];
    const normalise2 = normalise(knot2[0] - knot[0], knot2[1] - knot[1]);
    const normalise3 = normalise(knot3[0] - knot2[0], knot3[1] - knot2[1]);
    return t === 0
      ? normalise3
      : t === count - 1
        ? normalise2
        : normalise(normalise2[0] + normalise3[0], normalise2[1] + normalise3[1]);
  };
  for (let i = 0; i + 1 < count; i++) {
    const knot = knots[i];
    const knot2 = knots[i + 1];
    const distance = Math.hypot(knot2[0] - knot[0], knot2[1] - knot[1]);
    const [s, c] = fn(i);
    const [l, u] = fn(i + 1);
    const d = Math.abs(s * u - c * l);
    const f = d > kitNumber ? Math.min(24, Math.max(2, Math.ceil(Math.min(distance / kitNumber2, d / 0.05)))) : 1;
    for (let i = 1; i <= f; i++) {
      const r = i / f;
      const i2 = r * r;
      const d = i2 * r;
      const p = d - 2 * i2 + r;
      const m = 3 * i2 - 2 * d;
      const h = d - i2;
      list.push(
        f === 1
          ? knot2
          : [
              knot[0] + (knot2[0] - knot[0]) * m + (s * p + l * h) * distance,
              knot[1] + (knot2[1] - knot[1]) * m + (c * p + u * h) * distance,
              knot[2] + (knot2[2] - knot[2]) * r,
            ],
      );
    }
  }
  return list;
}
export function kitOf3(way, tile, n = 24) {
  const [r, i, a, o] = way.box;
  return r - n < tile.x0 + tile.size && a + n > tile.x0 && i - n < tile.z0 + tile.size && o + n > tile.z0;
}
