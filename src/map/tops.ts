// @ts-nocheck
import workerUrl from './tops-worker.ts?worker&url';
import { workerOf } from '../core/worker-of.ts';

export const topsTable = {
  at: () => 0,
  highest: 0,
};
function makeTops({ highest, top, first, xz, keys, start, items }) {
  return {
    highest,
    at(e, s) {
      const c = (Math.floor(e / 64) + 4096) * 8192 + Math.floor(s / 64) + 4096;
      const l = e * 100;
      const u = s * 100;
      let d = 0;
      let count = keys.length;
      while (d < count) {
        const e = (d + count) >> 1;
        if (keys[e] < c) {
          d = e + 1;
        } else {
          count = e;
        }
      }
      if (keys[d] !== c) {
        return 0;
      }
      for (let start2 = start[d]; start2 < start[d + 1]; start2++) {
        const item = items[start2];
        const first2 = first[item];
        const first3 = first[item + 1];
        let c = false;
        for (let first = first2, first4 = first3 - 1; first < first3; first4 = first++) {
          const n = xz[2 * first + 1];
          const i = xz[2 * first4 + 1];
          if (n > u != i > u && l < ((xz[2 * first4] - xz[2 * first]) * (u - n)) / (i - n) + xz[2 * first]) {
            c = !c;
          }
        }
        if (c) {
          return top[item];
        }
      }
      return 0;
    },
  };
}
export async function topsOf(ctx) {
  const { manifest } = ctx.world.data;
  if (!manifest.far.length) {
    return topsTable;
  }
  const all = await Promise.all(manifest.far.map((t) => ctx.files.bytes('world/' + t.file)));
  const worker = workerOf(workerUrl, {
    type: 'module',
    name: 'roofs',
  });
  try {
    return makeTops(
      await new Promise((resolve, reject) => {
        worker.onmessage = ({ data }) => resolve(data);
        worker.onerror = (error) => reject(Error(error.message));
        worker.postMessage(all);
      }),
    );
  } finally {
    worker.terminate();
  }
}
