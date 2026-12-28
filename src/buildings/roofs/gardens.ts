// @ts-nocheck
import { Material, RoofShape } from '../../world/schema.ts';
import { makeOut } from '../../core/make/make.ts';
import { tintFor } from '../../surfaces/tint-for.ts';
import { drawMakeCover } from './make-cover.ts';
import { drawBulkheads3 } from './bulkheads.ts';
import { roomOf } from './room.ts';
import { outlinesOf4 } from '../outlines.ts';
import { drawQuad } from '../quads.ts';

const gardensOf = (point, x, z) => point[0] * x + point[1] * z + point[2];
const listGardens = (cx, cz, ux, uz, b, a, o = 0) => [-ux * a, -uz * a, (b + cx * ux + cz * uz) * a + o];
export const gardensOf2 = (ctx) =>
  ctx.rings.length === 1 &&
  ((ctx.roofShape !== RoofShape.Flat && ctx.rise > 0.4) ||
    Number(ctx.settings.dormers ?? 0) > 0 ||
    ctx.settings.mansard === true);
function gardensOf3(buildings) {
  const [list, list2, list3] = buildings.roofColour;
  const a = list * 0.3 + list2 * 0.59 + list3 * 0.11;
  const s = buildings.roof > 45;
  return list2 > list + 8 && list2 >= list3
    ? {
        surface: 'copper.green',
        tint: tintFor('copper.green', list, list2, list3),
        wear: 0.4,
      }
    : buildings.tile.data.t.buildings.wall[buildings.i] === Material.Glass
      ? {
          surface: 'glass.dark',
          tint: [255, 255, 255],
          wear: 0.1,
        }
      : s
        ? {
            surface: 'zinc',
            tint: tintFor('zinc', list, list2, list3),
            wear: 0.4,
          }
        : list > list3 + 34
          ? {
              surface: 'roof.tile',
              tint: tintFor('roof.tile', list, list2, list3),
              wear: 0.5,
            }
          : buildings.roofShape === RoofShape.Mansard || buildings.year < 1890
            ? {
                surface: 'roof.slate',
                tint: tintFor('roof.slate', list, list2, list3),
                wear: 0.4,
              }
            : a > 130
              ? {
                  surface: 'zinc',
                  tint: tintFor('zinc', list, list2, list3),
                  wear: 0.5,
                }
              : {
                  surface: 'roof.shingle',
                  tint: tintFor('roof.shingle', list, list2, list3),
                  wear: 0.5,
                };
}
function gardensOf4(ring) {
  let t = {
    cx: 0,
    cz: 0,
    ux: 1,
    uz: 0,
    a: 1,
    b: 1,
  };
  let n = Infinity;
  for (let i = 0; i < ring.length; i++) {
    const ring2 = ring[i];
    const ring3 = ring[(i + 1) % ring.length];
    const distance = Math.hypot(ring3[0] - ring2[0], ring3[1] - ring2[1]);
    if (distance < 0.5) {
      continue;
    }
    const ux = (ring3[0] - ring2[0]) / distance;
    const uz = (ring3[1] - ring2[1]) / distance;
    let l = Infinity;
    let u = -1 / 0;
    let d = Infinity;
    let f = -1 / 0;
    for (const [t, n] of ring) {
      const e = t * ux + n * uz;
      const r = n * ux - t * uz;
      l = Math.min(l, e);
      u = Math.max(u, e);
      d = Math.min(d, r);
      f = Math.max(f, r);
    }
    const p = (u - l) * (f - d);
    if (p >= n - 0.000001) {
      continue;
    }
    n = p;
    const m = (l + u) / 2;
    const h = (d + f) / 2;
    const g = u - l >= f - d;
    const cx = m * ux - h * uz;
    const cz = m * uz + h * ux;
    t = g
      ? {
          cx,
          cz,
          ux,
          uz,
          a: (u - l) / 2,
          b: (f - d) / 2,
        }
      : {
          cx,
          cz,
          ux: -uz,
          uz: ux,
          a: (f - d) / 2,
          b: (u - l) / 2,
        };
  }
  return t;
}
function doGardens(buildings, sheet, list, cover, back = buildings.wall) {
  const pen = sheet.pen('solid');
  const base = buildings.base + buildings.roof;
  const rings = buildings.rings;
  const rings2 = rings.flat();
  const list2 = outlinesOf4(rings.map((ring) => ring.map((point) => [point[0], -point[1]])));
  drawMakeCover(pen, cover, buildings.random('cover')());
  for (const point of list) {
    const distance = Math.hypot(point[0], 1, point[1]);
    const point2 = [-point[0] / distance, 1 / distance, -point[1] / distance];
    const distance2 = Math.hypot(point[0], point[1]) || 1;
    const s = point[1] / distance2;
    const u = -point[0] / distance2;
    const d = distance2 < 0.000001;
    for (let i = 0; i < list2.length; i += 3) {
      let list3 = [rings2[list2[i]], rings2[list2[i + 1]], rings2[list2[i + 2]]];
      for (const t of list) {
        if (t !== point && list3.length > 2) {
          list3 = gardensOf5(
            list3,
            (x, z) =>
              gardensOf(t, x, z) - gardensOf(point, x, z) + (list.indexOf(t) > list.indexOf(point) ? 1e-7 : -1e-7),
          );
        }
      }
      if (list3.length < 3) {
        continue;
      }
      const list4 = list3.map(([x, z]) =>
        pen.vertex(
          x,
          base + gardensOf(point, x, z),
          z,
          point2[0],
          point2[1],
          point2[2],
          d ? x - rings2[0][0] : (x - rings2[0][0]) * s + (z - rings2[0][1]) * u,
          d ? rings2[0][1] - z : (gardensOf(point, x, z) * distance) / distance2,
        ),
      );
      for (let i = 1; i + 1 < list4.length; i++) {
        pen.triangle(list4[0], list4[i], list4[i + 1]);
      }
    }
  }
  const fn = (x, z) => Math.min(...list.map((n) => gardensOf(n, x, z)));
  drawMakeCover(pen, back);
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const ring2 = ring[i];
      const ring3 = ring[(i + 1) % ring.length];
      const changed = [0, 1];
      const point = [ring3[0] - ring2[0], ring3[1] - ring2[1]];
      for (let i = 0; i < list.length; i++) {
        for (let t = i + 1; t < list.length; t++) {
          const a = gardensOf(list[i], ring2[0], ring2[1]) - gardensOf(list[t], ring2[0], ring2[1]);
          const o = gardensOf(list[i], ring3[0], ring3[1]) - gardensOf(list[t], ring3[0], ring3[1]);
          if (a * o < 0) {
            changed.push(a / (a - o));
          }
        }
      }
      changed.sort((a, b) => a - b);
      for (let i = 0; i + 1 < changed.length; i++) {
        if (changed[i + 1] - changed[i] < 0.0001) {
          continue;
        }
        const point2 = [ring2[0] + point[0] * changed[i], ring2[1] + point[1] * changed[i]];
        const point3 = [ring2[0] + point[0] * changed[i + 1], ring2[1] + point[1] * changed[i + 1]];
        const i2 = Math.max(0, fn(point2[0], point2[1]));
        const l = Math.max(0, fn(point3[0], point3[1]));
        if (!(i2 < 0.02 && l < 0.02)) {
          drawQuad(
            pen,
            [point2[0], base, point2[1]],
            [point3[0], base, point3[1]],
            [point3[0], base + Math.max(l, 0.00001), point3[1]],
            [point2[0], base + Math.max(i2, 0.00001), point2[1]],
          );
        }
      }
    }
  }
}
function gardensOf5(list, fn) {
  const list2 = [];
  for (let i = 0; i < list.length; i++) {
    const point = list[i];
    const point2 = list[(i + 1) % list.length];
    const o = fn(point[0], point[1]);
    const s = fn(point2[0], point2[1]);
    if (o >= 0) {
      list2.push(point);
    }
    if (o * s < 0) {
      const e = o / (o - s);
      list2.push([point[0] + (point2[0] - point[0]) * e, point[1] + (point2[1] - point[1]) * e]);
    }
  }
  return list2;
}
export function doGardens2(buildings, sheet) {
  const ring = buildings.rings[0];
  const cover = gardensOf3(buildings);
  const side = gardensOf4(ring);
  const uz = -side.uz;
  const ux = side.ux;
  const c = buildings.roofShape === RoofShape.Flat || buildings.rise <= 0.4;
  if (buildings.settings.mansard === true || (!c && buildings.roofShape === RoofShape.Mansard)) {
    doGardens3(buildings, sheet, cover, c ? Number(buildings.settings.rise ?? 3.3) : buildings.rise, side.b);
    return;
  }
  if (c || Number(buildings.settings.dormers ?? 0) > 0) {
    const side = buildings.sides.find((side) => side.main) ?? buildings.sides[0];
    let a = Infinity;
    let o = -1 / 0;
    for (const [e, t] of ring) {
      const n = e * side.nx + t * side.nz;
      a = Math.min(a, n);
      o = Math.max(o, n);
    }
    const s = (o - a) / 2;
    const l = (a + o) / 2;
    const rise = c ? Number(buildings.settings.rise ?? Math.min(4.2, s * 0.62)) : buildings.rise;
    const rise2 = rise / s;
    const cover2 = c
      ? {
          surface: buildings.random('slate')() < 0.6 ? 'roof.slate' : 'roof.shingle',
          wear: 0.5,
        }
      : cover;
    doGardens(
      buildings,
      sheet,
      [
        [-side.nx * rise2, -side.nz * rise2, (s + l) * rise2],
        [side.nx * rise2, side.nz * rise2, (s - l) * rise2],
      ],
      cover2,
      buildings.back,
    );
    doGardens4(
      buildings,
      sheet,
      side,
      Number(buildings.settings.dormers ?? 0),
      rise2,
      0.55,
      Math.min(1.75, rise * 0.55),
      cover2,
    );
    const random = buildings.random('flues');
    for (const side2 of buildings.sides) {
      if (
        !side2.seen &&
        side2.ring === 0 &&
        side2.length > 5 &&
        Math.abs(side2.nx * side.nx + side2.nz * side.nz) < 0.3 &&
        random.chance(0.75)
      ) {
        drawBulkheads3(
          makeOut(sheet, random, {
            x: (side2.a[0] + side2.b[0]) / 2 - side2.nx * 0.32,
            y: buildings.base + buildings.roof,
            z: (side2.a[1] + side2.b[1]) / 2 - side2.nz * 0.32,
            yaw: side2.yaw,
          }),
          {
            x: 0,
            z: 0,
            up: 0,
            turn: 0,
            w: random.between(1, 1.7),
            d: 0.55,
            h: rise + random.between(0.5, 1),
            pots: random.whole(4),
            wall: buildings.back,
          },
        );
      }
    }
    return;
  }
  const rise = buildings.rise;
  const fn = (e, t) => [
    listGardens(side.cx, side.cz, uz, ux, side.b, t),
    listGardens(side.cx, side.cz, -uz, -ux, side.b, t),
    listGardens(side.cx, side.cz, side.ux, side.uz, side.a, e),
    listGardens(side.cx, side.cz, -side.ux, -side.uz, side.a, e),
  ];
  switch (buildings.roofShape) {
    case RoofShape.Gabled:
      doGardens(buildings, sheet, fn(0, rise / side.b).slice(0, 2), cover);
      return;
    case RoofShape.Hipped:
      doGardens(buildings, sheet, fn(rise / side.b, rise / side.b), cover);
      return;
    case RoofShape.Skillion: {
      const i = ((buildings.roofDir ? buildings.roofDir - 1 : 0) / 255) * Math.PI * 2;
      const sin = buildings.roofDir ? Math.sin(i) : uz;
      const cos = buildings.roofDir ? -Math.cos(i) : ux;
      let u = Infinity;
      let d = -1 / 0;
      for (const [e, t] of ring) {
        const n = e * sin + t * cos;
        u = Math.min(u, n);
        d = Math.max(d, n);
      }
      const rise2 = rise / Math.max(0.5, d - u);
      doGardens(buildings, sheet, [[-sin * rise2, -cos * rise2, d * rise2]], cover);
      return;
    }
    case RoofShape.Round: {
      const n = sheet.lod === 0 ? 10 : 6;
      const list = [];
      for (let i = 0; i < n; i++) {
        const t = (i / n) * Math.PI;
        const r = ((i + 1) / n) * Math.PI;
        const cos = Math.cos(t) * side.b;
        const cos2 = Math.cos(r) * side.b;
        const sin = Math.sin(t) * rise;
        const f = (Math.sin(r) * rise - sin) / (cos2 - cos);
        list.push([uz * f, ux * f, sin - f * (cos + side.cx * uz + side.cz * ux)]);
      }
      doGardens(buildings, sheet, list, cover);
      return;
    }
    case RoofShape.Pyramid:
      if (ring.length <= 5) {
        doGardens(buildings, sheet, fn(rise / side.a, rise / side.b), cover);
        return;
      }
      doGardens5(buildings, sheet, cover, [
        [0, 0],
        [1, 1],
      ]);
      return;
    case RoofShape.Dome: {
      const n = sheet.lod === 0 ? 9 : 5;
      doGardens5(
        buildings,
        sheet,
        cover,
        Array.from(
          {
            length: n + 1,
          },
          (_, index) => {
            const r = ((index / n) * Math.PI) / 2;
            return [1 - Math.cos(r), Math.sin(r)];
          },
        ),
        true,
      );
      return;
    }
  }
}
function doGardens3(buildings, sheet, cover, rise, b) {
  const pen = sheet.pen('solid');
  const ring = buildings.rings[0];
  const y = buildings.base + buildings.roof;
  const rise2 = Math.min(rise * 0.34, b * 0.45);
  const sides = buildings.sides.filter((side) => side.ring === 0).sort((a, b) => a.index - b.index);
  const list = roomOf(
    ring,
    sides.map((side) => (side.hidden > buildings.roof ? 0 : side.seen ? rise2 : 0.02)),
  );
  for (let i = 0; i < ring.length; i++) {
    const i2 = (i + 1) % ring.length;
    drawMakeCover(pen, sides[i]?.seen ? cover : buildings.back);
    drawQuad(
      pen,
      [ring[i][0], y, ring[i][1]],
      [ring[i2][0], y, ring[i2][1]],
      [list[i2][0], y + rise, list[i2][1]],
      [list[i][0], y + rise, list[i][1]],
    );
  }
  drawMakeCover(pen, {
    surface: 'roof.tar',
    wear: 0.5,
  });
  const list2 = list.map((point) =>
    pen.vertex(point[0], y + rise, point[1], 0, 1, 0, point[0] - ring[0][0], ring[0][1] - point[1]),
  );
  const list3 = outlinesOf4([list.map((point) => [point[0], -point[1]])]);
  for (let i = 0; i < list3.length; i += 3) {
    pen.triangle(list2[list3[i]], list2[list3[i + 1]], list2[list3[i + 2]]);
  }
  for (const side of sides) {
    if (side.seen && side.length > 3) {
      doGardens4(
        buildings,
        sheet,
        side,
        Number(buildings.settings.dormers ?? 0) || Math.max(1, Math.round((side.length - 1) / 2.7)),
        rise / rise2,
        0.16,
        Math.min(2, rise * 0.62),
        cover,
      );
      makeOut(
        sheet,
        buildings.random('curb'),
        {
          x: side.a[0],
          y,
          z: side.a[1],
          yaw: side.yaw,
        },
        {
          surface: cover.surface === 'copper.green' ? 'copper.green' : 'steel.painted',
          tint: cover.surface === 'copper.green' ? [255, 255, 255] : [92, 96, 96],
          wear: 0.6,
        },
      ).box(
        side.length / 2,
        rise - 0.1,
        -rise2,
        side.length - (side.left.turn > 0 ? rise2 : 0) - (side.right.turn > 0 ? rise2 : 0) + 0.2,
        0.2,
        0.24,
        ['back', 'bottom', 'left', 'right'],
      );
    }
  }
}
function doGardens4(buildings, sheet, side, r, rise, y, o, cover) {
  if (r < 1 || o < 0.9 || sheet.lod === 2) {
    return;
  }
  const random = buildings.random('dormers' + side.index);
  const l = Math.min(1.35, (side.length / r) * 0.55);
  const u = l / 2;
  const chance = random.chance(0.3);
  const frame = {
    surface: 'wood.painted',
    tint: random.chance(0.6) ? [206, 200, 186] : [66, 70, 66],
    wear: 0.5,
  };
  const edge = makeOut(
    sheet,
    random,
    {
      x: side.a[0],
      y: buildings.base + buildings.roof,
      z: side.a[1],
      yaw: side.yaw,
    },
    frame,
  );
  for (let i = 0; i < r; i++) {
    const z = -y / rise + 0.04;
    const m = (o + l * 0.42) / rise + 0.1;
    const out = edge.at(((i + 0.5) / r) * side.length, y, z);
    out.wall(
      -u,
      u,
      0,
      o,
      [
        {
          x: -u + 0.16,
          y: 0.12,
          w: l - 0.32,
          h: o - 0.26,
          fill: 'sash',
          depth: 0.08,
          sill: false,
          panes: [2, 1],
          head: chance ? 'segment' : 'flat',
          frame,
        },
      ],
      {
        thick: 0.1,
      },
    );
    const out2 = out.use(cover);
    const _ = -o / rise;
    const v = u + 0.09;
    const y2 = o + l * 0.36;
    const b = o - 0.02;
    const x = 0.12;
    out2.face([
      [u, 0, 0],
      [u, o, _],
      [u, o, 0],
    ]);
    out2.face([
      [-u, 0, 0],
      [-u, o, 0],
      [-u, o, _],
    ]);
    out2.face([
      [-v, b, x],
      [0, y2, x],
      [0, y2, -m],
      [-v, b, -m],
    ]);
    out2.face([
      [0, y2, x],
      [v, b, x],
      [v, b, -m],
      [0, y2, -m],
    ]);
    out.face([
      [-v, b, 0.09999999999999999],
      [v, b, 0.09999999999999999],
      [0, y2, 0.09999999999999999],
    ]);
    if (sheet.lod === 0) {
      out.box(0, -0.07, 0.05, l + 0.14, 0.09, 0.14, ['back']);
      out
        .use({
          tint: [150, 146, 136],
        })
        .face([
          [-v, b, 0.09999999999999999],
          [0, y2, 0.09999999999999999],
          [v, b, 0.09999999999999999],
        ]);
    }
  }
}
function doGardens5(buildings, sheet, cover, from, i = false) {
  const out = drawMakeCover(sheet.pen('solid'), cover);
  const ring = buildings.rings[0];
  const count = ring.length;
  const base = buildings.base + buildings.roof;
  let l = 0;
  let u = 0;
  for (const point of ring) {
    l += point[0] / count;
    u += point[1] / count;
  }
  const fn = (t, point) => {
    const ring2 = ring[t % count];
    return [
      ring2[0] + (l - ring2[0]) * point[0],
      base + buildings.rise * point[1],
      ring2[1] + (u - ring2[1]) * point[0],
    ];
  };
  let f = 0;
  for (let i2 = 0; i2 < count; i2++) {
    const ring2 = ring[i2];
    const ring3 = ring[(i2 + 1) % count];
    const distance = Math.hypot(ring3[0] - ring2[0], ring3[1] - ring2[1]);
    for (let i3 = 0; i3 + 1 < from.length; i3++) {
      const from2 = from[i3];
      const from3 = from[i3 + 1];
      if (!i) {
        drawQuad(out, fn(i2, from2), fn(i2 + 1, from2), fn(i2 + 1, from3), fn(i2, from3));
        continue;
      }
      const fn2 = (t, point, r) => {
        const point2 = fn(t, point);
        const distance = Math.hypot(point2[0] - l, point2[2] - u);
        const distance2 = Math.hypot(ring[t % count][0] - l, ring[t % count][1] - u) || 1;
        const p = (1 - point[0]) / distance2;
        const m = point[1] / buildings.rise;
        const distance3 = Math.hypot(p, m) || 1;
        const point3 = distance > 0.0001 ? [(point2[0] - l) / distance, (point2[2] - u) / distance] : [0, 0];
        return out.vertex(
          point2[0],
          point2[1],
          point2[2],
          (point3[0] * p) / distance3,
          m / distance3,
          (point3[1] * p) / distance3,
          r * (1 - point[0] * 0.5),
          point[1] * (buildings.rise + distance2) * 0.7,
        );
      };
      const a = fn2(i2, from2, f);
      const b = fn2(i2 + 1, from2, f + distance);
      const c = fn2(i2 + 1, from3, f + distance);
      if (from3[0] > 0.999) {
        out.triangle(a, b, c);
      } else {
        out.quad(a, b, c, fn2(i2, from3, f));
      }
    }
    f += distance;
  }
}
