// @ts-nocheck
const rowTypesTable = {
  Int8Array,
  Uint8Array,
  Int16Array,
  Uint16Array,
  Uint32Array,
};
const rowOf = (e) => (e === 'index' ? 3 : e === 'cuts' ? 1 : 4);
function doRowTypes(array, row, list, r) {
  const count = array.length / row;
  const bytesPerElement = array.BYTES_PER_ELEMENT;
  for (let i = 0; i < row; i++) {
    let array2 = 0;
    for (let i2 = 0; i2 < count; i2++) {
      const array3 = array[i2 * row + i];
      const array4 = array3 - array2;
      array2 = array3;
      for (let i3 = 0; i3 < bytesPerElement; i3++) {
        list[r + (i * bytesPerElement + i3) * count + i2] = array4 >> (8 * i3);
      }
    }
  }
}
function doRowTypes2(list, t, array, row) {
  const count = array.length / row;
  const bytesPerElement = array.BYTES_PER_ELEMENT;
  for (let i = 0; i < row; i++) {
    const s = t + i * bytesPerElement * count;
    let c = 0;
    for (let i2 = 0; i2 < count; i2++) {
      c +=
        bytesPerElement === 1
          ? list[s + i2]
          : bytesPerElement === 2
            ? list[s + i2] | (list[s + count + i2] << 8)
            : list[s + i2] |
              (list[s + count + i2] << 8) |
              (list[s + 2 * count + i2] << 16) |
              (list[s + 3 * count + i2] << 24);
      array[i2 * row + i] = c;
    }
  }
}
export function rowTypesOf(squares) {
  const list = [];
  let at = 0;
  const fn = (e) =>
    Object.fromEntries(
      Object.entries(e).map(([e, i]) => {
        if (!ArrayBuffer.isView(i)) {
          return [e, typeof i == 'object' ? fn(i) : i];
        }
        const a = i;
        const o = {
          kind: a.constructor.name,
          length: a.length,
          at,
        };
        list.push({
          a,
          row: rowOf(e),
          at,
        });
        at += a.byteLength;
        return [e, o];
      }),
    );
  const encode = new TextEncoder().encode(JSON.stringify(squares.map(fn)));
  const a = new Uint8Array(4 + encode.length + at);
  new DataView(a.buffer).setUint32(0, encode.length, true);
  a.set(encode, 4);
  for (const { a: a2, row, at } of list) {
    doRowTypes(a2, row, a, 4 + encode.length + at);
  }
  return a;
}
export function* doRowTypes3(e) {
  const t = new Uint8Array(e);
  const n = 4 + new DataView(e).getUint32(0, true);
  const fn = (e) =>
    Object.fromEntries(
      Object.entries(e).map(([e, i]) => {
        if (typeof i != 'object') {
          return [e, i];
        }
        if (!('kind' in i)) {
          return [e, fn(i)];
        }
        const { kind, length, at } = i;
        const array = new rowTypesTable[kind](length);
        doRowTypes2(t, n + at, array, rowOf(e));
        return [e, array];
      }),
    );
  for (const e of JSON.parse(new TextDecoder().decode(t.subarray(4, n)))) {
    yield fn(e);
  }
}
