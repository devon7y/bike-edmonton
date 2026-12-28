// @ts-nocheck
import { Pen2 } from './pen.ts';
import { drawPanes, panesOf, panesOf2 } from '../../surfaces/glass/panes.ts';
import { outlinesOf4 } from '../../buildings/outlines.ts';
import { listOpenings, openingsOf, openingsOf2, openingsOf3, partsOf } from '../../buildings/openings.ts';
import { drawLedge, drawQuad, wallQuad } from '../../buildings/quads.ts';

const windowsTable = {
  surface: 'paint.gloss',
  tint: [46, 44, 41],
  wear: 0.3,
};
const windowsTable2 = {
  surface: 'steel.painted',
  tint: [52, 58, 56],
};
const windowsTable3 = {
  surface: 'stone.limestone',
  wear: 0.45,
};
function windowsOf(flats, x) {
  const n = openingsOf2(flats);
  const w = flats.w / 2;
  const w2 = Math.min(w, Math.abs(x - flats.x - w));
  const a = flats.y + flats.h - n;
  if (!n) {
    return flats.y + flats.h;
  }
  if (flats.head === 'pointed') {
    const e = (w * w + n * n) / (2 * w);
    const t = w2 + e - w;
    return a + Math.sqrt(Math.max(0, e * e - t * t));
  }
  const o = (w * w + n * n) / (2 * n);
  return a + n - o + Math.sqrt(Math.max(0, o * o - w2 * w2));
}
function windowsOf2(flats, t) {
  const n = openingsOf2(flats);
  const w = flats.w / 2;
  const i = t - (flats.y + flats.h - n);
  if (!n || i <= 0) {
    return w;
  }
  if (flats.head === 'pointed') {
    const e = (w * w + n * n) / (2 * w);
    return Math.max(0, Math.sqrt(Math.max(0, e * e - i * i)) - e + w);
  }
  const a = (w * w + n * n) / (2 * n);
  const o = a - n + i;
  return Math.sqrt(Math.max(0, a * a - o * o));
}
export function drawWindows(out, flats, depth, y0) {
  const fill = flats.fill ?? 'sash';
  const depth2 = -depth;
  if (fill !== 'none') {
    if (out.lod > 0) {
      drawWindows4(out, flats, depth2, fill);
    } else if (fill === 'brick') {
      doWindows(out.solid(undefined), flats, depth2, 0.82);
    } else if (fill === 'door' || fill === 'doors') {
      drawWindows8(out, flats, depth2, fill === 'doors' ? 2 : 1);
    } else if (fill === 'louvre' || fill === 'shutter') {
      drawWindows10(out, flats, depth2, fill === 'louvre');
    } else if (fill === 'revolving') {
      drawWindows11(out, flats, depth2);
    } else if (fill === 'shop') {
      drawWindows9(out, flats, depth2);
    } else if (out.raised(flats.y, 3.4) && drawWindows5(out, flats, depth2 + 0.006, 1)) {
      if (fill === 'ac') {
        drawWindows7(out, flats, depth2);
      }
    } else {
      drawWindows6(out, flats, depth2, fill);
    }
  }
  drawWindows2(out, flats, depth, y0);
}
function drawWindows2(out, flats, depth, y0) {
  if (out.lod === 0) {
    drawWindows12(out, flats, depth, y0);
  } else if (
    out.lod === 1 &&
    (flats.head === 'lintel' || flats.head === 'hood' || flats.head === 'pediment' || flats.head === 'keystone')
  ) {
    wallQuad(
      out.solid(flats.trim ?? windowsTable3, 'none'),
      flats.x - 0.12,
      flats.x + flats.w + 0.12,
      flats.y + flats.h,
      flats.y + flats.h + (flats.head === 'lintel' ? 0.24 : 0.3),
      0.06,
    );
  }
}
export function drawWindows3(out, flats, thick, y0) {
  const i = out.lod === 1 || out.raised(flats.y, 16) ? panesOf(flats) : null;
  const thick2 = Math.min(thick, flats.depth ?? 0.18);
  const o = openingsOf2(flats);
  if (!i || flats.glass?.tint || thick2 > 0.4 || (o && (out.lod === 0 || flats.head !== 'segment'))) {
    return false;
  }
  drawPanes(
    new Pen2(out.sheet.pen('glass'), out.frame),
    flats.frame ?? (i[0] === 'steel' ? windowsTable2 : windowsTable),
    flats.x,
    flats.x + flats.w,
    flats.y,
    flats.y + flats.h - o * 0.5,
    0.03,
    flats.glass,
    out.random(),
    i,
    out.look,
    thick2 > 0.21,
  );
  if (flats.fill === 'ac' && out.lod === 0) {
    drawWindows7(out, flats, -0.1);
  }
  drawWindows2(out, flats, 0.18, y0);
  return true;
}
function drawWindows4(out, t, z, fill) {
  if (fill === 'brick') {
    doWindows(out.solid(), t, z, 0.82, t.y, partsOf(out, t));
  } else if (fill === 'door' || fill === 'doors' || fill === 'shutter' || fill === 'louvre') {
    doWindows(out.solid(t.frame ?? windowsTable, 'near'), t, z, 0.8, t.y, partsOf(out, t));
  } else if (!drawWindows5(out, t, z, 0.85)) {
    doWindows(
      out.glass(
        t.glass ??
          (fill === 'shop'
            ? {
                room: 'shop',
              }
            : undefined),
        t.w,
        t.h,
        {
          old: fill === 'sash' || fill === 'ac',
        },
      ),
      t,
      z,
      0.85,
      t.y,
      partsOf(out, t),
    );
  }
}
function drawWindows5(out, flats, z, r) {
  const i = panesOf(flats);
  const a = openingsOf2(flats);
  if (!i || flats.glass?.tint || (a && flats.head !== 'segment')) {
    return false;
  }
  const pen = out.sheet.pen('glass');
  const [du, dv] = panesOf2(
    pen,
    flats.frame ?? (i[0] === 'steel' ? windowsTable2 : windowsTable),
    flats.w,
    flats.h - a * 0.6,
    flats.glass,
    out.random(),
    i,
  );
  doWindows(new Pen2(pen, out.frame, du, dv), flats, z, r, flats.y, partsOf(out, flats));
  return true;
}
function doWindows(solid, flats, z, r, y = flats.y, parts = partsOf(null, flats)) {
  solid.shade(r);
  if (!openingsOf2(flats)) {
    wallQuad(solid, flats.x, flats.x + flats.w, y, flats.y + flats.h, z, 0, y - flats.y);
    return;
  }
  const list = [[flats.x, y], [flats.x + flats.w, y], ...openingsOf3(flats, parts)];
  const list2 = list.map((point) =>
    solid.vertex(point[0], point[1], z, 0, 0, 1, point[0] - flats.x, point[1] - flats.y),
  );
  const list3 = outlinesOf4([list]);
  for (let i = 0; i < list3.length; i += 3) {
    solid.triangle(list2[list3[i]], list2[list3[i + 1]], list2[list3[i + 2]]);
  }
}
function doWindows2(solid, flats, u, depth, depth2, a = true, o = true) {
  const parts = partsOf(null, flats);
  const list = listOpenings(flats, parts);
  const list2 = listOpenings(flats, parts, u);
  const count = list.length;
  for (let t = +!a; t < count; t++) {
    const n = (t + 1) % count;
    const point = list[t];
    const point2 = list[n];
    const point3 = list2[n];
    const point4 = list2[t];
    drawQuad(
      solid,
      [point[0], point[1], depth],
      [point2[0], point2[1], depth],
      [point3[0], point3[1], depth],
      [point4[0], point4[1], depth],
    );
    if (o) {
      solid.shade(0.8);
      drawQuad(
        solid,
        [point4[0], point4[1], depth],
        [point3[0], point3[1], depth],
        [point3[0], point3[1], depth2],
        [point4[0], point4[1], depth2],
      );
      solid.shade(1);
    }
  }
}
function doWindows3(solid, t, x0, foot, i, a, z) {
  wallQuad(solid, x0 - a / 2, x0 + a / 2, foot, Math.min(i, windowsOf(t, x0)), z);
}
function doWindows4(solid, t, foot, r, z, x0 = -1 / 0, distance = Infinity) {
  const s = windowsOf2(t, foot + r / 2);
  const x = t.x + t.w / 2;
  wallQuad(solid, Math.max(x0, x - s), Math.min(distance, x + s), foot - r / 2, foot + r / 2, z);
}
function drawWindows6(out, flats, depth, fill) {
  const solid = out.solid(flats.frame ?? (fill === 'steel' ? windowsTable2 : windowsTable), 'near');
  const seed = out.random();
  const fn = () =>
    out.glass(flats.glass, flats.w, flats.h, {
      seed,
      old: fill === 'sash' || fill === 'ac' || fill === 'steel',
    });
  const s = fill === 'sash' || fill === 'ac';
  const u = fill === 'steel' ? 0.04 : Math.min(0.075, flats.w * 0.08);
  const depth2 = depth - 0.035;
  const u2 = fill === 'steel' ? 0.032 : 0.026;
  const [d, f] =
    flats.panes ??
    (fill === 'steel'
      ? [Math.max(2, Math.round(flats.w / 0.5)), Math.max(2, Math.round(flats.h / 0.55))]
      : fill === 'casement'
        ? [1, 3]
        : [1, 1]);
  const x0 = flats.x + u;
  const x1 = flats.x + flats.w - u;
  const foot = flats.y + u;
  const g = flats.y + flats.h - u;
  doWindows2(solid, flats, u, depth, s ? depth2 - 0.045 : depth2, true, !out.raised(flats.y));
  if (s) {
    const head = openingsOf2(flats) ? flats.y + (flats.h - openingsOf2(flats)) * 0.56 : flats.y + flats.h * 0.5;
    const z = depth2 - 0.045;
    doWindows(
      fn(),
      {
        ...flats,
        y: flats.y,
      },
      depth2,
      1,
      head,
    );
    wallQuad(fn(), flats.x, flats.x + flats.w, flats.y, head, z, 0, 0);
    drawLedge(solid, x0, x1, head - 0.025, head + 0.03, z, depth2 + 0.02, {
      ends: false,
      over: false,
    });
    wallQuad(solid, x0, x1, foot, foot + 0.035, z + 0.02);
    for (let i = 1; i < d; i++) {
      const x0_2 = x0 + ((x1 - x0) * i) / d;
      doWindows3(solid, flats, x0_2, head + 0.03, g, u2, depth2 + 0.012);
      wallQuad(solid, x0_2 - u2 / 2, x0_2 + u2 / 2, foot + 0.035, head - 0.025, z + 0.012);
    }
    for (let i = 1; i < f; i++) {
      doWindows4(solid, flats, head + ((g - head) * i) / f, u2, depth2 + 0.013, x0, x1);
      doWindows4(solid, flats, foot + ((head - foot) * i) / f, u2, z + 0.013, x0, x1);
    }
    if (fill === 'ac') {
      drawWindows7(out, flats, depth);
    }
    return;
  }
  doWindows(fn(), flats, depth2, 1);
  const _ = (fill === 'casement' ? Math.max(1, Math.round(flats.w / 0.75)) : 1) * d;
  for (let i = 1; i < _; i++) {
    doWindows3(
      solid,
      flats,
      x0 + ((x1 - x0) * i) / _,
      foot,
      g,
      i % d ? u2 : 0.085,
      i % d ? depth2 + 0.012 : depth - 0.004,
    );
  }
  for (let i = 1; i < f; i++) {
    doWindows4(solid, flats, foot + ((g - foot) * i) / f, u2, depth2 + 0.013, x0, x1);
  }
}
function drawWindows7(out, t, depth) {
  const r = Math.min(0.62, t.w - 0.16);
  const x = t.x + t.w / 2;
  const foot = t.y + 0.05;
  const solid = out.solid(
    {
      surface: 'panel.metal',
      tint: [196, 192, 180],
      wear: 0.7,
    },
    'near',
  );
  drawLedge(solid, x - r / 2, x + r / 2, foot, foot + 0.4, depth - 0.08, 0.16, {
    over: !out.raised(t.y, 4),
  });
  solid.surface('mesh.dark', 0.5).tint(150, 150, 145);
  wallQuad(solid, x - r / 2 + 0.04, x + r / 2 - 0.04, foot + 0.05, foot + 0.35, 0.165);
  if (t.w - r > 0.2) {
    solid.surface('plastic', 0.5).tint(190, 186, 174);
    wallQuad(solid, t.x + 0.07, t.x + t.w - 0.07, foot, foot + 0.42, depth - 0.065);
  }
}
function drawWindows8(out, flats, depth, r) {
  const frame = flats.frame ?? {
    surface: 'wood.painted',
    tint: [38, 34, 30],
  };
  const pen = out.solid(frame, 'near');
  const seed = out.random();
  const s = openingsOf2(flats);
  const u = 0.09;
  const x0 = flats.x + u;
  const x1 = flats.x + flats.w - u;
  const d = flats.y + flats.h - s;
  const y = s ? d : flats.h > 2.55 ? flats.y + Math.max(2.1, flats.h * 0.8) : flats.y + flats.h - u;
  doWindows2(
    pen,
    {
      ...flats,
      y: flats.y - u,
      h: flats.h + u,
    },
    u,
    depth,
    depth - 0.1,
    false,
  );
  if (y < flats.y + flats.h - u - 0.05) {
    doWindows(
      out.glass(
        flats.glass ?? {
          room: 'lobby',
        },
        flats.w,
        flats.h,
        {
          seed,
        },
      ),
      flats,
      depth - 0.07,
      1,
      y,
    );
    drawLedge(pen, x0, x1, y - 0.05, y + 0.05, depth - 0.09, depth - 0.01, {
      ends: false,
    });
  }
  const p = (x1 - x0) / r;
  const head = y - 0.05;
  const z = depth - 0.06;
  const g = flats.panes !== undefined || flats.glass !== undefined;
  if (g) {
    wallQuad(
      out.glass(
        flats.glass ?? {
          room: 'lobby',
        },
        flats.w,
        flats.h,
        {
          seed,
        },
      ),
      x0,
      x1,
      flats.y,
      head,
      z - 0.02,
      u,
      0,
    );
  } else {
    pen.shade(0.72);
    wallQuad(pen, x0, x1, flats.y, head, z - 0.025);
    pen.shade(1);
  }
  for (let i = 0; i < r; i++) {
    const x0_2 = x0 + i * p + 0.004;
    const x1 = x0_2 + p - 0.008;
    const s = 0.1;
    const c = g ? 0.22 : 0.16;
    const y = g ? flats.y : flats.y + (head - flats.y) * 0.42;
    wallQuad(pen, x0_2, x0_2 + s, flats.y, head, z);
    wallQuad(pen, x1 - s, x1, flats.y, head, z);
    wallQuad(pen, x0_2 + s, x1 - s, flats.y, flats.y + c, z);
    wallQuad(pen, x0_2 + s, x1 - s, head - 0.12, head, z);
    if (g) {
      const [e, n] = flats.panes ?? [1, 1];
      for (let i = 1; i < e; i++) {
        const r = x0_2 + s + ((p - 2 * s) * i) / e;
        wallQuad(pen, r - 0.013, r + 0.013, flats.y + c, head - 0.12, z - 0.01);
      }
      for (let i = 1; i < n; i++) {
        const r = flats.y + c + ((head - 0.12 - flats.y - c) * i) / n;
        wallQuad(pen, x0_2 + s, x1 - s, r - 0.013, r + 0.013, z - 0.009);
      }
    } else {
      wallQuad(pen, x0_2 + s, x1 - s, y - 0.06, y + 0.06, z);
      for (const [e, n] of [
        [flats.y + c, y - 0.06],
        [y + 0.06, head - 0.12],
      ]) {
        if (x1 - x0_2 > 0.5) {
          wallQuad(pen, x0_2 + s + 0.07, x1 - s - 0.07, e + 0.07, n - 0.07, z - 0.008);
        }
      }
    }
    const x0_3 = r === 2 && i ? x0_2 + 0.05 : x1 - 0.05;
    const solid = out.solid('bronze', 'none');
    if (g) {
      drawLedge(solid, x0_3 - 0.012, x0_3 + 0.012, flats.y + 0.85, flats.y + 1.25, z, z + 0.05);
    } else {
      drawLedge(solid, x0_3 - 0.028, x0_3 + 0.028, flats.y + 1, flats.y + 1.06, z, z + 0.06);
    }
  }
}
function drawWindows9(out, flats, depth) {
  const solid = out.solid(flats.frame ?? windowsTable, 'near');
  const seed = out.random();
  const glass = flats.glass ?? {
    room: 'shop',
  };
  const o = Math.min(0.5, flats.h * 0.17);
  const pane = flats.panes?.[0] ?? Math.max(1, Math.round(flats.w / 2.2));
  const foot = flats.h > 3 && !openingsOf2(flats) ? flats.y + flats.h * 0.78 : 0;
  const u = 0.07;
  const z = depth - 0.05;
  doWindows2(solid, flats, u, depth, z);
  wallQuad(solid, flats.x + u, flats.x + flats.w - u, flats.y + u, flats.y + o, depth - 0.02);
  drawLedge(solid, flats.x + u, flats.x + flats.w - u, flats.y + o, flats.y + o + 0.05, z, depth + 0.01, {
    ends: false,
    under: false,
  });
  doWindows(
    out.glass(glass, flats.w, flats.h, {
      seed,
    }),
    flats,
    z,
    1,
    flats.y + o,
  );
  for (let i = 1; i < pane; i++) {
    doWindows3(
      solid,
      flats,
      flats.x + (flats.w * i) / pane,
      flats.y + o + 0.05,
      flats.y + flats.h - u,
      0.06,
      depth - 0.012,
    );
  }
  if (foot) {
    doWindows4(solid, flats, foot, 0.08, depth - 0.01, flats.x + u, flats.x + flats.w - u);
  }
}
function drawWindows10(out, flats, depth, r) {
  const solid = out.solid(
    flats.frame ??
      (r
        ? {
            surface: 'panel.metal',
            tint: [96, 100, 102],
          }
        : {
            surface: 'steel.galvanised',
            wear: 0.6,
          }),
    'near',
  );
  const a = r ? Math.max(0.1, flats.h / 24) : Math.max(0.075, flats.h / 34);
  const o = Math.max(1, Math.round(flats.h / a));
  const h = flats.h / o;
  const c = r ? 0.07 : 0.018;
  doWindows2(solid, flats, 0.05, depth, depth - c);
  for (let i = 0; i < o; i++) {
    const y = flats.y + i * h;
    const a = windowsOf2(flats, y + h);
    const o = flats.x + flats.w / 2 - a;
    const l = o + 2 * a;
    if (!(a < 0.05)) {
      solid.shade(1);
      drawQuad(
        solid,
        [o, y, depth - 0.004],
        [l, y, depth - 0.004],
        [l, y + h * 0.85, depth - c],
        [o, y + h * 0.85, depth - c],
      );
      solid.shade(0.45);
      drawQuad(
        solid,
        [o, y + h * 0.85, depth - c],
        [l, y + h * 0.85, depth - c],
        [l, y + h, depth - 0.004],
        [o, y + h, depth - 0.004],
      );
    }
  }
  if (openingsOf2(flats)) {
    doWindows(solid, flats, depth - c - 0.01, 0.25, flats.y, partsOf(out, flats));
  }
  solid.shade(1);
}
function drawWindows11(out, t, depth) {
  const pen = out.solid(
    t.frame ?? {
      surface: 'bronze',
    },
    'near',
  );
  const i = Math.min(t.w / 2 - 0.05, 1.15);
  const x = t.x + t.w / 2;
  const y = Math.min(t.y + 2.35, t.y + t.h - 0.1);
  const z = depth - 0.35;
  const glass = t.glass ?? {
    room: 'lobby',
  };
  const seed = out.random();
  doWindows2(
    pen,
    {
      ...t,
      y: t.y - 0.06,
      h: t.h + 0.06,
    },
    0.06,
    depth,
    depth - 0.06,
    false,
  );
  if (t.y + t.h - y > 0.3) {
    doWindows(
      out.glass(glass, t.w, t.h, {
        seed,
      }),
      t,
      depth - 0.05,
      1,
      y + 0.25,
    );
  }
  const glass2 = out.glass(glass, t.w, t.h, {
    seed,
  });
  const out2 = out.glass(glass, i * 1.57, y - t.y, {
    seed,
    clear: true,
  });
  const random = out.random() * 1.5;
  for (const e of [-1, 1]) {
    wallQuad(
      glass2,
      e < 0 ? t.x : x + i,
      e < 0 ? x - i : t.x + t.w,
      t.y,
      y + 0.25,
      depth - 0.05,
      e < 0 ? 0 : t.w / 2 + i,
      0,
    );
  }
  for (const e of [-1, 1]) {
    drawQuad(
      pen,
      [x + e * (i + 0.05), t.y, e < 0 ? z : depth - 0.05],
      [x + e * (i + 0.05), t.y, e < 0 ? depth - 0.05 : z],
      [x + e * (i + 0.05), y + 0.25, e < 0 ? depth - 0.05 : z],
      [x + e * (i + 0.05), y + 0.25, e < 0 ? z : depth - 0.05],
    );
  }
  wallQuad(glass2, t.x, t.x + t.w, t.y, y + 0.25, z - 0.6, 0, 0);
  pen.shade(0.5);
  drawQuad(
    pen,
    [x - i, t.y + 0.012, depth],
    [x + i, t.y + 0.012, depth],
    [x + i, t.y + 0.012, z - 0.6],
    [x - i, t.y + 0.012, z - 0.6],
  );
  pen.shade(1);
  for (const e of [-1, 1]) {
    let n;
    for (let i2 = 0; i2 <= 5; i2++) {
      const c = e * (0.62 + (i2 / 5) * 0.95);
      const l = [x + Math.sin(c) * i, z + Math.cos(c) * i];
      if (n) {
        const [point, point2] = e > 0 ? [n, l] : [l, n];
        const nx = ((point[0] + point2[0]) / 2 - x) / i;
        const nz = ((point[1] + point2[1]) / 2 - z) / i;
        const u = (e > 0 ? i2 - 1 : 5 - i2) * i * 0.19;
        const h = i * 0.19;
        const v = y - t.y;
        out2.quad(
          out2.vertex(point[0], t.y, point[1], nx, 0, nz, u, 0),
          out2.vertex(point2[0], t.y, point2[1], nx, 0, nz, u + h, 0),
          out2.vertex(point2[0], y, point2[1], nx, 0, nz, u + h, v),
          out2.vertex(point[0], y, point[1], nx, 0, nz, u, v),
        );
      }
      n = l;
    }
  }
  for (let i2 = 0; i2 < 12; i2++) {
    const t = -1.57 + (i2 / 12) * 3.1416;
    const n = t + 3.1416 / 12;
    const c = i + 0.03;
    drawQuad(
      pen,
      [x + Math.sin(t) * c, y, z + Math.cos(t) * c],
      [x + Math.sin(n) * c, y, z + Math.cos(n) * c],
      [x + Math.sin(n) * c, y + 0.25, z + Math.cos(n) * c],
      [x + Math.sin(t) * c, y + 0.25, z + Math.cos(t) * c],
    );
    drawQuad(
      pen,
      [x, y, z],
      [x, y, z],
      [x + Math.sin(n) * c, y, z + Math.cos(n) * c],
      [x + Math.sin(t) * c, y, z + Math.cos(t) * c],
    );
    drawQuad(
      pen,
      [x + Math.sin(t) * c, y + 0.25, z + Math.cos(t) * c],
      [x + Math.sin(n) * c, y + 0.25, z + Math.cos(n) * c],
      [x, y + 0.25, z],
      [x, y + 0.25, z],
    );
  }
  for (let i2 = 0; i2 < 4; i2++) {
    const out2 = out.at(x, 0, z, random + (i2 * Math.PI) / 2);
    const solid = out2.solid(
      t.frame ?? {
        surface: 'bronze',
      },
      'none',
    );
    wallQuad(
      out2.glass(glass, i, y - t.y, {
        seed,
        clear: true,
      }),
      0.02,
      i - 0.09,
      t.y + 0.2,
      y - 0.1,
      -0.005,
      0,
      0,
    );
    for (const [e, n, r, a] of [
      [i - 0.09, i - 0.03, t.y, y],
      [0.02, i - 0.09, t.y, t.y + 0.2],
      [0.02, i - 0.09, y - 0.1, y],
      [0.02, i - 0.09, t.y + 1, t.y + 1.05],
    ]) {
      drawQuad(solid, [e, r, 0.006], [n, r, 0.006], [n, a, 0.006], [e, a, 0.006]);
      drawQuad(solid, [n, r, -0.016], [e, r, -0.016], [e, a, -0.016], [n, a, -0.016]);
    }
  }
}
function drawWindows12(out, flats, depth, r) {
  const x0 = flats.trim ?? windowsTable3;
  const x = flats.x;
  const x2 = flats.x + flats.w;
  const foot = flats.y + flats.h;
  const raised = out.raised(flats.y, 5.5);
  const options = raised
    ? {
        over: false,
        ends: false,
      }
    : undefined;
  if (openingsOf(flats) && flats.y > r + 0.02) {
    const pen = out.solid(x0, 'near');
    drawLedge(pen, x - 0.07, x2 + 0.07, flats.y - 0.11, flats.y, 0, 0.07, {
      over: false,
      ends: !raised,
    });
    if (raised) {
      drawQuad(
        pen,
        [x - 0.07, flats.y, 0.07],
        [x2 + 0.07, flats.y, 0.07],
        [x2, flats.y + 0.012, -depth - 0.03],
        [x, flats.y + 0.012, -depth - 0.03],
      );
    } else {
      drawQuad(
        pen,
        [x - 0.07, flats.y, 0.07],
        [x2 + 0.07, flats.y, 0.07],
        [x2 + 0.07, flats.y, 0],
        [x - 0.07, flats.y, 0],
      );
      pen.shade(0.85);
      drawQuad(
        pen,
        [x, flats.y, 0],
        [x2, flats.y, 0],
        [x2, flats.y + 0.012, -depth - 0.03],
        [x, flats.y + 0.012, -depth - 0.03],
      );
    }
  }
  const head = flats.head ?? 'flat';
  const fill = flats.fill ?? 'sash';
  if ((fill === 'door' || fill === 'doors' || fill === 'revolving') && flats.y <= r + 0.02) {
    drawQuad(
      out.solid(x0, 'none').shade(0.85),
      [x, flats.y + 0.015, 0],
      [x2, flats.y + 0.015, 0],
      [x2, flats.y + 0.015, -depth - 0.1],
      [x, flats.y + 0.015, -depth - 0.1],
    );
  }
  if (head === 'flat') {
    return;
  }
  const pen = out.solid(x0, 'near');
  if (head === 'lintel' || head === 'keystone') {
    const e = Math.min(0.28, 0.12 + flats.w * 0.1);
    drawLedge(pen, x - 0.12, x2 + 0.12, foot, foot + e, 0, 0.045, options);
    if (head === 'keystone') {
      doWindows5(pen, (x + x2) / 2, foot - 0.03, foot + e + 0.06, 0.09, 0.13, 0.1, raised);
    }
  } else if (head === 'hood') {
    drawLedge(pen, x - 0.1, x2 + 0.1, foot, foot + 0.2, 0, 0.05, {
      over: false,
      ends: !raised,
      under: !raised,
    });
    if (!raised) {
      drawLedge(pen, x - 0.16, x2 + 0.16, foot + 0.2, foot + 0.26, 0, 0.11, {
        over: false,
      });
    }
    drawLedge(pen, x - 0.21, x2 + 0.21, foot + (raised ? 0.2 : 0.26), foot + 0.33, 0, 0.17);
    for (const e of [x - 0.045, x2 + 0.045]) {
      drawLedge(pen, e - 0.045, e + 0.05, foot - 0.12, foot + 0.2, 0, 0.12, {
        over: false,
        under: !raised,
      });
    }
  } else if (head === 'pediment') {
    drawLedge(pen, x - 0.1, x2 + 0.1, foot, foot + 0.18, 0, 0.05, {
      over: false,
      ends: !raised,
    });
    doWindows6(pen, (x + x2) / 2, foot + 0.18, flats.w + 0.5, (flats.w + 0.5) * 0.24, 0.16);
  } else {
    drawWindows13(
      pen,
      flats,
      partsOf(out, flats),
      Math.min(0.26, 0.1 + flats.w * 0.08),
      0.045,
      head === 'arch',
      raised,
    );
  }
}
export function doWindows5(pen, t, n, r, i, a, o, raised = false) {
  drawQuad(pen, [t - i, n, o], [t + i, n, o], [t + a, r, o], [t - a, r, o]);
  drawQuad(pen, [t + i, n, o], [t + i, n, 0], [t + a, r, 0], [t + a, r, o]);
  drawQuad(pen, [t - i, n, 0], [t - i, n, o], [t - a, r, o], [t - a, r, 0]);
  if (!raised) {
    drawQuad(pen, [t - a, r, o], [t + a, r, o], [t + a, r, 0], [t - a, r, 0]);
    pen.shade(0.7);
    drawQuad(pen, [t - i, n, 0], [t + i, n, 0], [t + i, n, o], [t - i, n, o]);
    pen.shade(1);
  }
}
export function doWindows6(pen, t, foot, r, i, depth) {
  const o = r / 2;
  const s = Math.min(0.07, i * 0.2);
  const c = Math.min(0.09, i * 0.3);
  const l = i / o;
  const u = o - c * 1.6;
  drawLedge(pen, t - o, t + o, foot, foot + s, 0, depth);
  pen.shade(0.85);
  drawQuad(
    pen,
    [t - u, foot + s, 0.02],
    [t + u, foot + s, 0.02],
    [t, foot + s + u * l, 0.02],
    [t, foot + s + u * l, 0.02],
  );
  pen.shade(1);
  const d = foot + s + i;
  for (const r of [-1, 1]) {
    const i = [t + r * o, foot + s];
    const u = [t + r * (o - c / l), foot + s];
    const f = [t, d];
    const p = [t, d - c];
    const m = r < 0 ? [i, u, p, f] : [u, i, f, p];
    drawQuad(
      pen,
      [m[0][0], m[0][1], depth],
      [m[1][0], m[1][1], depth],
      [m[2][0], m[2][1], depth],
      [m[3][0], m[3][1], depth],
    );
    const [point, point2] = r < 0 ? [i, f] : [f, i];
    drawQuad(
      pen,
      [point[0], point[1], depth],
      [point2[0], point2[1], depth],
      [point2[0], point2[1], 0],
      [point[0], point[1], 0],
    );
    const [point3, point4] = r < 0 ? [p, u] : [u, p];
    pen.shade(0.7);
    drawQuad(
      pen,
      [point3[0], point3[1], depth],
      [point4[0], point4[1], depth],
      [point4[0], point4[1], 0],
      [point3[0], point3[1], 0],
    );
    pen.shade(1);
  }
}
export function drawWindows13(pen, flats, parts, ring, out, a, raised = false) {
  const list = openingsOf3(flats, parts);
  const list2 = openingsOf3(flats, parts, -ring);
  const count = list.length;
  for (let i = 0; i + 1 < count; i++) {
    const point = list[i];
    const point2 = list2[i];
    const point3 = list2[i + 1];
    const point4 = list[i + 1];
    drawQuad(
      pen,
      [point[0], point[1], out],
      [point2[0], point2[1], out],
      [point3[0], point3[1], out],
      [point4[0], point4[1], out],
    );
    if (!raised) {
      drawQuad(
        pen,
        [point2[0], point2[1], out],
        [point2[0], point2[1], 0],
        [point3[0], point3[1], 0],
        [point3[0], point3[1], out],
      );
      pen.shade(0.75);
      drawQuad(
        pen,
        [point[0], point[1], 0],
        [point[0], point[1], out],
        [point4[0], point4[1], out],
        [point4[0], point4[1], 0],
      );
      pen.shade(1);
    }
  }
  if (!raised) {
    for (const [t, n] of [
      [0, 1],
      [count - 1, -1],
    ]) {
      const r = list[t];
      const a = list2[t];
      const [point, point2] = n > 0 ? [r, a] : [a, r];
      pen.shade(0.7);
      drawQuad(
        pen,
        [point[0], point[1], 0],
        [point2[0], point2[1], 0],
        [point2[0], point2[1], out],
        [point[0], point[1], out],
      );
      pen.shade(1);
    }
  }
  if (a) {
    const y = flats.y + flats.h;
    doWindows5(pen, flats.x + flats.w / 2, y - 0.03, y + ring + 0.06, ring * 0.32, ring * 0.45, out + 0.04);
  }
}
