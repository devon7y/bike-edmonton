// @ts-nocheck
export function cutOf({ data, width }, n, r, i, a, o) {
  const list = new Uint8ClampedArray(o * o * 4);
  const c = Math.max(1, Math.round(i / o));
  const l = Math.max(1, Math.round(a / o));
  const u = c * l;
  for (let i2 = 0; i2 < o; i2++) {
    for (let i3 = 0; i3 < o; i3++) {
      const p = ((o - 1 - i2) * o + i3) * 4;
      const m = ((r + Math.floor((i2 * a) / o)) * width + n + Math.floor((i3 * i) / o)) * 4;
      let h = 0;
      let g = 0;
      let _ = 0;
      let v = 0;
      for (let i = 0; i < l; i++) {
        for (let r = 0, i2 = m + i * width * 4; r < c; r++, i2 += 4) {
          const t = data[i2 + 3];
          h += data[i2] * t;
          g += data[i2 + 1] * t;
          _ += data[i2 + 2] * t;
          v += t;
        }
      }
      if (v) {
        list[p] = h / v;
        list[p + 1] = g / v;
        list[p + 2] = _ / v;
        list[p + 3] = v / u;
      } else {
        list[p] = data[m];
        list[p + 1] = data[m + 1];
        list[p + 2] = data[m + 2];
      }
    }
  }
  return list;
}
