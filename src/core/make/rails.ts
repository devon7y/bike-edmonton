// @ts-nocheck
import { doSolids, doSolids5, drawSolids2, drawSolids3, drawSolids4 } from './solids.ts';
import { doWindows6, drawWindows13 } from './windows.ts';
import { doQuads, drawLedge, drawQuad } from '../../buildings/quads.ts';

const railsOf = (radius) => Math.min(24, Math.round(5 + 12 * Math.sqrt(radius)));
export function doRails(m, list, y, r, fn, a = 0) {
  for (let i = 0; i + 1 < list.length; i++) {
    const point = list[i];
    const point2 = list[i + 1];
    const l = point2[0] - point[0];
    const u = point2[1] - point[1];
    const distance = Math.hypot(l, u) - a * 2;
    if (distance <= 0.05) {
      continue;
    }
    const f = Math.max(1, Math.round(distance / r));
    const angle = Math.atan2(u, l);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let i = 0; i < f; i++) {
      const r = a + ((i + 0.5) / f) * distance;
      fn(m.at(point[0] + cos * r, y, point[1] + sin * r, angle), distance / f);
    }
  }
}
export function drawRails(out, from, y, r, i = r === 'coping' ? 0.14 : r === 'deep' ? 1.2 : 0.7) {
  const a = i;
  const fn = (list, i = 1) =>
    drawSolids4(
      out,
      from,
      y,
      list.map(([e, t]) => [e * a * i, t * a]),
    );
  if (r === 'coping') {
    drawSolids4(out, from, y, [
      [0, 0],
      [0.06, 0],
      [0.06, a * 0.8],
      [0.03, a],
      [-0.36, a],
      [-0.36, 0],
    ]);
    return;
  }
  if (out.lod === 2) {
    if (a >= 0.9) {
      drawSolids4(out, from, y, [
        [0, 0],
        [a * 0.6, a * 0.6],
        [a * 0.6, a],
        [0, a],
      ]);
    }
    return;
  }
  if (r === 'simple') {
    fn([
      [0, 0],
      [0.06, 0],
      [0.08, 0.12],
      [0.16, 0.3],
      [0.3, 0.42],
      [0.42, 0.45],
      [0.42, 0.62],
      [0.47, 0.7],
      [0.56, 0.82],
      [0.58, 0.92],
      [0.58, 1],
      [0, 1],
    ]);
    return;
  }
  const s = r === 'deep';
  if (out.lod === 1) {
    fn(
      [
        [0, 0],
        [0.1, 0],
        [0.1, 0.52],
        [0.78, 0.56],
        [0.86, 0.95],
        [0.86, 1],
        [0, 1],
      ],
      s ? 1.15 : 1,
    );
    return;
  }
  fn(
    [
      [0, 0],
      [0.05, 0],
      [0.08, 0.05],
      [0.05, 0.1],
      [0.05, 0.42],
      [0.12, 0.46],
      [0.16, 0.54],
      [0.66, 0.56],
      [0.66, 0.72],
      [0.7, 0.74],
      [0.74, 0.84],
      [0.83, 0.93],
      [0.86, 0.94],
      [0.86, 1],
      [0, 1],
    ],
    s ? 1.15 : 1,
  );
  const fn2 = (out) => out.solid(undefined, 'near');
  const l = a * (s ? 1.15 : 1);
  if (r === 'dentil') {
    doRails(out, from, y, Math.max(0.16, a * 0.22), (e) => {
      const x1 = Math.max(0.05, a * 0.065);
      drawLedge(fn2(e), -x1, x1, a * 0.44, a * 0.553, 0.04 * a, 0.3 * a, {
        over: false,
      });
    });
  } else if (r === 'modillion') {
    doRails(out, from, y, Math.max(0.45, a * 0.62), (e) => {
      const x1 = a * 0.1;
      drawLedge(fn2(e), -x1, x1, a * 0.45, a * 0.565, 0.1 * a, 0.6 * a, {
        over: false,
      });
    });
  } else {
    doRails(
      out,
      from,
      y,
      Math.max(0.6, a * (s ? 0.95 : 1.25)),
      (out) => {
        const list = out.aloft(0)
          ? [
              [0.05, 0.02],
              [0.2, 0.1],
              [0.2, 0.26],
              [0.56, 0.46],
              [0.56, 0.563],
            ]
          : [
              [0.05, 0.02],
              [0.16, 0.06],
              [0.2, 0.16],
              [0.2, 0.26],
              [0.42, 0.36],
              [0.56, 0.46],
              [0.56, 0.563],
            ];
        doQuads(
          fn2(out),
          0,
          a * 0.09,
          0.04 * a,
          list.map(([e, t]) => [e * l - 0.04 * a, t * a]),
        );
      },
      a * 0.1,
    );
  }
}
export function drawRails2(out, x, y, z, height, radius, o = 'doric', s = false) {
  const radius2 = radius;
  const sides = railsOf(radius2);
  if (!out.worth(radius2 * 2, radius2 * 2, height)) {
    return;
  }
  if (out.lod > 0 || o === 'plain') {
    drawSolids3(
      out,
      x,
      y,
      z,
      [
        [radius2, 0],
        [radius2 * 0.9, height],
      ],
      out.lod === 0 ? undefined : out.lod === 1 ? 8 : 4,
    );
    if (out.lod === 1 && o !== 'plain') {
      doSolids(out, x, y + height - radius2 * 0.5, z, radius2 * 2.4, radius2 * 0.5, radius2 * 2.4);
    }
    return;
  }
  if (o === 'castiron') {
    doSolids(out, x, y, z, radius2 * 3, radius2 * 1.1, radius2 * 3, ['bottom']);
    drawSolids3(
      out,
      x,
      y,
      z,
      [
        [radius2 * 1.45, radius2 * 1.1],
        [radius2 * 1.45, radius2 * 1.5],
        [radius2, radius2 * 2],
        [radius2, height * 0.24],
        [radius2 * 1.2, height * 0.24 + radius2 * 0.2],
        [radius2 * 1.2, height * 0.24 + radius2 * 0.5],
        [radius2 * 0.92, height * 0.24 + radius2 * 0.7],
        [radius2 * 0.84, height - radius2 * 2.2],
        [radius2 * 1.08, height - radius2 * 2.1],
        [radius2 * 0.9, height - radius2 * 1.9],
        [radius2 * 1.5, height - radius2 * 0.6],
      ],
      sides,
    );
    doSolids(out, x, y + height - radius2 * 0.6, z, radius2 * 3.1, radius2 * 0.6, radius2 * 3.1);
    return;
  }
  const radius3 = o === 'doric' ? radius2 * 0.7 : radius2;
  const radius4 = o === 'corinthian' ? radius2 * 2.3 : radius2 * 0.95;
  const height2 = height - radius4;
  const radius5 = radius2 * 0.84;
  doSolids(out, x, y, z, radius2 * 2.7, radius3 * 0.4, radius2 * 2.7, ['bottom']);
  drawSolids3(
    out,
    x,
    y,
    z,
    [
      [radius2 * 1.32, radius3 * 0.4],
      [radius2 * 1.36, radius3 * 0.52],
      [radius2 * 1.3, radius3 * 0.66],
      [radius2 * 1.12, radius3 * 0.74],
      [radius2 * 1.18, radius3 * 0.86],
      [radius2 * 1.12, radius3 * 0.95],
      [radius2, radius3],
      [radius2 * 0.88, radius3 + 0.001],
    ],
    sides,
  );
  drawRails3(out, x, y + radius3, z, radius2, radius5, height2 - radius3, s);
  const out2 = out.at(x, y + height2, z);
  if (o === 'doric') {
    drawSolids3(
      out2,
      0,
      0,
      0,
      [
        [radius5 * 0.88, 0],
        [radius5 * 1.04, 0.001],
        [radius5 * 1.06, radius4 * 0.08],
        [radius5 * 1.02, radius4 * 0.16],
        [radius5 * 1.04, radius4 * 0.35],
        [radius5 * 1.4, radius4 * 0.66],
      ],
      sides,
    );
    doSolids(out2, 0, radius4 * 0.66, 0, radius5 * 3, radius4 * 0.34, radius5 * 3);
  } else if (o === 'ionic') {
    drawSolids3(
      out2,
      0,
      0,
      0,
      [
        [radius5 * 0.88, 0],
        [radius5 * 1.04, 0.001],
        [radius5 * 1.08, radius4 * 0.1],
        [radius5 * 1.25, radius4 * 0.5],
        [radius5 * 1.25, radius4 * 0.55],
      ],
      sides,
    );
    for (const e of [-1, 1]) {
      const t = e * radius5 * 1.28;
      const n = radius4 * 0.36;
      const radius = radius5 * 0.5;
      doSolids5(
        out2,
        [
          [t, n, radius5 * 1.2],
          [t, n, -radius5 * 1.2],
        ],
        radius,
        12,
      );
      for (const i of [1, -1]) {
        doRails2(out2, t, n, i * radius5 * 1.2, radius, i * e);
      }
    }
    doSolids(out2, 0, radius4 * 0.62, 0, radius5 * 2.7, radius4 * 0.2, radius5 * 2.5);
    doSolids(out2, 0, radius4 * 0.82, 0, radius5 * 2.9, radius4 * 0.18, radius5 * 2.9);
  } else {
    drawSolids3(
      out2,
      0,
      0,
      0,
      [
        [radius5 * 0.88, 0],
        [radius5 * 1.1, 0.001],
        [radius5 * 1.1, radius4 * 0.05],
        [radius5 * 0.96, radius4 * 0.08],
        [radius5, radius4 * 0.6],
        [radius5 * 1.3, radius4 * 0.86],
      ],
      Math.min(sides, 14),
    );
    for (let i = 0; i < 16; i++) {
      drawRails4(out2.at(0, radius4 * (i % 2 ? 0.3 : 0.06), 0, (i / 16) * Math.PI * 2), radius5, radius4 * 0.36);
    }
    for (let i = 0; i < 4; i++) {
      doSolids5(
        out2.at(0, 0, 0, Math.PI / 4 + (i * Math.PI) / 2),
        [
          [0, radius4 * 0.45, radius5 * 1],
          [0, radius4 * 0.7, radius5 * 1.2],
          [0, radius4 * 0.84, radius5 * 1.65],
          [0, radius4 * 0.74, radius5 * 1.78],
        ],
        radius5 * 0.11,
        5,
      );
    }
    doSolids(out2, 0, radius4 * 0.86, 0, radius5 * 2.75, radius4 * 0.14, radius5 * 2.75);
  }
}
function drawRails3(out, x, y, z, radius, a, o, s) {
  const from = [
    [radius, 0],
    [radius * 0.995, o * 0.33],
    [radius + (a - radius) * 0.55, o * 0.7],
    [a, o],
  ];
  if (!s) {
    drawSolids3(out, x, y, z, from, railsOf(radius));
    return;
  }
  const solid = out.solid();
  const u = radius < 0.3 ? 12 : radius < 0.6 ? 16 : 20;
  for (let i = 0; i + 1 < from.length; i++) {
    const [i2, a] = from[i];
    const [o, s] = from[i + 1];
    for (let i = 0; i < u; i++) {
      for (const c of [0, 1]) {
        const d = ((i + c / 2) / u) * Math.PI * 2;
        const f = d + Math.PI / u;
        const p = c ? 0.91 : 1;
        const m = c ? 1 : 0.91;
        solid.shade(0.93);
        drawQuad(
          solid,
          [x + Math.sin(d) * i2 * p, y + a, z + Math.cos(d) * i2 * p],
          [x + Math.sin(f) * i2 * m, y + a, z + Math.cos(f) * i2 * m],
          [x + Math.sin(f) * o * m, y + s, z + Math.cos(f) * o * m],
          [x + Math.sin(d) * o * p, y + s, z + Math.cos(d) * o * p],
        );
      }
    }
  }
  solid.shade(1);
}
function doRails2(mover, t, n, r, radius, a) {
  const solid = mover.solid(undefined, 'none');
  const s = Math.sign(r);
  const c = r + s * 0.004;
  solid.shade(0.42);
  for (let i = 0; i < 16; i++) {
    const fn = (e, r) => {
      const o = a * e * Math.PI * 4.2 + Math.PI / 2;
      const s = radius * (0.9 - e * 0.66) * r;
      return [t + Math.cos(o) * s, n + Math.sin(o) * s, c];
    };
    const list = fn(i / 16, 1);
    const list2 = fn((i + 1) / 16, 1);
    const list3 = fn((i + 1) / 16, 0.84);
    const list4 = fn(i / 16, 0.84);
    if (a * s > 0) {
      drawQuad(solid, list, list2, list3, list4);
    } else {
      drawQuad(solid, list4, list3, list2, list);
    }
  }
}
function drawRails4(out, t, n) {
  const pen = out.solid(undefined, 'near');
  const i = t * 0.3;
  const list = [
    [t * 1, 0],
    [t * 1.06, n * 0.55],
    [t * 1.3, n * 0.95],
    [t * 1.42, n * 0.8],
  ];
  const list2 = [i * 0.8, i, i * 0.75, i * 0.2];
  for (let i = 0; i < 3; i++) {
    const [t, n] = list[i];
    const [i2, s] = list[i + 1];
    pen.shade(i === 0 ? 0.8 : 1);
    if (i < 2) {
      drawQuad(pen, [-list2[i], n, t], [list2[i], n, t], [list2[i + 1], s, i2], [-list2[i + 1], s, i2]);
    } else {
      drawQuad(pen, [list2[i], n, t], [-list2[i], n, t], [-list2[i + 1], s, i2], [list2[i + 1], s, i2]);
    }
    pen.shade(0.6);
    if (i === 2) {
      drawQuad(pen, [-list2[i], n, t], [list2[i], n, t], [list2[i + 1], s, i2], [-list2[i + 1], s, i2]);
    } else {
      drawQuad(pen, [list2[i], n, t], [-list2[i], n, t], [-list2[i + 1], s, i2], [list2[i + 1], s, i2]);
    }
  }
  pen.shade(1);
}
export function drawRails5(out, x, foot, head, i, depth, o = 'doric') {
  const s = i / 2;
  const head2 = head - foot;
  if (!out.worth(i, depth * 3, head2)) {
    return;
  }
  const pen = out.solid();
  if (out.lod > 0 || o === 'plain') {
    drawLedge(pen, x - s, x + s, foot, head, 0, depth, {
      under: foot > 0.3,
    });
    return;
  }
  const u = i * 0.35;
  const d = o === 'corinthian' ? i * 1.05 : i * 0.5;
  drawLedge(pen, x - s * 1.22, x + s * 1.22, foot, foot + u * 0.5, 0, depth * 1.5, {
    under: foot > 0.3,
  });
  drawLedge(pen, x - s * 1.12, x + s * 1.12, foot + u * 0.5, foot + u, 0, depth * 1.28, {
    under: false,
  });
  drawLedge(pen, x - s, x + s, foot + u, head - d, 0, depth, {
    under: false,
    over: false,
  });
  drawLedge(pen, x - s * 1.08, x + s * 1.08, head - d, head - d + i * 0.07, 0, depth * 1.2);
  drawLedge(pen, x - s, x + s, head - d + i * 0.07, head - i * 0.14, 0, depth, {
    under: false,
    over: false,
  });
  drawLedge(pen, x - s * 1.25, x + s * 1.25, head - i * 0.14, head, 0, depth * 1.55);
  if (o === 'ionic') {
    for (const n of [-1, 1]) {
      const out2 = out.at(x, head - i * 0.3, 0);
      const radius = i * 0.17;
      doSolids5(
        out2,
        [
          [n * s * 0.95, 0, depth * 1.5],
          [n * s * 0.95, 0, 0],
        ],
        radius,
        10,
      );
      doRails2(out2, n * s * 0.95, 0, depth * 1.5, radius, n);
    }
  } else if (o === 'corinthian') {
    for (let i2 = 0; i2 < 5; i2++) {
      drawRails4(
        out.at(x + ((i2 % 3) - (i2 < 3 ? 1 : 0.5)) * i * 0.34, head - d + i * (i2 < 3 ? 0.08 : 0.38), depth - i * 0.36),
        i * 0.36,
        i * 0.42,
      );
    }
  }
}
export function drawRails6(out, x, y, w, rise, a = {}) {
  const ring = a.ring ?? Math.min(0.4, 0.1 + w * 0.08);
  const out2 = a.out ?? 0.06;
  if (out.lod === 2 || !out.worth(w, ring, out2 * 4)) {
    return;
  }
  const c = {
    x: x - w / 2,
    y: y - 1,
    w,
    h: rise + 1,
    head: a.pointed ? 'pointed' : 'arch',
    rise,
  };
  drawWindows13(
    out.solid(undefined, 'near'),
    c,
    out.lod === 0 ? (w > 4 ? 20 : 12) : 6,
    ring,
    out2,
    !!a.keystone && out.lod === 0,
  );
}
export function drawRails7(out, t, foot, r, i, depth, pier = {}) {
  if (!out.worth(r, i, depth * 3)) {
    return;
  }
  const pen = out.solid();
  const c = r / 2;
  if (out.lod > 0 && !pier.round) {
    drawQuad(pen, [t - c, foot, depth], [t + c, foot, depth], [t, foot + i, depth], [t, foot + i, depth]);
    drawQuad(pen, [t + c, foot, depth], [t + c, foot, 0], [t, foot + i, 0], [t, foot + i, depth]);
    drawQuad(pen, [t - c, foot, 0], [t - c, foot, depth], [t, foot + i, depth], [t, foot + i, 0]);
    return;
  }
  if (!pier.round && !pier.broken) {
    doWindows6(pen, t, foot, r, i, depth);
    return;
  }
  const l = Math.min(0.12, i * 0.16);
  const u = Math.min(0.2, i * 0.22);
  drawLedge(pen, t - c, t + c, foot, foot + l, 0, depth);
  const d = (c * c + i * i) / (2 * i);
  const f = Math.asin(Math.min(1, c / d));
  const p = pier.round ? (out.lod === 0 ? 14 : 6) : 8;
  const fn = (e, r) => {
    if (pier.round) {
      const a = (e * 2 - 1) * f;
      const o = d - r;
      return [t + Math.sin(a) * o, foot + l + Math.max(0, i - d + Math.cos(a) * o)];
    }
    const a = e * 2 - 1;
    return [t + a * c, foot + l + Math.max(0, i * (1 - Math.abs(a)) - r)];
  };
  const fn2 = (e) => !!pier.broken && Math.abs(2 * e - 1) < 0.3;
  const from = Array.from(
    {
      length: p + 1,
    },
    (_, index) => fn(index / p, u),
  );
  if (!pier.broken) {
    pen.shade(0.85);
    drawSolids2(pen, [
      [t - c * 0.98, foot + l, 0.02],
      [t + c * 0.98, foot + l, 0.02],
      ...[...from].reverse().map(([e, t]) => [e, t, 0.02]),
    ]);
    pen.shade(1);
  }
  for (let i = 0; i < p; i++) {
    const t = i / p;
    const n = (i + 1) / p;
    if (fn2((t + n) / 2)) {
      continue;
    }
    const point = fn(t, u);
    const point2 = fn(n, u);
    const point3 = fn(n, 0);
    const point4 = fn(t, 0);
    drawQuad(
      pen,
      [point[0], point[1], depth],
      [point2[0], point2[1], depth],
      [point3[0], point3[1], depth],
      [point4[0], point4[1], depth],
    );
    drawQuad(
      pen,
      [point4[0], point4[1], depth],
      [point3[0], point3[1], depth],
      [point3[0], point3[1], 0],
      [point4[0], point4[1], 0],
    );
    pen.shade(0.7);
    drawQuad(
      pen,
      [point[0], point[1], 0],
      [point2[0], point2[1], 0],
      [point2[0], point2[1], depth],
      [point[0], point[1], depth],
    );
    pen.shade(1);
    if (fn2(n + 0.5 / p)) {
      drawQuad(
        pen,
        [point2[0], point2[1], depth],
        [point2[0], point2[1], 0],
        [point3[0], point3[1], 0],
        [point3[0], point3[1], depth],
      );
    }
    if (fn2(t - 0.5 / p)) {
      drawQuad(
        pen,
        [point[0], point[1], 0],
        [point[0], point[1], depth],
        [point4[0], point4[1], depth],
        [point4[0], point4[1], 0],
      );
    }
  }
}
