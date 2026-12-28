// @ts-nocheck
import '../core/fast-hypot.ts';
import { doModelWorker } from '../core/make/model-worker.ts';
import { allTable } from './clutter/all.ts';
import { drawShapes } from './clutter/shapes.ts';

const workerTable = {};
for (const [key, value] of Object.entries(allTable)) {
  workerTable['clutter.' + key] = (out, n) => {
    value.build(drawShapes(out, n));
  };
}
doModelWorker(workerTable);
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
