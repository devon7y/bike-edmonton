// @ts-nocheck
import { Side } from '../../world/schema.ts';
import { setPaneSurface } from '../../surfaces/glass/panes.ts';
import { drawGraffiti } from '../../shops/graffiti.ts';
import { doCurtain5, drawCurtain2 } from './curtain.ts';
import { wallQuad } from '../quads.ts';

const glass = {
  room: 'lobby',
  tint: [214, 220, 220],
  blinds: 0,
};
const windowSpec = (x, t, y, top, frame, a, o = 1.7) => ({
  x,
  y,
  w: t - x,
  h: top - y,
  depth: 0.06,
  fill: 'fixed',
  panes: [Math.max(1, Math.round((t - x) / o)), a],
  frame,
  glass,
  sill: false,
});
export function doLobby(room, look, shop) {
  const { k: out, length } = room;
  const { stone } = shop.lobby;
  const o = look.high - look.street > 0.9;
  const walls = o
    ? {
        ...look,
        low: look.high - 0.02,
        street: look.high,
        gate: look.gate,
      }
    : {
        ...look,
        gate: 0.5,
      };
  if (o) {
    wallQuad(out.use(stone).pen('solid'), 0, length, look.low, walls.low, 0, room.u, look.low);
  }
  const top = walls.top - walls.high;
  if ((walls.kind !== Side.Street && walls.kind !== Side.Open) || length < 4.6 || top < 2.9) {
    doLobby5(room, walls, stone);
    return;
  }
  const u = walls.height > 50 && top > 4.2;
  const d = top < 3.6 ? 'posts' : shop.lobby.kind;
  if (out.lod > 0) {
    doLobby2(room, walls, shop, d === 'cut');
  } else if (d === 'cut') {
    doLobby4(room, walls, shop, u);
  } else {
    doLobby3(room, walls, shop, u, d);
  }
}
function doLobby2(room, walls, shop, r) {
  const { k, length } = room;
  const o = Math.min(0.9, (walls.top - walls.street) * 0.14);
  const top = walls.top - o;
  const pen = k.use(shop.lobby.stone).pen('solid');
  const l = Math.max(1, Math.round(length / 6));
  const u = length / l;
  const d = r ? u * 0.5 : shop.lobby.kind === 'hall' ? 0.3 : 0.8;
  wallQuad(pen, 0, length, walls.low, walls.top, 0, room.u, walls.low);
  const pen2 = k.pen('glass', {
    shadow: 'none',
  });
  pen2.tint(glass.tint[0], glass.tint[1], glass.tint[2]).shade(0.85);
  setPaneSurface(pen2, glass, k.random());
  for (let i = 0; i < l; i++) {
    wallQuad(pen2, i * u + d / 2, (i + 1) * u - d / 2, walls.high + 0.1, top, 0.05, 0, 0);
  }
}
function lobbyOf(list, x, x2, y, y2, frame, o) {
  const s = (x + x2) / 2;
  const x3 = x2 - x;
  const l = o && x3 > 4.6;
  const w = l ? 2.3 : Math.min(1.9, x3 - 0.2);
  const h = Math.min(2.75, y2 - y - 0.3);
  list.push({
    x: s - w / 2,
    y,
    w,
    h,
    depth: l ? 0.1 : 0.05,
    fill: l ? 'revolving' : 'doors',
    frame,
    glass,
  });
  for (const i of [-1, 1]) {
    let x3 = i < 0 ? x + 0.04 : s + w / 2 + 0.08;
    let c = i < 0 ? s - w / 2 - 0.08 : x2 - 0.04;
    if (l && c - x3 > 1.05) {
      list.push({
        x: i < 0 ? c - 1 : x3,
        y,
        w: 1,
        h,
        depth: 0.05,
        fill: 'door',
        panes: [1, 1],
        frame,
        glass,
      });
      if (i < 0) {
        c -= 1.08;
      } else {
        x3 += 1.08;
      }
    }
    if (c - x3 > 0.3) {
      list.push(windowSpec(x3, c, y + 0.12, y + h, frame, 1));
    }
  }
  if (y2 - y - h > 0.5) {
    list.push(windowSpec(x + 0.04, x2 - 0.04, y + h + 0.14, y2 - 0.04, frame, 1));
  }
  return h;
}
function drawLobby(out, x, y, width, depth, metal) {
  const out2 = out.use(metal);
  out2.box(x, y, depth / 2, width, 0.2, depth, ['back']);
  out2.box(x, y + 0.2, depth - 0.05, width, 0.1, 0.06, ['back', 'bottom']);
  const s = Math.max(2, Math.round(width / 1.3));
  for (let i = 0; i < s; i++) {
    out.lamp(x + ((i + 0.5) / s - 0.5) * width, y - 0.01, depth * 0.6, 0.06, [255, 236, 206], 0.8);
  }
}
function drawLobby2(out, x, n, r, houseNo, metal) {
  if (houseNo) {
    out.sign(x, n, r, 0.34 * String(houseNo).length, 0.42, {
      text: String(houseNo),
      letters: 'sans',
      ink: (metal.tint?.[0] ?? 180) > 130 ? [232, 232, 228] : [196, 178, 140],
      board: null,
      raised: 0.03,
    });
  }
}
function doLobby3(room, walls, shop, r, i) {
  const { k: out, length } = room;
  const { stone, metal } = shop.lobby;
  const { low, street, high, top } = walls;
  const top2 = top - street;
  const m = i === 'colonnade' && r && length > 14;
  const v = m ? 2.4 : i === 'hall' ? 0.3 : r ? 0.85 : 0.35;
  const y = top - (i === 'hall' ? 0.34 : Math.min(0.9, top2 * 0.14));
  const z = -v;
  const x = walls.left || room.t0 < 0 ? v * room.t0 : 0;
  const x2 = length - (walls.right || room.t1 < 0 ? v * room.t1 : 0);
  const b = Math.max(1, Math.round(length / (i === 'hall' ? 8.4 : r ? 6.4 : 4.6)));
  const x3 = length / b;
  const S = i === 'hall' ? 0.34 : m ? 1.1 : r ? 0.9 : 0.55;
  const band = shop.skin.band && shop.skin.band.look !== 'glass';
  wallQuad(out.use(i === 'hall' ? metal : band ? shop.skin.end : stone).pen('solid'), 0, length, y, top, 0, room.u, y);
  const out2 = out
    .use({
      surface: 'panel.metal',
      tint: [206, 204, 198],
      wear: 0.15,
    })
    .pen('solid')
    .shade(0.72);
  out2.quad(
    out2.vertex(x, y, z, 0, -1, 0, x, 0),
    out2.vertex(x2, y, z, 0, -1, 0, x2, 0),
    out2.vertex(length, y, 0, 0, -1, 0, length, v),
    out2.vertex(0, y, 0, 0, -1, 0, 0, v),
  );
  const out3 = out
    .use({
      surface: 'stone.granite',
      wear: 0.2,
    })
    .pen('solid', {
      shadow: 'none',
    });
  const y2 = high + 0.012;
  out3.quad(
    out3.vertex(0, y2, 0.02, 0, 1, 0, 0, 0),
    out3.vertex(length, y2, 0.02, 0, 1, 0, length, 0),
    out3.vertex(x2, y2, z, 0, 1, 0, x2, v),
    out3.vertex(x, y2, z, 0, 1, 0, x, v),
  );
  if (high - street > 0.1) {
    wallQuad(out.use(stone).pen('solid'), 0, length, low, y2, 0.02, room.u, low);
  }
  if (m) {
    for (let i = 0; i < b * 2; i++) {
      out.lamp(((i + 0.5) * length) / (b * 2), y - 0.01, z / 2, 0.07, [255, 238, 212], 0.6);
    }
  }
  if (x === 0 || x2 === length) {
    const out2 = out.use(stone).pen('solid').shade(0.85);
    if (x === 0) {
      out2.quad(
        out2.vertex(0.01, low, z, 1, 0, 0, 0, low),
        out2.vertex(0.01, low, 0, 1, 0, 0, v, low),
        out2.vertex(0.01, y, 0, 1, 0, 0, v, y),
        out2.vertex(0.01, y, z, 1, 0, 0, 0, y),
      );
    }
    if (x2 === length) {
      out2.quad(
        out2.vertex(length - 0.01, low, 0, -1, 0, 0, 0, low),
        out2.vertex(length - 0.01, low, z, -1, 0, 0, v, low),
        out2.vertex(length - 0.01, y, z, -1, 0, 0, v, y),
        out2.vertex(length - 0.01, y, 0, -1, 0, 0, 0, y),
      );
    }
  }
  const pen = out.use(i === 'hall' ? metal : stone).pen('solid');
  pen.data(0, 0, 0, 0.3);
  for (let i = 0; i <= b; i++) {
    const n = Math.min(length - S / 2, Math.max(S / 2, i * x3));
    if (!((i === 0 && !room.sharp0) || (i === b && !room.sharp1))) {
      drawCurtain2(pen, n - S / 2, n + S / 2, low, y, 0, m ? -S : z, i > 0, i < b, room.u);
    }
  }
  const out4 = out.at(0, 0, z);
  const k = Math.min(b - 1, Math.floor(b * walls.gate));
  const list = [];
  const j = top2 > 7 ? 3 : top2 > 5 ? 2 : 1;
  for (let i2 = 0; i2 < b; i2++) {
    const x4 = Math.max(x, i2 * x3 + (i2 ? 0.06 : 0));
    const x5 = Math.min(x2, (i2 + 1) * x3 - (i2 < b - 1 ? 0.06 : 0));
    if (x5 - x4 < 0.3) {
      continue;
    }
    if ((i2 !== k || x5 - x4 < 2.4 || !walls.main) && !(b > 5 && i2 === 0 && walls.main)) {
      list.push(
        windowSpec(
          x4 + 0.04,
          x5 - 0.04,
          high + (i === 'hall' ? 0.05 : 0.14),
          y - 0.04,
          metal,
          i === 'hall' ? 1 : j,
          i === 'hall' ? 2.1 : 1.7,
        ),
      );
      continue;
    }
    const o = lobbyOf(list, x4, x5, high, y, metal, r && i2 === k);
    if (top2 > 3.6) {
      const width = Math.min(x5 - x4 - 0.2, r ? 5.6 : 3.2);
      drawLobby(out4, (x4 + x5) / 2, high + o + 0.06, width, m ? 1.2 : v + (r ? 1.6 : 1), metal);
      if (i2 === k) {
        drawLobby2(out4, (x4 + x5) / 2, high + o + 0.62, m ? 1.21 : v + (r ? 1.61 : 1.01), walls.houseNo, metal);
      }
    }
  }
  out4.use(metal).wall(x, x2, low, y, list, {
    thick: 0.12,
  });
}
function doLobby4(room, walls, shop, r) {
  const { k: out, length } = room;
  const { stone, metal } = shop.lobby;
  const { low, street, high, top } = walls;
  const top2 = top - high;
  const p = Math.max(1, Math.round(length / (r ? 5.4 : 4.2)));
  const m = length / p;
  const h = Math.min(p - 1, Math.floor(p * walls.gate));
  const list = [];
  const top3 = top - Math.max(0.6, top2 * 0.16);
  for (let i = 0; i < p; i++) {
    const x = (i + 0.5) * m;
    const main = walls.main && i === h;
    const u = main ? Math.min(m * 0.84, r ? 5 : 3.4) : m * 0.56;
    if (main) {
      list.push({
        x: x - u / 2,
        y: high,
        w: u,
        h: top3 - high + 0.1,
        depth: 0.7,
        fill: 'none',
        sill: false,
      });
      const e = [];
      const out2 = out.at(0, 0, -0.62);
      const d = lobbyOf(e, x - u / 2, x + u / 2, high, top3 + 0.1, metal, r);
      out2.use(metal).wall(x - u / 2, x + u / 2, low, top3 + 0.1, e, {
        thick: 0.12,
      });
      const out3 = out.use(shop.lobby.frame);
      const width = 0.34;
      const depth = 0.16;
      for (const e of [-1, 1]) {
        out3.box(x + e * (u / 2 + width / 2), low, depth / 2, width, top3 + 0.1 - low, depth, ['back', 'bottom']);
      }
      out3.box(x, top3 + 0.1, depth / 2, u + width * 2, 0.42, depth, ['back']);
      drawLobby(out, x, high + d + 0.05, u + 0.5, r ? 1.7 : 1.1, metal);
      drawLobby2(out, x, top3 + 0.31, 0.17, walls.houseNo, metal);
      const out4 = out
        .use({
          surface: 'stone.granite',
          wear: 0.2,
        })
        .pen('solid', {
          shadow: 'none',
        });
      const y = high + 0.012;
      out4.quad(
        out4.vertex(x - u / 2, y, 0.02, 0, 1, 0, 0, 0),
        out4.vertex(x + u / 2, y, 0.02, 0, 1, 0, u, 0),
        out4.vertex(x + u / 2, y, -0.64, 0, 1, 0, u, 0.66),
        out4.vertex(x - u / 2, y, -0.64, 0, 1, 0, 0, 0.66),
      );
    } else {
      list.push({
        ...windowSpec(x - u / 2, x + u / 2, high + (r ? 0.5 : 0.8), top3, metal, top2 > 5 ? 2 : 1),
        depth: 0.32,
      });
    }
  }
  out.use(stone).wall(0, length, low, top, list, {
    thick: 0.7,
  });
  drawGraffiti(
    out,
    0,
    length,
    top,
    list.map((e) =>
      e.fill === 'none'
        ? {
            ...e,
            x: e.x - 0.3,
            w: e.w + 0.6,
          }
        : e,
    ),
    () => high,
    0,
    walls.paint ?? 0,
    out.random,
  );
  const pen = out.use(stone).pen('solid', {
    shadow: 'near',
  });
  doCurtain5(pen, 0, length, top - 0.3, top - 0.02, 0, 0.08);
  let x0 = 0;
  for (const e of [...list].sort((a, b) => a.x - b.x)) {
    if (e.fill === 'none') {
      if (e.x - 0.34 - x0 > 0.1) {
        doCurtain5(pen, x0, e.x - 0.34, low, street + 0.42, 0, 0.05);
      }
      x0 = e.x + e.w + 0.34;
    }
  }
  if (length - x0 > 0.1) {
    doCurtain5(pen, x0, length, low, street + 0.42, 0, 0.05);
  }
}
function doLobby5(room, walls, stone) {
  const { k: out, length } = room;
  const { low, high, top, kind } = walls;
  const from = [];
  const top2 = top - high;
  if (kind !== Side.Party && kind !== Side.Court && top2 > 2.7 && length > 3 && out.lod === 0) {
    const e = Math.max(1, Math.floor(length / 4.5));
    const t = length / e;
    const whole = out.random.whole(e);
    for (let i = 0; i < e; i++) {
      const e = (i + 0.5) * t;
      if (i === whole) {
        from.push({
          x: e - 0.55,
          y: high,
          w: 1.1,
          h: 2.25,
          depth: 0.1,
          fill: 'door',
          frame: {
            surface: 'steel.painted',
            tint: [92, 94, 94],
            wear: 0.5,
          },
        });
      } else if (out.random.chance(0.55)) {
        from.push({
          x: e - t * 0.3,
          y: high + top2 * 0.5,
          w: t * 0.6,
          h: top2 * 0.3,
          depth: 0.08,
          fill: 'louvre',
        });
      }
    }
  }
  out.use(stone).wall(0, length, low, top, from, {
    thick: 0.2,
  });
  if (kind !== Side.Party && kind !== Side.Court) {
    drawGraffiti(out, 0, length, top, from, () => high, 0, walls.paint ?? 0, out.random);
  }
  if (out.lod === 0 && top2 > 3) {
    doCurtain5(
      out.use(stone).pen('solid', {
        shadow: 'near',
      }),
      0,
      length,
      top - 0.22,
      top,
      0,
      0.05,
    );
  }
}
