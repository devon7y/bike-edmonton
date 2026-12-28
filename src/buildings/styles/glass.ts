// @ts-nocheck
import { drawPanes, panesOf, setPaneSurface } from '../../surfaces/glass/panes.ts';
import { lookOf } from '../../core/make/make.ts';
import { drawSolids2 } from '../../core/make/solids.ts';
import { openingsOf2, openingsOf3, partsOf } from '../openings.ts';
import { doQuads, drawLedge, drawQuad, listQuads2, wallQuad } from '../quads.ts';

const options = [-Math.PI / 2, Math.PI / 2];
export const glassNumber = 12.5;
export const brightnessOf = (rgb) => (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
const glassOf = (side, left) => {
  if (!left.turn || !left.side.seen) {
    return 0;
  }
  const n = Math.max(-0.8, side.nx * left.side.nx + side.nz * left.side.nz);
  return left.turn * Math.min(2.2, Math.sqrt((1 - n) / (1 + n)));
};
export const isGlass = (side) => side.w < 1.9;
export const listGlass = (side, pier, w) => [pier < 0.02 ? side.ends[0] : 0, w > side.w - 0.02 ? side.ends[1] : 0];
export function doGlass(kit, x, w, top, i, ends = [0, 0], shadow = 'near') {
  if (kit.lod === 2) {
    return;
  }
  const list = kit.lod === 1 ? glassOf2(i) : i;
  if (!list) {
    return;
  }
  if (!ends[0]) {
    x += 0.006;
  }
  if (!ends[1]) {
    w -= 0.006;
  }
  const out = kit.pen('solid', {
    shadow,
  });
  const list2 = listQuads2(list);
  let u = 0;
  for (let i = 0; i + 1 < list.length; i++) {
    const [z, d] = list[i];
    const [z2, p] = list[i + 1];
    const { start, end } = list2[i];
    const distance = Math.hypot(z2 - z, p - d);
    if (distance < 0.00001) {
      continue;
    }
    out.shade(start[1] + end[1] < -0.8 ? (kit.lod ? 0.8 : 0.62) : 1);
    const u2 = x - z * ends[0];
    const x2 = w + z * ends[1];
    const x3 = w + z2 * ends[1];
    const u3 = x - z2 * ends[0];
    out.quad(
      out.vertex(u2, top + d, z, 0, start[1], start[0], u2, top + u),
      out.vertex(x2, top + d, z, 0, start[1], start[0], x2, top + u),
      out.vertex(x3, top + p, z2, 0, end[1], end[0], x3, top + u + distance),
      out.vertex(u3, top + p, z2, 0, end[1], end[0], u3, top + u + distance),
    );
    u += distance;
  }
  out.shade(1);
  for (const e of [0, 1]) {
    if (ends[e] !== 0) {
      continue;
    }
    const from = list.map(([i, a]) => [e ? w : x, top + a, i]);
    drawSolids2(out, e ? from.reverse() : from);
  }
}
function glassOf2(list) {
  let t = 0;
  let n = 0;
  for (const [r, i] of list) {
    if (r > t) {
      t = r;
      n = i;
    }
  }
  const r = list[0][1];
  const point = list[list.length - 1];
  return t < 0.07
    ? null
    : [
        [0, r + (n - r) * 0.25],
        [t, n],
        [t, Math.max(n + 0.02, point[1])],
        [Math.min(0, point[0]), Math.max(n + 0.02, point[1])],
      ];
}
export function moulding(pen, pier, w, line, top, proud, options = {}, proud2 = 0, point = [0, 0]) {
  if (!point[0] && !point[1]) {
    drawLedge(pen, pier, w, line, top, proud2, proud, options);
    return;
  }
  const x0 = pier - proud * point[0];
  const x1 = w + proud * point[1];
  const x0_2 = pier - proud2 * point[0];
  const x = w + proud2 * point[1];
  wallQuad(pen, x0, x1, line, top, proud);
  if (options.over !== false) {
    drawQuad(pen, [x0, top, proud], [x1, top, proud], [x, top, proud2], [x0_2, top, proud2]);
  }
  if (options.under !== false) {
    pen.shade(0.7);
    drawQuad(pen, [x0_2, line, proud2], [x, line, proud2], [x1, line, proud], [x0, line, proud]);
    pen.shade(1);
  }
  if (!point[0]) {
    drawQuad(pen, [pier, line, proud2], [pier, line, proud], [pier, top, proud], [pier, top, proud2]);
  }
  if (!point[1]) {
    drawQuad(pen, [w, line, proud], [w, line, proud2], [w, top, proud2], [w, top, proud]);
  }
}
export function doGlass2(pen, pier, n, line, top, proud, o = 0.025, s = 0.05) {
  if (n - pier < s * 3 || top - line < s * 3) {
    return;
  }
  const x0 = pier + s;
  const x1 = n - s;
  const foot = line + s;
  const head = top - s;
  const proud2 = proud + o;
  wallQuad(pen, x0, x1, foot, head, proud2);
  pen.shade(0.8);
  drawQuad(pen, [pier, line, proud], [n, line, proud], [x1, foot, proud2], [x0, foot, proud2]);
  pen.shade(1);
  drawQuad(pen, [x0, head, proud2], [x1, head, proud2], [n, top, proud], [pier, top, proud]);
  pen.shade(0.92);
  drawQuad(pen, [pier, line, proud], [x0, foot, proud2], [x0, head, proud2], [pier, top, proud]);
  drawQuad(pen, [x1, foot, proud2], [n, line, proud], [n, top, proud], [x1, head, proud2]);
  pen.shade(1);
}
export function doGlass3(kit, x, foot, top, i, order, o, z = 0) {
  if (kit.lod === 2) {
    return;
  }
  const head = top - foot;
  const pen = kit.pen('solid', {
    shadow: 'near',
  });
  if (kit.lod === 1) {
    drawLedge(pen, x - i, x + i, foot, top, z, z + i * 0.8, {
      under: false,
      over: false,
    });
    return;
  }
  const u = order === 'slim' ? i * 0.8 : i * 1.1;
  const d = order === 'corinthian' ? i * 2.5 : order === 'slim' ? i * 1.4 : i * 1.2;
  drawLedge(pen, x - i * 1.35, x + i * 1.35, foot, foot + u * 0.5, z, z + i * 1.35, {
    under: false,
  });
  drawLedge(pen, x - i * 1.38, x + i * 1.38, top - i * 0.34, top, z, z + i * 1.42, {
    over: false,
  });
  if (order === 'square' || order === 'banded') {
    drawLedge(pen, x - i, x + i, foot + u * 0.5, top - i * 0.34, z, z + i * 0.75, {
      under: false,
      over: false,
    });
    drawLedge(pen, x - i * 1.18, x + i * 1.18, top - d, top - d + i * 0.3, z, z + i * 0.95);
    if (order === 'banded') {
      for (let foot2 = foot + head * 0.12; foot2 < top - d * 1.6; foot2 += i * 3.4) {
        drawLedge(pen, x - i * 1.16, x + i * 1.16, foot2, foot2 + i * 1.5, z, z + i * 0.95);
      }
    } else if (o) {
      doGlass2(pen, x - i * 0.7, x + i * 0.7, foot + u, top - d * 1.15, z + i * 0.75, -0.02, 0.03);
    }
    return;
  }
  const f = i * 0.84;
  const head2 = head * 0.3;
  const head3 = head - d;
  const list = [
    [i * 1.28, u * 0.5],
    [i * 1.22, u * 0.78],
    [i * 1.02, u],
  ];
  if (o) {
    list.push([i, head2], [i * 1.14, head2 + i * 0.12], [i * 1.14, head2 + i * 0.42], [i * 0.96, head2 + i * 0.55]);
  }
  list.push([f, head3], [f * 1.16, head3 + i * 0.06], [f * 1.16, head3 + i * 0.2]);
  if (order === 'corinthian') {
    list.push(
      [f * 1.02, head3 + i * 0.3],
      [f * 1.22, head3 + d * 0.45],
      [f * 1.1, head3 + d * 0.5],
      [f * 1.5, head3 + d - i * 0.34],
    );
  } else {
    list.push([f * 1.02, head3 + i * 0.26], [f * 1.4, head - i * 0.34]);
  }
  kit.lathe(
    x,
    foot,
    z,
    i < 0.12 && !o ? list.filter((e, index) => index !== 1 && index !== list.length - 2) : list,
    o ? 12 : i < 0.12 ? 6 : 9,
    options,
  );
  if (order === 'corinthian' && o) {
    for (const [e, n] of [
      [-1.1, 0.32],
      [-0.37, 0.32],
      [0.37, 0.32],
      [1.1, 0.32],
      [-0.75, 0.66],
      [0, 0.66],
      [0.75, 0.66],
    ]) {
      const sin = Math.sin(e);
      const cos = Math.cos(e);
      const o = f * 0.3;
      const c = top - d + d * n;
      const fn = (e, n, r) => [x + sin * e + cos * n, r, z + cos * e - sin * n];
      pen.shade(0.95);
      drawQuad(
        pen,
        fn(f * 1.05, -o, c - d * 0.22),
        fn(f * 1.05, o, c - d * 0.22),
        fn(f * 1.46, o * 0.8, c),
        fn(f * 1.46, -o * 0.8, c),
      );
      pen.shade(0.5);
      drawQuad(
        pen,
        fn(f * 1.46, -o * 0.8, c),
        fn(f * 1.46, o * 0.8, c),
        fn(f * 1.1, o * 0.8, c + d * 0.04),
        fn(f * 1.1, -o * 0.8, c + d * 0.04),
      );
    }
    pen.shade(1);
  }
}
export function doGlass4(pen, t, top, top2, crown, a, proud = 0, s = true) {
  const list = s
    ? [
        [0.1, 0],
        [0.3, 0.08],
        [0.36, 0.24],
        [0.3, 0.4],
        [0.44, 0.56],
        [0.82, 0.68],
        [1, 0.84],
        [0.96, 1],
      ]
    : [
        [0.14, 0],
        [0.34, 0.2],
        [0.4, 0.5],
        [1, 0.8],
        [0.96, 1],
      ];
  doQuads(
    pen,
    t,
    a / 2,
    proud,
    list.map(([e, t]) => [e * crown, top - top2 + t * top2]),
  );
}
export function listGlass2(pier, w, n, r = false) {
  const i = Math.max(1, Math.round((w - pier) / n));
  return Array.from(
    {
      length: r ? i + 1 : i,
    },
    (_, index) => pier + ((w - pier) * (r ? index : index + 0.5)) / i,
  );
}
export function makeGlass(random, room = 'loft', n = true) {
  const random2 = random();
  const blinds = random2 < 0.5 ? 0 : random2 < 0.8 ? random.between(0.1, 0.45) : random.between(0.45, 0.9);
  return {
    room: random.chance(0.12) ? 'office' : room,
    blinds,
    lit: random.chance(0.5) ? 0.5 : 0.2,
    mirror: n ? undefined : 0.6,
  };
}
export function drawGlass(out, x0, w, line, line2, list, depth, trim = null, near = glassNumber) {
  if (out.lod === 2) {
    out.wall(x0, w, line, line2, list);
    return;
  }
  if ((out.lod === 1 || line > 3.5 + near) && drawGlass2(out, x0, w, line, line2, list, depth, trim)) {
    return;
  }
  if (out.lod === 1 || line <= near) {
    out.wall(
      x0,
      w,
      line,
      line2,
      list.map((e) => ({
        ...e,
        depth: e.depth ?? depth,
      })),
      {
        thick: depth + 0.06,
      },
    );
    return;
  }
  const fn = (list) =>
    !list.fill || list.fill === 'sash' || list.fill === 'fixed' || list.fill === 'casement' || list.fill === 'steel';
  out.wall(
    x0,
    w,
    line,
    line2,
    list.map((e) =>
      fn(e)
        ? {
            ...e,
            fill: 'none',
            depth,
          }
        : {
            ...e,
            depth: e.depth ?? depth,
          },
    ),
    {
      thick: depth,
    },
  );
  for (const t of list) {
    if (fn(t)) {
      drawGlass4(out, t, -depth, true);
    }
  }
}
function drawGlass2(out, x0, x1, foot, head, list, depth, trim) {
  if (!list.length) {
    out.wall(x0, x1, foot, head, list);
    return true;
  }
  const y = list[0].y;
  const head2 = y + list[0].h;
  for (const e of list) {
    if (Math.abs(e.y - y) > 0.01 || Math.abs(e.y + e.h - head2) > 0.01 || (e.head === 'arch' && e.w > 2.2)) {
      return false;
    }
  }
  if (list.every((out) => !out.glass?.tint)) {
    drawGlass3(out, x0, x1, foot, head, list, depth, trim);
    return true;
  }
  const pen = out.pen('solid');
  const d = 0.012;
  const f = out.lod === 0;
  const depth2 = f ? -depth : -Math.min(0.2, depth);
  const pen2 = trim ? out.use(trim).pen('solid') : pen;
  wallQuad(pen, x0, x1, foot, y + d, 0);
  wallQuad(pen, x0, x1, head2 - d, head, 0);
  let x0_2 = x0;
  for (const e of list) {
    if (e.x > x0_2) {
      wallQuad(x0_2 > x0 ? pen2 : pen, x0_2, e.x, y, head2, 0);
    }
    x0_2 = e.x + e.w;
  }
  if (x1 > x0_2) {
    wallQuad(pen, x0_2, x1, y, head2, 0);
  }
  for (const t of list) {
    const x = t.x;
    const x1 = t.x + t.w;
    const i = t.head === 'arch' ? t.w / 2 : (t.rise ?? (t.head === 'segment' ? t.w * 0.16 : 0));
    if (i > 0.12) {
      const w = t.w * (t.head === 'arch' ? 0.3 : 0.22);
      const a = i * 0.85;
      const fn = (x, y) => pen.vertex(x, y, 0, 0, 0, 1, x, y);
      pen.triangle(fn(x, head2 - a), fn(x + w, head2), fn(x, head2));
      pen.triangle(fn(x1 - w, head2), fn(x1, head2 - a), fn(x1, head2));
    }
    if (f) {
      pen.shade(0.9);
      drawQuad(pen, [x, y, 0], [x1, y, 0], [x1, y, depth2], [x, y, depth2]);
      pen.shade(0.55);
      drawQuad(pen, [x, head2, depth2], [x1, head2, depth2], [x1, head2, 0], [x, head2, 0]);
      pen.shade(1);
    }
    pen2.shade(0.72);
    drawQuad(pen2, [x, y, 0], [x, y, depth2], [x, head2, depth2], [x, head2, 0]);
    drawQuad(pen2, [x1, y, depth2], [x1, y, 0], [x1, head2, 0], [x1, head2, depth2]);
    pen2.shade(1);
    if (t.fill === 'door' || t.fill === 'doors' || t.fill === 'louvre' || t.fill === 'shutter' || t.fill === 'brick') {
      wallQuad(
        (t.frame ? out.use(t.frame) : out)
          .pen('solid', {
            shadow: 'none',
          })
          .shade(0.8),
        x,
        x1,
        y + depth2 * 0.3,
        head2 - depth2,
        depth2,
      );
    } else {
      drawGlass4(
        out,
        f
          ? t
          : {
              ...t,
              y: y + depth2 * 0.3,
              h: head2 - y - depth2 * 1.3,
              x: x - d,
              w: t.w + 2 * d,
            },
        depth2,
        false,
      );
    }
  }
  return true;
}
function drawGlass3(out, x0, x1, foot, head, list, depth, trim) {
  const pen = out.pen('solid');
  const pen2 = out.pen('glass', {
    shadow: 'none',
  });
  const u = list[list.length - 1];
  const y = list[0].y;
  const head2 = y + list[0].h;
  const out2 = trim ? out.use(trim) : out;
  const look = lookOf(out2);
  wallQuad(pen, x0, x1, foot, head, 0);
  if (trim) {
    wallQuad(
      out2.pen('solid', {
        shadow: 'none',
      }),
      list[0].x,
      u.x + u.w,
      y,
      head2,
      0.015,
    );
  }
  for (const t of list) {
    const n = panesOf(t);
    const x = t.x;
    const x1 = t.x + t.w;
    const a = t.head === 'arch' ? t.w / 2 : (t.rise ?? (t.head === 'segment' ? t.w * 0.16 : 0));
    if (!n) {
      wallQuad(
        (t.frame ? out.use(t.frame) : out)
          .pen('solid', {
            shadow: 'none',
          })
          .shade(0.7),
        x,
        x1,
        y,
        head2 - a * 0.4,
        0.03,
      );
      continue;
    }
    drawPanes(pen2, t.frame, x, x1, y, head2, 0.03, t.glass, out.random(), n, look, depth > 0.21);
    if (a < 0.12) {
      continue;
    }
    const w = t.w * (t.head === 'arch' ? 0.3 : 0.22);
    const c = a * 0.85;
    const pen = out2.pen('solid', {
      shadow: 'none',
    });
    const fn = (x, y) => pen.vertex(x, y, 0.045, 0, 0, 1, x, y);
    pen.triangle(fn(x, head2 - c), fn(x + w, head2), fn(x, head2));
    pen.triangle(fn(x1 - w, head2), fn(x1, head2 - c), fn(x1, head2));
  }
}
function drawGlass4(out, flats, depth, r) {
  const pen = out.pen('glass', {
    shadow: 'none',
  });
  const glass = flats.glass;
  const tint = glass?.tint ?? [255, 255, 255];
  const s = glass?.tint || (r && openingsOf2(flats)) ? null : panesOf(flats);
  const random = out.random();
  if (s) {
    drawPanes(
      pen,
      flats.frame,
      flats.x,
      flats.x + flats.w,
      flats.y,
      flats.y + flats.h,
      depth + 0.006,
      glass,
      random,
      s,
    );
    return;
  }
  setPaneSurface(pen, glass, random);
  pen.tint(tint[0], tint[1], tint[2]);
  const x0 = flats.x;
  const x1 = flats.x + flats.w;
  const foot = flats.y;
  const head = flats.y + flats.h;
  const p = r ? openingsOf2(flats) : 0;
  if (p) {
    const e = openingsOf3(flats, partsOf(null, flats));
    const vertex = pen.vertex(x0 + flats.w / 2, foot + 0.01, depth - 0.01, 0, 0, 1, flats.w / 2, 0.01);
    const list = [[x1, foot], ...e, [x0, foot]].map((point) =>
      pen.vertex(point[0], point[1], depth - 0.01, 0, 0, 1, point[0] - x0, point[1] - foot),
    );
    for (let i = 0; i + 1 < list.length; i++) {
      pen.triangle(vertex, list[i], list[i + 1]);
    }
  } else {
    wallQuad(pen, x0, x1, foot, head, depth - 0.01, 0, 0);
  }
  if (out.lod > 0) {
    return;
  }
  const pen2 = (flats.frame ? out.use(flats.frame) : out).pen('solid', {
    shadow: 'none',
  });
  const h = Math.min(0.075, flats.w * 0.08);
  const head2 = head - p;
  if (r) {
    wallQuad(pen2, x0, x0 + h, foot, head2, depth + 0.02);
    wallQuad(pen2, x1 - h, x1, foot, head2, depth + 0.02);
    wallQuad(pen2, x0 + h, x1 - h, foot, foot + h * 1.3, depth + 0.02);
    if (!p) {
      wallQuad(pen2, x0 + h, x1 - h, head - h, head, depth + 0.02);
    }
  }
  if (flats.fill !== 'fixed') {
    const head3 = p > flats.w * 0.4 ? head2 : (foot + head) / 2;
    wallQuad(pen2, x0, x1, head3 - 0.03, head3 + 0.03, depth + 0.03);
  }
  const pane = flats.fill === 'casement' ? Math.max(1, Math.round(flats.w / 0.75)) : (flats.panes?.[0] ?? 1);
  if (r || pane > 2) {
    for (let i = 1; i < pane; i++) {
      const x0_2 = x0 + (flats.w * i) / pane;
      const i2 = flats.fill === 'casement' ? 0.04 : flats.fill === 'fixed' || flats.w / pane > 0.9 ? 0.035 : 0.016;
      wallQuad(
        pen2,
        x0_2 - i2,
        x0_2 + i2,
        foot,
        head2 + (p ? p * Math.sqrt(Math.max(0, 1 - ((x0_2 - x0 - flats.w / 2) / (flats.w / 2)) ** 2)) : 0),
        depth + 0.015,
      );
    }
  }
}
export function makeGlass2(tier, side) {
  const n = !side.shops && tier.foot < 1;
  return {
    w: side.length,
    top: tier.roof,
    lines: [
      side.start,
      ...tier.levels.filter(
        (level, index) => index < tier.levels.length - 1 && level > side.start + 1.7 && level < tier.roof - 1.3,
      ),
    ],
    ends: [glassOf(side, side.left), glassOf(side, side.right)],
    raised: side.shops,
    standing: tier.foot >= 1,
    lift: n ? side.high - side.start : 0,
    pave: n ? side.pave : undefined,
    door: n && side.main,
    near: tier.sides.length > 60 ? 0 : glassNumber,
  };
}
export function doGlass5(list, side, frame) {
  if (!side.door || !side.pave || !list.length) {
    return;
  }
  const r = list.length > 3 ? list.length >> 1 : list.length - 1;
  const i = list[r];
  const w = Math.min(i.w, 2.1);
  const x = i.x + (i.w - w) / 2;
  const y = side.pave(x + w / 2) + 0.02;
  if (!(i.y + i.h - y < 2.1)) {
    list[r] = {
      ...i,
      x,
      y,
      w,
      h: i.y + i.h - y,
      fill: w > 1.35 ? 'doors' : 'door',
      frame,
      sill: false,
      glass: {
        room: 'lobby',
        lit: 1,
      },
      panes: undefined,
      depth: Math.max(0.3, i.depth ?? 0),
    };
  }
}
export function doGlass6(kit, side, n, proud, i) {
  if (side.lift <= 0 || kit.lod > 0) {
    return;
  }
  const pen = kit.pen('solid', {
    shadow: 'near',
  });
  const line = side.lines[0];
  const top = line + side.lift + n;
  const x = side.w - (side.ends[1] ? 0 : 0.004);
  let x0 = side.ends[0] ? 0 : 0.004;
  for (const e of i) {
    if (e.y < top - 0.02) {
      if (e.x - x0 > 0.05) {
        moulding(
          pen,
          x0,
          e.x,
          line,
          top,
          proud,
          {
            under: false,
          },
          0,
          listGlass(side, x0, e.x),
        );
      }
      x0 = e.x + e.w;
    }
  }
  if (x - x0 > 0.05) {
    moulding(
      pen,
      x0,
      x,
      line,
      top,
      proud,
      {
        under: false,
      },
      0,
      listGlass(side, x0, x),
    );
  }
}
