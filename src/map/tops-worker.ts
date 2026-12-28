// @ts-nocheck
import { schema3 } from '../world/schema.ts';
import { makeFile } from '../world/world-file.ts';
import './tops.ts';

self.onmessage = async ({ data }) => {
  const all = await Promise.all(data.map(topsWorkerOf));
  const cache = new Map();
  const fn = (e, t) => (e + 4096) * 8192 + t + 4096;
  let i = 0;
  let a = 0;
  let highest = 0;
  for (const { t } of all) {
    i += t.blocks.rows;
    a += t.blocks.point[t.blocks.rows];
  }
  const top = new Float32Array(i);
  const first = new Uint32Array(i + 1);
  const xz = new Int32Array(a * 2);
  let d = 0;
  let f = 0;
  for (const { t } of all) {
    const blocks = t.blocks;
    xz.set(t.blockPoints.xz.subarray(0, blocks.point[blocks.rows] * 2), f * 2);
    for (let e = 0; e < blocks.rows; e++, d++) {
      top[d] = (blocks.top[e] + blocks.roofH[e]) / 100;
      first[d] = f + blocks.point[e];
      highest = Math.max(highest, top[d]);
      let i = Infinity;
      let a = Infinity;
      let o = -1 / 0;
      let p = -1 / 0;
      for (let first2 = first[d], r = f + blocks.point[e + 1]; first2 < r; first2++) {
        i = Math.min(i, xz[2 * first2]);
        o = Math.max(o, xz[2 * first2]);
        a = Math.min(a, xz[2 * first2 + 1]);
        p = Math.max(p, xz[2 * first2 + 1]);
      }
      for (let e = Math.floor(i / 100 / 64); e <= Math.floor(o / 100 / 64); e++) {
        for (let t = Math.floor(a / 100 / 64); t <= Math.floor(p / 100 / 64); t++) {
          const i = fn(e, t);
          const list = cache.get(i);
          if (list) {
            list.push(d);
          } else {
            cache.set(i, [d]);
          }
        }
      }
    }
    f += blocks.point[blocks.rows];
  }
  first[d] = f;
  const from = Uint32Array.from(cache.keys()).sort();
  const start = new Uint32Array(from.length + 1);
  const list = [];
  from.forEach((e, index) => {
    start[index] = list.length;
    list.push(...cache.get(e).sort((a, b) => top[b] - top[a]));
  });
  start[from.length] = list.length;
  const grid = {
    highest,
    top,
    first,
    xz,
    keys: from,
    start,
    items: Uint32Array.from(list),
  };
  self.postMessage(grid, [top.buffer, first.buffer, xz.buffer, from.buffer, start.buffer, grid.items.buffer]);
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
async function topsWorkerOf(e) {
  const point = new Uint8Array(e, 0, 2);
  if (point[0] !== 31 || point[1] !== 139) {
    return makeFile(new Uint8Array(e), schema3);
  }
  const response = new Response(new Response(e).body.pipeThrough(new DecompressionStream('gzip')));
  return makeFile(new Uint8Array(await response.arrayBuffer()), schema3);
}
