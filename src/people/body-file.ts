// @ts-nocheck
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { BufferAttribute, BufferGeometry } from 'three/webgpu';
import { gunzipOf2 } from '../core/gunzip.ts';
import { inSlices } from '../core/work.ts';

export async function bodyFileOf(bytes) {
  const [t] = await Promise.all([gunzipOf2(bytes), MeshoptDecoder.ready]);
  const n = new DataView(t).getUint32(0, true);
  const r = 4 + n;
  const { members } = JSON.parse(new TextDecoder().decode(new Uint8Array(t, 4, n)));
  return inSlices(bodyFileOf2(members, t, r));
}
function* bodyFileOf2(members, t, n) {
  const list = [];
  for (const member of members) {
    yield;
    const fn = (e, r) => {
      const [a, o] = member.attributes[e];
      const s = new Uint8Array(member.count * r);
      MeshoptDecoder.decodeVertexBuffer(s, member.count, r, new Uint8Array(t, n + a, o));
      return s.buffer;
    };
    const list2 = new Uint16Array(fn('position', 8));
    const list3 = new Float32Array(member.count * 3);
    for (let i = 0; i < member.count; i++) {
      for (let i2 = 0; i2 < 3; i2++) {
        list3[i * 3 + i2] = member.lo[i2] + (list2[i * 4 + i2] / 16383) * member.span;
      }
    }
    yield;
    const list4 = [
      ['position', new BufferAttribute(list3, 3)],
      [
        'uv',
        new BufferAttribute(
          new Uint16Array(fn('uv', 4)).map((e) => Math.round((e / 16383) * 65535)),
          2,
          true,
        ),
      ],
    ];
    for (const t of ['pBone', 'pWeight', 'pMore']) {
      list4.push([t, new BufferAttribute(new Uint8Array(fn(t, 4)), 4, true)]);
    }
    if (member.attributes.normal) {
      list4.push(['normal', new BufferAttribute(new Int8Array(fn('normal', 4)), 4, true)]);
    }
    const levels = [];
    for (const [e, r, a] of member.levels) {
      yield;
      const geometry = new BufferGeometry();
      const o = new Uint8Array(e * 4);
      MeshoptDecoder.decodeIndexBuffer(o, e, 4, new Uint8Array(t, n + r, a));
      for (const [e, t] of list4) {
        geometry.setAttribute(e, t);
      }
      geometry.setIndex(new BufferAttribute(new Uint32Array(o.buffer), 1));
      levels.push(geometry);
    }
    list.push({
      name: member.name,
      female: member.female,
      height: member.height,
      joints: new Float32Array(member.joints),
      levels,
    });
  }
  return list;
}
