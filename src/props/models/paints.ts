// @ts-nocheck
export const ironPainted = (tint, wear = 0.4) => ({
  surface: 'iron.painted',
  tint,
  wear,
});
export const steelPainted = (tint, wear = 0.3) => ({
  surface: 'steel.painted',
  tint,
  wear,
});
export const tint = [30, 31, 32];
export const tint2 = [24, 44, 34];
export const tint3 = [136, 139, 138];
export const tint4 = [28, 74, 52];
export const ink = [240, 240, 236];
export const paintsTable = {
  surface: 'steel.galvanised',
  tint: [215, 215, 214],
  wear: 0.35,
};
export function listPaints(e, t, n, r, i, a, o, s = 0) {
  return Array.from(
    {
      length: o + 1,
    },
    (_, index) => {
      const u = i + ((a - i) * index) / o;
      return [s, e + Math.cos(u) * n, t + Math.sin(u) * r];
    },
  );
}
export function drawPaints(out, t, x, x2, options = {}) {
  const list = paintsOf(t) > 0 ? t : [...t].reverse();
  const count = list.length;
  const out2 = out.pen('solid');
  const fn = (e) => {
    const point = list[e];
    const point2 = list[(e + 1) % count];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]) || 1;
    return [(point2[1] - point[1]) / distance, -(point2[0] - point[0]) / distance];
  };
  const fn2 = (e, t) => {
    const point = fn(e);
    const point2 = fn(t);
    if (point[0] * point2[0] + point[1] * point2[1] < 0.8) {
      return point;
    }
    const distance = Math.hypot(point[0] + point2[0], point[1] + point2[1]);
    return [(point[0] + point2[0]) / distance, (point[1] + point2[1]) / distance];
  };
  let v = 0;
  for (let i = 0; i < count; i++) {
    const point = list[i];
    const point2 = list[(i + 1) % count];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    const point3 = fn2(i, (i + count - 1) % count);
    const point4 = fn2(i, (i + 1) % count);
    if (distance > 0.0001 && !options.skip?.includes(i)) {
      out2.shade(fn(i)[1] < -0.7 ? 0.6 : 1);
      out2.quad(
        out2.vertex(x, point[1], point[0], 0, point3[1], point3[0], x, v),
        out2.vertex(x2, point[1], point[0], 0, point3[1], point3[0], x2, v),
        out2.vertex(x2, point2[1], point2[0], 0, point4[1], point4[0], x2, v + distance),
        out2.vertex(x, point2[1], point2[0], 0, point4[1], point4[0], x, v + distance),
      );
    }
    v += distance;
  }
  if (options.cheeks !== false) {
    out.face(list.map(([e, t]) => [x2, t, e]).reverse());
    out.face(list.map(([e, t]) => [x, t, e]));
  }
}
function paintsOf(list) {
  let t = 0;
  for (let n = 0, count = list.length - 1; n < list.length; count = n++) {
    t += list[count][0] * list[n][1] - list[n][0] * list[count][1];
  }
  return t;
}
export function drawPaints2(out, t, y, r, i, a, point, s, c, l = false) {
  const out2 = out.pen('glow', {
    shadow: 'none',
  });
  const ny = l ? 1 : -1;
  const fn = (e, o) => out2.vertex(t + (e * i) / 2, y, r + (o * a) / 2, 0, ny, 0, (e + 1) / 2, (o + 1) / 2);
  out2.tint(point[0], point[1], point[2]).data(s, c, 0, 0.5);
  const p = [fn(-1, -1), fn(1, -1), fn(1, 1), fn(-1, 1)];
  if (l) {
    out2.quad(p[3], p[2], p[1], p[0]);
  } else {
    out2.quad(p[0], p[1], p[2], p[3]);
  }
}
export function drawPaints3(out, t, y, z, from, sides, point, s, c) {
  const out2 = out.pen('glow', {
    shadow: 'near',
  });
  out2.tint(point[0], point[1], point[2]).data(s, c, 0, 0.5);
  let from2 = [];
  from.forEach(([e, v], index) => {
    const from3 = from[Math.max(0, index - 1)];
    const from4 = from[Math.min(from.length - 1, index + 1)];
    const distance = Math.hypot(from4[0] - from3[0], from4[1] - from3[1]) || 1;
    const p = (from4[1] - from3[1]) / distance;
    const ny = -(from4[0] - from3[0]) / distance;
    const from5 = Array.from(
      {
        length: sides + 1,
      },
      (_, index) => {
        const c = (index / sides) * Math.PI * 2;
        const sin = Math.sin(c);
        const cos = Math.cos(c);
        return out2.vertex(t + sin * e, y + v, z + cos * e, sin * p, ny, cos * p, index / sides, v);
      },
    );
    if (index) {
      for (let i = 0; i < sides; i++) {
        out2.quad(from2[i], from2[i + 1], from5[i + 1], from5[i]);
      }
    }
    from2 = from5;
  });
}
export function drawPaints4(out, t, n, r, i) {
  out.tube([t, n], Math.hypot(r, i) / 2.2, 4);
}
