// @ts-nocheck
import { InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Mesh } from 'three/webgpu';
import { meshOf } from './mesh-of.ts';
import '../loading.ts';
import { View, View2, isView, viewOf } from '../cull/view.ts';

const meshesList = ['view', 'fade', 'near', 'wide'];
export function makeMeshes(group) {
  const seen = new Set();
  class n extends View2 {
    buffers = [];
    meshes = [];
    constructor(e, n, r) {
      super(e, n, r);
      seen.add(this);
      for (const e of meshesList) {
        this.build(e);
      }
    }
    all = new View(this.layout.stride);
    into = 0;
    stale = false;
    copies(e) {
      return e === 'view' ? this.view : e === 'fade' ? this.fade : this.all;
    }
    shade(e) {
      const t = 1 << e;
      const n = this.cast[e].count > 0;
      if (n || this.into & t) {
        this.into = n ? this.into | t : this.into & ~t;
        this.stale = true;
      }
    }
    gather() {
      if (!this.stale) {
        return;
      }
      this.stale = false;
      const {
        all,
        layout: { stride },
      } = this;
      all.count = 0;
      for (let i = 0; i < 12; i++) {
        for (let i2 = 0; i2 < this.cast[i].count; i2++) {
          const next = all.next();
          for (let i3 = 0; i3 < stride; i3++) {
            all.data[next + i3] = this.cast[i].data[i2 * stride + i3];
          }
        }
      }
      this.put('near');
      this.put('wide');
    }
    build(use) {
      for (let count = this.meshes.length - 1; count >= 0; count--) {
        if (this.meshes[count].use === use) {
          group.remove(this.meshes[count].mesh);
          this.meshes.splice(count, 1);
        }
      }
      const buffer = (this.buffers[meshesList.indexOf(use)] = new InstancedInterleavedBuffer(
        this.copies(use).data,
        this.layout.stride,
      ));
      let r = 0;
      const i = this.layout.fields.map(([e, t]) => {
        const interleavedBufferAttribute = new InterleavedBufferAttribute(buffer, t, r);
        r += t;
        return [e, interleavedBufferAttribute];
      });
      for (const { geometry, material, shadow = 'all' } of this.level.parts) {
        if (!viewOf(shadow).includes(use)) {
          continue;
        }
        const instancedBufferGeometry = new InstancedBufferGeometry();
        for (const key of Object.keys(geometry.attributes)) {
          instancedBufferGeometry.setAttribute(key, geometry.getAttribute(key));
        }
        for (const [e, t] of i) {
          instancedBufferGeometry.setAttribute(e, t);
        }
        instancedBufferGeometry.setIndex(geometry.getIndex());
        instancedBufferGeometry.setDrawRange(geometry.drawRange.start, geometry.drawRange.count);
        instancedBufferGeometry.instanceCount = 0;
        const mesh = meshOf(
          new Mesh(instancedBufferGeometry, this.layout.wrap(material, use === 'fade')),
          'prop.' + this.name,
          use,
          this.layout,
        );
        group.add(mesh);
        this.meshes.push({
          mesh,
          use,
        });
      }
    }
    show(e) {
      this.put(e);
    }
    put(use) {
      const copies = this.copies(use);
      const index = meshesList.indexOf(use);
      if (this.buffers[index].array !== copies.data) {
        this.build(use);
      }
      if (copies.count) {
        const buffer = this.buffers[index];
        buffer.clearUpdateRanges();
        buffer.addUpdateRange(0, copies.count * this.layout.stride);
        buffer.needsUpdate = true;
      }
      for (const mesh of this.meshes) {
        if (
          mesh.use === use &&
          ((mesh.mesh.geometry.instanceCount = copies.count),
          (mesh.mesh.visible = copies.count > 0),
          copies === this.all)
        ) {
          let into = 0;
          for (let i = 0; i < 12; i++) {
            if (this.into & (1 << i) && isView(use, i)) {
              into |= 1 << i;
            }
          }
          mesh.mesh.userData.into = into;
        }
      }
    }
    drop() {
      for (const { mesh } of this.meshes) {
        group.remove(mesh);
      }
      seen.delete(this);
    }
  }
  return {
    make: (e, t, r) => new n(e, t, r),
    flush() {
      for (const span of seen) {
        span.gather();
      }
    },
    touch() {
      for (const parse of seen) {
        for (const { mesh } of parse.meshes) {
          mesh.visible = true;
        }
      }
    },
    draws() {
      let e = 0;
      for (const part of seen) {
        for (const { use } of part.meshes) {
          if (use === 'view' ? part.view.count : use === 'fade' ? part.fade.count : part.shades) {
            e++;
          }
        }
      }
      return e;
    },
  };
}
