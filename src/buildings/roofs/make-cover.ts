// @ts-nocheck
import '../../core/make/make.ts';
import { markOf } from '../../street/marks.ts';
import { tintFor } from '../../surfaces/tint-for.ts';
import { fromOf, mix } from '../styles/trims.ts';
import { areaOf, roomOf, roomOf2 } from './room.ts';
import { outlinesOf4 } from '../outlines.ts';
import { drawQuad } from '../quads.ts';

export const drawMakeCover = (out, cover, random = 0) => {
  const tint = cover.tint ?? [255, 255, 255];
  return out
    .surface(cover.surface ?? 'brick.old', cover.wear ?? 0.4, cover.gloss ?? 0)
    .tint(tint[0], tint[1], tint[2])
    .shade(1)
    .data(0, 0, 0, random);
};
const brightnessOf = (rgb) => rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11;
const makeCoverList = [
  {
    surface: 'terracotta',
    tint: [146, 112, 92],
    wear: 0.75,
  },
  {
    surface: 'terracotta',
    tint: [172, 158, 136],
    wear: 0.75,
  },
  {
    surface: 'stone.bluestone',
    wear: 0.6,
  },
  {
    surface: 'stone.limestone',
    wear: 0.7,
  },
  {
    surface: 'steel.galvanised',
    wear: 0.5,
  },
  {
    surface: 'steel.painted',
    tint: [88, 84, 78],
    wear: 0.5,
  },
  {
    surface: 'roof.silver',
    wear: 0.5,
  },
];
function makeCover(notes) {
  const random = notes.random('covering');
  const roofColour = notes.roofColour;
  const brightness = brightnessOf(roofColour);
  const mix2 = mix(roofColour, [brightness, brightness, brightness], 0.25);
  const a =
    Math.max(58, Math.min(236, brightness + (brightness - 120) * 0.06 + 6 + random.between(-7, 7))) /
    Math.max(1, brightness);
  const rgb = [Math.min(240, mix2[0] * a), Math.min(238, mix2[1] * a), Math.min(234, mix2[2] * a * 0.975)];
  const brightness2 = brightnessOf(rgb);
  const [list, list2, list3] = rgb;
  if (list2 > list + 7 && list2 > list3 + 7 && brightness2 > 45) {
    return {
      surface: 'roof.green',
      tint: tintFor('roof.green', list, list2, list3),
      wear: 0.3,
    };
  }
  const random2 = random();
  const f = notes.width * notes.depth > 700;
  let surface;
  surface =
    brightness2 < 66
      ? 'roof.tar'
      : list > list3 + 22 && brightness2 < 170
        ? random2 < 0.5
          ? 'ground.brick'
          : 'roof.gravel'
        : brightness2 < 122
          ? random2 < (f ? 0.6 : 0.25)
            ? 'roof.gravel'
            : 'roof.silver'
          : brightness2 < 176
            ? f && random2 < 0.25
              ? 'roof.gravel'
              : 'roof.silver'
            : random2 < 0.45
              ? 'roof.silver'
              : 'stucco';
  return {
    surface,
    tint: tintFor(surface, list, list2, list3),
    wear: random.between(0.15, 0.4),
  };
}
export function makeMakeCover(ctx) {
  const random = ctx.random('deck');
  const roof = ctx.roof - ctx.foot;
  const r = ctx.rings.reduce((sum, ring) => sum + areaOf(ring), 0) < 45;
  const count = ctx.levels.length - 1;
  let parapet =
    count > 7 ? random.between(0.8, 1.15) : count < 3 ? random.between(0.35, 0.7) : random.between(0.45, 0.95);
  if (ctx.crown > 1.3) {
    parapet = Math.min(ctx.crown - 0.4, parapet + 0.3);
  }
  parapet = ctx.own.parapet ?? Math.min(parapet, roof * 0.22, r ? 0.25 : 9);
  const edges = ctx.rings.map((ring, index) =>
    ctx.sides
      .filter((side) => side.ring === index)
      .sort((a, b) => a.index - b.index)
      .map((side) => {
        const wall = side.hidden < ctx.roof - 0.06;
        return {
          side,
          wall,
          thick: wall ? Math.min(r ? 0.16 : count > 7 ? 0.34 : 0.26, side.length * 0.3 + 0.08) : 0,
        };
      }),
  );
  const inner = ctx.rings.map((ring, index) =>
    roomOf(
      ring,
      edges[index].map((e) => e.thick),
    ),
  );
  return {
    y: ctx.base + ctx.roof - parapet,
    inner,
    cover: makeCover(ctx),
    parapet,
    edges,
  };
}
export function drawMakeCover2(ctx, out, tower) {
  const random = ctx.random('parapet');
  const pen = out.pen('solid');
  const a = out.lod === 0;
  const random2 = random();
  const base = ctx.base + ctx.roof;
  const [c, l] = ctx.rings[0][0];
  const side = ctx.sides.find((side) => side.main) ?? ctx.sides[0];
  const cos = Math.cos(side.yaw);
  const sin = Math.sin(side.yaw);
  const fn = (x, y, z) => pen.vertex(x, y, z, 0, 1, 0, (x - c) * cos + (z - l) * sin, (x - c) * sin - (z - l) * cos);
  drawMakeCover(pen, tower.cover, random2);
  const tint = tower.cover.tint ?? [255, 255, 255];
  const h = random.between(0.74, 0.92);
  const list = tower.inner.map((ring) =>
    roomOf(
      ring,
      ring.map(() => 1.1),
    ),
  );
  let _ = areaOf(tower.inner[0]) > (a ? 60 : 200);
  for (let i = 0; i < list.length && _; i++) {
    const inner = tower.inner[i];
    const ring = list[i];
    const area = areaOf(inner);
    const area2 = areaOf(ring);
    if (i === 0 ? area2 < area * 0.35 : Math.abs(area2) > Math.abs(area) * 6) {
      _ = false;
    }
    for (let i = 0; i < inner.length && _; i++) {
      const n = (i + 1) % inner.length;
      const i2 = inner[n][0] - inner[i][0];
      const a = inner[n][1] - inner[i][1];
      const o = ring[n][0] - ring[i][0];
      const s = ring[n][1] - ring[i][1];
      if (i2 * o + a * s < -0.01) {
        _ = false;
      }
    }
  }
  const fn2 = (point, point2, point3) =>
    Math.abs((point2[0] - point[0]) * (point3[1] - point[1]) - (point3[0] - point[0]) * (point2[1] - point[1])) / 2;
  const fn3 = (e) => {
    const list = e.flat();
    const list2 = outlinesOf4(e.map((list) => list.map((point) => [point[0], -point[1]])));
    let r = 0;
    for (let i = 0; i < list2.length; i += 3) {
      r += fn2(list[list2[i]], list[list2[i + 1]], list[list2[i + 2]]);
    }
    return r;
  };
  const fn4 = (list) => Math.abs(list.reduce((sum, ring) => sum + areaOf(ring), 0)) + 0.02;
  if (_) {
    let e = fn3(list);
    list.forEach((list, index) => {
      const inner = tower.inner[index];
      const count = inner.length;
      for (let i = 0; i < count; i++) {
        const r = (i + 1) % count;
        e += fn2(inner[i], inner[r], list[r]) + fn2(inner[i], list[r], list[i]);
      }
    });
    if (e > fn4(tower.inner)) {
      _ = false;
    }
  }
  const fn5 = (e) => {
    const t = fn3(e) > fn4(e);
    const list = e.flat().map((point) => {
      const a = t ? 1 : random.between(0.92, 1.06);
      pen.tint(tint[0] * a, tint[1] * a, tint[2] * a);
      return fn(point[0], tower.y, point[1]);
    });
    const list2 = outlinesOf4(e.map((list) => list.map((point) => [point[0], -point[1]])));
    for (let i = 0; i < list2.length; i += 3) {
      pen.triangle(list[list2[i]], list[list2[i + 1]], list[list2[i + 2]]);
    }
  };
  if (!_) {
    pen.shade(0.88);
    fn5(fn3(tower.inner) > fn4(tower.inner) ? ctx.rings : tower.inner);
    pen.shade(1);
  } else {
    fn5(list);
    for (let i = 0; i < list.length; i++) {
      const inner = tower.inner[i];
      const list2 = list[i];
      const count = inner.length;
      pen.tint(tint[0] * h, tint[1] * h, tint[2] * h).shade(0.62);
      const list3 = inner.map((point) => fn(point[0], tower.y, point[1]));
      pen.tint(tint[0], tint[1], tint[2]).shade(1);
      const list4 = list2.map((point) => fn(point[0], tower.y, point[1]));
      for (let i = 0; i < count; i++) {
        const t = (i + 1) % count;
        pen.quad(list3[i], list3[t], list4[t], list4[i]);
      }
    }
  }
  const back = ctx.back;
  const coping = ctx.own.coping ?? random.choose(makeCoverList);
  const T = random() < 0.35 && tower.cover.surface === 'roof.silver';
  const parapet = Math.min(0.3, tower.parapet * 0.5);
  const list2 = tower.edges.map((edge) =>
    edge.map((out) => (out.wall && out.side.hidden < ctx.roof - 0.8 && !(out.side.seen && ctx.cornice) ? -0.045 : 0)),
  );
  tower.edges.forEach((edge, index) => {
    const ring = ctx.rings[index];
    const inner = tower.inner[index];
    const ring2 = a ? roomOf(ring, list2[index]) : ring;
    const inner2 = a
      ? roomOf(
          ring,
          edge.map((out) => (out.wall ? out.thick + 0.03 : 0)),
        )
      : inner;
    const count = ring.length;
    for (let i = 0; i < count; i++) {
      const m = (i + 1) % count;
      const edge2 = edge[i];
      const inner3 = inner[i];
      const inner4 = inner[m];
      const inner5 = inner3[0];
      const inner6 = inner3[1];
      const inner7 = inner4[0];
      const inner8 = inner4[1];
      if (Math.hypot(inner7 - inner5, inner8 - inner6) < 0.05 && !edge2.wall) {
        continue;
      }
      if (!edge2.wall) {
        if (a) {
          const nx = -edge2.side.nx * 0.02;
          const nz = -edge2.side.nz * 0.02;
          drawMakeCover(
            pen,
            {
              surface: 'roof.tar',
              wear: 0.3,
            },
            random2,
          ).shade(0.8);
          drawQuad(
            pen,
            [inner7 + nx, tower.y, inner8 + nz],
            [inner5 + nx, tower.y, inner6 + nz],
            [inner5 + nx, tower.y + 0.28, inner6 + nz],
            [inner7 + nx, tower.y + 0.28, inner8 + nz],
          );
        }
        continue;
      }
      if (a && parapet > 0.12) {
        drawMakeCover(
          pen,
          T
            ? tower.cover
            : {
                surface: 'roof.tar',
                wear: 0.35,
              },
          random2,
        ).shade(0.72);
        drawQuad(
          pen,
          [inner7, tower.y, inner8],
          [inner5, tower.y, inner6],
          [inner5, tower.y + parapet, inner6],
          [inner7, tower.y + parapet, inner8],
        );
        drawMakeCover(pen, T ? tower.cover : back, random2).shade(0.92);
        drawQuad(
          pen,
          [inner7, tower.y + parapet, inner8],
          [inner5, tower.y + parapet, inner6],
          [inner5, base, inner6],
          [inner7, base, inner8],
        );
      } else {
        drawMakeCover(pen, T ? tower.cover : back, random2).shade(0.8);
        drawQuad(
          pen,
          [inner7, tower.y, inner8],
          [inner5, tower.y, inner6],
          [inner5, base, inner6],
          [inner7, base, inner8],
        );
      }
      const ring3 = ring2[i];
      const ring4 = ring2[m];
      const inner9 = inner2[m];
      const inner10 = inner2[i];
      const ee = list2[index][i] < 0;
      const base2 = base + (a ? 0.07 : 0.035);
      drawMakeCover(
        pen,
        edge2.side.seen && ctx.cornice
          ? {
              surface: 'steel.painted',
              tint: [104, 100, 94],
              wear: 0.7,
            }
          : coping,
        random2,
      );
      drawQuad(
        pen,
        [ring3[0], base2, ring3[1]],
        [ring4[0], base2, ring4[1]],
        [inner9[0], base2, inner9[1]],
        [inner10[0], base2, inner10[1]],
      );
      if (a) {
        drawQuad(
          pen,
          [inner9[0], base, inner9[1]],
          [inner10[0], base, inner10[1]],
          [inner10[0], base2, inner10[1]],
          [inner9[0], base2, inner9[1]],
        );
        drawQuad(
          pen,
          [ring3[0], base, ring3[1]],
          [ring4[0], base, ring4[1]],
          [ring4[0], base2, ring4[1]],
          [ring3[0], base2, ring3[1]],
        );
        pen.shade(0.55);
        if (ee) {
          drawQuad(
            pen,
            [ring[i][0], base, ring[i][1]],
            [ring[m][0], base, ring[m][1]],
            [ring4[0], base, ring4[1]],
            [ring3[0], base, ring3[1]],
          );
        }
      }
    }
  });
  pen.shade(1);
}
export function doMakeCover(buildings, sheet, tower, room) {
  if (room.area < 50 || tower.cover.surface === 'roof.green') {
    return;
  }
  const random = buildings.random('repairs');
  const out = sheet.pen('solid', {
    shadow: 'none',
  });
  const brightness = brightnessOf(fromOf(tower.cover));
  const [s, c] = buildings.rings[0][0];
  const s1 = room.s1 - room.s0;
  const t1 = room.t1 - room.t0;
  const d = 1 + random.whole(3) + (room.area > 400 ? 2 : 0);
  for (let i = 0; i < d; i++) {
    const chance = i === 0 && random.chance(0.45);
    const s1_2 = chance ? s1 * random.between(0.5, 0.92) : random.between(1.2, Math.min(7, s1 * 0.6));
    const t1_2 = chance ? t1 * random.between(0.2, 0.5) : random.between(1, Math.min(6, t1 * 0.4));
    const p = random.between(room.s0 + s1_2 / 2, Math.max(room.s0 + s1_2 / 2 + 0.01, room.s1 - s1_2 / 2));
    const m = random.between(room.t0 + t1_2 / 2, Math.max(room.t0 + t1_2 / 2 + 0.01, room.t1 - t1_2 / 2));
    const list = [
      [-1, -1],
      [0, -1],
      [1, -1],
      [1, 0],
      [1, 1],
      [0, 1],
      [-1, 1],
      [-1, 0],
    ].map(([e, t]) => room.world(p + (e * s1_2) / 2, m + (t * t1_2) / 2));
    const random2 = random();
    if (list.some((point) => roomOf2(tower.inner, point[0], point[1]) < 0.15)) {
      continue;
    }
    const cover = chance
      ? {
          ...tower.cover,
          tint: (tower.cover.tint ?? [255, 255, 255]).map((e) => e * (random2 < 0.6 ? 0.8 : 0.9)),
          wear: 0.7,
        }
      : random2 < 0.5
        ? {
            surface: 'roof.tar',
            tint: [235, 232, 228],
            wear: 0.4,
          }
        : brightness < 90
          ? {
              surface: 'roof.silver',
              tint: [190, 190, 188],
              wear: 0.6,
            }
          : {
              ...tower.cover,
              tint: (tower.cover.tint ?? [255, 255, 255]).map((e) => Math.min(255, e * 1.14)),
              wear: 0.3,
            };
    drawMakeCover(out, cover, random()).shade(0.95);
    const y = tower.y + 0.012 + i * 0.004;
    const y2 = [0, 2, 4, 6].map((e) => out.vertex(list[e][0], y, list[e][1], 0, 1, 0, list[e][0] - s, c - list[e][1]));
    out.quad(y2[0], y2[1], y2[2], y2[3]);
  }
  out.shade(1);
}
export function drawMakeCover3(ctx, out, tower, room) {
  if (out.lod > 0 || room.area < 30) {
    return;
  }
  const random = ctx.random('marks');
  const out2 = out
    .pen('decal', {
      shadow: 'none',
    })
    .surface('roof.tar', 0.1);
  const y = tower.y + 0.034;
  const fn = (e, t, n, s, c, l, point, d = 0.2) => {
    if (!room.free(t, n, s, c, 0.1)) {
      return;
    }
    out2.tint(point[0], point[1], point[2]).data(markOf(e) / 255, l, d, random());
    const f = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([e, i]) => {
      const world = room.world(t + (e * s) / 2, n + (i * c) / 2);
      return out2.vertex(world[0], y, world[1], 0, 1, 0, (e + 1) / 2, (i + 1) / 2);
    });
    out2.quad(f[0], f[1], f[2], f[3]);
  };
  const fn2 = () => [random.between(room.s0, room.s1), random.between(room.t0, room.t1)];
  const l = [44, 43, 43];
  const u = [168, 170, 170];
  const d = brightnessOf(fromOf(tower.cover)) > 95;
  if (tower.cover.surface === 'roof.tar' || tower.cover.surface === 'roof.silver') {
    for (let t0 = room.t0 + 1; t0 < room.t1 && room.t1 - room.t0 < 45; t0 += 0.98) {
      const s0 = room.s0 + 0.4;
      const s1 = room.s1 - 0.4;
      if (s1 - s0 < 2 || s1 - s0 > 40) {
        break;
      }
      let s0_2 = s0;
      while (s0_2 < s1) {
        const s1_2 = Math.min(s1, s0_2 + random.between(3, 8));
        fn(
          'plain',
          (s0_2 + s1_2) / 2,
          t0 + random.between(-0.03, 0.03),
          s1_2 - s0_2,
          0.05,
          d ? 0.35 : 0.5,
          d ? [92, 92, 92] : [30, 30, 30],
          0.4,
        );
        s0_2 = s1_2;
      }
    }
  }
  for (let e = Math.min(7, Math.floor(room.area / 45) + random.whole(3)); e > 0; e--) {
    const [e, t] = fn2();
    fn(
      'plain',
      e,
      t,
      random.between(0.5, 2.8),
      random.between(0.4, 1.6),
      random.between(0.4, 0.85),
      d ? l : random.chance(0.5) ? u : [30, 29, 29],
      0.1,
    );
  }
  for (let e = Math.min(5, 1 + Math.floor(room.area / 70)); e > 0; e--) {
    const [e, t] = fn2();
    const n = random.between(1.5, 4);
    fn(
      random.chance(0.5) ? 'stain' : 'puddle',
      e,
      t,
      n,
      n * random.between(0.6, 1.1),
      random.between(0.25, 0.6),
      [60, 56, 50],
      0.6,
    );
  }
}
