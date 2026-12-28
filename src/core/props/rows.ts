// @ts-nocheck
import {
  BufferAttribute,
  IndirectStorageBufferAttribute,
  InstancedBufferGeometry,
  InstancedInterleavedBuffer,
  InterleavedBufferAttribute,
  Mesh,
  Sphere,
  Vector3,
} from 'three/webgpu';
import { Space } from '../cull/space.ts';
import { Order } from './order.ts';
import { meshOf } from './mesh-of.ts';
import '../loading.ts';
import { View2, cornersOf, isView, viewOf } from '../cull/view.ts';
import { drawListText } from '../draw-list.ts';

export function makeRows(group, t = false, renderer = null) {
  const byKey = new Map();
  const byKey2 = new Map();
  class a {
    runs = new Set();
    array;
    buffer;
    fields = [];
    end = 1;
    ranges = [];
    written = 0;
    layout;
    constructor(layout) {
      this.layout = layout;
      this.array = new Float32Array(4096 * layout.stride);
      this.renew();
    }
    renew() {
      const buffer = (this.buffer = new InstancedInterleavedBuffer(this.array, this.layout.stride));
      let t = 0;
      this.fields = this.layout.fields.map(([n, r]) => {
        const interleavedBufferAttribute = new InterleavedBufferAttribute(buffer, r, t);
        t += r;
        return [n, interleavedBufferAttribute];
      });
      for (const value of byKey2.values()) {
        if (value.layout === this.layout) {
          value.take(this);
          value.stale = 7;
        }
      }
    }
    put(e, out) {
      const { stride } = this.layout;
      const count = e.count;
      if (count > out.length) {
        let count2 = Math.max(8, out.length);
        while (count2 < count) {
          count2 *= 2;
        }
        out.length = count2;
        if (this.end + count2 > this.array.length / stride) {
          this.pack();
        } else {
          out.at = this.end;
          this.end += count2;
        }
      }
      this.lay(e, out);
      const range = (this.ranges[this.written] ??= {
        start: 0,
        count: 0,
      });
      range.start = out.at * stride;
      range.count = count * stride;
      this.written++;
    }
    lay(e, out) {
      const { data } = e;
      const array = this.array;
      const count = e.count * this.layout.stride;
      const at = out.at * this.layout.stride;
      for (let i = 0; i < count; i++) {
        array[at + i] = data[i];
      }
    }
    send() {
      const { updateRanges } = this.buffer;
      const { ranges, written } = this;
      if (!written) {
        return;
      }
      let start = Infinity;
      let end = 0;
      let end2 = 0;
      for (let i = 0; i < written; i++) {
        const range = ranges[i];
        start = Math.min(start, range.start);
        end = Math.max(end, range.start + range.count);
        end2 += range.count;
      }
      const s = updateRanges.length > 0;
      updateRanges.length = 0;
      if (s) {
        start = 0;
        end = this.end * this.layout.stride;
        end2 = end;
      }
      if (renderer || end - start < end2 * 4) {
        ranges[0].start = start;
        ranges[0].count = end - start;
        updateRanges.push(ranges[0]);
      } else {
        for (let i = 0; i < written; i++) {
          updateRanges.push(ranges[i]);
        }
      }
      this.buffer.needsUpdate = true;
      this.written = 0;
    }
    pack() {
      let e = 1;
      for (const run of this.runs) {
        for (const place of run.places) {
          e += place.length;
        }
      }
      let count = this.array.length / this.layout.stride;
      while (count < e * 1.5) {
        count *= 2;
      }
      this.array = new Float32Array(count * this.layout.stride);
      this.end = 1;
      for (const run of this.runs) {
        for (const [index, place] of run.places.entries()) {
          place.at = this.end;
          this.end += place.length;
          if (run.heaps[index].count <= place.length) {
            this.lay(run.heaps[index], place);
          }
        }
      }
      this.renew();
    }
  }
  const list = {
    all: 0,
    near: 1,
    none: 2,
  };
  const s = [0];
  class c {
    entries = [];
    stale = 7;
    vertices = 0;
    used = 0;
    held = new Map();
    order = null;
    free = [new Space(0), new Space(0)];
    meshes = [];
    uses = [];
    lists = [];
    layout;
    name;
    material;
    pool;
    constructor(name, geometry, material, layout, pool) {
      this.layout = layout;
      this.name = name;
      this.material = material;
      this.pool = pool;
      this.mesh('view');
      const geometry2 = this.meshes[0].geometry;
      if (renderer) {
        for (const [key, attribute] of Object.entries(geometry.attributes)) {
          const order = new Order(renderer, attribute.array.constructor, attribute.itemSize, attribute.normalized);
          this.held.set(key, order);
          geometry2.setAttribute(key, order.attribute);
        }
        geometry2.setIndex((this.order = new Order(renderer, Uint32Array, 1, false, true)).attribute);
      } else {
        for (const [key, attribute] of Object.entries(geometry.attributes)) {
          geometry2.setAttribute(
            key,
            new BufferAttribute(new attribute.array.constructor(0), attribute.itemSize, attribute.normalized),
          );
        }
        geometry2.setIndex(new BufferAttribute(new Uint32Array(), 1));
      }
    }
    mesh(use) {
      if (this.uses.includes(use)) {
        return;
      }
      const instancedBufferGeometry = new InstancedBufferGeometry();
      const mesh = meshOf(
        new Mesh(
          instancedBufferGeometry,
          this.layout.wrap(this.material, use === 'fade' || (!!renderer && use === 'view')),
        ),
        'props.' + this.name,
        use,
        this.layout,
      );
      const geometry = this.meshes[0]?.geometry;
      const c = use === 'view' || use === 'fade';
      const list = {
        attribute: new IndirectStorageBufferAttribute(new Uint32Array(), 5),
        offsets: [],
        pieces: c
          ? []
          : Array.from(
              {
                length: 12,
              },
              () => [],
            ),
        range: {
          start: 0,
          count: 0,
        },
      };
      if (geometry) {
        for (const key of Object.keys(geometry.attributes)) {
          instancedBufferGeometry.setAttribute(key, geometry.getAttribute(key));
        }
        instancedBufferGeometry.setIndex(geometry.getIndex());
      } else {
        for (const [e, t] of this.pool.fields) {
          instancedBufferGeometry.setAttribute(e, t);
        }
      }
      if (renderer) {
        instancedBufferGeometry.boundingSphere = new Sphere(new Vector3(), 10000);
      }
      this.uses.push(use);
      this.meshes.push(mesh);
      this.lists.push(list);
      group.add(mesh);
      if (t) {
        instancedBufferGeometry.setDrawRange(0, 3);
        instancedBufferGeometry.instanceCount = 1;
        mesh.userData[drawListText] = {
          get draws() {
            return list.attribute.array;
          },
          now: c ? list.offsets : s,
          stride: this.layout.stride,
        };
      }
      if (c) {
        return;
      }
      const fn = t
        ? (now) => {
            mesh.userData[drawListText].now = now;
          }
        : (indirectOffset) => {
            instancedBufferGeometry.indirectOffset = indirectOffset;
          };
      mesh.onBeforeShadow = (e, t, n, r) => {
        const piece = list.pieces[r.userData.piece];
        fn(piece?.length ? piece : s);
      };
      mesh.onAfterShadow = () => {
        fn(s);
      };
      list.offsets.push(0);
    }
    take(e) {
      for (const mesh of this.meshes) {
        for (const [n, r] of e.fields) {
          mesh.geometry.setAttribute(n, r);
        }
      }
    }
    append(attribute, list, n) {
      const r = n + list.length;
      if (r <= attribute.array.length) {
        attribute.array.set(list, n);
        attribute.addUpdateRange(n, list.length);
        attribute.needsUpdate = true;
        return attribute;
      }
      let count = Math.max(1024 * attribute.itemSize, attribute.array.length);
      while (count < r) {
        count *= 2;
      }
      const table = new attribute.array.constructor(count);
      table.set(attribute.array);
      table.set(list, n);
      return new BufferAttribute(table, attribute.itemSize, attribute.normalized);
    }
    room(e, t) {
      const free = this.free[e];
      const take = free.take(t);
      if (take >= 0) {
        return take;
      }
      const i = Math.ceil(((free.size + t) * 1.12) / 256) * 256;
      for (const t of e ? [this.order] : this.held.values()) {
        t.widen(i);
      }
      free.grow(i);
      return free.take(t);
    }
    hold(run, list2) {
      const length = list2.reduce((sum, mesh) => sum + cornersOf(mesh.geometry), 0);
      const first = this.room(1, length);
      const list3 = new Uint32Array(length);
      const list4 = [0, 0, 0];
      const own = [];
      let c = 0;
      for (const e of [0, 1, 2]) {
        for (const { geometry, shadow } of list2) {
          if (list[shadow] === e) {
            const count = geometry.getAttribute('position').count;
            const at = this.room(0, count);
            const index = geometry.getIndex();
            const start = geometry.drawRange.start;
            own.push({
              at,
              n: count,
            });
            for (const [e, extra] of this.held) {
              let attribute = geometry.getAttribute(e);
              if (attribute.isInterleavedBufferAttribute) {
                attribute = attribute.clone();
              }
              extra.put(at, attribute.array);
            }
            for (let i = 0, corners = cornersOf(geometry); i < corners; i++) {
              list3[c++] = (index ? index.array[start + i] : start + i) + at;
            }
            for (const e of viewOf(shadow)) {
              this.mesh(e);
            }
          }
        }
        list4[e] = c;
      }
      this.order.put(first, list3);
      this.entries.push({
        run,
        first,
        base: 0,
        own,
        length,
        counts: {
          view: list4[2],
          fade: list4[2],
          near: list4[1],
          wide: list4[0],
        },
      });
      this.lengthen();
    }
    add(run, r) {
      if (renderer) {
        this.hold(run, r);
        return;
      }
      const used = this.used;
      const base = t ? 0 : this.vertices;
      const list2 = [0, 0, 0];
      for (const e of [0, 1, 2]) {
        for (const { geometry, shadow } of r) {
          if (list[shadow] === e) {
            this.put(geometry, base);
            for (const e of viewOf(shadow)) {
              this.mesh(e);
            }
          }
        }
        list2[e] = this.used - used;
      }
      this.entries.push({
        run,
        first: used,
        base,
        own: [],
        length: 0,
        counts: {
          view: list2[2],
          fade: list2[2],
          near: list2[1],
          wide: list2[0],
        },
      });
      this.lengthen();
    }
    put(geometry, t) {
      const count = geometry.getAttribute('position').count;
      const geometry2 = this.meshes[0].geometry;
      for (const key of Object.keys(geometry2.attributes)) {
        if (this.layout.fields.some(([e]) => e === key)) {
          continue;
        }
        let attribute = geometry.getAttribute(key);
        if (attribute.isInterleavedBufferAttribute) {
          attribute = attribute.clone();
        }
        const append = this.append(geometry2.getAttribute(key), attribute.array, this.vertices * attribute.itemSize);
        for (const mesh of this.meshes) {
          mesh.geometry.setAttribute(key, append);
        }
      }
      const start = geometry.drawRange.start;
      const corners = cornersOf(geometry);
      const index = geometry.getIndex();
      const from = Uint32Array.from(
        {
          length: corners,
        },
        (e, n) => (index ? index.array[start + n] : start + n) + this.vertices - t,
      );
      const append = this.append(geometry2.getIndex(), from, this.used);
      for (const mesh of this.meshes) {
        mesh.geometry.setIndex(append);
      }
      this.vertices += count;
      this.used += corners;
    }
    lengthen() {
      for (const [index, list] of this.lists.entries()) {
        const r = (1 + this.entries.length * Math.max(1, list.pieces.length)) * 5;
        if (!(r <= list.attribute.array.length)) {
          list.attribute = new IndirectStorageBufferAttribute(new Uint32Array(Math.max(160, r * 2)), 5);
          if (!t) {
            this.meshes[index].geometry.setIndirect(list.attribute, list.offsets);
          }
        }
      }
    }
    remove(e) {
      for (let count = this.entries.length - 1; count >= 0; count--) {
        if (this.entries[count].run === e) {
          const [e] = this.entries.splice(count, 1);
          if (!renderer) {
            continue;
          }
          for (const { at, n } of e.own) {
            this.free[0].give(at, n);
          }
          this.free[1].give(e.first, e.length);
        }
      }
    }
    write(list, t, n, r, list2) {
      let length = 0;
      for (const entry of this.entries) {
        const count = entry.run.heaps[r].count;
        const count2 = entry.counts[n];
        const l = (t + length) * 5;
        if (count && count2) {
          list[l] = count2;
          list[l + 1] = count;
          list[l + 2] = entry.first;
          list[l + 3] = entry.base;
          list[l + 4] = entry.run.places[r].at;
          list2[length++] = l * 4;
          this.weight += count2 * count;
        }
      }
      list2.length = length;
      return length;
    }
    weight = 0;
    list() {
      const { stale } = this;
      this.stale = 0;
      if (!this.entries.length) {
        for (const mesh of this.meshes) {
          mesh.visible = false;
        }
      } else {
        for (let i = 0; i < this.meshes.length; i++) {
          if (!(stale & (this.uses[i] === 'view' ? 1 : this.uses[i] === 'fade' ? 2 : 4))) {
            continue;
          }
          const { attribute, offsets, pieces, range } = this.lists[i];
          const array = attribute.array;
          const mesh = this.meshes[i];
          const use = this.uses[i];
          const entry = this.entries[0];
          array[0] = entry.counts.view;
          array[1] = 1;
          array[2] = entry.first;
          array[3] = entry.base;
          array[4] = 0;
          let d = 1;
          let into = 0;
          this.weight = 0;
          if (!pieces.length) {
            d += this.write(array, d, use, use === 'view' ? 0 : 1, offsets);
            if (d === 1) {
              offsets[0] = 0;
            }
          } else {
            for (let i = 0; i < 12; i++) {
              const write = isView(use, i) ? this.write(array, d, use, 2 + i, pieces[i]) : (pieces[i].length = 0);
              d += write;
              if (write) {
                into |= 1 << i;
              }
            }
          }
          mesh.userData.into = into;
          mesh.visible = d > 1;
          range.count = d * 5;
          attribute.updateRanges.length = 0;
          attribute.updateRanges.push(range);
          attribute.needsUpdate = true;
          mesh.geometry.instanceCount = t
            ? 1
            : Math.max(0.000001, this.weight / Math.max(1, mesh.geometry.getIndex().count));
        }
      }
    }
    show() {
      for (const mesh of this.meshes) {
        mesh.visible = true;
      }
    }
    drawn() {
      let e = 0;
      for (const entry of this.entries) {
        for (const heap of entry.run.heaps) {
          if (heap.count) {
            e++;
          }
        }
      }
      return e;
    }
  }
  class l extends View2 {
    heaps = [this.view, this.fade, ...this.cast];
    places = this.heaps.map(() => ({
      at: 0,
      length: 0,
      told: 0,
    }));
    pool;
    into = [];
    constructor(e, piece, layout) {
      super(e, piece, layout);
      let pool = byKey.get(layout);
      if (!pool) {
        byKey.set(layout, (pool = new a(layout)));
      }
      this.pool = pool;
      pool.runs.add(this);
      const byKey3 = new Map();
      for (const { geometry, material, shadow = 'all' } of piece.parts) {
        let t = layout.stride + '/' + material.uuid;
        for (const e of Object.keys(geometry.attributes).sort()) {
          const attribute = geometry.getAttribute(e);
          t += '/' + e + attribute.itemSize + attribute.array.constructor.name + attribute.normalized;
        }
        let u = byKey2.get(t);
        if (!u) {
          byKey2.set(t, (u = new c(material.name || e, geometry, material, layout, pool)));
        }
        const list = byKey3.get(u);
        if (list) {
          list.push({
            geometry,
            shadow,
          });
        } else {
          byKey3.set(u, [
            {
              geometry,
              shadow,
            },
          ]);
        }
      }
      for (const [e, t] of byKey3) {
        e.add(this, t);
        this.into.push(e);
      }
    }
    show(e) {
      this.put(e === 'view' ? 0 : 1);
    }
    shade(e) {
      this.put(2 + e);
    }
    put(e) {
      const { count } = this.heaps[e];
      const place = this.places[e];
      const { at } = place;
      if (count) {
        this.pool.put(this.heaps[e], place);
      }
      if (count !== place.told || at !== place.at) {
        place.told = count;
        for (const square of this.into) {
          square.stale |= e ? (e === 1 ? 2 : 4) : 1;
        }
      }
    }
    drop() {
      this.pool.runs.delete(this);
      for (const square of this.into) {
        square.remove(this);
        square.stale = 7;
      }
    }
  }
  return {
    make: (e, t, n) => new l(e, t, n),
    flush() {
      for (const value of byKey.values()) {
        value.send();
      }
      for (const value of byKey2.values()) {
        if (value.stale) {
          value.list();
        }
      }
    },
    touch() {
      for (const value of byKey2.values()) {
        value.show();
      }
    },
    draws() {
      let e = 0;
      for (const prop of byKey2.values()) {
        e += prop.drawn();
      }
      return e;
    },
  };
}
