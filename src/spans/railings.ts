// @ts-nocheck
import { doSolids, doSolids5, drawSolids3, drawSolids4 } from '../core/make/solids.ts';
import { doRails } from '../core/make/rails.ts';
import { listLeafParts } from '../green/leaf-parts.ts';
import { drawLedge, drawQuad, wallQuad } from '../buildings/quads.ts';

const mix = (from, to, share) => [
  from[0] + (to[0] - from[0]) * share,
  from[1] + (to[1] - from[1]) * share,
  from[2] + (to[2] - from[2]) * share,
];
function drawRod(pen, a, b, wide, deep = wide) {
  const a2 = b[0] - a[0];
  const o = b[1] - a[1];
  const s = b[2] - a[2];
  const distance = Math.hypot(a2, o, s);
  if (distance < 0.0001) {
    return;
  }
  const distance2 = Math.hypot(a2, s);
  const u = distance2 < distance * 0.02;
  const d = u ? 1 : s / distance2;
  const f = u ? 0 : -a2 / distance2;
  const p = (f * o) / distance;
  const m = (d * s - f * a2) / distance;
  const h = (-d * o) / distance;
  const wide2 = wide / 2;
  const deep2 = deep / 2;
  const list = [
    [-wide2, -deep2],
    [wide2, -deep2],
    [wide2, deep2],
    [-wide2, deep2],
  ].map(([e, t]) => [d * e + p * t, m * t, f * e + h * t]);
  for (let i = 0; i < 4; i++) {
    const point = list[i];
    const point2 = list[(i + 1) % 4];
    drawQuad(
      pen,
      [a[0] + point[0], a[1] + point[1], a[2] + point[2]],
      [a[0] + point2[0], a[1] + point2[1], a[2] + point2[2]],
      [b[0] + point2[0], b[1] + point2[1], b[2] + point2[2]],
      [b[0] + point[0], b[1] + point[1], b[2] + point[2]],
    );
  }
}
export function drawRailings(out, from, y, r = 1, i = 'stone') {
  if (i === 'iron' || i === 'pipe') {
    doRailings(
      out,
      from.map((point) => [point[0], y, point[1]]),
      r,
      i === 'iron' ? 'picket' : 'pipe',
    );
    return;
  }
  if (out.lod === 2) {
    return;
  }
  if (i === 'glass') {
    const solid = out.solid('steel.brushed', 'near');
    doRails(out, from, y, 1.5, (out, t) => {
      const x1 = t / 2 - 0.01;
      wallQuad(
        out.glass(
          {
            room: 'none',
          },
          x1 * 2,
          r - 0.1,
          {
            clear: true,
          },
        ),
        -x1,
        x1,
        0.06,
        r - 0.04,
        0,
        0,
        0,
      );
    });
    for (let i = 0; i + 1 < from.length; i++) {
      const [point, point2] = [from[i], from[i + 1]];
      drawRod(solid, [point[0], y + r, point[1]], [point2[0], y + r, point2[1]], 0.05, 0.035);
      drawRod(solid, [point[0], y + 0.04, point[1]], [point2[0], y + 0.04, point2[1]], 0.05, 0.08);
    }
    return;
  }
  const a = r * 0.16;
  const o = r * 0.14;
  const s = Math.max(0.12, r * 0.24);
  const deep = r - a - o;
  const fn = (y, r, i) =>
    drawSolids4(out, from, y, [
      [-i, 0],
      [i, 0],
      [i, r],
      [-i, r],
      [-i, 0],
    ]);
  fn(y, a, s * 0.55);
  fn(y + r - o, o, s * 0.6);
  if (out.lod === 1) {
    const shade = out.solid().shade(0.6);
    for (let i = 0; i + 1 < from.length; i++) {
      drawRod(
        shade,
        [from[i][0], y + a + deep / 2, from[i][1]],
        [from[i + 1][0], y + a + deep / 2, from[i + 1][1]],
        0.06,
        deep,
      );
    }
    return;
  }
  const deep2 = deep * 0.16;
  const from2 = [
    [deep2 * 0.8, 0],
    [deep2 * 0.8, deep * 0.1],
    [deep2, deep * 0.34],
    [deep2 * 0.42, deep * 0.72],
    [deep2 * 0.75, deep * 0.9],
    [deep2 * 0.75, deep],
  ];
  doRails(out, from, y + a, Math.max(0.2, deep * 0.42), (m) => drawSolids3(m, 0, 0, 0, from2, 6));
  const width = Math.max(0.22, r * 0.32);
  from.forEach(([x, z]) => doSolids(out, x, y, z, width, r * 1.06, width, ['bottom']));
  for (let i = 0; i + 1 < from.length; i++) {
    const [point, point2] = [from[i], from[i + 1]];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    const distance2 = Math.round(distance / (r * 3.4));
    for (let i = 1; i < distance2; i++) {
      doSolids(
        out,
        point[0] + ((point2[0] - point[0]) * i) / distance2,
        y,
        point[1] + ((point2[1] - point[1]) * i) / distance2,
        width * 0.9,
        r * 1.02,
        width * 0.9,
        ['bottom'],
      );
    }
  }
}
export function doRailings(m, list, n, r = 'picket') {
  if (m.lod === 2 || list.length < 2) {
    return;
  }
  const i = m.lod === 1;
  const pen = m.solid(undefined, 'near');
  const fn = (point, t) => [point[0], point[1] + t, point[2]];
  if (i && r !== 'rustic' && r !== 'pipe') {
    for (let i = 0; i + 1 < list.length; i++) {
      if (n > 1.6) {
        drawRod(pen, fn(list[i], n - 0.04), fn(list[i + 1], n - 0.04), 0.06, 0.08);
      }
    }
    return;
  }
  if (r === 'rustic') {
    for (const r of [n, n * 0.5]) {
      doSolids5(
        m,
        list.map((e) => fn(e, r)),
        i ? 0.06 : 0.05,
        i ? 3 : 6,
      );
    }
    doRailings3(list, 1.8, (t) => {
      if (!i) {
        doSolids5(m, [fn(t, -0.1), fn(t, n + 0.12)], 0.065, 6);
      }
    });
    if (!i) {
      doRailings2(list, 1.8, (t, r) => {
        doSolids5(m, [fn(t, n * 0.08), fn(r, n * 0.92)], 0.032, 5);
        doSolids5(m, [fn(t, n * 0.92), fn(r, n * 0.08)], 0.032, 5);
      });
    }
    return;
  }
  if (r === 'pipe') {
    for (const r of i ? [n] : [n, n * 0.55]) {
      doSolids5(
        m,
        list.map((e) => fn(e, r)),
        i ? 0.036 : 0.024,
        i ? 3 : 6,
      );
    }
    if (!i) {
      doRailings3(list, 1.7, (t) => doSolids5(m, [t, fn(t, n)], 0.024, 6));
    }
    return;
  }
  if (r === 'chain') {
    doRailings3(list, 2, (t) => doSolids5(m, [t, fn(t, n)], 0.03, 7));
    doRailings2(list, 2, (point, point2) => {
      const from = [];
      for (let i = 0; i <= 6; i++) {
        const a = i / 6;
        from.push([
          point[0] + (point2[0] - point[0]) * a,
          point[1] + (point2[1] - point[1]) * a + n * (0.92 - 0.9 * a * (1 - a)),
          point[2] + (point2[2] - point[2]) * a,
        ]);
      }
      doSolids5(m, from, 0.013, 4);
    });
    return;
  }
  const s = r === 'mesh' ? 2.4 : 2.2;
  for (let i = 0; i + 1 < list.length; i++) {
    const i2 = list[i];
    const s = list[i + 1];
    drawRod(pen, fn(i2, n - 0.02), fn(s, n - 0.02), 0.045, 0.03);
    drawRod(pen, fn(i2, 0.12), fn(s, 0.12), 0.035, 0.03);
    if (r === 'picket') {
      drawRod(pen, fn(i2, n - 0.16), fn(s, n - 0.16), 0.03, 0.025);
    }
  }
  doRailings3(list, s, (a) => drawRod(pen, a, fn(a, n + 0.03), 0.052));
  if (r === 'mesh') {
    const [r, i, a, o] = listLeafParts('chain');
    const tint = m.look.tint;
    const c = tint[0] > 250 && tint[1] > 250;
    const l = Math.max(1, Math.round(n - 0.15));
    const u = (n - 0.15) / l;
    const out = m
      .pen('leaf', 'near')
      .surface('steel.galvanised', m.look.wear)
      .tint(c ? 146 : tint[0], c ? 150 : tint[1], c ? 152 : tint[2])
      .data(0, 0, 0, 0);
    doRailings2(list, 1, (point, point2) => {
      const distance = Math.hypot(point2[0] - point[0], point2[2] - point[2]) || 1;
      const nx = -(point2[2] - point[2]) / distance;
      const nz = (point2[0] - point[0]) / distance;
      for (let i2 = 0; i2 < l; i2++) {
        const l = 0.12 + i2 * u;
        const f = l + u;
        const fn = (point, t, u, v) => out.vertex(point[0], point[1] + t, point[2], nx, 0, nz, u, v);
        out.quad(fn(point, l, r, i), fn(point2, l, a, i), fn(point2, f, a, o), fn(point, f, r, o));
      }
    });
  } else {
    doRailings2(list, 0.125, (point, point2) => {
      const r = (point[0] + point2[0]) / 2;
      const i = (point[1] + point2[1]) / 2;
      const o = (point[2] + point2[2]) / 2;
      const distance = Math.hypot(point2[0] - point[0], point2[2] - point[2]) || 1;
      const c = ((point2[0] - point[0]) / distance) * 0.0105;
      const l = ((point2[2] - point[2]) / distance) * 0.0105;
      const u = i + 0.06;
      const d = i + n - 0.03;
      const list = [
        [c + l * 0.58, l - c * 0.58],
        [-c + l * 0.58, -l - c * 0.58],
        [-l * 1.16, c * 1.16],
      ];
      for (let i = 0; i < 3; i++) {
        const point = list[i];
        const point2 = list[(i + 1) % 3];
        drawQuad(
          pen,
          [r + point[0], u, o + point[1]],
          [r + point2[0], u, o + point2[1]],
          [r + point2[0], d, o + point2[1]],
          [r + point[0], d, o + point[1]],
        );
      }
    });
  }
}
function doRailings2(list, t, fn) {
  for (let i = 0; i + 1 < list.length; i++) {
    const from = list[i];
    const to = list[i + 1];
    const o = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]) / t));
    for (let i = 0; i < o; i++) {
      fn(mix(from, to, i / o), mix(from, to, (i + 1) / o));
    }
  }
}
function doRailings3(list, t, fn) {
  const point = list[0];
  const point2 = list[list.length - 1];
  const a = list.length > 2 && Math.hypot(point[0] - point2[0], point[1] - point2[1], point[2] - point2[2]) < 0.01;
  doRailings2(list, t, (e) => fn(e));
  if (!a) {
    fn(point2);
  }
}
export function drawRailings2(out, from, to, r, i, a, heights = {}) {
  const kind = heights.kind ?? 'pratt';
  const bar = heights.bar ?? Math.max(0.05, i * 0.045);
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  if (distance < 0.01 || !out.worth(r, i, distance)) {
    return;
  }
  const u = Math.hypot(to[0] - from[0], to[2] - from[2]) < distance * 0.05;
  const distance2 = Math.hypot(to[0] - from[0], to[2] - from[2]) || 1;
  const f = u ? 1 : -(to[2] - from[2]) / distance2;
  const p = u ? 0 : (to[0] - from[0]) / distance2;
  const m = +!u;
  const h = u ? -1 : 0;
  const fn = (share, a, o) => {
    const mix2 = mix(from, to, share);
    return [mix2[0] + (f * a * r) / 2 + 0 * o * i, mix2[1] + m * o * i, mix2[2] + (p * a * r) / 2 + h * o * i];
  };
  const solid = out.solid();
  const v = Math.max(1, Math.round(distance / a));
  const bar2 = kind === 'laced' ? bar * 0.9 : bar;
  const list = r < bar * 2 ? [0] : [-1, 1];
  for (const t of list) {
    for (const n of [0, 1]) {
      drawRod(
        solid,
        fn(0, t, n),
        fn(1, t, n),
        out.lod === 2 ? Math.max(bar2, 0.3) : bar2,
        out.lod === 2 ? Math.max(bar2, 0.3) : bar2,
      );
    }
  }
  if (out.lod === 2) {
    return;
  }
  const deep = bar * (kind === 'laced' ? 0.4 : 0.7);
  const pen = out.solid(undefined, deep < 0.08 ? 'near' : 'all');
  if (!(out.lod === 1 && deep < 0.09)) {
    for (let i = 0; i <= v; i++) {
      const n = i / v;
      const r = (i + 1) / v;
      for (const e of list) {
        if (kind !== 'warren' || i === 0 || i === v) {
          drawRod(pen, fn(n, e, 0), fn(n, e, 1), deep);
        }
        if (i !== v) {
          if (kind === 'laced') {
            drawRod(pen, fn(n, e, 0), fn(r, e, 1), deep * 0.72, deep);
            drawRod(pen, fn(n, e, 1), fn(r, e, 0), deep * 0.6, deep);
          } else if (kind === 'warren' ? i % 2 == 0 : i < v / 2) {
            drawRod(pen, fn(n, e, kind === 'warren' ? 0 : 1), fn(r, e, +(kind === 'warren')), deep * 0.86);
          } else {
            drawRod(pen, fn(n, e, +(kind === 'warren')), fn(r, e, kind === 'warren' ? 0 : 1), deep * 0.78);
          }
        }
      }
      if (list.length > 1 && out.lod === 0) {
        for (const e of [0, 1]) {
          drawRod(pen, fn(n, -1, e), fn(n, 1, e), deep * 0.92, deep * 0.8);
          if (i < v && kind !== 'warren') {
            drawRod(pen, fn(n, i % 2 ? 1 : -1, e), fn(r, i % 2 ? -1 : 1, e), deep * 0.8, deep * 0.62);
          }
        }
      }
    }
  }
}
export function drawRailings3(out, from, to, r, i, a = {}) {
  if (out.lod > 0 && i < (out.lod === 1 ? 0.03 : 0.15)) {
    return;
  }
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  const s =
    r <= 0 ? 1 : Math.min(out.lod === 0 ? 48 : out.lod === 1 ? 20 : 10, Math.max(6, Math.round(distance / 1.5)));
  const fn = (share) => {
    const mix2 = mix(from, to, share);
    return [mix2[0], mix2[1] - r * 4 * share * (1 - share), mix2[2]];
  };
  const radius = out.lod === 0 ? i : Math.max(i, out.lod === 1 ? 0.07 : 0.3);
  doSolids5(
    out,
    Array.from(
      {
        length: s + 1,
      },
      (_, index) => fn(index / s),
    ),
    radius,
    out.lod === 0 ? undefined : 4,
  );
  const hangers = a.hangers;
  if (!hangers || out.lod === 2) {
    return;
  }
  const d = Math.max(1, Math.round(distance / (hangers.every * (out.lod === 1 ? 3 : 1))));
  const solid = out.solid(undefined, 'near');
  const wide = out.lod === 0 ? Math.max(0.02, i * 0.25) : 0.07;
  for (let i = 1; i < d; i++) {
    const b = fn(i / d);
    if (Math.abs(b[1] - hangers.to) > 0.1) {
      drawRod(solid, [b[0], hangers.to, b[2]], b, wide);
    }
  }
}
export function drawRailings4(out, x0, x1, foot, head, z) {
  const solid = out.solid(undefined, 'near');
  if (out.lod > 0) {
    if (out.worth(x1 - x0, head - foot, 0)) {
      wallQuad(solid.shade(0.7), x0, x1, foot, head, z);
    }
    return;
  }
  const s = Math.max(1, Math.round((head - foot) / 0.14));
  const c = (head - foot) / s;
  for (let i = 0; i < s; i++) {
    const foot2 = foot + i * c;
    solid.shade(1);
    drawQuad(solid, [x0, foot2, z + 0.05], [x1, foot2, z + 0.05], [x1, foot2 + c * 0.8, z], [x0, foot2 + c * 0.8, z]);
    solid.shade(0.4);
    drawQuad(
      solid,
      [x0, foot2 + c * 0.8, z],
      [x1, foot2 + c * 0.8, z],
      [x1, foot2 + c, z + 0.05],
      [x0, foot2 + c, z + 0.05],
    );
  }
  solid.shade(1);
  for (const e of [x0, x1]) {
    drawLedge(solid, e - 0.03, e + 0.03, foot, head, 0, z + 0.06);
  }
}
