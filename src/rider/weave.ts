// @ts-nocheck
import { DataArrayTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three/webgpu';
import { inSlices } from '../core/work.ts';
import { randomOf } from '../core/random.ts';

export const out = {
  pores: 0,
  grain: 1,
  knit: 2,
  twill: 3,
};
export const weaveList = [14, 26, 24, 16];
const weaveNumber = 256;
const smoothstep = (from, to, value) => {
  const share = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return share * share * (3 - 2 * share);
};
let weaveValue = null;
export const weaveOf = (files) => (weaveValue ??= inSlices(weaveOf2()).then((t) => files.send(t)));
function makeWeave(fn, t) {
  const from = Float32Array.from(
    {
      length: t * t,
    },
    () => fn() * 2 - 1,
  );
  return (e, r) => {
    const i = e * t;
    const a = r * t;
    const o = Math.floor(i);
    const s = Math.floor(a);
    const smoothstep2 = smoothstep(0, 1, i - o);
    const smoothstep3 = smoothstep(0, 1, a - s);
    const fn = (e, r) => from[(((r % t) + t) % t) * t + (((e % t) + t) % t)];
    return (
      (fn(o, s) * (1 - smoothstep2) + fn(o + 1, s) * smoothstep2) * (1 - smoothstep3) +
      (fn(o, s + 1) * (1 - smoothstep2) + fn(o + 1, s + 1) * smoothstep2) * smoothstep3
    );
  };
}
function makeWeave2(fn, t) {
  const from = Float32Array.from(
    {
      length: t * t * 2,
    },
    () => 0.1 + fn() * 0.8,
  );
  return (e, r) => {
    const i = e * t;
    const a = r * t;
    const o = Math.floor(i);
    const s = Math.floor(a);
    let distance = 9;
    let distance2 = 9;
    for (let e = s - 1; e <= s + 1; e++) {
      for (let r = o - 1; r <= o + 1; r++) {
        const o = ((((e % t) + t) % t) * t + (((r % t) + t) % t)) * 2;
        const distance3 = Math.hypot(r + from[o] - i, e + from[o + 1] - a);
        if (distance3 < distance) {
          distance2 = distance;
          distance = distance3;
        } else if (distance3 < distance2) {
          distance2 = distance3;
        }
      }
    }
    return [distance, distance2];
  };
}
function listWeave() {
  const fn = randomOf('rider weave', 7);
  const fn2 = makeWeave2(fn, 34);
  const fn3 = makeWeave2(fn, 22);
  const fn4 = makeWeave(fn, 9);
  const fn5 = makeWeave(fn, 60);
  const fn6 = makeWeave(fn, 128);
  const fn7 = makeWeave2(fn, 26);
  const fn8 = makeWeave2(fn, 60);
  const from = Float32Array.from(
    {
      length: 720,
    },
    () => fn(),
  );
  const fn9 = makeWeave(fn, 24);
  const from2 = Float32Array.from(
    {
      length: 40,
    },
    () => fn(),
  );
  const from3 = Float32Array.from(
    {
      length: 1600,
    },
    () => fn(),
  );
  return [
    (e, a) => {
      const [value] = fn2(e, a);
      const [s, c] = fn3(e + fn4(e, a) * 0.02, a);
      return [
        -0.055 * smoothstep(0.3, 0.05, value) - 0.028 * smoothstep(0.16, 0, c - s) + 0.012 * fn5(e, a),
        0.5 - 0.16 * smoothstep(0.28, 0.05, value) + 0.05 * fn4(e, a) + 0.04 * fn5(e, a),
      ];
    },
    (e, t) => {
      const [n, c] = fn7(e + fn5(e, t) * 0.004, t);
      const [l, u] = fn8(e, t);
      return [
        0.1 * smoothstep(0, 0.35, c - n) + 0.035 * smoothstep(0, 0.3, u - l) + 0.02 * fn6(e, t),
        0.5 - 0.16 * smoothstep(0.2, 0, c - n) + 0.07 * fn4(e, t),
      ];
    },
    (e, t) => {
      const n = e * 24;
      const r = Math.floor(n);
      const i = n - r;
      const o = i < 0.5 ? -1 : 1;
      const s = t * 30 + o * (i - 0.5) * 1.3;
      const u = Math.floor(s);
      const d = s - u;
      const f = Math.abs(Math.abs(i - 0.5) - 0.25 - 0.05 * Math.sin(d * 6.28)) / 0.25;
      const from2 = from[(((u % 30) + 30) % 30) * 24 + (r % 24)];
      const m = Math.sqrt(Math.max(0, 1 - f * f)) * (0.75 + 0.25 * Math.sin(Math.PI * d));
      return [
        0.17 * m + 0.05 * fn6(e, t) + 0.03 * fn9(e, t),
        0.26 + 0.24 * m + 0.3 * (from2 * from2 - 0.33) + 0.12 * fn6(e, t),
      ];
    },
    (e, t) => {
      const n = e * 40;
      const r = t * 40;
      const i = Math.floor(n);
      const o = Math.floor(r);
      const s = n - i;
      const c = r - o;
      const f = (((i + o) % 4) + 4) % 4 == 0;
      const sin = Math.sin(Math.PI * s);
      const m = f ? 0.25 + 0.2 * Math.sin(Math.PI * c) : 0.75 * sin;
      const h = f ? 0.3 + 0.5 * from3[o * 40 + i] : 0.06 * (from2[i] - 0.5) * 3;
      return [0.14 * m + 0.03 * fn6(e, t), 0.42 + h * (f ? 0.8 : 1) + 0.1 * (sin - 0.6) + 0.07 * fn9(e, t)];
    },
  ];
}
function* weaveOf2() {
  const from = listWeave();
  const list = new Uint8Array(weaveNumber * weaveNumber * 4 * from.length);
  const list2 = new Float32Array(weaveNumber * weaveNumber);
  const list3 = new Float32Array(weaveNumber * weaveNumber);
  for (const [index, fn] of from.entries()) {
    for (let i = 0; i < weaveNumber; i++) {
      for (let i2 = 0; i2 < weaveNumber; i2++) {
        [list2[i * weaveNumber + i2], list3[i * weaveNumber + i2]] = fn(
          (i2 + 0.5) / weaveNumber,
          (i + 0.5) / weaveNumber,
        );
      }
      yield;
    }
    const e = weaveNumber / weaveList[index];
    const fn2 = (e, t) => list2[((t + weaveNumber) % weaveNumber) * weaveNumber + ((e + weaveNumber) % weaveNumber)];
    let s = -9;
    let c = 9;
    for (const e of list2) {
      s = Math.max(s, e);
      c = Math.min(c, e);
    }
    for (let i = 0; i < weaveNumber; i++) {
      if ((i & 7) == 7) {
        yield;
      }
      for (let i2 = 0; i2 < weaveNumber; i2++) {
        const l = ((fn2(i2 - 1, i) - fn2(i2 + 1, i)) / 2) * e;
        const u = ((fn2(i2, i - 1) - fn2(i2, i + 1)) / 2) * e;
        const distance = Math.hypot(l, u, 1);
        const f = (index * weaveNumber * weaveNumber + i * weaveNumber + i2) * 4;
        list[f] = Math.round((l / distance) * 127.5 + 127.5);
        list[f + 1] = Math.round((u / distance) * 127.5 + 127.5);
        list[f + 2] = Math.round(Math.min(1, Math.max(0, list3[i * weaveNumber + i2])) * 255);
        list[f + 3] = Math.round(((fn2(i2, i) - c) / (s - c)) * 255);
      }
    }
  }
  const dataArrayTexture = new DataArrayTexture(list, weaveNumber, weaveNumber, from.length);
  dataArrayTexture.name = 'rider.weave';
  dataArrayTexture.format = RGBAFormat;
  dataArrayTexture.wrapS = dataArrayTexture.wrapT = RepeatWrapping;
  dataArrayTexture.magFilter = LinearFilter;
  dataArrayTexture.minFilter = LinearMipmapLinearFilter;
  dataArrayTexture.generateMipmaps = true;
  dataArrayTexture.anisotropy = 8;
  return dataArrayTexture;
}
