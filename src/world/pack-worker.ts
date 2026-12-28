// @ts-nocheck
import '../core/fast-hypot.ts';
import './worker-ready.ts';
import { packsOf2, packsOf3 } from './packs.ts';

self.onmessage = async ({ data }) => {
  const postMessage = self.postMessage;
  try {
    const pack = await packsOf2(data.bytes);
    postMessage(
      {
        id: data.id,
        pack,
      },
      [...packsOf3(pack)],
    );
  } catch (error) {
    postMessage({
      id: data.id,
      error: String(error),
    });
  }
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
