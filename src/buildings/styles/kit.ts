// @ts-nocheck
import { doWindows5, drawWindows13 } from '../../core/make/windows.ts';
import { drawPanes, listPanes, panesOf, setPaneSurface } from '../../surfaces/glass/panes.ts';
import { lookOf } from '../../core/make/make.ts';
import { drawIronwork6, drawIronwork7, ironworkNumber, ironworkNumber2, ironworkNumber3 } from './ironwork.ts';
import { drawLedge, drawQuad, wallQuad } from '../quads.ts';

const kitNumber = 12.5;
const kitList = [255, 255, 255];
export const kitList2 = [
  [226, 224, 216],
  [40, 38, 36],
  [62, 46, 38],
  [206, 200, 184],
  [42, 54, 46],
  [88, 84, 78],
  [30, 30, 32],
];
export const kitList3 = [
  [28, 29, 30],
  [28, 29, 30],
  [34, 40, 36],
  [58, 36, 32],
  [52, 52, 54],
];
export const makeGlass = (random) => ({
  room: 'home',
  blinds: 0.2 + random() * 0.5,
});
export function kitOf(count, bay, n = 0.35, pairs = 0) {
  const i = Math.max(count < 1.7 ? 0 : 1, Math.round((count - n * 2) / bay));
  const a = (count - n * 2) / Math.max(1, i);
  const list = [];
  for (let i2 = 0; i2 < i; i2++) {
    list.push(n + (i2 + 0.5) * a + (pairs && i % 2 == 0 ? (i2 % 2 ? -1 : 1) * pairs * a : 0));
  }
  return list;
}
export function kitOf2(side) {
  const fn = (meshStandardMaterial) => {
    const side2 = meshStandardMaterial.side;
    const r = side2.nx * side.nx + side2.nz * side.nz;
    return (
      side2.seen &&
      r > 0.75 &&
      r < 0.999 &&
      side2.length < 2.3 &&
      side2.length > side.length * 0.6 &&
      side2.length < side.length * 1.7
    );
  };
  return side.length > 2.3 || side.length < 0.35 || !(fn(side.left) || fn(side.right))
    ? null
    : side.length > 0.72 && (side.length > 1.3 || side.index % 2 == 0)
      ? 'window'
      : 'wall';
}
export function fromOf(front, side, list, fn) {
  const list2 = [];
  for (let i = 1; i + 1 < front.levels.length; i++) {
    if (!(front.levels[i] < side.start - 0.06)) {
      list.forEach((n, index) => {
        const s = fn(i, index, n, front.levels[i], front.levels[i + 1]);
        if (s && s.y > side.pave(n) + 0.3 && s.y > side.start) {
          list2.push(s);
        }
      });
    }
  }
  return list2;
}
function kitOf3(from, t, n) {
  for (let i = 0, i2 = t; i < 6; i++) {
    const from2 = from.filter((e) => e.y > i2);
    if (from2.length < 4) {
      return null;
    }
    const r = from2.reduce((sum, t) => Math.min(sum, t.y), Infinity) - 0.14;
    const from3 = from.filter((e) => e.y < r && e.y + e.h >= r);
    if (!from3.length) {
      return from2.every(n) ? r : null;
    }
    i2 = from3.reduce((sum, t) => Math.max(sum, t.y + t.h), i2);
  }
  return null;
}
export function drawKit(out, x0, count, start, level, from) {
  if (!(count - x0 < 0.01 || level - start < 0.01)) {
    if (out.lod === 0) {
      const start2 = kitOf3(from, kitNumber, (e) => e.head !== 'arch' && e.head !== 'pointed');
      if (start2 === null || start2 < start + 0.1) {
        out.wall(x0, count, start, level, from);
        return;
      }
      out.wall(
        x0,
        count,
        start,
        start2,
        from.filter((e) => e.y < start2),
      );
      drawKit2(
        out,
        x0,
        count,
        start2,
        level,
        from.filter((e) => e.y > start2),
        0.02,
      );
    } else {
      drawKit2(out, x0, count, start, level, from, 0.05);
    }
  }
}
function drawKit2(out, x0, count, start, roof, from, z) {
  wallQuad(out.pen('solid'), x0, count, start, roof, 0);
  if (out.lod === 2) {
    return;
  }
  const pen = out.pen('glass', {
    shadow: 'none',
  });
  const look = lookOf(out);
  const list = listPanes(look);
  const fn = (look) => listPanes(look).some((e, index) => Math.abs(e - list[index]) > 22);
  for (const text of from) {
    const fill = text.fill ?? 'sash';
    const w = text.head === 'arch' ? text.w * 0.3 : text.head === 'segment' ? text.w * 0.08 : 0;
    if (fill !== 'none') {
      if (fill === 'door' || fill === 'doors' || fill === 'shutter' || fill === 'louvre' || fill === 'brick') {
        wallQuad(
          out
            .use(
              fill === 'brick'
                ? {}
                : (text.frame ?? {
                    surface: 'wood.painted',
                    tint: [44, 40, 36],
                  }),
            )
            .pen('solid', {
              shadow: 'none',
            })
            .shade(0.8),
          text.x,
          text.x + text.w,
          text.y,
          text.y + text.h - w,
          z,
        );
      } else {
        const n = text.glass?.tint ? null : panesOf(text);
        const tint = text.glass?.tint ?? kitList;
        const random = out.random();
        if (n) {
          drawPanes(
            pen,
            text.frame,
            text.x,
            text.x + text.w,
            text.y,
            text.y + text.h - w,
            z,
            text.glass,
            random,
            n,
            look,
          );
        } else {
          pen.tint(tint[0], tint[1], tint[2]).shade(0.85);
          setPaneSurface(pen, text.glass, random);
          wallQuad(pen, text.x, text.x + text.w, text.y, text.y + text.h - w, z, 0, 0);
        }
      }
      if (out.lod === 0) {
        const pen = text.trim
          ? out.use(text.trim).pen('solid', {
              shadow: 'near',
            })
          : null;
        const ends = text.y < 22;
        if (pen && text.sill !== false && fill !== 'brick') {
          if (ends) {
            drawLedge(pen, text.x - 0.07, text.x + text.w + 0.07, text.y - 0.11, text.y + 0.01, 0, 0.07, {
              ends: false,
            });
          } else {
            wallQuad(pen, text.x - 0.07, text.x + text.w + 0.07, text.y - 0.11, text.y + 0.01, 0.05);
          }
        }
        if (pen && text.head === 'segment') {
          drawWindows13(
            pen,
            {
              ...text,
              h: text.h - w,
              rise: text.w * 0.16,
            },
            4,
            Math.min(0.26, 0.1 + text.w * 0.08),
            0.05,
            false,
            true,
          );
        } else if (pen && text.head && text.head !== 'flat') {
          drawLedge(pen, text.x - 0.1, text.x + text.w + 0.1, text.y + text.h, text.y + text.h + 0.22, 0, 0.05, {
            ends: false,
            over: false,
          });
          if (text.head === 'hood' || text.head === 'pediment') {
            drawLedge(
              pen,
              text.x - 0.2,
              text.x + text.w + 0.2,
              text.y + text.h + 0.2,
              text.y + text.h + 0.33,
              0,
              0.17,
              {
                ends,
              },
            );
          } else if (text.head === 'keystone') {
            doWindows5(pen, text.x + text.w / 2, text.y + text.h - 0.03, text.y + text.h + 0.28, 0.09, 0.13, 0.1, true);
          }
        }
        if (fill === 'ac') {
          const pen = out
            .use({
              surface: 'panel.metal',
              tint: [196, 192, 180],
              wear: 0.7,
            })
            .pen('solid', {
              shadow: 'near',
            });
          const x = text.x + text.w / 2;
          drawLedge(pen, x - 0.3, x + 0.3, text.y + 0.03, text.y + 0.42, 0, 0.18, {
            under: ends,
          });
          pen.surface('mesh.dark', 0.5).tint(150, 150, 145);
          wallQuad(pen, x - 0.26, x + 0.26, text.y + 0.07, text.y + 0.38, 0.185);
        }
      } else if (text.head && text.head !== 'flat' && text.trim && fn(text.trim)) {
        const n =
          text.head === 'lintel' || text.head === 'keystone'
            ? 0.22
            : text.head === 'segment' || text.head === 'arch'
              ? 0.14
              : 0.34;
        wallQuad(
          out.use(text.trim).pen('solid', {
            shadow: 'none',
          }),
          text.x - 0.1,
          text.x + text.w + 0.1,
          text.y + text.h - w + 0.01,
          text.y + text.h - w + n,
          z,
        );
      }
    }
  }
}
export function drawKit3(out, t, tint = [36, 36, 36]) {
  const out2 = out.upTo(0);
  if (!out2) {
    return;
  }
  const pen = out2
    .use({
      surface: 'iron.painted',
      tint,
      wear: 0.5,
    })
    .pen('solid', {
      shadow: 'none',
    });
  const foot = t.y + 0.06;
  const o = Math.min(0.62, t.h * 0.4);
  const z = t.y > kitNumber ? 0.05 : 0.02;
  for (const foot2 of [foot, foot + o]) {
    wallQuad(pen, t.x, t.x + t.w, foot2, foot2 + 0.022, z + 0.004);
  }
  const c = Math.max(3, Math.round(t.w / 0.13));
  for (let i = 1; i < c; i++) {
    const x = t.x + (t.w * i) / c;
    wallQuad(pen, x - 0.007, x + 0.007, foot, foot + o, z);
  }
}
export function drawKit4(out, t, iron = [30, 31, 32]) {
  const out2 = out.upTo(0);
  if (!out2) {
    return;
  }
  const pen = out2
    .use({
      surface: 'iron.painted',
      tint: iron,
      wear: 0.5,
    })
    .pen('solid', {
      shadow: 'near',
    });
  const x0 = t.x - 0.04;
  const x1 = t.x + t.w + 0.04;
  const foot = t.y + 0.03;
  const head = t.y + t.h - 0.05;
  for (const foot2 of [foot, foot + (head - foot) * 0.5, head]) {
    drawLedge(pen, x0, x1, foot2, foot2 + 0.03, 0, 0.07, {
      ends: false,
    });
  }
  const l = Math.max(4, Math.round((x1 - x0) / 0.125));
  for (let i = 0; i <= l; i++) {
    const x0_2 = x0 + ((x1 - x0) * i) / l;
    wallQuad(pen, x0_2 - 0.009, x0_2 + 0.009, foot, head, 0.05800000000000001);
  }
}
export function drawKit5(out, pave, n) {
  const r = Math.max(1, Math.round(n.rise / ironworkNumber));
  const rise = n.rise / r;
  const rise2 = rise / ironworkNumber;
  const o = r >= 3 && r <= 12;
  const s = o ? ironworkNumber2 * rise2 : ironworkNumber2;
  const out2 = out.use(n.stone);
  const out3 = n.out;
  const out4 = out3 + r * s;
  const d = n.cheeks ? 0.3 : 0;
  out2.steps(n.x, pave, out4, n.width, r, rise, s, {
    cheeks: n.cheeks,
  });
  const pave2 = pave + n.rise;
  const width = n.width + d * 2;
  if (out3 > 0.02) {
    out2.box(n.x, pave - 0.2, out3 / 2, width, n.rise + 0.2, out3, ['back', 'bottom', ...(r > 1 ? ['front'] : [])]);
    out.deck([
      [n.x - width / 2, pave2, out3],
      [n.x + width / 2, pave2, out3],
      [n.x + width / 2, pave2, 0],
      [n.x - width / 2, pave2, 0],
    ]);
  }
  const out5 = out.upTo(0);
  if (out5 && n.rise > 0.5) {
    const out = out5.use({
      surface: 'iron.painted',
      tint: n.iron,
      wear: 0.4,
    });
    const s = 0.86;
    for (const c of [-1, 1]) {
      const x = n.x + c * (n.width / 2 + (n.cheeks ? 0.15 : -0.06));
      const rise3 = n.cheeks ? rise + 0.12 : 0;
      if (o) {
        drawIronwork7(out5, x, pave + rise3, out4, r, rise2, n.iron);
        if (
          out3 > 0.25 &&
          !drawIronwork6(
            out5,
            [
              [x, pave2 + rise3, out3],
              [x, pave2 + rise3, 0.03],
            ],
            n.iron,
            0.86 * rise2,
          )
        ) {
          out.railing(
            [
              [x, pave2 + rise3, out3],
              [x, pave2 + rise3, 0.03],
            ],
            ironworkNumber3 * rise2,
            'picket',
          );
        }
        if (rise3) {
          out.box(x, pave, out4 + 0.05, 0.11, rise3 + 0.02, 0.11, ['top', 'bottom']);
        }
      } else {
        out.railing(
          out3 > 0.25
            ? [
                [x, pave + rise3, out4],
                [x, pave2 + rise3, out3],
                [x, pave2 + rise3, 0.03],
              ]
            : [
                [x, pave + rise3, out4],
                [x, pave2 + rise3, out3],
              ],
          s,
          'picket',
        );
        out.box(x, pave, out4 + 0.05, 0.11, s + rise3 + 0.16, 0.11, ['bottom']);
        out.lathe(
          x,
          pave + s + rise3 + 0.16,
          out4 + 0.05,
          [
            [0.035, 0],
            [0.085, 0.05],
            [0.085, 0.11],
            [0, 0.17],
          ],
          8,
        );
      }
    }
    out5.stop(
      [
        [n.x - width / 2, 0],
        [n.x - width / 2, out4],
      ],
      n.rise + 0.9,
    );
    out5.stop(
      [
        [n.x + width / 2, out4],
        [n.x + width / 2, 0],
      ],
      n.rise + 0.9,
    );
  }
  return out4;
}
export function drawKit6(out, side, x, x2, i, iron, stone, point = [true, true], c = 0.95) {
  if (x2 - x < 0.5) {
    return;
  }
  const pave = side.pave(x);
  const pave2 = side.pave(x2);
  const pave3 = Math.min(pave, pave2);
  const list = [
    [x, pave, 0.02],
    [x, pave, i],
    [x2, pave2, i],
    [x2, pave2, 0.02],
  ].slice(+!point[0], point[1] ? 4 : 3);
  for (let i = 0; i + 1 < list.length; i++) {
    const [point, point2] = [list[i], list[i + 1]];
    const i2 = Math.abs(point2[0] - point[0]) < 0.01;
    const a = i2 ? Math.abs(point2[2] - point[2]) : point2[0] - point[0];
    if (out.lod === 1) {
      if (!i2) {
        drawLedge(
          out.use(stone).pen('solid'),
          point[0],
          point2[0],
          pave3 - 0.1,
          pave3 + 0.12 + Math.max(pave, pave2) - pave3,
          point[2] - 0.08,
          point[2] + 0.08,
          {
            under: false,
            ends: false,
          },
        );
      }
    } else {
      out
        .use(stone)
        .box(
          (point[0] + point2[0]) / 2,
          pave3 - 0.1,
          (point[2] + point2[2]) / 2,
          i2 ? 0.16 : a + 0.16,
          0.22 + Math.max(pave, pave2) - pave3,
          i2 ? a - 0.16 : 0.16,
          ['bottom'],
        );
    }
  }
  const p = list.map((point) => [point[0], Math.max(pave, pave2) + 0.12, point[2]]);
  if (out.lod === 0 && !drawIronwork6(out, p, iron, c)) {
    out
      .use({
        surface: 'iron.painted',
        tint: iron,
        wear: 0.4,
      })
      .railing(p, c, 'picket');
  }
  out.stop(
    list.map((point) => [point[0], point[2]]),
    c,
  );
}
export function drawKit7(out, side, n, trim, from = []) {
  const a = from
    .filter((e) => e.y < side.pave(e.x + e.w / 2) + n)
    .map((e) => [e.x - 0.14, e.x + e.w + 0.14])
    .sort((a, b) => a[0] - b[0]);
  const out2 = out.use(trim).pen('solid', {
    shadow: 'none',
  });
  const z = out.lod ? 0.06 : 0.053;
  let c = 0;
  for (const [r, i] of [...a, [side.length, side.length]]) {
    const a = Math.max(1, Math.ceil((r - c) / 9));
    const l = (r - c) / a;
    if (l > 0.12) {
      for (let i = 0; i < a; i++) {
        const i2 = c + i * l;
        const a = i2 + l;
        const pave = side.pave(i2);
        const pave2 = side.pave(a);
        const f = [
          [i2, pave - 0.12, 0.75],
          [a, pave2 - 0.12, 0.75],
          [a, pave2 + n, 0.25],
          [i2, pave + n, 0.25],
        ].map(([x, y, n]) => {
          out2.data(0.3, n, 0, 0.4);
          return out2.vertex(x, y, z, 0, 0, 1, x, y);
        });
        out2.quad(f[0], f[1], f[2], f[3]);
        if (out.lod === 0) {
          drawQuad(out2, [i2, pave + n, z], [a, pave2 + n, z], [a, pave2 + n + 0.03, 0], [i2, pave + n + 0.03, 0]);
        }
      }
    }
    c = Math.max(c, i);
  }
}
export function drawKit8(out, t, n, start, roof, a = 0.06) {
  for (const o of t) {
    out.pilaster(o, start, roof, n, a, 'plain');
  }
}
