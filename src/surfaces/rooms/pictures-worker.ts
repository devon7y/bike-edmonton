// @ts-nocheck
import '../../core/fast-hypot.ts';
import { makePen, picturePenOf2 } from '../../core/press/picture-pen.ts';
import { letGo } from '../../core/let-go.ts';
import { cutOf } from '../cut.ts';

const picturesWorkerOf = (e, t, n) =>
  (Math.round((e * 31) / 255) << 11) | (Math.round((t * 63) / 255) << 5) | Math.round((n * 31) / 255);
const picturesWorkerOf2 = (e) => (e < 0 ? 0 : e > 255 ? 255 : e);
self.onmessage = async ({ data }) => {
  const { cells } = data;
  if (cells) {
    const pen = await makePen(data.bytes);
    data.at.forEach((at, index) => {
      const cell = cells[index];
      doPicturesWorker((e, t, r, i, o) => cutOf(pen, cell.x + e, cell.y + t, r, i, o), cell.w, cell.h, at, data);
    });
    letGo(pen.data, data.bytes);
    return;
  }
  const n = await picturePenOf2(data.bytes);
  doPicturesWorker((e, t, r, i, a) => picturesWorkerOf3(n, e, t, r, i, a), n.width, n.height, data.at[0], data);
  n.close();
};
if (typeof WorkerGlobalScope !== 'undefined' && self.name.startsWith('~')) {
  self.postMessage('\0here');
}
function picturesWorkerOf3(e, t, n, r, i, a) {
  const context = new OffscreenCanvas(a, a).getContext('2d', {
    willReadFrequently: true,
  });
  context.setTransform(1, 0, 0, -1, 0, a);
  context.imageSmoothingQuality = 'high';
  context.drawImage(e, t, n, r, i, 0, 0, a, a);
  return context.getImageData(0, 0, a, a).data;
}
function picturesWorkerOf4(list, size) {
  const n = size >> 1;
  const list2 = new Uint8Array(n * n * 4);
  for (let i = 0, a = 0; i < n; i++) {
    for (let o = 0; o < n; o++, a += 4) {
      const n = (i * 2 * size + o * 2) * 4;
      const s = n + size * 4;
      for (let i = 0; i < 3; i++) {
        const i2 = list[n + i];
        const o = list[n + 4 + i];
        const c = list[s + i];
        const l = list[s + 4 + i];
        list2[a + i] = Math.sqrt((i2 * i2 + o * o + c * c + l * l) / 4) + 0.5;
      }
      list2[a + 3] = 255;
    }
  }
  return list2;
}
function picturesWorkerOf5(list, size) {
  const n = Math.max(1, size >> 2);
  const r = new Uint8Array(n * n * 8);
  const dataView = new DataView(r.buffer);
  const list2 = new Float32Array(16);
  const list3 = new Float32Array(16);
  const list4 = new Float32Array(16);
  for (let i = 0, c = 0; i < n; i++) {
    for (let l = 0; l < n; l++, c += 8) {
      let n = 0;
      let u = 0;
      let d = 0;
      for (let i2 = 0; i2 < 16; i2++) {
        const c = (Math.min(size - 1, i * 4 + (i2 >> 2)) * size + Math.min(size - 1, l * 4 + (i2 & 3))) * 4;
        n += list2[i2] = list[c];
        u += list3[i2] = list[c + 1];
        d += list4[i2] = list[c + 2];
      }
      n /= 16;
      u /= 16;
      d /= 16;
      let m = 0;
      let h = 0;
      let g = 0;
      let _ = Infinity;
      let v = -1 / 0;
      let y = 0;
      let b = 0;
      let x = 0;
      for (let i = 0; i < 16; i++) {
        const t = list2[i] - n;
        const r = list3[i] - u;
        const i2 = list4[i] - d;
        m += t * r;
        h += r * i2;
        g += t * i2;
        y += t * t;
        b += r * r;
        x += i2 * i2;
      }
      let S = Math.sqrt(y);
      let C = Math.sqrt(b);
      let w = Math.sqrt(x);
      if (C >= S && C >= w) {
        if (m < 0) {
          S = -S;
        }
        if (h < 0) {
          w = -w;
        }
      } else if (S >= w) {
        if (m < 0) {
          C = -C;
        }
        if (g < 0) {
          w = -w;
        }
      } else {
        if (g < 0) {
          S = -S;
        }
        if (h < 0) {
          C = -C;
        }
      }
      const distance = Math.hypot(S, C, w) || 1;
      S /= distance;
      C /= distance;
      w /= distance;
      for (let i = 0; i < 16; i++) {
        const t = (list2[i] - n) * S + (list3[i] - u) * C + (list4[i] - d) * w;
        if (t < _) {
          _ = t;
        }
        if (t > v) {
          v = t;
        }
      }
      const E = (v - _) / 20;
      _ += E;
      v -= E;
      let D = picturesWorkerOf(
        picturesWorkerOf2(n + S * v),
        picturesWorkerOf2(u + C * v),
        picturesWorkerOf2(d + w * v),
      );
      let O = picturesWorkerOf(
        picturesWorkerOf2(n + S * _),
        picturesWorkerOf2(u + C * _),
        picturesWorkerOf2(d + w * _),
      );
      let k = 0;
      if (D !== O) {
        const e = D < O;
        if (e) {
          [D, O] = [O, D];
        }
        for (let i = 0; i < 16; i++) {
          let r = Math.round(((v - ((list2[i] - n) * S + (list3[i] - u) * C + (list4[i] - d) * w)) / (v - _)) * 3);
          r = r < 0 ? 0 : r > 3 ? 3 : r;
          if (e) {
            r = 3 - r;
          }
          k |= (r === 0 ? 0 : r === 3 ? 1 : r + 1) << (i * 2);
        }
      }
      dataView.setUint16(c, D, true);
      dataView.setUint16(c + 2, O, true);
      dataView.setUint32(c + 4, k >>> 0, true);
    }
  }
  return r;
}
function doPicturesWorker(fn, width, height, at, data) {
  const width2 = width / 2;
  const { deep } = data;
  if (height !== width + width2) {
    throw Error("a room's picture is one and a half times as high as wide");
  }
  let s = new Uint8Array(fn(0, 0, width, width, data.size));
  const levels = [];
  for (
    let size = data.size;
    size >= 1 && (levels.push(data.blocks && !data.bare ? picturesWorkerOf5(s, size) : s), !data.bare);
    size >>= 1
  ) {
    if (size > 1) {
      s = picturesWorkerOf4(s, size);
    }
  }
  const list = fn(0, width, width2, width2, deep);
  const list2 = fn(width2, width, width2, width2, deep);
  const aux = new Uint8Array(deep * deep * 2);
  for (let i = 0; i < deep * deep; i++) {
    aux[i * 2] = list[i * 4];
    aux[i * 2 + 1] = list2[i * 4];
  }
  self.postMessage(
    {
      at,
      levels,
      aux,
    },
    [...levels.map((level) => level.buffer), aux.buffer],
  );
}
