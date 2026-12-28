// @ts-nocheck
import { numbersTable, numbersValue2, numbersValue3 } from './numbers.ts';

const { w, h, step, x, z, soft } = numbersTable;
const plainShapesNumber = -200;
const plainShapesNumber2 = 350;
const plainShapesOf = (ring) =>
  Math.abs(
    ring.reduce((sum, point, r) => {
      const ring2 = ring[(r + 1) % ring.length];
      return sum + point[0] * ring2[1] - ring2[0] * point[1];
    }, 0),
  ) / 2;
const plainShapesArray = new Float32Array(1);
const plainShapesArray2 = new Uint32Array(plainShapesArray.buffer);
const plainShapesOf2 = (e) =>
  numbersValue2
    ? Math.max(0, Math.min(255, Math.floor((e - numbersValue2.low) / numbersValue2.step)))
    : plainShapesOf5(e);
const plainShapesOf3 = (count) => (numbersValue2 ? new Uint8Array(count) : new Uint16Array(count));
export function plainShapesOf4(fn) {
  const t = new Float32Array(w * h);
  for (let i = 0; i < h; i += soft) {
    const list = t.subarray(i * w, (i + 1) * w);
    for (let i2 = 0; i2 < w; i2 += soft) {
      list.fill(Math.max(0, fn(x + (i2 + soft / 2) * step, z + (i + soft / 2) * step)), i2, i2 + soft);
    }
    for (let i2 = 1; i2 < soft; i2++) {
      t.copyWithin((i + i2) * w, i * w, (i + 1) * w);
    }
  }
  return t;
}
export function doPlainShapes(list, t) {
  const changed = [];
  for (const { ring, top, crown, base, street } of t) {
    if (base > street + 6 && plainShapesOf(ring) < plainShapesNumber2) {
      continue;
    }
    let t = Infinity;
    let c = -1 / 0;
    for (const point of ring) {
      t = Math.min(t, point[1]);
      c = Math.max(c, point[1]);
    }
    const top2 = top + crown * 0.5;
    for (let i = Math.max(0, Math.ceil((t - z) / step - 0.5)); i < h; i++) {
      const z2 = z + (i + 0.5) * step;
      if (z2 > c) {
        break;
      }
      changed.length = 0;
      for (let e = 0, count = ring.length - 1; e < ring.length; count = e++) {
        const ring2 = ring[e];
        const ring3 = ring[count];
        if (ring2[1] > z2 != ring3[1] > z2) {
          changed.push(ring2[0] + ((z2 - ring2[1]) / (ring3[1] - ring2[1])) * (ring3[0] - ring2[0]));
        }
      }
      changed.sort((a, b) => a - b);
      for (let i2 = 0; i2 + 1 < changed.length; i2 += 2) {
        const r = Math.max(0, Math.ceil((changed[i2] - x) / step - 0.5));
        const a = Math.min(w - 1, Math.floor((changed[i2 + 1] - x) / step - 0.5));
        for (let t = r; t <= a; t++) {
          const n = i * w + t;
          if (list[n] < top2) {
            list[n] = top2;
          }
        }
      }
    }
  }
}
function plainShapesOf5(e) {
  plainShapesArray[0] = e;
  const t = plainShapesArray2[0];
  const n = (t >>> 16) & 32768;
  const r = ((t >>> 23) & 255) - 112;
  return r <= 0 ? n : r >= 31 ? n | 31743 : n | (r << 10) | ((t >>> 13) & 1023);
}
export function plainShapesOf6(list, t, n, r) {
  const list2 = plainShapesOf3(w * h);
  const a = Math.max(0.04, n / (Math.hypot(t, r) || 0.000001));
  const o = Math.abs(r) >= Math.abs(t);
  const h2 = o ? h : w;
  const w2 = o ? w : h;
  const w3 = o ? w : 1;
  const w4 = o ? 1 : w;
  const d = o ? r : t;
  const f = (o ? t : r) / Math.abs(d);
  const p = step * Math.hypot(1, f) * a;
  const m = Math.floor(f);
  const h3 = f - m;
  let list3 = new Float32Array(w2 + 4).fill(plainShapesNumber);
  let list4 = new Float32Array(w2 + 4).fill(plainShapesNumber);
  for (let i = 0; i < h2; i++) {
    const n = (d > 0 ? h2 - 1 - i : i) * w3;
    for (let i = 0; i < w2; i++) {
      const r = i + m;
      const a = r < 0 || r >= w2 ? plainShapesNumber : list3[r];
      const o = r + 1 < 0 || r + 1 >= w2 ? plainShapesNumber : list3[r + 1];
      const s = a * (1 - h3) + o * h3 - p;
      const l = n + i * w4;
      const d = list[l] * numbersValue3;
      list2[l] = plainShapesOf2(s > d - 60 ? s : d - 60);
      list4[i] = s > d ? s : d;
    }
    const r = list3;
    list3 = list4;
    list4 = r;
  }
  return list2;
}
export function plainShapesOf7(list) {
  const w2 = w / soft;
  const h2 = h / soft;
  let list2 = new Float32Array(w2 * h2);
  let list3 = new Float32Array(w2 * h2);
  for (let i = 0; i < h2; i++) {
    for (let i2 = 0; i2 < w2; i2++) {
      let a = 0;
      for (let i3 = 0; i3 < soft; i3++) {
        for (let i4 = 0; i4 < soft; i4++) {
          a += list[(i * soft + i3) * w + i2 * soft + i4];
        }
      }
      list2[i * w2 + i2] = a / (soft * soft);
    }
  }
  for (let i = 0; i < 4; i++) {
    const w = i % 2 ? w2 : 1;
    for (let i = 0; i < h2; i++) {
      for (let i2 = 0; i2 < w2; i2++) {
        let s = 0;
        let c = 0;
        for (let i3 = -2; i3 <= 2; i3++) {
          const l = w === 1 ? i2 + i3 : i + i3;
          if (!(l < 0 || l >= (w === 1 ? w2 : h2))) {
            s += list2[i * w2 + i2 + i3 * w];
            c++;
          }
        }
        list3[i * w2 + i2] = s / c;
      }
    }
    const o = list2;
    list2 = list3;
    list3 = o;
  }
  const list4 = plainShapesOf3(list2.length);
  for (let i = 0; i < list2.length; i++) {
    list4[i] = plainShapesOf2(list2[i]);
  }
  return list4;
}
