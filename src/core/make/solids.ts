// @ts-nocheck
import {
  growRing,
  listOutlines,
  outlineOf,
  outlinesOf2,
  outlinesOf3,
  outlinesOf4,
  rectangle,
} from '../../buildings/outlines.ts';
import { drawQuad, listQuads2 } from '../../buildings/quads.ts';

const solidsList = ['front', 'back'];
const solidsList2 = ['left', 'right'];
const solidsList3 = ['top', 'bottom'];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export function doSolids(m, x, y, z, width, height, width2, s = []) {
  if (!m.worth(width, height, width2)) {
    return;
  }
  const pen = m.solid(undefined, Math.max(width, height, width2) < 0.5 ? 'near' : 'all');
  const x2 = x - width / 2;
  const x3 = x + width / 2;
  const y2 = y + height;
  const z2 = z - width2 / 2;
  const z3 = z + width2 / 2;
  if (m.lod > 0) {
    const e = 0.7 * Math.max(width * height, height * width2, width * width2);
    const fn = (t, n) => Math.min(t, n) < 0.13 && t * n < e;
    s = [
      ...s,
      ...(fn(width, height) ? solidsList : []),
      ...(fn(height, width2) ? solidsList2 : []),
      ...(fn(width, width2) ? solidsList3 : []),
    ];
  }
  if (!s.includes('front')) {
    drawQuad(pen, [x2, y, z3], [x3, y, z3], [x3, y2, z3], [x2, y2, z3]);
  }
  if (!s.includes('back')) {
    drawQuad(pen, [x3, y, z2], [x2, y, z2], [x2, y2, z2], [x3, y2, z2]);
  }
  if (!s.includes('right')) {
    drawQuad(pen, [x3, y, z3], [x3, y, z2], [x3, y2, z2], [x3, y2, z3]);
  }
  if (!s.includes('left')) {
    drawQuad(pen, [x2, y, z2], [x2, y, z3], [x2, y2, z3], [x2, y2, z2]);
  }
  if (!s.includes('top')) {
    drawQuad(pen, [x2, y2, z3], [x3, y2, z3], [x3, y2, z2], [x2, y2, z2]);
  }
  if (!s.includes('bottom')) {
    pen.shade(0.7);
    drawQuad(pen, [x2, y, z2], [x3, y, z2], [x3, y, z3], [x2, y, z3]);
  }
}
export function doSolids2(with2, outline, y, y2, buildings = {}) {
  const a = with2.lod === 0 ? 0 : with2.lod === 1 ? 0.08 : 0.6;
  const o = [outlinesOf3(outlineOf(outline), a, true)];
  for (const hole of buildings.holes ?? []) {
    if (with2.lod === 2) {
      const [e, n] = listOutlines(hole);
      if (Math.hypot(hole[0][0] - e, hole[0][1] - n) < 3) {
        continue;
      }
    }
    o.push(outlinesOf3(outlineOf(hole, false), a, true));
  }
  if (!buildings.taper && y2 - y < 1.3 && with2.look.surface.startsWith('roof.')) {
    o.forEach((ring, index) => {
      o[index] = growRing(ring, -0.015);
    });
  }
  const taper = buildings.taper ?? 0;
  const [c, l] = listOutlines(o[0]);
  const fn = (point) => (taper ? [c + (point[0] - c) * (1 - taper), l + (point[1] - l) * (1 - taper)] : point);
  const out = with2.solid();
  for (const list of o) {
    const count = list.length;
    const list2 = list.map((point, index) => {
      const point2 = list[(index + 1) % count];
      const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]) || 1;
      const point3 = fn(point);
      const point4 = fn(point2);
      const d = -(point2[1] - point[1]) / distance;
      const f = (point2[0] - point[0]) / distance;
      const p =
        ((point[0] + point2[0] - point3[0] - point4[0]) / 2) * d +
        ((point[1] + point2[1] - point3[1] - point4[1]) / 2) * f;
      const y3 = y2 - y;
      const distance2 = Math.hypot(p, y3);
      return {
        l: distance,
        n: [(d * y3) / distance2, p / distance2, (f * y3) / distance2],
      };
    });
    const fn2 = (e, t) => {
      const n = list2[e].n;
      const n2 = list2[t].n;
      if (n[0] * n2[0] + n[1] * n2[1] + n[2] * n2[2] < 0.85) {
        return n;
      }
      const a = n[0] + n2[0];
      const o = n[1] + n2[1];
      const s = n[2] + n2[2];
      const distance = Math.hypot(a, o, s);
      return [a / distance, o / distance, s / distance];
    };
    let u = 0;
    for (let i = 0; i < count; i++) {
      const point = list[i];
      const point2 = list[(i + 1) % count];
      const { l } = list2[i];
      const point3 = fn2(i, (i + count - 1) % count);
      const point4 = fn2(i, (i + 1) % count);
      const point5 = fn(point);
      const point6 = fn(point2);
      out.quad(
        out.vertex(point[0], y, point[1], point3[0], point3[1], point3[2], u, y),
        out.vertex(point2[0], y, point2[1], point4[0], point4[1], point4[2], u + l, y),
        out.vertex(point6[0], y2, point6[1], point4[0], point4[1], point4[2], u + l, y2),
        out.vertex(point5[0], y2, point5[1], point3[0], point3[1], point3[2], u, y2),
      );
      u += l;
    }
  }
  const f = o.map((list) => list.map((point) => [point[0], -point[1]]));
  const list = o.flat();
  const m = buildings.top === false && !buildings.bottom ? [] : outlinesOf4(f);
  if (buildings.top !== false) {
    doSolids3(buildings.top ? with2.solid(buildings.top) : out, list.map(fn), y2, m, 1);
  }
  if (buildings.bottom) {
    doSolids3(with2.solid().shade(0.7), list, y, m, -1);
  }
}
function doSolids3(shade, list, y, list2, ny) {
  const list3 = list.map((point) => shade.vertex(point[0], y, point[1], 0, ny, 0, point[0], -point[1]));
  for (let i = 0; i < list2.length; i += 3) {
    shade.triangle(list3[list2[i]], list3[list2[ny > 0 ? i + 1 : i + 2]], list3[list2[ny > 0 ? i + 2 : i + 1]]);
  }
}
export function drawSolids(out, from, n) {
  drawSolids2(out.solid(), from, n);
}
export function drawSolids2(out, from, list) {
  let nx = 0;
  let ny = 0;
  let nz = 0;
  for (let e = 0, count = from.length - 1; e < from.length; count = e++) {
    const from2 = from[count];
    const from3 = from[e];
    nx += (from2[1] - from3[1]) * (from2[2] + from3[2]);
    ny += (from2[2] - from3[2]) * (from2[0] + from3[0]);
    nz += (from2[0] - from3[0]) * (from2[1] + from3[1]);
  }
  const distance = Math.hypot(nx, ny, nz);
  if (distance < 1e-9) {
    return;
  }
  nx /= distance;
  ny /= distance;
  nz /= distance;
  const s = Math.abs(ny) > 0.85;
  const distance2 = Math.hypot(nx, nz);
  const nz2 = s ? 1 : nz / distance2;
  const u = s ? 0 : -nx / distance2;
  const d = s && ny < 0 ? -1 : 1;
  const list2 = from.map((point) =>
    s
      ? [point[0], -point[2]]
      : [point[0] * nz2 + point[2] * u, point[0] * ny * u + point[1] * (nz * nz2 - nx * u) - point[2] * ny * nz2],
  );
  const list3 = from.map((point, index) =>
    out.vertex(
      point[0],
      point[1],
      point[2],
      nx,
      ny,
      nz,
      list ? list[index][0] : list2[index][0],
      list ? list[index][1] : list2[index][1],
    ),
  );
  const list4 = outlinesOf4([list2]);
  for (let i = 0; i < list4.length; i += 3) {
    out.triangle(list3[list4[i]], list3[list4[d > 0 ? i + 1 : i + 2]], list3[list4[d > 0 ? i + 2 : i + 1]]);
  }
}
export function drawSolids3(out, x, y, z, profile, sides, options) {
  const s = Math.max(...profile.map((e) => e[0]));
  const c = Math.max(...profile.map((point) => point[1])) - Math.min(...profile.map((point) => point[1]));
  if (!out.worth(s * 2, s * 2, c)) {
    return;
  }
  const list = outlinesOf3(
    profile,
    out.lod === 0
      ? s < 1 && out.aloft(y)
        ? 0.012
        : 0
      : out.lod === 1
        ? Math.max(0.04, s * 0.06)
        : Math.max(0.3, s * 0.12),
    false,
  );
  const u = options ? Math.abs(options[1] - options[0]) / (Math.PI * 2) : 1;
  const sides2 = out.sides(s, sides, y);
  const f = Math.max(1, Math.round(sides2 * u));
  const option = options ? options[0] : sides2 === 4 || sides2 === 8 ? -Math.PI / sides2 : 0;
  const option2 = options ? options[1] - options[0] : Math.PI * 2;
  const h = (sides2 <= 8 && out.lod === 0) || (sides !== undefined && sides <= 8);
  const solid = out.solid(undefined, s < 0.3 && c < 1 ? 'near' : 'all');
  const list2 = listQuads2(list);
  let y2 = y;
  for (let i = 0; i + 1 < list.length; i++) {
    const [i2, a] = list[i];
    const [o, s] = list[i + 1];
    const distance = Math.hypot(o - i2, s - a);
    if (distance < 0.000001) {
      continue;
    }
    const { start, end } = list2[i];
    const y3 = Math.max(i2, o);
    const fn = (e, i, a, point, s, v) => {
      const sin = Math.sin(s);
      const cos = Math.cos(s);
      return solid.vertex(
        x + Math.sin(e) * i,
        y + a,
        z + Math.cos(e) * i,
        sin * point[0],
        point[1],
        cos * point[0],
        e * y3,
        v,
      );
    };
    let b = 0;
    let c = 0;
    for (let i = 0; i <= f; i++) {
      const option3 = option + (option2 * i) / f;
      if (!h) {
        const b2 = fn(option3, i2, a, start, i2 < 0.00001 ? option3 - option2 / f / 2 : option3, y2);
        const c2 = fn(option3, o, s, end, o < 0.00001 ? option3 - option2 / f / 2 : option3, y2 + distance);
        if (i) {
          doSolids4(solid, b, b2, c2, c, i2, o);
        }
        b = b2;
        c = c2;
      } else if (i) {
        const e = option3 - option2 / f;
        const n = (option3 + e) / 2;
        doSolids4(
          solid,
          fn(e, i2, a, start, n, y2),
          fn(option3, i2, a, start, n, y2),
          fn(option3, o, s, end, n, y2 + distance),
          fn(e, o, s, end, n, y2 + distance),
          i2,
          o,
        );
      }
    }
    y2 += distance;
  }
}
function doSolids4(solid, a, b, c, d, a2, o) {
  if (a2 < 0.00001) {
    solid.triangle(b, c, d);
  } else if (o < 0.00001) {
    solid.triangle(a, b, c);
  } else {
    solid.quad(a, b, c, d);
  }
}
export function doSolids5(m, path, radius, sides) {
  if (path.length < 2 || (m.lod === 1 && radius < 0.035) || (m.lod === 2 && radius < 0.3)) {
    return;
  }
  const i = m.lod === 0;
  const sides2 = sides
    ? i
      ? sides
      : Math.max(3, Math.min(sides, m.lod === 1 ? 6 : 4))
    : i
      ? radius < 0.03
        ? 5
        : radius < 0.09
          ? 7
          : m.sides(radius)
      : radius < 0.15
        ? 4
        : 6;
  const from = path[0];
  const from2 = path[path.length - 1];
  const c = path.length > 3 && Math.hypot(from[0] - from2[0], from[1] - from2[1], from[2] - from2[2]) < 0.0001;
  const out = m.solid(undefined, radius < 0.04 ? 'near' : 'all');
  const list = path
    .slice(1)
    .map((point, index) =>
      normalise([point[0] - path[index][0], point[1] - path[index][1], point[2] - path[index][2]]),
    );
  let normalise2 = normalise(cross(Math.abs(list[0][1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], list[0]));
  let v = 0;
  let list2 = [];
  for (let i2 = 0; i2 < path.length; i2++) {
    const b = i2 ? list[i2 - 1] : c ? list[list.length - 1] : list[0];
    const b2 = i2 < list.length ? list[i2] : c ? list[0] : b;
    const normalise3 = normalise([b[0] + b2[0], b[1] + b2[1], b[2] + b2[2]]);
    const dot2 = dot(normalise2, normalise3);
    normalise2 = normalise([
      normalise2[0] - normalise3[0] * dot2,
      normalise2[1] - normalise3[1] * dot2,
      normalise2[2] - normalise3[2] * dot2,
    ]);
    const cross2 = cross(normalise3, normalise2);
    const dot3 = dot(normalise3, b);
    const normalise4 = normalise([b2[0] - b[0], b2[1] - b[1], b2[2] - b[2]]);
    const v2 = dot3 < 0.9999 ? 1 / Math.max(0.4, dot3) - 1 : 0;
    if (i2) {
      v += Math.hypot(path[i2][0] - path[i2 - 1][0], path[i2][1] - path[i2 - 1][1], path[i2][2] - path[i2 - 1][2]);
    }
    const list3 = [];
    for (let i = 0; i <= sides2; i++) {
      const i3 = (i / sides2) * Math.PI * 2;
      const cos = Math.cos(i3);
      const sin = Math.sin(i3);
      const a = [
        normalise2[0] * cos + cross2[0] * sin,
        normalise2[1] * cos + cross2[1] * sin,
        normalise2[2] * cos + cross2[2] * sin,
      ];
      const u = v2 * dot(a, normalise4);
      list3.push(
        out.vertex(
          path[i2][0] + (a[0] + normalise4[0] * u) * radius,
          path[i2][1] + (a[1] + normalise4[1] * u) * radius,
          path[i2][2] + (a[2] + normalise4[2] * u) * radius,
          a[0],
          a[1],
          a[2],
          i3 * radius,
          v,
        ),
      );
    }
    if (i2) {
      for (let i = 0; i < sides2; i++) {
        out.quad(list2[i], list2[i + 1], list3[i + 1], list3[i]);
      }
    }
    list2 = list3;
    if (i && radius >= 0.015 && !c && (i2 === 0 || i2 === path.length - 1)) {
      const r = i2 ? 1 : -1;
      const list = Array.from(
        {
          length: sides2,
        },
        (_, index) => {
          const s = (index / sides2) * r * Math.PI * 2;
          const cos = Math.cos(s) * radius;
          const sin = Math.sin(s) * radius;
          return [
            path[i2][0] + normalise2[0] * cos + cross2[0] * sin,
            path[i2][1] + normalise2[1] * cos + cross2[1] * sin,
            path[i2][2] + normalise2[2] * cos + cross2[2] * sin,
          ];
        },
      ).map((point, index) =>
        out.vertex(
          point[0],
          point[1],
          point[2],
          normalise3[0] * r,
          normalise3[1] * r,
          normalise3[2] * r,
          Math.cos((index / sides2) * 6.2832) * radius,
          Math.sin((index / sides2) * 6.2832) * radius,
        ),
      );
      for (let i = 1; i + 1 < sides2; i++) {
        out.triangle(list[0], list[i], list[i + 1]);
      }
    }
  }
}
function normalise(a) {
  const length = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / length, a[1] / length, a[2] / length];
}
export function drawSolids4(out, profile, y, profile2, skin = {}) {
  const closed = skin.closed ?? false;
  let o = 0;
  let s = Infinity;
  let c = -1 / 0;
  for (const [e, t] of profile2) {
    o = Math.max(o, Math.abs(e));
    s = Math.min(s, t);
    c = Math.max(c, t);
  }
  if (profile.length < 2 || !out.worth(10, o, c - s)) {
    return;
  }
  const outline = outlinesOf3(profile, out.lod === 0 ? 0 : out.lod === 1 ? 0.08 : 0.6, closed);
  const list =
    out.lod === 1 && o < 0.16
      ? [
          [o, s],
          [o, c],
        ]
      : outlinesOf3(
          profile2,
          out.lod === 0 ? (out.aloft(y) ? 0.02 : 0) : out.lod === 1 ? Math.min(0.12, Math.max(0.02, o * 0.1)) : 0.5,
          false,
        );
  const list2 = listQuads2(list);
  const list3 = outlinesOf2(outline, closed);
  const count = outline.length;
  const out2 = out.solid(undefined, o < 0.06 ? 'near' : 'all');
  let u = 0;
  for (let i = 0; i < (closed ? count : count - 1); i++) {
    const t = (i + 1) % count;
    const ring = outline[i];
    const ring2 = outline[t];
    const distance = Math.hypot(ring2[0] - ring[0], ring2[1] - ring[1]);
    if (distance < 0.000001) {
      continue;
    }
    const o = -(ring2[1] - ring[1]) / distance;
    const s = (ring2[0] - ring[0]) / distance;
    const point = list3[i];
    const point2 = list3[t];
    const fn = (point) => {
      const distance = Math.hypot(point[0], point[1]) || 1;
      return distance < 1.06 ? [point[0] / distance, point[1] / distance] : [o, s];
    };
    const point3 = fn(point);
    const point4 = fn(point2);
    let v = 0;
    for (let i = 0; i + 1 < list.length; i++) {
      const [t, o] = list[i];
      const [s, l] = list[i + 1];
      const { start, end } = list2[i];
      const distance2 = Math.hypot(s - t, l - o);
      if (!(distance2 < 0.000001)) {
        out2.shade(start[1] + end[1] < -0.8 ? 0.68 : 1);
        out2.quad(
          out2.vertex(
            ring[0] + point[0] * t,
            y + o,
            ring[1] + point[1] * t,
            point3[0] * start[0],
            start[1],
            point3[1] * start[0],
            u,
            v,
          ),
          out2.vertex(
            ring2[0] + point2[0] * t,
            y + o,
            ring2[1] + point2[1] * t,
            point4[0] * start[0],
            start[1],
            point4[1] * start[0],
            u + distance,
            v,
          ),
          out2.vertex(
            ring2[0] + point2[0] * s,
            y + l,
            ring2[1] + point2[1] * s,
            point4[0] * end[0],
            end[1],
            point4[1] * end[0],
            u + distance,
            v + distance2,
          ),
          out2.vertex(
            ring[0] + point[0] * s,
            y + l,
            ring[1] + point[1] * s,
            point3[0] * end[0],
            end[1],
            point3[1] * end[0],
            u,
            v + distance2,
          ),
        );
        v += distance2;
      }
    }
    u += distance;
  }
  out2.shade(1);
  if (!closed && list.length > 2 && !(o < 0.1 && out.raised(y))) {
    for (const e of [0, count - 1]) {
      const point = list3[e];
      const from = list.map(([r, i]) => [outline[e][0] + point[0] * r, y + i, outline[e][1] + point[1] * r]);
      drawSolids2(out2, e ? from.reverse() : from);
    }
  }
}
export function doSolids6(tier, x, y, z, radius, height, tier2 = {}) {
  const from = (tier2.from ?? 0) * (Math.PI / 2);
  const c = tier.lod === 0 ? Math.min(16, Math.max(6, Math.round(4 + radius))) : tier.lod === 1 ? 6 : 4;
  const sin = Math.sin(from);
  const height2 = height / (1 - sin);
  const fn = (e, t = 0) => {
    const from2 = from + (Math.PI / 2 - from) * (e / c);
    return [Math.max(0, e === c ? 0 : Math.cos(from2) * (radius + t)), (Math.sin(from2) - sin) * (height2 + t)];
  };
  drawSolids3(
    tier,
    x,
    y,
    z,
    Array.from(
      {
        length: c + 1,
      },
      (_, index) => fn(index),
    ),
    tier2.sides ?? (tier2.ribs ? Math.max(tier2.ribs, tier.sides(radius)) : undefined),
  );
  if (tier2.ribs && tier.lod === 0) {
    const radius2 = Math.max(0.05, radius * 0.035);
    const radius3 = radius2 * 0.9;
    for (let i = 0; i < tier2.ribs; i++) {
      const solid = tier.at(x, y, z, -(i / tier2.ribs) * Math.PI * 2).solid();
      for (let i = 0; i + 1 < c; i++) {
        const [t, n] = fn(i);
        const [r, o] = fn(i + 1);
        const [c, l] = fn(i, radius3);
        const [f, p] = fn(i + 1, radius3);
        const m = (radius2 * (0.35 + (0.65 * t) / radius)) / 2;
        const h = (radius2 * (0.35 + (0.65 * r) / radius)) / 2;
        drawQuad(solid, [-m, l, c], [m, l, c], [h, p, f], [-h, p, f]);
        drawQuad(solid, [m, l, c], [m, n, t], [h, o, r], [h, p, f]);
        drawQuad(solid, [-m, n, t], [-m, l, c], [-h, p, f], [-h, o, r]);
      }
    }
  }
}
export function drawSolids5(out, x, y, z, width, depth, height, sides = 4) {
  if (!out.worth(width, depth, height)) {
    return;
  }
  const solid = out.solid();
  const from =
    sides === 4
      ? rectangle(width, depth, x, z)
      : Array.from(
          {
            length: sides,
          },
          (_, index) => {
            const o = ((index - 0.5) / sides) * Math.PI * 2;
            const c = 1 / Math.cos(Math.PI / sides);
            return [x + (width / 2) * Math.sin(o) * c, z + (depth / 2) * Math.cos(o) * c];
          },
        );
  from.forEach((point, index) => {
    const from2 = from[(index + 1) % from.length];
    const list = [x, y + height, z];
    drawQuad(solid, [point[0], y, point[1]], [from2[0], y, from2[1]], list, list);
  });
}
