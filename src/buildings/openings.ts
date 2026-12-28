// @ts-nocheck
import { drawWindows, drawWindows3 } from '../core/make/windows.ts';
import { drawQuad, wallQuad } from './quads.ts';

export const partsOf = (out, flats) =>
  openingsOf2(flats)
    ? flats.parts
      ? flats.parts
      : out && out.lod > 0
        ? flats.head === 'segment'
          ? 2
          : 6
        : out?.aloft(flats.y)
          ? flats.head === 'segment'
            ? 4
            : flats.w > 3.5
              ? 10
              : flats.w > 1.8
                ? 8
                : 6
          : flats.head === 'segment'
            ? flats.w > 1.8
              ? 6
              : 4
            : flats.w > 3.5
              ? 16
              : flats.w > 1.8
                ? 12
                : 8
    : 1;
export const openingsOf = (flats) => {
  const fill = flats.fill ?? 'sash';
  return flats.sill === true || (flats.sill !== false && (fill === 'sash' || fill === 'casement' || fill === 'ac'));
};
export function openingsOf2(flats) {
  const h = flats.h * 0.95;
  return flats.rise === undefined
    ? flats.head === 'arch'
      ? Math.min(flats.w / 2, h)
      : flats.head === 'segment'
        ? Math.min(flats.w * 0.16, h)
        : flats.head === 'pointed'
          ? Math.min(flats.w * 0.9, h)
          : 0
    : Math.min(flats.rise, flats.head === 'pointed' ? h : flats.w / 2);
}
export function openingsOf3(flats, parts, ring = 0) {
  const r = openingsOf2(flats);
  const w = flats.w / 2;
  const x = flats.x + w;
  const o = flats.y + flats.h - r;
  const list = [];
  if (!r) {
    return [
      [flats.x + flats.w - ring, flats.y + flats.h - ring],
      [flats.x + ring, flats.y + flats.h - ring],
    ];
  }
  if (flats.head === 'pointed') {
    const e = (w * w + r * r) / (2 * w);
    const c = Math.max(2, Math.ceil(parts / 2));
    const l = e - ring;
    const u = Math.acos(Math.min(1, (e - w) / l));
    for (let i = 0; i <= c; i++) {
      const n = (u * i) / c;
      list.push([x + w - e + Math.cos(n) * l, o + Math.sin(n) * l]);
    }
    list[c] = [x, list[c][1]];
    for (let e = c - 1; e >= 0; e--) {
      list.push([2 * x - list[e][0], list[e][1]]);
    }
    return list;
  }
  const c = (w * w + r * r) / (2 * r);
  const l = o + r - c;
  const u = c - ring;
  const d = Math.asin(Math.min(1, (w - ring) / u));
  for (let i = 0; i <= parts; i++) {
    const n = d - (2 * d * i) / parts;
    list.push([x + Math.sin(n) * u, l + Math.cos(n) * u]);
  }
  return list;
}
export function listOpenings(flats, parts, ring = 0) {
  return [
    [flats.x + ring, flats.y + ring],
    [flats.x + flats.w - ring, flats.y + ring],
    ...openingsOf3(flats, parts, ring),
  ];
}
function doOpenings(solid, x0, x1, y0, y1, list, z = 0, s = false) {
  const fn = (e) => Math.round(e * 1000) / 1000;
  const list2 = list
    .map((e) => ({
      x0: fn(Math.max(x0, e.x)),
      x1: fn(Math.min(x1, e.x + e.w)),
      y0: fn(Math.max(y0, e.y)),
      y1: fn(Math.min(y1, e.y + e.h)),
    }))
    .filter((part) => part.x1 > part.x0 && part.y1 > part.y0)
    .sort((a, b) => a.x0 - b.x0);
  if (!list2.length) {
    doOpenings2(
      solid,
      {
        x0,
        x1,
        y0,
        y1,
      },
      [],
      [],
      [],
      [],
      z,
      s,
    );
    return;
  }
  const x0_2 = list2[0].x0;
  const x1_2 = list2.reduce((sum, ledge) => Math.max(sum, ledge.x1), -1 / 0);
  const f = Math.min(...list2.map((part) => part.y0));
  const p = Math.max(...list2.map((part) => part.y1));
  const list3 = [...new Set(list2.flatMap((part) => [part.y0, part.y1]))].sort((a, b) => a - b);
  const list4 = [];
  let list5 = [];
  for (let i = 0; i + 1 < list3.length; i++) {
    const y0 = list3[i];
    const y1 = list3[i + 1];
    const list = [];
    let x0 = x0_2;
    for (const part of list2) {
      if (part.y0 <= y0 && part.y1 >= y1) {
        if (part.x0 > x0) {
          list.push({
            x0,
            x1: part.x0,
            y0,
            y1,
          });
        }
        x0 = Math.max(x0, part.x1);
      }
    }
    if (x1_2 > x0) {
      list.push({
        x0,
        x1: x1_2,
        y0,
        y1,
      });
    }
    list5 = list.map((ledge) => {
      const part = list5.find((ledge2) => ledge2.x0 === ledge.x0 && ledge2.x1 === ledge.x1 && ledge2.y1 === y0);
      if (part) {
        part.y1 = y1;
        return part;
      }
      list4.push(ledge);
      return ledge;
    });
  }
  const fn2 = (e, t, n) => {
    const seen = new Set();
    for (const part of list4) {
      if (part.y0 === e || part.y1 === e) {
        if (part.x0 > t && part.x0 < n) {
          seen.add(part.x0);
        }
        if (part.x1 > t && part.x1 < n) {
          seen.add(part.x1);
        }
      }
    }
    for (const part of list2) {
      if (part.y0 === e || part.y1 === e) {
        if (part.x0 > t && part.x0 < n) {
          seen.add(part.x0);
        }
        if (part.x1 > t && part.x1 < n) {
          seen.add(part.x1);
        }
      }
    }
    return [...seen].sort((a, b) => a - b);
  };
  const fn3 = (e, t, n) => {
    const seen = new Set();
    for (const i of [list4, list2]) {
      for (const part of i) {
        if (part.x0 === e || part.x1 === e) {
          if (part.y0 > t && part.y0 < n) {
            seen.add(part.y0);
          }
          if (part.y1 > t && part.y1 < n) {
            seen.add(part.y1);
          }
        }
      }
    }
    return [...seen].sort((a, b) => a - b);
  };
  const nz = s ? -1 : 1;
  const fn4 = (x, y) => solid.vertex(x, y, z, 0, 0, nz, s ? -x : x, y);
  const fn5 = (t, n, r) => (s ? solid.triangle(t, r, n) : solid.triangle(t, n, r));
  const S = (e, t, n) => fn5(e, n, t);
  const fn6 = (e) => [x0_2, ...fn2(e, x0_2, x1_2), x1_2];
  const fn7 = (e) => [f, ...fn3(e, f, p), p];
  if (f > y0 + 0.001) {
    const list = fn6(f);
    doOpenings3(
      [fn4(x0, y0), fn4(x1, y0)],
      [x0, x1],
      list.map((e) => fn4(e, f)),
      list,
      fn5,
    );
  }
  if (p < y1 - 0.001) {
    const list = fn6(p);
    doOpenings3(
      [fn4(x0, y1), fn4(x1, y1)],
      [x0, x1],
      list.map((e) => fn4(e, p)),
      list,
      S,
    );
  }
  if (x0_2 > x0 + 0.001) {
    const list = fn7(x0_2);
    doOpenings3(
      [fn4(x0, y0), fn4(x0, y1)],
      [y0, y1],
      list.map((e) => fn4(x0_2, e)),
      list,
      S,
    );
  }
  if (x1_2 < x1 - 0.001) {
    const list = fn7(x1_2);
    doOpenings3(
      [fn4(x1, y0), fn4(x1, y1)],
      [y0, y1],
      list.map((e) => fn4(x1_2, e)),
      list,
      fn5,
    );
  }
  for (const part of list4) {
    doOpenings2(
      solid,
      part,
      fn3(part.x0, part.y0, part.y1),
      fn3(part.x1, part.y0, part.y1),
      fn2(part.y0, part.x0, part.x1),
      fn2(part.y1, part.x0, part.x1),
      z,
      s,
    );
  }
}
function doOpenings2(pen, part, list, list2, list3, list4, z, s) {
  const nz = s ? -1 : 1;
  const fn = (x, y) => pen.vertex(x, y, z, 0, 0, nz, s ? -x : x, y);
  const fn2 = (t, n, r) => (s ? pen.triangle(t, r, n) : pen.triangle(t, n, r));
  const d = fn(part.x0, part.y0);
  const f = fn(part.x1, part.y0);
  const p = fn(part.x1, part.y1);
  const m = fn(part.x0, part.y1);
  if (list.length || list2.length) {
    const list5 = [d, ...list.map((e) => fn(part.x0, e)), m];
    const o = [f, ...list2.map((e) => fn(part.x1, e)), p];
    const s = [part.y0, ...list, part.y1];
    const c = [part.y0, ...list2, part.y1];
    if (list3.length || list4.length) {
      const n = fn((part.x0 + part.x1) / 2, (part.y0 + part.y1) / 2);
      const list = [
        d,
        ...list3.map((e) => fn(e, part.y0)),
        ...o,
        ...list4.map((e) => fn(e, part.y1)).reverse(),
        ...list5.slice(1).reverse(),
      ];
      list.forEach((e, index) => fn2(e, list[(index + 1) % list.length], n));
      return;
    }
    doOpenings3(list5, s, o, c, (e, t, n) => fn2(e, n, t));
  } else {
    doOpenings3(
      [d, ...list3.map((e) => fn(e, part.y0)), f],
      [part.x0, ...list3, part.x1],
      [m, ...list4.map((e) => fn(e, part.y1)), p],
      [part.x0, ...list4, part.x1],
      fn2,
    );
  }
}
function doOpenings3(list, list2, list3, list4, fn) {
  let a = 0;
  let o = 0;
  while (a + 1 < list.length || o + 1 < list3.length) {
    if (o + 1 >= list3.length || (a + 1 < list.length && list2[a + 1] <= list4[o + 1])) {
      fn(list[a], list[a + 1], list3[o]);
      a++;
    } else {
      fn(list[a], list3[o + 1], list3[o]);
      o++;
    }
  }
}
function doOpenings4(solid, flats, list, z, i) {
  const nz = i ? -1 : 1;
  const x = flats.x + flats.w;
  const y = flats.y + flats.h;
  const c = Math.floor((list.length - 1) / 2);
  const fn = (point) => solid.vertex(point[0], point[1], z, 0, 0, nz, i ? -point[0] : point[0], point[1]);
  const fn2 = (t, list) => {
    const r = fn(t);
    const list2 = list.map(fn);
    for (let i2 = 0; i2 + 1 < list2.length; i2++) {
      if (i) {
        solid.triangle(r, list2[i2], list2[i2 + 1]);
      } else {
        solid.triangle(r, list2[i2 + 1], list2[i2]);
      }
    }
  };
  fn2([x, y], list.slice(0, c + 1));
  fn2([flats.x, y], list.slice(c));
}
export function drawOpenings(out, x0, x1, y0, y1, list, o = {}) {
  const x1_2 = x1 - x0;
  const y1_2 = y1 - y0;
  if (x1_2 < 0.001 || y1_2 < 0.001) {
    return;
  }
  if (out.lod === 2) {
    let l = 0;
    for (const e of list) {
      l += e.w * e.h;
    }
    const u = Math.min(0.95, l / (x1_2 * y1_2));
    const tint = out.look.tint;
    const f = 1 - 0.62 * u;
    const solid = out.solid({
      tint: [tint[0] * f, tint[1] * f, tint[2] * f],
    });
    wallQuad(solid, x0, x1, y0, y1, 0);
    if (o.back) {
      drawQuad(solid, [x1, y0, 0], [x0, y0, 0], [x0, y1, 0], [x1, y1, 0]);
    }
    return;
  }
  const pen = out.solid();
  const thick = o.thick ?? 0.3;
  if (!o.back) {
    list = list.filter((t) => !drawWindows3(out, t, thick, y0));
  }
  doOpenings(pen, x0, x1, y0, y1, list);
  if (o.back) {
    doOpenings(pen, x0, x1, y0, y1, list, -thick, true);
  } else if (out.lod === 0) {
    pen.shade(0.6);
    if (y0 !== 0) {
      drawQuad(pen, [x0, y0 + 0.02, -0.25], [x1, y0 + 0.02, -0.25], [x1, y0 - 0.01, -0.01], [x0, y0 - 0.01, -0.01]);
    }
    drawQuad(pen, [x0, y1 + 0.01, -0.01], [x1, y1 + 0.01, -0.01], [x1, y1 - 0.02, -0.25], [x0, y1 - 0.02, -0.25]);
    pen.shade(1);
  }
  for (const flats of list) {
    const flats2 = openingsOf2(flats)
      ? {
          ...flats,
          parts: partsOf(out, flats),
        }
      : flats;
    const i = openingsOf3(flats2, partsOf(out, flats2));
    if (openingsOf2(flats2)) {
      doOpenings4(pen, flats2, i, 0, false);
      if (o.back) {
        doOpenings4(pen, flats2, i, -thick, true);
      }
    }
    const a = (flats2.fill ?? 'sash') === 'none';
    const s = out.lod === 1 && !a && !o.back;
    const thick2 = a || o.back ? thick : Math.min(thick, flats2.depth ?? 0.18);
    if (!s) {
      drawOpenings2(out, flats2, i, thick2, y0);
    }
    drawWindows(out, flats2, s ? 0 : Math.min(thick2, flats2.depth ?? 0.18), y0);
  }
  if (o.back && thick > 0) {
    drawQuad(pen, [x0, y1, 0], [x1, y1, 0], [x1, y1, -thick], [x0, y1, -thick]);
    drawQuad(pen, [x1, y0, 0], [x1, y0, -thick], [x1, y1, -thick], [x1, y1, 0]);
    drawQuad(pen, [x0, y0, -thick], [x0, y0, 0], [x0, y1, 0], [x0, y1, -thick]);
  }
}
function drawOpenings2(out, flats, list, thick, y0) {
  if (thick < 0.02) {
    return;
  }
  const out2 = out.solid();
  const list2 = listOpenings(flats, list.length - 1);
  const count = list2.length;
  const c = openingsOf2(flats) > 0;
  for (let i = 0; i < count; i++) {
    const point = list2[i];
    const point2 = list2[(i + 1) % count];
    if (i === 0 && (flats.y <= y0 + 0.02 || (flats.sill !== false && out.lod === 0 && openingsOf(flats)))) {
      continue;
    }
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    if (distance < 0.00001) {
      continue;
    }
    const f = -(point2[1] - point[1]) / distance;
    const p = (point2[0] - point[0]) / distance;
    const fn = (point, point2, point3) => {
      const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
      if (!c || distance < 0.00001) {
        return point3;
      }
      const i = -(point2[1] - point[1]) / distance;
      const a = (point2[0] - point[0]) / distance;
      if (i * point3[0] + a * point3[1] < 0.8) {
        return point3;
      }
      const o = i + point3[0];
      const s = a + point3[1];
      const distance2 = Math.hypot(o, s);
      return [o / distance2, s / distance2];
    };
    const h = fn(list2[(i + count - 1) % count], point, [f, p]);
    const g = fn(point2, list2[(i + 2) % count], [f, p]);
    const _ = p < -0.5 ? 0.55 : p > 0.5 ? 0.9 : 0.72;
    const v = Math.abs(f) > Math.abs(p);
    const fn2 = (point, t) => (v ? [t, point[1]] : [point[0], t]);
    const fn3 = (point, z, point2, r) => {
      const point3 = fn2(point, z);
      out2.shade(r);
      return out2.vertex(point[0], point[1], z, point2[0], point2[1], 0, point3[0], point3[1]);
    };
    out2.quad(fn3(point, 0, h, 1), fn3(point2, 0, g, 1), fn3(point2, -thick, g, _), fn3(point, -thick, h, _));
  }
}
export function openingsOf4(e, t, n, r, i, a, o) {
  const s = (t - e) / i;
  const c = (r - n) / a;
  const list = [];
  for (let i2 = 0; i2 < a; i2++) {
    for (let i3 = 0; i3 < i; i3++) {
      list.push({
        ...o,
        x: e + i3 * s + (s - o.w) / 2,
        y: n + i2 * c + (c - o.h) / 2,
      });
    }
  }
  return list;
}
