// @ts-nocheck
import { Material } from '../../world/schema.ts';
import '../../surfaces/glass/panes.ts';
import { fromOf, mix, surfaceSpec } from './trims.ts';
import { doLooks2 } from '../looks.ts';
import { drawStoops, drawStoops2, drawStoops3, drawStoops4 } from './stoops.ts';
import { drawGraffiti, graffitiOf } from '../../shops/graffiti.ts';
import { drawKit, drawKit4, drawKit7, fromOf as fromOf2, kitList3, kitOf2, makeGlass } from './kit.ts';
import { drawLedge, wallQuad } from '../quads.ts';

const spot = {
  pre: [
    [44, 40, 36],
    [38, 46, 40],
    [214, 210, 198],
    [70, 56, 44],
    [30, 30, 32],
  ],
  post: [
    [168, 170, 170],
    [60, 56, 52],
    [214, 214, 210],
    [40, 40, 42],
  ],
};
export const styles = [
  {
    name: 'PrewarFlats',
    plan(text) {
      const together = text.together('flats');
      const random = text.random('flats');
      const floors = text.levels.length - 1;
      const i = floors > 8;
      const from = fromOf(text.wall);
      const o = text.wall.surface.startsWith('brick');
      const roofColour = mix(
        together.choose([
          [201, 185, 167],
          [187, 172, 155],
          [209, 198, 186],
        ]),
        from,
        0.1,
      );
      text.trim = surfaceSpec(together.chance(0.5) ? 'terracotta' : 'stone.limestone', roofColour, text.wall.wear);
      const base = i ? together.choose([2, 3, 3]) : floors > 5 ? together.choose([1, 2]) : 1;
      const chance = text.year < 1925 && random.chance(0.2);
      const high = chance ? 0.9 : i ? together.between(1, 1.6) : together.between(0.8, 1.2);
      const bath = {
        w: 0.62,
        lights: 1,
        room: 1.75,
        bath: true,
      };
      const one = {
        w: together.between(0.95, 1.15),
        lights: 1,
        room: together.between(2.3, 2.9),
      };
      const two = {
        w: together.between(1.9, 2.2),
        lights: 2,
        room: 3.5,
      };
      const three = {
        w: 2.9,
        lights: 3,
        room: 4.4,
      };
      text.frame = {
        surface: 'paint.gloss',
        tint: random.choose(spot.pre),
        wear: 0.3,
      };
      text.own.flats = {
        cells: together.choose([
          [two, bath, one],
          [one, one],
          [three, bath, two],
          [one, two, one],
          [two, one],
          [one, bath, one, one],
        ]),
        share: together.between(0.54, 0.6),
        sill: together.between(0.7, 0.85),
        panes: together.choose([
          [1, 1],
          [1, 1],
          [3, 2],
          [3, 1],
          [2, 1],
        ]),
        base,
        baseFinish: o
          ? surfaceSpec(
              together.chance(0.12) ? 'stone.rusticated' : together.chance(0.55) ? 'stone.ashlar' : 'stone.limestone',
              roofColour,
              text.wall.wear * 0.8,
            )
          : text.wall,
        top: +!!i,
        head: together.choose(['flat', 'flat', 'lintel', 'segment']),
        baseHead: together.choose(['flat', 'keystone', 'lintel']),
        frame: text.frame,
        cornice: chance ? 'none' : together.choose(['modillion', 'dentil', 'deep', 'simple', 'bracketed']),
        high,
        belts: [base, ...(i ? [floors - 1, ...(together.chance(0.4) ? [floors - 2] : [])] : [])],
        ac: random.between(0.14, 0.34),
        sleeves: false,
        balconies: 0,
        iron: random.choose(kitList3),
        fill: 'sash',
        rail: 'bars',
        bands: false,
        mirror: together.chance(0.6),
      };
      text.own.glazed = 0.22;
      text.cornice = !chance;
      if (
        text.settings.deco === true ||
        (text.settings.deco !== false && text.year >= 1929 && text.year < 1943 && together.chance(0.75))
      ) {
        doFlats2(text, text.own.flats, floors);
      }
      doFlats(text, text.own.flats, {
        one,
        two,
        three,
        bath,
      });
      doLooks2(text, floors, text.levels[1], text.own.flats.high, 2.7, 4.6);
    },
    front: frontPrewarflats,
    crown: crownPrewarflats,
  },
  {
    name: 'PostwarFlats',
    plan(out) {
      const whole0 = out.whole0('flats');
      const floors = out.levels.length - 1;
      const i = out.year > 1975;
      const a = out.year < 1955;
      out.trim = surfaceSpec('concrete.precast', [186, 180, 168], 0.4);
      if (out.wall.surface === 'panel.metal' && out.tile.data.t.buildings.wall[out.i] === Material.Glass) {
        out.wall = surfaceSpec('concrete.precast', [176, 170, 158], 0.35);
      }
      const wide = {
        w: whole0.between(1.9, 2.5),
        lights: 1,
        room: whole0.between(3.2, 3.9),
      };
      const mid = {
        w: whole0.between(1.3, 1.6),
        lights: 1,
        room: 2.8,
      };
      const bath = {
        w: 0.6,
        lights: 1,
        room: 1.7,
        bath: true,
      };
      out.frame = {
        surface: 'steel.painted',
        tint: whole0.choose(spot.post),
        wear: 0.3,
      };
      out.own.flats = {
        cells: whole0.choose([[wide, mid], [wide, wide, mid], [wide, bath, mid], [mid, mid, wide], [wide]]),
        share: 0.52,
        sill: whole0.between(0.75, 0.95),
        panes: whole0.choose([
          [2, 1],
          [3, 1],
          [2, 1],
        ]),
        base: 1,
        baseFinish: whole0.chance(0.45)
          ? drawFlats(out)
          : whole0.chance(0.4)
            ? {
                surface: 'stone.limestone',
                wear: 0.3,
              }
            : out.wall,
        top: 0,
        head: 'flat',
        baseHead: 'flat',
        frame: out.frame,
        cornice: 'none',
        high: whole0.between(0.9, 1.2),
        belts: [],
        ac: a ? 0.3 : 0.05,
        sleeves: !a && whole0.chance(0.8),
        balconies:
          typeof out.settings.balconies == 'number'
            ? out.settings.balconies
            : floors > 7 && whole0.chance(i ? 0.6 : 0.32)
              ? whole0.choose([0.2, 0.3, 0.45])
              : 0,
        iron: [60, 62, 64],
        fill: a ? 'sash' : 'fixed',
        rail: whole0.choose(['bars', 'panel', 'bars', i ? 'glass' : 'bars']),
        bands: whole0.chance(0.14),
        mirror: true,
      };
      out.own.glazed = 0.28;
      out.cornice = false;
      doFlats(out, out.own.flats, {
        wide,
        mid,
        bath,
      });
      doLooks2(out, floors, Math.max(3.4, out.levels[1]), out.own.flats.high, 2.6, 3.6);
    },
    front: frontPrewarflats,
    crown: crownPrewarflats,
  },
  {
    name: 'Projects',
    plan(text) {
      const whole0 = text.whole0('flats');
      const floors = text.levels.length - 1;
      const r = {
        w: whole0.between(1, 1.2),
        lights: 1,
        room: whole0.between(2.3, 2.7),
      };
      const i = {
        w: 1.9,
        lights: 2,
        room: 3.1,
      };
      const a = {
        w: 0.6,
        lights: 1,
        room: 1.7,
        bath: true,
      };
      text.trim = surfaceSpec('concrete.precast', [178, 172, 160], 0.5);
      text.wall = text.wall.surface.startsWith('brick')
        ? {
            ...text.wall,
            surface:
              text.wall.surface === 'brick.buff'
                ? 'brick.buff'
                : text.wall.surface === 'brick.brown'
                  ? 'brick.brown'
                  : 'brick.face',
          }
        : surfaceSpec('brick.face', [150, 96, 74], 0.4);
      text.frame = {
        surface: 'steel.painted',
        tint: whole0.choose([
          [196, 194, 186],
          [120, 112, 100],
          [64, 56, 48],
        ]),
        wear: 0.4,
      };
      text.own.flats = {
        cells: whole0.choose([
          [i, a, r],
          [r, i],
          [i, r, r],
          [r, a, r],
        ]),
        share: 0.52,
        sill: 0.9,
        panes: [1, 1],
        base: 0,
        baseFinish: text.wall,
        top: 0,
        head: 'flat',
        baseHead: 'flat',
        frame: text.frame,
        cornice: 'none',
        high: whole0.between(0.7, 1.1),
        belts: [],
        ac: 0.3,
        sleeves: false,
        balconies: 0,
        iron: [66, 68, 70],
        fill: 'sash',
        rail: 'bars',
        bands: false,
        mirror: true,
      };
      text.own.glazed = 0.2;
      text.cornice = false;
      doLooks2(text, floors, Math.max(3, text.levels[1] - 0.6), text.own.flats.high, 2.55, 3.2);
    },
    front: frontPrewarflats,
    crown: crownPrewarflats,
  },
];
function drawFlats(out) {
  const t = out.whole0('foot')();
  return t < 0.24
    ? {
        surface: 'stone.graniteDark',
        wear: 0.2,
      }
    : t < 0.42
      ? {
          surface: 'stone.granite',
          tint: [186, 142, 126],
          wear: 0.2,
        }
      : t < 0.6
        ? {
            surface: 'stone.granite',
            tint: [196, 196, 198],
            wear: 0.25,
          }
        : t < 0.74
          ? {
              surface: 'stone.limestone',
              tint: [246, 230, 204],
              wear: 0.3,
            }
          : out.wall;
}
function flatsOf(flats, side) {
  const n = kitOf2(side);
  const room = side.length;
  if (n) {
    return n === 'window'
      ? [
          {
            x: room / 2,
            cell: {
              w: room,
              lights: 1,
              room,
            },
            w: room - 0.2,
          },
        ]
      : [];
  }
  const i = flats.cells.reduce((sum, glass) => sum + glass.room, 0);
  const list = [];
  if (room < 2) {
    return list;
  }
  const list2 = [];
  let room2 = 0;
  const c = Math.max(1, Math.round((room - 0.8) / i));
  if (room < i * 0.75) {
    for (const cell of flats.cells) {
      if (room2 + cell.room < room - 0.3) {
        list2.push(cell);
        room2 += cell.room;
      }
    }
    if (!list2.length) {
      list2.push({
        ...flats.cells[0],
        w: Math.min(flats.cells[0].w, room * 0.6),
      });
      room2 = room;
    }
  } else {
    for (let i = 0; i < c; i++) {
      for (const glass of flats.mirror && i % 2 ? [...flats.cells].reverse() : flats.cells) {
        list2.push(glass);
        room2 += glass.room;
      }
    }
  }
  const room3 = room / room2;
  let u = 0;
  for (const cell of list2) {
    list.push({
      x: u + (cell.room * room3) / 2,
      cell,
      w: Math.min(cell.w, cell.room * room3 - 0.35),
    });
    u += cell.room * room3;
  }
  return list;
}
function frontPrewarflats(text, side, out) {
  const flats = text.own.flats;
  const random = out.random;
  const list = flatsOf(flats, side);
  const count = text.levels.length - 1;
  const list2 = [];
  const seen = new Set();
  if (flats.balconies && (side.main || side.length > 9)) {
    const whole0 = text.whole0('balcony' + side.index);
    list.forEach((grid, index) => {
      if (!grid.cell.bath && whole0.chance(flats.balconies)) {
        seen.add(index);
      }
    });
  }
  const l = random.chance(0.2) ? 0.5 : 0.12;
  const from = fromOf2(
    text,
    side,
    list.map((e) => e.x),
    (t, n, s, l, u) => {
      const d = list[n];
      const f = u - l;
      const p = t < flats.base;
      const m = t >= count - flats.top;
      const h = seen.has(n) && t > 1;
      const sill = h ? 0.12 : d.cell.bath ? Math.max(flats.sill, 1.1) : flats.sill;
      const h2 = d.cell.bath
        ? Math.min(1.2, f - sill - 0.45)
        : h
          ? f - 0.7
          : Math.min(f * flats.share, f - sill - 0.38);
      return {
        x: s - d.w / 2,
        y: l + sill,
        w: d.w,
        h: h2,
        depth: 0.12,
        head: p
          ? flats.baseHead
          : m && flats.top
            ? flats.baseHead === 'flat'
              ? flats.head
              : flats.baseHead
            : flats.head,
        fill: h ? 'casement' : flats.fill,
        panes: h ? [1, 1] : flats.panes,
        frame: flats.frame,
        trim: text.trim,
        sill: !h,
        glass: makeGlass(random),
      };
    },
  );
  const list3 = [];
  for (const e of from) {
    const grid = list.find((t) => Math.abs(t.x - e.x - e.w / 2) < 0.01);
    const lights = e.fill === 'sash' ? grid.cell.lights : 1;
    const w = (e.w - (lights - 1) * 0.12) / lights;
    if (lights > 1 && out.lod === 1) {
      list2.push({
        ...e,
        panes: [100 + lights, 1],
      });
    } else {
      if (lights > 1) {
        list3.push(e);
      }
      for (let i = 0; i < lights; i++) {
        list2.push({
          ...e,
          ...(lights > 1
            ? {
                sill: false,
                head: 'flat',
              }
            : {}),
          x: e.x + i * (w + 0.12),
          w,
          fill:
            e.fill === 'sash' &&
            !flats.sleeves &&
            random.chance(flats.ac * (lights > 1 ? 0.7 : 1) * (grid.cell.bath ? 0.2 : 1))
              ? 'ac'
              : e.fill,
          frame: random.chance(l * 0.2)
            ? {
                ...flats.frame,
                tint: [206, 202, 192],
              }
            : e.frame,
        });
      }
    }
  }
  if (flats.deco?.corner) {
    for (const [n, a] of [
      [side.left, false],
      [side.right, true],
    ]) {
      if (n.turn !== 1 || !n.side.seen || side.length < 6) {
        continue;
      }
      const x = a ? side.length - 1.55 : 0.12;
      const x2 = x + 1.43;
      for (let count = list2.length - 1; count >= 0; count--) {
        if (list2[count].x < x2 + 0.35 && list2[count].x + list2[count].w > x - 0.35) {
          list2.splice(count, 1);
        }
      }
      for (let i = 1; i < count; i++) {
        if (text.levels[i] >= side.start - 0.06) {
          list2.push({
            x,
            y: text.levels[i] + flats.sill,
            w: 1.43,
            h: (text.levels[i + 1] - text.levels[i]) * flats.share,
            depth: 0.1,
            head: 'flat',
            fill: 'casement',
            panes: [1, 3],
            frame: flats.frame,
            trim: text.trim,
            glass: makeGlass(random),
          });
        }
      }
    }
  }
  const roof = Math.min(text.roof, text.levels[Math.min(Math.max(1, flats.base), count)]);
  const start = Math.max(side.start, roof);
  const m = list2.filter((e) => e.y < start);
  const from2 = list2.filter((e) => e.y >= start);
  const out2 = out.use(flats.baseFinish);
  const from3 = [];
  const v = !side.shops && text.foot < 1 && side.start <= side.low;
  if (v) {
    from3.push(...flatsOf2(text, side, flats, list, random));
  }
  drawKit(out2, 0, side.length, side.start, start, [...from3, ...m]);
  drawKit(out, 0, side.length, start, text.roof - 0.02, from2);
  if (v && flats.baseFinish !== text.wall) {
    drawKit7(
      out,
      side,
      0.5,
      text.style === 'PrewarFlats'
        ? {
            surface: 'stone.granite',
            wear: 0.4,
          }
        : flats.baseFinish,
      from3,
    );
  }
  if (v && text.style !== 'Projects') {
    drawGraffiti(
      out,
      0,
      side.length,
      Math.min(start, text.levels[1]),
      from3,
      side.pave,
      0,
      0.6 * graffitiOf(text.place),
      text.random('night' + side.index),
    );
  }
  if (flats.deco) {
    drawFlats2(text, side, out, flats, flats.deco, list, from2, start);
  }
  if (side.main && v) {
    drawFlats3(text, side, out, from3);
  }
  if (list3.length && out.lod === 0) {
    const pen = out.use(text.trim).pen('solid', {
      shadow: 'near',
    });
    for (const e of list3) {
      const ends = e.y < 5.5;
      const under = e.y < 22;
      const i = [e.x - 0.07, e.x + e.w + 0.07, e.y - 0.11, e.y + 0.005];
      if (under) {
        drawLedge(pen, ...i, 0, 0.07, {
          ends,
        });
      } else {
        wallQuad(pen, ...i, 0.05);
      }
      if (e.head !== 'flat' && e.head !== 'segment') {
        drawLedge(pen, e.x - 0.12, e.x + e.w + 0.12, e.y + e.h, e.y + e.h + 0.24, 0, 0.045, {
          ends,
          over: ends,
          under,
        });
      }
    }
  }
  if (flats.sleeves) {
    for (const e of from) {
      if (e.w > 0.9 && e.fill !== 'casement') {
        drawStoops3(e.y < start ? out2 : out, e, random());
      }
    }
  }
  if (seen.size) {
    const list2 = [...seen].map((e) => list[e].x).sort((a, b) => a - b);
    const o = list2.reduce((sum, t, n) => (n ? Math.min(sum, t - list2[n - 1]) : sum), 9);
    for (const flats2 of from) {
      if (flats2.sill === false) {
        drawStoops4(
          out,
          flats2,
          flats.rail,
          flats.iron,
          text.wall,
          Math.min(o - 0.06, 2 * Math.min(flats2.x + flats2.w / 2, side.length - flats2.x - flats2.w / 2)),
        );
      }
    }
  }
  for (const list of from3) {
    if (list.fill === 'sash' && text.random('bars')() < 0.7) {
      drawKit4(out, list, flats.iron);
    }
  }
  return list2;
}
function drawFlats2(e, side, out, flats, deco, list, from, start) {
  const count = flats.cells.length;
  const count2 = e.levels.length - 1;
  const pen = out.use(deco.dark).pen('solid', {
    shadow: 'none',
  });
  const z = out.lod ? 0.04 : 0.012;
  const byKey = new Map();
  for (const e of from) {
    const t = Math.round(e.x * 20);
    const list = byKey.get(t);
    if (list) {
      list.push(e);
    } else {
      byKey.set(t, [e]);
    }
  }
  for (const value of byKey.values()) {
    value.sort((a, b) => a.y - b.y);
    for (let i = 0; i + 1 < value.length; i++) {
      const n = value[i];
      const r = value[i + 1];
      if (r.y - n.y - n.h < 2.6) {
        wallQuad(pen, n.x, n.x + n.w, n.y + n.h + 0.02, r.y - 0.13, z);
      }
    }
  }
  if (side.length < 5) {
    return;
  }
  const list2 = [0.35, side.length - 0.35];
  for (let count2 = count; count2 < list.length; count2 += count) {
    list2.push((list[count2 - 1].x + list[count2 - 1].w / 2 + list[count2].x - list[count2].w / 2) / 2);
  }
  list2.sort((a, b) => a - b);
  list2.forEach((x, index) => {
    const o = index === 0 || index === list2.length - 1;
    const steps = o ? 0.15 : deco.steps * (0.35 + 0.35 * (1 - Math.abs((2 * index) / (list2.length - 1) - 1)));
    if (!(deco.corner && o && (index === 0 ? side.left : side.right).side.seen)) {
      out.box(x, start, 0.05, deco.rib, e.roof + steps - start, 0.1, ['back', 'bottom']);
      out.use(deco.cap).box(x, e.roof + steps, -0.1, deco.rib + 0.08, 0.14, 0.44, []);
      if (steps > 0.3) {
        out.box(x, e.roof - 0.02, -0.16, deco.rib + 0.9, steps * 0.6, 0.28, ['bottom']);
      }
    }
  });
  if (out.lod) {
    return;
  }
  const level = e.levels[count2] + 0.2;
  for (let i = 0; i < 3; i++) {
    for (let i2 = 0; i2 + 1 < list2.length; i2++) {
      out
        .use(deco.dark)
        .box(
          (list2[i2] + list2[i2 + 1]) / 2,
          level + i * 0.2,
          0.012,
          list2[i2 + 1] - list2[i2] - deco.rib - 0.04,
          0.068,
          0.024,
          ['back'],
        );
    }
  }
}
function flatsOf2(text, side, flats, list, random) {
  const level = text.levels[1];
  const list2 = [];
  const s = side.main ? Math.floor(list.length / 2) : -1;
  list.forEach((c, index) => {
    const pave = side.pave(c.x);
    const level2 = level - pave;
    if (index === s && level2 > 2.5) {
      list2.push({
        x: c.x - 1.1,
        y: pave + 0.03,
        w: 2.2,
        h: Math.min(2.9, level2 - 0.4),
        depth: 0.4,
        head: flats.baseHead === 'flat' ? 'flat' : 'keystone',
        fill: 'doors',
        frame: {
          surface: 'bronze',
          wear: 0.2,
        },
        trim: flats.baseFinish,
        glass: {
          room: 'lobby',
        },
      });
      return;
    }
    if ((s >= 0 && Math.abs(c.x - list[s].x) < 1.3 + c.w / 2) || level2 < 1.7) {
      return;
    }
    const f = Math.max(0.45, Math.min(1.25, level2 - 1.5));
    list2.push({
      x: c.x - c.w / 2,
      y: pave + f,
      w: c.w,
      h: Math.min(1.6, level2 - f - 0.3),
      depth: 0.16,
      head: level2 > 2.6 ? flats.baseHead : 'flat',
      fill: c.cell.lights > 1 && flats.fill === 'sash' ? 'casement' : flats.fill,
      panes: flats.panes,
      frame: flats.frame,
      trim: text.trim,
      glass: makeGlass(random),
    });
  });
  return list2;
}
function drawFlats3(e, side, out, list) {
  const i = list.find((list) => list.fill === 'doors');
  const together = e.together('canopy');
  if (!i) {
    return;
  }
  const y = i.y + i.h + 0.15;
  const x = i.x + i.w / 2;
  drawStoops(out, {
    x,
    y: i.y,
    w: i.w,
    h: i.h,
    houseNo: side.houseNo,
    fancy: e.style === 'PrewarFlats',
    many: false,
    ink: e.style === 'Projects' ? [230, 228, 220] : [206, 170, 92],
  });
  if (side.length > 9) {
    drawStoops2(out, x + 2.6, side.pave(x + 2.6));
  }
  const canopy = e.settings.canopy;
  if (
    (canopy === undefined ? e.style === 'PrewarFlats' && e.year > 1900 && together.chance(0.55) : canopy !== false) &&
    side.setback > (canopy ? 1.8 : 3) &&
    side.setback < 12
  ) {
    const setback = Math.min(side.setback - 0.7, 6.5);
    const r = 2.3;
    const pave = side.pave(x) + 2.45;
    const o = typeof canopy == 'string' ? canopy.split(',').map(Number) : null;
    const out2 = out.use({
      surface: 'canvas',
      tint:
        o ??
        together.choose([
          [28, 62, 44],
          [96, 26, 34],
          [26, 36, 62],
          [36, 34, 34],
        ]),
      wear: 0.2,
    });
    const from = Array.from(
      {
        length: 7,
      },
      (_, index) => {
        const n = (index / 6) * Math.PI;
        return [x - (r / 2) * Math.cos(n), pave + 0.32 + Math.sin(n) * 0.42];
      },
    );
    for (let i = 0; i < 6; i++) {
      const [point, point2] = [from[i], from[i + 1]];
      out2.face(
        [
          [point[0], point[1], setback],
          [point2[0], point2[1], setback],
          [point2[0], point2[1], 0.02],
          [point[0], point[1], 0.02],
        ].reverse(),
      );
      out
        .upTo(0)
        ?.use({
          surface: 'canvas',
          tint: [90, 88, 82],
          wear: 0.3,
        })
        .face([
          [point[0], point[1] - 0.01, setback],
          [point2[0], point2[1] - 0.01, setback],
          [point2[0], point2[1] - 0.01, 0.02],
          [point[0], point[1] - 0.01, 0.02],
        ]);
    }
    out2.face([
      [x - r / 2, pave, setback],
      [x + r / 2, pave, setback],
      ...from
        .slice()
        .reverse()
        .map((point) => [point[0], point[1], setback]),
    ]);
    if (canopy && side.houseNo) {
      out
        .upTo(0)
        ?.at(0, 0, setback + 0.015)
        .sign(x, pave + 0.36, 0, 1.1, 0.34, {
          text: String(side.houseNo),
          letters: 'script.fine',
          ink: [236, 230, 214],
          board: null,
        });
    }
    out.lamp(x, pave + 0.52, setback * 0.45, 0.085, [255, 206, 150], 0.75);
    for (const a of [-1, 1]) {
      const x2 = x + (a * r) / 2;
      const from = [
        [x2, pave, setback],
        [x2, pave, 0.02],
        [x2, pave + 0.32, 0.02],
        [x2, pave + 0.32, setback],
      ];
      out2.face(a > 0 ? from : from.reverse());
      out
        .use('bronze')
        .upTo(0)
        ?.tube(
          [
            [x2 - a * 0.06, side.pave(x) - 0.05, setback - 0.1],
            [x2 - a * 0.06, pave + 0.3, setback - 0.1],
          ],
          0.03,
        );
      out.stop(
        [
          [x2 - a * 0.06, setback - 0.12],
          [x2 - a * 0.06, setback - 0.08],
        ],
        2.4,
      );
    }
  } else if (e.style !== 'PrewarFlats') {
    out
      .use({
        surface: e.style === 'Projects' ? 'concrete' : 'steel.painted',
        tint: e.style === 'Projects' ? [255, 255, 255] : [70, 72, 74],
        wear: 0.3,
      })
      .box(x, y, 0.8, i.w + 1.6, 0.22, 1.6, ['back']);
  }
}
function crownPrewarflats(text, t, out) {
  const flats = text.own.flats;
  const count = text.levels.length - 1;
  if (flats.cornice !== 'none') {
    out.use(text.trim).cornice(t, text.roof - flats.high, flats.cornice, flats.high);
  }
  if (!(text.foot >= 1)) {
    for (const belt of flats.belts) {
      if (belt > 0 && belt < count) {
        out.use(text.trim).sweep(t, text.levels[belt] - 0.08, [
          [0, 0],
          [0.08, 0.05],
          [0.14, 0.2],
          [0.14, 0.27],
          [0, 0.33],
        ]);
      }
    }
    if (flats.bands) {
      for (let base = Math.max(1, flats.base); base < count; base++) {
        out.use(text.trim).sweep(
          t,
          text.levels[base] + 0.1,
          text.levels[base] > 16
            ? [
                [0.025, 0],
                [0.025, 0.21],
              ]
            : [
                [0, 0],
                [0.025, 0.01],
                [0.025, 0.2],
                [0, 0.21],
              ],
        );
      }
    }
  }
}
function doFlats(text, flats, list) {
  const settings = text.settings;
  if (typeof settings.base == 'number') {
    flats.belts = flats.belts.length
      ? flats.belts.map((belt) => (belt === flats.base ? settings.base : belt))
      : [settings.base];
    flats.base = settings.base;
  }
  if (typeof settings.ac == 'number') {
    flats.ac = settings.ac;
  }
  if (typeof settings.bands == 'boolean') {
    flats.bands = settings.bands;
  }
  if (typeof settings.balconies == 'number') {
    flats.balconies = settings.balconies;
  }
  if (typeof settings.foot == 'string') {
    flats.baseFinish =
      settings.foot === 'wall' ? text.wall : surfaceSpec(settings.foot, fromOf(text.trim), text.wall.wear * 0.8);
  }
  if (settings.cornice === 'none') {
    flats.cornice = 'none';
    text.cornice = false;
  } else if (typeof settings.cornice == 'string') {
    flats.cornice = settings.cornice;
    text.cornice = true;
  }
  if (typeof settings.head == 'string') {
    flats.head = settings.head;
  }
  if (settings.panes !== undefined) {
    flats.panes = {
      6: [3, 2],
      3: [3, 1],
      2: [2, 1],
    }[String(settings.panes)] ?? [1, 1];
  }
  if (typeof settings.pattern == 'string') {
    flats.cells = settings.pattern
      .split(' ')
      .map((e) => list[e])
      .filter(Boolean);
  }
  if (flats.base > 0) {
    text.own.foot = flats.baseFinish;
  }
}
function doFlats2(text, flats, count) {
  const together = text.together('deco');
  const from = fromOf(text.wall);
  const from2 =
    text.notes.tint || text.notes.surface || !text.wall.surface.startsWith('brick')
      ? from
      : mix(from, [196, 148, 102], 0.55);
  if (text.wall.surface.startsWith('brick') && !text.notes.surface) {
    text.wall = surfaceSpec(text.wall.surface === 'brick.white' ? 'brick.white' : 'brick.buff', from2, text.wall.wear);
  }
  text.trim = surfaceSpec(
    'concrete.precast',
    together.choose([
      [206, 196, 172],
      [190, 182, 164],
    ]),
    0.35,
  );
  text.frame = {
    surface: 'steel.painted',
    tint: together.choose([
      [44, 50, 46],
      [90, 40, 34],
      [38, 38, 40],
      [176, 172, 160],
    ]),
    wear: 0.35,
  };
  const o = {
    w: 1.5,
    lights: 1,
    room: 2.9,
  };
  const s = {
    w: 0.8,
    lights: 1,
    room: 1.9,
  };
  Object.assign(flats, {
    cells: together.choose([
      [o, s, o],
      [o, o],
      [s, o, s],
      [
        o,
        {
          w: 0.6,
          lights: 1,
          room: 1.6,
          bath: true,
        },
        o,
        s,
      ],
    ]),
    fill: 'casement',
    panes: [1, 3],
    share: 0.55,
    sill: 0.75,
    base: 1,
    top: 0,
    head: 'flat',
    baseHead: 'flat',
    cornice: 'none',
    high: 1.2,
    belts: [1],
    frame: text.frame,
    ac: 0,
    baseFinish: together.chance(0.4) ? text.trim : text.wall,
    deco: {
      dark: {
        ...text.wall,
        tint: (text.wall.tint ?? [255, 255, 255]).map((e) => e * 0.66),
      },
      cap: text.trim,
      corner: count > 4 && together.chance(0.65),
      rib: together.between(0.4, 0.62),
      steps: together.between(0.6, 1.4),
    },
  });
  text.own.glazed = 0.26;
  text.cornice = false;
}
