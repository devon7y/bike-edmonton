// @ts-nocheck
import { bar } from './run.ts';
import { letGo } from '../let-go.ts';
import { makePieceGeometry2 } from './piece-geometry.ts';
import { wornOf } from './worn.ts';

const splitHeapNumber = 65535;
const splitHeapNumber2 = 0.25;
const promise = new Set(['decal']);
const promise2 = new Set(['decal', 'glow', 'water', 'clear']);
const splitHeapOf = (corners) => (corners < 30000 ? 1 : corners < 110000 ? 2 : 3);
export function splitHeapOf2(heap, t, r = 'whole', a = false) {
  const corners = heap.corners / 3;
  const { index, position, casts } = heap;
  if (!corners) {
    return [];
  }
  const u = promise.has(heap.channel);
  const d = promise2.has(heap.channel);
  const p = r === 'cells' ? 4 : 0;
  const m = u || r === 'whole' ? 1 : splitHeapOf(corners);
  const h = m * m;
  const g = (h + p) * 3;
  const list = new Uint8Array(corners);
  const list2 = new Uint8Array(corners);
  const list3 = new Uint32Array(g + 1);
  const fn = (e) => (m === 1 ? 0 : Math.min(m - 1, Math.max(0, Math.floor((e / t) * m))));
  for (let i = 0; i < corners; i++) {
    const n = index[i * 3] * 3;
    const r = index[i * 3 + 1] * 3;
    const a = index[i * 3 + 2] * 3;
    let none = d ? bar.none : casts[i];
    if (none === bar.all && isSplitHeap(position, n, r, a)) {
      none = bar.near;
    }
    list2[i] = none;
    const cell = p && heap.cells[i];
    const g =
      (cell
        ? h + cell - 1
        : fn((position[n + 2] + position[r + 2] + position[a + 2]) / 3) * m +
          fn((position[n] + position[r] + position[a]) / 3)) *
        3 +
      (u ? 0 : none);
    list[i] = g;
    list3[g + 1]++;
  }
  for (let i = 0; i < g; i++) {
    list3[i + 1] += list3[i];
  }
  const list4 = new Uint32Array(corners);
  const list5 = list3.slice();
  for (let i = 0; i < corners; i++) {
    list4[list5[list[i]]++] = i;
  }
  const list6 = [];
  const list7 = new Int32Array(heap.count).fill(-1);
  const list8 = new Uint32Array(Math.min(splitHeapNumber, heap.count));
  for (let i = 0; i < g; i += 3) {
    const n = list3[i + 3];
    let o = list3[i];
    while (o < n) {
      const c = o;
      const list = new Uint16Array((n - c) * 3);
      let d = 0;
      let p = 0;
      let far = 0;
      let near = 0;
      for (; o < n && !(p > 65532); o++) {
        const e = list4[o] * 3;
        for (let i = 0; i < 3; i++) {
          const n = index[e + i];
          let r = list7[n];
          if (r < 0) {
            list7[n] = r = p;
            list8[p++] = n;
          }
          list[d++] = r;
        }
        const none = u ? bar.none : list2[list4[o]];
        if (none === bar.all) {
          far = d;
        }
        if (none !== bar.none) {
          near = d;
        }
      }
      const _ = makeSplitHeap(
        heap,
        list8,
        p,
        list.slice(0, d),
        far,
        near,
        r === 'whole' ? -1 : i / 3 < h ? 0 : i / 3 - h + 1,
      );
      const run =
        r === 'shares'
          ? {
              ..._,
              shares: sharesOf(_, heap, list4, c, list2),
            }
          : _;
      list6.push(a ? makePieceGeometry2(run) : run);
      for (let i = 0; i < p; i++) {
        list7[list8[i]] = -1;
      }
    }
  }
  letGo(list, list2, list4, list7, list8);
  return list6;
}
function sharesOf(e, heap, list, r, list2) {
  const count = e.index.length / 3;
  const list3 = [0, 0, 0, 0, 0];
  for (let i = 0; i < count; i++) {
    list3[heap.cells[list[r + i]]]++;
  }
  return list3.flatMap((s, cell) => {
    if (!s) {
      return [];
    }
    const index = new Uint16Array(s * 3);
    let u = 0;
    let far = 0;
    let near = 0;
    for (let i = 0; i < count; i++) {
      const o = list[r + i];
      if (heap.cells[o] === cell) {
        index[u++] = e.index[i * 3];
        index[u++] = e.index[i * 3 + 1];
        index[u++] = e.index[i * 3 + 2];
        if (e.near && list2[o] === bar.all) {
          far = u;
        }
        if (e.near && list2[o] !== bar.none) {
          near = u;
        }
      }
    }
    return [
      {
        cell,
        index,
        far,
        near,
        box: boxOf(e.position, index),
      },
    ];
  });
}
function boxOf(position, t) {
  const list = [Infinity, Infinity, Infinity, -1 / 0, -1 / 0, -1 / 0];
  for (const r of t) {
    for (let i = 0; i < 3; i++) {
      const position2 = position[r * 3 + i];
      if (position2 < list[i]) {
        list[i] = position2;
      }
      if (position2 > list[i + 3]) {
        list[i + 3] = position2;
      }
    }
  }
  return list;
}
function isSplitHeap(position, t, n, r) {
  const i = position[n] - position[t];
  const a = position[n + 1] - position[t + 1];
  const o = position[n + 2] - position[t + 2];
  const s = position[r] - position[t];
  const c = position[r + 1] - position[t + 1];
  const l = position[r + 2] - position[t + 2];
  const u = a * l - o * c;
  const d = o * s - i * l;
  const f = i * c - a * s;
  const p = (i - s) ** 2 + (a - c) ** 2 + (o - l) ** 2;
  return (
    u * u + d * d + f * f <
    splitHeapNumber2 * splitHeapNumber2 * Math.max(i * i + a * a + o * o, s * s + c * c + l * l, p)
  );
}
function makeSplitHeap(heap, list, n, index, far, near, cell) {
  const position = new Float32Array(n * 3);
  const c = new Int32Array(n);
  const uv = new Float32Array(n * 2);
  const look = new Uint32Array(n * 3);
  const list2 = new Int32Array(heap.normal.buffer, 0, heap.count);
  let position2 = Infinity;
  let position3 = Infinity;
  let position4 = Infinity;
  let position5 = -1 / 0;
  let position6 = -1 / 0;
  let position7 = -1 / 0;
  for (let i = 0; i < n; i++) {
    const n = list[i];
    const position8 = heap.position[n * 3];
    const position9 = heap.position[n * 3 + 1];
    const position10 = heap.position[n * 3 + 2];
    position[i * 3] = position8;
    position[i * 3 + 1] = position9;
    position[i * 3 + 2] = position10;
    if (position8 < position2) {
      position2 = position8;
    }
    if (position8 > position5) {
      position5 = position8;
    }
    if (position9 < position3) {
      position3 = position9;
    }
    if (position9 > position6) {
      position6 = position9;
    }
    if (position10 < position4) {
      position4 = position10;
    }
    if (position10 > position7) {
      position7 = position10;
    }
    uv[i * 2] = heap.uv[n * 2];
    uv[i * 2 + 1] = heap.uv[n * 2 + 1];
    look[i * 3] = heap.look[n * 3];
    look[i * 3 + 1] = heap.look[n * 3 + 1];
    look[i * 3 + 2] = heap.look[n * 3 + 2];
    c[i] = list2[n];
  }
  return {
    channel: heap.channel,
    worn: wornOf(heap.channel, look),
    cell,
    index,
    far,
    near,
    box: [position2, position3, position4, position5, position6, position7],
    position,
    normal: new Int8Array(c.buffer),
    uv,
    look,
  };
}
