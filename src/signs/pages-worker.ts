// @ts-nocheck
import '../core/fast-hypot.ts';
import { picturePenOf2 } from '../core/press/picture-pen.ts';

const listPagesWorker = (e) =>
  Uint8Array.from(
    {
      length: 256,
    },
    (t, n) => Math.max(0, Math.min(255, Math.round(((n - 128) / e + 0.5) * 255))),
  );
const pagesWorkerValue = listPagesWorker(16);
const pagesWorkerValue2 = listPagesWorker(32);
self.onmessage = async (pen) => {
  const { bytes, side, small } = pen.data;
  const c = await picturePenOf2(bytes);
  const { width } = c;
  const small2 = small && width === side / 2;
  const width2 = small2 ? width : side;
  const context = new OffscreenCanvas(width2, width2).getContext('2d', {
    willReadFrequently: true,
  });
  context.imageSmoothingQuality = 'high';
  context.globalCompositeOperation = 'copy';
  const finally2 = {
    pages: [],
    cover: [],
  };
  for (let i = 0; i < c.height; i += width) {
    context.drawImage(c, 0, i, width, width, 0, 0, width2, width2);
    const data = context.getImageData(0, 0, width2, width2).data;
    const list = new Uint8Array(width2 * width2);
    const side2 = width2 / 2;
    const list2 = small2 ? pagesWorkerValue2 : pagesWorkerValue;
    const list3 = new Uint8Array(side2 * side2);
    for (let i = 0; i < list.length; i++) {
      list[i] = data[i * 4];
    }
    for (let i = 0, t = 0; i < side2; i++) {
      for (let r = 0, i2 = i * 2 * width2; r < side2; r++, i2 += 2) {
        list3[t++] =
          (list2[list[i2]] + list2[list[i2 + 1]] + list2[list[i2 + width2]] + list2[list[i2 + width2 + 1]] + 2) >> 2;
      }
    }
    finally2.pages.push(small && !small2 ? pagesWorkerOf(list, side) : list);
    finally2.cover.push(small && !small2 ? pagesWorkerOf(list3, side2) : list3);
  }
  c.close();
  self.postMessage(
    finally2,
    [...finally2.pages, ...finally2.cover].map((e) => e.buffer),
  );
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
function pagesWorkerOf(list, side) {
  const side2 = side / 2;
  const list2 = new Uint8Array(side2 * side2);
  for (let i = 0, a = 0; i < side2; i++) {
    for (let o = 0, s = i * 2 * side; o < side2; o++, s += 2) {
      list2[a++] = (list[s] + list[s + 1] + list[s + side] + list[s + side + 1] + 2) >> 2;
    }
  }
  return list2;
}
