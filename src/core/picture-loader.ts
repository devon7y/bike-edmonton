// @ts-nocheck
import workerUrl from './unpack-worker.ts?worker&url';
import { DataArrayTexture } from 'three/webgpu';
import { workerOf } from './worker-of.ts';
import { workerCount } from './quality.ts';

class Pictures {
  constructor(e) {
    return workerOf(workerUrl, {
      type: 'module',
      ...e,
    });
  }
}
let pictureLoaderList = [];
let pictureLoaderNumber = 0;
const byKey = new Map();
const pictureLoaderOf = (e) => e.data.length / (e.width * e.height * 4);
export function makePictureLoader(bytes, layers) {
  return new Promise((resolve, reject) => {
    const id = pictureLoaderNumber++;
    byKey.set(id, {
      done: resolve,
      failed: reject,
    });
    (pictureLoaderList[id % workerCount(2, 0)] ??= pictureLoaderOf2()).postMessage(
      {
        id,
        bytes,
        layers,
      },
      [bytes],
    );
  });
}
function pictureLoaderOf2() {
  const pictures = new Pictures({
    name: 'pictures',
  });
  pictures.onmessage = ({ data }) => {
    const shaders = byKey.get(data.id);
    byKey.delete(data.id);
    if ('error' in data) {
      shaders?.failed(Error(data.error));
    } else {
      shaders?.done(new DataArrayTexture(data.data, data.width, data.height, pictureLoaderOf(data)));
    }
    if (!byKey.size) {
      for (const animals of pictureLoaderList) {
        animals?.terminate();
      }
      pictureLoaderList = [];
    }
  };
  pictures.onerror = (error) => {
    for (const [t, slot] of byKey) {
      byKey.delete(t);
      slot.failed(Error('a picture could not be opened: ' + error.message));
    }
  };
  return pictures;
}
