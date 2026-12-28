// @ts-nocheck
import { schema } from './schema.ts';

const worldFileTable = {
  u8: Uint8Array,
  i8: Int8Array,
  u16: Uint16Array,
  i16: Int16Array,
  u32: Uint32Array,
  i32: Int32Array,
};
const byKey = new Map();
function worldFileOf(schema) {
  let t = byKey.get(schema);
  if (!t) {
    const [, n, r, i, a] = /^(~?)(\w+?)(?:\*(\d+)|:(\w+))?$/.exec(schema);
    const role = r === 'tiles' || r === 'first' || r === 'string' ? r : 'plain';
    t = {
      role,
      per: Number(i ?? 1),
      child: a ?? '',
      make: role === 'plain' ? worldFileTable[r] : Uint32Array,
      differenced: n === '~' || role === 'tiles' || role === 'first',
    };
    byKey.set(schema, t);
  }
  return t;
}
function makeWorldFile(list, t, n, make) {
  const bytesPerElement = make.BYTES_PER_ELEMENT;
  const arrayBuffer = new ArrayBuffer(n * bytesPerElement);
  const list2 = new Uint8Array(arrayBuffer);
  for (let i = 0; i < bytesPerElement; i++) {
    for (let a = 0, s = t + i * n, i2 = i; a < n; a++, i2 += bytesPerElement) {
      list2[i2] = list[s + a];
    }
  }
  return new make(arrayBuffer);
}
function doWorldFile(array, t) {
  for (let i = 0; i < array.length; i++) {
    const r = array[i] & t;
    array[i] = (r >>> 1) ^ -(r & 1);
  }
}
function worldFileOf2(e, t, n, r, o = 0, s = 0) {
  if (o === 3) {
    const list = makeWorldFile(e, t, n / 2, Uint32Array);
    const array = makeWorldFile(e, t + n * 2, s * 2, Int32Array);
    doWorldFile(array, -1);
    for (let i = 2; i < array.length; i++) {
      array[i] += array[i - 2];
    }
    const list2 = new r.make(new ArrayBuffer(n * 4));
    for (let i = 0, t = 0, n = 0; i < list.length; i++) {
      const r = list[i] - 1;
      t = r < 0 ? n++ : t + ((r >>> 1) ^ -(r & 1));
      list2[i * 2] = array[t * 2];
      list2[i * 2 + 1] = array[t * 2 + 1];
    }
    return list2;
  }
  const array = makeWorldFile(e, t, n, r.make);
  if (o) {
    doWorldFile(array, array.BYTES_PER_ELEMENT === 4 ? -1 : (1 << (8 * array.BYTES_PER_ELEMENT)) - 1);
  }
  if (o === 2) {
    for (let i = 0; i < n; i += r.per) {
      for (let i2 = 0; i2 < r.per; i2++) {
        if (i2 % s) {
          array[i + i2] += array[i + i2 - 1];
        }
      }
      for (let t = s; t < r.per; t++) {
        array[i + t] += array[i + t - s];
      }
    }
    return array;
  }
  if (r.differenced) {
    for (let per = r.per; per < n; per++) {
      array[per] += array[per - r.per];
    }
  }
  return array;
}
export function makeFile(e, schema) {
  const dataView = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (dataView.getUint32(0, true) !== 860051270) {
    throw Error('not a world file');
  }
  if (dataView.getUint32(4, true) !== 1) {
    throw Error('the world files are from another version');
  }
  const i = 16 + dataView.getUint32(8, true);
  const header = JSON.parse(new TextDecoder().decode(e.subarray(16, i)));
  const t = {};
  const tiles = {};
  for (const n in schema) {
    const table = header.tables[n];
    const list = (t[n] = {
      rows: table.rows,
    });
    for (const a in schema[n]) {
      const s = worldFileOf(schema[n][a]);
      const [d, f, p, m] = table.cols[a];
      const h = worldFileOf2(e, i + f, d, s, p, m);
      if (s.role === 'tiles') {
        tiles[n] = h;
      } else {
        list[a] = h;
      }
    }
  }
  return {
    header,
    strings: header.strings,
    t,
    tiles,
  };
}
export function makeWorldFile2(file, tx, tz) {
  const tx2 = Math.floor(tx / 8);
  const tz2 = Math.floor(tz / 8);
  if (tx2 !== file.header.px || tz2 !== file.header.pz) {
    throw Error('the tile is not in this pack');
  }
  const s = (tz - tz2 * 8) * 8 + (tx - tx2 * 8);
  const strings = [''];
  const byKey = new Map([[0, 0]]);
  const schema2 = schema;
  const t = file.t;
  const t2 = {};
  const fn = (t3, n, i) => {
    const list = (t2[t3] = {
      rows: i - n,
    });
    for (const o in schema2[t3]) {
      const s = worldFileOf(schema2[t3][o]);
      const list2 = t[t3][o];
      if (s.role === 'plain') {
        list[o] = list2.slice(n * s.per, i * s.per);
      } else if (s.role === 'string') {
        const list3 = list2.slice(n, i);
        for (let i = 0; i < list3.length; i++) {
          let count = byKey.get(list3[i]);
          if (count === undefined) {
            count = strings.length;
            byKey.set(list3[i], count);
            strings.push(file.strings[list3[i]]);
          }
          list3[i] = count;
        }
        list[o] = list3;
      } else if (s.role === 'first') {
        const list3 = list2.slice(n, i + 1);
        const t = list3[0];
        for (let i = 0; i < list3.length; i++) {
          list3[i] -= t;
        }
        list[o] = list3;
        fn(s.child, t, list2[i]);
      }
    }
  };
  fn('terrain', s, s + 1);
  for (const t in file.tiles) {
    fn(t, file.tiles[t][s], file.tiles[t][s + 1]);
  }
  return {
    tx,
    tz,
    x0: tx * 128,
    z0: tz * 128,
    strings,
    t: t2,
  };
}
