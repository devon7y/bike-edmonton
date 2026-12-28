// @ts-nocheck
import { drawBays2 } from './bays.ts';
import {
  doGlass,
  doGlass2,
  doGlass3,
  doGlass4,
  doGlass5,
  doGlass6,
  drawGlass,
  glassNumber,
  isGlass,
  listGlass,
  listGlass2,
  makeGlass,
  moulding,
} from './glass.ts';

const frameOf = (random, list) => {
  let random2 = random() * list.reduce((sum, t) => sum + t[0], 0);
  for (const [e, r] of list) {
    if ((random2 -= e) < 0) {
      return r;
    }
  }
  return list[0][1];
};
export function makeCastIron(random, t, n, wall, trim, tint) {
  const heads = random.choose([['segment'], ['arch', 'segment'], ['flat'], ['segment', 'flat'], ['arch']]);
  return {
    wall,
    trim,
    metal: {
      surface: 'iron.painted',
      tint,
      wear: 0.35,
    },
    sash: random.choose([
      [46, 44, 40],
      [58, 60, 56],
      [206, 200, 186],
      [38, 44, 40],
    ]),
    heads,
    frame: frameOf(random, [
      [4, 'moulded'],
      [3, 'hood'],
      [2, 'plain'],
      [3, 'order'],
    ]),
    pitch: random.between(1.65, 2.05),
    share: random.between(0.6, 0.68),
    ends: random.choose(['quoins', 'pilaster', 'pilaster', 'plain']),
    crown: 0.9 + n * 0.07 + random.between(0, 0.25),
    panes: random.chance(0.4) ? 2 : 1,
    centre: t > 13 && random.chance(0.5),
    pediment: t > 10 ? random.choose(['none', 'none', 'none', 'round', 'gable', 'block']) : 'none',
    urns: false,
    room: 'loft',
  };
}
export function drawCastIron(edge, side, out) {
  const out2 = edge.use(out.wall);
  const out3 = edge.use(out.trim);
  const list = [];
  const pier = Math.min(0.75, side.w * 0.06 + 0.12);
  const s = isGlass(side) ? 0 : Math.max(1, Math.round((side.w - 2 * pier) / out.pitch));
  const c = (side.w - 2 * pier) / (s || 1);
  const crown = Math.min(out.crown, (side.top - side.lines[0]) * 0.28);
  const count = side.lines.length - 1;
  const frame = {
    surface: 'wood.painted',
    tint: out.sash,
    wear: 0.4,
  };
  for (let i = 0; i <= count; i++) {
    const line = side.lines[i];
    const line2 = i < count ? side.lines[i + 1] : side.top;
    const line3 = line2 - line;
    const g = line < glassNumber;
    const line4 = i < count ? line3 * 0.16 : Math.max(0.35, crown - 0.3);
    const lift = i ? 0 : side.lift;
    const lift2 = lift + Math.min(0.8, line3 * 0.2);
    const w = c * out.share;
    const head = out.heads[Math.min(i, out.heads.length - 1)];
    const h = line3 - lift2 - line4;
    const list2 = [];
    if (h < 0.8) {
      out2.wall(0, side.w, line, line2, []);
      continue;
    }
    for (let i = 0; i < s; i++) {
      list2.push({
        x: pier + (i + 0.5) * c - w / 2,
        y: line + lift2,
        w,
        h,
        head,
        rise: head === 'segment' ? w * 0.2 : undefined,
        depth: 0.26,
        sill: false,
        fill: 'sash',
        panes: [out.panes, 1],
        frame,
        trim: out.trim,
        glass: makeGlass(out2.random, out.room),
      });
    }
    if (!i) {
      doGlass5(list2, side, frame);
      doGlass6(out3, side, 0.4, 0.06, list2);
    }
    drawGlass(out2, 0, side.w, line, line2, list2, 0.26, out.frame === 'plain' ? null : out.trim);
    if (i || !side.lift) {
      list.push(...list2);
    }
    if (out2.lod === 2) {
      continue;
    }
    const pen = out3.pen('solid', {
      shadow: 'near',
    });
    if (!lift) {
      doGlass(
        out3,
        0,
        side.w,
        line + lift2 - 0.16,
        [
          [0, 0],
          [0.06, 0.02],
          [0.13, 0.07],
          [0.13, 0.14],
          [0, 0.16],
        ],
        side.ends,
      );
    }
    if (out2.lod === 1) {
      fn(pen, line, line2);
    } else {
      for (const e of list2) {
        const x = e.x;
        const x2 = e.x + e.w;
        const w2 = head === 'segment' ? w * 0.2 : head === 'arch' ? w / 2 : 0;
        const top = e.y + e.h - w2;
        const s = 0.13;
        if (out.frame === 'order') {
          for (const x3 of [x - 0.12, x2 + 0.12]) {
            if (g) {
              doGlass3(out3, x3, line + lift2, top, 0.085, 'slim', false);
            } else {
              moulding(pen, x3 - 0.07, x3 + 0.07, line + lift2, top, 0.07, {
                under: false,
                over: false,
              });
            }
          }
        } else if (out.frame !== 'plain') {
          for (const x0 of [x - s, x2]) {
            moulding(pen, x0, x0 + s, e.y, top, 0.055, {
              under: false,
              over: false,
            });
          }
        }
        if (!w2 && out.frame !== 'plain') {
          moulding(pen, x - s, x2 + s, e.y + e.h, e.y + e.h + 0.15, 0.055);
        }
        if (out.frame === 'hood' && g) {
          const top = e.y + e.h + (w2 ? 0.13 : 0.16);
          doGlass(
            out3.at((x + x2) / 2, 0, 0),
            -w / 2 - 0.22,
            w / 2 + 0.22,
            top,
            [
              [0, 0],
              [0.08, 0.01],
              [0.2, 0.09],
              [0.2, 0.14],
              [0, 0.17],
            ],
            [0, 0],
          );
          if (!w2) {
            for (const e of [x - 0.08, x2 + 0.08]) {
              doGlass4(pen, e, top, 0.28, 0.16, 0.12, 0, false);
            }
          }
        } else if (w2) {
          moulding(pen, (x + x2) / 2 - 0.08, (x + x2) / 2 + 0.08, e.y + e.h - 0.05, e.y + e.h + 0.26, 0.12);
        }
      }
      fn(pen, line, line2);
      if (i < count && out.ends !== 'plain') {
        doGlass(
          out3,
          0,
          side.w,
          line2 - line3 * 0.05 - 0.04,
          [
            [0, 0],
            [0.05, 0],
            [0.07, 0.06],
            [0.16, 0.1],
            [0.16, 0.17],
            [0, 0.2],
          ],
          side.ends,
        );
      }
    }
  }
  drawBays2(edge.use(out.metal), side, out, crown, pier, c, s);
  return list;
  function fn(pen, line, top) {
    const pier2 = pier * 0.84;
    const list = [
      [0, pier2],
      [side.w - pier2, side.w],
    ];
    if (out.ends !== 'plain') {
      if (out.centre && s % 2 == 0) {
        const pier = Math.min(pier2, c * (1 - out.share) * 0.7) / 2;
        list.push([side.w / 2 - pier, side.w / 2 + pier]);
      }
      for (const [x0, x] of list) {
        const c = listGlass(side, x0, x);
        const options = {
          under: false,
          over: false,
        };
        if (out2.lod === 1) {
          moulding(pen, x0, x, line, top, 0.06, options, 0, c);
          continue;
        }
        if (out.ends === 'pilaster') {
          moulding(pen, x0, x, line, top, 0.07, options, 0, c);
          moulding(pen, x0, x + (x0 < 0.02 ? 0.05 : 0), top - 0.5, top - 0.28, 0.12, {}, 0, c);
          continue;
        }
        const u = Math.max(2, Math.round((top - line) / 0.42));
        const d = (top - line) / u;
        const f = x0 < 0.02 ? 0 : 1;
        const p = x > side.w - 0.02 ? 0 : 1;
        for (let i = 0; i < u; i++) {
          const n = (x - x0) * (i % 2 ? 0.26 : 0);
          moulding(pen, x0 + n * f, x - n * p, line + i * d + 0.015, line + (i + 1) * d - 0.015, 0.04, {}, 0, c);
        }
      }
    }
  }
}
export function makeCastIron2(random, t, n, year, wall, trim, tint, s) {
  const chance = n >= 3 && t > 6.5 && random.chance(s ? 0.3 : year > 1880 && year < 1902 ? 0.65 : 0.15);
  const each = random.choose([2, 2, 3, 3]);
  return {
    wall,
    trim,
    metal: {
      surface: 'iron.painted',
      tint,
      wear: 0.45,
    },
    sash: random.choose([
      [42, 44, 40],
      [48, 62, 54],
      [66, 52, 44],
      [188, 182, 166],
    ]),
    bay: each * random.between(1.55, 1.95) + 0.3,
    each,
    pier: random.between(0.62, 0.9),
    proud: random.between(0.1, 0.2),
    arcade: chance ? Math.max(2, n - (n > 4 ? 2 : 1) - !!random.chance(0.3)) : 0,
    attic: random.choose([1, 2, 2, 3]),
    head: frameOf(
      random,
      s
        ? [
            [6, 'segment'],
            [2, 'lintel'],
            [1, 'flat'],
          ]
        : [
            [4, 'segment'],
            [4, 'lintel'],
            [2, 'flat'],
          ],
    ),
    top:
      s || year > 1884
        ? frameOf(random, [
            [3, 'corbel'],
            [s ? 1 : 3, 'metal'],
            [s ? 0.5 : 0.2, 'gable'],
          ])
        : 'metal',
    shutters:
      s && random.chance(0.4)
        ? random.choose([
            [64, 72, 62],
            [92, 50, 40],
            [58, 60, 60],
            [72, 84, 88],
          ])
        : null,
    anchors: random.chance(s ? 0.5 : 0.2),
    bands: random.chance(0.4),
    crown: 0.75 + n * 0.06 + random.between(0, 0.25),
    panes: random.choose([
      [1, 1],
      [2, 1],
      [2, 2],
      [3, 2],
    ]),
    room: 'loft',
    pediment: t > 10 && random.chance(0.2) ? 'block' : 'none',
    urns: false,
  };
}
export function drawCastIron2(edge, side, out) {
  const out2 = edge.use(out.wall);
  const kit = edge.use(out.trim);
  const list = [];
  const o = isGlass(side) ? 0 : Math.max(1, Math.round((side.w - out.pier) / (out.bay + out.pier)));
  const s = o ? (side.w - out.pier) / o : 0;
  const c = Math.max(0.1, s - out.pier);
  const l = Math.max(1, Math.round(c / (out.bay / out.each)));
  const u = c / l;
  const d = Math.min(u * 0.74, 1.45);
  const count = side.lines.length - 1;
  const frame = {
    surface: 'wood.painted',
    tint: out.sash,
    wear: 0.5,
  };
  const crown = Math.min(out.crown, (side.top - side.lines[0]) * 0.25);
  const arcade = Math.min(out.arcade, count + (count > 0 ? 0 : 1));
  const list2 = [];
  for (let i = 0; i <= count; i++) {
    const line = side.lines[i];
    const line2 = i < count ? side.lines[i + 1] : side.top;
    const line3 = line2 - line;
    const b = line < glassNumber;
    const lift = (i ? 0 : side.lift) + Math.min(0.95, line3 * 0.24);
    const list3 = [];
    const line4 = i < count ? line3 * 0.14 : Math.max(0.4, crown - 0.15);
    const h = line3 - lift - line4;
    if (h < 0.7) {
      out2.wall(0, side.w, line, line2, []);
      continue;
    }
    const T = i < arcade;
    const E = i === arcade - 1;
    const D = i >= arcade && out.arcade > 0 ? Math.min(l + out.attic - 1, Math.floor(c / 0.85)) : l;
    for (let i = 0; i < o; i++) {
      const pier = out.pier + i * s;
      if (E) {
        const rise = Math.min(c / 2 - 0.1, h * 0.62);
        const h2 = Math.min(h + 0.1, line3 - lift - 0.3);
        list3.push({
          x: pier + 0.1,
          y: line + lift,
          w: c - 0.2,
          h: h2,
          head: 'arch',
          rise,
          depth: 0.32,
          sill: false,
          fill: 'casement',
          panes: [1, 2],
          frame,
          trim: out.trim,
          glass: makeGlass(out2.random, out.room),
        });
        if (!i) {
          list2.push({
            y: line + lift + h2 - rise,
            rise,
          });
        }
      } else {
        for (let i = 0; i < D; i++) {
          const i2 = c / D;
          const w = T ? Math.min(i2 - 0.24, 1.6) : D > l ? Math.min(i2 * 0.66, 0.95) : d;
          const o = D > l;
          list3.push({
            x: pier + (i + 0.5) * i2 - w / 2,
            y: line + lift,
            w,
            h,
            head: o ? 'arch' : T ? 'flat' : out.head,
            rise: !o && !T && out.head === 'segment' ? w * 0.17 : undefined,
            depth: 0.22,
            sill: !T,
            fill: b && !T && out2.random.chance(0.05) ? 'ac' : 'sash',
            panes: out.panes,
            frame,
            trim: out.trim,
            glass: makeGlass(out2.random, out.room),
          });
        }
      }
    }
    if (!i) {
      doGlass5(list3, side, frame);
      doGlass6(kit, side, 0.5, out.proud + 0.04, list3);
    }
    drawGlass(out2, 0, side.w, line, line2, list3, 0.24);
    if (i || !side.lift) {
      list.push(...list3);
    }
    if (out2.lod > 0) {
      continue;
    }
    const pen = out2.pen('solid', {
      shadow: 'near',
    });
    const pen2 = kit.pen('solid', {
      shadow: 'near',
    });
    if (E) {
      for (let i = 0; i < o; i++) {
        out2.arch(out.pier + i * s + c / 2, list2[0].y, c - 0.2, list2[0].rise, {
          ring: 0.36,
          out: out.proud + 0.02,
          keystone: false,
        });
      }
    } else if (T) {
      for (let i = 0; i < o; i++) {
        const pier = out.pier + i * s;
        moulding(pen2, pier + 0.03, pier + c - 0.03, line + lift - 0.16, line + lift, 0.08);
        if (lift > 0.5) {
          for (let i = 0; i < D; i++) {
            doGlass2(
              pen,
              pier + (i * c) / D + 0.14,
              pier + ((i + 1) * c) / D - 0.14,
              line + 0.08,
              line + lift - 0.2,
              0,
              0.03,
              0.05,
            );
          }
        }
      }
    }
    if (out.shutters && b && side.w < 45) {
      drawCastIron4(
        edge.use({
          surface: 'steel.painted',
          tint: out.shutters,
          wear: 0.85,
        }),
        list3,
      );
    }
    if (out.bands && !T && i > 0) {
      doGlass(
        kit,
        0,
        side.w,
        line + lift - 0.24,
        [
          [0, 0],
          [0.045, 0],
          [0.045, 0.13],
          [0, 0.13],
        ],
        side.ends,
      );
    }
    if (out.anchors && i > 0) {
      const pen = edge.use('iron.worn').pen('solid', {
        shadow: 'none',
      });
      for (let i = 0; i <= o; i++) {
        doCastIron(pen, out.pier / 2 + i * s, line - 0.05, out.proud + 0.03);
      }
    }
  }
  const line = side.lines[0];
  const top = out.arcade ? (side.lines[arcade] ?? side.top) - 0.25 : side.top - crown;
  if (out2.lod < 2) {
    const pen = out2.pen('solid', {
      shadow: 'near',
    });
    const pen2 = kit.pen('solid', {
      shadow: 'near',
    });
    for (let i = 0; i <= o; i++) {
      const i2 = i * s;
      const x0 = i ? i2 : 0;
      const w = i < o ? i2 + out.pier : side.w;
      const y = list2[0]?.y;
      const d = listGlass(side, x0, w);
      moulding(
        pen,
        x0,
        w,
        line,
        out.arcade && y ? y : top,
        out.proud,
        {
          under: line > 0.3,
        },
        0,
        d,
      );
      if (out.arcade && y) {
        moulding(
          pen,
          x0,
          w,
          y + 0.2,
          top,
          out.proud,
          {
            under: false,
          },
          0,
          d,
        );
        moulding(pen2, x0 - (i ? 0.05 : 0), w + (i < o ? 0.05 : 0), y - 0.12, y + 0.2, out.proud + 0.06, {}, 0, d);
      }
    }
    if (out.arcade) {
      doGlass(
        kit,
        0,
        side.w,
        top,
        [
          [0, 0],
          [out.proud, 0],
          [out.proud + 0.08, 0.1],
          [out.proud + 0.08, 0.22],
          [0, 0.25],
        ],
        side.ends,
      );
    }
  }
  if (out.top === 'metal') {
    drawBays2(
      edge.use(out.metal),
      side,
      out,
      crown,
      out.pier,
      s / Math.max(1, Math.round(s / 1.6)),
      o * Math.max(1, Math.round(s / 1.6)),
    );
  } else {
    drawCastIron3(out2, kit, side, crown, out);
  }
  return list;
}
function drawCastIron3(out, kit, side, crown, d) {
  const top = side.top - crown;
  if (
    out.lod === 2 ||
    (doGlass(
      out,
      0,
      side.w,
      top,
      [
        [0, 0],
        [d.proud, 0.02],
        [d.proud, 0.1],
        [d.proud + 0.04, 0.12],
        [d.proud + 0.04, crown * 0.42],
        [0.3, crown * 0.46],
        [0.3, crown * 0.6],
        [0.36, crown * 0.62],
        [0.36, crown * 0.76],
        [0.2, crown * 0.8],
        [0.2, crown],
      ],
      side.ends,
      'all',
    ),
    doGlass(
      kit,
      0,
      side.w,
      side.top,
      [
        [0.2, -0.01],
        [0.27, 0],
        [0.27, 0.09],
        [-0.34, 0.11],
        [-0.34, 0],
      ],
      side.ends,
    ),
    out.lod > 0)
  ) {
    return;
  }
  const pen = out.pen('solid', {
    shadow: 'near',
  });
  const s = side.w < 30;
  for (const e of listGlass2(0.1, side.w - 0.1, s ? 0.44 : 0.9)) {
    if (s) {
      doGlass4(pen, e, top + crown * 0.46, crown * 0.34, 0.3, 0.21, 0, false);
    } else {
      moulding(pen, e - 0.16, e + 0.16, top + crown * 0.2, top + crown * 0.46, 0.26, {
        over: false,
      });
    }
  }
}
function drawCastIron4(out, list) {
  const pen = out.pen('solid', {
    shadow: 'near',
  });
  list.forEach((r, index) => {
    if (r.head === 'arch' && r.w > 2) {
      return;
    }
    const a = list[index + 1];
    const o = list[index - 1];
    const s = r.w / 2 - 0.02;
    const h = r.h - (r.rise ?? 0);
    if (!((a && a.x - r.x - r.w < s + 0.1) || (o && r.x - o.x - o.w < s + 0.1))) {
      for (const t of [-1, 1]) {
        if (out.random.chance(0.12)) {
          continue;
        }
        const x0 = t < 0 ? r.x - s - 0.03 : r.x + r.w + 0.03;
        moulding(pen, x0, x0 + s, r.y + 0.02, r.y + h, 0.075, {}, 0.035);
        doGlass2(pen, x0 + 0.05, x0 + s - 0.05, r.y + 0.1, r.y + h * 0.48, 0.075, -0.012, 0.03);
        doGlass2(pen, x0 + 0.05, x0 + s - 0.05, r.y + h * 0.53, r.y + h - 0.08, 0.075, -0.012, 0.03);
      }
    }
  });
}
function doCastIron(pen, x, y, z) {
  const vertex = pen.vertex(x, y, z + 0.05, 0, 0, 1, 0, 0);
  const from = Array.from(
    {
      length: 10,
    },
    (_, index) => {
      const o = (index / 10) * Math.PI * 2;
      const s = index % 2 ? 0.06 : 0.17;
      return pen.vertex(
        x - Math.sin(o) * s,
        y + Math.cos(o) * s,
        z,
        -Math.sin(o) * 0.5,
        Math.cos(o) * 0.5,
        0.7,
        Math.sin(o) * s,
        Math.cos(o) * s,
      );
    },
  );
  for (let i = 0; i < 10; i++) {
    pen.triangle(vertex, from[i], from[(i + 1) % 10]);
  }
}
export function makeCastIron3(random, t, n, year, shaft, trim, o) {
  const s = year >= 1926;
  const lights = o ? random.choose([2, 2, 2, 3]) : random.choose([3, 3, 2, 4]);
  const l = n > 8;
  return {
    base: trim,
    shaft,
    trim,
    spandrel:
      s || (!o && random.chance(0.45))
        ? {
            surface: 'steel.painted',
            tint: random.choose([
              [58, 66, 60],
              [62, 60, 58],
              [78, 88, 82],
              [96, 78, 56],
            ]),
            wear: 0.45,
          }
        : random.chance(0.35)
          ? trim
          : shaft,
    frame: random.choose([
      [44, 46, 44],
      [52, 62, 56],
      [78, 74, 66],
      [34, 34, 36],
    ]),
    bay: o ? lights * random.between(1.35, 1.6) : lights * random.between(1.35, 1.75),
    lights,
    pier: random.between(0.6, 1.05) * (o ? 1 : 0.9),
    proud: random.between(0.12, 0.3),
    minor: o && !s ? random.between(0.3, 0.5) : 0,
    baseRows: n < 4 ? 0 : l ? random.choose([1, 2, 2]) : 1,
    crownRows: n < 5 ? 0 : l ? random.choose([1, 2, 2, 3]) : 1,
    crown: s
      ? 'deco'
      : year > 1916
        ? random.choose(['parapet', 'arches', 'cornice'])
        : random.choose(['cornice', 'arches', 'cornice']),
    high: Math.min(2.4, 1 + n * 0.07),
    ribs: s || random.chance(0.3),
    recess: random.chance(0.5),
    room: o ? 'office' : 'loft',
    mirror: false,
    each: random.choose([1, 1, 2]),
  };
}
export function drawCastIron5(out, side, front) {
  const list = [];
  const count = side.lines.length;
  const a = isGlass(side) ? 0 : Math.max(1, Math.round((side.w - front.pier) / (front.bay + front.pier)));
  const o = a ? (side.w - front.pier) / a : 0;
  const w = Math.max(0.1, o - front.pier);
  const c = Math.max(1, Math.round((w / front.bay) * front.lights));
  const baseRows = side.standing ? 0 : Math.min(front.baseRows, count - 1);
  const crownRows = Math.min(front.crownRows, Math.max(0, count - baseRows - 1));
  const frame = {
    surface: 'steel.painted',
    tint: front.frame,
    wear: 0.35,
  };
  const line = side.lines[baseRows] ?? side.top;
  const line2 = side.lines[count - crownRows] ?? side.top;
  const high = Math.min(front.high, (side.top - side.lines[0]) * 0.2);
  for (let i = 0; i < count; i++) {
    const line = side.lines[i];
    const line2 = i + 1 < count ? side.lines[i + 1] : side.top;
    const line3 = line2 - line;
    const _ = i < baseRows;
    const v = i >= count - crownRows;
    const y = i === count - 1;
    const lift = (i ? 0 : side.lift) + Math.min(1, line3 * 0.26);
    const high2 = y ? Math.max(0.5, Math.min(high, line3 * 0.34)) : line3 * 0.13;
    const h = line3 - lift - high2;
    const out2 = out.use(_ ? front.base : v ? front.trim : front.spandrel);
    const list2 = [];
    if (h < 0.7) {
      out.use(_ ? front.base : front.shaft).wall(0, side.w, line, line2, []);
      continue;
    }
    const T =
      (v && front.crown === 'arches' && i === count - (crownRows > 1 ? 2 : 1)) ||
      (_ && i === baseRows - 1 && front.each === 2);
    for (let i = 0; i < a; i++) {
      const x = front.pier + i * o;
      if (T) {
        const w2 = w - 0.3;
        const h2 = Math.min(h + 0.15, line3 - lift - 0.25);
        list2.push({
          x: x + 0.15,
          y: line + lift,
          w: w2,
          h: h2,
          head: 'arch',
          rise: Math.min(w2 / 2, h2 * 0.5),
          depth: 0.35,
          sill: false,
          fill: 'casement',
          panes: [1, 2],
          frame,
          trim: front.trim,
          glass: makeGlass(out2.random, front.room),
        });
      } else if (front.minor && !_) {
        const w2 = w / c;
        const w3 = w2 - front.minor;
        for (let i = 0; i < c; i++) {
          list2.push({
            x: x + i * w2 + front.minor / 2,
            y: line + lift,
            w: w3,
            h,
            depth: 0.24,
            sill: !front.ribs,
            fill: 'sash',
            frame,
            trim: front.trim,
            glass: makeGlass(out2.random, front.room),
          });
        }
      } else {
        list2.push({
          x,
          y: line + lift,
          w,
          h,
          depth: front.recess ? 0.3 : 0.18,
          sill: false,
          fill: 'sash',
          panes: [c, 1],
          frame,
          trim: front.trim,
          glass: makeGlass(out2.random, front.room),
        });
      }
    }
    if (!i) {
      doGlass5(list2, side, frame);
      doGlass6(out.use(front.base), side, 0.6, front.proud + 0.1, list2);
    }
    drawCastIron7(out2, side, line, line2, list2, !!front.minor && !_);
    if (i || !side.lift) {
      list.push(...list2);
    }
    if (out2.lod > 0) {
      continue;
    }
    const pen = out.use(front.trim).pen('solid', {
      shadow: 'near',
    });
    if (!front.minor || _) {
      for (let i2 = 0; i2 < a; i2++) {
        const pier = front.pier + i2 * o;
        if (i || !side.lift) {
          moulding(pen, pier, pier + w, line + lift - 0.13, line + lift, 0.07, {
            ends: false,
            over: line < 12,
          });
        }
        if (!_ && !v && line < (side.near < 12.5 ? 6 : 18) && front.spandrel !== front.shaft) {
          for (let i = 0; i < c; i++) {
            doGlass2(
              out2.pen('solid', {
                shadow: 'none',
              }),
              pier + (i * w) / c + 0.1,
              pier + ((i + 1) * w) / c - 0.1,
              line + 0.08,
              line + lift - 0.18,
              0,
              0.03,
              0.05,
            );
          }
        }
      }
    }
  }
  if (out.lod < 2) {
    const r = [
      [out.use(front.base), side.lines[0], line, front.proud + 0.06],
      [out.use(front.shaft), line, line2, front.proud],
      [out.use(front.trim), line2, front.crown === 'deco' ? side.top + 0.5 : side.top - high * 0.5, front.proud + 0.03],
    ];
    for (const [out2, line, top, proud] of r) {
      if (top - line < 0.3) {
        continue;
      }
      const pen = out2.pen('solid', {
        shadow: 'near',
      });
      for (let i = 0; i <= a; i++) {
        const w = i < a ? i * o + front.pier : side.w;
        moulding(
          pen,
          i * o,
          w,
          line,
          top,
          proud,
          {
            under: line === side.lines[0] && !side.raised && side.standing,
            over: top > side.top,
          },
          0,
          listGlass(side, i * o, w),
        );
        if (front.ribs && out.lod === 0 && front.pier > 0.5) {
          moulding(
            pen,
            i * o + front.pier * 0.3,
            i * o + front.pier * 0.7,
            line,
            top,
            proud + 0.08,
            {
              under: false,
            },
            proud,
          );
        }
      }
    }
    const kit = out.use(front.trim);
    if (baseRows) {
      doGlass(
        kit,
        0,
        side.w,
        line - 0.3,
        [
          [0, 0],
          [front.proud + 0.08, 0],
          [front.proud + 0.08, 0.2],
          [front.proud + 0.16, 0.26],
          [front.proud + 0.3, 0.32],
          [front.proud + 0.3, 0.44],
          [0, 0.5],
        ],
        side.ends,
        'all',
      );
    }
    if (crownRows) {
      doGlass(
        kit,
        0,
        side.w,
        line2 - 0.2,
        [
          [0, 0],
          [front.proud + 0.05, 0],
          [front.proud + 0.14, 0.1],
          [front.proud + 0.2, 0.14],
          [front.proud + 0.2, 0.26],
          [0, 0.32],
        ],
        side.ends,
      );
    }
    if (side.raised) {
      doGlass(
        kit,
        0,
        side.w,
        side.lines[0],
        [
          [0, 0],
          [front.proud + 0.1, 0],
          [front.proud + 0.18, 0.08],
          [front.proud + 0.18, 0.2],
          [0, 0.24],
        ],
        side.ends,
      );
    }
  }
  drawCastIron6(out, side, front, high, o, a);
  return list;
}
function drawCastIron6(out, side, front, high, i, a) {
  const kit = out.use(front.trim);
  if (kit.lod === 2) {
    return;
  }
  if (front.crown === 'parapet' || front.crown === 'deco') {
    const proud = front.crown === 'deco' ? 0.04 : front.proud + 0.05;
    doGlass(
      kit,
      0,
      side.w,
      side.top - 0.5,
      [
        [0, 0],
        [proud, 0.02],
        [proud, 0.14],
        [proud * 0.5 + 0.02, 0.2],
        [proud * 0.5 + 0.02, 0.5],
        [proud + 0.04, 0.52],
        [proud + 0.04, 0.62],
        [-0.34, 0.64],
        [-0.34, 0.5],
      ],
      side.ends,
    );
    if (front.crown === 'parapet' && kit.lod === 0) {
      for (let i2 = 0; i2 < a; i2++) {
        doGlass2(
          kit.pen('solid', {
            shadow: 'near',
          }),
          front.pier + i2 * i + 0.2,
          (i2 + 1) * i - 0.2,
          side.top - high * 0.85,
          side.top - 0.6,
          0,
          0.05,
          0.06,
        );
      }
    }
    return;
  }
  const high2 = Math.min(1.35, high * 0.62);
  const top = side.top - high * 0.62;
  const l = high * 0.62 + 0.3;
  doGlass(
    kit,
    0,
    side.w,
    top,
    [
      [0, 0],
      [front.proud + 0.04, 0],
      [front.proud + 0.08, 0.08],
      [front.proud + 0.04, 0.14],
      [front.proud + 0.04, l * 0.42],
      [front.proud + 0.14, l * 0.46],
      [front.proud + 0.2, l * 0.56],
      [high2 * 0.9, l * 0.6],
      [high2 * 0.9, l * 0.72],
      [high2 * 0.94, l * 0.76],
      [high2 * 1.02, l * 0.92],
      [high2 * 1.04, l],
      [-0.3, l + 0.03],
      [-0.3, l * 0.6],
    ],
    side.ends,
    'all',
  );
  if (kit.lod > 0) {
    return;
  }
  const pen = kit.pen('solid', {
    shadow: 'near',
  });
  for (const e of listGlass2(
    0.1,
    side.w - 0.1,
    Math.max(side.near < 12.5 ? 1.8 : 0.7, high * (side.top < 45 ? 0.42 : 0.7)),
  )) {
    doGlass4(pen, e, top + l * 0.6, l * 0.34, high2 * 0.82, 0.2, front.proud * 0.5, side.top < 16);
  }
  if (side.top < 45 && side.near >= 12.5) {
    for (const e of listGlass2(0.1, side.w - 0.1, side.top < 26 ? 0.32 : 0.42)) {
      moulding(
        pen,
        e - 0.08,
        e + 0.08,
        top + l * 0.47,
        top + l * 0.565,
        front.proud + 0.24,
        {
          over: false,
        },
        front.proud,
      );
    }
  }
}
function drawCastIron7(out, side, line, line2, i, a) {
  drawGlass(out, 0, side.w, line, line2, i, i[0]?.depth ?? 0.2, null, side.near);
  if (a || out.lod > 0 || line > 3.5 + side.near) {
    return;
  }
  const pen = out.use(i[0]?.frame ?? {}).pen('solid', {
    shadow: 'none',
  });
  for (const e of i) {
    if (e.head !== 'arch' && e.fill === 'sash') {
      const pane = e.panes?.[0] ?? 1;
      const depth = -(e.depth ?? 0.2);
      for (let i = 1; i < pane; i++) {
        const x = e.x + (e.w * i) / pane;
        moulding(
          pen,
          x - 0.07,
          x + 0.07,
          e.y,
          e.y + e.h,
          depth + 0.1,
          {
            under: false,
            over: false,
          },
          depth,
        );
      }
    }
  }
}
export function makeCastIron4(random, t, n, year, wall, trim, o) {
  return {
    wall,
    trim,
    frame: random.choose([
      [52, 54, 54],
      [150, 152, 150],
      [74, 70, 62],
      [206, 202, 192],
    ]),
    kind: n < 3 ? 'taxpayer' : year > 1938 && random.chance(o ? 0.7 : 0.4) ? 'ribbon' : 'punched',
    pitch: random.between(2.1, 3),
    pier: random.between(0.45, 0.8),
    tiles:
      year < 1942 && random.chance(0.5)
        ? random.choose([
            [92, 120, 104],
            [196, 184, 150],
            [60, 84, 110],
            [150, 74, 52],
          ])
        : null,
    stepped: t > 7 && random.chance(0.35),
    band: random.chance(0.5),
    room: o ? 'office' : 'home',
    steel: year < 1950 && random.chance(0.5),
  };
}
export function castIronOf(edge, side, d) {
  const out = edge.use(d.wall);
  const kit = edge.use(d.trim);
  const list = [];
  const count = side.lines.length - 1;
  const frame = {
    surface: 'steel.painted',
    tint: d.frame,
    wear: 0.5,
  };
  const c = Math.max(1, Math.round((side.w - d.pier) / d.pitch));
  const l = (side.w - d.pier) / c;
  const u = side.top - side.lines[0] < 2.4 || isGlass(side);
  for (let i = 0; i <= count; i++) {
    const line = side.lines[i];
    const line2 = i < count ? side.lines[i + 1] : side.top;
    const line3 = line2 - line;
    const lift = (i ? 0 : side.lift) + Math.min(0.95, line3 * 0.28);
    const line4 = i < count ? Math.max(0.3, line3 * 0.14) : Math.max(0.75, line3 * 0.22);
    const h = line3 - lift - line4;
    const list2 = [];
    if (h < 0.75 || u) {
      out.wall(0, side.w, line, line2, []);
      continue;
    }
    const fn = () => ({
      room: d.room,
      blinds: out.random.between(0, 0.7),
    });
    if (d.kind === 'ribbon') {
      const e = Math.max(1, Math.round(side.w / 14));
      const r = (side.w - d.pier) / e;
      for (let i = 0; i < e; i++) {
        list2.push({
          x: d.pier + i * r,
          y: line + lift,
          w: r - d.pier,
          h,
          depth: 0.14,
          sill: false,
          fill: 'fixed',
          panes: [Math.max(1, Math.round((r - d.pier) / 1.35)), 1],
          frame,
          trim: d.trim,
          glass: fn(),
        });
      }
    } else {
      for (let i = 0; i < c; i++) {
        const w = Math.min(l - d.pier, d.steel ? 2.4 : 1.5);
        list2.push({
          x: d.pier / 2 + (i + 0.5) * l - w / 2,
          y: line + lift,
          w,
          h,
          depth: 0.16,
          head: 'flat',
          fill: d.steel && line < 13 ? 'steel' : 'sash',
          panes: d.steel ? [Math.max(2, Math.round(w / 0.6)), 3] : [1, 1],
          frame,
          trim: d.trim,
          glass: fn(),
        });
      }
    }
    if (!i) {
      doGlass5(list2, side, frame);
      doGlass6(kit, side, 0.3, 0.04, list2);
    }
    drawGlass(out, 0, side.w, line, line2, list2, 0.16);
    if (i || !side.lift) {
      list.push(...list2);
    }
    if (out.lod === 0 && d.kind === 'ribbon') {
      for (const e of list2) {
        doGlass(kit, e.x, e.x + e.w, e.y - 0.1, [
          [0, 0],
          [0.07, 0],
          [0.07, 0.1],
          [0, 0.12],
        ]);
        doGlass(kit, e.x, e.x + e.w, e.y + e.h, [
          [0, 0],
          [0.05, 0],
          [0.05, 0.1],
          [0, 0.1],
        ]);
      }
    }
  }
  if (
    out.lod === 2 ||
    (doGlass(
      kit,
      0,
      side.w,
      side.top - 0.02,
      [
        [0, 0],
        [0.06, 0.01],
        [0.06, 0.13],
        [-0.36, 0.15],
        [-0.36, 0],
      ],
      side.ends,
    ),
    d.band &&
      doGlass(
        kit,
        0,
        side.w,
        side.top - Math.min(0.75, (side.top - side.lines[0]) * 0.4),
        [
          [0, 0],
          [0.04, 0],
          [0.04, 0.1],
          [0, 0.1],
        ],
        side.ends,
      ),
    out.lod > 0)
  ) {
    return list;
  }
  if (d.stepped && side.top - side.lines[count] > 0.3) {
    const x = side.w / 2;
    const w = side.w * 0.2;
    out.box(x, side.top + 0.13, -0.17, w * 2, 0.45, 0.3, ['bottom']);
    kit.box(x, side.top + 0.58, -0.17, w * 2 + 0.12, 0.11, 0.42);
  }
  if (d.tiles && !side.standing) {
    const out = edge
      .use({
        surface: 'tile.subway',
        tint: d.tiles,
        wear: 0.4,
      })
      .pen('solid', {
        shadow: 'none',
      });
    const top = side.top - Math.min(0.5, (side.top - side.lines[0]) * 0.25);
    for (const e of listGlass2(d.pier, side.w - d.pier, 2.6)) {
      const t = 0.17;
      const n = [
        [e, top - t],
        [e + t, top],
        [e, top + t],
        [e - t, top],
      ].map(([x, y]) => out.vertex(x, y, 0.012, 0, 0, 1, x, y));
      out.quad(n[0], n[1], n[2], n[3]);
    }
  }
  return list;
}
