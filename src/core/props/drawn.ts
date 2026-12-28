// @ts-nocheck
import { loadingTable } from '../loading.ts';
import { nodeFunctionsNumber3, nodeFunctionsOf } from '../node-functions.ts';
import { letGo } from '../let-go.ts';
import { View2, layout } from '../cull/view.ts';
import { Choose2, chooseOf2, getCame, settles } from './choose.ts';
import { bar } from '../cull/run.ts';
import { ctx } from '../cull/sight.ts';
import '../cull/kinds.ts';
import {
  size,
  viewShaderNumber2,
  viewShaderNumber3,
  viewShaderNumber4,
  viewShaderNumber7,
  viewShaderNumber8,
} from '../cull/view-shader.ts';
import { Shaders, doShapes } from '../cull/shapes.ts';
import { Space } from '../cull/space.ts';

const drawnNumber = 4000;
const at = new Float32Array();
const drawnNumber2 = 40;
const space = new Space(size);
space.take(1);
class Drawn extends View2 {
  shape;
  row = 0;
  at = new Uint32Array(5);
  city;
  gone;
  constructor(e, t, n, layout2, city, shape, gone) {
    super(e, t, layout2);
    this.city = city;
    this.gone = gone;
    this.shape = shape;
    if (layout2 === layout) {
      this.row = Math.max(0, space.take(1));
      city.tell(this.row, n, t.to);
    }
  }
  show() {}
  shade() {}
  drop() {
    this.gone(this);
    doShapes(this.city.store, this.shape);
    if (this.row) {
      space.give(this.row, 1);
    }
    this.city.changed();
  }
}
export class Drawn2 extends Choose2 {
  private uploadRows = new Float32Array(0);
  city;
  spots = new Space(viewShaderNumber3 - viewShaderNumber2);
  lots = new WeakMap();
  going = new Set();
  keeps = true;
  left = Infinity;
  turned = -1;
  reached = 1;
  eye = null;
  looked = 0;
  constructor(drawer, t, city) {
    super(drawer, t);
    this.city = city;
    city.givers.push(this);
  }
  shift() {}
  frame(eye) {
    this.eye = eye;
    if (this.turned !== ctx.turns || Math.abs(eye.reach / this.reached - 1) > 0.005) {
      this.turned = ctx.turns;
      this.reached = eye.reach;
      this.city.changed();
    }
    this.left = this.atOnce ? Infinity : drawnNumber;
    for (const prop of this.list) {
      if (prop.dirty || this.time >= prop.settles) {
        this.tidy(prop);
      }
    }
  }
  tidy(prop) {
    const { patches } = prop;
    const { store } = this.city;
    prop.dirty = false;
    prop.settles = settles;
    for (let count = patches.length - 1; count >= 0; count--) {
      const patch = patches[count];
      if (patch.died <= this.time) {
        prop.copies -= patch.stood.tint.length;
        patches[count] = patches[patches.length - 1];
        patches.pop();
        if (patch.first >= 0) {
          store.standing.space.give(patch.first, patch.stood.tint.length);
        }
        if (patch.row >= 0) {
          this.spots.give(patch.row, 1);
        }
        patch.first = patch.row = -1;
        this.going.delete(patch);
      } else {
        if (patch.first < 0) {
          if (this.left > 0 || (this.eye && patch.away(this.eye.at.x, this.eye.at.y, this.eye.at.z) < 2500)) {
            this.left -= patch.stood.tint.length;
            this.send(patch);
          } else {
            prop.dirty = true;
          }
        }
        if (patch.row >= 0 && (patch.born !== patch.toldBorn || patch.died !== patch.toldDied)) {
          this.city.tell(viewShaderNumber2 + patch.row, (patch.toldBorn = patch.born), (patch.toldDied = patch.died));
        }
        if (patch.born + 0.7 > this.time) {
          prop.settles = Math.min(prop.settles, patch.born + nodeFunctionsNumber3);
        }
        if (patch.died !== 1000000000) {
          this.going.add(patch);
          prop.settles = Math.min(prop.settles, patch.died);
        }
      }
    }
    this.city.changed();
  }
  send(patch) {
    const { at: at2, tint } = patch.stood;
    const count = tint.length;
    if (this.uploadRows.length < count * 8) {
      this.uploadRows = new Float32Array(Math.max(count * 8, this.uploadRows.length * 2, 256));
    }
    const list = this.uploadRows;
    patch.row = this.spots.take(1);
    patch.first = this.city.store.standing.take(count);
    for (let a = 0, o = 0, s = 0; a < count; a++, o += 5, s += 8) {
      const r = Math.floor(at2[o] / 128);
      const c = Math.floor(at2[o + 2] / 128);
      list[s] = at2[o] - r * 128;
      list[s + 1] = at2[o + 1];
      list[s + 2] = at2[o + 2] - c * 128;
      list[s + 3] = at2[o + 3];
      list[s + 4] = at2[o + 4];
      list[s + 5] = tint[a];
      list[s + 6] = (r + viewShaderNumber4) * 2 * viewShaderNumber4 + c + viewShaderNumber4;
      list[s + 7] = Math.max(0, patch.row);
    }
    this.city.store.standing.write(0, patch.first, list, 0, count);
    if (patch.stood.stays) {
      letGo(at2);
      patch.stood.at = at;
    }
  }
  lot(e) {
    let lot = this.lots.get(e);
    if (lot?.came === getCame()) {
      return lot;
    }
    let made = 0;
    for (const thing of e) {
      made += thing.prop.made;
    }
    if (!lot) {
      this.lots.set(
        e,
        (lot = {
          box: new Float64Array(6),
          patches: [...e],
          last: 0,
          came: 0,
          made: -1,
        }),
      );
    }
    lot.came = getCame();
    if (lot.made === made) {
      return lot;
    }
    const { box } = lot;
    lot.made = made;
    lot.last = 0;
    box.fill(Infinity, 0, 3);
    box.fill(-1 / 0, 3);
    for (const { prop, x0, y0, z0, x1, y1, z1, big } of e) {
      const radius = prop.radius * big;
      box[0] = Math.min(box[0], x0 - radius);
      box[1] = Math.min(box[1], y0 + prop.low * big);
      box[2] = Math.min(box[2], z0 - radius);
      box[3] = Math.max(box[3], x1 + radius);
      box[4] = Math.max(box[4], y1 + prop.high * big);
      box[5] = Math.max(box[5], z1 + radius);
      lot.last = Math.max(lot.last, prop.most + nodeFunctionsOf(prop.most));
    }
    lot.patches.sort((a, b) => b.prop.most - a.prop.most);
    return lot;
  }
  view(world) {
    const { eye } = this;
    if (!eye) {
      return;
    }
    const {
      reach,
      at: { x, y, z },
    } = eye;
    this.looked = 0;
    for (const value of this.tiles.values()) {
      const { box, last, patches } = this.lot(value);
      const l = Math.max(box[0] - x, 0, x - box[3]);
      const u = Math.max(box[1] - y, 0, y - box[4]);
      const d = Math.max(box[2] - z, 0, z - box[5]);
      const f = (Math.sqrt(l * l + u * u + d * d) - 1) * reach;
      if (!(
        f > last ||
        !world.sees(box[0], box[1], box[2], box[3], box[4], box[5]) ||
        (f > drawnNumber2 && ctx.soon.hidesBox(box[0], box[3], box[4], box[2], box[5]))
      )) {
        for (const patch of patches) {
          const { most } = patch.prop;
          if (most + nodeFunctionsOf(most) < f) {
            break;
          }
          this.add(world, patch, x, y, z, reach);
        }
      }
    }
    for (const t of this.going) {
      this.add(world, t, x, y, z, reach);
    }
  }
  add(world, patch, n, r, i, a) {
    const { prop } = patch;
    const { levels, drawn } = prop;
    const l = (prop.most + nodeFunctionsOf(prop.most)) / a + 1;
    if (!levels.length || patch.first < 0) {
      return;
    }
    const away = patch.away(n, r, i);
    if (away > l * l) {
      return;
    }
    const radius = prop.radius * patch.big;
    const y1 = patch.y1 + prop.high * patch.big;
    if (
      !world.sees(
        patch.x0 - radius,
        patch.y0 + prop.low * patch.big,
        patch.z0 - radius,
        patch.x1 + radius,
        y1,
        patch.z1 + radius,
      )
    ) {
      return;
    }
    const p = (patch.x0 + patch.x1) / 2 - n;
    const m = (patch.y0 + patch.y1) / 2 - r;
    const h = (patch.z0 + patch.z1) / 2 - i;
    const g = (Math.sqrt(away) - 1) * a;
    const _ = (Math.sqrt(p * p + m * m + h * h) + patch.round + 1) * a;
    const v = patch.died === 1000000000 && patch.born + 0.7 <= this.time;
    const count = patch.stood.tint.length;
    for (let n = 0, to = 0; n < levels.length && _ > to; to = levels[n++].to) {
      const to2 = levels[n].to;
      const to3 = to > 0 ? to + nodeFunctionsOf(to) : 0;
      if (g >= to2 + nodeFunctionsOf(to2)) {
        continue;
      }
      const { shape, row } = drawn[n];
      this.looked += count;
      const u = v && _ >= to3 && g <= to2;
      const p = !v || g < to3 || _ > to2;
      for (const run of shape.runs) {
        if (
          this.city.dear(run.channel) &&
          ctx.soon.hidesBox(patch.x0 - radius, patch.x1 + radius, y1, patch.z0 - radius, patch.z1 + radius)
        ) {
          continue;
        }
        const r = world.flags(run.channel) | 1024;
        if (u) {
          world.add(run.channel, run, r, patch.first, count, row);
        }
        if (p) {
          world.add(run.channel + 1, run, r | viewShaderNumber7, patch.first, count, row);
        }
      }
    }
  }
  shade(buildings, t, n) {
    const piece = t >= 3 && t < 12 ? loadingTable.pieces[t] : undefined;
    if (piece) {
      for (const value of this.tiles.values()) {
        if (chooseOf2(value).meets(piece)) {
          for (const patch of value) {
            const prop = patch.prop[piece.fine];
            if (!(prop < 0 || patch.first < 0 || patch.died !== 1000000000 || !patch.shadow().meets(piece))) {
              for (const run of patch.prop.drawn[prop].shape.runs) {
                if (run.casts === bar.all || (!n && run.casts === bar.near)) {
                  buildings.add(
                    run.channel,
                    run,
                    buildings.flags(run.channel) | 1024 | viewShaderNumber8,
                    patch.first,
                    patch.stood.tint.length,
                    0,
                  );
                }
              }
            }
          }
        }
      }
    }
  }
  count(patch) {
    for (const prop of this.list) {
      patch.stood += prop.copies;
    }
    patch.copies += this.looked;
  }
}
export function makeDrawn(city, group) {
  const shaders = new Shaders();
  const fn = (n) => (r, i, a) => city.listOf(group, r, i, n, a);
  const seen = new Set();
  const byKey = new Map();
  let list = new Float32Array();
  let stride = 0;
  city.givers.push({
    view(buildings) {
      for (const part of seen) {
        for (const n of [0, 1]) {
          const { count } = n ? part.fade : part.view;
          if (count) {
            for (const run of part.shape.runs) {
              buildings.add(run.channel + n, run, buildings.flags(run.channel) | 2048, part.at[n], count, size);
            }
          }
        }
      }
    },
    shade(buildings, t, n) {
      if (!(t >= 3)) {
        for (const stage of seen) {
          const { count } = stage.cast[t];
          if (count) {
            for (const run of stage.shape.runs) {
              if (run.casts === bar.all || (!n && run.casts === bar.near)) {
                buildings.add(run.channel, run, buildings.flags(run.channel) | 2048, stage.at[2 + t], count, size);
              }
            }
          }
        }
      }
    },
  });
  return {
    shaped: (e, layout) => shaders.done(e, fn(layout)),
    make(t, o, layout2) {
      const l = t + (layout2 === layout ? '' : ' moving');
      const u = byKey.get(l) ?? 0;
      byKey.set(l, o.to);
      const d = new Drawn(t, o, u, layout2, city, shaders.shape(city.store, o, fn(layout2)), (e) => {
        seen.delete(e);
        byKey.delete(l);
      });
      if (layout2 !== layout) {
        seen.add(d);
        stride = layout2.stride;
      }
      return d;
    },
    flush() {
      let t = 0;
      for (const part of seen) {
        part.at[0] = t;
        t += part.view.count;
        part.at[1] = t;
        t += part.fade.count;
        for (let i = 0; i < 3; i++) {
          part.at[2 + i] = t;
          t += part.cast[i].count;
        }
      }
      if (t * stride > list.length) {
        list = new Float32Array(Math.max(1024, t * 2) * stride);
      }
      let n = 0;
      const fn = (list2, t) => {
        for (let i = 0; i < t * stride; i++) {
          list[n++] = list2[i];
        }
      };
      for (const part of seen) {
        fn(part.view.data, part.view.count);
        fn(part.fade.data, part.fade.count);
        for (let i = 0; i < 3; i++) {
          fn(part.cast[i].data, part.cast[i].count);
        }
      }
      city.moves(list, n);
      for (const stage of seen) {
        let n = 0;
        for (let i = 0; i < 3; i++) {
          if (stage.cast[i].count) {
            n |= 1 << i;
          }
        }
        if (n) {
          for (const run of stage.shape.runs) {
            if (run.casts !== bar.none) {
              city.casts(run.channel, n);
            }
          }
        }
      }
      city.ready();
    },
    touch() {},
    draws: () => city.drawn(),
  };
}
