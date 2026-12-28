// @ts-nocheck
import { raise, valueAt } from '../kit.ts';

export const makeMaterial = (paint, t) => ({
  ...paint,
  tint: (paint.tint ?? [255, 255, 255]).map((e) => e * t),
});
const materialsTable = {
  top: false,
  bottom: false,
};
const material = {
  surface: 'steel.rust',
  wear: 0.5,
};
const material2 = {
  surface: 'steel.brushed',
  wear: 0.3,
};
function doMaterials(kit, x, x2, edge, i, a, o = 0.44) {
  if (!(!kit.near || kit.sheet.detail < 1)) {
    kit.marks(x, x2, o, (x) => {
      const n = kit.way.y(x) + i;
      doMaterials2(kit, [x, valueAt(edge, x), n], [0.03, 0, 0], [0, 0, 0.03], a);
    });
  }
}
function drawMaterials(out, t, n, r, i, a, o, s = 0.24) {
  if (!(out.sheet.detail < 1)) {
    for (let c = r; c < i; c += s) {
      if (a === 'across') {
        doMaterials2(out, [t, n, c], [0.028, 0, 0], [0, 0, 0.028], o);
      } else {
        doMaterials2(out, [t, n, c], [0, 0.028, 0], [0, 0, 0.028], o === 1 ? -1 : 1, true);
      }
    }
  }
}
function doMaterials2(leader, point, point2, point3, i, a = false) {
  const way = leader.way;
  const s = 0.016 * i;
  const fn = (e, i) => [
    point[0] + point2[0] * e + point3[0] * i,
    point[1] + point2[1] * e + point3[1] * i,
    point[2] + point2[2] * e + point3[2] * i,
  ];
  const fn2 = (point) => way.at(point[0], point[1], point[2]);
  const u = i < 0;
  const d = fn2(a ? [point[0] - s, point[1], point[2]] : [point[0], point[1] + s, point[2]]);
  const list = [fn(-1, 0), fn(0, -1), fn(1, 0), fn(0, 1)].map(fn2);
  for (let i = 0; i < 4; i += 2) {
    const [c, b, a] = [list[i], list[(i + 1) % 4], list[(i + 2) % 4]];
    if (u) {
      leader.quad(a, b, c, d, 0, 0, 0.05, 0.05);
    } else {
      leader.quad(c, b, a, d, 0, 0, 0.05, 0.05);
    }
  }
}
export function doMaterials3(edges, x, x2, edge, deep, top, material, side = {}) {
  const flange = (side.flange ?? 0.4) / 2;
  const l = 0.045;
  if (!edges.near) {
    edges.use(material, 0.95).beam(x, x2, raise(edge, -0.05), raise(edge, 0.05), deep + 0.1, top - 0.1);
    edges.beam(x, x2, raise(edge, -flange), raise(edge, flange), deep, deep + 0.1, {
      top: true,
      bottom: true,
    });
    edges.beam(x, x2, raise(edge, -flange), raise(edge, flange), top - 0.1, top, {
      top: true,
      bottom: true,
    });
    return;
  }
  edges.use(material, 0.92);
  for (const s of [-1, 1]) {
    edges.side(x, x2, raise(edge, s * 0.012), deep + l, top - l, s);
    edges.use(material).side(x, x2, raise(edge, s * 0.03), deep + l, deep + 0.17, s);
    edges.side(x, x2, raise(edge, s * 0.03), top - 0.17, top - l, s);
    edges.strip(x, x2, raise(edge, s > 0 ? 0.012 : -0.03), raise(edge, s > 0 ? 0.03 : -0.012), deep + 0.17);
  }
  edges.beam(x, x2, raise(edge, -flange), raise(edge, flange), deep, deep + l, {
    top: true,
    bottom: true,
  });
  edges.beam(x, x2, raise(edge, -flange), raise(edge, flange), top - l, top, {
    top: true,
    bottom: true,
  });
  const stiff = side.stiff ?? 1.5;
  const d = side.seen ? [side.seen] : [-1, 1];
  edges.marks(x, x2, stiff, (x) => {
    const y = edges.way.y(x);
    const o = valueAt(edge, x);
    for (const r of d) {
      edges.block(x, o + r * (0.012 + flange * 0.42), 0.022, flange * 0.84, y + deep + l, y + top - l, {
        top: false,
        bottom: false,
      });
      edges.block(x + 0.06, o + r * 0.022, 0.12, 0.02, y + deep + 0.17, y + top - 0.17, {
        top: false,
        bottom: false,
        [r > 0 ? 'left' : 'right']: false,
      });
    }
  });
  if (side.rivets === false) {
    return;
  }
  edges.use(material, 1, 'none');
  const f = Math.sign(valueAt(edge, x)) || 1;
  doMaterials(edges, x, x2, raise(edge, f * 0.03), deep + 0.11, f);
  doMaterials(edges, x, x2, raise(edge, f * 0.03), top - 0.11, f);
}
export function drawMaterials2(out, t, hang, hang2, y, material, material2, s = {}) {
  const flange = (s.flange ?? 0.36) / 2;
  const l = 0.05;
  const u = (hang + hang2) / 2;
  const hang3 = hang2 - hang;
  if (!out.near) {
    out.use(material2, 0.8).block(t, u, 0.24, hang3, y, material, {
      top: false,
      bottom: true,
    });
    return;
  }
  out.use(material2, 0.86).block(t, u, 0.026, hang3, y + l, material - l, {
    top: false,
    bottom: false,
  });
  out.use(material2, 0.94).block(t, u, 0.07, hang3, y + l, y + 0.18, {
    top: true,
    bottom: false,
  });
  out.block(t, u, 0.07, hang3, material - 0.18, material - l, {
    top: false,
    bottom: true,
  });
  out.block(t, u, 2 * flange, hang3, y, y + l);
  out.block(t, u, 2 * flange, hang3, material - l, material);
  const f = Math.max(1, Math.round(hang3 / (s.stiff ?? 1.6)));
  for (let i = 0; i <= f; i++) {
    const o = hang + 0.05 + ((hang3 - 0.1) * i) / f;
    for (const n of [-1, 1]) {
      out.block(t + n * flange * 0.5, o, flange * 0.9, 0.022, y + l, material - l, {
        top: false,
        bottom: false,
        [n > 0 ? 'start' : 'end']: false,
      });
    }
  }
  if (s.rivets !== false) {
    out.use(material2, 0.95, 'none');
    for (let a = hang + 0.2; a < hang2; a += 0.44) {
      for (const n of [-1, 1]) {
        for (const r of [y + 0.115]) {
          doMaterials2(out, [t + n * 0.035, a, r], [0, 0.03, 0], [0, 0, 0.03], n === 1 ? -1 : 1, true);
        }
      }
    }
  }
}
export function drawMaterials3(out, t, row, y, paint, side = {}) {
  const groundAt = out.groundAt(t, row) + 0.05;
  const long = side.long ?? 0.5;
  const wide = side.wide ?? 0.5;
  const footHigh = side.footHigh ?? 0.35;
  const footWide = side.footWide ?? 0.35;
  const groundAt2 = groundAt + footHigh;
  const seed = out.seed;
  out.seed = (t * 0.618 + row * 0.37 + 64) % 1;
  doMaterials4(out, t, row, y, paint, side, groundAt, long, wide, footHigh, footWide, groundAt2);
  out.seed = seed;
  return groundAt;
}
function doMaterials4(leader, t, n, y, material, side, groundAt, long, wide, footHigh, footWide, groundAt2) {
  if (side.foot) {
    leader
      .use(side.foot, 0.95)
      .block(t, n, long + footWide * 2, wide + footWide * 2, groundAt - 0.6, groundAt2 - 0.08, {
        ...materialsTable,
        top: false,
      });
    leader.block(
      t,
      n,
      long + footWide * 2,
      wide + footWide * 2,
      groundAt2 - 0.08,
      groundAt2,
      {
        ...materialsTable,
        top: true,
      },
      [long + footWide * 1.7, wide + footWide * 1.7],
    );
  }
  leader.stop(t, n, t, n, Math.max(long, wide) / 2 + 0.08, y);
  if (!leader.near) {
    leader.use(material, 0.92).block(t, n, long, wide, groundAt2, y, materialsTable);
    return;
  }
  leader.use(material);
  if ((side.kind ?? 'plates') === 'plates') {
    for (const i of [-1, 1]) {
      leader.block(t + i * (long / 2 - 0.025), n, 0.05, wide, groundAt2, y, materialsTable);
    }
    leader.use(material, 0.8).block(t, n, long - 0.1, 0.04, groundAt2, y, {
      start: false,
      end: false,
    });
    leader.use(material, 0.94);
    for (const i of [-1, 1]) {
      for (const a of [-1, 1]) {
        leader.block(t + i * (long / 2 - 0.06), n + a * 0.09, 0.02, 0.14, groundAt2, y, materialsTable);
      }
    }
  } else {
    for (const i of [-1, 1]) {
      leader.block(t, n + i * (wide / 2 - 0.02), long, 0.04, groundAt2, y, materialsTable);
      for (const a of [-1, 1]) {
        leader.block(t + a * (long / 2 - 0.015), n + i * (wide / 2 - 0.09), 0.03, 0.14, groundAt2, y, materialsTable);
      }
    }
    const wide2 = Math.min(0.62, wide * 1.05);
    const a = Math.max(1, Math.round((y - groundAt2 - 1.1) / wide2));
    const o = (y - groundAt2 - 1.1) / a;
    const groundAt = groundAt2 + 0.55;
    const u = wide / 2 - 0.1;
    for (const i of [-1, 1]) {
      const f = t + i * (long / 2 + 0.004);
      for (let i = 0; i < a; i++) {
        const r = groundAt + i * o;
        const i2 = i % 2 ? 1 : -1;
        leader.lath([f, n + i2 * u, r], [f, n - i2 * u, r + o], 0.075, 'across');
      }
      for (const t of [groundAt2, y - 0.55]) {
        leader.block(f, n, 0.024, wide - 0.05, t, t + 0.55, materialsTable);
      }
    }
  }
  leader.use(material, 0.9).block(t, n, long + 0.24, wide + 0.24, groundAt2, groundAt2 + 0.06);
  for (const r of [-1, 1]) {
    leader.block(t + r * (long / 2 + 0.02), n, 0.04, wide + 0.1, groundAt2 + 0.06, groundAt2 + 0.5, materialsTable);
  }
  leader.use(material, 0.85).block(t, n, long + 0.2, wide + 0.2, y - 0.06, y);
  leader.use(material, 1, 'none');
  const groundAt3 = Math.min(y - 0.4, groundAt2 + 3.4);
  for (const r of [-1, 1]) {
    for (const i of [-1, 1]) {
      drawMaterials(
        leader,
        t + r * (long / 2 + 0.002),
        n + i * (wide / 2 - 0.07),
        groundAt2 + 0.66,
        groundAt3,
        'along',
        r,
        0.3,
      );
    }
  }
}
export function drawMaterials4(out, t, row, row2, i, a, text, paint, c = 0.03, l = 0.12) {
  const u = out.near ? 5 : 2;
  const fn = (e, r, i) => (text === 'along' ? [t + e, row + r, i] : [t + r, row + e, i]);
  const fn2 = (e) => {
    const t = (e / u) * (Math.PI / 2);
    return [row2 * (1 - Math.cos(t)) + Math.sign(row2) * l * (1 - e / u), a - i * (1 - Math.sin(t)) - (e / u) * l * 0];
  };
  out.use(paint, 0.9);
  for (let i = 0; i < u; i++) {
    const [n, i2] = fn2(i);
    const [s, l] = fn2(i + 1);
    const u = Math.sign(row2) * (text === 'along' ? 1 : -1);
    for (const t of [-1, 1]) {
      const r = t * c;
      const o = [fn(n, r, i2), fn(s, r, l), fn(s, r, a), fn(n, r, a)].map((point) =>
        out.way.at(point[0], point[1], point[2]),
      );
      if (t * u > 0) {
        out.quad(o[0], o[1], o[2], o[3], n, i2 % 64, s, a % 64);
      } else {
        out.quad(o[3], o[2], o[1], o[0], n, i2 % 64, s, a % 64);
      }
    }
    const p = c + 0.09;
    const m = [fn(n, -p, i2), fn(n, p, i2), fn(s, p, l), fn(s, -p, l)].map((point) =>
      out.way.at(point[0], point[1], point[2]),
    );
    out.quad(m[0], m[1], m[2], m[3], 0, 0, 0.2, 0.4);
    out.quad(m[3], m[2], m[1], m[0], 0, 0, 0.2, 0.4);
  }
}
export function drawMaterials5(out, x, x2, edge, i, material, look = {}) {
  const high = look.high ?? 1.05;
  const rails = look.rails ?? 3;
  if (!out.near) {
    out.use(material, 1, 'near').beam(x, x2, raise(edge, -0.04), raise(edge, 0.04), i + high - 0.08, i + high, {
      top: true,
      bottom: true,
    });
  } else {
    out.use(material, 1, 'near');
    for (let i2 = 0; i2 < rails; i2++) {
      const o = i + high * ((i2 + 1) / rails);
      out.beam(x, x2, raise(edge, -0.02), raise(edge, 0.02), o - 0.045, o, {
        top: true,
        bottom: true,
      });
    }
    out.marks(x, x2, look.posts ?? 1.8, (x) => {
      const n = out.way.y(x) + i;
      out.block(x, valueAt(edge, x), 0.06, 0.06, n, n + high, materialsTable);
    });
    if (look.bars) {
      out.marks(x, x2, look.bars, (x) => {
        const n = out.way.y(x) + i;
        const a = valueAt(edge, x);
        out.lath([x, a, n + high / rails - 0.02], [x, a, n + high - 0.04], 0.022, 'along');
      });
    }
  }
}
