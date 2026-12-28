// @ts-nocheck
import { sumOf } from './sum.ts';

const wavesWorkerValue = sumOf();
self.postMessage(wavesWorkerValue, [wavesWorkerValue.buffer]);
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
