// @ts-nocheck
import {
  brightnessOf,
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

const baysList = [
  [16, [226, 217, 196]],
  [14, [232, 229, 220]],
  [10, [206, 204, 196]],
  [9, [214, 198, 168]],
  [6, [190, 180, 160]],
  [5, [168, 172, 172]],
  [4, [92, 106, 116]],
  [4, [62, 66, 68]],
  [3, [54, 72, 62]],
  [3, [124, 66, 52]],
  [2, [150, 126, 98]],
  [2, [44, 52, 66]],
];
const baysList2 = [
  [0, 0],
  [0.07, 0.02],
  [0.1, 0.06],
  [0.1, 0.11],
  [0, 0.12],
];
const listBays = (e, t) => [
  [0, 0],
  [0.09, 0],
  [0.09, e * 0.16],
  [0.12, e * 0.17],
  [0.12, e * 0.32],
  [0.07, e * 0.34],
  [0.07, e * 0.6],
  [t * 0.5, e * 0.7],
  [t * 0.62, e * 0.78],
  [t * 0.94, e * 0.8],
  [t, e * 0.86],
  [t, e * 0.97],
  [0, e],
];
export const baysNumber = 0.45;
export function baysOf(random) {
  let random2 = random() * baysList.reduce((sum, t) => sum + t[0], 0);
  for (const [e, n] of baysList) {
    if ((random2 -= e) < 0) {
      return n;
    }
  }
  return baysList[0][1];
}
export function makeBays(random, t, n, year, tint) {
  const a = year > 1882;
  const tint2 = tint ?? baysOf(random);
  const head = a
    ? random.chance(0.8)
      ? 'flat'
      : 'soft'
    : random.chance(0.45)
      ? 'soft'
      : random.chance(0.5)
        ? 'flat'
        : 'arch';
  const order = a
    ? random.choose(['slim', 'slim', 'square', 'corinthian'])
    : random.choose(['corinthian', 'corinthian', 'doric', 'slim']);
  const pitch = head === 'arch' ? random.between(1.7, 2.05) : a ? random.between(1.75, 2.5) : random.between(1.6, 2.1);
  return {
    colour: tint2,
    sash:
      brightnessOf(tint2) > 0.6
        ? random.choose([
            [44, 46, 44],
            [70, 66, 58],
            [218, 212, 198],
            [52, 62, 56],
          ])
        : random.choose([
            [32, 32, 32],
            [206, 200, 184],
          ]),
    order,
    head,
    pitch,
    group: t > 13 ? random.choose([0, 0, 2, 3]) : 0,
    pier: Math.min(0.85, Math.max(0.42, t * random.between(0.045, 0.065))),
    stacked: random.chance(0.55),
    bold: random.between(0.36, 0.46),
    crown: Math.min(1.75, 0.95 + n * 0.1 + random.between(0, 0.25)),
    pediment: t > 9 ? random.choose(['none', 'none', 'none', 'round', 'gable', 'block']) : 'none',
    urns: random.chance(0.3),
    panes: random.chance(0.3) ? 2 : 1,
    wear: random.between(0.2, 0.5),
    room: 'loft',
  };
}
export function drawBays(edge, side, out) {
  const trim = {
    surface: 'iron.painted',
    tint: out.colour,
    wear: out.wear,
  };
  const out2 = edge.use(trim);
  const list = [];
  const pier = isGlass(side) ? side.w * 0.5 : Math.min(out.pier, side.w * 0.12);
  const w = side.w - 2 * pier;
  const c = isGlass(side) ? 0 : Math.max(1, Math.round(w / out.pitch));
  const l = c ? w / c : 1;
  const u = Math.min(0.5, Math.max(0.3, l * 0.25));
  const frame = {
    surface: 'wood.painted',
    tint: out.sash,
    wear: out.wear,
  };
  const crown = Math.min(out.crown, (side.top - side.lines[0]) * 0.3);
  const count = side.lines.length - 1;
  const fn = (e) => out.group > 0 && e > 0 && e < c && e % out.group === 0 && c - e >= out.group;
  for (let i = 0; i <= count; i++) {
    const line = side.lines[i];
    const line2 = i < count ? side.lines[i + 1] : side.top;
    const line3 = line2 - line;
    const v = line < 9.5;
    const y = line < glassNumber;
    const b = i < count ? Math.min(0.62, Math.max(0.34, line3 * 0.135)) : Math.max(0.3, crown - 0.45);
    const lift = (i ? 0 : side.lift) + Math.min(0.75, Math.max(0.3, line3 * 0.15));
    const y2 = line + lift;
    const top = line2 - b;
    const top2 = top - y2;
    if (top2 < 0.8) {
      out2.wall(0, side.w, line, line2, []);
      continue;
    }
    const w = l - u;
    const E = out.head === 'arch';
    const w2 = E ? w / 2 : out.head === 'soft' ? w * 0.2 : 0;
    const O = E ? 0.16 : out.head === 'soft' ? 0.1 : 0.02;
    const list2 = [];
    for (let i = 0; i < c; i++) {
      list2.push({
        x: pier + i * l + u / 2,
        y: y2,
        w,
        h: top2 - O,
        depth: 0.34,
        sill: false,
        head: E ? 'arch' : w2 ? 'segment' : 'flat',
        rise: w2 || undefined,
        fill: 'sash',
        panes: [out.panes, 1],
        frame,
        trim,
        glass: makeGlass(out2.random, out.room),
      });
    }
    if (!i) {
      doGlass5(list2, side, frame);
      doGlass6(out2, side, 0.12, 0.1, list2);
    }
    drawGlass(out2, 0, side.w, line, line2, list2, 0.34);
    if (i || !side.lift) {
      list.push(...list2);
    }
    const pen =
      out2.lod < 2
        ? out2.pen('solid', {
            shadow: 'near',
          })
        : null;
    if (!pen) {
      continue;
    }
    const top3 = E ? top - O - w2 : top;
    const M = u * out.bold;
    for (let i2 = 1; i2 < c; i2++) {
      const pier2 = pier + i2 * l;
      if (fn(i2)) {
        const e = Math.min(u * 0.45, 0.21);
        fn2(pen, pier2 - e, pier2 + e, line, line2, lift, top);
      } else {
        if (out2.lod === 0) {
          moulding(pen, pier2 - M * 1.55, pier2 + M * 1.55, line, y2, M * 1.55, {
            under: !i,
          });
        }
        doGlass3(out2, pier2, y2, top3, M, out.order, v);
        if (E && out2.lod === 0) {
          moulding(pen, pier2 - M * 0.9, pier2 + M * 0.9, top3, top, 0.05, {
            under: false,
            over: false,
          });
        }
      }
    }
    if (c) {
      fn2(pen, 0, pier * 0.9, line, line2, lift, top);
      fn2(pen, side.w - pier * 0.9, side.w, line, line2, lift, top);
    } else {
      fn2(pen, 0, side.w, line, line2, lift, top);
    }
    if (out2.lod === 0) {
      doGlass(out2, pier, side.w - pier, y2 - 0.12, baysList2, [0, 0], 'none');
      for (let i = 0; i < c; i++) {
        const t = pier + i * l + u / 2;
        const n = t + w / 2;
        if (y && lift > 0.42) {
          doGlass2(pen, t + 0.06, t + w - 0.06, line + 0.06, y2 - 0.16, 0, 0.03, 0.045);
        }
        if (
          E &&
          (moulding(pen, n - 0.07, n + 0.07, top - O - 0.02, top, 0.11, {
            over: false,
          }),
          y)
        ) {
          for (const x of [t + 0.035, t + w - 0.035]) {
            out2.lathe(
              x,
              y2,
              -0.06,
              [
                [0.055, 0],
                [0.05, top3 - y2 - 0.12],
                [0.085, top3 - y2],
              ],
              8,
            );
          }
        }
      }
    }
    if (i < count) {
      doGlass(out2, 0, side.w, top, listBays(b, Math.min(0.34, 0.2 + line3 * 0.03)), side.ends, 'all');
    }
  }
  drawBays2(out2, side, out, crown, pier, l, c);
  return list;
  function fn2(pen, x0, x, line, top, c, top2) {
    const proud = 0.07;
    const point = listGlass(side, x0, x);
    const pier = point[0] || x0 < 0.02 ? x0 : x0 - 0.025;
    const w = point[1] || x > side.w - 0.02 ? x : x + 0.025;
    const options = {
      under: false,
      over: false,
    };
    if (out2.lod > 0) {
      moulding(pen, x0, x, line, top, proud, options, 0, point);
    } else {
      moulding(
        pen,
        pier,
        w,
        line,
        line + c,
        0.12000000000000001,
        {
          under: line === side.lines[0],
        },
        0,
        point,
      );
      moulding(
        pen,
        pier,
        w,
        top2 - 0.2,
        top2,
        0.13,
        {
          over: false,
        },
        0,
        point,
      );
      if (out.stacked && line < 12.5) {
        const line2 = line + c;
        const top = top2 - 0.2;
        const i = Math.max(3, Math.round((top - line2) / 0.42));
        const s = (top - line2) / i;
        for (let i2 = 0; i2 < i; i2++) {
          moulding(
            pen,
            x0,
            x,
            line2 + i2 * s + 0.02,
            line2 + (i2 + 1) * s - 0.02,
            i2 % 2 ? proud : 0.095,
            {},
            0,
            point,
          );
        }
      } else {
        moulding(pen, x0, x, line + c, top2 - 0.2, proud, options, 0, point);
        const t = (x - x0) * 0.16;
        doGlass2(pen, x0 + t, x - t, line + c + 0.16, top2 - 0.38, proud, 0.018, 0.035);
      }
    }
  }
}
export function drawBays2(kit, side, out, crown, pier, a, o) {
  const top = side.top - crown + baysNumber;
  const top2 = side.top + baysNumber;
  const crown2 = Math.min(1.05, crown * 0.62);
  const top3 = top2 - top;
  if (kit.lod === 2) {
    if (crown > 1) {
      moulding(
        kit.pen('solid'),
        -crown2 * 0.6 * side.ends[0],
        side.w + crown2 * 0.6 * side.ends[1],
        top + top3 * 0.6,
        top2,
        crown2 * 0.6,
      );
    }
    return;
  }
  doGlass(
    kit,
    0,
    side.w,
    top,
    [
      [0, 0],
      [0.1, 0],
      [0.1, 0.1],
      [0.14, 0.12],
      [0.14, 0.2],
      [0.08, 0.22],
      [0.08, top3 * 0.6],
      [0.16, top3 * 0.64],
      [0.2, top3 * 0.7],
      [crown2 * 0.8, top3 * 0.72],
      [crown2 * 0.8, top3 * 0.82],
      [crown2 * 0.88, top3 * 0.86],
      [crown2 * 0.98, top3 * 0.96],
      [crown2, top3 * 0.97],
      [crown2, top3],
      [-0.25, top3 + 0.02],
      [-0.25, top3 - baysNumber],
    ],
    side.ends,
    'all',
  );
  const pen = kit.pen('solid', {
    shadow: 'near',
  });
  if (kit.lod === 0) {
    const list = o ? listGlass2(pier, side.w - pier, a > 1.9 ? a / 2 : a, true) : [side.w / 2];
    const top2 = top3 * 0.56;
    for (const r of list) {
      doGlass4(pen, r, top + top3 * 0.715, top2, crown2 * 0.76, 0.17, 0.07, side.top < 16);
    }
    if (o) {
      for (const e of [pier * 0.32, side.w - pier * 0.32]) {
        doGlass4(pen, e, top + top3 * 0.715, top3 * 0.68, crown2 * 0.8, pier * 0.5, 0.07, true);
      }
    }
    for (let i = 0; i + 1 < list.length; i++) {
      const n = list[i] + 0.16;
      const r = list[i + 1] - 0.16;
      if (r - n > 0.3) {
        doGlass2(pen, n, r, top + 0.27, top + top3 * 0.57, 0.08, 0.02, 0.035);
        for (const e of listGlass2(n - 0.05, r + 0.05, 0.3)) {
          moulding(
            pen,
            e - 0.055,
            e + 0.055,
            top + top3 * 0.645,
            top + top3 * 0.72,
            crown2 * 0.55,
            {
              over: false,
            },
            0.1,
          );
        }
      }
    }
  }
  if (out.pediment !== 'none' && side.w > 7) {
    const x = side.w / 2;
    const width = Math.min(side.w * 0.45, o % 2 ? a * 3 : a * 4, 6.5);
    const out2 = kit.at(0, 0, crown2 * 0.55);
    const y = top2 + 0.01;
    if (out.pediment === 'block') {
      out2.box(x, y, -0.3, width, 0.95, 0.5, ['bottom']);
      out2.cornice(
        [
          [x - width / 2, -0.55],
          [x - width / 2, -0.05],
          [x + width / 2, -0.05],
          [x + width / 2, -0.55],
        ],
        y + 0.95,
        'simple',
        0.32,
      );
    } else {
      out2.pediment(x, y, width, width * (out.pediment === 'round' ? 0.2 : 0.24), 0.12, {
        round: out.pediment === 'round',
      });
      drawBays3(out2, x, y, width, width * (out.pediment === 'round' ? 0.2 : 0.24) + 0.1, out.pediment === 'round');
    }
  }
  if (out.urns && o && kit.lod === 0) {
    for (const x of [pier / 2, side.w - pier / 2]) {
      kit.lathe(
        x,
        top2,
        crown2 * 0.45,
        [
          [0.2, 0],
          [0.2, 0.16],
          [0.08, 0.24],
          [0.07, 0.32],
          [0.22, 0.52],
          [0.25, 0.68],
          [0.16, 0.8],
          [0.18, 0.84],
          [0, 1.04],
        ],
        10,
      );
    }
  }
}
function drawBays3(out, x, y, width, i, a) {
  const width2 = width / 2;
  const s = a ? 8 : 2;
  const from = Array.from(
    {
      length: s + 1,
    },
    (_, index) => {
      const c = (index / s) * 2 - 1;
      return [x + c * width2, y + i * (a ? 1 - c * c : 1 - Math.abs(c)), -0.02];
    },
  );
  out.face([[x + width2, y, -0.02], [x - width2, y, -0.02], ...from.slice(1, -1)]);
}
