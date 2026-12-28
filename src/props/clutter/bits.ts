// @ts-nocheck
const mix = (from, to, share) => from + (to - from) * share;
const bitsOf = (e, t, n, seed) => {
  let i =
    Math.imul(e | 0, 374761393) ^
    Math.imul(t | 0, 668265263) ^
    Math.imul(n | 0, 2147483647) ^
    Math.imul(seed | 0, 1274126177);
  i = Math.imul(i ^ (i >>> 13), 1103515245);
  return ((i ^ (i >>> 16)) >>> 0) / 4294967295;
};
export const bitsOf2 = (sin, t, cos, seed = 0) => 1 - Math.abs(bitsOf3(sin, t, cos, seed));
export function drawBits(out, t) {
  const round = t.round[out.lod];
  const row = t.rows[out.lod];
  const out2 = out.pen('solid', {
    shadow: t.shadow ?? 'near',
  });
  const tint = t.tint ?? [255, 255, 255];
  out2
    .surface(t.surface, t.wear ?? 0.2, t.gloss ?? 0)
    .tint(tint[0], tint[1], tint[2])
    .data(0, 0, 0, t.seed ?? out.random());
  const o = 0.5 / Math.max(round, 12);
  const list = [];
  for (let i = 0; i <= row; i++) {
    const a = i / row;
    const list2 = [];
    let u = 0;
    let point = null;
    for (let i = 0; i <= round; i++) {
      const r = (i / round) * Math.PI * 2;
      const point2 = t.at(r, a);
      const point3 = t.at(r - o * 5, a);
      const point4 = t.at(r + o * 5, a);
      const point5 = t.at(r, Math.max(0, a - o * 1.5));
      const point6 = t.at(r, Math.min(1, a + o * 1.5));
      const h = point4[0] - point3[0];
      const g = point4[1] - point3[1];
      const _ = point4[2] - point3[2];
      const v = point6[0] - point5[0];
      const y = point6[1] - point5[1];
      const b = point6[2] - point5[2];
      let nx = g * b - _ * y;
      let ny = _ * v - h * b;
      let nz = h * y - g * v;
      const distance = Math.hypot(nx, ny, nz);
      if (distance < 1e-9) {
        nx = 0;
        ny = a < 0.5 ? -1 : 1;
        nz = 0;
      } else {
        nx /= distance;
        ny /= distance;
        nz /= distance;
      }
      if (point) {
        u += Math.hypot(point2[0] - point[0], point2[1] - point[1], point2[2] - point[2]);
      }
      point = point2;
      if (t.colour) {
        const colour = t.colour(r, a, point2);
        out2.tint(colour[0], colour[1], colour[2]);
      }
      out2.shade(t.shade ? t.shade(r, a, point2) : Math.min(1, 0.45 + point2[1] * 2.2));
      list2.push(out2.vertex(point2[0], point2[1], point2[2], nx, ny, nz, u, point2[1]));
    }
    list.push(list2);
  }
  for (let i = 0; i < row; i++) {
    for (let i2 = 0; i2 < round; i2++) {
      out2.quad(list[i][i2], list[i][i2 + 1], list[i + 1][i2 + 1], list[i + 1][i2]);
    }
  }
}
export function bitsOf3(sin, t, cos, seed = 0) {
  const sin2 = Math.floor(sin);
  const a = Math.floor(t);
  const cos2 = Math.floor(cos);
  const fn = (e) => e * e * (3 - 2 * e);
  const share = fn(sin - sin2);
  const share2 = fn(t - a);
  const share3 = fn(cos - cos2);
  const fn2 = (e, t, n) => bitsOf(sin2 + e, a + t, cos2 + n, seed);
  return (
    2 *
      mix(
        mix(mix(fn2(0, 0, 0), fn2(1, 0, 0), share), mix(fn2(0, 1, 0), fn2(1, 1, 0), share), share2),
        mix(mix(fn2(0, 0, 1), fn2(1, 0, 1), share), mix(fn2(0, 1, 1), fn2(1, 1, 1), share), share2),
        share3,
      ) -
    1
  );
}
export function bitsOf4(list, t) {
  let n = 1;
  while (n < list.length - 1 && list[n][0] < t) {
    n++;
  }
  const [point, point2] = [list[n - 1], list[n]];
  const a = Math.max(0, Math.min(1, (t - point[0]) / (point2[0] - point[0] || 1)));
  return mix(point[1], point2[1], a * a * (3 - 2 * a));
}
