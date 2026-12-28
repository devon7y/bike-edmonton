// @ts-nocheck
import workerUrl from '../../props/worker.ts?worker&url';
import { workerOf } from '../worker-of.ts';
import { makeModelWorker, partsOf } from '../make/model-worker.ts';
import { makeMovingLoad } from './moving-load.ts';

const { ask, begin } = makeModelWorker(
  () =>
    workerOf(workerUrl, {
      type: 'module',
      name: 'props',
    }),
  true,
);
export function askWorkerOf(ctx, text, lod, to, fn) {
  begin();
  let text2 = 'none';
  let parts = null;
  return makeMovingLoad(
    to,
    () => parts ?? fn(),
    () => {
      if (text2 === 'none') {
        text2 = 'asked';
        ask(text, lod)
          .then(
            (ask) => {
              parts = partsOf(ctx, ask);
            },
            (e) => {
              console.warn('made on the page', e);
            },
          )
          .finally(() => {
            text2 = 'there';
          });
      }
      return text2 === 'there';
    },
    () => {
      parts = null;
      text2 = 'none';
    },
  );
}
