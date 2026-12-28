// @ts-nocheck
import { doSolids, doSolids5, drawSolids2 } from './solids.ts';
import { drawQuad } from '../../buildings/quads.ts';

export function doSteps(m, t, n, r, i, a, o = 0.17, s = 0.3, look = {}) {
  const l = a * o;
  const u = a * s;
  const d = t - i / 2;
  const f = t + i / 2;
  if (m.lod === 0) {
    doSteps2(m, [
      [d, n, r],
      [f, n, r],
      [f, n + l, r - u],
      [d, n + l, r - u],
    ]);
  }
  if (!m.worth(i, l, u)) {
    return;
  }
  const p = m.lod === 0 ? a : m.lod === 1 ? Math.max(1, Math.ceil(a / 4)) : 0;
  const pen = m.solid();
  if (!p) {
    const list = [d, n, r];
    const list2 = [f, n, r];
    const list3 = [f, n + l, r - u];
    const list4 = [d, n + l, r - u];
    drawQuad(pen, list, list2, list3, list4);
    drawQuad(pen, list2, [f, n, r - u], list3, list3);
    drawQuad(pen, [d, n, r - u], list, list4, list4);
    return;
  }
  const h = l / p;
  const g = u / p;
  for (let i = 0; i < p; i++) {
    const t = n + i * h;
    const i2 = t + h;
    const a = r - i * g;
    const o = a - g;
    pen.shade(0.9);
    drawQuad(pen, [d, t, a], [f, t, a], [f, i2, a], [d, i2, a]);
    pen.shade(1);
    drawQuad(pen, [d, i2, a], [f, i2, a], [f, i2, o], [d, i2, o]);
    if (!look.cheeks) {
      drawQuad(pen, [f, n, a], [f, n, o], [f, i2, o], [f, i2, a]);
      drawQuad(pen, [d, n, o], [d, n, a], [d, i2, a], [d, i2, o]);
    }
  }
  if (look.cheeks) {
    for (const e of [-1, 1]) {
      const t = 0.3;
      const i = e < 0 ? d - t : f;
      const a = i + t;
      const s = o + 0.12;
      const fn = (e) => [
        [e, n, r + 0.08],
        [e, n, r - u],
        [e, n + l + s, r - u],
        [e, n + s, r + 0.08],
      ];
      drawSolids2(pen, fn(a));
      drawSolids2(pen, fn(i).reverse());
      drawQuad(pen, [i, n, r + 0.08], [a, n, r + 0.08], [a, n + s, r + 0.08], [i, n + s, r + 0.08]);
      drawQuad(pen, [i, n + s, r + 0.08], [a, n + s, r + 0.08], [a, n + l + s, r - u], [i, n + l + s, r - u]);
    }
  }
  if (look.rail && m.lod === 0) {
    const with2 = m.with('iron.painted');
    const height = 0.92;
    for (const x of [d + (look.cheeks ? -0.15 : 0.06), f - (look.cheeks ? -0.15 : 0.06)]) {
      const a = look.cheeks ? o + 0.12 : 0;
      doSolids5(
        with2,
        [
          [x, n + height, r + 0.28],
          [x, n + height + a, r],
          [x, n + l + height + a, r - u],
          [x, n + l + height + a, r - u - 0.3],
        ],
        0.022,
      );
      const s = Math.max(1, Math.round(u / 1.4));
      for (let i = 0; i <= s; i++) {
        const c = i / s;
        doSolids(with2, x, n + a + l * c, r - u * c, 0.03, height, 0.03, ['top', 'bottom']);
      }
    }
  }
}
export function doSteps2(m, list) {
  m.sheet.deck(list.map((point) => m.frame.point(point[0], point[1], point[2])));
}
