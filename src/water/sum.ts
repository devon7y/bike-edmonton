// @ts-nocheck
import { randomOf } from '../core/random.ts';

const sumNumber = 9.81;
function doSum(list, list2) {
  const list3 = new Float32Array(64);
  const list4 = new Float32Array(64);
  for (let i = 0; i < 64; i++) {
    list3[i] = Math.cos((2 * Math.PI * i) / 128);
    list4[i] = Math.sin((2 * Math.PI * i) / 128);
  }
  const i = Math.log2(128);
  const fn = (a, o) => {
    for (let i2 = 0; i2 < 128; i2++) {
      let r = 0;
      for (let i3 = 0; i3 < i; i3++) {
        r |= ((i2 >> i3) & 1) << (i - 1 - i3);
      }
      if (r <= i2) {
        continue;
      }
      const s = a + i2 * o;
      const c = a + r * o;
      const l = list[s];
      const u = list2[s];
      list[s] = list[c];
      list2[s] = list2[c];
      list[c] = l;
      list2[c] = u;
    }
    for (let i = 1; i < 128; i *= 2) {
      const s = 64 / i;
      for (let i2 = 0; i2 < 128; i2 += i * 2) {
        for (let i3 = 0; i3 < i; i3++) {
          const u = a + (i2 + i3) * o;
          const d = u + i * o;
          const f = list3[i3 * s];
          const p = list4[i3 * s];
          const m = list[d] * f - list2[d] * p;
          const h = list[d] * p + list2[d] * f;
          list[d] = list[u] - m;
          list2[d] = list2[u] - h;
          list[u] += m;
          list2[u] += h;
        }
      }
    }
  };
  for (let i = 0; i < 128; i++) {
    fn(i * 128, 1);
  }
  for (let i = 0; i < 128; i++) {
    fn(i, 128);
  }
}
export function sumOf() {
  const fn = randomOf('water.waves', 1);
  const fn2 = () => Math.sqrt(-2 * Math.log(1 - fn())) * Math.cos(2 * Math.PI * fn());
  const list = new Float32Array(16384);
  const list2 = new Float32Array(16384);
  const list3 = new Float32Array(16384);
  const fn3 = (e) => ((e < 64 ? e : e - 128) * 2 * Math.PI) / 32;
  for (let i = 0; i < 128; i++) {
    for (let i2 = 0; i2 < 128; i2++) {
      const r = fn3(i2);
      const l = fn3(i);
      const distance = Math.hypot(r, l);
      const d = i * 128 + i2;
      if (distance === 0 || i2 === 64 || i === 64 || distance > (2 * Math.PI) / 0.9) {
        continue;
      }
      const f = r / distance;
      const p = 0.12 + 0.88 * Math.max(0, f) ** 2.5;
      const m =
        (Math.exp(-((0.55 / distance) ** 2)) / (distance * distance)) *
        Math.sqrt(p) *
        Math.exp(-((distance * 0.11) ** 2));
      list[d] = fn2() * m;
      list2[d] = fn2() * m;
      list3[d] = Math.max(1, Math.round((Math.sqrt(sumNumber * distance) * 8) / (2 * Math.PI)));
    }
  }
  const list4 = new Float32Array(2097152);
  const list5 = new Float32Array(1048576);
  const list6 = new Float32Array(16384);
  const list7 = new Float32Array(16384);
  const list8 = new Float32Array(16384);
  const list9 = new Float32Array(16384);
  let h = 0;
  let g = 0;
  for (let i = 0; i < 64; i++) {
    for (let i2 = 0; i2 < 128; i2++) {
      for (let i3 = 0; i3 < 128; i3++) {
        const r = i2 * 128 + i3;
        const a = ((128 - i2) % 128) * 128 + ((128 - i3) % 128);
        const l = (-2 * Math.PI * list3[r] * i) / 64;
        const u = (-2 * Math.PI * list3[a] * i) / 64;
        const h = list[r] * Math.cos(l) - list2[r] * Math.sin(l) + (list[a] * Math.cos(u) - list2[a] * Math.sin(u));
        const g = list[r] * Math.sin(l) + list2[r] * Math.cos(l) - (list[a] * Math.sin(u) + list2[a] * Math.cos(u));
        const _ = fn3(i3);
        const v = fn3(i2);
        list6[r] = -_ * g - v * h;
        list7[r] = _ * h - v * g;
        list8[r] = h;
        list9[r] = g;
      }
    }
    doSum(list6, list7);
    doSum(list8, list9);
    for (let i2 = 0; i2 < 16384; i2++) {
      const n = i * 128 * 128 + i2;
      list4[2 * n] = list6[i2];
      list4[2 * n + 1] = list7[i2];
      list5[n] = list8[i2];
      h += list6[i2] * list6[i2] + list7[i2] * list7[i2];
      g += list8[i2] * list8[i2];
    }
  }
  const _ = 1 / Math.sqrt(h / 1048576);
  const v = 1 / Math.sqrt(g / 1048576);
  const list10 = new Uint8Array(4194304);
  const fn4 = (e) => Math.max(0, Math.min(255, Math.round(e * 255)));
  for (let i = 0; i < 1048576; i++) {
    const t = list4[2 * i] * _;
    const n = list4[2 * i + 1] * _;
    list10[4 * i] = fn4(t / 4 / 2 + 0.5);
    list10[4 * i + 1] = fn4(n / 4 / 2 + 0.5);
    list10[4 * i + 2] = fn4((t * t + n * n) / 8);
    list10[4 * i + 3] = fn4((list5[i] * v) / 4 / 2 + 0.5);
  }
  return list10;
}
