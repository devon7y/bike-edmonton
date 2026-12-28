// @ts-nocheck
export function blocksOf(e, size, n = false) {
  const list = [e];
  for (let i = size >> 1, list2 = e; i >= 1; i >>= 1) {
    const list3 = new Uint8Array(i * i * 4);
    const t = i * 8;
    for (let i2 = 0, o = 0; i2 < i; i2++) {
      for (let s = 0; s < i; s++, o += 4) {
        const i = i2 * 2 * t + s * 8;
        const c = i + t;
        for (let i2 = 0; i2 < 4; i2++) {
          const r = list2[i + i2];
          const s = list2[i + 4 + i2];
          const l = list2[c + i2];
          const u = list2[c + 4 + i2];
          list3[o + i2] =
            !n && i2 < 3 ? Math.sqrt((r * r + s * s + l * l + u * u) / 4) + 0.5 : (r + s + l + u + 2) >> 2;
        }
      }
    }
    list.push(list3);
    list2 = list3;
  }
  return list;
}
export function blocksOf2(list, t) {
  const n = Math.max(1, t >> 2);
  const list2 = new Uint8Array(n * n * 16);
  const list3 = new Uint8Array(64);
  const list4 = new Float32Array(16);
  for (let i = 0, s = 0; i < n; i++) {
    for (let c = 0; c < n; c++, s += 16) {
      let n = 255;
      let l = 0;
      let u = 0;
      let d = 0;
      let f = 0;
      for (let i2 = 0, a = 0; i2 < 4; i2++) {
        for (let s = 0; s < 4; s++, a += 4) {
          const p = (Math.min(i * 4 + i2, t - 1) * t + Math.min(c * 4 + s, t - 1)) * 4;
          u += list3[a] = list[p];
          d += list3[a + 1] = list[p + 1];
          f += list3[a + 2] = list[p + 2];
          const m = (list3[a + 3] = list[p + 3]);
          if (m < n) {
            n = m;
          }
          if (m > l) {
            l = m;
          }
        }
      }
      list2[s] = l;
      list2[s + 1] = n;
      if (l > n) {
        let e = 0;
        let t = 0;
        for (let i = 0; i < 16; i++) {
          const a = Math.round(((l - list3[i * 4 + 3]) / (l - n)) * 7);
          const o = a === 0 ? 0 : a === 7 ? 1 : a + 1;
          if (i < 8) {
            e |= o << (i * 3);
          } else {
            t |= o << ((i - 8) * 3);
          }
        }
        list2[s + 2] = e;
        list2[s + 3] = e >> 8;
        list2[s + 4] = e >> 16;
        list2[s + 5] = t;
        list2[s + 6] = t >> 8;
        list2[s + 7] = t >> 16;
      }
      u /= 16;
      d /= 16;
      f /= 16;
      let p = 0;
      let m = 0;
      let h = 0;
      let g = 0;
      let _ = 0;
      let v = 0;
      for (let i = 0; i < 64; i += 4) {
        const t = list3[i] - u;
        const n = list3[i + 1] - d;
        const r = list3[i + 2] - f;
        p += t * t;
        m += t * n;
        h += t * r;
        g += n * n;
        _ += n * r;
        v += r * r;
      }
      let y = 0.6;
      let b = 1;
      let x = 0.5;
      for (let i = 0; i < 4; i++) {
        const e = p * y + m * b + h * x;
        const t = m * y + g * b + _ * x;
        const n = h * y + _ * b + v * x;
        const r = Math.max(Math.abs(e), Math.abs(t), Math.abs(n));
        if (r < 0.001) {
          break;
        }
        y = e / r;
        b = t / r;
        x = n / r;
      }
      const distance = Math.hypot(y, b, x);
      y /= distance;
      b /= distance;
      x /= distance;
      let C = 1000000000;
      let w = -1000000000;
      for (let i = 0; i < 16; i++) {
        const t = (list4[i] = (list3[i * 4] - u) * y + (list3[i * 4 + 1] - d) * b + (list3[i * 4 + 2] - f) * x);
        if (t < C) {
          C = t;
        }
        if (t > w) {
          w = t;
        }
      }
      const T = (w - C) / 24;
      C += T;
      w -= T;
      const fn = (e) => {
        const t = Math.min(31, Math.max(0, Math.round(((u + y * e) * 31) / 255)));
        const n = Math.min(63, Math.max(0, Math.round(((d + b * e) * 63) / 255)));
        const r = Math.min(31, Math.max(0, Math.round(((f + x * e) * 31) / 255)));
        return (t << 11) | (n << 5) | r;
      };
      let D = fn(w);
      let O = fn(C);
      let k = false;
      if (D < O) {
        const e = D;
        D = O;
        O = e;
        k = true;
      }
      list2[s + 8] = D;
      list2[s + 9] = D >> 8;
      list2[s + 10] = O;
      list2[s + 11] = O >> 8;
      if (D !== O) {
        let e = 0;
        for (let i = 0; i < 16; i++) {
          let n = Math.min(3, Math.max(0, Math.round(((w - list4[i]) / (w - C)) * 3)));
          if (k) {
            n = 3 - n;
          }
          e |= (n === 0 ? 0 : n === 3 ? 1 : n + 1) << (i * 2);
        }
        list2[s + 12] = e;
        list2[s + 13] = e >> 8;
        list2[s + 14] = e >> 16;
        list2[s + 15] = e >> 24;
      }
    }
  }
  return list2;
}
