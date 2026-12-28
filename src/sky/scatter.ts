// @ts-nocheck
const scatterNumber = 6360000;
const scatterNumber2 = 60000;
const scatterList = [4.35, 4.75, 5.5];
const scatterList2 = [0.0000058, 0.0000136, 0.000032];
const scatterNumber3 = 8000;
const scatterList3 = [0.000044, 0.000054, 0.000068];
const scatterNumber4 = 1200;
const scatterNumber5 = 1.11;
const scatterList4 = [0.0000021, 0.0000017, 8.5e-8];
const scatterNumber6 = 0.16;
const scatterOf = (tall) => Math.exp(-tall / scatterNumber3);
const scatterOf2 = (tall) => Math.exp(-tall / scatterNumber4);
const scatterOf3 = (tall) => Math.max(0, 1 - Math.abs(tall - 25000) / 15000);
export const scatterOf4 = (e) => {
  const fn = (t) => (1 - t * t) / (4 * Math.PI * (1 + t * t - 2 * t * e) ** 1.5);
  return 0.72 * fn(0.62) + 0.2 * fn(0.9) + 0.08 * fn(-0.3);
};
const scatterOf5 = (e) => (3 / (16 * Math.PI)) * (1 + e * e);
const scatterNumber7 = 40;
const scatterNumber8 = 192;
const scatterArray = new Float32Array(23040);
const scatterOf6 = (e) => scatterNumber2 * (e / 39) ** 2;
const scatterOf7 = (tall) => -Math.sqrt(Math.max(0, 1 - (scatterNumber / (scatterNumber + tall)) ** 2));
const scatterNumber9 = 8;
const scatterNumber10 = 28;
const scatterNumber11 = -0.25;
const scatterArray2 = new Float32Array(672);
const scatterOf8 = (e) => 30000 * (e / 7) ** 2;
let scatterFlag = false;
export const scatterOf9 = (e) => Math.sin((Math.PI / 2) * e * e);
function doScatter() {
  for (let i = 0; i < scatterNumber7; i++) {
    const tall = scatterOf6(i);
    const n = scatterNumber + tall;
    const r = scatterOf7(tall);
    for (let i2 = 0; i2 < scatterNumber8; i2++) {
      const i3 = r + (1 - r) * (i2 / 191) ** 3;
      const a = -n * i3 + Math.sqrt(Math.max(0, n * n * (i3 * i3 - 1) + 6420000 ** 2));
      let o = 0;
      let s = 0;
      let c = 0;
      for (let i = 0, t = 0; i < 40; i++) {
        const r = a * ((i + 1) / 40) ** 2;
        const l = (t + r) / 2;
        const u = r - t;
        const d = Math.max(0, Math.sqrt(n * n + l * l + 2 * n * l * i3) - scatterNumber);
        o += scatterOf(d) * u;
        s += scatterOf2(d) * u;
        c += scatterOf3(d) * u;
        t = r;
      }
      for (let i3 = 0; i3 < 3; i3++) {
        scatterArray[(i * scatterNumber8 + i2) * 3 + i3] = Math.exp(
          -(scatterList2[i3] * o + scatterList3[i3] * scatterNumber5 * s + scatterList4[i3] * c),
        );
      }
    }
  }
}
function scatterOf10(tall, y, list) {
  const r = scatterOf7(tall);
  const i = Math.min(1, Math.max(0, (y - r) / 0.0093 + 0.5));
  const a = Math.sqrt(Math.min(1, Math.max(0, tall / scatterNumber2))) * 39;
  const o = Math.cbrt(Math.min(1, Math.max(0, (y - r) / (1 - r)))) * 191;
  const s = Math.min(38, a | 0);
  const c = Math.min(190, o | 0);
  const l = a - s;
  const u = o - c;
  const d = (s * scatterNumber8 + c) * 3;
  for (let i2 = 0; i2 < 3; i2++) {
    const t = scatterArray[d + i2] + (scatterArray[d + 3 + i2] - scatterArray[d + i2]) * u;
    const r = scatterArray[d + 576 + i2] + (scatterArray[d + 576 + 3 + i2] - scatterArray[d + 576 + i2]) * u;
    list[i2] = (t + (r - t) * l) * i;
  }
  return list;
}
function doScatter2() {
  const list = [0, 0, 0];
  for (let i = 0; i < scatterNumber9; i++) {
    for (let i2 = 0; i2 < scatterNumber10; i2++) {
      const tall = scatterOf8(i) + 10;
      const i3 = scatterNumber + tall;
      const y = scatterNumber11 + (1.25 * i2) / 27;
      const o = Math.sqrt(1 - y * y);
      const list2 = [0, 0, 0];
      const list3 = [0, 0, 0];
      for (let i = 0; i < 48; i++) {
        const n = 1 - (2 * i + 1) / 48;
        const l = i * 2.39996;
        const u = Math.sqrt(1 - n * n) * Math.cos(l);
        const d = n < scatterOf7(tall);
        const f = d
          ? -i3 * n - Math.sqrt(Math.max(0, i3 * i3 * (n * n - 1) + scatterNumber * scatterNumber))
          : -i3 * n + Math.sqrt(i3 * i3 * (n * n - 1) + 6420000 ** 2);
        const list4 = [1, 1, 1];
        for (let i = 0, r = 0; i < 16; i++) {
          const l = f * ((i + 1) / 16) ** 2;
          const d = (r + l) / 2;
          const m = l - r;
          const h = Math.sqrt(i3 * i3 + d * d + 2 * i3 * d * n);
          const tall = h - scatterNumber;
          scatterOf10(tall, (i3 * y + d * (u * o + n * y)) / h, list);
          const _ = scatterOf(tall);
          const v = scatterOf2(tall);
          const y2 = scatterOf3(tall);
          for (let i = 0; i < 3; i++) {
            const n = scatterList2[i] * _ + scatterList3[i] * v;
            const r = scatterList2[i] * _ + scatterList3[i] * scatterNumber5 * v + scatterList4[i] * y2;
            const i2 = Math.exp(-r * m);
            const a = (list4[i] * (1 - i2) * n) / Math.max(r, 1e-12);
            list2[i] += (a * list[i]) / (4 * Math.PI);
            list3[i] += a;
            list4[i] *= i2;
          }
          r = l;
        }
        if (d) {
          scatterOf10(0, y, list);
          for (let i = 0; i < 3; i++) {
            list2[i] += (list4[i] * list[i] * Math.max(0, y) * scatterNumber6) / Math.PI;
          }
        }
      }
      for (let i3 = 0; i3 < 3; i3++) {
        scatterArray2[(i * scatterNumber10 + i2) * 3 + i3] = list2[i3] / 48 / (1 - list3[i3] / 48);
      }
    }
  }
}
function scatterOf11(tall, y, list) {
  const r = Math.sqrt(Math.min(1, tall / 30000)) * 7;
  const i = Math.min(1, Math.max(0, (y - scatterNumber11) / 1.25)) * 27;
  const a = Math.min(6, r | 0);
  const o = Math.min(26, i | 0);
  const s = r - a;
  const c = i - o;
  const l = (a * scatterNumber10 + o) * 3;
  for (let i = 0; i < 3; i++) {
    const t = scatterArray2[l + i] + (scatterArray2[l + 3 + i] - scatterArray2[l + i]) * c;
    const r = scatterArray2[l + 84 + i] + (scatterArray2[l + 84 + 3 + i] - scatterArray2[l + 84 + i]) * c;
    list[i] = t + (r - t) * s;
  }
  return list;
}
function doScatter3() {
  scatterFlag ||= (doScatter(), doScatter2(), true);
}
export function scatterOf12(tall, y, list) {
  doScatter3();
  scatterOf10(tall, y, list);
  for (let i = 0; i < 3; i++) {
    list[i] *= scatterList[i];
  }
  return list;
}
export function makeScatter(y) {
  doScatter3();
  const even = new Float32Array(3000);
  const lobe = new Float32Array(3000);
  const r = 6360120;
  const i = Math.sqrt(Math.max(0, 1 - y * y));
  const list = [0, 0, 0];
  const list2 = [0, 0, 0];
  for (let i2 = 0; i2 < 40; i2++) {
    const c = Math.max(0.0015, scatterOf9(i2 / 39));
    const l = Math.sqrt(1 - c * c);
    const u = -6360120 * c + Math.sqrt(r * r * (c * c - 1) + 6420000 ** 2);
    for (let i3 = 0; i3 < 25; i3++) {
      const f = l * i * Math.cos((Math.PI * i3) / 24) + c * y;
      const p = scatterOf5(f);
      const m = (i2 * 25 + i3) * 3;
      const list3 = [1, 1, 1];
      for (let i = 0, s = 0; i < 36; i++) {
        const l = u * ((i + 1) / 36) ** 2;
        const d = (s + l) / 2;
        const g = l - s;
        const _ = Math.sqrt(r * r + d * d + 2 * r * d * c);
        const tall = _ - scatterNumber;
        const y2 = (r * y + d * f) / _;
        scatterOf10(tall, y2, list);
        scatterOf11(tall, y2, list2);
        const b = scatterOf(tall);
        const x = scatterOf2(tall);
        const S = scatterOf3(tall);
        for (let i = 0; i < 3; i++) {
          const r = scatterList2[i] * b;
          const i2 = scatterList3[i] * x;
          const s = r + i2 * scatterNumber5 + scatterList4[i] * S;
          const c = Math.exp(-s * g);
          const l = (scatterList[i] * list3[i] * (1 - c)) / Math.max(s, 1e-12);
          even[m + i] += l * (r * list[i] * p + (r + i2) * list2[i]);
          lobe[m + i] += l * i2 * list[i];
          list3[i] *= c;
        }
        s = l;
      }
    }
  }
  const s = Math.min(1, Math.max(0, (0.3 - y) / 0.28));
  for (let i = 0; i < 40; i++) {
    const r = Math.exp(-scatterOf9(i / 39) / 0.13);
    for (let i2 = 0; i2 < 25; i2++) {
      const a = (i * 25 + i2) * 3;
      const o = 0.5 + 0.5 * Math.cos((Math.PI * i2) / 24);
      const c = 0.72 * Math.sqrt(r) * s * (1 - 0.9 * o * o);
      for (const list of [even, lobe]) {
        const t = 0.2126 * list[a] + 0.7152 * list[a + 1] + 0.0722 * list[a + 2];
        list[a] += (t * 1.1 - list[a]) * c;
        list[a + 1] += (t * 0.95 - list[a + 1]) * c;
        list[a + 2] += (t * 1.16 - list[a + 2]) * c;
      }
      even[a] *= 1.4 + 1.05 * r;
      even[a + 1] *= 1.42 + 0.62 * r;
      even[a + 2] *= 1.46 + 0.5 * r;
    }
  }
  return {
    even,
    lobe,
  };
}
