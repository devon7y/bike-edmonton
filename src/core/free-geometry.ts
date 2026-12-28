// @ts-nocheck
import { promise } from './cull/packed-rows.ts';
import { letGo } from './let-go.ts';

const freeGeometryNumber = 1;
const freeGeometryNumber2 = 2;
const byKey = new WeakMap();
export function freeGeometryOf(renderer) {
  let t = byKey.get(renderer);
  if (!t) {
    byKey.set(renderer, (t = makeFreeGeometry(renderer)));
  }
  return t;
}
function makeFreeGeometry(renderer) {
  const stream = renderer._attributes;
  const backend = renderer.backend;
  const fn = (geometry) => Object.values(geometry.attributes).filter((value) => !promise.has(value));
  function upload(e) {
    if (stream) {
      for (const n of fn(e)) {
        stream.update(n, freeGeometryNumber);
      }
      if (e.index) {
        stream.update(e.index, freeGeometryNumber2);
      }
      for (const pen of e.index ? [...fn(e), e.index] : fn(e)) {
        const data = 'data' in pen ? pen.data : pen;
        const array = data.array;
        data.array = new array.constructor(0);
        letGo(array);
      }
    }
  }
  const byKey = new WeakMap();
  if (backend.gl && backend._createVao && backend._getVaoKey) {
    const fn = backend._createVao.bind(backend);
    const fn2 = backend._getVaoKey.bind(backend);
    backend._createVao = (n) => {
      const r = fn2(n);
      for (const e of n) {
        const list = byKey.get(e);
        if (list) {
          list.push(r);
        } else {
          byKey.set(e, [r]);
        }
      }
      return fn(n);
    };
  }
  function fn2(e) {
    const { gl, vaoCache } = backend;
    if (gl && vaoCache) {
      for (const n of fn(e)) {
        for (const e of byKey.get(n) ?? []) {
          if (vaoCache[e]) {
            gl.deleteVertexArray(vaoCache[e]);
            delete vaoCache[e];
          }
        }
        byKey.delete(n);
      }
    }
  }
  return {
    upload,
    corners(geometry, attribute) {
      if (!stream) {
        return;
      }
      if (geometry.index) {
        stream.delete(geometry.index);
      }
      geometry.setIndex(attribute);
      stream.update(attribute, freeGeometryNumber2);
      const array = attribute.array;
      attribute.array = new array.constructor(0);
      letGo(array);
    },
    free(child) {
      const geometry = child.geometry;
      fn2(geometry);
      geometry.dispose();
      for (const e of fn(geometry)) {
        stream?.delete(e);
      }
      if (geometry.index) {
        stream?.delete(geometry.index);
      }
      child.dispatchEvent({
        type: 'dispose',
      });
    },
  };
}
