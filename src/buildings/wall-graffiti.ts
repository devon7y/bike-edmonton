// @ts-nocheck
import { Side, Use } from '../world/schema.ts';
import { drawPanes } from '../surfaces/glass/panes.ts';
import { markOf } from '../street/marks.ts';
import '../places/nothing.ts';
import '../places/lookup.ts';
import { drawEscape } from './escapes/index.ts';
import { data } from '../places/all-data.ts';
import { drawLedge, wallQuad } from './quads.ts';
import { drawGhostSigns, ghostSign, mural } from '../signs/ghost-signs.ts';

let wallGraffitiValue;
const wallGraffitiOf = (faces) =>
  Math.min(
    1,
    faces.place === undefined
      ? 1
      : ((wallGraffitiValue ??= new Map(data.map((extra) => [extra.id, extra.mood?.graffiti ?? 1]))).get(faces.place) ??
          1),
  );
export function drawWallGraffiti(faces, side, out) {
  const start = !side.shops && side.start > Math.max(faces.foot, side.hidden, side.low) + 1 ? side.start : -1;
  const foot = Math.max(faces.foot - 1, side.hidden > 0.5 ? side.hidden - 0.3 : -1, start);
  const roof = faces.roof;
  const count = side.length;
  if (roof - foot < 0.05) {
    return;
  }
  const random = faces.random('back' + side.ring + '.' + side.index);
  const hidden = Math.max(side.hidden + 1.1, start + 0.3, faces.foot < 1 ? faces.levels[1] - 0.5 : faces.foot + 0.3);
  const list = [];
  const f = side.kind === Side.Party;
  const p = f && faces.roof < 40;
  const m = faces.use !== Use.Garage && faces.use !== Use.Industry && faces.use !== Use.Utility;
  const h = f && faces.settings.flank === true;
  const g = f && !h && faces.year >= 1945 && faces.roof > 45 && faces.roof - side.hidden > 30;
  const _ = h || g;
  const y = !f && faces.sides.length > 8 && !faces.sides.some((side) => side.kind === Side.Party && side.length > 3);
  const wall = y || g ? faces.wall : faces.back;
  const look =
    !y && !g && faces.settings.back !== 'plain' && random.chance(f ? 0.16 : 0.1)
      ? {
          surface: 'brick.painted',
          tint: random.choose([
            [186, 180, 168],
            [168, 160, 146],
            [150, 84, 70],
            [198, 194, 186],
          ]),
          wear: 0.7,
        }
      : {
          ...wall,
        };
  if (f && roof - side.hidden > 18) {
    look.wear = (look.wear ?? 0.5) * 0.4;
  }
  const S = faces.year < 1945;
  const C = S ? (faces.year < 1900 && random.chance(0.5) ? 'segment' : 'lintel') : 'flat';
  const trim = {
    surface: S ? 'stone.bluestone' : 'concrete.precast',
    wear: 0.7,
  };
  const frame = {
    surface: 'paint.gloss',
    tint: random.choose([
      [196, 192, 182],
      [70, 66, 60],
      [52, 58, 54],
      [150, 142, 126],
    ]),
    wear: 0.6,
  };
  const E = h
    ? random.between(3.3, 3.9)
    : g
      ? random.between(3.2, 4.4)
      : f
        ? random.between(5.5, 9)
        : random.between(2.5, 3.4);
  const D = Math.floor((count - 0.7) / E) || +(count > 1.7);
  if (!(f && !h && (g ? count < 3 : count < 6 || random.chance(0.5))) && m) {
    for (let i = 0; i < D; i++) {
      if (f && !h && random.chance(g ? 0.08 : 0.35)) {
        continue;
      }
      const i2 = (count * (i + 0.5)) / D + (f && !g ? random.between(-0.6, 0.6) : 0);
      const chance = random.chance(f && !_ ? 0.5 : 0.2);
      const w = chance ? random.between(0.6, 0.75) : g ? random.between(1.5, 1.9) : random.between(0.86, 1.05);
      const h2 = chance ? random.between(0.8, 1.15) : random.between(1.45, 1.75);
      if (i2 < w / 2 + 0.35 || i2 > count - w / 2 - 0.35) {
        continue;
      }
      const y = chance && random.chance(0.4) ? 0.5 : 0;
      for (let i = 0; i + 1 < faces.levels.length; i++) {
        const level = faces.levels[i + 1] - faces.levels[i];
        const y2 = faces.levels[i] + (chance ? 1.15 : 0.8) + y * level;
        if (y2 < hidden || y2 + h2 > faces.levels[i + 1] + y * level - 0.12 || y2 + h2 > roof - 0.5) {
          continue;
        }
        const chance2 = random.chance(f && !_ ? 0.12 : 0.03);
        if (out.lod === 1 && side.kind === Side.Court && y2 < faces.roof - 8) {
          random.between(0, 1);
        } else {
          list.push({
            x: i2 - w / 2,
            y: y2,
            w,
            h: h2,
            depth: chance2 ? 0.06 : 0.14,
            head: p ? C : 'flat',
            sill: false,
            fill: chance2 ? 'brick' : 'fixed',
            panes: [1, 2],
            trim,
            frame,
            glass: {
              room: 'home',
              blinds: random(),
              lit: 0.4,
            },
          });
        }
      }
    }
  }
  const O = p && out.lod === 0 && list.length < 28;
  const k = faces.foot >= 1 && foot < faces.foot - 0.01;
  if (k) {
    wallQuad(out.use(look).pen('solid'), 0, count, foot, faces.foot + 0.01, -0.02, 0, foot);
  }
  out.use(look).wall(0, count, k ? faces.foot : foot, roof, O ? list : [], {
    thick: 0.2,
  });
  if (!O && (out.lod === 0 || side.kind !== Side.Court || count > 9)) {
    drawWallGraffiti3(out, list, look, trim, frame, side.kind !== Side.Court);
  }
  if (faces.fireEscape && side.kind === Side.Rear && faces.levels.length < 9) {
    drawEscape(faces, side, out, list);
  }
  const chance =
    f &&
    !g &&
    faces.settings.advert !== false &&
    faces.random('let' + side.index).chance(wallGraffitiOf(faces)) &&
    drawWallGraffiti2(faces, side, out, Math.max(foot + 0.4, side.hidden + 0.5, 3), roof - 0.35, list);
  if (out.lod > 0) {
    return;
  }
  const pen = out.use(trim).pen('solid', {
    shadow: 'near',
  });
  const pen2 = out
    .use({
      surface: 'panel.metal',
      tint: [190, 186, 174],
      wear: 0.7,
    })
    .pen('solid', {
      shadow: 'near',
    });
  for (const e of list) {
    if (e.fill !== 'brick') {
      if (O) {
        drawLedge(pen, e.x - 0.07, e.x + e.w + 0.07, e.y - 0.1, e.y + 0.005, -0.1, 0.06, {
          under: false,
          ends: false,
        });
      }
      if (e.w > 0.8 && random.chance(0.1)) {
        drawLedge(pen2, e.x + 0.12, e.x + 0.7, e.y + 0.02, e.y + 0.42, -0.1, 0.28, {
          under: false,
        });
      }
    }
  }
  const fn = (e, n, r, i) =>
    e > 0.05 &&
    n < count - 0.05 &&
    r > Math.max(foot + 0.4, side.hidden + 0.2, 2) &&
    i < roof - 0.25 &&
    !chance &&
    !list.some((t) => t.x < n + 0.15 && t.x + t.w > e - 0.15 && t.y < i + 0.25 && t.y + t.h > r - 0.25);
  const out2 = out
    .pen('decal', {
      shadow: 'none',
    })
    .surface('roof.tar', 0.25);
  const fn2 = (e, x, x2, y, y2, a, point, s) => {
    out2.tint(point[0], point[1], point[2]).data(markOf(e) / 255, a, s, random());
    out2.quad(
      out2.vertex(x, y, 0.006, 0, 0, 1, 0, 0),
      out2.vertex(x2, y, 0.006, 0, 0, 1, 1, 0),
      out2.vertex(x2, y2, 0.006, 0, 0, 1, 1, 1),
      out2.vertex(x, y2, 0.006, 0, 0, 1, 0, 1),
    );
  };
  const roof2 = roof - 0.3;
  const foot2 = Math.max(foot + 0.4, side.hidden + 0.3, 2.4);
  const roof3 = roof2 - foot2;
  if (roof3 < 1) {
    return;
  }
  if (f && S) {
    if (roof3 > 4 && random.chance(0.4)) {
      const foot = foot2 + random.between(0.1, 0.5) * roof3;
      const t = random.between(0.02, 0.2) * count;
      const count2 = count - random.between(0.02, 0.2) * count;
      if (fn(t, count2, foot, foot + 0.3)) {
        fn2('plain', t, count2, foot, foot + random.between(0.14, 0.3), 0.85, [38, 36, 35], 0.05);
      }
    }
    if (count > 6 && random.chance(0.5)) {
      for (let whole = random.whole(3) + 1; whole > 0; whole--) {
        const e = random.between(1, 3.2);
        const t = random.between(0.8, 2.4);
        const n = random.between(0.2, Math.max(0.3, count - e - 0.2));
        const r = random.between(foot2, Math.max(foot2 + 0.1, roof2 - t));
        if (fn(n, n + e, r, r + t)) {
          fn2(
            'plain',
            n,
            n + e,
            r,
            r + t,
            random.between(0.35, 0.8),
            random.choose([
              [150, 142, 130],
              [112, 66, 54],
              [96, 90, 84],
            ]),
            0.25,
          );
        }
      }
    }
  }
  for (let e = Math.min(5, Math.floor(count / 3)); e > 0; e--) {
    const e = random.between(0.3, Math.max(0.4, count - 1.6));
    const roof2 = Math.min(roof3, random.between(1.2, 4));
    fn2(
      'stain',
      e,
      e + random.between(0.6, 1.5),
      roof - roof2,
      roof - 0.02,
      random.between(0.2, 0.5),
      [52, 48, 44],
      0.7,
    );
  }
  const out3 = out.use({
    surface: 'iron.worn',
    wear: 0.7,
  });
  if (S && faces.levels.length > 3 && random.chance(0.55)) {
    for (let i = 2; i < faces.levels.length - 1; i++) {
      const level = faces.levels[i] - 0.1;
      if (!(level < foot2)) {
        for (let i = 1.2; i < count - 0.8; i += Math.max(2.4, count / 4)) {
          if (fn(i - 0.15, i + 0.15, level - 0.15, level + 0.15)) {
            out3.face([
              [i - 0.12, level, 0.02],
              [i, level - 0.12, 0.02],
              [i + 0.12, level, 0.02],
              [i, level + 0.12, 0.02],
            ]);
          }
        }
      }
    }
  }
  if (count > 3 && random.chance(0.6)) {
    const count2 = random.chance(0.5) ? 0.3 : count - 0.3;
    if (!list.some((t) => t.x < count2 + 0.15 && t.x + t.w > count2 - 0.15)) {
      out3.tube(
        [
          [count2, Math.max(foot, 0), 0.11],
          [count2, roof - 0.2, 0.11],
        ],
        0.055,
        6,
      );
    }
  }
  if (count > 5 && roof3 > 5 && faces.use !== Use.Homes && random.chance(0.3)) {
    const x = random.between(1, count - 1);
    const radius = random.between(0.16, 0.3);
    if (!list.some((n) => n.x < x + radius + 0.1 && n.x + n.w > x - radius - 0.1)) {
      const out2 = out.use({
        surface: 'steel.galvanised',
        wear: 0.6,
      });
      out2.tube(
        [
          [x, foot2, radius + 0.12],
          [x, roof + 1.6, radius + 0.12],
        ],
        radius,
        12,
      );
      out2.lathe(
        x,
        roof + 1.6,
        radius + 0.12,
        [
          [radius * 0.8, 0],
          [radius * 0.8, 0.2],
          [radius * 1.6, 0.25],
          [0.01, 0.5],
        ],
        10,
      );
      for (let y = foot2 + 1; y < roof + 1; y += 2.2) {
        out3.box(x, y, radius * 0.5 + 0.06, radius * 2.3, 0.05, radius + 0.1, ['back']);
      }
    }
  }
  if (f && !chance && side.hidden > 3 && roof3 > 2.4 && count > 4 && random.chance(0.3 * wallGraffitiOf(faces))) {
    const count2 = Math.min(count - 1, random.between(2.5, 6));
    const r = random.between(0.4, count - 0.4 - count2);
    if (fn(r, r + count2, side.hidden + 0.35, side.hidden + 2)) {
      drawGhostSigns(out, r, side.hidden + 0.35, count2, 1.6, 0.004, 0.5);
    }
  }
}
function drawWallGraffiti2(faces, side, out, r, i, list) {
  const random = faces.random('advert' + side.ring + '.' + side.index);
  const count = side.length;
  const c = i - r;
  if (c < 3.4 || count < 6 || !random.chance(faces.year < 1945 ? 0.5 : 0.12)) {
    return false;
  }
  const count2 = Math.min(count - 1, random.between(5, 13));
  const u = Math.min(c * 0.8, random.between(3, 8.5));
  const d = random.between(0.5, Math.max(0.51, count - 0.5 - count2));
  const f = i - u - random.between(0, Math.min(1.2, c * 0.1));
  const random2 = random();
  const chance = random.chance(0.07);
  return (
    !list.some((e) => e.x < d + count2 + 0.1 && e.x + e.w > d - 0.1 && e.y < f + u + 0.1 && e.y + e.h > f - 0.1) &&
    (chance
      ? mural(out, d + count2 / 2, f + u / 2, 0.002, count2, u, random2)
      : ghostSign(out, d + count2 / 2, f + u / 2, 0.002, count2, u, random2),
    true)
  );
}
function drawWallGraffiti3(out, t, look, trim, frame, a) {
  const o = out.lod === 0;
  const z = o ? 0.012 : 0.03;
  const pen = out.use(trim).pen('solid', {
    shadow: 'none',
  });
  const pen2 = out.pen('glass', {
    shadow: 'none',
  });
  for (const r of t) {
    const x = r.x;
    const x1 = r.x + r.w;
    const y = r.y;
    const head = r.y + r.h;
    if (r.fill === 'brick') {
      pen.shade(0.8);
      if (o) {
        wallQuad(pen, x, x1, y, head, 0.006);
      }
      pen.shade(1);
    } else {
      drawPanes(pen2, frame, x, x1, y, head, z, r.glass, out.random(), ['sash', 1, 1], look);
      if (o && a) {
        wallQuad(pen, x - 0.08, x1 + 0.08, y - 0.11, y + 0.01, 0.04);
      }
    }
  }
}
