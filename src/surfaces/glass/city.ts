// @ts-nocheck
import { letGo } from '../../core/let-go.ts';
import { isPhone } from '../../core/quality.ts';

export const CITY_PICTURE_SIZE = isPhone() ? 512 : 1024;
const cityNumber = 3;
const cityArray = new Float32Array(1);
const cityArray2 = new Uint32Array(cityArray.buffer);
export const cityOf = (e) => ((e % CITY_PICTURE_SIZE) + CITY_PICTURE_SIZE) % CITY_PICTURE_SIZE;
function cityOf2(e) {
  cityArray[0] = e;
  const t = cityArray2[0];
  const n = (t >>> 16) & 32768;
  const r = ((t >>> 23) & 255) - 112;
  const i = t & 8388607;
  return r <= 0 ? n : r >= 31 ? n | 31743 : (n | (r << 10) | (i >> 13)) + ((i >> 12) & 1);
}
export function makeCity(e, fn, x0, z0, cell, sun) {
  const p = CITY_PICTURE_SIZE * CITY_PICTURE_SIZE;
  const list = new Float32Array(p);
  const list2 = new Int32Array(p).fill(-1);
  const list3 = new Float32Array(p).fill(1000000000);
  for (let i = 0, i2 = 0; i < CITY_PICTURE_SIZE; i++) {
    for (let a = 0; a < CITY_PICTURE_SIZE; a++, i2++) {
      list[i2] = fn(x0 + (a + 0.5) * cell, z0 + (i + 0.5) * cell);
    }
  }
  const { xz, ring, house, top } = e;
  const count = house.length - 1;
  const changed = [];
  for (let i = 0; i < count; i++) {
    const ring2 = ring[house[i]];
    const ring3 = ring[house[i + 1]];
    let a = Infinity;
    let s = -1 / 0;
    let c = Infinity;
    let l = -1 / 0;
    for (let ring = ring2; ring < ring3; ring++) {
      const t = (xz[ring * 2] - x0) / cell;
      const i = (xz[ring * 2 + 1] - z0) / cell;
      if (i < a) {
        a = i;
      }
      if (i > s) {
        s = i;
      }
      if (t < c) {
        c = t;
      }
      if (t > l) {
        l = t;
      }
    }
    if (!(s < -3 || a > CITY_PICTURE_SIZE + cityNumber || l < -3 || c > CITY_PICTURE_SIZE + cityNumber)) {
      for (let t = Math.max(0, Math.ceil(a - 0.5)); t < CITY_PICTURE_SIZE && t + 0.5 <= s; t++) {
        const i2 = t + 0.5;
        changed.length = 0;
        for (let house2 = house[i]; house2 < house[i + 1]; house2++) {
          const ring2 = ring[house2];
          const ring3 = ring[house2 + 1];
          for (let ring = ring2, ring4 = ring3 - 1; ring < ring3; ring4 = ring++) {
            const e = (xz[ring * 2 + 1] - z0) / cell;
            const a = (xz[ring4 * 2 + 1] - z0) / cell;
            if (e > i2 != a > i2) {
              changed.push((xz[ring * 2] - x0) / cell + (((i2 - e) / (a - e)) * (xz[ring4 * 2] - xz[ring * 2])) / cell);
            }
          }
        }
        changed.sort((a, b) => a - b);
        for (let i2 = 0; i2 + 1 < changed.length; i2 += 2) {
          for (
            let r = Math.max(0, Math.ceil(changed[i2] - 0.5)),
              i3 = Math.min(CITY_PICTURE_SIZE - 1, changed[i2 + 1] - 0.5);
            r <= i3;
            r++
          ) {
            const n = t * CITY_PICTURE_SIZE + r;
            if (list2[n] < 0 || top[i] > list[n]) {
              list2[n] = i;
              list[n] = top[i];
            }
          }
        }
      }
      for (let house2 = house[i]; house2 < house[i + 1]; house2++) {
        for (
          let ring2 = ring[house2], ring3 = ring[house2 + 1], ring4 = ring2, ring5 = ring3 - 1;
          ring4 < ring3;
          ring5 = ring4++
        ) {
          const e = (xz[ring5 * 2] - x0) / cell;
          const t = (xz[ring5 * 2 + 1] - z0) / cell;
          const i = (xz[ring4 * 2] - xz[ring5 * 2]) / cell;
          const c = (xz[ring4 * 2 + 1] - xz[ring5 * 2 + 1]) / cell;
          const l = i * i + c * c;
          if (!(l < 0.000001)) {
            for (
              let n = Math.max(0, Math.floor(Math.min(t, t + c) - cityNumber)),
                r = Math.min(CITY_PICTURE_SIZE - 1, Math.max(t, t + c) + cityNumber);
              n <= r;
              n++
            ) {
              let r = Math.min(e, e + i) - cityNumber;
              let a = Math.max(e, e + i) + cityNumber;
              if (Math.abs(c) > 1) {
                const o = (n - cityNumber - t) / c;
                const s = (n + 1 + cityNumber - t) / c;
                const l = e + i * Math.min(1, Math.max(0, o));
                const u = e + i * Math.min(1, Math.max(0, s));
                r = Math.max(r, Math.min(l, u) - cityNumber);
                a = Math.min(a, Math.max(l, u) + cityNumber);
              }
              for (let o = Math.max(0, Math.floor(r)); o <= Math.min(CITY_PICTURE_SIZE - 1, a); o++) {
                const r = o + 0.5 - e;
                const a = n + 0.5 - t;
                const s = Math.min(1, Math.max(0, (r * i + a * c) / l));
                const d = r - s * i;
                const f = a - s * c;
                const p = d * d + f * f;
                const m = n * CITY_PICTURE_SIZE + o;
                if (p < list3[m]) {
                  list3[m] = p;
                }
              }
            }
          }
        }
      }
    }
  }
  const list4 = cityOf3(list2);
  const list5 = new Float32Array(p);
  for (let i = 0; i < p; i++) {
    const t = Math.sqrt(list3[i]);
    if (list2[i] >= 0) {
      list5[i] = -Math.min(t, cityNumber);
    } else {
      const n = list4[i];
      const r =
        n < 0
          ? 200
          : Math.hypot(
              (n % CITY_PICTURE_SIZE) - (i % CITY_PICTURE_SIZE),
              Math.floor(n / CITY_PICTURE_SIZE) - Math.floor(i / CITY_PICTURE_SIZE),
            ) - 0.5;
      list5[i] = Math.min(t, Math.max(r, Math.min(t, 2)));
    }
  }
  const list6 = cityOf4(list, cell, sun);
  const list7 = cityOf5(list);
  const form = new Uint16Array(p * 4);
  const look = new Uint8Array(p * 4);
  for (let i = 0; i < CITY_PICTURE_SIZE; i++) {
    const i2 = cityOf(Math.round(z0 / cell) + i) * CITY_PICTURE_SIZE;
    for (let i3 = 0; i3 < CITY_PICTURE_SIZE; i3++) {
      const s = i * CITY_PICTURE_SIZE + i3;
      const c = (i2 + cityOf(Math.round(x0 / cell) + i3)) * 4;
      const l = list2[s] >= 0 ? s : list4[s];
      const d = l < 0 ? -1 : list2[l];
      form[c] = cityOf2(list[s]);
      form[c + 1] = cityOf2(list5[s] * cell);
      form[c + 2] = cityOf2(list6[s]);
      form[c + 3] = cityOf2(list7[s]);
      if (!(d < 0)) {
        look[c] = e.look[d * 4];
        look[c + 1] = e.look[d * 4 + 1];
        look[c + 2] = e.look[d * 4 + 2];
        look[c + 3] = e.look[d * 4 + 3];
      }
    }
  }
  letGo(list, list2, list3, list4, list5, list6, list7);
  return {
    form,
    look,
  };
}
function cityOf3(list) {
  const list2 = new Int32Array(CITY_PICTURE_SIZE * CITY_PICTURE_SIZE).fill(-1);
  for (let i = 0; i < list2.length; i++) {
    if (list[i] >= 0) {
      list2[i] = i;
    }
  }
  const fn = (e, n, r, i) => {
    const a = list2[i];
    if (a < 0) {
      return;
    }
    const o = (a % CITY_PICTURE_SIZE) - n;
    const s = Math.floor(a / CITY_PICTURE_SIZE) - r;
    const c = list2[e];
    if (c >= 0) {
      const e = (c % CITY_PICTURE_SIZE) - n;
      const t = Math.floor(c / CITY_PICTURE_SIZE) - r;
      if (e * e + t * t <= o * o + s * s) {
        return;
      }
    }
    list2[e] = a;
  };
  for (let i = 0; i < CITY_PICTURE_SIZE; i++) {
    for (let i2 = 0; i2 < CITY_PICTURE_SIZE; i2++) {
      const r = i * CITY_PICTURE_SIZE + i2;
      if (i2) {
        fn(r, i2, i, r - 1);
      }
      if (i) {
        fn(r, i2, i, r - CITY_PICTURE_SIZE);
        if (i2) {
          fn(r, i2, i, r - CITY_PICTURE_SIZE - 1);
        }
        if (i2 < CITY_PICTURE_SIZE - 1) {
          fn(r, i2, i, r - CITY_PICTURE_SIZE + 1);
        }
      }
    }
    for (let t = CITY_PICTURE_SIZE - 2; t >= 0; t--) {
      fn(i * CITY_PICTURE_SIZE + t, t, i, i * CITY_PICTURE_SIZE + t + 1);
    }
  }
  for (let e = CITY_PICTURE_SIZE - 1; e >= 0; e--) {
    for (let t = CITY_PICTURE_SIZE - 1; t >= 0; t--) {
      const r = e * CITY_PICTURE_SIZE + t;
      if (t < CITY_PICTURE_SIZE - 1) {
        fn(r, t, e, r + 1);
      }
      if (e < CITY_PICTURE_SIZE - 1) {
        fn(r, t, e, r + CITY_PICTURE_SIZE);
        if (t) {
          fn(r, t, e, r + CITY_PICTURE_SIZE - 1);
        }
        if (t < CITY_PICTURE_SIZE - 1) {
          fn(r, t, e, r + CITY_PICTURE_SIZE + 1);
        }
      }
    }
    for (let i = 1; i < CITY_PICTURE_SIZE; i++) {
      fn(e * CITY_PICTURE_SIZE + i, i, e, e * CITY_PICTURE_SIZE + i - 1);
    }
  }
  return list2;
}
function cityOf4(list, cell, sun) {
  const distance = Math.hypot(sun[0], sun[2]);
  const list2 = new Float32Array(CITY_PICTURE_SIZE * CITY_PICTURE_SIZE);
  if (sun[1] < 0.02) {
    return list2.fill(2000);
  }
  if (distance < 0.001) {
    list2.set(list);
    return list2;
  }
  const a = sun[0] / distance;
  const o = sun[2] / distance;
  const s = Math.abs(a) > Math.abs(o);
  const c = s ? a : o;
  const l = (s ? o : a) / Math.abs(c);
  const d = (cell / Math.abs(c)) * (sun[1] / distance);
  const f = Math.sign(c);
  const fn = (e, t) => (s ? t * CITY_PICTURE_SIZE + e : e * CITY_PICTURE_SIZE + t);
  for (let i = 0; i < CITY_PICTURE_SIZE; i++) {
    const n = f > 0 ? CITY_PICTURE_SIZE - 1 - i : i;
    const r = n + f;
    for (let i = 0; i < CITY_PICTURE_SIZE; i++) {
      const a = fn(n, i);
      if (r < 0 || r >= CITY_PICTURE_SIZE) {
        list2[a] = -100;
        continue;
      }
      const o = i + l;
      const s = Math.floor(o);
      const c = o - s;
      const f = fn(r, Math.min(CITY_PICTURE_SIZE - 1, Math.max(0, s)));
      const m = fn(r, Math.min(CITY_PICTURE_SIZE - 1, Math.max(0, s + 1)));
      list2[a] = Math.max(list[f], list2[f]) * (1 - c) + Math.max(list[m], list2[m]) * c - d;
    }
  }
  return list2;
}
function cityOf5(e) {
  const fn = (list, t, n) => {
    const list2 = new Float32Array(CITY_PICTURE_SIZE * CITY_PICTURE_SIZE);
    const list3 = new Int32Array(CITY_PICTURE_SIZE);
    for (let i = 0; i < CITY_PICTURE_SIZE; i++) {
      let o = 0;
      let s = 0;
      for (let i2 = 0; i2 < CITY_PICTURE_SIZE + 12; i2++) {
        if (i2 < CITY_PICTURE_SIZE) {
          const r = list[i * n + i2 * t];
          while (s > o && list[i * n + list3[s - 1] * t] <= r) {
            s--;
          }
          list3[s++] = i2;
        }
        const l = i2 - 12;
        if (!(l < 0)) {
          while (list3[o] < l - 12) {
            o++;
          }
          list2[i * n + l * t] = list[i * n + list3[o] * t];
        }
      }
    }
    return list2;
  };
  const n = fn(e, 1, CITY_PICTURE_SIZE);
  const r = fn(n, CITY_PICTURE_SIZE, 1);
  letGo(n);
  return r;
}
