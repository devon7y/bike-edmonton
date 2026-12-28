// @ts-nocheck
import '../fast-hypot.ts';
import { bar } from './run.ts';
import { formatsNumber3, formatsValue, formatsValue2, makeFormats2 } from './formats.ts';
import { isPhone } from '../quality.ts';
import { arrayPackingOf, doArrayPacking, makeArrayPacking } from './array-packing.ts';

const shapeWorkerNumber = 0.6;
if (typeof document === 'undefined' && typeof self !== 'undefined') {
  self.onmessage = (pen) => {
    const sources = makeShapeWorker(pen.data);
    self.postMessage(sources, {
      transfer: [sources.position.buffer, sources.words.buffer, sources.triangles.buffer, sources.clusters.buffer],
    });
  };
}
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
export function makeShapeWorker({ id, parts }) {
  const list = [...parts].sort((a, b) => a.list - b.list);
  const list2 = list.map((row) => makeArrayPacking(row.columns));
  const { members, from, triangles, clusters, runs } = makeFormats2(
    list.map(({ list, columns, index, from, corners, shadow, ordered, coneless, tilt, loose }) => {
      const index2 = new Uint32Array(corners);
      const array = columns.position.array;
      for (let i = 0; i < corners; i++) {
        index2[i] = index ? index[from + i] : from + i;
      }
      return {
        channel: list,
        corners,
        count: array.length / 3,
        position: array,
        index: index2,
        casts: new Uint8Array(corners / 3).fill(bar[shadow]),
        cells: new Uint8Array(corners / 3),
        ordered,
        coneless,
        tilt,
        loose: loose ?? shapeWorkerNumber,
      };
    }),
    0,
    0,
  );
  const count = members.length;
  const position = isPhone() ? new Uint32Array(count * formatsValue2) : new Float32Array(count * 3);
  const list3 = [];
  const list4 = [];
  let C = 0;
  from.forEach(({ heap, at }, index) => {
    const members2 = members.subarray(at, from[index + 1]?.at ?? count);
    const array = list[heap].columns.position.array;
    if (isPhone()) {
      const fn = (e) => Math.max(0, Math.min(2097151, Math.round((e + 256) / formatsNumber3)));
      for (let n = 0, at2 = at * 2; n < members2.length; n++, at2 += 2) {
        const member = members2[n] * 3;
        const i = fn(array[member + 1]);
        position[at2] = fn(array[member]) | (i << 21);
        position[at2 + 1] = (i >> 11) | (fn(array[member + 2]) << 10);
      }
    } else {
      for (let i = 0; i < members2.length; i++) {
        for (let i2 = 0; i2 < 3; i2++) {
          position[(at + i) * 3 + i2] = array[members2[i] * 3 + i2];
        }
      }
    }
    list4.push(C);
    const list5 = arrayPackingOf(list2[heap], list[heap].columns, members2, list[heap].exact);
    list3.push(list5);
    C += list5.length;
  });
  const list5 = list.map(
    ({
      loose,
      columns: {
        position: { array },
      },
    }) => {
      if (loose !== null) {
        return null;
      }
      let n = 0;
      let r = Infinity;
      let i = -1 / 0;
      for (let i2 = 0; i2 < array.length; i2 += 3) {
        n = Math.max(n, array[i2] ** 2 + array[i2 + 2] ** 2);
        r = Math.min(r, array[i2 + 1]);
        i = Math.max(i, array[i2 + 1]);
      }
      n = Math.sqrt(n) + shapeWorkerNumber;
      return [0, (r + i) / 2, 0, n, (i - r) / 2 + shapeWorkerNumber, n];
    },
  );
  const list6 = new Float32Array(clusters.buffer);
  for (let i = 0, t = 0; i < clusters.length; i += formatsValue) {
    const cluster = clusters[i + 3];
    while (t + 1 < from.length && from[t + 1].at <= cluster) {
      t++;
    }
    const { stride, row } = list2[from[t].heap];
    const c = (cluster - from[t].at) * stride;
    clusters[i + 11] = list4[t] + c;
    if (row) {
      doArrayPacking(
        list3[t],
        c,
        Math.min(
          from[t + 1]?.at ?? count,
          i + formatsValue < clusters.length ? clusters[i + formatsValue + 3] : count,
        ) - cluster,
      );
    }
    clusters[i + 10] = +((list[from[t].heap].loose ?? shapeWorkerNumber) > 0.02);
    const list7 = list5[from[t].heap];
    if (list7) {
      for (let i2 = 0; i2 < 3; i2++) {
        list6[i + i2] = list7[i2];
        list6[i + 4 + i2] = list7[3 + i2];
      }
    }
  }
  const words = new Uint32Array(C);
  list3.forEach((e, index) => {
    words.set(e, list4[index]);
  });
  return {
    id,
    position,
    words,
    triangles,
    clusters,
    runs,
  };
}
