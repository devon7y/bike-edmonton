// @ts-nocheck
export const roundedRectangle = (e, t, n, r = 0, i = 0) => {
  const list = [];
  for (const [o, s, c] of [
    [-1, 1, Math.PI * 1.5],
    [1, 1, 0],
    [1, -1, Math.PI * 0.5],
    [-1, -1, Math.PI],
  ]) {
    for (let i2 = 0; i2 <= 2; i2++) {
      const u = c + (i2 / 2) * (Math.PI / 2);
      list.push([r + o * (e / 2 - n) + Math.sin(u) * n, i + s * (t / 2 - n) + Math.cos(u) * n]);
    }
  }
  return list;
};
export const grey = (value) => [value, value, value];
export function drawCafe(out, x, y, z, i, a, meshStandardMaterial = {}) {
  const out2 = meshStandardMaterial.side
    ? out.at(x, y, z).turn(0, Math.PI / 2)
    : out.at(x, y, z).turn(0, 0, Math.PI / 2);
  out2
    .use({
      surface: 'rubber',
      wear: 0.6,
    })
    .lathe(
      0,
      -a / 2,
      0,
      [
        [i * 0.62, 0.004],
        [i * 0.94, 0],
        [i, a * 0.25],
        [i, a * 0.75],
        [i * 0.94, a],
        [i * 0.62, a - 0.004],
      ],
      14,
    );
  const out3 = out2.use({
    surface: 'steel.painted',
    tint: meshStandardMaterial.rim ?? [170, 172, 174],
    wear: 0.5,
  });
  out3.lathe(
    0,
    -a / 2,
    0,
    [
      [0, 0.02],
      [i * 0.3, 0.02],
      [i * 0.62, 0.004],
    ],
    14,
  );
  out3.turn(0, Math.PI).lathe(
    0,
    -a / 2,
    0,
    [
      [0, 0.02],
      [i * 0.3, 0.02],
      [i * 0.62, 0.004],
    ],
    14,
  );
}
export function drawCafe2(out, t, n, r, i, list, hand = {}) {
  const { drop = r * 0.34, valance = 0.14, sides = 8, wear = 0.35 } = hand;
  const sides2 = sides;
  if (hand.pole !== false) {
    out
      .use({
        surface: 'steel.painted',
        tint: [196, 196, 192],
        wear: 0.4,
      })
      .tube(
        [
          [t, 0, n],
          [t, i - 0.04, n],
        ],
        0.02,
        7,
      );
  }
  const fn = (e, r, i) => {
    const a = (-e / sides2) * Math.PI * 2 + Math.PI / sides2;
    return [t + Math.sin(a) * r, i, n + Math.cos(a) * r];
  };
  const p = i - drop;
  const m = r * 0.55;
  const h = i - drop * 0.42;
  for (let i2 = 0; i2 < sides2; i2++) {
    const out2 = out.use({
      surface: 'canvas',
      tint: list[i2 % list.length],
      wear,
    });
    const l = fn(i2, r, p);
    const d = fn(i2 + 1, r, p);
    const g = fn(i2, m, h);
    const _ = fn(i2 + 1, m, h);
    const v = [t, i, n];
    out2.face([d, l, g, _]);
    out2.face([_, g, v]);
    const out3 = out2
      .pen('solid', {
        shadow: 'none',
      })
      .shade(0.5);
    const fn2 = (point) => out3.vertex(point[0], point[1] - 0.006, point[2], 0, -1, 0, point[0], point[2]);
    out3.surface('canvas', wear).tint(...list[i2 % list.length]);
    const x = [fn2(l), fn2(d), fn2(_), fn2(g)];
    const S = fn2(v);
    out3.quad(x[0], x[1], x[2], x[3]);
    out3.triangle(x[3], x[2], S);
    if (valance && out.lod < 2) {
      const fn = (point) => [point[0], point[1] - valance, point[2]];
      const fn2 = (point) => [t + (point[0] - t) * 0.995, point[1], n + (point[2] - n) * 0.995];
      out2.face([fn(d), fn(l), l, d]);
      out2.face([fn2(fn(l)), fn2(fn(d)), fn2(d), fn2(l)]);
    }
  }
  const out2 = out.upTo(0);
  if (out2) {
    for (let i2 = 0; i2 < sides2; i2++) {
      out2
        .use({
          surface: 'steel.brushed',
        })
        .tube([fn(i2, r * 0.98, p - 0.012), fn(i2, m, h - 0.014), [t, i - 0.02, n]], 0.005, 3);
    }
  }
}
export function drawCafe3(out, t, n, r, i, fn, size, c, surface = 'plastic') {
  const l = Math.max(1, Math.round((n - t) / size));
  const u = Math.max(1, Math.round((i - r) / size));
  const d = (n - t) / l;
  const f = (i - r) / u;
  if (out.lod > 0) {
    const tint = c[0];
    out
      .use({
        surface,
        tint,
        wear: 0.2,
      })
      .face([
        [t, fn(t, i) + size * 0.4, i],
        [n, fn(n, i) + size * 0.4, i],
        [n, fn(n, r) + size * 0.4, r],
        [t, fn(t, r) + size * 0.4, r],
      ]);
    return;
  }
  const size2 = size * 0.56;
  const out2 = out
    .pen('solid', {
      shadow: 'none',
    })
    .surface(surface ?? 'plastic', 0.15);
  for (let i = 0; i < l; i++) {
    for (let i2 = 0; i2 < u; i2++) {
      const x = t + (i + 0.5) * d + (out.random() - 0.5) * size * 0.2;
      const z = r + (i2 + 0.5) * f + (out.random() - 0.5) * size * 0.2;
      const y = fn(x, z) + out.random() * size * 0.25;
      const point = c[Math.floor(out.random() * c.length)];
      const g = 0.85 + 0.25 * out.random();
      out2.tint(point[0] * g, point[1] * g, point[2] * g).shade(0.4);
      const from = Array.from(
        {
          length: 6,
        },
        (_, index) => {
          const n = (index / 6) * Math.PI * 2;
          return out2.vertex(
            x + Math.sin(n) * size2,
            y,
            z + Math.cos(n) * size2,
            Math.sin(n),
            0.15,
            Math.cos(n),
            index * 0.05,
            0,
          );
        },
      );
      out2.shade(0.95);
      const from2 = Array.from(
        {
          length: 6,
        },
        (_, index) => {
          const n = (index / 6) * Math.PI * 2;
          return out2.vertex(
            x + Math.sin(n) * size2 * 0.72,
            y + size2 * 0.7,
            z + Math.cos(n) * size2 * 0.72,
            Math.sin(n) * 0.7,
            0.7,
            Math.cos(n) * 0.7,
            index * 0.05,
            0.05,
          );
        },
      );
      out2.shade(1);
      const vertex = out2.vertex(x, y + size2 * 0.98, z, 0, 1, 0, 0, 0.1);
      for (let i = 0; i < 6; i++) {
        const t = (i + 1) % 6;
        out2.quad(from[i], from[t], from2[t], from2[i]);
        out2.triangle(from2[i], from2[t], vertex);
      }
    }
  }
}
