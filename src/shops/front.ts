// @ts-nocheck
import { Trade } from '../world/schema.ts';
import { doAds, doAds2, doAds3, drawAds2, drawAds3 } from './ads.ts';
import { drawOutside2 } from './outside.ts';
import { litSheetOf } from './things/lit-sheet.ts';
import {
  drawLookColours,
  drawLookColours2,
  drawLookColours3,
  drawLookColours6,
  drawLookColours7,
  drawLookColours9,
  yawOfFrame,
} from './look-colours.ts';
import { drawGraffiti, drawGraffiti3 } from './graffiti.ts';
import { listPaneCodes2 } from '../surfaces/glass/pane-codes.ts';
import { doWindows2, doWindows4, drawWindows } from './windows.ts';
import { drawLedge, drawQuad, wallQuad } from '../buildings/quads.ts';

const frontNumber = 0.34;
const frontOf = (look) =>
  look.thin ? 0 : look.body === 'iron' ? 0.3 : look.body === 'frameless' ? 0.1 : look.body === 'wood' ? 0.08 : 0.14;
export const frontOf2 = (look) => frontOf(look) + Math.max(frontNumber2, look.entry.deep + 0.35);
const frontNumber2 = 1.05;
export function listFront(edge, bay, index, count) {
  const i = Math.min(0.2 * (bay.to - bay.from), 1);
  return [
    bay.from + Math.min(index === 0 ? frontNumber + (edge.cornerLeft ? 0.12 : 0) : 0.17, i),
    bay.to - Math.min(index === count - 1 ? frontNumber + (edge.cornerRight ? 0.12 : 0) : 0.17, i),
  ];
}
export function frontOf3(look, x1) {
  if (!look.entry.wide) {
    return [0, 0];
  }
  const wide = Math.min(look.entry.wide, x1 - 0.2);
  const x1_2 = Math.min(x1 - wide, Math.max(0, look.entry.at * x1 - wide / 2));
  const x1_3 = x1_2 < 0.35 ? 0 : x1 - x1_2 - wide < 0.35 ? x1 - wide : x1_2;
  return x1_3 ? (x1_3 === x1_2 ? [x1_3, x1_3 + wide] : [x1_3, x1]) : [0, wide];
}
export function drawFront(out, edge, plans, house, pave, o, paint = 0) {
  const from = edge.length;
  const top = Math.min(0.2, edge.top * 0.05);
  const list = [];
  const list2 = [];
  let y = Infinity;
  for (let i = 0; i <= 4; i++) {
    y = Math.min(y, pave((i / 4) * from));
  }
  y -= 0.2;
  plans.forEach(({ bay, look }, index) => {
    const low = Math.min(pave(bay.from + 0.1), pave(bay.to - 0.1));
    const high = Math.max(pave(bay.from + 0.1), pave(bay.to - 0.1));
    if (bay.room) {
      list.push(null);
      list2.push({
        x: bay.from,
        y,
        w: bay.to - bay.from,
        h: edge.top - y,
        fill: 'none',
      });
      return;
    }
    if (bay.kind === Trade.Blank) {
      list.push(null);
      list2.push(...frontOf4(bay, high, edge.top, house, plans[index].draw('holes')));
      return;
    }
    if (!look) {
      const ledge = makeFront(edge, bay, low, high);
      list.push(ledge);
      list2.push({
        x: ledge.x0,
        y,
        w: ledge.x1 - ledge.x0,
        h: ledge.head - y,
        fill: 'none',
      });
      return;
    }
    const [x0, x1] = listFront(edge, bay, index, plans.length);
    const floor = high + look.step;
    const top2 = edge.top - floor;
    const v = Math.min(0.85, Math.max(0.42, top2 * 0.17));
    const y2 = edge.top - top - 0.03;
    const head = Math.min(y2 - v - 0.03, floor + (look.body === 'wall' ? 2.7 : 4.4));
    const x = y2 - v - head > 0.35;
    const signLow = x ? head + 0.1 : y2 - v;
    const ledge = {
      x0,
      x1,
      floor,
      head,
      signLow,
      signTop: x ? Math.min(y2, signLow + Math.min(1.3, Math.max(v, top2 * 0.2))) : y2,
      low,
      high,
    };
    list.push(ledge);
    list2.push({
      x: ledge.x0,
      y,
      w: ledge.x1 - ledge.x0,
      h: head - y,
      fill: 'none',
    });
  });
  out.use(house.wall).wall(0, from, y, edge.top, list2, {
    thick: plans.some((plan) => plan.look?.thin) ? 0.05 : 0.32,
  });
  const pen = out.use(house.wall).pen('solid', {
    shadow: 'near',
  });
  pen.shade(0.9);
  if (!edge.cornerLeft) {
    drawQuad(pen, [0, y, -1.4], [0, y, 0], [0, edge.top, 0], [0, edge.top, -1.4]);
  }
  if (!edge.cornerRight) {
    drawQuad(pen, [from, y, 0], [from, y, -1.4], [from, edge.top, -1.4], [from, edge.top, 0]);
  }
  let to = 0;
  for (const { bay } of [
    ...plans.filter((plan) => plan.bay.room),
    {
      bay: {
        from,
        to: from,
      },
    },
  ]) {
    if (bay.from - to > 0.3) {
      out.use(house.trim).cornice(
        [
          [to, 0],
          [bay.from, 0],
        ],
        edge.top - top,
        house.iron ? 'modillion' : 'simple',
        top,
      );
    }
    to = bay.to;
  }
  plans.forEach((plan, index) => {
    const l = list[index];
    if (!l) {
      if (!plan.bay.room) {
        drawFront15(out, plan, y, edge.top, pave, list2);
      }
      return;
    }
    const out2 = out.at(0, l.floor, 0);
    if (plan.look) {
      drawFront4(out2, edge, plan.look, l, plan, house, y - l.floor, o, pave);
      if (paint > 0 && plan.look.gate === 'down') {
        drawAds2(
          out2,
          l.x0 + 0.1,
          l.x1 - 0.1,
          0.12,
          l.head - l.floor - 0.34,
          out2.lod ? -0.068 : 0.096 - frontOf(plan.look),
          0.4 + 0.6 * paint,
          plan.draw('night'),
        );
      }
    } else if (plan.bay.kind === Trade.HomesDoor) {
      drawFront12(out2, l, plan, house, y - l.floor);
      drawGraffiti3(out2, l.x0 + 0.1, l.x1 - 0.1, 0, -0.205, paint, plan.draw('night'));
    } else if (plan.bay.kind === Trade.GarageDoor || plan.bay.kind === Trade.Loading) {
      drawFront13(out2, l, plan, y - l.floor);
      if (paint > 0) {
        drawAds2(
          out2,
          l.x0 + 0.1,
          l.x1 - 0.1,
          Math.max(0, y - l.floor) + 0.1,
          l.head - l.floor - 0.34,
          out2.lod ? -0.045 : -0.226,
          0.35 + 0.5 * paint,
          plan.draw('night'),
        );
      }
    } else {
      drawFront14(out2, edge, l, plan, house, y - l.floor);
    }
  });
  if (paint > 0 && plans.length) {
    drawGraffiti(
      out,
      0,
      from,
      edge.top - top,
      [
        ...list2,
        ...plans.flatMap(({ bay, look }) =>
          bay.room || look?.clad
            ? [
                {
                  x: bay.from + 0.1,
                  y,
                  w: bay.to - bay.from - 0.2,
                  h: edge.top - y,
                },
              ]
            : [],
        ),
      ],
      pave,
      0,
      paint,
      plans[0].draw('night'),
    );
  }
}
function frontOf4(bay, high, top, front, random) {
  const to = bay.to - bay.from;
  const to2 = Math.floor(to / 3.3);
  const list = [];
  if (to < 2.2) {
    return list;
  }
  const w = random.between(1.05, 1.7);
  const h = Math.min(top - high - 1.6, w * random.between(1, 1.5));
  const u = random.between(0.9, 1.25);
  const head = random.choose(['lintel', 'flat', 'segment']);
  const frame = {
    surface: 'steel.painted',
    tint: random.choose([
      [88, 94, 92],
      [60, 62, 64],
      [120, 110, 96],
    ]),
    wear: 0.6,
  };
  const tint = random.choose([
    [40, 38, 36],
    [226, 222, 212],
    [58, 48, 40],
  ]);
  for (let i = 0; i < Math.max(1, to2); i++) {
    const from = bay.from + ((i + 0.5) * to) / Math.max(1, to2);
    const random2 = random();
    if (random2 < (front.homes ? 0.05 : 0.16)) {
      list.push({
        x: from - 0.5,
        y: high + 0.02,
        w: 1,
        h: 2.15,
        depth: 0.12,
        fill: 'door',
        frame,
        head: 'flat',
      });
    } else if (random2 < (front.homes ? 0.08 : 0.24)) {
      list.push({
        x: from - 0.45,
        y: high + 2,
        w: 0.9,
        h: 0.55,
        depth: 0.05,
        fill: 'louvre',
        head: 'flat',
        sill: false,
      });
    } else if ((front.homes || random2 < 0.84) && h > 0.6) {
      list.push({
        x: from - w / 2,
        y: high + u,
        w,
        h,
        depth: 0.16,
        head,
        trim: front.trim,
        sill: true,
        ...(front.homes && random2 > 0.13
          ? {
              fill: 'sash',
              frame: {
                surface: 'wood.painted',
                tint,
                wear: 0.4,
              },
              glass: {
                room: 'home',
                blinds: 0.65,
              },
            }
          : random2 < 0.42
            ? {
                fill: 'brick',
              }
            : {
                frame,
                fill: 'steel',
                glass: {
                  room: 'office',
                  blinds: 0.8,
                },
              }),
      });
    }
  }
  return list;
}
function makeFront(edge, bay, low, high) {
  const to = bay.to - bay.from;
  const o = (bay.from + bay.to) / 2;
  const floor = high + 0.02;
  const signTop = edge.top - 0.45;
  let to2 = Math.min(1.25, to - 0.3);
  let head = Math.min(signTop, floor + 2.75);
  if (bay.kind === Trade.GarageDoor || bay.kind === Trade.Loading) {
    to2 = Math.min(to - 0.6, bay.kind === Trade.Loading ? 3.2 : 4.6);
    head = Math.min(signTop, floor + 3.6);
  } else if (bay.kind === Trade.OfficeLobby) {
    to2 = Math.min(to - 0.7, 5.2);
    head = Math.min(signTop, floor + 4.2);
  }
  return {
    x0: o - to2 / 2,
    x1: o + to2 / 2,
    floor,
    head,
    low,
    high,
    signLow: head + 0.05,
    signTop,
  };
}
function drawFront2(out, x0, x1, r, i, pave) {
  if (out.lod > 0) {
    return;
  }
  const pen = out
    .use({
      surface: 'stone.granite',
      wear: 0.7,
    })
    .pen('solid', {
      shadow: 'none',
    });
  pen.shade(0.85);
  drawQuad(pen, [x0, pave, i], [x1, pave, i], [x1, pave, r], [x0, pave, r]);
}
function drawFront3(out, look, side, draw, i, iron) {
  const draw2 = draw('inside');
  const { x0, x1, foot, head } = side;
  const x1_2 = x1 - x0;
  const f = out.lod === 0;
  const p = look.gate === 'down';
  const m = frontOf(look);
  const out2 = out.at(x0, 0, -m);
  const bar = Math.min(
    head - 0.02,
    look.transom && head > 2.75 ? Math.max(2.2, Math.min(2.75, head * 0.74)) : Math.min(head, 2.5),
  );
  const flag = {
    look,
    heights: {
      foot,
      bulk: look.bulk,
      bar,
      head,
    },
    seed: draw2(),
    lit: look.trade === 'vacant' ? 0.1 : draw2.between(0.75, 1),
    clear: i && f,
  };
  if (!f) {
    drawFront5(out, out2, look, side, flag, x1_2);
    if (p) {
      drawAds2(
        out,
        x0 + 0.08,
        x1 - 0.08,
        Math.max(foot, side.pave) + 0.1,
        head - 0.32,
        -0.074,
        look.wear,
        draw('paint'),
      );
    }
    if (iron && look.gate !== 'down') {
      const pen = out.use(iron).pen('solid', {
        shadow: 'none',
      });
      for (const e of frontOf5(x1_2, frontOf3(look, x1_2))) {
        wallQuad(pen, x0 + e - 0.13, x0 + e + 0.13, foot, head, -0.02);
      }
    }
    return;
  }
  drawFront2(out, x0, x1, -m - 0.02, 0.01, side.pave + 0.008);
  if (p) {
    wallQuad(
      out
        .use({
          surface: 'steel.painted',
          tint: [40, 40, 42],
        })
        .pen('solid'),
      x0,
      x1,
      foot,
      head,
      -m - 0.04,
    );
  } else {
    const { deep, splay, leaves } = look.entry;
    const [from, to] = frontOf3(look, x1_2);
    const x1 = to - from;
    const distance = from - splay < 0.3 ? 0 : from - splay;
    const x1_3 = to + splay > x1_2 - 0.3 ? x1_2 : to + splay;
    if (deep < 0.1) {
      if (from > 0) {
        doWindows2(out2, flag, from, 0);
      }
      if (x1) {
        doWindows4(out2.at(from, 0, 0), flag, x1, from, leaves);
      }
      if (to < x1_2) {
        doWindows2(out2.at(to, 0, 0), flag, x1_2 - to, to);
      }
    } else {
      const fn = (x, z, n, r, to) =>
        doWindows2(out2.at(x, 0, z, Math.atan2(r - z, n - x)), flag, Math.hypot(n - x, r - z), to);
      if (distance > 0.05) {
        doWindows2(out2, flag, distance, 0);
      }
      if (x1_3 < x1_2 - 0.05) {
        doWindows2(out2.at(x1_3, 0, 0), flag, x1_2 - x1_3, x1_3);
      }
      if (distance > 0.05 || distance < from) {
        fn(distance, 0, from, -deep, distance);
      } else {
        doFront(out2, 0, -deep, foot, head, 1, look);
      }
      if (x1_3 < x1_2 - 0.05 || x1_3 > to) {
        fn(to, -deep, x1_3, 0, to);
      } else {
        doFront(out2, x1_2, -deep, foot, head, -1, look);
      }
      doWindows4(out2.at(from, 0, -deep), flag, x1, from, leaves);
      drawFront6(out2, distance, x1_3, from, to, deep, foot, head, draw2);
      if (-side.pave > 0.22 && m > 0.2) {
        drawLedge(
          out2
            .use({
              surface: 'stone.granite',
              wear: 0.6,
            })
            .pen('solid', {
              shadow: 'near',
            }),
          distance,
          x1_3,
          foot,
          side.pave / 2,
          0,
          m - 0.02,
          {
            ends: false,
          },
        );
      }
    }
    if (flag.clear) {
      const i = drawFront7(
        out,
        side,
        flag,
        -m,
        frontOf2(look),
        {
          from,
          to,
          a: deep < 0.1 ? from : distance,
          b: deep < 0.1 ? to : x1_3,
          deep: deep < 0.1 ? 0 : deep,
        },
        draw2,
      );
      const bulk = look.bulk > 0.3 ? look.bulk : 0.012;
      const l = side.meets?.left ? side.meets.left - (side.left ?? 0) + 0.1 : 0;
      for (const [n, p] of deep < 0.1
        ? [
            [0, from],
            [to, x1_2],
          ]
        : [
            [0, distance],
            [x1_3, x1_2],
          ]) {
        drawOutside2(out, look.goods, x0 + Math.max(n, l), x0 + p, bulk, head, -m, i, draw2);
      }
    }
  }
  if (iron) {
    drawFront8(out, side, iron, frontOf3(look, x1_2));
  }
  if (p) {
    drawAds2(
      out,
      x0 + 0.08,
      x1 - 0.08,
      Math.max(foot, side.pave) + 0.1,
      head - 0.32,
      -m + 0.084,
      look.wear,
      draw('paint'),
    );
  }
  drawLookColours6(
    out,
    look.gate,
    x0,
    x1,
    Math.max(foot, side.pave),
    look.body === 'wood' || look.body === 'iron' ? head : head + 0.02,
    -m + 0.02,
    look.wear,
    draw('gate'),
  );
  const draw3 = draw('pane');
  if (!p) {
    const [e, n] = frontOf3(look, x1_2);
    const splay = look.entry.deep < 0.1 ? 0 : look.entry.splay;
    const bar2 = look.transom ? bar : head;
    const list = [
      [0, e - splay < 0.3 ? 0 : e - splay],
      [n + splay > x1_2 - 0.3 ? x1_2 : n + splay, x1_2],
    ].filter(([e, t]) => t - e > 0.45);
    const chance = look.sign.style === 'glass' || (look.sign.style !== 'neon' && !look.neon && draw3.chance(0.25));
    const s = +(list.length > 1 && list[1][1] - list[1][0] > list[0][1] - list[0][0]);
    list.forEach(([e, n], index) => doAds(out2, look, e, n, look.bulk, bar2, -0.034, !(chance && index === s), draw3));
    if (chance && list.length) {
      const [e, n] = list[s];
      const r = Math.max(1, Math.round((n - e) / look.light));
      const x = e + ((n - e) * (Math.floor(r / 2) + 0.5)) / r;
      if (n - e > 0.9) {
        drawLookColours(
          out2,
          look.sign,
          x,
          Math.min(1.75, bar - 0.4),
          -0.036,
          Math.min(((n - e) / r) * 0.82, 1.7),
          look.sign.style === 'glass' ? 0.42 : 0.26,
          {
            ink: [244, 240, 228],
            raised: 0.001,
          },
        );
      }
    }
    if (n) {
      doAds3(
        out2.at(0, 0, -look.entry.deep),
        look,
        (e + n) / 2 + (look.entry.leaves === 2 ? (n - e) / 4 : 0),
        look.entry.leaves === 2 ? (n - e) / 2 : n - e,
        -0.044,
        draw3,
      );
    }
    if (look.neon && list.length) {
      const [e, n] = list[0];
      doAds2(out2, look, (e + n) / 2, Math.min(bar2 - 0.35, 1.95), -0.09, n - e, draw3);
    }
  }
}
function drawFront4(out, edge, look, ledge, plan, front, foot, s, ground) {
  drawFront3(
    out,
    look,
    {
      x0: ledge.x0,
      x1: ledge.x1,
      foot,
      pave: Math.min(ground(ledge.x0), ground(ledge.x1)) - ledge.floor,
      head: ledge.head - ledge.floor,
      meets: plan.meets,
      left: ledge.x0,
      right: edge.length - ledge.x1,
    },
    plan.draw,
    s && !plan.flat,
    look.body === 'iron' ? (front.iron ?? front.trim) : undefined,
  );
  drawFront9(out, edge, look, ledge, plan);
  if (look.gate !== 'down') {
    const [t, a] = frontOf3(look, ledge.x1 - ledge.x0);
    drawAds3(
      out,
      look,
      ledge.x0,
      ledge.x1,
      [ledge.x0 + t, ledge.x0 + a],
      (e) => ground(e) - ledge.floor,
      ledge.head - ledge.floor + 0.04,
      plan.draw('out'),
    );
  }
}
function drawFront5(out, edge, look, ledge, flag, x1) {
  const { foot, bulk, head } = flag.heights;
  if (look.gate === 'down') {
    wallQuad(
      out
        .use({
          surface: 'steel.painted',
          tint: [158, 160, 158],
          wear: 0.6,
        })
        .pen('solid', {
          shadow: 'none',
        }),
      ledge.x0,
      ledge.x1,
      foot,
      head,
      -0.08,
    );
    return;
  }
  const z = -0.04;
  const [u, d] = listPaneCodes2(Math.min(x1, look.light), head - bulk);
  wallQuad(drawWindows(edge, flag, 'glass'), 0, x1, bulk, head, z, u, bulk + d);
  const pen = edge.use(look.frame).pen('solid', {
    shadow: 'none',
  });
  const [x0, x1_2] = frontOf3(look, x1);
  const pen2 = edge.use(look.bulkFinish).pen('solid', {
    shadow: 'none',
  });
  wallQuad(pen2, 0, x0, foot, bulk, z);
  wallQuad(pen2, x1_2, x1, foot, bulk, z);
  if (x1_2) {
    wallQuad(pen.shade(0.7), x0, x1_2, foot, Math.min(0.2, bulk), z);
    if (bulk > 0.2) {
      wallQuad(drawWindows(edge, flag, 'glass').shade(0.6), x0, x1_2, 0.2, bulk, z, u + x0, 0.2 + d);
    }
  }
  let x0_2 = 0;
  for (const x0_3 of x1_2 ? [0, x0, x1_2 - 0.08, x1 - 0.08] : [0, x1 - 0.08]) {
    if (x0_3 >= x0_2) {
      wallQuad(pen, x0_3, x0_3 + 0.08, 0, head, -0.010000000000000002);
      x0_2 = x0_3 + 0.1;
    }
  }
}
function doFront(edge, x1, deep, foot, head, a, look) {
  const pen = edge.use(look.clad ?? look.frame).pen('solid', {
    shadow: 'near',
  });
  pen.shade(0.85);
  x1 += a * 0.005;
  if (a > 0) {
    drawQuad(pen, [x1, foot, 0], [x1, foot, deep], [x1, head, deep], [x1, head, 0]);
  } else {
    drawQuad(pen, [x1, foot, deep], [x1, foot, 0], [x1, head, 0], [x1, head, deep]);
  }
}
function drawFront6(out, x0, x1, from, to, deep, foot, head, random) {
  const choose = random.choose([
    {
      surface: 'tile.mosaic',
      tint: [214, 206, 188],
      wear: 0.6,
    },
    {
      surface: 'concrete',
      wear: 0.7,
    },
    {
      surface: 'stone.marble',
      wear: 0.6,
    },
    {
      surface: 'stone.graniteDark',
      wear: 0.5,
    },
  ]);
  const pen = out.use(choose).pen('solid', {
    shadow: 'none',
  });
  const fn = (x, z, y, ny, i, out = pen) => {
    out.shade(i);
    return out.vertex(x, y, z, 0, ny, 0, x, -z);
  };
  pen.quad(fn(x0, 0, 0, 1, 0.95), fn(x1, 0, 0, 1, 0.95), fn(to, -deep, 0, 1, 0.62), fn(from, -deep, 0, 1, 0.62));
  wallQuad(pen, x0, x1, foot, 0, 0.001);
  head -= 0.006;
  const pen2 = out
    .use({
      surface: 'paint.matt',
      tint: [206, 202, 192],
      wear: 0.4,
    })
    .pen('solid', {
      shadow: 'near',
    });
  pen2.quad(
    fn(from, -deep, head, -1, 0.5, pen2),
    fn(to, -deep, head, -1, 0.5, pen2),
    fn(x1, 0, head, -1, 0.8, pen2),
    fn(x0, 0, head, -1, 0.8, pen2),
  );
  const pen3 = out
    .pen('glow', {
      shadow: 'none',
    })
    .tint(255, 232, 196)
    .data(0.3, 0.8, 0, random());
  const m = (from + to) / 2;
  const deep2 = -deep * 0.5;
  drawQuad(
    pen3,
    [m - 0.09, head - 0.012, deep2 - 0.09],
    [m + 0.09, head - 0.012, deep2 - 0.09],
    [m + 0.09, head - 0.012, deep2 + 0.09],
    [m - 0.09, head - 0.012, deep2 + 0.09],
  );
}
function drawFront7(out, ledge, walker, r, i, a, random) {
  const z = -i;
  const bulk = walker.heights.bulk;
  const head = ledge.head - 0.012;
  const { meets } = ledge;
  const x0 = meets?.left ? ledge.x0 - (ledge.left ?? 0) + meets.left : ledge.x0 + 0.01;
  const x1 = ledge.x1 - 0.01;
  const x1_2 = meets?.right ? ledge.x1 + (ledge.right ?? 0) - meets.right : x1;
  const x1_3 = meets?.right ? ledge.x1 + (ledge.right ?? 0) - 0.05 : x1;
  const [h, low] = listPaneCodes2(Math.max(0.1, x1_2 - x0), head);
  if (x1_2 > x0) {
    wallQuad(
      drawWindows(out, walker, 'glass').surface('glass.dark', 0, -1),
      x0,
      x1_2,
      0,
      head,
      z,
      x0 - ledge.x0 + h,
      low,
    );
  }
  const pen = out
    .use({
      surface: 'paint.matt',
      tint: random.choose([
        [226, 222, 212],
        [240, 238, 232],
        [188, 178, 160],
        [150, 142, 130],
      ]),
      wear: 0.2,
    })
    .pen('solid', {
      shadow: 'none',
    });
  litSheetOf(pen, walker.seed);
  pen.shade(0.7);
  if (!meets?.left) {
    drawQuad(pen, [x0, 0, r], [x0, 0, z], [x0, head, z], [x0, head, r]);
  }
  if (!meets?.right) {
    drawQuad(pen, [x1, 0, z], [x1, 0, r], [x1, head, r], [x1, head, z]);
  }
  if (meets?.left) {
    drawQuad(
      pen,
      [ledge.x0, 0, -0.325],
      [ledge.x0 - (ledge.left ?? 0) + 0.3, 0, -0.325],
      [ledge.x0 - (ledge.left ?? 0) + 0.3, head, -0.325],
      [ledge.x0, head, -0.325],
    );
  }
  if (meets?.right) {
    drawQuad(
      pen,
      [x1_3 - 0.25, 0, -0.325],
      [ledge.x1, 0, -0.325],
      [ledge.x1, head, -0.325],
      [x1_3 - 0.25, head, -0.325],
    );
  }
  pen.shade(0.6);
  drawQuad(pen, [x0, head, z], [x1_3, head, z], [x1_3, head, r], [x0, head, r]);
  const pen2 = out
    .use(
      random.choose([
        {
          surface: 'wood.varnished',
          wear: 0.2,
        },
        {
          surface: 'paint.matt',
          tint: [232, 228, 218],
          wear: 0.2,
        },
        {
          surface: 'wood.planks',
          wear: 0.2,
        },
        {
          surface: 'ground.concrete',
          wear: 0.3,
        },
      ]),
    )
    .pen('solid', {
      shadow: 'none',
    });
  litSheetOf(pen2, walker.seed);
  pen2.shade(0.7);
  drawQuad(pen2, [x0, 0.01, r], [x1_3, 0.01, r], [x1_3, 0.01, z], [x0, 0.01, z]);
  if (bulk > 0.3) {
    const fn = (x, z) => pen2.vertex(x, bulk, z, 0, 1, 0, x, -z);
    const x0_2 = ledge.x0;
    const fn2 = (list) => {
      const list2 = list.map(([t, n]) => fn(t, n));
      for (let i = 1; i + 1 < list2.length; i++) {
        pen2.triangle(list2[0], list2[i], list2[i + 1]);
      }
    };
    pen2.shade(0.85);
    const x0_3 = x0_2 + a.from;
    const x0_4 = x0_2 + a.to;
    const x0_5 = x0_2 + a.a;
    const x0_6 = x0_2 + a.b;
    if (x0_3 - x0 > 0.05) {
      fn2([[x0, z], [x0, r], [Math.max(x0, x0_5), r], ...(a.deep ? [[x0_3, r - a.deep]] : []), [x0_3, z]]);
      drawQuad(pen2, [x0_3, 0.01, r - a.deep], [x0_3, 0.01, z], [x0_3, bulk, z], [x0_3, bulk, r - a.deep]);
    }
    if (x1_3 - x0_4 > 0.05) {
      fn2([[x1_3, z], [x0_4, z], ...(a.deep ? [[x0_4, r - a.deep]] : []), [Math.min(x1_3, x0_6), r], [x1_3, r]]);
      drawQuad(pen2, [x0_4, 0.01, z], [x0_4, 0.01, r - a.deep], [x0_4, bulk, r - a.deep], [x0_4, bulk, z]);
    }
  }
  return z;
}
function frontOf5(x1, point) {
  const n = Math.max(1, Math.round(x1 / 2.7));
  const list = [];
  for (let i = 1; i < n; i++) {
    let a = (x1 * i) / n;
    if (point[1] && a > point[0] - 0.14 && a < point[1] + 0.14) {
      a = a - point[0] < point[1] - a && point[0] > 0.3 ? point[0] - 0.14 : point[1] + 0.14;
    }
    if (a > 0.2 && a < x1 - 0.2) {
      list.push(a);
    }
  }
  return list;
}
function drawFront8(out, ledge, iron, r) {
  const out2 = out.use(iron);
  for (const e of frontOf5(ledge.x1 - ledge.x0, r)) {
    out2.column(ledge.x0 + e, ledge.foot, -0.13, ledge.head - ledge.foot, 0.115, 'castiron', true);
  }
}
function drawFront9(out, edge, look, ledge, i) {
  const { bay, draw } = i;
  const signLow = ledge.signLow - ledge.floor;
  const signTop = ledge.signTop - ledge.floor;
  const head = ledge.head - ledge.floor;
  const foot = ledge.low - ledge.floor - 0.15;
  const from = bay.from + 0.02;
  const to = bay.to - 0.02;
  if (look.clad) {
    const pen = out
      .use(look.clad)
      .pen('solid', {
        shadow: 'near',
      })
      .data(look.wear * 0.7, 0, /wood|iron/.test(look.clad.surface ?? '') ? look.wear * 0.5 : 0, draw('clad')());
    const depth = 0.04;
    drawLedge(pen, from, to, head - 0.01, signTop, 0, depth, {
      over: out.lod === 0,
      under: out.lod === 0,
    });
    for (const [x0, x1] of [
      [from, ledge.x0],
      [ledge.x1, to],
    ]) {
      drawLedge(pen, x0, x1, foot, head - 0.01, 0, depth, {
        over: false,
        under: false,
      });
    }
    if (out.lod === 0 && (look.body === 'wood' || look.body === 'folding')) {
      drawFront10(out, look, from, to, ledge, foot, head);
    }
  }
  drawLookColours2(out, look, from + 0.08, to - 0.08, signLow + 0.03, signTop - 0.02, draw('board'));
  if (look.awning) {
    const y =
      look.sign.style === 'awning'
        ? signTop - 0.02
        : look.awning.kind === 'cloth'
          ? Math.min(signLow, head + 0.03)
          : signLow;
    if (y - look.awning.drop - look.awning.valance > 2.02) {
      drawLookColours3(out, look, look.awning, ledge.x0 - 0.1, ledge.x1 + 0.1, y);
    } else {
      drawLookColours3(
        out,
        look,
        {
          ...look.awning,
          drop: Math.max(0.2, y - look.awning.valance - 2.05),
        },
        ledge.x0 - 0.1,
        ledge.x1 + 0.1,
        y,
      );
    }
  }
  if (look.tall) {
    const random = draw('blade');
    const depth = random.between(0.5, 0.68);
    drawLookColours9(
      out,
      look.sign,
      random.chance(0.5) ? from + 0.25 : to - 0.25,
      edge.top - ledge.floor + random.between(0.35, 0.7) + depth * 4,
      depth,
      depth * random.between(3.2, 4),
      random,
    );
  } else if (look.blade && !look.awning && edge.length > 4) {
    const random = draw('blade');
    const depth = random.between(0.55, 0.8);
    const signTop2 = Math.max(signTop + 0.1, 3.2);
    drawLookColours9(
      out,
      look.sign,
      random.chance(0.5) ? from + 0.2 : to - 0.2,
      Math.min(signTop2, signTop + 0.35),
      depth,
      depth * random.choose([1, 0.7, 1.3]),
      random,
    );
  }
  if (look.banner) {
    const random = draw('banner');
    drawLookColours7(
      out,
      look.sign,
      random.chance(0.5) ? from + 0.25 : to - 0.25,
      edge.top - ledge.floor + random.between(2.6, 3.1),
      random,
    );
  }
  if (look.sign.style === 'neon' && out.lod === 0) {
    const [t, i, a] = draw('neon').choose([
      [255, 70, 60],
      [255, 150, 60],
      [90, 190, 255],
      [255, 90, 170],
    ]);
    drawLookColours(
      out,
      {
        ...look.sign,
        line: '',
      },
      (ledge.x0 + ledge.x1) / 2,
      (signLow + signTop) / 2,
      look.clad ? 0.06 : 0.02,
      (to - from) * 0.7,
      (signTop - signLow) * 0.7,
      {
        ink: [t, i, a],
        lit: 'neon',
        raised: 0.05,
      },
    );
  }
  if (look.lamps && out.lod === 0) {
    for (let i = 0, n = Math.max(2, Math.round((to - from) / 1.7)); i < n; i++) {
      drawFront11(out, from + ((to - from) * (i + 0.5)) / n, signTop + 0.05);
    }
  }
}
function drawFront10(out, look, from, to, ledge, foot, head) {
  const pen = out.use(look.frame).pen('solid', {
    shadow: 'near',
  });
  for (const [x0, x1] of [
    [from, ledge.x0],
    [ledge.x1, to],
  ]) {
    if (!(x1 - x0 < 0.1)) {
      drawLedge(pen, x0, x1, foot, 0.32, 0.04, 0.07, {
        under: false,
      });
      if (x1 - x0 > 0.2) {
        drawLedge(pen, x0 + 0.05, x1 - 0.05, 0.42, head - 0.22, 0.04, 0.055);
      }
      drawLedge(pen, x0, x1, head - 0.1, head - 0.02, 0.04, 0.085);
    }
  }
}
function drawFront11(out, x, y) {
  out.sheet.stand('shop.gooseneck', ...out.where(x, y, 0), yawOfFrame(out), 1);
}
function drawFront12(out, t, plan, front, foot) {
  const head = t.head - t.floor;
  const x1 = t.x1 - t.x0;
  const draw = plan.draw('door');
  const z = -0.24;
  const l = {
    surface: 'wood.painted',
    tint: draw.choose([
      [40, 34, 30],
      [92, 26, 24],
      [26, 44, 40],
      [22, 22, 24],
      [70, 50, 38],
      [34, 44, 62],
    ]),
    wear: draw.between(0.3, 0.8),
  };
  if (out.lod > 0) {
    wallQuad(
      out.use(l).pen('solid', {
        shadow: 'none',
      }),
      t.x0,
      t.x1,
      foot,
      head,
      -0.05,
    );
    return;
  }
  drawFront2(out, t.x0, t.x1, -0.3, 0.03, 0.004);
  wallQuad(
    out.use('stone.granite').pen('solid', {
      shadow: 'none',
    }),
    t.x0,
    t.x1,
    foot,
    0.004,
    0.03,
  );
  const pen = out.use(l).pen('solid', {
    shadow: 'near',
  });
  const d = 0.08;
  const head2 = 2.12;
  const x0 = t.x0;
  const x1_2 = t.x1;
  for (const x0_2 of [x0, x1_2 - d]) {
    drawLedge(pen, x0_2, x0_2 + d, 0, head, z, -0.19, {
      over: false,
      under: false,
    });
  }
  drawLedge(pen, x0 + d, x1_2 - d, head2, 2.19, z, -0.19, {
    ends: false,
  });
  drawLedge(pen, x0 + d, x1_2 - d, head - d, head, z, -0.19, {
    ends: false,
    over: false,
  });
  const pen2 = out
    .pen('glass', {
      shadow: 'none',
    })
    .tint(255, 255, 255)
    .shade(1)
    .data(draw(), 4 / 255, 0, 0.8);
  wallQuad(pen2, x0 + d, x1_2 - d, 2.19, head - d, -0.22999999999999998, 0, 2.2);
  const x0_2 = x0 + d + 0.004;
  const x1_3 = x1_2 - d - 0.004;
  const depth = -0.205;
  const chance = draw.chance(0.6);
  pen.shade(0.85);
  wallQuad(pen, x0_2, x1_3, 0.01, head2, -0.22699999999999998);
  pen.shade(1);
  for (const x0 of [x0_2, x1_3 - 0.11]) {
    drawLedge(pen, x0, x0 + 0.11, 0.01, head2, -0.22699999999999998, depth, {
      over: false,
      under: false,
    });
  }
  for (const [foot, head] of [
    [0.01, 0.24],
    [0.95, 1.07],
    [2, head2],
  ]) {
    drawLedge(pen, x0_2 + 0.11, x1_3 - 0.11, foot, head, -0.22699999999999998, depth, {
      ends: false,
    });
  }
  if (chance) {
    wallQuad(pen2, x0_2 + 0.14, x1_3 - 0.14, 1.1, 1.9700000000000002, -0.217, 0, 1.1);
  } else {
    drawLedge(pen, x0_2 + 0.16, x1_3 - 0.16, 1.12, 1.9500000000000002, -0.22699999999999998, -0.213);
  }
  drawLedge(pen, x0_2 + 0.16, x1_3 - 0.16, 0.3, 0.9, -0.22699999999999998, -0.213);
  const pen3 = out
    .use({
      surface: 'bronze',
      wear: 0.3,
    })
    .pen('solid', {
      shadow: 'none',
    });
  drawLedge(pen3, x1_3 - 0.075, x1_3 - 0.03, 0.98, 1.06, depth, -0.15);
  const pen4 = out
    .use({
      surface: 'steel.brushed',
      wear: 0.4,
    })
    .pen('solid', {
      shadow: 'none',
    });
  drawLedge(pen4, x1_2 + 0.07, x1_2 + 0.2, 1.25, 1.55, 0, 0.025);
  out.lamp((x0 + x1_2) / 2, head + 0.16, 0.1, 0.07, [255, 226, 176], 0.9);
  out.use(front.trim).box((x0 + x1_2) / 2, head + 0.02, 0.03, x1 + 0.3, 0.07, 0.06, ['back']);
  if (plan.bay.houseNo) {
    out.sign((x0 + x1_2) / 2, (2.19 + head - d) / 2, -0.22599999999999998, x1 * 0.5, 0.16, {
      text: String(plan.bay.houseNo),
      letters: 'roman',
      ink: [222, 184, 96],
      board: null,
      raised: 0.001,
    });
  }
}
function drawFront13(out, t, plan, foot) {
  const draw = plan.draw('gate');
  const head = t.head - t.floor;
  const tint = draw.choose([
    [150, 152, 150],
    [92, 100, 98],
    [60, 72, 66],
    [176, 172, 160],
  ]);
  t.x1 - t.x0;
  if (out.lod > 0) {
    wallQuad(
      out
        .use({
          surface: 'steel.painted',
          tint,
          wear: 0.6,
        })
        .pen('solid', {
          shadow: 'none',
        }),
      t.x0,
      t.x1,
      foot,
      head,
      -0.05,
    );
  } else {
    drawFront2(out, t.x0, t.x1, -0.3, 0.01, 0.004);
    drawLookColours6(out, 'down', t.x0, t.x1, foot, head, -0.29, 0.7, draw);
    const out2 = out.use({
      surface: 'steel.painted',
      tint: [196, 160, 40],
      wear: 0.8,
    });
    if (draw.chance(0.5)) {
      for (const x of [t.x0 + 0.12, t.x1 - 0.12]) {
        out2.lathe(
          x,
          foot,
          0.16,
          [
            [0.08, 0],
            [0.08, 1 - foot],
            [0.05, 1.06 - foot],
            [0, 1.08 - foot],
          ],
          10,
        );
      }
    }
  }
  if (plan.bay.kind === Trade.Loading || plan.draw('canopy').chance(0.25)) {
    drawLookColours3(
      out,
      {
        wear: 0.6,
      },
      {
        kind: 'metal',
        colour: [70, 74, 72],
        deep: 1.9,
        drop: 0,
        valance: 0,
        text: false,
      },
      t.x0 - 0.5,
      t.x1 + 0.5,
      Math.min(head + 0.2, t.signTop - t.floor - 0.2),
    );
  }
}
function drawFront14(out, edge, n, plan, front, foot) {
  const draw = plan.draw('door');
  const draw2 = plan.draw('canopy');
  const head = n.head - n.floor;
  const x1 = n.x1 - n.x0;
  const frame = draw.choose([
    {
      surface: 'bronze',
      wear: 0.25,
    },
    {
      surface: 'steel.brushed',
      wear: 0.3,
    },
    {
      surface: 'steel.painted',
      tint: [30, 30, 32],
      wear: 0.2,
    },
  ]);
  const flag = {
    look: {
      trade: 'lobby',
      body: 'metal',
      frame,
      clad: null,
      bulk: 0.12,
      bulkhead: 'plain',
      bulkFinish: frame,
      transom: 1,
      light: 1.5,
      room: 'lobby',
      wear: 0.2,
    },
    heights: {
      foot,
      bulk: 0.12,
      bar: Math.min(2.5, head),
      head,
    },
    seed: draw(),
    lit: 1,
    clear: false,
  };
  const out2 = out.at(n.x0, 0, -0.26);
  if (out.lod > 0) {
    wallQuad(
      drawWindows(out, flag, 'glass'),
      n.x0,
      n.x1,
      foot,
      head,
      -0.06,
      listPaneCodes2(1.5, head)[0],
      foot + listPaneCodes2(1.5, head)[1],
    );
  } else {
    drawFront2(out, n.x0, n.x1, -0.3, 0.02, 0.004);
    const x1_2 = Math.min(x1, x1 > 3 ? 1.9 : 1.1);
    const distance = (x1 - x1_2) / 2;
    if (distance > 0.3) {
      doWindows2(out2, flag, distance, 0);
      doWindows2(out2.at(distance + x1_2, 0, 0), flag, distance, distance + x1_2);
      doWindows4(out2.at(distance, 0, 0), flag, x1_2, distance, x1_2 > 1.5 ? 2 : 1);
    } else {
      doWindows4(out2, flag, x1, 0, x1 > 1.5 ? 2 : 1);
    }
    const pen = out.use(front.trim).pen('solid', {
      shadow: 'near',
    });
    for (const [x0, x1] of [
      [n.x0 - 0.24, n.x0],
      [n.x1, n.x1 + 0.24],
    ]) {
      drawLedge(pen, x0, x1, foot, head, 0, 0.06, {
        under: false,
      });
    }
    drawLedge(pen, n.x0 - 0.3, n.x1 + 0.3, head, head + 0.3, 0, 0.09);
    if (plan.bay.houseNo) {
      out.sign((n.x0 + n.x1) / 2, head + 0.15, 0.092, Math.min(1.4, x1 * 0.5), 0.2, {
        text: String(plan.bay.houseNo),
        letters: 'roman',
        ink: [206, 170, 90],
        board: null,
        raised: 0.02,
      });
    }
    for (const r of [n.x0 - 0.42, n.x1 + 0.42]) {
      if (r > 0.1 && r < edge.length - 0.1) {
        out.lamp(r, 2.2, 0.12, 0.09, [255, 226, 180], 1);
      }
    }
  }
  if (draw2.chance(0.45)) {
    const y = Math.min(head + 0.1, 3.1);
    if (draw2.chance(0.5)) {
      drawLookColours3(
        out,
        {
          wear: 0.3,
          sign: {
            name: plan.bay.houseNo ? String(plan.bay.houseNo) : '',
            line: '',
            chinese: '',
            style: 'cut',
            lettering: 'script.fine',
            board: [20, 20, 20],
            ink: [240, 236, 226],
          },
        },
        {
          kind: 'canopy',
          colour: draw2.choose([
            [24, 60, 44],
            [96, 22, 30],
            [22, 30, 56],
            [24, 24, 26],
          ]),
          deep: Math.min(3, Math.max(1.6, edge.setback - 0.9)),
          drop: 0,
          valance: 0.2,
          text: true,
        },
        n.x0,
        n.x1,
        y + 0.3,
      );
    } else {
      out.use(frame).box((n.x0 + n.x1) / 2, y, 0.7, x1 + 0.8, 0.22, 1.4, ['back']);
    }
  }
}
function drawFront15(out, plan, foot, top, ground, list) {
  const { bay } = plan;
  const draw = plan.draw('wall');
  const to = bay.to - bay.from;
  const l = (bay.from + bay.to) / 2;
  if (!(to < 0.8)) {
    if (to > 2.2) {
      const pen = out
        .use({
          surface: 'stone.granite',
          wear: 0.6,
        })
        .pen('solid', {
          shadow: 'none',
        });
      const head = Math.max(ground(bay.from), ground(bay.to)) + 0.42;
      let from = bay.from;
      for (const point of [
        ...list
          .filter((e) => e.x >= bay.from && e.x < bay.to && e.y < head)
          .sort((a, b) => a.x - b.x)
          .map((e) => [e.x - 0.02, e.x + e.w + 0.02]),
        [bay.to, bay.to],
      ]) {
        if (point[0] - from > 0.1) {
          drawLedge(pen, from, point[0], foot, head, 0, 0.035, {
            under: false,
          });
        }
        from = point[1];
      }
    }
    if (!(out.lod > 0)) {
      if (draw.chance(0.4)) {
        out
          .use({
            surface: 'panel.metal',
            tint: [120, 122, 120],
            wear: 0.7,
          })
          .louvres(l - Math.min(0.5, to * 0.3), l + Math.min(0.5, to * 0.3), foot + 1.9, foot + 2.5, 0.02);
      }
      if (draw.chance(0.5)) {
        out.sheet.stand('shop.siamese', ...out.where(l + (draw() - 0.5) * to * 0.4, foot + 0.75, 0), yawOfFrame(out));
      }
    }
  }
}
