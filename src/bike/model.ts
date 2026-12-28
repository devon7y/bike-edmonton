// @ts-nocheck
import { BufferAttribute, BufferGeometry } from 'three/webgpu';
import { partsList, partsList2, wheel } from './parts.ts';
import { out, out2 } from './colours.ts';
import { gunzipOf } from '../core/gunzip.ts';

export async function modelOf(files) {
  const bytes = await files.bytes('bike/bike.bin');
  const n = new Uint8Array(await gunzipOf(bytes, 'deflate-raw'));
  const r = new DataView(n.buffer).getUint32(0, true);
  const parse = JSON.parse(new TextDecoder().decode(n.subarray(4, 4 + r)));
  let a = 4 + r;
  const fn = (e, t, r) => {
    const list = new Int32Array(e);
    for (let i = 0; i < e; i++) {
      let s = 0;
      for (let i2 = 0; i2 < r; i2++) {
        s |= n[a + i2 * e + i] << (8 * i2);
      }
      list[i] = ((s >>> 1) ^ -(s & 1)) + (i >= t ? list[i - t] : 0);
    }
    a += e * r;
    return list;
  };
  const list = parse.stuffs.map((stuff) => out2[stuff]);
  const byKey = new Map();
  for (const mesh of parse.meshes) {
    const list2 = fn(mesh.points * 3, 3, 2);
    const list3 = fn(mesh.points * 2, 2, 4);
    const list4 = n.subarray(a, a + mesh.points);
    const list5 = n.subarray(a + mesh.points, a + 2 * mesh.points);
    const list6 = n.subarray(a + 2 * mesh.points, a + 3 * mesh.points);
    a += 3 * mesh.points;
    const d = fn(mesh.corners, 1, 4);
    const list7 = new Float32Array(mesh.points * 3);
    const list8 = new Float32Array(mesh.points * 3);
    const list9 = new Uint8Array(mesh.points * 4);
    const list10 = new Uint8Array(mesh.points * 4);
    for (let i = 0; i < mesh.points; i++) {
      for (let i2 = 0; i2 < 3; i2++) {
        list7[i * 3 + i2] = mesh.lo[i2] + ((list2[i * 3 + i2] & 65535) / 65535) * mesh.size;
      }
      let a = list3[i * 2] / 32767;
      let o = list3[i * 2 + 1] / 32767;
      const c = 1 - Math.abs(a) - Math.abs(o);
      if (c < 0) {
        const e = a;
        a = (1 - Math.abs(o)) * (a < 0 ? -1 : 1);
        o = (1 - Math.abs(e)) * (o < 0 ? -1 : 1);
      }
      const distance = Math.hypot(a, o, c);
      list8[i * 3] = a / distance;
      list8[i * 3 + 1] = o / distance;
      list8[i * 3 + 2] = c / distance;
      const smear = list[list4[i]];
      list9[i * 4] = smear.rgb[0];
      list9[i * 4 + 1] = smear.rgb[1];
      list9[i * 4 + 2] = smear.rgb[2];
      list9[i * 4 + 3] = Math.round(smear.rough * 255);
      list10[i * 4] = Math.round(smear.metal * 255);
      list10[i * 4 + 1] = list5[i];
      list10[i * 4 + 2] = smear.kind;
      list10[i * 4 + 3] = list6[i];
      if (smear.kind === out.tyre) {
        const t = list7[i * 3 + 1];
        const r = list7[i * 3 + 2];
        const distance = /^wheel|^trafficFront|^trafficRear/.test(mesh.name)
          ? Math.hypot(t, r)
          : Math.min(Math.hypot(t - wheel, r - partsList[2]), Math.hypot(t - wheel, r - partsList2[2]));
        list10[i * 4 + 3] = Math.round(255 * Math.min(1, Math.max(0, (distance - wheel + 0.012) / 0.011)));
      }
    }
    byKey.set(mesh.name + mesh.level, modelOf2(list7, list8, list9, list10, Uint32Array.from(d)));
  }
  return byKey;
}
function modelOf2(e, t, n, r, from) {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(e, 3));
  geometry.setAttribute('normal', new BufferAttribute(t, 3));
  geometry.setAttribute('paint', new BufferAttribute(n, 4, true));
  geometry.setAttribute('more', new BufferAttribute(r, 4, true));
  geometry.setIndex(new BufferAttribute(from, 1));
  return geometry;
}
export function modelOf3(list) {
  const list2 = list.filter((e) => !!e[0]).map(([attribute, t]) => (t ? attribute.clone().applyMatrix4(t) : attribute));
  const fn = (e) => list2.reduce((sum, geometry) => sum + geometry.getAttribute(e).array.length, 0);
  const table = new Float32Array(fn('position'));
  const table2 = new Float32Array(fn('normal'));
  const table3 = new Uint8Array(fn('paint'));
  const table4 = new Uint8Array(fn('more'));
  const from = new Uint32Array(list2.reduce((sum, geometry) => sum + geometry.getIndex().count, 0));
  let c = 0;
  let l = 0;
  for (const geometry of list2) {
    const array = geometry.getIndex().array;
    for (let i = 0; i < array.length; i++) {
      from[l + i] = array[i] + c;
    }
    table.set(geometry.getAttribute('position').array, c * 3);
    table2.set(geometry.getAttribute('normal').array, c * 3);
    table3.set(geometry.getAttribute('paint').array, c * 4);
    table4.set(geometry.getAttribute('more').array, c * 4);
    c += geometry.getAttribute('position').count;
    l += array.length;
  }
  return modelOf2(table, table2, table3, table4, from);
}
