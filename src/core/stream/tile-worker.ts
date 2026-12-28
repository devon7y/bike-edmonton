// @ts-nocheck
import { promise } from './checked-tiles.ts';
import '../fast-hypot.ts';
import { loadOf } from '../../places/load.ts';
import { buildersValue } from '../builders.ts';
import { makeFormats } from '../cull/formats.ts';
import { isPhone } from '../quality.ts';
import { splitHeapOf2 } from '../cull/split-heap.ts';
import { Run3 } from '../cull/run.ts';
import { makeTileCtx } from './tile-ctx.ts';
import { wornOf } from '../cull/worn.ts';

self.onmessage = ({ data }) => {
  const promise = loadOf(data.tile);
  if (!promise) {
    return doTileWorker(data);
  }
  promise
    .then(() => {
      doTileWorker(data);
    })
    .catch(async (error) => {
      for (let e = false; !e;) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        e = await fetch(self.location.href, {
          cache: 'no-store',
        }).then(
          (e) => e.ok,
          () => false,
        );
      }
      setTimeout(() => {
        throw error;
      });
    });
};
self.postMessage('here');
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
function tileWorkerOf(stack) {
  const list = globalThis.__files;
  return list?.length
    ? String(stack).replace(/\(?https?:[^\s)]*?:(\d+):\d+\)?/g, (e, n) => {
        let point = list[0];
        for (const e of list) {
          if (e[0] <= Number(n)) {
            point = e;
          } else {
            break;
          }
        }
        return '(' + point[1] + ' +' + (Number(n) - point[0]) + ')';
      })
    : String(stack);
}
function tileWorkerOf2(run) {
  let t = 0;
  for (const value of run.heaps.values()) {
    t += value.corners / 3;
  }
  return t;
}
function makeTileWorker(options) {
  const tile = makeTileCtx(options.tile, options.seed);
  const errors = [];
  const took = {};
  const wrote = {};
  const run = new Run3(options.lod, options.detail, tile.x0, tile.z0, tile.ground);
  for (const prop of buildersValue) {
    if (!prop.lods.includes(options.lod) || (options.only && !options.only.includes(prop.owner))) {
      continue;
    }
    const now = performance.now();
    const c = tileWorkerOf2(run);
    const l =
      prop.owner === 'places' && options.lod === 0 ? new Map([...run.heaps.values()].map((e) => [e, e.corners])) : null;
    try {
      prop.build(tile, run.of(prop.owner));
      if (l) {
        run.seal(l);
      }
    } catch (error) {
      errors.push(
        prop.owner +
          ' on tile ' +
          tile.tx +
          ',' +
          tile.tz +
          ' at level ' +
          options.lod +
          ': ' +
          tileWorkerOf(error.stack ?? error),
      );
    }
    took[prop.owner] = (took[prop.owner] ?? 0) + performance.now() - now;
    wrote[prop.owner] = (wrote[prop.owner] ?? 0) + tileWorkerOf2(run) - c;
  }
  const now = performance.now();
  const pieces = [];
  const pack = options.group < 0 ? null : makeFormats(run.heaps.values(), options.group);
  if (!pack) {
    for (const heap of run.heaps.values()) {
      pieces.push(...splitHeapOf2(heap, 128, options.lod === 0 ? 'cells' : 'shares', isPhone()));
    }
  }
  const worn = [...run.heaps.values()].map((run) => ({
    channel: run.channel,
    worn: wornOf(run.channel, run.look, run.count),
  }));
  run.done();
  took.cut = performance.now() - now;
  const gone = options.tile.t.buildings.id.filter((e) => tile.override(e)?.gone && !promise.has(e));
  return {
    pieces,
    pack,
    worn,
    group: options.group,
    stands: run.stands(),
    walls: run.walls(),
    decks: run.decks(),
    kept: run.kept,
    gone,
    errors,
    wrote,
    took,
  };
}
function tileWorkerOf3(e, t = new Set()) {
  if (ArrayBuffer.isView(e)) {
    t.add(e.buffer);
  } else if (e instanceof ArrayBuffer) {
    t.add(e);
  } else if (e && typeof e == 'object') {
    for (const value of e instanceof Map ? e.values() : Object.values(e)) {
      tileWorkerOf3(value, t);
    }
  }
  return t;
}
function doTileWorker(options) {
  const t = makeTileWorker(options);
  self.postMessage(t, {
    transfer: [...tileWorkerOf3(t)],
  });
}
