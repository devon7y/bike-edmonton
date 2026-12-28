// @ts-nocheck
import { drawQuad } from '../quads.ts';

export const ironworkNumber = 0.18;
export const ironworkNumber2 = 0.28;
export const ironworkNumber3 = 0.86;
const ironworkNumber4 = 0.95;
const ironworkNumber5 = 0.5;
export const ironworkList = [11, 34, 95, 150];
const ironworkOf = (edge) =>
  edge.use({
    surface: 'iron.painted',
    tint: [255, 255, 255],
    wear: 0.4,
  });
const ironworkList2 = [0.0115, 0.011, 0.02, 0.036];
const ironworkList3 = [1, 1, 2, 4];
const drawIronwork = (out, x, z) => {
  const point = out.where(0, 0, 0);
  const point2 = out.where(x, 0, z);
  return Math.atan2(point2[2] - point[2], point2[0] - point[0]) + Math.PI;
};
const ironworkOf2 = (iron) => (Math.round(iron[0]) << 16) | (Math.round(iron[1]) << 8) | Math.round(iron[2]);
function drawIronwork2(out, t, n, r, i, a, o) {
  const pen = out.pen('solid', {
    shadow: 'near',
  });
  const c = r / 2;
  const l = i / 2;
  const fn = (point, t, n) =>
    a === 'x' ? [point[0], point[1] + t, point[2] + n] : [point[0] + n, point[1] + t, point[2]];
  const d = a === 'x' ? 1 : -1;
  for (const e of [d, -d]) {
    const r = [fn(t, -c, l * e), fn(n, -c, l * e), fn(n, c, l * e), fn(t, c, l * e)];
    if (e > 0 == (a === 'x')) {
      drawQuad(pen, r[0], r[1], r[2], r[3]);
    } else {
      drawQuad(pen, r[1], r[0], r[3], r[2]);
    }
  }
  if (o === 2) {
    return;
  }
  const f = [fn(t, c, l), fn(n, c, l), fn(n, c, -l), fn(t, c, -l)];
  const p = [fn(t, -c, -l), fn(n, -c, -l), fn(n, -c, l), fn(t, -c, l)];
  if (a === 'x') {
    drawQuad(pen, f[0], f[1], f[2], f[3]);
    pen.shade(0.7);
    drawQuad(pen, p[0], p[1], p[2], p[3]);
  } else {
    drawQuad(pen, f[3], f[2], f[1], f[0]);
    pen.shade(0.7);
    drawQuad(pen, p[3], p[2], p[1], p[0]);
  }
  pen.shade(1);
}
function drawIronwork3(out, t, n, r, i, a, o, s) {
  const pen = out.pen('solid', {
    shadow: o ? 'none' : 'near',
  });
  const l = s === 'x' ? 0 : Math.PI / 2;
  if (o) {
    for (const e of [0, Math.PI]) {
      const cos = Math.cos(l + e) * a;
      const sin = Math.sin(l + e) * a;
      drawQuad(pen, [t - cos, n, i + sin], [t + cos, n, i - sin], [t + cos, r, i - sin], [t - cos, r, i + sin]);
    }
  } else {
    for (let i2 = 0; i2 < 3; i2++) {
      const o = l + (i2 * Math.PI * 2) / 3;
      const s = o + (Math.PI * 2) / 3;
      drawQuad(
        pen,
        [t + Math.sin(o) * a, n, i + Math.cos(o) * a],
        [t + Math.sin(s) * a, n, i + Math.cos(s) * a],
        [t + Math.sin(s) * a, r, i + Math.cos(s) * a],
        [t + Math.sin(o) * a, r, i + Math.cos(o) * a],
      );
    }
  }
}
export function drawIronwork4(out, t, n) {
  const out2 = ironworkOf(out);
  const i = t > 1 ? 1.35 : 1;
  drawIronwork2(
    out2,
    [0, 0.9299999999999999, 0],
    [ironworkNumber5, 0.9299999999999999, 0],
    0.045 * i,
    0.03,
    'x',
    t ? 2 : 4,
  );
  drawIronwork2(out2, [0, 0.12, 0], [ironworkNumber5, 0.12, 0], 0.035 * i, 0.03, 'x', t ? 2 : 4);
  if (t < 2) {
    drawIronwork2(
      out2,
      [0, 0.7899999999999999, 0],
      [ironworkNumber5, 0.7899999999999999, 0],
      0.03,
      0.025,
      'x',
      t ? 2 : 4,
    );
  }
  for (let i = 0; i < 4; i += ironworkList3[t]) {
    drawIronwork3(
      out2,
      ((i + ironworkList3[t] / 2) / 4) * ironworkNumber5,
      0.06,
      0.9199999999999999,
      0,
      ironworkList2[t],
      t,
      'x',
    );
  }
  if (n) {
    out2.box(0, 0, 0, 0.052, 0.98, 0.052, t ? ['top', 'bottom'] : ['bottom']);
  }
}
export function drawIronwork5(out, t, n) {
  const out2 = ironworkOf(out);
  const i = n * ironworkNumber2;
  const y = n * ironworkNumber;
  const fn = (e, t) => [0, y * e + t, -i * e];
  const s = t > 1 ? 1.35 : 1;
  drawIronwork2(out2, fn(0, 0.84), fn(1, 0.84), 0.05 * s, 0.03, 'z', t ? 2 : 4);
  drawIronwork2(out2, fn(0, 0.12), fn(1, 0.12), 0.04 * s, 0.03, 'z', t ? 2 : 4);
  if (t < 2) {
    drawIronwork2(out2, fn(0, 0.7), fn(1, 0.7), 0.034, 0.025, 'z', t ? 2 : 4);
  }
  const c = Math.round(i / 0.125 / ironworkList3[t]);
  for (let i = 0; i < c; i++) {
    const point = fn((i + 0.5) / c, 0);
    drawIronwork3(out2, 0, point[1] + 0.06, point[1] + ironworkNumber3 - 0.03, point[2], ironworkList2[t], t, 'z');
  }
  out2.box(0, y, -i, 0.052, 0.89, 0.052, ['bottom', ...(t ? ['top'] : [])]);
  out2.box(0, -0.14, 0.05, 0.11, 1.16, 0.11, ['bottom']);
  if (t < 3) {
    out2.lathe(
      0,
      1.02,
      0.05,
      t < 2
        ? [
            [0.035, 0],
            [0.085, 0.05],
            [0.085, 0.11],
            [0, 0.17],
          ]
        : [
            [0.08, 0],
            [0.07, 0.1],
            [0, 0.16],
          ],
      t ? 5 : 8,
    );
  }
}
export function drawIronwork6(out, list, iron, r = ironworkNumber4) {
  const list2 = list.slice(1).map((b, index) => {
    const a = list[index];
    const distance = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.max(1, Math.round((distance / ironworkNumber5) * (ironworkNumber4 / r)));
    return {
      a,
      b,
      l: distance,
      n,
      size: distance / n / ironworkNumber5,
    };
  });
  if (list2.some((grips) => grips.l > 0.05 && Math.abs((grips.size * 0.95) / r - 1) > 0.17)) {
    return false;
  }
  for (const { a, b, l, n, size } of list2) {
    if (l > 0.05) {
      const yaw = drawIronwork(out, b[0] - a[0], b[2] - a[2]);
      for (let i = 0; i < n; i++) {
        const c = i / n;
        const point = out.where(a[0] + (b[0] - a[0]) * c, a[1], a[2] + (b[2] - a[2]) * c);
        out.sheet.stand(i % 4 ? 'rail.fence' : 'rail.post', point[0], point[1], point[2], yaw, size, ironworkOf2(iron));
      }
    }
  }
  return true;
}
export function drawIronwork7(kit, x, y, out, i, rise, iron) {
  const point = kit.where(x, y, out);
  kit.sheet.stand('rail.flight.' + i, point[0], point[1], point[2], drawIronwork(kit, 1, 0), rise, ironworkOf2(iron));
}
