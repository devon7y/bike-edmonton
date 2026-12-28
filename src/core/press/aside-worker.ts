// @ts-nocheck
import { webglPressOf3, webglPressOf4, webglPressOf5 } from './webgl-press.ts';

const postMessage = self.postMessage;
self.onmessage = ({ data }) => {
  const { id } = data;
  try {
    if ('ready' in data) {
      webglPressOf4();
      postMessage({
        id,
      });
      return;
    }
    if ('squares' in data) {
      const blocks = webglPressOf3(data.squares);
      postMessage(
        {
          id,
          blocks,
        },
        blocks.flat().map((block) => block.buffer),
      );
      return;
    }
    const levels = webglPressOf5(data.picture, data.layers, data.side, data.light);
    if (data.picture instanceof ImageBitmap) {
      data.picture.close();
    }
    postMessage(
      {
        id,
        levels,
      },
      levels.map((level) => level.data.buffer),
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
