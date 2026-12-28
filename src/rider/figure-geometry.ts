// @ts-nocheck
import { BufferAttribute, BufferGeometry, InterleavedBuffer, InterleavedBufferAttribute, Vector3 } from 'three/webgpu';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { gunzipOf2 } from '../core/gunzip.ts';
import { inSlices } from '../core/work.ts';

const figureGeometryTable = {
  i2: Int16Array,
  u2: Uint16Array,
  i1: Int8Array,
  u1: Uint8Array,
  f4: Float32Array,
};
export const figureGeometryNumber = 0.125;
export const makePoint = (at) => new Vector3(...at);
export async function figureGeometryOf(bytes) {
  const [t] = await Promise.all([gunzipOf2(bytes), MeshoptDecoder.ready]);
  return inSlices(makeFigureGeometry(t));
}
function* makeFigureGeometry(e) {
  const t = new DataView(e).getUint32(4, true);
  const n = 8 + t;
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(e, 8, t)));
  const shapes = {};
  const fn = ([t, r]) => new Uint8Array(e, n + t, r);
  for (const mesh of parse.meshes) {
    const list = [];
    for (const [key, attribute] of Object.entries(mesh.attributes)) {
      yield;
      const array = figureGeometryTable[attribute.kind];
      const width = attribute.width * array.BYTES_PER_ELEMENT;
      const s = new Uint8Array(mesh.count * width);
      MeshoptDecoder.decodeVertexBuffer(s, mesh.count, width, fn(attribute.data));
      let array2 = new array(s.buffer);
      let width2 = attribute.width;
      if (attribute.scale) {
        const list = new Float32Array(mesh.count * 3);
        for (let i = 0; i < mesh.count; i++) {
          for (let i2 = 0; i2 < 3; i2++) {
            list[i * 3 + i2] = array2[i * attribute.width + i2] * attribute.scale;
          }
        }
        array2 = list;
        width2 = 3;
      }
      list.push([key, new BufferAttribute(array2, width2, attribute.normalized)]);
    }
    const list2 = [];
    for (const level of mesh.levels) {
      yield;
      const e = new Uint8Array(level.count * 4);
      MeshoptDecoder.decodeIndexBuffer(e, level.count, 4, fn(level.data));
      list2.push({
        name: level.name,
        index: new Uint32Array(e.buffer),
      });
    }
    const index = list.findIndex(([e]) => e === 'crease');
    const fn2 = (e) => list.find(([t]) => t === e)[1].array;
    if (index >= 0) {
      list.splice(
        index,
        1,
        ...(yield* listFigureGeometry(
          fn2('position'),
          fn2('normal'),
          list[index][1].array,
          fn2('bone'),
          fn2('share'),
          parse.bent,
          list2.map((e) => e.index),
        )),
      );
    }
    for (const r of list2) {
      const geometry = new BufferGeometry();
      for (const [e, r] of list) {
        geometry.setAttribute(e, r);
      }
      geometry.setIndex(new BufferAttribute(r.index, 1));
      geometry.name = 'rider.' + mesh.name + '.' + r.name;
      shapes[mesh.name + '.' + r.name] = geometry;
    }
  }
  const { count, scalp, place, look } = parse.strands;
  const u = new Uint8Array(count * 24);
  const look2 = new Uint8Array(count * 8);
  MeshoptDecoder.decodeVertexBuffer(u, count, 24, fn(place));
  MeshoptDecoder.decodeVertexBuffer(look2, count, 8, fn(look));
  const place2 = new Int16Array(u.buffer);
  for (let i = 0; i < place2.length; i += 12) {
    for (let i2 = 3; i2 < 12; i2++) {
      place2[i + i2] += place2[i + i2 - 3];
    }
  }
  return {
    bends: parse.bends,
    shut: parse.shut,
    bones: parse.bones,
    grips: parse.grips,
    shapes,
    strands: {
      count,
      scalp,
      place: place2,
      look: look2,
    },
  };
}
function* listFigureGeometry(list, list2, array, list3, list4, bent, s) {
  const count = list.length / 3;
  const list5 = new Int16Array(count * 12);
  const list6 = new Uint32Array(count);
  const byKey = new Map();
  for (let i = 0; i < count; i++) {
    if ((i & 1023) == 1023) {
      yield;
    }
    const n =
      (Math.round(list[i * 3] * 8192) + 16384) * 1073741824 +
      (Math.round(list[i * 3 + 1] * 8192) + 16384) * 32768 +
      Math.round(list[i * 3 + 2] * 8192) +
      16384;
    const r = byKey.get(n);
    if (r === undefined) {
      byKey.set(n, i);
      list6[i] = i;
    } else {
      list6[i] = r;
    }
  }
  const list7 = new Float32Array(count * 3);
  const list8 = new Float32Array(count * 3);
  const list9 = new Float64Array(12);
  const fn = (e, list) => {
    list9.fill(0);
    for (let n = e * 4; n < e * 4 + 4; n++) {
      for (let i = 0, r = list3[n] * 12, o = list4[n] / 255; o && i < 12; i++) {
        list9[i] += list[r + i] * o;
      }
    }
  };
  for (let i = 0; i < 2; i++) {
    const bent2 = bent[i];
    for (let i2 = 0; i2 < count; i2++) {
      if ((i2 & 1023) == 1023) {
        yield;
      }
      for (let i3 = 0; i3 < 3; i3++) {
        list5[i2 * 12 + i * 6 + i3] = Math.round((array[i2 * 8 + i * 4 + i3] / 4000 / figureGeometryNumber) * 32767);
      }
      const a = list[i2 * 3] + array[i2 * 8 + i * 4] / 4000;
      const o = list[i2 * 3 + 1] + array[i2 * 8 + i * 4 + 1] / 4000;
      const s = list[i2 * 3 + 2] + array[i2 * 8 + i * 4 + 2] / 4000;
      fn(i2, bent2);
      for (let i = 0; i < 3; i++) {
        list7[i2 * 3 + i] = list9[i * 4] * a + list9[i * 4 + 1] * o + list9[i * 4 + 2] * s + list9[i * 4 + 3];
      }
    }
    list8.fill(0);
    for (const list of s) {
      for (let i = 0; i < list.length; i += 3) {
        if (i % 12288 == 0) {
          yield;
        }
        const n = list[i] * 3;
        const r = list[i + 1] * 3;
        const i2 = list[i + 2] * 3;
        const a = list7[r] - list7[n];
        const o = list7[r + 1] - list7[n + 1];
        const s = list7[r + 2] - list7[n + 2];
        const c = list7[i2] - list7[n];
        const l = list7[i2 + 1] - list7[n + 1];
        const d = list7[i2 + 2] - list7[n + 2];
        const m = o * d - s * l;
        const h = s * c - a * d;
        const g = a * l - o * c;
        for (let i2 = 0; i2 < 3; i2++) {
          const r = list6[list[i + i2]] * 3;
          list8[r] += m;
          list8[r + 1] += h;
          list8[r + 2] += g;
        }
      }
    }
    for (let i2 = 0; i2 < count; i2++) {
      if ((i2 & 2047) == 2047) {
        yield;
      }
      if (
        !array[i2 * 8] &&
        !array[i2 * 8 + 1] &&
        !array[i2 * 8 + 2] &&
        !array[i2 * 8 + 4] &&
        !array[i2 * 8 + 5] &&
        !array[i2 * 8 + 6]
      ) {
        for (let i3 = 0; i3 < 3; i3++) {
          list5[i2 * 12 + i * 6 + 3 + i3] = list2[i2 * 4 + i3] * 258;
        }
        continue;
      }
      const a = list6[i2] * 3;
      const o = list8[a];
      const s = list8[a + 1];
      const c = list8[a + 2];
      fn(i2, bent2);
      const [d, f, g, , _, v, y, , b, x, S] = list9;
      const C = v * S - y * x;
      const w = y * b - _ * S;
      const T = _ * x - v * b;
      const E = Math.sign(d * C + f * w + g * T) || 1;
      const list = [
        C * o + (g * x - f * S) * s + (f * y - g * v) * c,
        w * o + (d * S - g * b) * s + (g * _ - d * y) * c,
        T * o + (f * b - d * x) * s + (d * v - f * _) * c,
      ];
      const distance = (Math.hypot(...list) || 1) * E;
      for (let i3 = 0; i3 < 3; i3++) {
        list5[i2 * 12 + i * 6 + 3 + i3] = Math.round((list[i3] / distance) * 32767);
      }
    }
  }
  const interleavedBuffer = new InterleavedBuffer(list5, 12);
  return [0, 1, 2].map((e) => ['crease' + e, new InterleavedBufferAttribute(interleavedBuffer, 4, e * 4, true)]);
}
