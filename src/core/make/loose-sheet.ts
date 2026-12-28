// @ts-nocheck
import { splitHeapOf2 } from '../cull/split-heap.ts';
import { packedRowsOf } from '../cull/packed-rows.ts';
import { Run3 } from '../cull/run.ts';

const byKey = new WeakMap();
export function sheetOf(lod, detail = 1, x0 = 0, z0 = 0) {
  const run = new Run3(lod, detail, x0, z0, () => 0);
  const a = run.of('loose');
  byKey.set(a, run);
  return a;
}
export function listLooseSheet(sheet) {
  const run = byKey.get(sheet);
  if (!run) {
    throw Error('toGeometry takes what looseSheet gave');
  }
  return [...run.heaps.values()].flatMap((heap) =>
    splitHeapOf2(heap, 1).map((piece) => ({
      channel: piece.channel,
      shadow: piece.far ? 'all' : piece.near ? 'near' : 'none',
      geometry: Object.assign(packedRowsOf(piece), {
        userData: {
          channel: piece.channel,
          worn: piece.worn,
        },
      }),
    })),
  );
}
