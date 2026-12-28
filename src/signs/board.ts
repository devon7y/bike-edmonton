// @ts-nocheck
import { drawStreetSigns7, streetSignsTable4 } from './street-signs.ts';
import { facesOf, facesOf4, facesOf5 } from './faces.ts';
import { artPiecesOf2 } from './art-pieces.ts';
import { drawLettering2, drawLettering4, drawLettering5, drawLettering6, isLettering } from './lettering.ts';

const boardList = [34, 38, 44];
const boardList2 = [236, 226, 200];
const boardList3 = [214, 170, 84];
const boardOf = (ink, board) =>
  Math.hypot((ink[0] - board[0]) * 0.55, (ink[1] - board[1]) * 0.77, (ink[2] - board[2]) * 0.33) / 255;
const brightnessOf = (rgb) => (rgb[0] * 0.3 + rgb[1] * 0.59 + rgb[2] * 0.11) / 255;
const boardList4 = [
  [255, 66, 60],
  [80, 200, 255],
  [255, 190, 70],
  [255, 90, 190],
  [90, 255, 150],
];
export function drawBoard(out, x, y, z, width, height, sign) {
  const fn = sign.art ? streetSignsTable4[sign.art] : undefined;
  if (fn) {
    fn(out.at(x, y, z), width, height, sign);
    return;
  }
  if (sign.text && (sign.letters === 'street' || sign.letters === 'street.old') && sign.board !== null) {
    drawStreetSigns7(out.at(x, y, z), sign.text, width, height, {
      board: sign.board,
      ink: sign.ink,
      old: sign.letters === 'street.old',
    });
    return;
  }
  const lit = sign.lit ?? 'none';
  const board = sign.board === null ? null : (sign.board ?? boardList);
  const raised = sign.raised ?? 0.05;
  if (out.lod === 2 && height < 1.5 && width < 6) {
    return;
  }
  let z2 = z;
  if (board) {
    z2 = z + Math.max(0.004, raised);
    drawBoard2(out, x, y, z, width, height, z2, board, lit === 'box');
  }
  if (sign.art && drawBoard5(out, sign.art, x, y, z2 + 0.004, width, height, sign)) {
    if (!sign.text) {
      return;
    }
  } else if (!sign.text) {
    return;
  }
  drawBoard3(out, sign.text, x, y, z2 + 0.004, width, height, sign, board !== null, board ? 0 : raised);
}
function drawBoard2(out, x, y, z, width, height, z2, tint, c) {
  const depth = z2 - z;
  if (!c) {
    const out2 = out.use({
      surface: 'paint.gloss',
      tint,
      wear: 0.35,
    });
    if (out.lod === 0) {
      out2.box(x, y - height / 2, z + depth / 2, width, height, depth, ['back']);
    } else {
      out2.face([
        [x - width / 2, y - height / 2, z2],
        [x + width / 2, y - height / 2, z2],
        [x + width / 2, y + height / 2, z2],
        [x - width / 2, y + height / 2, z2],
      ]);
    }
    return;
  }
  const height2 = Math.min(0.035, height * 0.08);
  const x2 = x - width / 2 + height2;
  const x3 = x + width / 2 - height2;
  const y2 = y - height / 2 + height2;
  const y3 = y + height / 2 - height2;
  if (out.lod === 0) {
    out
      .use({
        surface: 'steel.painted',
        tint: [70, 72, 74],
        wear: 0.4,
      })
      .box(x, y - height / 2, z + depth / 2 - 0.004, width, height, depth - 0.008, ['back']);
  }
  const out2 = out
    .pen('glow', {
      shadow: 'none',
    })
    .shade(1)
    .tint(tint[0], tint[1], tint[2])
    .data(0.03, 0.1 * (1 - 0.82 * brightnessOf(tint)), 0, out.random());
  out2.quad(
    out2.vertex(x2, y2, z2, 0, 0, 1, 0, 0),
    out2.vertex(x3, y2, z2, 0, 0, 1, 1, 0),
    out2.vertex(x3, y3, z2, 0, 0, 1, 1, 1),
    out2.vertex(x2, y3, z2, 0, 0, 1, 0, 1),
  );
}
function boardOf2(sign, t, raised) {
  const lit = sign.lit ?? 'none';
  const i = sign.letters === 'gilt';
  const board = sign.board ?? boardList;
  const o = brightnessOf(board) > 0.5 ? [28, 30, 34] : boardList2;
  const ink = sign.ink ?? (i ? boardList3 : t ? o : boardList2);
  const ink2 = t && boardOf(ink, board) < (lit === 'box' ? 0.3 : 0.16) ? o : ink;
  const l = {
    letters: sign.letters,
    ink: ink2,
    wear: 0.28,
    gloss: i ? 1 : 0.3,
  };
  return lit === 'neon'
    ? {
        ...l,
        neon: true,
        day: 0.3,
        night: 0.5,
        wear: 0,
      }
    : lit === 'front'
      ? {
          ...l,
          day: 0.03,
          night: 0.3,
          deep: Math.max(raised, 0.05),
          wear: 0.1,
          side: [ink2[0] * 0.3, ink2[1] * 0.3, ink2[2] * 0.3],
        }
      : lit === 'halo'
        ? {
            ...l,
            halo: true,
            day: 0,
            night: 0.5,
            side: [255, 226, 180],
            deep: Math.max(raised, 0.05),
            wear: 0.12,
          }
        : lit === 'box'
          ? {
              ...l,
              day: 0.01,
              night: brightnessOf(ink2) * 0.2,
              wear: 0.08,
            }
          : {
              ...l,
              deep: raised > 0.012 ? Math.min(raised, 0.14) : 0,
            };
}
function drawBoard3(side, text, long, y, out, width, height, glass, c, raised) {
  if (glass.letters === 'neon') {
    glass = {
      ...glass,
      letters: /[a-z]/.test(text) ? 'script.soft' : 'geometric.thin',
      lit: glass.lit ?? 'neon',
    };
  }
  const shop = boardOf2(glass, c, raised);
  const width2 = width * (c ? 0.88 : 1);
  const list = text.split(`
`);
  const p = height > width * 1.7;
  if (list.length === 1 && p && (facesOf5(text) || [...text].length * width * 0.62 <= height * 1.25)) {
    drawLettering5(side, text, long, y, out, width * (c ? 0.7 : 1), height * (c ? 0.9 : 1), shop);
  } else if (list.length === 1 && p) {
    drawBoard4(side.at(long, y, out), text, height * 0.9, width * 0.56, shop);
  } else if (list.length > 1 && list.every((e) => [...e].length === 1)) {
    drawLettering5(side, list.join(''), long, y, out, width * (c ? 0.7 : 1), height * (c ? 0.9 : 1), shop);
  } else {
    drawLettering4(
      side,
      text,
      long,
      y,
      out,
      width2,
      height * (facesOf5(text) ? 0.62 : c ? (list.length > 1 ? 0.66 : 0.5) : 0.74),
      shop,
    );
  }
}
function drawBoard4(out, title, n, r, sign) {
  const a = Math.min(r, n / Math.max(0.1, facesOf4(title, sign.letters)));
  drawLettering2(out.turn(0, 0, -Math.PI / 2), title, 0, -a / 2, 0, a, sign);
}
function drawBoard5(ctx, art, x, y, out, width, height, glass) {
  const lit = glass.lit ?? 'none';
  const l =
    lit === 'none'
      ? {}
      : {
          day: lit === 'box' ? 0.1 : 0.04,
          night: lit === 'box' ? 0.32 : 0.2,
        };
  if (facesOf(art + '.0')) {
    const width2 = Math.min(width, height);
    for (let i = 0; facesOf(art + '.' + i); i++) {
      drawLettering6(ctx, art + '.' + i, x, y, out, width2, width2, {
        ink: glass.ink ?? boardList4[(i + art.length) % boardList4.length],
        neon: true,
        day: 0.3,
        night: 0.55,
        wear: 0,
      });
    }
    return true;
  }
  if (facesOf(art)) {
    drawLettering6(ctx, art, x, y, out, Math.min(width, height), Math.min(width, height), {
      ink: glass.ink ?? boardList2,
    });
    return true;
  }
  const choose = artPiecesOf2(art, ctx.random());
  return choose !== undefined && isLettering(ctx, choose, x, y, out, width, height, l);
}
