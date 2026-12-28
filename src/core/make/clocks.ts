// @ts-nocheck
import { drawSolids3 } from './solids.ts';
import { listLeafParts } from '../../green/leaf-parts.ts';
import { drawQuad } from '../../buildings/quads.ts';

const byKey = new WeakMap();
export function drawClocks(out, t, n, r, i, point = [255, 214, 160], o = 1) {
  if (out.lod === 2 || (out.lod === 1 && i < 0.08)) {
    return;
  }
  if (o >= 0.6 && i >= 0.08) {
    const point = out.frame.point(t, n, r);
    const list = byKey.get(out.sheet) ?? [];
    if (!list.some((point2) => Math.hypot(point2[0] - point[0], point2[1] - point[1], point2[2] - point[2]) < 1.5)) {
      list.push(point);
      byKey.set(out.sheet, list);
      out.sheet.keep({
        lamp: [...point],
      });
    }
  }
  const out2 = out
    .pen('glow', 'none')
    .tint(point[0], point[1], point[2])
    .data(o * 0.12, Math.min(1, o), 0, out.random());
  const c = out.lod === 0;
  const l = c ? (i < 0.13 ? 6 : 8) : 5;
  const u = c ? (i < 0.13 ? 3 : 5) : 3;
  const list = [];
  for (let i2 = 0; i2 <= u; i2++) {
    const a = (i2 / u - 0.5) * Math.PI;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    list.push(
      Array.from(
        {
          length: l + 1,
        },
        (_, index) => {
          const f = (index / l) * Math.PI * 2;
          const nx = Math.sin(f) * cos;
          const nz = Math.cos(f) * cos;
          return out2.vertex(t + nx * i, n + sin * i, r + nz * i, nx, sin, nz, index / l, i2 / u);
        },
      ),
    );
  }
  for (let i = 0; i < u; i++) {
    for (let i2 = 0; i2 < l; i2++) {
      if (i === 0) {
        out2.triangle(list[0][i2], list[1][i2 + 1], list[1][i2]);
      } else if (i === u - 1) {
        out2.triangle(list[i][i2], list[i][i2 + 1], list[u][i2]);
      } else {
        out2.quad(list[i][i2], list[i][i2 + 1], list[i + 1][i2 + 1], list[i + 1][i2]);
      }
    }
  }
}
export function drawClocks2(out, x, y, z, i, point = [238, 232, 214]) {
  if (!out.worth(i * 2, i * 2, 0)) {
    return;
  }
  const length = out.lod === 0 ? 28 : 10;
  const data = out.pen('glow', 'none').tint(point[0], point[1], point[2]).data(0.06, 0.16, 0, out.random());
  const vertex = data.vertex(x, y, z + 0.02, 0, 0, 1, 0.5, 0.5);
  const from = Array.from(
    {
      length,
    },
    (_, index) => {
      const c = (index / length) * Math.PI * 2;
      return data.vertex(
        x + Math.cos(c) * i,
        y + Math.sin(c) * i,
        z + 0.02,
        0,
        0,
        1,
        0.5 + Math.cos(c) / 2,
        0.5 + Math.sin(c) / 2,
      );
    },
  );
  for (let i = 0; i < length; i++) {
    data.triangle(vertex, from[i], from[(i + 1) % length]);
  }
  if (out.lod > 0) {
    return;
  }
  const m = out.at(x, y, z).at(0, 0, 0, 0, -Math.PI / 2);
  const d = i;
  drawSolids3(
    m,
    0,
    0,
    0,
    [
      [d * 1.14, 0],
      [d * 1.14, 0.03],
      [d * 1.1, 0.08],
      [d * 0.985, 0.07],
      [d * 0.985, 0.015],
    ],
    28,
  );
  const solid = out.solid(
    {
      surface: 'iron.painted',
      tint: [18, 18, 20],
    },
    'none',
  );
  const fn = (e, i, a, o, s) => {
    const sin = Math.sin(e);
    const cos = Math.cos(e);
    const fn = (e, i) => [x + sin * e + cos * i, y + cos * e - sin * i, z + s];
    drawQuad(solid, fn(i * d, -o * d), fn(i * d, o * d), fn(a * d, o * d * 0.7), fn(a * d, -o * d * 0.7));
  };
  for (let i = 0; i < 12; i++) {
    fn((i / 12) * Math.PI * 2, i % 3 ? 0.84 : 0.76, 0.94, i % 3 ? 0.012 : 0.028, 0.026);
  }
  const m2 = 2 + out.random() * 0.9;
  fn((m2 / 12) * Math.PI * 2, -0.1, 0.52, 0.035, 0.034);
  fn((m2 % 1) * Math.PI * 2, -0.14, 0.8, 0.022, 0.042);
}
export function drawClocks3(out, t, n, r, i, a, o) {
  const s = n - t;
  const c = i - r;
  const random = out.random;
  const u = out.lod === 0;
  if (out.lod === 2 || s <= 0.05 || c <= 0.05 || o <= 0) {
    return;
  }
  const d = u ? 0.9 : 1.8;
  const f = Math.max(1, Math.round(s / d));
  const p = Math.max(1, Math.round(c / d));
  const m = s / f;
  const h = c / p;
  const g = f > 2;
  const random2 = random() * 6;
  o = Math.min(1, o);
  const v = o > 0.34;
  const y = 0.42 + 0.66 * o;
  const from = Array.from(
    {
      length: f + 1,
    },
    (_, index) =>
      p *
      Math.min(
        1,
        (g && (index === 0 || index === f) ? 0.72 : 0.9) * y + 0.13 * Math.sin(index * 0.8 + random2) + 0.16 * random(),
      ),
  );
  for (let i = 1; i <= f; i++) {
    from[i] = Math.min(from[i - 1] + 0.9, Math.max(from[i - 1] - 0.9, from[i]));
  }
  const x = from.map((e) => (v ? Math.max(0.3, e - Math.min(p * 0.3, 0.25 + (0.9 - o) * (1 + random()))) : 0));
  const from2 = Array.from(
    {
      length: (f + 1) * (p + 2),
    },
    () => ({
      out: 0.02 + random() * (u ? 0.08 : 0.05),
      light: 0.76 + random() * 0.4,
      age: random(),
      slip: random(),
    }),
  );
  const out2 = out.pen('leaf', 'near').surface('cloth', 0.2);
  const fn = (e, n, i, o, s, c) => {
    const from = from2[(n + +(i > 0.5)) * (f + 1) + e];
    const slip = g && u ? (e === 0 ? from.slip * 0.34 : e === f ? -from.slip * 0.34 : 0) : 0;
    out2
      .tint(57 * from.light, 68 * from.light, 41 * from.light)
      .shade(0.72 + from.out * 3)
      .data(0.1, from.age, from.age > 0.9 ? 0.18 : 0.06 * from.age, 0.3);
    return out2.vertex(
      t + (e + slip) * m,
      r + (n + i) * h,
      a + from.out * c,
      (from.light - 0.96) * 0.3,
      0.1,
      0.98,
      o[0] + (o[2] - o[0]) * (s + slip),
      o[1] + (o[3] - o[1]) * i,
    );
  };
  const list = [];
  const fn2 = (list2, list3, a, o) => {
    for (let i = 0; i < f; i++) {
      for (
        let c = list3 ? Math.floor(Math.min(list3[i], list3[i + 1])) : 0;
        c < Math.max(list2[i], list2[i + 1]) - 0.03;
        c++
      ) {
        const u = Math.min(1, Math.max(0, list2[i] - c));
        const d = Math.min(1, Math.max(0, list2[i + 1] - c));
        const _ = listLeafParts(c === 0 && r > 0.8 && p > 1 && !list3 ? 'ivy.edge' : a);
        const a2 = fn(i, c, 0, _, 0, o);
        const b = fn(i + 1, c, 0, _, 1, o);
        if (u < 0.03) {
          out2.triangle(a2, b, fn(i + 1, c, d, _, 1, o));
        } else if (d < 0.03) {
          out2.triangle(a2, b, fn(i, c, u, _, 0, o));
        } else {
          out2.quad(a2, b, fn(i + 1, c, d, _, 1, o), fn(i, c, u, _, 0, o));
        }
        if (u < 1 || d < 1 || c + 1 >= Math.max(list2[i], list2[i + 1])) {
          for (let i2 = 0; i2 < (list3 || !v ? 2 : 6); i2++) {
            const n = (i2 + random()) / (list3 || !v ? 2 : 6);
            list.push([t + (i + n) * m, r + (c + u + (d - u) * n) * h]);
          }
        }
        if (g && !list3 && (i === 0 || i === f - 1)) {
          for (let i2 = 0; i2 < (v ? 4 : 1); i2++) {
            list.push([
              i ? n - 0.05 - random() * 0.22 : t + 0.05 + random() * 0.22,
              r + (c + ((i2 + random()) / (v ? 4 : 1)) * ((u + d) / 2)) * h,
            ]);
          }
        }
      }
    }
  };
  if (v) {
    fn2(x, null, 'ivy.wall', 1);
    if (u) {
      fn2(from, x, 'creeper.wall', 0.4);
    }
  } else {
    fn2(from, null, 'creeper.wall', 1);
  }
  if (!u) {
    return;
  }
  const D = listLeafParts('ivy.spray');
  const ee = Math.min(60, Math.round(s * c * o * 1.1));
  for (let i = 0; i < ee; i++) {
    const random2 = random() * f;
    const random3 = random2 - Math.floor(random2);
    const i = from[Math.floor(random2)] * (1 - random3) + from[Math.floor(random2) + 1] * random3;
    list.push([t + random2 * m, r + random() * Math.min(p, i) * h]);
  }
  let te = 0;
  for (const [e, o] of list) {
    const s = 0.14 + random() * 0.16;
    const c = (random() - 0.5) * 0.24;
    const u = 0.72 + random() * 0.45;
    const d = 0.05 + ((te++ * 0.0313) % 0.09);
    const f = o + s * 0.7;
    const p = o - s * 1.1;
    const m = random() < 0.5;
    if (e - s < t - (g ? 0.16 : 0) || e + s > n + (g ? 0.16 : 0) || p < r - 0.02 || f > i + 0.08) {
      continue;
    }
    out2
      .tint(57 * u, 68 * u, 41 * u)
      .shade(0.95)
      .data(0.35, random(), random() * random() * 0.2, 0.4);
    const fn = (x, y, n, r, i) => out2.vertex(x, y, a + n, 0, 0.12, 0.993, r === m ? D[0] : D[2], i ? D[3] : D[1]);
    out2.quad(
      fn(e - s + c, p, d + 0.07, false, false),
      fn(e + s + c, p, d + 0.07, true, false),
      fn(e + s, f, d, true, true),
      fn(e - s, f, d, false, true),
    );
  }
}
