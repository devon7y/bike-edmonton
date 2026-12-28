// @ts-nocheck
import { lampCodesNumber2, lampCodesNumber3, lampCodesNumber4, lampCodesOf } from './lamp-codes.ts';
import { facesOf, facesOf4, facesOf9 } from './faces.ts';
import { artPiecesOf } from './art-pieces.ts';
import { side } from './size.ts';

const letteringList = [255, 255, 255];
const scale = (a, by) => [a[0] * by, a[1] * by, a[2] * by];
const pattern = /^(script|hand|neon|geometric\.thin|serif\.fine|marker|chalk)/;
const letteringNumber = 150 / 255;
const letteringNumber2 = 0.011;
function drawLettering(out, glyph, n, r, i, a, z, lean) {
  const c = n + glyph.left * i;
  const u = c + glyph.wide * i;
  const y = r + glyph.top * a;
  const y2 = y - glyph.high * a;
  const p = (y2 - r) * lean;
  const m = (y - r) * lean;
  const u2 = glyph.x / side;
  const u3 = (glyph.x + glyph.w) / side;
  const v = glyph.y / side;
  const v2 = (glyph.y + glyph.h) / side;
  const vertex = out.vertex(c + p, y2, z, 0, 0, 1, u2, v2);
  const vertex2 = out.vertex(u + p, y2, z, 0, 0, 1, u3, v2);
  const vertex3 = out.vertex(u + m, y, z, 0, 0, 1, u3, v);
  const vertex4 = out.vertex(c + m, y, z, 0, 0, 1, u2, v);
  out.quad(vertex, vertex2, vertex3, vertex4);
}
export function drawLettering2(side, title, long, ground, out, a, sign = {}) {
  if (side.lod === 2 ? a < 1.6 : side.lod === 1 && a < 0.1) {
    return;
  }
  const s = facesOf9(title, sign.letters);
  if (!s.placed.length) {
    return;
  }
  const long2 = sign.align === 'left' ? long : sign.align === 'right' ? long - s.width * a : long - (s.width * a) / 2;
  drawLettering3(side, s.placed, long2, ground, out, a, sign, pattern.test(sign.letters ?? ''));
}
function drawLettering3(out, placed, long, ground, out2, a, sign, s) {
  const pen = out.pen('sign', {
    shadow: 'none',
  });
  const ink = sign.ink ?? letteringList;
  const u = out.lod === 0;
  const wear = sign.wear ?? 0.25;
  const day = sign.day ?? 0;
  const night = sign.night ?? 0;
  const gloss = sign.gloss ?? 0;
  const fn = (e, point, o, s, z, u, f, p = 1, h = 1) => {
    pen.surface('paint.gloss', wear, gloss).shade(p).tint(point[0], point[1], point[2]);
    for (const i of placed) {
      pen.data(i.glyph.page / 255, e, u, f);
      const scale = i.scale * a;
      drawLettering(pen, i.glyph, long + i.x * a + o, ground + i.y * a + s, scale * i.wide * h, scale * h, z, i.lean);
    }
  };
  if (sign.halo || sign.neon) {
    fn(
      sign.neon && !s ? lampCodesNumber3 : lampCodesNumber2,
      sign.halo && !sign.neon ? (sign.side ?? ink) : ink,
      0,
      0,
      out2,
      day * 0.5,
      night * 0.6,
    );
  }
  if (sign.neon) {
    fn(s ? lampCodesNumber4 : letteringNumber, ink, 0, 0, out2 + (u ? 0.02 : 0.004), day, night);
    return;
  }
  const deep = sign.deep ?? 0;
  let out3 = out2;
  if (u && deep > 0.008) {
    fn(lampCodesNumber2, [0, 0, 0], deep * 0.25, -deep * 0.45, out2, 0, 0);
    const e = Math.min(7, Math.max(2, Math.round(deep / letteringNumber2)));
    const side = sign.side ?? scale(ink, 0.42);
    for (let i = 1; i < e; i++) {
      fn(1, side, 0, 0, out2 + (deep * i) / e, day * 0.2, night * 0.2, 0.55 + (0.45 * i) / e);
    }
    out3 = out2 + deep;
  } else {
    out3 += deep;
  }
  if (sign.shade) {
    fn(1, sign.shade, -a * 0.055, -a * 0.055, out3, day * 0.3, night * 0.3);
  }
  if (sign.outline && u) {
    fn(lampCodesOf(0.42), sign.outline, 0, 0, out3 + 0.0008, day, night);
  }
  fn(1, ink, 0, 0, out3 + (sign.shade || sign.outline ? 0.0016 : 0), day, night);
}
export function drawLettering4(side, text, x, y, out, a, height, sign = {}, c = 10) {
  const list = text.split(`
`);
  const list2 = list.map((title) => Math.max(0.01, facesOf4(title, sign.letters)));
  if (Math.max(...list2) <= 0.01) {
    return 0;
  }
  const d = list.length > 1 && list2.slice(1).every((e) => e > list2[0] * 1.15) ? 0.5 : 1;
  const list3 = list.map((e, index) => (index ? d : 1));
  const p = 0.44;
  const m = list3.reduce((sum, t) => sum + t, 0) + p * list3.slice(1).reduce((sum, t) => sum + (t + 1) / 2, 0);
  const h = Math.min(c, height / m, ...list2.map((e, index) => a / e / list3[index]));
  const long = sign.align === 'left' ? x - a / 2 : sign.align === 'right' ? x + a / 2 : x;
  let y2 = y + (m * h) / 2;
  list.forEach((title, index) => {
    drawLettering2(side, title, long, y2 - list3[index] * h, out, list3[index] * h, sign);
    y2 -= (list3[index] + p * (((list3[index + 1] ?? 1) + 1) / 2)) * h;
  });
  return h;
}
export function drawLettering5(side, text, long, y, out, width, height, sign = {}) {
  const list = [...text].filter((front) => front.trim() || front === ' ');
  const count = list.length;
  const u = Math.max(...list.map((title) => facesOf4(title, sign.letters)), 0.4);
  const d = Math.min(1.36, Math.max(1.16, height / count / (width / u)));
  const f = Math.min(width / u, height / (count * d - (d - 1)));
  const p = count > 1 ? Math.min((height - f) / (count - 1), f * 1.5) : 0;
  const m = y + (p * (count - 1)) / 2 - f / 2;
  list.forEach((title, index) => {
    if (title !== ' ') {
      drawLettering2(side, title, long, m - index * p, out, f, {
        ...sign,
        align: 'middle',
      });
    }
  });
}
export function drawLettering6(out, mark, x, y, out2, width, width2, glass = {}) {
  const glyph = facesOf(mark);
  if (!(!glyph || (out.lod === 2 ? width2 < 2.4 : out.lod === 1 && width2 < 0.14))) {
    if ((glass.mirror ? -1 : 1) < 0) {
      doLettering(out, glyph, x, y, out2, width, width2, glass);
    } else {
      drawLettering3(
        out,
        [
          {
            glyph,
            x: 0,
            y: 0,
            scale: 1,
            wide: width / width2,
            lean: 0,
          },
        ],
        x - width / 2,
        y - width2 / 2,
        out2,
        width2,
        glass,
        true,
      );
    }
  }
}
function doLettering(ctx, glyph, x, y, z, a, o, glass) {
  const out = ctx.pen('sign', {
    shadow: 'none',
  });
  const ink = glass.ink ?? letteringList;
  out
    .surface('paint.gloss', glass.wear ?? 0.25, glass.gloss ?? 0)
    .shade(1)
    .tint(ink[0], ink[1], ink[2])
    .data(glyph.page / 255, 1, glass.day ?? 0, glass.night ?? 0);
  const x2 = x + a / 2 - glyph.left * a;
  const x3 = x2 - glyph.wide * a;
  const y2 = y - o / 2 + glyph.top * o;
  const y3 = y2 - glyph.high * o;
  const u = (glyph.x + glyph.w) / side;
  const u2 = glyph.x / side;
  const v = glyph.y / side;
  const v2 = (glyph.y + glyph.h) / side;
  out.quad(
    out.vertex(x3, y3, z, 0, 0, 1, u, v2),
    out.vertex(x2, y3, z, 0, 0, 1, u2, v2),
    out.vertex(x2, y2, z, 0, 0, 1, u2, v),
    out.vertex(x3, y2, z, 0, 0, 1, u, v),
  );
}
export function isLettering(sheet, choose, x, y, z, x1, height, s = {}) {
  const rect = artPiecesOf(choose);
  if (!rect) {
    return false;
  }
  const ink = s.ink ?? letteringList;
  const x2 = x - x1 / 2;
  const x3 = x + x1 / 2;
  const y2 = y - height / 2;
  const y3 = y + height / 2;
  const out = sheet
    .pen('sign', {
      shadow: 'none',
    })
    .surface('paint.gloss', s.wear ?? 0.25, s.gloss ?? 0)
    .shade(1)
    .tint(ink[0], ink[1], ink[2])
    .data((64 + rect.page) / 255, 0, s.day ?? 0, s.night ?? 0);
  out.quad(
    out.vertex(x2, y2, z, 0, 0, 1, rect.u0, rect.v1),
    out.vertex(x3, y2, z, 0, 0, 1, rect.u1, rect.v1),
    out.vertex(x3, y3, z, 0, 0, 1, rect.u1, rect.v0),
    out.vertex(x2, y3, z, 0, 0, 1, rect.u0, rect.v0),
  );
  return true;
}
