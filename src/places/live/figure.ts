// @ts-nocheck
import { drawLedge, drawQuad } from '../../buildings/quads.ts';

export const pose = (long, rx, rx2, x = 0, z = 0, p = 1) => ({
  y: long,
  rx,
  rz: rx2,
  x,
  z,
  p,
});
export function loft(out, from, n, options = {}, i = 0) {
  const a = n;
  const count = from.length;
  const list = [];
  from.forEach((grid, index) => {
    const list2 = [];
    for (let i2 = 0; i2 <= a; i2++) {
      const s = (i2 / a) * Math.PI * 2;
      const sin = Math.sin(s);
      const cos = Math.cos(s);
      const p = grid.p ?? 1;
      const d = 1 + (i ? i * Math.sin(s * 7 + index * 0.4) * (1 - index / count) : 0);
      list2.push(
        (grid.x ?? 0) + Math.sign(sin) * Math.abs(sin) ** p * grid.rx * d,
        grid.y,
        (grid.z ?? 0) + Math.sign(cos) * Math.abs(cos) ** p * grid.rz * d,
      );
    }
    list.push(list2);
  });
  const fn = (e, t) => [list[e][t * 3], list[e][t * 3 + 1], list[e][t * 3 + 2]];
  const list2 = [];
  for (let i = 0; i < count; i++) {
    const list = [];
    for (let i2 = 0; i2 <= a; i2++) {
      const [x, y, z] = fn(i, i2);
      const point = fn(i, i2 ? i2 - 1 : a - 1);
      const point2 = fn(i, i2 < a ? i2 + 1 : 1);
      const point3 = fn(Math.max(0, i - 1), i2);
      const point4 = fn(Math.min(count - 1, i + 1), i2);
      const h = point2[0] - point[0];
      const g = point2[1] - point[1];
      const _ = point2[2] - point[2];
      const v = point4[0] - point3[0];
      const y2 = point4[1] - point3[1];
      const b = point4[2] - point3[2];
      let nx = g * b - _ * y2;
      let ny = _ * v - h * b;
      let nz = h * y2 - g * v;
      const distance = Math.hypot(nx, ny, nz) || 1;
      nx /= distance;
      ny /= distance;
      nz /= distance;
      list.push(out.vertex(x, y, z, nx, ny, nz, (i2 / a) * 2.2 * (from[i].rx + from[i].rz), y));
    }
    list2.push(list);
  }
  for (let i = 0; i + 1 < count; i++) {
    for (let i2 = 0; i2 < a; i2++) {
      out.quad(list2[i][i2], list2[i][i2 + 1], list2[i + 1][i2 + 1], list2[i + 1][i2]);
    }
  }
  for (const [n, i, ny] of [
    [options.top, count - 1, 1],
    [options.foot, 0, -1],
  ]) {
    if (!n) {
      continue;
    }
    const from2 = from[i];
    const vertex = out.vertex(from2.x ?? 0, from2.y, from2.z ?? 0, 0, ny, 0, 0, 0);
    const list = [];
    for (let i2 = 0; i2 <= a; i2++) {
      const [x, y, z] = fn(i, i2);
      list.push(out.vertex(x, y, z, 0, ny, 0, x, z));
    }
    for (let i = 0; i < a; i++) {
      if (ny > 0) {
        out.triangle(vertex, list[i], list[i + 1]);
      } else {
        out.triangle(vertex, list[i + 1], list[i]);
      }
    }
  }
}
export function drawFigure(out, x, long, z, rx, a = 6, o = 1) {
  const vertex = out.vertex(x, long + rx * o, z, 0, 1, 0, 0, 0);
  const list = [];
  const list2 = [];
  for (let i = 0; i <= a; i++) {
    const u = (i / a) * Math.PI * 2 + x * 40;
    const sin = Math.sin(u);
    const cos = Math.cos(u);
    list.push(
      out.vertex(x + sin * rx * 0.76, long + rx * 0.66 * o, z + cos * rx * 0.76, sin * 0.7, 0.71, cos * 0.7, sin, cos),
    );
    list2.push(out.vertex(x + sin * rx, long - rx * 0.1, z + cos * rx, sin, 0.05, cos, sin, cos));
  }
  for (let i = 0; i < a; i++) {
    out.triangle(vertex, list[i], list[i + 1]);
    out.quad(list2[i], list2[i + 1], list[i + 1], list[i]);
  }
}
export function drawFigure2(
  out,
  t,
  n,
  r,
  rise,
  size,
  colours,
  random,
  finish = {
    surface: 'plastic',
    wear: 0,
    gloss: 0.2,
  },
) {
  const pen = out.use(finish).pen('solid', {
    shadow: 'none',
  });
  if (out.lod > 0) {
    colours[0];
    const point = colours.reduce(
      (sum, point) => [
        sum[0] + point[0] / colours.length,
        sum[1] + point[1] / colours.length,
        sum[2] + point[2] / colours.length,
      ],
      [0, 0, 0],
    );
    pen.tint(point[0] * 0.85, point[1] * 0.85, point[2] * 0.85);
    drawQuad(
      pen,
      [-t / 2, r + size * 0.4, n / 2],
      [t / 2, r + size * 0.4, n / 2],
      [t / 2, r + rise + size * 0.6, -n / 2],
      [-t / 2, r + rise + size * 0.6, -n / 2],
    );
    return;
  }
  const u = Math.max(2, Math.round(t / (size * 1.9)));
  const d = Math.max(2, Math.round(n / (size * 1.75)));
  for (let i = 0; i < d; i++) {
    for (let i2 = 0; i2 < u; i2++) {
      const choose = random.choose(colours);
      const p = random.between(0.82, 1.08);
      const x = ((i2 + 0.5 + (i % 2 ? 0.25 : -0.25) * 0.8 + random.between(-0.08, 0.08)) / u - 0.5) * (t - size * 0.6);
      const h = (i + 0.5) / d;
      pen.tint(choose[0] * p, choose[1] * p, choose[2] * p).shade(random.between(0.82, 1));
      drawFigure(
        pen,
        x,
        r + rise * (1 - h) + random.between(0, size * 0.35),
        (h - 0.5) * n,
        size * random.between(0.9, 1.08),
        size < 0.03 ? 4 : 6,
      );
    }
  }
  pen.tint(colours[0][0] * 0.4, colours[0][1] * 0.4, colours[0][2] * 0.4).shade(0.5);
  drawQuad(pen, [-t / 2, r, n / 2], [t / 2, r, n / 2], [t / 2, r + rise, -n / 2], [-t / 2, r + rise, -n / 2]);
}
export function slab(pen, x, foot, z, list, list2, o, s = false) {
  const x0 = x - list / 2;
  const x1 = x + list / 2;
  const z2 = z - o / 2;
  const depth = z + o / 2;
  drawLedge(pen, x0, x1, foot, foot + list2, z2, depth, {
    under: false,
  });
  if (s) {
    drawQuad(pen, [x1, foot, z2], [x0, foot, z2], [x0, foot + list2, z2], [x1, foot + list2, z2]);
  }
}
