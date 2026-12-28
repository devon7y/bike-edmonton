// @ts-nocheck
import { loadingOf, loadingTable } from '../loading.ts';
import { ctx } from '../cull/sight.ts';
import './prop-nodes.ts';
import { closeOf, layout2, makeView, viewOf2 } from '../cull/view.ts';
import { nodeFunctionsOf } from '../node-functions.ts';

const handNumber = 36;
const handNumber2 = 35;
const handOf = (to, t) => Math.min(1, Math.max(0, (t - to) / nodeFunctionsOf(to)));
export class Hand {
  count = 0;
  is;
  was;
  own;
  fresh;
  known = 0;
  rows = new Float64Array();
  drawn = [];
  levels = [];
  radius = 0;
  low = 0;
  high = 0;
  first = {
    close: -1,
    near: -1,
    wide: -1,
  };
  most;
  name;
  drawer;
  constructor(name, most, drawer) {
    this.name = name;
    this.most = most;
    this.drawer = drawer;
    this.is = new Float64Array(most * 12);
    this.was = new Float64Array(most * 12);
    this.own = new Float32Array(most * 3);
    this.fresh = new Uint8Array(most).fill(1);
  }
  give(levels) {
    this.levels = levels;
    this.drawn = levels.map((level) => this.drawer.make(this.name, level, layout2));
    ({ radius: this.radius, low: this.low, high: this.high } = makeView(levels));
    this.first = {
      close: closeOf(this.drawn, 'close'),
      near: closeOf(this.drawn, 'near'),
      wide: closeOf(this.drawn, 'wide'),
    };
    this.fresh.fill(1);
  }
  set(e, post, n = 16777215, r = 0, i = 0) {
    if (e >= this.most) {
      return;
    }
    const elements = post.elements;
    const is = this.is;
    const s = e * 12;
    for (let i = 0; i < 3; i++) {
      is[s + i * 4] = elements[i];
      is[s + i * 4 + 1] = elements[4 + i];
      is[s + i * 4 + 2] = elements[8 + i];
      is[s + i * 4 + 3] = elements[12 + i];
    }
    this.own[e * 3] = n;
    this.own[e * 3 + 1] = r;
    this.own[e * 3 + 2] = i;
  }
  jump(e) {
    this.fresh[e] = 1;
  }
  commit() {}
  frame(seen, t, n, r, i, a, o, s) {
    const { levels, drawn, is, was, fresh, low, high } = this;
    const known = (this.count = Math.min(this.count, this.most));
    const count = levels.length;
    if (!count || (!known && !this.known)) {
      return;
    }
    for (let known2 = this.known; known2 < known; known2++) {
      fresh[known2] = 1;
    }
    this.known = known;
    for (const part of drawn) {
      part.view.count = part.fade.count = 0;
      for (let i = 0; i < 3; i++) {
        part.cast[i].count = 0;
      }
    }
    const { first } = this;
    const { pieces } = loadingTable;
    const y = first.near < 0 && first.wide < 0 ? 0 : t;
    const reach = seen.reach;
    const x = seen.at.x;
    const y2 = seen.at.y;
    const z = seen.at.z;
    const to = levels[count - 1].to;
    const T = (to + nodeFunctionsOf(to)) / reach;
    const E = (low + high) / 2;
    const distance = Math.hypot(this.radius, (high - low) / 2);
    for (let i2 = 0; i2 < known; i2++) {
      const p = i2 * 12;
      const h = is[p + 3];
      const O = is[p + 7];
      const k = is[p + 11];
      const A = h - x;
      const j = O - y2;
      const M = k - z;
      const N = A * A + j * j + M * M;
      if (!(N <= T * T)) {
        continue;
      }
      const P = h - was[p + 3];
      const ee = O - was[p + 7];
      const F = k - was[p + 11];
      const I = Math.sqrt(N);
      if (fresh[i2] || P * P + ee * ee + F * F > handNumber) {
        for (let i = 0; i < 12; i++) {
          was[p + i] = is[p + i];
        }
      }
      const distance2 = Math.hypot(is[p + 1], is[p + 5], is[p + 9]);
      if (distance2 === 0) {
        continue;
      }
      const L = h + is[p + 1] * E;
      const ne = O + is[p + 5] * E;
      const re = k + is[p + 9] * E;
      const distance3 = distance * distance2;
      const ball = seen.ball(L, ne, re, distance3) && !ctx.hidesRound(L, re, distance3, ne + distance3);
      const ball2 = I < y && (ball || seen.shadow(L, ne, re, distance3, high * distance2));
      if (!ball && !ball2) {
        continue;
      }
      const se = I * reach;
      if (ball) {
        for (let e = 0, to = 0; e < count; to = levels[e++].to) {
          const d = to > 0 ? handOf(to, se) : 1;
          const f = handOf(levels[e].to, se);
          if (f < 1 && d > 0) {
            this.write(
              d < 1 || f > 0 || to >= handNumber2 ? drawn[e].fade : drawn[e].view,
              i2,
              d < 1 ? d - 1 : f,
              n,
              r,
              i,
              a,
              o,
              s,
            );
          }
        }
      }
      if (!(!ball2 || handOf(to, se) > 0.5)) {
        for (let i3 = 0; i3 < 3; i3++) {
          const piece = pieces[i3];
          const first2 = first[piece.fine];
          if (!piece.on || first2 < 0 || !loadingOf(piece, L, ne, re, distance3)) {
            continue;
          }
          const drawn2 = drawn[viewOf2(levels, first2, se)];
          if (piece.fine === 'wide' ? drawn2.far : drawn2.casts) {
            this.write(drawn2.cast[i3], i2, 0, n, r, i, a, o, s);
          }
        }
      }
    }
    for (const e of drawn) {
      e.show('view');
      e.show('fade');
      for (let i = 0; i < 3; i++) {
        e.shade(i);
      }
    }
    if (this.rows.length !== known * 12) {
      this.rows = is.subarray(0, known * 12);
    }
    was.set(this.rows);
    fresh.fill(0, 0, known);
  }
  write(prev, t, n, r, i, a, o, s, c) {
    const next = prev.next();
    const data = prev.data;
    const d = t * 12;
    const { is, was, own } = this;
    for (let i = 0; i < 12; i++) {
      data[next + i] = is[d + i];
      data[next + 12 + i] = was[d + i];
    }
    data[next + 3] = is[d + 3] - r;
    data[next + 7] = is[d + 7] - i;
    data[next + 11] = is[d + 11] - a;
    data[next + 15] = was[d + 3] - o;
    data[next + 19] = was[d + 7] - s;
    data[next + 23] = was[d + 11] - c;
    data[next + 24] = own[t * 3];
    data[next + 25] = own[t * 3 + 1];
    data[next + 26] = own[t * 3 + 2];
    data[next + 27] = n;
  }
}
