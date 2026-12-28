// @ts-nocheck

export function quoins(out, width, base, bottom, i, options = {}) {
  const { high = 0.42, long = 0.6, short = 0.38, out: out2 = 0.035 } = options;
  const u = Math.max(1, Math.round((bottom - base) / high));
  const d = (bottom - base) / u;
  if (out.lod > 0) {
    if (out.lod === 1) {
      out.face([
        [Math.min(width, width + i * short), base, out2],
        [Math.max(width, width + i * short), base, out2],
        [Math.max(width, width + i * short), bottom, out2],
        [Math.min(width, width + i * short), bottom, out2],
      ]);
    }
  } else {
    for (let i2 = 0; i2 < u; i2++) {
      const short2 = i2 % 2 ? short : long;
      out.box(
        width + (i * short2) / 2,
        base + i2 * d + 0.012,
        out2 / 2,
        short2,
        d - 0.024,
        out2,
        base + i2 * d > 2 ? ['back', 'top'] : ['back'],
      );
    }
  }
}
export function clapboards(out, width, width2, y, base, from = [], options = {}) {
  if (out.lod > 0) {
    return;
  }
  const { high = 0.5, out: out2 = 0.05 } = options;
  const l = Math.max(1, Math.round((base - y) / high));
  const u = (base - y) / l;
  for (let i = 0; i < l; i++) {
    const y2 = y + i * u + 0.022;
    const s = y2 + u - 0.044;
    let x0 = width;
    for (const e of [...from].filter((e) => e.y < s && e.y + e.h > y2).sort((a, b) => a.x - b.x)) {
      if (e.x - x0 > 0.05) {
        fn(x0, e.x);
      }
      x0 = Math.max(x0, e.x + e.w);
    }
    if (width2 - x0 > 0.05) {
      fn(x0, width2);
    }
    function fn(t, n) {
      out.box((t + n) / 2, y2, out2 / 2, n - t, s - y2, out2, y2 > 2 ? ['back', 'top'] : ['back']);
    }
  }
}
export function steeple(out, x, y, z, width, pins) {
  const height = pins * 0.45;
  out.box(x, y, z, width, height, width, ['bottom']);
  if (out.lod === 0) {
    out.box(x, y + height, z, width * 1.24, width * 0.16, width * 1.24);
    for (let i = 0; i < 4; i++) {
      out.at(x, y + height - width * 0.9, z, (i * Math.PI) / 2).face([
        [-width * 0.5, width * 0.5, width * 0.56],
        [width * 0.5, width * 0.5, width * 0.56],
        [0, width * 1.35, width * 0.56],
      ]);
    }
  }
  const y2 = y + height + (out.lod === 0 ? width * 0.16 : 0);
  out.spire(x, y2, z, width * 0.9, width * 0.9, pins - height, out.lod === 0 ? 8 : 4);
  out.upTo(0)?.lathe(
    x,
    y2 + pins - height - width * 0.25,
    z,
    [
      [0, 0],
      [width * 0.2, width * 0.14],
      [width * 0.07, width * 0.28],
      [0, width * 0.5],
    ],
    6,
  );
}
export function roseWindow(out, x, bigY, bigH, i = 12, options = {}) {
  const depth = options.depth ?? 0.35;
  const length = out.lod === 0 ? 40 : out.lod === 1 ? 16 : 8;
  const fn = (e, r, i) => [x + Math.sin(e) * r, bigY + Math.cos(e) * r, i];
  const pen = out.pen('glass');
  const glass = options.glass ?? {
    room: 'dark',
  };
  const tint = glass.tint ?? [52, 66, 104];
  pen.tint(tint[0], tint[1], tint[2]).data(0.37, 0, 0, glass.lit ?? 0.2);
  const vertex = pen.vertex(x, bigY, -depth, 0, 0, 1, bigH, bigH);
  const from = Array.from(
    {
      length,
    },
    (_, index) => {
      const point = fn((-index / length) * Math.PI * 2, bigH, -depth);
      return pen.vertex(point[0], point[1], point[2], 0, 0, 1, point[0] - x + bigH, point[1] - bigY + bigH);
    },
  );
  for (let i = 0; i < length; i++) {
    pen.triangle(vertex, from[i], from[(i + 1) % length]);
  }
  const out2 = options.trim === undefined ? out : out.use(options.trim);
  const fn2 = (t, n, r, i, a) => {
    for (let i2 = 0; i2 < a; i2++) {
      const s = (-i2 / a) * Math.PI * 2;
      const l = (-(i2 + 1) / a) * Math.PI * 2;
      out2.face([fn(s, t, r), fn(s, n, r), fn(l, n, r), fn(l, t, r)]);
      if (out.lod === 0) {
        out2.face([fn(s, t, i), fn(s, t, r), fn(l, t, r), fn(l, t, i)]);
        if (r > 0) {
          out2.face([fn(s, n, r), fn(s, n, 0), fn(l, n, 0), fn(l, n, r)]);
        }
      }
    }
  };
  if (
    out.lod === 2 ||
    (fn2(bigH, bigH * 1.14, 0.06, out.lod === 0 ? -depth : 0, length),
    fn2(bigH * 0.2, bigH * 0.29, -depth + 0.09, -depth, out.lod === 0 ? 16 : 8),
    out.lod > 0)
  ) {
    return;
  }
  const depth2 = -depth + 0.08;
  const u = bigH * 0.028;
  for (let i2 = 0; i2 < i; i2++) {
    const a = (i2 / i) * Math.PI * 2;
    const sin = Math.sin(a);
    const cos = Math.cos(a);
    const fn = (e, r) => [x + sin * e + cos * r, bigY + cos * e - sin * r, depth2];
    out2.face([fn(bigH * 0.29, -u), fn(bigH * 0.29, u), fn(bigH * 0.74, u), fn(bigH * 0.74, -u)]);
    const l = (a + (a + (Math.PI * 2) / i)) / 2;
    const u2 = bigH * 0.74;
    const bigH2 = u2 * Math.sin(Math.PI / i);
    const x2 = x + Math.sin(l) * u2;
    const y = bigY + Math.cos(l) * u2;
    for (let i = 0; i < 6; i++) {
      const fn = (t, n) => {
        const r = l - Math.PI / 2 + t * Math.PI;
        return [x2 + Math.sin(r) * n, y + Math.cos(r) * n, depth2 + 0.012 + (i2 % 2) * 0.006];
      };
      out2.face([fn(i / 6, bigH2 + u), fn(i / 6, bigH2 - u), fn((i + 1) / 6, bigH2 - u), fn((i + 1) / 6, bigH2 + u)]);
    }
  }
}
export function squareDome(out, x, bigY, bigH, x2) {
  const a = out.lod === 0 ? 40 : out.lod === 1 ? 16 : 8;
  const fn = (e) => {
    const sin = Math.sin(e);
    const cos = Math.cos(e);
    const sin2 = Math.max(Math.abs(sin), Math.abs(cos));
    return [(sin / sin2) * x2, (cos / sin2) * x2];
  };
  for (let i = 0; i < a; i++) {
    const s = (-i / a) * Math.PI * 2;
    const c = (-(i + 1) / a) * Math.PI * 2;
    const point = fn(s);
    const point2 = fn(c);
    out.face([
      [x + Math.sin(s) * bigH, bigY + Math.cos(s) * bigH, 0],
      [x + point[0], bigY + point[1], 0],
      [x + point2[0], bigY + point2[1], 0],
      [x + Math.sin(c) * bigH, bigY + Math.cos(c) * bigH, 0],
    ]);
  }
}
export function awning(out, x, y, width, deep, drop, o = {}) {
  if (out.lod === 2) {
    return;
  }
  const { valance = 0.22, sides = true, stripe } = o;
  const x2 = x - width / 2;
  const y2 = y - drop;
  const f = stripe && out.lod === 0 ? Math.max(2, Math.round(width / 0.3)) : 1;
  for (let i = 0; i < f; i++) {
    const x = x2 + (width * i) / f;
    const x3 = x2 + (width * (i + 1)) / f;
    const out2 =
      stripe && i % 2
        ? out.use({
            tint: stripe,
          })
        : out;
    out2.face([
      [x, y2, deep],
      [x3, y2, deep],
      [x3, y, 0],
      [x, y, 0],
    ]);
    out2.face([
      [x, y2 - valance, deep],
      [x3, y2 - valance, deep],
      [x3, y2, deep],
      [x, y2, deep],
    ]);
    if (out.lod === 0) {
      const out = out2.pen('solid', {
        shadow: 'none',
      });
      out.shade(0.55);
      const t = [
        [x3, y2, deep],
        [x, y2, deep],
        [x, y, 0],
        [x3, y, 0],
      ].map((point) => {
        const distance = Math.hypot(deep, drop);
        return out.vertex(
          point[0],
          point[1] - 0.004,
          point[2],
          0,
          -deep / distance,
          -drop / distance,
          point[0],
          point[2],
        );
      });
      out.quad(t[0], t[1], t[2], t[3]);
    }
  }
  if (sides) {
    for (const a of [-1, 1]) {
      const x2 = x + (a * width) / 2;
      const c = [
        [x2, y2 - valance, deep],
        [x2, y2 - valance, 0],
        [x2, y, 0],
        [x2, y2, deep],
      ];
      out.face(a > 0 ? c : [...c].reverse());
    }
  }
}
