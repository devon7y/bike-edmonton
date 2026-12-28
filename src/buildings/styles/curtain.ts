// @ts-nocheck
import { setPaneSurface } from '../../surfaces/glass/panes.ts';
import { drawIronwork6 } from './ironwork.ts';
import { listPaneCodes2 } from '../../surfaces/glass/pane-codes.ts';
import { drawQuad, wallQuad } from '../quads.ts';

const curtainOf = (lod, at, n) => (lod === 0 ? at : at <= 0 ? 0 : 0.02 * n);
const pattern = /^(stone|panel|concrete|terracotta)/;
export function doCurtain(room, t, list, skin, movers = {}) {
  const { k: out, length } = room;
  const lod = out.lod;
  const count = list.length - 1;
  if (length < 0.06 || count < 1) {
    return;
  }
  if (
    length < 2.6 &&
    skin.corner > 0.25 &&
    (skin.pier || (skin.band && skin.band.look !== 'glass' && skin.band.at <= 0))
  ) {
    wallQuad(out.use(skin.end).pen('solid'), 0, length, list[0], list[count], 0, room.u, list[0]);
    return;
  }
  const roof = list[count];
  const random = out.random;
  const fn = (t) => [t * room.t0, length - t * room.t1];
  const gd = curtainOf(lod, skin.glass.at, 3);
  const bd = skin.band ? curtainOf(lod, skin.band.at, 2) : gd;
  const m = skin.pier ? curtainOf(lod, skin.pier.at, 1) : 0;
  const end0 = room.sharp0 ? Math.min(skin.corner, length * 0.25) : 0;
  const end1 = room.sharp1 ? Math.min(skin.corner, length * 0.25) : 0;
  const _ = length - end0 - end1;
  const bays = Math.max(1, Math.round(_ / skin.bay));
  const bw = _ / bays;
  const panes = Math.max(1, Math.round((skin.panes * bw) / skin.bay));
  const near = movers.near ?? 36;
  const band = skin.band;
  const belt = skin.belt;
  const bandAt = (e) => {
    if (!band) {
      return [list[e], list[e], false];
    }
    const t = !!belt && e > 0 && e % belt.every === 0;
    const h = t ? belt.h : band.h;
    const i = e === 0 ? 0 : h * (band.below / band.h);
    return [list[e] - i, list[e] + h - i, t];
  };
  const [T, E] = fn(gd);
  const rooms = skin.glass.rooms ?? 4.5;
  const O = Math.max(1, Math.round((lod === 0 ? rooms : Math.min(24, Math.max(11, length / 4))) / bw));
  const blinds = skin.glass.blinds ?? 0.3;
  const list2 = [
    {
      ...skin.glass,
      blinds: 0,
    },
    {
      ...skin.glass,
      blinds: 0.42,
    },
    {
      ...skin.glass,
      blinds: 6,
    },
  ];
  for (let i = 0; i < count; i++) {
    const [, t] = bandAt(i);
    const band2 = i + 1 < count ? bandAt(i + 1)[0] : roof;
    if (band2 - t < 0.05) {
      continue;
    }
    const i2 = lod === 0 && skin.glass.at - (band?.at ?? 0) > 0.02 ? 0.04 : 0;
    for (let i = 0; i < bays; i += O) {
      const x0 = i === 0 ? T : end0 + i * bw;
      const x1 = i + O >= bays ? E : end0 + (i + O) * bw;
      const pen = drawCurtain3(out, list2[random() < blinds * 0.5 ? 2 : +(random() < blinds * 1.6)], random());
      const [c, l] = listPaneCodes2(bw / panes, band2 - t);
      wallQuad(pen, x0, x1, t - i2, band2 + i2, -gd, c + (i === 0 ? x0 - end0 : 0), l - i2);
    }
  }
  if (band) {
    const i = bd < 0.004;
    const end0_2 = i ? end0 : bd * room.t0;
    const x1 = i ? length - end1 : length - bd * room.t1;
    const m = band.look !== 'glass';
    const pen = m
      ? out.use(band.look).pen('solid')
      : drawCurtain4(out, band.tint ?? skin.glass.tint ?? [90, 100, 108], skin.glass.gloss);
    const pen2 = belt ? out.use(belt.look).pen('solid') : pen;
    const gd2 = gd - bd;
    for (let i = 0; i < count; i++) {
      const [foot, head, a] = bandAt(i);
      const pen3 = a ? pen2 : pen;
      const bd2 = a ? 0.012 : -bd;
      if (head - foot < 0.02) {
        continue;
      }
      const [x0, x1_2] = a ? fn(-bd2) : [end0_2, x1];
      wallQuad(pen3, x0, x1_2, foot, head, bd2, room.u + x0, foot);
      if (!(lod > 0 || !(m || a) || (gd2 < 0.02 && !a))) {
        pen3.shade(1);
        drawQuad(pen3, [x0, head, bd2], [x1_2, head, bd2], [E, head, -gd], [T, head, -gd]);
        if (foot > list[0]) {
          pen3.shade(0.55);
          drawQuad(pen3, [T, foot, -gd], [E, foot, -gd], [x1_2, foot, bd2], [x0, foot, bd2]);
        }
        pen3.shade(1);
      }
    }
    if (band.sill && lod === 0) {
      const pen = out.pen('solid', {
        shadow: 'near',
      });
      for (let i = 0; i < count; i++) {
        const [, low] = bandAt(i);
        if (low < t + near) {
          doCurtain5(pen, end0_2, x1, low, low + 0.06, -gd, -bd + band.sill);
        }
      }
    }
  }
  if (skin.patches) {
    doCurtain3(room, list, skin, {
      gd,
      bd,
      end0,
      bw,
      bays,
      panes,
      bandAt,
    });
  }
  const gd2 = Math.max(gd, bd);
  if (skin.pier) {
    const pier = skin.pier;
    const pen = out.use(pier.look).pen('solid');
    const fn = (x0, x1, a, o) =>
      drawCurtain2(pen, x0, x1, list[0], roof, -m, -gd2, lod === 0 && a, lod === 0 && o, room.u);
    for (let n = end0 > 0 || !room.sharp0 ? 0 : 1; n <= (end1 > 0 ? bays : (room.sharp1, bays - 1)); n++) {
      const wide = pier.nth && n % pier.nth === 0 ? (pier.wide ?? pier.w) : pier.w;
      const end0_2 = end0 + n * bw;
      fn(Math.max(m * room.t0, end0_2 - wide / 2), Math.min(length - m * room.t1, end0_2 + wide / 2), true, true);
    }
  }
  if (end0 > 0 || end1 > 0) {
    const pen = out.use(skin.end).pen('solid');
    const i = skin.pier ? skin.pier.w / 2 : 0;
    if (end0 > i) {
      drawCurtain2(pen, 0, end0 - i, list[0], roof, 0, -gd2, false, lod === 0 && !i, room.u);
    }
    if (end1 > i) {
      drawCurtain2(pen, length - end1 + i, length, list[0], roof, 0, -gd2, lod === 0 && !i, false, room.u);
    }
  }
  const bar = skin.bar;
  if (bar && (lod === 0 || (lod === 1 && bar.strong))) {
    const pen = out.use(bar.look).pen('solid', {
      shadow: bar.out > 0.2 ? 'all' : 'near',
    });
    const panes2 = bar.all ? 1 : panes;
    const w = lod === 0 ? bar.w : Math.max(0.14, bar.w);
    const gd2 = -gd + bar.out;
    const panes3 = lod === 0 ? panes2 : panes2 * Math.max(1, Math.round(2.8 / ((bw / panes) * panes2)));
    for (let i = 0; i <= bays * panes; i += panes3) {
      const sharp0 = i === 0 ? room.sharp0 : i === bays * panes;
      if ((skin.pier && i % panes === 0) || (sharp0 && (i === 0 ? end0 > 0 : end1 > 0 || !room.sharp1))) {
        continue;
      }
      const d = Math.min(length - w / 2 + gd2 * room.t1, Math.max(w / 2 - gd2 * room.t0, end0 + (i * bw) / panes));
      drawCurtain2(pen, d - w / 2, d + w / 2, list[0], roof, gd2, -gd, lod === 0, lod === 0, room.u);
    }
  }
  const rail = skin.rail;
  if (rail && (lod === 0 || (lod === 1 && rail.h >= 0.2))) {
    const pen = out.use(rail.look).pen('solid', {
      shadow: rail.out > 0.2 ? 'all' : 'near',
    });
    const gd2 = -gd + (lod === 0 ? rail.out : Math.min(rail.out, 0.05));
    const [x0, x1] = fn(-gd2);
    for (let i = 0; i <= count; i++) {
      const low = Math.max(list[0] + rail.h / 2, Math.min(roof - rail.h / 2, list[i] + (rail.at ?? 0)));
      if (lod === 0) {
        doCurtain5(pen, x0, x1, low - rail.h / 2, low + rail.h / 2, -gd, gd2);
      } else {
        wallQuad(pen, x0, x1, low - rail.h / 2, low + rail.h / 2, gd2, room.u, low);
      }
    }
  }
  if (lod === 0 && list[0] < t + near) {
    doCurtain2(
      room,
      list,
      skin,
      {
        gd,
        bd,
        end0,
        end1,
        bw,
        bays,
        panes,
        bandAt,
      },
      m,
      t + near,
    );
  }
  if (skin.balcony && lod < 2 && !movers.quiet) {
    doCurtain4(room, list, skin, end0, bw, bays);
  }
}
function doCurtain2(room, list, skin, r, i, a) {
  const { k, length } = room;
  const { gd, bd, end0, bw, bays } = r;
  const count = list.length - 1;
  const end1 = r.end1 ?? 0;
  let h = 1;
  while (h < count && list[h] < a) {
    h++;
  }
  const foot = list[0];
  const head = list[h];
  if (skin.pier && gd - Math.max(bd, i) > 0.05) {
    const pen = k
      .use(
        skin.bar?.look ?? {
          surface: 'panel.metal',
          tint: [58, 58, 58],
          wear: 0.2,
        },
      )
      .pen('solid', {
        shadow: 'none',
      });
    const z = -gd + 0.04;
    const a = 0.055;
    const fn = (e) => (skin.pier.nth && e % skin.pier.nth === 0 ? (skin.pier.wide ?? skin.pier.w) : skin.pier.w) / 2;
    for (let i = 0; i < bays; i++) {
      const x0 = end0 + i * bw + (i || !end0 ? fn(i) : skin.pier.w / 2);
      const x1 = end0 + (i + 1) * bw - (i + 1 < bays || !end1 ? fn(i + 1) : skin.pier.w / 2);
      if (!(x1 - x0 < 0.3)) {
        wallQuad(pen, x0, x0 + a, foot, head, z);
        wallQuad(pen, x1 - a, x1, foot, head, z);
      }
    }
    for (let i = 0; i < h; i++) {
      const bandAt = r.bandAt(i)[1];
      const head = i + 1 < count ? r.bandAt(i + 1)[0] : list[count];
      wallQuad(pen, end0, length - end1, bandAt, bandAt + a, z - 0.003);
      wallQuad(pen, end0, length - end1, head - a, head, z - 0.003);
    }
  }
  const fn = (out) => {
    const tint = out.tint ?? [255, 255, 255];
    return k
      .use({
        ...out,
        tint: [tint[0] * 0.42, tint[1] * 0.42, tint[2] * 0.42],
      })
      .pen('solid', {
        shadow: 'none',
      });
  };
  const y = 0.009;
  const b = 0.005;
  const band = skin.band;
  if (band && band.look !== 'glass' && pattern.test(band.look.surface ?? '')) {
    const pen = fn(band.look);
    const t = bw > 2.3 ? 2 : 1;
    for (let i = 0; i < h; i++) {
      const [x, y2, z] = r.bandAt(i);
      if (!(z || y2 - x < 0.2)) {
        for (let i = 0; i <= bays * t; i++) {
          const end0_2 = end0 + (i * bw) / t;
          if (!(skin.pier && i % t === 0)) {
            if (end0_2 > 0.05 && end0_2 < length - 0.05) {
              wallQuad(pen, end0_2 - y, end0_2 + y, x, y2, -bd + b);
            }
          }
        }
      }
    }
  }
  const fn2 = (out, x0, x1, i) => {
    if (!pattern.test(out.surface ?? '') || x1 - x0 < 0.1) {
      return;
    }
    const pen = fn(out);
    for (let i2 = 0; i2 < h; i2++) {
      for (const o of [r.bandAt(i2)[0], r.bandAt(i2)[1]]) {
        if (o > foot + 0.05 && o < head) {
          wallQuad(pen, x0, x1, o - y, o + y, i + b);
        }
      }
    }
  };
  if (skin.pier) {
    for (let e = +!end0; e <= (end1 ? bays : bays - 1); e++) {
      const wide = (skin.pier.nth && e % skin.pier.nth === 0 ? (skin.pier.wide ?? skin.pier.w) : skin.pier.w) / 2;
      const end0_2 = end0 + e * bw;
      fn2(skin.pier.look, Math.max(0, end0_2 - wide), Math.min(length, end0_2 + wide), -i);
    }
  }
  const C = skin.pier ? skin.pier.w / 2 : 0;
  if (end0 > C + 0.1) {
    fn2(skin.end, 0, end0 - C, 0);
  }
  if (end1 > C + 0.1) {
    fn2(skin.end, length - end1 + C, length, 0);
  }
}
function doCurtain3(room, list, skin, r) {
  const { k: out } = room;
  const patches = skin.patches;
  const pen = out.use(patches.look).pen('solid');
  const bw = r.bw / r.panes;
  const bays = r.bays * r.panes;
  const gd = -r.gd + 0.03;
  for (let i = 0; i + 1 < list.length; i += patches.group) {
    const bandAt = r.bandAt(i)[1];
    const d = Math.min(list.length - 1, i + patches.group);
    const head = d < list.length - 1 ? r.bandAt(d)[0] : list[d];
    const p = Math.floor(list[i] * 7.3 + room.u) % 3;
    for (let i2 = 0; i2 < bays; i2++) {
      if (!(((i2 * 7 + p * 5 + (i / patches.group) * 3) % 11) / 11 >= patches.share)) {
        wallQuad(
          pen,
          r.end0 + i2 * bw,
          r.end0 + (i2 + 1) * bw,
          bandAt,
          head,
          out.lod === 0 ? gd : -r.gd + 0.012,
          room.u + i2 * bw,
          bandAt,
        );
      }
    }
  }
}
function doCurtain4(room, list, floor, end0, bw, bays) {
  const { k: out } = room;
  const balcony = floor.balcony;
  const bays2 = Math.min(bays - 1, Math.floor(balcony.every / 2));
  for (let bays3 = bays2; bays3 < bays; bays3 += balcony.every) {
    const x = end0 + (bays3 + 0.5) * bw;
    const width = Math.min(balcony.w, bw * Math.max(1, balcony.every - 0.4));
    if (!(x - width / 2 < 0.2 || x + width / 2 > room.length - 0.2)) {
      for (let i = 1; i + 1 < list.length; i++) {
        const n = list[i];
        out.use(balcony.look).box(x, n - 0.12, balcony.out / 2 - 0.05, width, 0.2, balcony.out + 0.1, ['back']);
        const list2 = [
          [x - width / 2 + 0.04, 0],
          [x - width / 2 + 0.04, balcony.out - 0.05],
          [x + width / 2 - 0.04, balcony.out - 0.05],
          [x + width / 2 - 0.04, 0],
        ];
        if (balcony.kind === 'solid') {
          for (const [e, t] of [
            [0, 1],
            [1, 2],
            [2, 3],
          ]) {
            drawCurtain(out.use(balcony.look), list2[e], list2[t], n + 0.08, 0.95);
          }
        } else if (
          out.lod === 0 &&
          n < 34 &&
          balcony.kind !== 'glass' &&
          drawIronwork6(
            out,
            list2.map(([e, t]) => [e, n + 0.08, t]),
            [70, 73, 76],
            1.05,
          )
        ) {
          continue;
        } else if (out.lod === 0 && n < 34) {
          out
            .use({
              surface: 'steel.painted',
              tint: [70, 73, 76],
            })
            .balustrade(list2, n + 0.08, 1.05, balcony.kind === 'glass' ? 'glass' : 'iron');
        } else {
          drawCurtain(
            out.use(
              balcony.kind === 'glass'
                ? {
                    surface: 'glass.dark',
                    tint: [150, 160, 165],
                  }
                : {
                    surface: 'steel.painted',
                    tint: [96, 99, 102],
                  },
            ),
            list2[1],
            list2[2],
            n + 0.08,
            balcony.kind === 'glass' ? 0.95 : 0.5,
          );
        }
      }
    }
  }
}
function drawCurtain(out, point, point2, r, i) {
  out.face([
    [point[0], r, point[1]],
    [point2[0], r, point2[1]],
    [point2[0], r + i, point2[1]],
    [point[0], r + i, point[1]],
  ]);
  if (out.lod === 0) {
    out.face([
      [point2[0], r, point2[1] - 0.001],
      [point[0], r, point[1] - 0.001],
      [point[0], r + i, point[1] - 0.001],
      [point2[0], r + i, point2[1] - 0.001],
    ]);
  }
}
export function drawCurtain2(out, x0, x1, low, roof, gd, gd2, s, c, u = 0) {
  if (x1 - x0 < 0.004 || (wallQuad(out, x0, x1, low, roof, gd, u + x0, low), gd - gd2 < 0.01)) {
    return;
  }
  const fn = (x, nx) => {
    const gd3 = gd - gd2;
    const fn = (y, z, o) => {
      out.shade(o);
      return out.vertex(x, y, z, nx, 0, 0, nx > 0 ? gd - z : gd3 - (gd - z), y);
    };
    if (nx > 0) {
      out.quad(fn(low, gd, 1), fn(low, gd2, 0.7), fn(roof, gd2, 0.7), fn(roof, gd, 1));
    } else {
      out.quad(fn(low, gd2, 0.7), fn(low, gd, 1), fn(roof, gd, 1), fn(roof, gd2, 0.7));
    }
    out.shade(1);
  };
  if (c) {
    fn(x1, 1);
  }
  if (s) {
    fn(x0, -1);
  }
}
export function doCurtain5(pen, x0, x1, low, head, gd, z) {
  wallQuad(pen, x0, x1, low, head, z);
  drawQuad(pen, [x0, head, z], [x1, head, z], [x1, head, gd], [x0, head, gd]);
  pen.shade(0.6);
  drawQuad(pen, [x0, low, gd], [x1, low, gd], [x1, low, z], [x0, low, z]);
  pen.shade(1);
}
function listCurtain(tint) {
  const tint2 = Math.max(tint[0], tint[1], tint[2], 1);
  const n = Math.min(235, 128 + tint2 * 0.62) / tint2;
  return [tint[0] * n, tint[1] * n, tint[2] * n];
}
function drawCurtain3(out, t, random) {
  const point = t.tint ? listCurtain(t.tint) : [255, 255, 255];
  const pen = out.pen('glass', {
    shadow: 'none',
  });
  pen.tint(point[0], point[1], point[2]).shade(1);
  setPaneSurface(
    pen,
    t.gloss === undefined
      ? t
      : {
          ...t,
          mirror: t.gloss,
        },
    random,
  );
  return pen;
}
function drawCurtain4(out, tint, gloss = 0) {
  return drawCurtain3(
    out,
    {
      room: 'none',
      blinds: 0,
      lit: 0,
      gloss,
    },
    0.5,
  ).tint(tint[0], tint[1], tint[2]);
}
