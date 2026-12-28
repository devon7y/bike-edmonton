// @ts-nocheck
const numbersOf = (e, t) => (e * t <= 0 ? 0 : (2 * e * t) / (e + t));
export function drawNumbers(out, yaw, row) {
  const count = out.length - 1;
  let i = 0;
  while (i < count - 1 && out[i + 1][0] <= yaw) {
    i++;
  }
  const list = out[i];
  const list2 = out[i + 1];
  const s = list2[0] - list[0];
  const c = Math.min(1, Math.max(0, (yaw - list[0]) / s));
  const list3 = i > 0 ? out[i - 1] : null;
  const list4 = i + 1 < count ? out[i + 2] : null;
  const d = c * c * (3 - 2 * c);
  const f = c * (1 - c) * (1 - c) * s;
  const p = c * c * (c - 1) * s;
  for (let i = 1; i < list.length; i++) {
    const t = list[i];
    const r = list2[i];
    const i2 = (r - t) / s;
    const c = list3 ? numbersOf((t - list3[i]) / (list[0] - list3[0]), i2) : 0;
    const m = list4 ? numbersOf(i2, (list4[i] - r) / (list4[0] - list2[0])) : 0;
    row[i - 1] = t + (r - t) * d + f * c + p * m;
  }
  return row;
}
