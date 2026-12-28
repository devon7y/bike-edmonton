// @ts-nocheck
import { loading, loadingOf, loadingTable } from '../loading.ts';
import { ctx } from '../cull/sight.ts';
import './prop-nodes.ts';
import { closeOf, layout, makeView } from '../cull/view.ts';
import { nodeFunctionsNumber3, nodeFunctionsOf } from '../node-functions.ts';

const chooseNumber = 0.13;
export const chooseNumber2 = 0.16;
const chooseNumber3 = 1500;
export const settles = 1000000000;
const chooseNumber4 = 35;
const chooseNumber5 = 0.0025;
class Cast {
  left = Infinity;
  right = -1 / 0;
  low = Infinity;
  high = -1 / 0;
  turns = -1;
  meets(e) {
    return this.left < e.right && this.right > e.left && this.low < e.high && this.high > e.low;
  }
  clear() {
    this.left = this.low = Infinity;
    this.right = this.high = -1 / 0;
    this.turns = getTurns();
  }
  add(e) {
    this.left = Math.min(this.left, e.left);
    this.right = Math.max(this.right, e.right);
    this.low = Math.min(this.low, e.low);
    this.high = Math.max(this.high, e.high);
  }
}
const byKey = new WeakMap();
let chooseNumber6 = 0;
const getTurns = () => loadingTable.turns + chooseNumber6 * 1000000;
export const getCame = () => chooseNumber6;
class Patch {
  first = -1;
  row = -1;
  toldBorn = NaN;
  toldDied = NaN;
  born;
  died = settles;
  x0 = Infinity;
  x1 = -1 / 0;
  y0 = Infinity;
  y1 = -1 / 0;
  z0 = Infinity;
  z1 = -1 / 0;
  big = 0;
  round;
  stood;
  prop;
  constructor(stood, born, prop) {
    this.stood = stood;
    this.born = born;
    this.prop = prop;
    const at = stood.at;
    for (let i = 0; i < at.length; i += 5) {
      this.x0 = Math.min(this.x0, at[i]);
      this.x1 = Math.max(this.x1, at[i]);
      this.y0 = Math.min(this.y0, at[i + 1]);
      this.y1 = Math.max(this.y1, at[i + 1]);
      this.z0 = Math.min(this.z0, at[i + 2]);
      this.z1 = Math.max(this.z1, at[i + 2]);
      this.big = Math.max(this.big, at[i + 4]);
    }
    this.round = Math.hypot(this.x1 - this.x0, this.y1 - this.y0, this.z1 - this.z0) / 2;
  }
  cast = new Cast();
  shadow() {
    const { cast, prop, big } = this;
    const { side, rise } = loadingTable;
    if (cast.turns === getTurns()) {
      return cast;
    }
    cast.clear();
    const a = ((prop.low + prop.high) / 2) * big;
    const distance = Math.hypot(prop.radius, (prop.high - prop.low) / 2) * big;
    const s = (this.x0 + this.x1) / 2;
    const c = (this.y0 + this.y1) / 2 + a;
    const l = (this.z0 + this.z1) / 2;
    const u = (this.x1 - this.x0) / 2;
    const d = (this.y1 - this.y0) / 2 + Math.abs(a);
    const f = (this.z1 - this.z0) / 2;
    const p = side.x * s + side.y * c + side.z * l;
    const m = Math.abs(side.x) * u + Math.abs(side.y) * d + Math.abs(side.z) * f + distance;
    const h = rise.x * s + rise.y * c + rise.z * l;
    const g = Math.abs(rise.x) * u + Math.abs(rise.y) * d + Math.abs(rise.z) * f + distance;
    cast.left = p - m;
    cast.right = p + m;
    cast.low = h - g;
    cast.high = h + g;
    return cast;
  }
  away(e, t, n) {
    const x0 = Math.max(this.x0 - e, 0, e - this.x1);
    const y0 = Math.max(this.y0 - t, 0, t - this.y1);
    const z0 = Math.max(this.z0 - n, 0, n - this.z1);
    return x0 * x0 + y0 * y0 + z0 * z0;
  }
}
const chooseOf = (at, t) =>
  ((Math.round(at[t] * 100) & 32767) * 32768 + (Math.round(at[t + 2] * 100) & 32767)) * 1024 +
  (Math.round(at[t + 3] * 50) & 1023);
class Choose {
  patches = [];
  levels = [];
  drawn = [];
  radius = 0;
  low = 0;
  high = 0;
  most = 0;
  copies = 0;
  dirty = true;
  made = 0;
  settles = settles;
  slack = 1;
  close = -1;
  near = -1;
  wide = -1;
  seen;
  constructor(seen) {
    this.seen = seen;
  }
  get casts() {
    return this.near >= 0 || this.wide >= 0;
  }
}
export class Choose2 {
  props = new Map();
  list = [];
  tiles = new Map();
  drawer;
  blank;
  turn = 0;
  turns = 0;
  time = 0;
  busyUntil = -1000000000;
  opened = false;
  atOnce = true;
  constructor(drawer, blank, n = false) {
    this.drawer = drawer;
    this.blank = blank;
    this.whole = n ? 0 : chooseNumber4;
    this.speck = n ? chooseNumber5 : 0;
  }
  whole;
  speck;
  prop(e) {
    let prop = this.props.get(e);
    if (!prop) {
      prop = new Choose(this.blank());
      this.props.set(e, prop);
      this.list.push(prop);
    }
    return prop;
  }
  wants(e, t, n) {
    const patches = this.props.get(e)?.patches;
    if (patches) {
      for (const patch of patches) {
        if (patch.away(t.x, t.y, t.z) < n * n) {
          return true;
        }
      }
    }
    return false;
  }
  define(e, levels) {
    const prop = this.prop(e);
    for (const awning of prop.drawn) {
      awning.drop();
    }
    prop.levels = [...levels];
    prop.drawn = levels.map((level) => this.drawer.make(e, level, layout));
    Object.assign(prop, makeView(levels));
    prop.most = levels.at(-1)?.to ?? 0;
    prop.slack = Math.min(5, Math.max(0.3, (levels[0]?.to ?? 0) * 0.1));
    prop.close = closeOf(prop.drawn, 'close');
    prop.near = closeOf(prop.drawn, 'near');
    prop.wide = closeOf(prop.drawn, 'wide');
    prop.dirty = true;
    if (prop.patches.length) {
      chooseNumber6++;
    }
    prop.made++;
    for (const patch of prop.patches) {
      this.changed(prop, patch);
    }
    if (this.opened && prop.patches.length) {
      for (const patch of prop.patches) {
        patch.born = this.time;
      }
      this.busyUntil = this.time + nodeFunctionsNumber3;
    }
  }
  undefine(e) {
    const prop = this.props.get(e);
    if (prop?.levels.length) {
      for (const awning of prop.drawn) {
        awning.drop();
      }
      prop.drawn = [];
      prop.levels = [];
      prop.close = prop.near = prop.wide = -1;
      prop.made++;
      chooseNumber6++;
    }
  }
  changed(prop, patch) {
    prop.dirty = true;
    const radius = prop.radius * patch.big;
    if (prop.casts) {
      loading.changed(
        patch.x0 - radius,
        patch.y0 + prop.low * patch.big,
        patch.z0 - radius,
        patch.x1 + radius,
        patch.y1 + prop.high * patch.big,
        patch.z1 + radius,
      );
    }
  }
  tile(e, t) {
    const tile = this.tiles.get(e) ?? [];
    const list = [];
    const time = this.opened ? this.time : -1000000000;
    const fn = (stood, born) => {
      const prop = this.prop(stood.prop);
      const i = new Patch(stood, born, prop);
      prop.patches.push(i);
      prop.copies += stood.tint.length;
      this.changed(prop, i);
      if (born === this.time) {
        this.busyUntil = born + nodeFunctionsNumber3;
      }
      list.push(i);
    };
    for (const stood of t ?? []) {
      if (!stood.tint.length) {
        continue;
      }
      const index = tile.findIndex((patch) => patch.stood.prop === stood.prop && isChoose(patch.stood, stood));
      if (index >= 0) {
        list.push(tile[index]);
        tile.splice(index, 1);
        continue;
      }
      const byKey = new Map();
      if (this.opened) {
        for (const patch of tile) {
          if (patch.stood.prop === stood.prop) {
            for (let i = 0; i < patch.stood.at.length; i += 5) {
              byKey.set(chooseOf(patch.stood.at, i), patch.born);
            }
          }
        }
      }
      if (!byKey.size) {
        fn(stood, time);
        continue;
      }
      const byKey2 = new Map();
      for (let i = 0; i < stood.tint.length; i++) {
        const time2 = byKey.get(chooseOf(stood.at, i * 5)) ?? time;
        const list = byKey2.get(time2);
        if (list) {
          list.push(i);
        } else {
          byKey2.set(time2, [i]);
        }
      }
      for (const [t, n] of byKey2) {
        fn(makeChoose(stood, n), t);
      }
    }
    const seen = new Set();
    for (const patch of tile) {
      const prop = this.prop(patch.stood.prop);
      this.changed(prop, patch);
      patch.died = -1000000000;
      if (!this.opened) {
        continue;
      }
      const list2 = [];
      seen.clear();
      for (const patch2 of list) {
        if (patch2.stood.prop === patch.stood.prop) {
          for (let i = 0; i < patch2.stood.at.length; i += 5) {
            seen.add(chooseOf(patch2.stood.at, i));
          }
        }
      }
      for (let i = 0; i < patch.stood.tint.length; i++) {
        if (!seen.has(chooseOf(patch.stood.at, i * 5))) {
          list2.push(i);
        }
      }
      if (!list2.length) {
        continue;
      }
      const patch2 = new Patch(makeChoose(patch.stood, list2), patch.born, prop);
      patch2.died = this.busyUntil = this.time + nodeFunctionsNumber3;
      prop.patches.push(patch2);
      prop.copies += list2.length;
    }
    if (list.length) {
      this.tiles.set(e, list);
    } else {
      this.tiles.delete(e);
    }
  }
  all() {
    for (const prop of this.list) {
      prop.dirty = true;
    }
  }
  shift(e, t, n) {
    for (const prop of this.list) {
      for (const copy of prop.drawn) {
        for (const r of ['view', 'fade']) {
          const { data, count } = copy[r];
          const { stride } = copy.layout;
          if (count) {
            for (let r = 0, i = 0; r < count; r++, i += stride) {
              data[i] -= e;
              data[i + 1] -= t;
              data[i + 2] -= n;
            }
            copy.show(r);
          }
        }
      }
    }
  }
  runs() {
    return this.list.flatMap((prop) => prop.drawn);
  }
  settled() {
    return this.list.every((prop) => !prop.dirty);
  }
  frame(e, t, n, r) {
    const list = this.list;
    const count = list.length;
    if (this.turns !== ctx.turns) {
      this.turns = ctx.turns;
      for (const prop of list) {
        prop.dirty = true;
      }
    }
    let o = 0;
    for (const prop of list) {
      if (prop.levels.length) {
        if (
          prop.dirty ||
          this.time >= prop.settles ||
          e.at.distanceTo(prop.seen.at) > prop.slack ||
          e.turned(prop.seen) > chooseNumber ||
          Math.abs(e.reach / prop.seen.reach - 1) > 0.04
        ) {
          o += this.choose(prop, e, t, n, r);
        }
      } else {
        prop.dirty = false;
      }
    }
    for (let i = 3; i < 12; i++) {
      this.fillPiece(i, t, n, r);
    }
    for (let i = 0; i < count && o < chooseNumber3; i++) {
      const list2 = list[(this.turn = (this.turn + 1) % count)];
      if (
        list2.levels.length &&
        (e.at.distanceTo(list2.seen.at) > list2.slack * 0.5 || e.turned(list2.seen) > chooseNumber * 0.5)
      ) {
        o += this.choose(list2, e, t, n, r);
      }
    }
  }
  choose(prop, t, n, r, i) {
    prop.seen.copy(t);
    prop.dirty = false;
    const { levels, drawn, patches, slack } = prop;
    const count = levels.length;
    const seen = prop.seen;
    const reach = seen.reach;
    const x = seen.at.x;
    const y = seen.at.y;
    const z = seen.at.z;
    const h = (prop.most + nodeFunctionsOf(prop.most)) / reach + slack;
    const g = (prop.low + prop.high) / 2;
    const distance = Math.hypot(prop.radius, (prop.high - prop.low) / 2);
    for (const part of drawn) {
      part.view.count = part.fade.count = 0;
    }
    prop.settles = settles;
    let v = 0;
    for (let count2 = patches.length - 1; count2 >= 0; count2--) {
      const patch = patches[count2];
      if (patch.died <= this.time) {
        prop.copies -= patch.stood.tint.length;
        patches[count2] = patches[patches.length - 1];
        patches.pop();
        continue;
      }
      if (
        patch.away(x, y, z) > h * h ||
        !seen.ball(
          (patch.x0 + patch.x1) / 2,
          (patch.y0 + patch.y1) / 2 + g * patch.big,
          (patch.z0 + patch.z1) / 2,
          patch.round + distance * patch.big,
        )
      ) {
        continue;
      }
      const radius = prop.radius * patch.big;
      if (
        patch.away(x, y, z) > 1600 &&
        ctx.soon.hidesBox(
          patch.x0 - radius,
          patch.x1 + radius,
          patch.y1 + prop.high * patch.big,
          patch.z0 - radius,
          patch.z1 + radius,
        )
      ) {
        continue;
      }
      const { at, tint } = patch.stood;
      const C = patch.died === 1000000000 && patch.born + 0.7 <= this.time;
      if (!C) {
        prop.settles = Math.min(
          prop.settles,
          patch.died === 1000000000 ? patch.born + nodeFunctionsNumber3 : patch.died,
        );
      }
      v += tint.length;
      for (let t = 0, s = 0; t < tint.length; t++, s += 5) {
        const v = at[s];
        const b = at[s + 1];
        const w = at[s + 2];
        const T = at[s + 4];
        const E = Math.sqrt((v - x) * (v - x) + (b - y) * (b - y) + (w - z) * (w - z));
        if (
          E > h ||
          distance * T < E * this.speck ||
          !seen.ball(v, b + g * T, w, distance * T) ||
          ctx.soon.hidesRound(v, w, prop.radius * T, b + prop.high * T)
        ) {
          continue;
        }
        const D = (E - slack) * reach;
        const O = (E + slack) * reach;
        for (let e = 0, to = 0; e < count && O >= to; to = levels[e++].to) {
          const to2 = levels[e].to;
          if (D < to2 + nodeFunctionsOf(to2)) {
            doChoose(
              C && to < this.whole && O <= to2 && (to === 0 || D >= to + nodeFunctionsOf(to))
                ? drawn[e].view
                : drawn[e].fade,
              v - n,
              b - r,
              w - i,
              at[s + 3],
              T,
              tint[t],
              to,
              to2,
              patch.born,
              patch.died,
            );
          }
        }
      }
    }
    for (const e of drawn) {
      e.show('view');
      e.show('fade');
    }
    return v;
  }
  fillPiece(e, t, n, r) {
    const piece = loadingTable.pieces[e];
    const shaded = this.shaded[e - 3];
    for (const stage of shaded) {
      stage.cast[e].count = 0;
    }
    if (piece.on || shaded.size) {
      if (piece.on) {
        for (const value of this.tiles.values()) {
          if (chooseOf2(value).meets(piece)) {
            for (const part of value) {
              const prop = part.prop;
              const prop2 = prop[piece.fine];
              if (prop2 >= 0 && part.shadow().meets(piece)) {
                const drawn = prop.drawn[prop2];
                this.fill(prop, part, piece, drawn.cast[e], t, n, r);
                shaded.add(drawn);
              }
            }
          }
        }
      }
      for (const stage of shaded) {
        stage.shade(e);
        if (!stage.cast[e].count) {
          shaded.delete(stage);
        }
      }
    }
  }
  shaded = Array.from(
    {
      length: 9,
    },
    () => new Set(),
  );
  fill(prop, patch, piece, view, i, a, o) {
    const s = (prop.low + prop.high) / 2;
    const distance = Math.hypot(prop.radius, (prop.high - prop.low) / 2);
    const { at, tint } = patch.stood;
    for (let e = 0, t = 0; e < tint.length; e++, t += 5) {
      const d = at[t + 4];
      if (loadingOf(piece, at[t], at[t + 1] + s * d, at[t + 2], distance * d)) {
        doChoose(
          view,
          at[t] - i,
          at[t + 1] - a,
          at[t + 2] - o,
          at[t + 3],
          d,
          tint[e],
          0,
          settles,
          -1000000000,
          settles,
        );
      }
    }
  }
  count(patch) {
    for (const prop of this.list) {
      patch.stood += prop.copies;
      for (const extra of prop.drawn) {
        patch.copies += extra.seen;
        patch.triangles += extra.seen * extra.weight;
      }
    }
  }
}
export function chooseOf2(value) {
  let cast = byKey.get(value);
  if (!cast) {
    byKey.set(value, (cast = new Cast()));
  }
  if (cast.turns !== getTurns()) {
    cast.clear();
    for (const part of value) {
      cast.add(part.shadow());
    }
  }
  return cast;
}
function isChoose(stood, pen) {
  if (stood.at.length !== pen.at.length) {
    return false;
  }
  for (let i = 0; i < stood.at.length; i++) {
    if (stood.at[i] !== pen.at[i]) {
      return false;
    }
  }
  for (let i = 0; i < stood.tint.length; i++) {
    if (stood.tint[i] !== pen.tint[i]) {
      return false;
    }
  }
  return true;
}
function makeChoose(stood, list) {
  const at = new Float32Array(list.length * 5);
  const tint = new Uint32Array(list.length);
  list.forEach((t, index) => {
    at.set(stood.at.subarray(t * 5, t * 5 + 5), index * 5);
    tint[index] = stood.tint[t];
  });
  return {
    prop: stood.prop,
    at,
    tint,
  };
}
function doChoose(view, t, n, r, i, a, tint, to, to2, born, died) {
  const next = view.next();
  const data = view.data;
  data[next] = t;
  data[next + 1] = n;
  data[next + 2] = r;
  data[next + 3] = i;
  data[next + 4] = a;
  data[next + 5] = tint;
  data[next + 6] = to;
  data[next + 7] = to2;
  data[next + 8] = born;
  data[next + 9] = died;
}
