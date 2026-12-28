// @ts-nocheck
import { isPhone } from '../quality.ts';
import { Formats, formatsOf, formatsOf2 } from './formats.ts';

export function makeArrayPacking(columns) {
  let t = 0;
  const uv = columns.uv;
  const i = isPhone() && uv?.array instanceof Float32Array && uv.size === 2;
  const fields = Object.keys(columns)
    .filter((key) => key !== 'position' && !(i && key === 'uv'))
    .sort()
    .map((name) => {
      const { array, size, normalized } = columns[name];
      const bytesPerElement = array.BYTES_PER_ELEMENT;
      const at = t;
      const real = array instanceof Float32Array;
      t += Math.ceil((size * bytesPerElement) / 4);
      return {
        name,
        size,
        bytes: bytesPerElement,
        normalized,
        real,
        whole: !real && !normalized,
        signed: /^Int/.test(array.constructor.name),
        at,
      };
    });
  return {
    row: i ? t : 0,
    key:
      (i ? 'rows ' : '') +
      fields
        .map(
          (field) =>
            field.name +
            field.size +
            field.bytes +
            (field.real ? 'f' : field.signed ? 'i' : 'u') +
            (field.normalized ? 'n' : ''),
        )
        .join(' '),
    stride: i ? 2 : t,
    fields,
  };
}
export function arrayPackingOf(layout, columns, members, exact = false) {
  if (!layout.row) {
    return makeArrayPacking2(layout, layout.stride, columns, members);
  }
  const { row } = layout;
  const a = makeArrayPacking2(layout, row, columns, members);
  const array = columns.uv.array;
  const count = members.length;
  const u = new Formats();
  const list = new Uint32Array(count);
  let p = 0;
  let m = 1024;
  while (m < count * 2) {
    m *= 2;
  }
  const list2 = new Int32Array(m).fill(-1);
  for (let i = 0; i < count; i++) {
    let t = 0;
    for (let i2 = 0; i2 < row; i2++) {
      t = Math.imul(t ^ a[i * row + i2], 2654435761) ^ (t >>> 15);
    }
    t = (t ^ (t >>> 13)) & (m - 1);
    for (; ; t = (t + 1) & (m - 1)) {
      const n = list2[t];
      if (n < 0) {
        list2[t] = list[i] = p;
        a.copyWithin(p * row, i * row, (i + 1) * row);
        p++;
        break;
      }
      let r = true;
      for (let i2 = 0; i2 < row && r; i2++) {
        r = a[n * row + i2] === a[i * row + i2];
      }
      if (r) {
        list[i] = n;
        break;
      }
    }
  }
  const list3 = new Uint32Array(count * 2);
  const count2 = count * 2;
  const count3 = count2 + p * row;
  for (let i = 0; i < count; i++) {
    const array2 = array[members[i] * 2];
    const array3 = array[members[i] * 2 + 1];
    const s = exact ? 192 : formatsOf(array2, array3);
    list3[i * 2] = s >> 6 == 3 ? count3 + u.of(array2, array3) * 2 : formatsOf2(array2, array3, s);
    list3[i * 2 + 1] = (count2 + list[i] * row) | (s << 24);
  }
  const b = new Uint32Array(count3 + u.list.length);
  b.set(list3);
  b.set(a.subarray(0, p * row), count2);
  new Float32Array(b.buffer).set(u.list, count3);
  return b;
}
export function doArrayPacking(list, t, n) {
  for (let r = t; r < t + n * 2; r += 2) {
    if (list[r + 1] >>> 30 == 3) {
      list[r] -= t;
    }
    list[r + 1] -= t;
  }
}
function makeArrayPacking2(layout, stride, columns, members) {
  const i = new Uint8Array(members.length * stride * 4);
  for (const { name, size, bytes, at } of layout.fields) {
    const { array } = columns[name];
    const list = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
    const size2 = size * bytes;
    for (let e = 0, at2 = at * 4; e < members.length; e++, at2 += stride * 4) {
      for (let i2 = 0, a = members[e] * size2; i2 < size2; i2++) {
        i[at2 + i2] = list[a + i2];
      }
    }
  }
  return new Uint32Array(i.buffer);
}
