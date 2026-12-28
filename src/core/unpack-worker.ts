// @ts-nocheck
import './fast-hypot.ts';
import { makePen } from './press/picture-pen.ts';

const postMessage = self.postMessage;
self.onmessage = async ({ data: { id, bytes, layers } }) => {
  try {
    const { data, width, height } = await makePen(bytes);
    const height2 = height / layers;
    if (!Number.isInteger(height2)) {
      throw Error(`a picture ${height} high can't hold ${layers} layers`);
    }
    postMessage(
      {
        id,
        data: new Uint8Array(data.buffer),
        width,
        height: height2,
      },
      [data.buffer],
    );
  } catch (error) {
    postMessage({
      id,
      error: String(error),
    });
  }
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
