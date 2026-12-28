// @ts-nocheck
import { drawQuad, wallQuad } from '../../buildings/quads.ts';

export function drawCurtain(out, t, n, out2 = {}) {
  const [point, point2, point3, point4] = t;
  const fn = (point, point2) => Math.hypot(point2[0] - point[0], point2[1] - point[1], point2[2] - point[2]);
  const l = Math.max(fn(point, point2), fn(point4, point3));
  const u = Math.max(fn(point, point4), fn(point2, point3));
  const d = point3[0] - point[0];
  const f = point3[1] - point[1];
  const p = point3[2] - point[2];
  const m = point4[0] - point2[0];
  const h = point4[1] - point2[1];
  const g = point4[2] - point2[2];
  const _ = f * g - p * h;
  const v = p * m - d * g;
  const y = d * h - f * m;
  const distance = Math.hypot(_, v, y);
  if (distance < 1e-9) {
    return;
  }
  const out3 = out.glass(n, out2.light?.[0] ?? l, out2.light?.[1] ?? u, out2);
  const S = (point2[0] - point[0]) / (fn(point, point2) || 1);
  const C = (point2[1] - point[1]) / (fn(point, point2) || 1);
  const w = (point2[2] - point[2]) / (fn(point, point2) || 1);
  const fn2 = (point2) => {
    const t = (point2[0] - point[0]) * S + (point2[1] - point[1]) * C + (point2[2] - point[2]) * w;
    return out3.vertex(
      point2[0],
      point2[1],
      point2[2],
      _ / distance,
      v / distance,
      y / distance,
      Math.min(31, Math.max(0, t)),
      Math.min(
        31,
        Math.sqrt(
          Math.max(0, (point2[0] - point[0]) ** 2 + (point2[1] - point[1]) ** 2 + (point2[2] - point[2]) ** 2 - t * t),
        ),
      ),
    );
  };
  if (fn(point3, point4) < 0.000001) {
    out3.triangle(fn2(point), fn2(point2), fn2(point3));
  } else if (fn(point, point2) < 0.000001) {
    out3.triangle(fn2(point), fn2(point3), fn2(point4));
  } else {
    out3.quad(fn2(point), fn2(point2), fn2(point3), fn2(point4));
  }
}
export function drawCurtain2(out, x, x2, y, y2, a, o, options = {}) {
  const x3 = x2 - x;
  const y3 = y2 - y;
  if (x3 < 0.05 || y3 < 0.05) {
    return;
  }
  const u = Math.max(1, Math.round(y3 / o));
  const v = y3 / u;
  const f = Math.max(1, Math.round(x3 / a));
  const u2 = x3 / f;
  const spandrel = Math.min(v * 0.6, options.spandrel ?? 0.9);
  const out2 = {
    room: 'office',
    mirror: 0.3,
    ...options.glass,
  };
  const frame = options.frame ?? {
    surface: 'steel.brushed',
    tint: [150, 152, 154],
    wear: 0.2,
  };
  if (out.lod === 2) {
    const tint = out2.tint ?? [255, 255, 255];
    const out3 = out.glass(
      {
        mirror: 0.3,
        ...out2,
        room: 'none',
        tint,
      },
      u2,
      v,
    );
    const vertex = out3.vertex(x, y, 0, 0, 0, 1, 0, 0);
    const vertex2 = out3.vertex(x2, y, 0, 0, 0, 1, u2, 0);
    const vertex3 = out3.vertex(x2, y2, 0, 0, 0, 1, u2, v);
    const vertex4 = out3.vertex(x, y2, 0, 0, 0, 1, 0, v);
    out3.quad(vertex, vertex2, vertex3, vertex4);
    return;
  }
  const _ = Math.max(1, Math.round((out.lod === 0 ? 4.5 : 12) / u2));
  const solid = out.solid();
  for (let i = 0; i < u; i++) {
    const foot = y + i * v;
    if (spandrel > 0.02) {
      wallQuad(solid, x, x2, foot, foot + spandrel, 0);
    }
    for (let i = 0; i < f; i += _) {
      wallQuad(
        out.glass(out2, u2, v - spandrel),
        x + i * u2,
        x + Math.min(f, i + _) * u2,
        foot + spandrel,
        foot + v,
        0,
        0,
        0,
      );
    }
  }
  const mullion = options.mullion ?? 0.09;
  if (out.lod > 0 || mullion <= 0) {
    return;
  }
  const pen = out.solid(frame, 'near');
  const x4 = 0.032;
  for (let i = 0; i <= f; i++) {
    const a = Math.min(x2 - x4, Math.max(x + x4, x + i * u2));
    wallQuad(pen, a - x4, a + x4, y, y2, mullion);
    pen.shade(0.85);
    drawQuad(pen, [a + x4, y, mullion], [a + x4, y, 0], [a + x4, y2, 0], [a + x4, y2, mullion]);
    drawQuad(pen, [a - x4, y, 0], [a - x4, y, mullion], [a - x4, y2, mullion], [a - x4, y2, 0]);
    pen.shade(1);
  }
  for (let i = 0; i <= u; i++) {
    for (const a of spandrel > 0.02 && i < u ? [0, spandrel] : [0]) {
      const o = Math.min(y2 - 0.03, Math.max(y + 0.03, y + i * v + a));
      const mullion2 = mullion * 0.55;
      wallQuad(pen, x, x2, o - 0.03, o + 0.03, mullion2);
      drawQuad(pen, [x, o + 0.03, mullion2], [x2, o + 0.03, mullion2], [x2, o + 0.03, 0], [x, o + 0.03, 0]);
      pen.shade(0.6);
      drawQuad(pen, [x, o - 0.03, 0], [x2, o - 0.03, 0], [x2, o - 0.03, mullion2], [x, o - 0.03, mullion2]);
      pen.shade(1);
    }
  }
}
