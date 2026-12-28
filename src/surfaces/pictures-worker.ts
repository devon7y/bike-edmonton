// @ts-nocheck
import '../core/fast-hypot.ts';
import { groundReliefOf4, groundReliefOf5, groundReliefOf6, makeGroundRelief } from './ground-relief.ts';
import { letGo } from '../core/let-go.ts';
import { makePen, picturePenOf2 } from '../core/press/picture-pen.ts';
import { cutOf } from './cut.ts';
import { blocksOf, blocksOf2 } from './blocks.ts';

const makePicturesWorker = (e) => ({
  w: e.width,
  h: e.height,
  part: (t, n, r, i, height) => picturesWorkerOf(e, t, n, r, i, height),
});
const makePicturesWorker2 = (pen) => (t) => ({
  w: t.w,
  h: t.h,
  part: (n, r, i, a, o) => cutOf(pen, t.x + n, t.y + r, i, a, o),
});
const offscreenCanvas = new OffscreenCanvas(1, 1);
const context = offscreenCanvas.getContext('2d', {
  willReadFrequently: true,
});
const reliefOf = ({ blocks, reliefSize, bare }, r) =>
  blocks && !bare
    ? blocksOf(picturesWorkerOf3(r), reliefSize, true).map((e, index) => blocksOf2(e, Math.max(1, reliefSize >> index)))
    : [picturesWorkerOf3(r)];
self.onmessage = async (pen) => {
  const data = pen.data;
  const bar = await picturesWorkerOf4(data).catch((error) => {
    console.error(`the picture ${data.kind} ${data.layer} can't be read: ${String(error)}`);
    return data.cells
      ? {
          id: data.id,
          colour: [],
          relief: [],
        }
      : picturesWorkerOf4({
          ...data,
          colour: undefined,
          detail: undefined,
        });
  });
  self.postMessage(
    bar,
    [bar, ...(bar.all ?? [])].flatMap((glow) => [...glow.colour, ...glow.relief]).map((e) => e.buffer),
  );
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
function picturesWorkerOf(e, t, n, r, i, height) {
  if (offscreenCanvas.width !== height || offscreenCanvas.height !== height) {
    offscreenCanvas.width = height;
    offscreenCanvas.height = height;
  }
  context.setTransform(1, 0, 0, -1, 0, height);
  context.globalCompositeOperation = 'copy';
  context.imageSmoothingQuality = 'high';
  context.drawImage(e, t, n, r, i, 0, 0, height, height);
  return context.getImageData(0, 0, height, height).data;
}
function picturesWorkerOf2(colour, t, size) {
  const list = new Uint8Array(size * size * 4);
  const i = t / size;
  for (let i2 = 0; i2 < size; i2++) {
    for (let i3 = 0; i3 < size; i3++) {
      const s = (i3 + 0.5) * i - 0.5;
      const c = (i2 + 0.5) * i - 0.5;
      const l = Math.floor(s);
      const u = Math.floor(c);
      const d = s - l;
      const f = c - u;
      const p = (((u + t) % t) * t + ((l + t) % t)) * 4;
      const m = (((u + t) % t) * t + ((l + 1) % t)) * 4;
      const h = (((u + 1) % t) * t + ((l + t) % t)) * 4;
      const g = (((u + 1) % t) * t + ((l + 1) % t)) * 4;
      for (let i = 0; i < 4; i++) {
        list[(i2 * size + i3) * 4 + i] =
          (colour[p + i] * (1 - d) + colour[m + i] * d) * (1 - f) +
          (colour[h + i] * (1 - d) + colour[g + i] * d) * f +
          0.5;
      }
    }
  }
  return list;
}
function doPicturesWorker(list, size) {
  const list2 = [];
  const list3 = new Float32Array(size * size * 4);
  for (let i = 0; i < list3.length; i += 4) {
    const n = list[i + 3] / 255;
    list3[i] = list[i] * n;
    list3[i + 1] = list[i + 1] * n;
    list3[i + 2] = list[i + 2] * n;
    list3[i + 3] = n;
  }
  list2.push(list3);
  for (let e = size >> 1, list = list3; e >= 1; e >>= 1) {
    const list3 = new Float32Array(e * e * 4);
    const r = e * 8;
    for (let i = 0, a = 0; i < e; i++) {
      for (let o = 0; o < e; o++, a += 4) {
        for (let i2 = 0; i2 < 4; i2++) {
          const s = i * 2 * r + o * 8 + i2;
          list3[a + i2] = list[s] + list[s + 4] + list[s + r] + list[s + r + 4];
        }
      }
    }
    list2.push(list3);
    list = list3;
  }
  for (let count = list2.length - 2; count >= 0; count--) {
    const r = size >> count;
    const list = list2[count];
    const list3 = list2[count + 1];
    for (let i = 0, t = 0; i < r; i++) {
      for (let n = 0; n < r; n++, t += 4) {
        if (list[t + 3] < 0.02) {
          const o = ((i >> 1) * (r >> 1) + (n >> 1)) * 4;
          const s = 0.02 / Math.max(0.000001, list3[o + 3]);
          for (let i = 0; i < 4; i++) {
            list[t + i] = list3[o + i] * s;
          }
        }
      }
    }
  }
  for (let i = 0; i < list3.length; i += 4) {
    if (list[i + 3] < 250) {
      for (let i2 = 0; i2 < 3; i2++) {
        list[i + i2] = Math.min(255, list3[i + i2] / Math.max(0.000001, list3[i + 3]));
      }
    }
  }
}
function doPicturesWorker2(list) {
  const fn = (list, t) => {
    let n = 0;
    for (let i = 3; i < list.length; i += 4) {
      if (list[i] * t >= 128) {
        n++;
      }
    }
    return n / (list.length / 4);
  };
  const n = fn(list[0], 1);
  for (let i = 1; i < list.length - 2; i++) {
    const list2 = list[i];
    let a = 0.5;
    let o = 4;
    for (let i = 0; i < 8; i++) {
      const e = (a + o) / 2;
      if (fn(list2, e) < n) {
        a = e;
      } else {
        o = e;
      }
    }
    for (let i = 3; i < list2.length; i += 4) {
      list2[i] = Math.min(255, list2[i] * o);
    }
  }
}
function doPicturesWorker3(walker, t, list, reliefSize) {
  const w = walker.w / 2;
  const h = walker.h / t;
  for (let i = 0; i < 4; i++) {
    const part = walker.part((i % 2) * w, (i >> 1) * h, w, h, reliefSize);
    for (let i2 = 0; i2 < part.length; i2 += 4) {
      list[i2 + i] = part[i2];
    }
  }
}
function picturesWorkerOf3(list) {
  for (let i = 0; i < list.length; i += 4) {
    const n = list[i];
    list[i] = list[i + 2];
    list[i + 2] = list[i + 3];
    list[i + 3] = n;
  }
  return list;
}
async function picturesWorkerOf4(e) {
  if (!e.cells) {
    const fn = async (bytes) => (bytes ? makePicturesWorker(await picturePenOf2(bytes)) : undefined);
    return makePicturesWorker3(e, await fn(e.colour), await fn(e.detail));
  }
  const pen = await makePen(e.colour);
  const pen2 = await makePen(e.detail);
  const fn = makePicturesWorker2(pen);
  const fn2 = makePicturesWorker2(pen2);
  const all = e.cells.map(([t, n]) => makePicturesWorker3(e, fn(t), fn2(n)));
  letGo(pen.data, pen2.data, e.colour, e.detail);
  return {
    id: e.id,
    colour: [],
    relief: [],
    all,
  };
}
function makePicturesWorker3(e, walker, walker2) {
  const { size, reliefSize } = e;
  if (e.kind === 'ripple') {
    return {
      id: e.id,
      colour: [],
      relief: [groundReliefOf5(reliefSize)],
    };
  }
  if (e.kind === 'cutout') {
    let a;
    a = walker
      ? new Uint8Array(walker.part(0, 0, walker.w, walker.h, size))
      : picturesWorkerOf2(groundReliefOf6(e.layer, 256), 256, size);
    doPicturesWorker(a, size);
    const list = e.bare && !e.sharp ? [a] : blocksOf(a, size);
    if (e.sharp) {
      doPicturesWorker2(list);
    }
    const list2 = new Uint8Array(reliefSize * reliefSize * 4);
    if (walker2) {
      doPicturesWorker3(walker2, 2, list2, reliefSize);
    } else {
      for (let i = 0; i < list2.length; i += 4) {
        list2[i] = list2[i + 1] = 128;
        list2[i + 2] = e.layer === 'leaves' ? 128 : 205;
        list2[i + 3] = e.layer === 'leaves' ? 160 : 0;
      }
    }
    return {
      id: e.id,
      colour: list.map((t, index) => (e.blocks && !e.bare ? blocksOf2(t, Math.max(1, size >> index)) : t)),
      relief: reliefOf(e, list2),
    };
  }
  if (e.kind === 'wear') {
    let t;
    if (walker2) {
      t = new Uint8Array(reliefSize * reliefSize * 4);
      doPicturesWorker3(walker2, 2, t, reliefSize);
    } else {
      t = picturesWorkerOf2(groundReliefOf4(256), 256, reliefSize);
    }
    return {
      id: e.id,
      colour: [],
      relief: [t],
    };
  }
  let list;
  let o;
  if (walker && walker2) {
    list = new Uint8Array(walker.part(0, 0, walker.w, walker.h, size));
    o = new Uint8Array(reliefSize * reliefSize * 4);
    doPicturesWorker3(walker2, 3, o, reliefSize);
    const w = walker2.w / 2;
    const h = walker2.h / 3;
    const part = walker2.part(0, 2 * h, w, h, size);
    for (let i = 0; i < part.length; i += 4) {
      list[i + 3] = part[i];
    }
  } else {
    const glow = makeGroundRelief(e.layer, 256);
    list = picturesWorkerOf2(glow.colour, 256, size);
    o = picturesWorkerOf2(glow.relief, 256, reliefSize);
  }
  return {
    id: e.id,
    colour:
      e.blocks && !e.bare ? blocksOf(list, size).map((e, index) => blocksOf2(e, Math.max(1, size >> index))) : [list],
    relief: reliefOf(e, o),
  };
}
