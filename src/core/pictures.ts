// @ts-nocheck
import workerUrl from './opener-worker.ts?worker&url';
import { workerOf } from './worker-of.ts';
import { picturePenOf2 } from './press/picture-pen.ts';
import { workerCount, workerName } from './quality.ts';
import { isStreetsTurn, streetsTurn } from './turns.ts';
import { freeSlot, hasSpareSlot, onSlotFreed, takeSlot } from './stream/worker-count.ts';

let picturesValue;
const voice = [];
const byKey = new Map();
const picturesList = [];
let picturesNumber = 0;
let picturesNumber2 = 0;
let picturesFlag = false;
const picturesOf = () => (isStreetsTurn() ? Math.max(2, workerCount(5, 2, 2)) : 2);
const picturesNumber3 = 8000;
Promise.resolve()
  .then(() => streetsTurn)
  .then(doPictures);
onSlotFreed(doPictures);
function picturesOf2() {
  const worker = workerOf(workerUrl, {
    type: 'module',
    name: workerName('pictures'),
  });
  picturesNumber++;
  worker.onmessage = ({ data }) => {
    const shaders = byKey.get(worker);
    byKey.delete(worker);
    picturesList.push(worker);
    freeSlot(true);
    if ('error' in data) {
      shaders?.failed(Error('a picture could not be opened: ' + data.error));
    } else {
      shaders?.done(data.picture);
    }
    doPictures();
  };
  worker.onerror = () => {
    const shaders = byKey.get(worker);
    if (shaders) {
      freeSlot(true);
    }
    byKey.delete(worker);
    picturesNumber--;
    picturesFlag = picturesNumber === 0;
    worker.terminate();
    if (shaders) {
      picturePenOf2(shaders.asked.bytes, shaders.asked.turned).then(shaders.done, shaders.failed);
    }
    doPictures();
  };
  return worker;
}
function doPictures() {
  while (voice.length) {
    if (picturesFlag) {
      const { asked, done, failed } = voice.shift();
      picturePenOf2(asked.bytes, asked.turned).then(done, failed);
      continue;
    }
    const worker = hasSpareSlot()
      ? (picturesList.pop() ?? (picturesNumber < picturesOf() ? picturesOf2() : undefined))
      : undefined;
    if (!worker) {
      return;
    }
    takeSlot(true);
    const piece = voice.shift();
    byKey.set(worker, piece);
    worker.postMessage(piece.asked);
  }
  clearTimeout(picturesValue);
  picturesValue = setTimeout(() => {
    for (const animals of picturesList.splice(0)) {
      animals.terminate();
      picturesNumber--;
    }
  }, picturesNumber3);
}
export function makePictures(bytes, turned = false) {
  return new Promise((resolve, reject) => {
    voice.push({
      asked: {
        id: picturesNumber2++,
        bytes,
        turned,
      },
      done: resolve,
      failed: reject,
    });
    doPictures();
  });
}
export function makePictures2(bytes, turned = false, grey = false) {
  return new Promise((resolve, reject) => {
    voice.push({
      asked: {
        id: picturesNumber2++,
        bytes,
        turned,
        bare: true,
        grey,
      },
      done: resolve,
      failed: reject,
    });
    doPictures();
  });
}
