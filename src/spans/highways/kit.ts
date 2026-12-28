// @ts-nocheck
import { LampKind } from '../../world/schema.ts';
import {
  doMaterials3,
  drawMaterials2,
  drawMaterials3,
  drawMaterials4,
  drawMaterials5,
  makeMaterial,
} from '../els/materials.ts';
import { drawDetails4, drawDetails5 } from '../els/details.ts';
import { Out, Way, kitOf3, raise, valueAt } from '../kit.ts';

const barrier = {
  surface: 'concrete',
  tint: [214, 210, 202],
  wear: 0.75,
};
const barrier2 = {
  surface: 'concrete',
  tint: [236, 232, 224],
  wear: 0.6,
};
const material = {
  surface: 'concrete',
  tint: [172, 168, 160],
  wear: 0.9,
};
const barrier3 = {
  surface: 'stone.rusticated',
  tint: [200, 192, 180],
  wear: 0.75,
};
const trim = {
  surface: 'stone.granite',
  tint: [232, 224, 210],
  wear: 0.6,
};
const steelPainted = (e, t, n, wear = 0.65) => ({
  surface: 'steel.painted',
  tint: [e, t, n],
  wear,
});
const kitTable = {
  fdr: {
    steel: steelPainted(128, 130, 142),
    deep: 1.55,
    posts: 'steel',
    barrier: barrier2,
    rail: 'pipe',
    walk: 0,
  },
  west: {
    steel: steelPainted(136, 146, 138),
    deep: 1.75,
    posts: 'steel',
    barrier: barrier2,
    rail: 'pipe',
    walk: 0,
  },
  hudson: {
    steel: steelPainted(116, 126, 122),
    deep: 1.8,
    posts: 'steel',
    barrier,
    rail: 'pipe',
    walk: 0,
  },
  old: {
    steel: steelPainted(108, 122, 116),
    deep: 1.7,
    posts: 'steel',
    barrier: barrier3,
    rail: 'bars',
    walk: 2.6,
  },
  street: {
    steel: steelPainted(104, 112, 108),
    deep: 1.2,
    posts: 'concrete',
    barrier,
    rail: 'bars',
    walk: 2,
  },
  path: {
    steel: steelPainted(96, 98, 98),
    deep: 0.9,
    posts: 'concrete',
    barrier,
    rail: 'bars',
    walk: 0,
  },
  rail: {
    steel: steelPainted(120, 118, 114),
    deep: 1.5,
    posts: 'concrete',
    barrier,
    rail: 'bars',
    walk: 0,
  },
  ramp: {
    steel: steelPainted(112, 118, 114),
    deep: 1.5,
    posts: 'concrete',
    barrier,
    rail: 'pipe',
    walk: 0,
  },
};
const steel = steelPainted(146, 136, 166, 0.5);
const kitNumber = 1640;
const kitNumber2 = 4.4;
const kitNumber3 = 0.35;
export class Kit {
  laid;
  way;
  look;
  along = [0];
  constructor(laid) {
    this.laid = laid;
    const knots = laid.knots;
    this.way = new Way(
      knots.map((knot) => [knot[0], knot[1], knot[2]]),
      undefined,
      true,
    );
    for (let i = 1; i < knots.length; i++) {
      this.along.push(this.along[i - 1] + Math.hypot(knots[i][0] - knots[i - 1][0], knots[i][1] - knots[i - 1][1]));
    }
    const n = kitTable[laid.style];
    const knot = knots[knots.length >> 1];
    this.look =
      laid.style === 'fdr' && knot[1] > kitNumber
        ? {
            ...n,
            steel,
          }
        : n;
  }
  get count() {
    return this.along.length - 1;
  }
  span(e) {
    return [this.along[e], this.along[e + 1]];
  }
  shared(e) {
    return this.laid.knots[e][5] & this.laid.knots[e + 1][5];
  }
  edge(e, t, n) {
    const r = t < 0 ? 3 : 4;
    const [i, a] = this.span(e);
    const knot = this.laid.knots[e][r];
    const knot2 = this.laid.knots[e + 1][r];
    return knot === knot2 ? t * (knot - n) : (e) => t * (knot + ((knot2 - knot) * (e - i)) / (a - i) - n);
  }
  reach(e, t) {
    let n = 0;
    while (n < this.count - 1 && this.along[n + 1] < e) {
      n++;
    }
    return Math.abs(valueAt(this.edge(n, t, 0), Math.min(e, this.along[n + 1])));
  }
  draw(sheet, tile, ground) {
    if (tile && !kitOf3(this.way, tile)) {
      return;
    }
    const edge = new Out(sheet, this.way, tile, ground);
    for (let i = 0; i < this.count; i++) {
      const [t, n] = this.span(i);
      if (edge.mine((t + n) / 2)) {
        this.length(edge, i, t, n);
      }
    }
    if (!this.laid.bare) {
      for (const [e, t, n, ...r] of this.laid.bents) {
        if (edge.mine(e)) {
          this.bent(edge, e, t, n, r);
        }
      }
    }
    if (this.laid.style === 'street' && sheet.lod < 2) {
      for (const t of [true, false]) {
        if (edge.mine(t ? 0.1 : this.way.length - 0.1)) {
          this.apron(sheet, t, ground);
        }
      }
    }
    const posts = [];
    for (const [x, y, o] of tile ? this.under() : []) {
      if (edge.mine(x) && o - edge.groundAt(x, y) > 2.6) {
        posts.push(...edge.way.at(x, y, o - 0.1), LampKind.Park);
        if (!edge.near) {
          continue;
        }
        edge
          .use(
            {
              surface: 'steel.galvanised',
              tint: [150, 152, 152],
              wear: 0.7,
            },
            0.8,
            'none',
          )
          .block(x, y, 0.34, 0.7, o, o + 0.2);
        edge.block(x - 0.3, y, 0.5, 0.06, o + 0.1, o + 0.16);
        const [t, , s] = edge.way.at(x, y, 0);
        const [c, l] = edge.way.heading(x);
        const out = edge.sheet
          .pen('glow', {
            shadow: 'none',
          })
          .tint(255, 222, 168)
          .data(0.02, 0.9, 0, 0.3);
        out.quad(
          ...[
            [-0.14, -0.31],
            [0.14, -0.31],
            [0.14, 0.31],
            [-0.14, 0.31],
          ].map(([u, v]) => out.vertex(t + c * u - l * v, o - 0.008, s + l * u + c * v, 0, -1, 0, u, v)),
        );
      }
    }
    if (posts.length) {
      sheet.keep({
        posts,
      });
    }
  }
  hung;
  under() {
    if (this.hung) {
      return this.hung;
    }
    const hung = [];
    let t = -99;
    if (!this.laid.bare) {
      for (const [n, r, i] of [...this.laid.bents].sort((a, b) => a[0] - b[0])) {
        if (n - t < 17) {
          continue;
        }
        t = n;
        const a = this.way.y(n) - this.look.deep - 0.7;
        for (const t of i - r > 15 ? [0.25, 0.75] : [0.5]) {
          hung.push([n + 0.6, r + (i - r) * t, a]);
        }
      }
    }
    return (this.hung = hung);
  }
  apron(out, t, fn) {
    const knots = this.laid.knots;
    const knot = t ? knots[0] : knots[knots.length - 1];
    const knot2 = t ? knots[1] : knots[knots.length - 2];
    const distance = Math.hypot(knot[0] - knot2[0], knot[1] - knot2[1]);
    const s = (knot[0] - knot2[0]) / distance;
    const c = (knot[1] - knot2[1]) / distance;
    const knot3 = -(t ? knot[4] : knot[3]);
    const knot4 = t ? knot[3] : knot[4];
    const { walk } = this.look;
    const f = 2.6;
    if (
      [knot3 + walk, 0, knot4 - walk].some(
        (e) => Math.abs(knot[2] - fn(knot[0] - c * e + s, knot[1] + s * e + c)) > 0.45,
      )
    ) {
      return;
    }
    const out2 = out.pen('solid', {
      shadow: 'none',
    });
    out2.surface('ground.asphaltOld', 0.6).tint(204, 203, 201).shade(1).data(0, 0, 0, 0.5);
    ((e, t, r) => {
      const fn2 = (a, o) => {
        const l = e + ((t - e) * a) / 14;
        const u = knot[0] - c * l;
        const d = knot[1] + s * l;
        const p = knot[2] - fn(u + s * 0.1, d + c * 0.1);
        const m = u + s * f * o;
        const h = d + c * f * o;
        return [m, o ? fn(m, h) + r + Math.max(0, p) * (1 - o) - 0.015 * o : knot[2] + r - 0.004, h];
      };
      for (let i = 0; i < 14; i++) {
        for (const [t, n] of [
          [0, 0.5],
          [0.5, 1],
        ]) {
          const list = [fn2(i, t), fn2(i + 1, t), fn2(i + 1, n), fn2(i, n)];
          const i2 = list.map((point) => out2.vertex(point[0], point[1], point[2], 0, 1, 0, point[0], point[2]));
          if (
            (list[1][2] - list[0][2]) * (list[2][0] - list[0][0]) -
              (list[1][0] - list[0][0]) * (list[2][2] - list[0][2]) >
            0
          ) {
            out2.quad(i2[0], i2[1], i2[2], i2[3]);
          } else {
            out2.quad(i2[3], i2[2], i2[1], i2[0]);
          }
        }
      }
    })(knot3 + walk, knot4 - walk, 0);
  }
  far(sheet) {
    const { look } = this;
    const knots = this.laid.knots;
    const knots2 = knots.filter((knot, index) => index === 0 || index === knots.length - 1 || index % 4 == 0);
    const way = new Way(
      knots2.map((knot) => [knot[0], knot[1], knot[2]]),
      undefined,
      true,
    );
    const edge = new Out(sheet, way);
    let count = 0;
    for (let i = 1; i < knots2.length; i++) {
      const knot = knots2[i - 1];
      const knot2 = knots2[i];
      const count2 = Math.min(way.length, count + Math.hypot(knot2[0] - knot[0], knot2[1] - knot[1]));
      const count3 = count;
      const fn = (e) => (e - count3) / (count2 - count3);
      const d = (e) => -(knot[3] + (knot2[3] - knot[3]) * fn(e));
      const f = (e) => knot[4] + (knot2[4] - knot[4]) * fn(e);
      if (!(count2 - count < 0.1)) {
        edge
          .use({
            surface: 'ground.asphaltOld',
            tint: [214, 214, 216],
          })
          .strip(count, count2, d, f, 0);
        edge.use(look.steel, 0.9).beam(count, count2, d, f, -look.deep, -0.2, {
          bottom: true,
        });
        edge.use(look.barrier).beam(count, count2, d, f, -0.2, 0.85);
        count = count2;
      }
    }
    const { bents } = this.laid;
    const c = new Out(sheet, this.way).use(look.steel, 0.8);
    for (let i = 0; i < bents.length; i += 2) {
      const [n, , , ...list] = bents[i];
      const i2 = this.way.y(n) - look.deep;
      for (const e of [list[0], list[list.length - 1]]) {
        c.block(n, e, 0.8, 0.8, i2 - 24, i2, {
          top: false,
          bottom: false,
        });
      }
    }
  }
  length(kit, t, x, x2) {
    const { look } = this;
    const a = (x + x2) / 2;
    const shared = this.shared(t);
    const edge = this.edge(t, -1, shared & 1 ? -0.05 : 0);
    const edge2 = this.edge(t, 1, shared & 2 ? -0.05 : 0);
    const y = kit.way.y(a);
    const y2 = y - kit.groundAt(a, 0);
    const p = this.laid.style === 'street' ? this.drop(kit, a, y) < 2.4 : y2 < kitNumber2 && !this.crossed(kit, x, x2);
    this.road(kit, t, x, x2, shared);
    if (this.laid.bare) {
      return;
    }
    for (const s of [-1, 1]) {
      const c = shared & (s < 0 ? 1 : 2);
      const l = Math.max(...[a].map((t) => kit.way.y(t) - kit.groundAt(t, s * (this.reach(t, s) + 1))));
      if (c) {
        if (shared & (s < 0 ? 4 : 8)) {
          this.median(kit, t, x, x2, s);
        }
        continue;
      }
      const m = (x < 3 || x2 > kit.way.length - 3) && y2 < 0.9;
      if (!m && (l > kitNumber3 || y2 > kitNumber3)) {
        this.parapet(kit, t, x, x2, s, p);
      }
      kit.marks(x, x2, this.laid.plain ? 38 : 19, (x, r) => {
        if (this.laid.style === 'path' || this.laid.style === 'rail') {
          return;
        }
        if ((r + +(s > 0)) % 2 && !(shared & 3)) {
          return;
        }
        const i = this.laid.style === 'old' || this.laid.style === 'street';
        const y = valueAt(this.edge(t, s, i ? 0.55 : 0.16), x);
        const [x2, , y2] = kit.way.at(x, y, 0);
        const [u, d] = kit.way.heading(x);
        if (!(shared & 3 && r % 2)) {
          kit.sheet.stand(
            i ? 'lamp.bishop' : 'lamp.cobra',
            x2,
            kit.way.y(x) + (i ? 0.15 : 0.82),
            y2,
            Math.atan2(s * d, s * u),
          );
        }
      });
      if (!p) {
        continue;
      }
      const edge = this.edge(t, s, 0);
      const groundAt = kit.groundAt(x, valueAt(edge, x) + s * 0.5) - 0.7;
      const groundAt2 = kit.groundAt(x2, valueAt(edge, x2) + s * 0.5) - 0.7;
      const barrier = look.posts === 'steel' && this.laid.style !== 'fdr' ? barrier3 : material;
      if (Math.max(kit.way.y(x) - groundAt, kit.way.y(x2) - groundAt2) > 0.8) {
        doKit(kit, barrier, x, x2, edge, s, groundAt, groundAt2, look.barrier === barrier3 ? -0.02 : -0.41);
        if (!m) {
          kit.stop(x, valueAt(edge, x), x2, valueAt(edge, x2), 0.25, y + 0.9);
        }
      }
    }
    if (p) {
      return;
    }
    const material2 = makeMaterial(look.steel, 0.92);
    const deep = look.deep;
    const _ = this.laid.style === 'ramp';
    kit.use(barrier, 0.7).strip(x, x2, edge, edge2, -0.38, 'down');
    for (const a of [-1, 1]) {
      if (!(shared & (a < 0 ? 1 : 2))) {
        doMaterials3(
          kit,
          x,
          x2,
          this.edge(t, a, 0.55),
          -deep,
          -0.38,
          look.steel,
          _
            ? {
                flange: 0.42,
                stiff: 4,
                rivets: false,
              }
            : {
                flange: 0.42,
                stiff: 1.7,
              },
        );
      }
    }
    for (const a of [-1, 1]) {
      if (shared & (a < 0 ? 16 : 32)) {
        doMaterials3(kit, x, x2, this.edge(t, a, 0), -deep, -0.38, look.steel, {
          flange: 0.5,
          stiff: 2.6,
          rivets: false,
        });
      }
    }
    if (_ && !kit.near) {
      return;
    }
    const reach = this.reach(a, -1) + this.reach(a, 1);
    const b = Math.max(1, Math.round((reach - 1) / 2.5));
    const edge3 = this.edge(t, -1, 0);
    const edge4 = this.edge(t, 1, 0);
    for (let i = 1; i < b; i++) {
      const i2 = i / b;
      const edge = (x) => valueAt(edge3, x) + (valueAt(edge4, x) - valueAt(edge3, x)) * i2;
      kit.use(material2, 0.8).beam(x, x2, raise(edge, -0.02), raise(edge, 0.02), -0.98, -0.38);
      kit.beam(x, x2, raise(edge, -0.15), raise(edge, 0.15), -1.03, -0.98, {
        top: kit.near,
        bottom: true,
      });
    }
    kit.marks(x, x2, kit.near ? 5.2 : 15.6, (t) => {
      const y = kit.way.y(t);
      const reach = this.reach(t, -1);
      const reach2 = this.reach(t, 1);
      drawMaterials2(
        kit,
        t,
        -reach + (shared & 1 ? 0 : 0.6),
        reach2 - (shared & 2 ? 0 : 0.6),
        y - Math.min(deep - 0.1, 1.35),
        y - 0.42,
        material2,
        {
          stiff: 40,
          flange: 0.3,
          rivets: false,
        },
      );
    });
  }
  crossed(out, t, n) {
    for (let r = t; r <= n; r += 2) {
      for (const t of [-4, 0, 4]) {
        if (out.way.y(r) - out.groundAt(r, t) > 3.2 && out.onRoad(r, t)) {
          return true;
        }
      }
    }
    return false;
  }
  drop(out, t, n) {
    const reach = -this.reach(t, -1);
    const reach2 = this.reach(t, 1);
    let a = 0;
    for (let i = 0; i <= 4; i++) {
      a = Math.max(a, n - out.groundAt(t, reach + ((reach2 - reach) * i) / 4));
    }
    return a;
  }
  road(out, t, x, r, i) {
    const { walk } = this.look;
    const walk2 = walk || 0.32;
    const edge = this.edge(t, -1, i & 1 ? -0.05 : walk2);
    const edge2 = this.edge(t, 1, i & 2 ? -0.05 : walk2);
    out
      .use(
        {
          surface: 'ground.asphaltOld',
          tint: [214, 214, 216],
          wear: 0.6,
        },
        1,
        'none',
      )
      .strip(x, r, edge, edge2, 0.004);
    if (walk) {
      for (const o of [-1, 1]) {
        if (!(i & (o < 0 ? 1 : 2))) {
          const edge = this.edge(t, o, walk);
          const edge2 = this.edge(t, o, walk - 0.18);
          const edge3 = this.edge(t, o, 0.2);
          out
            .use(
              {
                surface: 'ground.concrete',
                wear: 0.55,
              },
              1,
              'none',
            )
            .strip(x, r, o < 0 ? edge3 : edge2, o < 0 ? edge2 : edge3, 0.15);
          out
            .use(
              {
                surface: 'ground.kerb',
                wear: 0.4,
              },
              1,
              'none',
            )
            .side(x, r, edge, 0, 0.15, -o);
          out.strip(x, r, o < 0 ? edge2 : edge, o < 0 ? edge : edge2, 0.15);
        }
      }
    }
    if (!out.near || this.laid.style === 'path' || this.laid.style === 'rail') {
      return;
    }
    const l = valueAt(edge, x);
    const u = valueAt(edge2, x) - l;
    const material = {
      surface: 'paint.matt',
      tint: [214, 214, 206],
      wear: 0.7,
    };
    const p = this.laid.style === 'old' || this.laid.style === 'street';
    const m = Math.max(1, Math.round((u - 0.8) / 3.5));
    out.use(material, 1, 'none');
    if (!p) {
      for (const [edge3, i] of [
        [edge, 1],
        [edge2, -1],
      ]) {
        out.strip(x, r, raise(edge3, i * 0.42 - 0.06), raise(edge3, i * 0.42 + 0.06), 0.014);
      }
    }
    for (let i = 1; i < m; i++) {
      const i2 = i / m;
      const edge3 = (x) => valueAt(edge, x) + (valueAt(edge2, x) - valueAt(edge, x)) * i2;
      if (p && i * 2 === m && !this.laid.oneway) {
        out.use(
          {
            surface: 'paint.matt',
            tint: [206, 160, 44],
            wear: 0.6,
          },
          1,
          'none',
        );
        for (const t of [-0.15, 0.15]) {
          out.strip(x, r, raise(edge3, t - 0.05), raise(edge3, t + 0.05), 0.014);
        }
        out.use(material, 1, 'none');
      } else {
        out.marks(x, r, 12, (t) =>
          out.strip(t, Math.min(this.way.length, t + 3), raise(edge3, -0.06), raise(edge3, 0.06), 0.014),
        );
      }
    }
  }
  median(out, t, n, r, i) {
    const edge = this.edge(t, i, 0);
    out.use(barrier2, 0.95).beam(n, r, raise(edge, -0.3), raise(edge, 0.3), 0, 0.28, {
      top: true,
    });
    out.beam(n, r, raise(edge, -0.12), raise(edge, 0.12), 0.28, 0.86, {
      top: true,
    });
  }
  parapet(out, t, x, x2, i, a) {
    const { look } = this;
    const edge = this.edge(t, i, 0.16);
    if (look.rail === 'bars' && !a) {
      out.use(look.steel).beam(x, x2, raise(edge, -0.08), raise(edge, 0.08), -0.41, 0.22, {
        top: true,
        bottom: true,
      });
      drawMaterials5(
        out,
        x,
        x2,
        edge,
        0.15,
        {
          surface: 'iron.painted',
          tint: [58, 66, 62],
          wear: 0.55,
        },
        {
          high: 1.15,
          bars: 0.2,
          posts: 2.4,
        },
      );
      return;
    }
    const y = out.way.y(x);
    const y2 = out.way.y(x2);
    if (look.barrier === barrier3) {
      out.use(barrier3).beam(x, x2, raise(edge, -0.2), raise(edge, 0.2), -0.05, 1.02);
      const t = valueAt(edge, x);
      if (t === valueAt(edge, x2)) {
        drawDetails5(out, x, x2, t, 0.3, y + 1.02, y2 + 1.02, trim, 0.18);
      } else {
        out.use(trim).beam(x, x2, raise(edge, -0.3), raise(edge, 0.3), 1.02, 1.2, {
          top: true,
          bottom: true,
        });
      }
    } else {
      out.use(look.barrier, 0.97).beam(x, x2, raise(edge, -0.16), raise(edge, 0.16), -0.41, 0.82, {
        top: true,
        bottom: true,
      });
      if (!out.near || look.rail !== 'pipe') {
        if (!out.near && this.laid.style !== 'ramp') {
          out
            .use({
              surface: 'steel.galvanised',
              wear: 0.5,
            })
            .beam(x, x2, raise(edge, -0.05), raise(edge, 0.05), 1.1, 1.2, {
              top: true,
              bottom: true,
            });
        }
      } else {
        out
          .use(
            {
              surface: 'steel.galvanised',
              tint: [206, 210, 210],
              wear: 0.6,
            },
            1,
            'near',
          )
          .beam(x, x2, raise(edge, -0.055), raise(edge, 0.055), 1.08, 1.2, {
            top: true,
            bottom: true,
          });
        out.marks(x, x2, 2.4, (x) => {
          const y = out.way.y(x);
          const r = valueAt(edge, x);
          out.block(x, r, 0.09, 0.07, y + 0.82, y + 1.1, {
            top: false,
            bottom: false,
          });
        });
        out.use(material, 0.4, 'none');
        out.marks(x, x2, 6, (x) => {
          const y = out.way.y(x);
          const r = valueAt(edge, x);
          out.block(x, r + i * 0.162, 0.025, 0.006, y - 0.36, y + 0.8, {
            top: false,
            bottom: false,
            start: false,
            end: false,
          });
        });
      }
    }
  }
  bent(leader, t, n, r, from) {
    const { look } = this;
    const y = leader.way.y(t);
    const s = y - look.deep + 0.3;
    if (look.posts === 'concrete') {
      const s = y - look.deep - 0.02;
      leader.use(material, 0.85).block(t, (n + r) / 2, 1.3, r - n - 0.5, s - 0.95, s, {
        top: true,
        bottom: true,
      });
      for (const n of from) {
        leader
          .use(barrier, 0.9)
          .block(
            t,
            n,
            from.length > 1 ? 1.05 : 1.5,
            from.length > 1 ? 1.05 : 2.2,
            leader.groundAt(t, n) - 0.5,
            s - 0.95,
            {
              top: false,
              bottom: false,
            },
          );
        leader.stop(t, n, t, n, from.length > 1 ? 0.6 : 1, s);
      }
      return;
    }
    const material2 =
      (Math.round(t) * 7) % 13 == 5
        ? {
            ...look.steel,
            wear: 0.95,
          }
        : look.steel;
    const l = this.laid.style === 'hudson' || this.laid.style === 'old';
    drawMaterials2(
      leader,
      t,
      Math.min(n, from[0] - 0.3),
      Math.max(r, from[from.length - 1] + 0.3),
      s - 1.15,
      s + 0.1,
      material2,
      {
        flange: 0.48,
        stiff: 1.6,
      },
    );
    const u = s - 1.15 - leader.groundAt(t, 0);
    for (const [index, o] of from.entries()) {
      drawMaterials3(leader, t, o, s - 1.15, material2, {
        long: 0.62,
        wide: from.length > 1 ? 0.56 : 1.1,
        kind: l ? 'laced' : 'plates',
        foot: barrier,
        footHigh: 0.75,
        footWide: 0.32,
      });
      for (const l of [-1, 1]) {
        const u = l < 0 ? o - (index ? from[index - 1] : n) : (from[index + 1] ?? r) - o;
        if (u > 1.1) {
          drawMaterials4(leader, t, o + l * 0.28, l * Math.min(2, u * 0.36), 1.9, s - 1.15, 'across', material2);
        }
      }
    }
    if (u < 9) {
      return;
    }
    const d = Math.round(u / 7);
    const f = (u - 5.2) / d;
    const groundAt = leader.groundAt(t, 0) + 5.2;
    for (let i = 0; i + 1 < from.length; i++) {
      for (let i2 = 0; i2 < d; i2++) {
        const from2 = from[i];
        const from3 = from[i + 1];
        const groundAt2 = groundAt + i2 * f;
        const l = groundAt2 + f - 0.3;
        leader.use(material2, 0.9).bar([t, from2, groundAt2], [t, from3, groundAt2], 0.2, 0.34);
        leader.bar([t + 0.07, from2, groundAt2], [t + 0.07, from3, l], 0.05, 0.17);
        leader.bar([t - 0.07, from3, groundAt2], [t - 0.07, from2, l], 0.05, 0.17);
      }
    }
  }
}
function doKit(edges, material, x, x2, edge, a, groundAt, groundAt2, c) {
  const way = edges.way;
  const y = valueAt(edge, x);
  const y2 = valueAt(edge, x2);
  if (y === y2) {
    drawDetails4(edges.use(material, 0.92), x, x2, y, a, [groundAt, way.y(x) + c], [groundAt2, way.y(x2) + c]);
    return;
  }
  const p = way.at(x, y, groundAt);
  const m = way.at(x2, y2, groundAt2);
  const h = way.at(x2, y2, way.y(x2) + c);
  const g = way.at(x, y, way.y(x) + c);
  const x3 = x % 512;
  edges.use(material, 0.92);
  if (a > 0) {
    edges.upright(p, m, h, g, x3, x3 + x2 - x);
  } else {
    edges.upright(m, p, g, h, x3 + x2 - x, x3);
  }
}
