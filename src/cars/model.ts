// @ts-nocheck
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { BufferAttribute, BufferGeometry } from 'three/webgpu';
import { inSlices } from '../core/work.ts';
import { gunzipOf } from '../core/gunzip.ts';

const modelNumber = 20;
export async function modelOf(bytes) {
  const point = new Uint8Array(bytes);
  const bytes2 = point[0] === 31 && point[1] === 139 ? await gunzipOf(bytes, 'gzip') : bytes;
  await MeshoptDecoder.ready;
  const r = new DataView(bytes2).getUint32(0, true);
  const parse = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes2, 4, r)));
  const a = 4 + r;
  return inSlices(modelOf2(bytes2, parse, a));
}
function* modelOf2(e, parse, n) {
  const byKey = new Map();
  for (const model of parse.models) {
    const list = [];
    for (const level of model.levels) {
      yield;
      const vertices = level.vertices;
      const s = new Uint8Array(vertices * modelNumber);
      const dataView = new DataView(s.buffer);
      const l = new Uint32Array(level.corners);
      MeshoptDecoder.decodeVertexBuffer(s, vertices, modelNumber, new Uint8Array(e, n + level.v[0], level.v[1]));
      MeshoptDecoder.decodeIndexBuffer(
        new Uint8Array(l.buffer),
        level.corners,
        4,
        new Uint8Array(e, n + level.i[0], level.i[1]),
      );
      yield;
      const list2 = new Float32Array(vertices * 3);
      const list3 = new Int8Array(vertices * 4);
      const list4 = new Float32Array(vertices * 2);
      const list5 = new Uint8Array(vertices * 4);
      const table = new Float32Array(vertices * 3);
      for (let e = 0, n = 0; e < vertices; e++, n += modelNumber) {
        if ((e & 2047) == 2047) {
          yield;
        }
        for (let i = 0; i < 3; i++) {
          list2[e * 3 + i] = dataView.getInt16(n + i * 2, true) / parse.unit;
          list3[e * 4 + i] = dataView.getInt8(n + 8 + i);
        }
        list4[e * 2] = dataView.getUint16(n + 12, true) / 65535;
        list4[e * 2 + 1] = dataView.getUint16(n + 14, true) / 65535;
        list5[e * 4] = s[n + 16];
        list5[e * 4 + 1] = s[n + 17];
        list5[e * 4 + 2] = s[n + 18];
        list5[e * 4 + 3] = model.belt * 60;
        table.set(model.axles[s[n + 19]], e * 3);
      }
      const geometry = new BufferGeometry();
      geometry.setAttribute('position', new BufferAttribute(list2, 3));
      geometry.setAttribute('normal', new BufferAttribute(list3, 4, true));
      geometry.setAttribute('uv', new BufferAttribute(list4, 2));
      geometry.setAttribute('kind', new BufferAttribute(list5, 4, true));
      geometry.setAttribute('axle', new BufferAttribute(table, 3));
      geometry.setIndex(new BufferAttribute(l, 1));
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      list.push(geometry);
    }
    byKey.set(model.name, list);
  }
  return byKey;
}
