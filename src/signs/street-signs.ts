// @ts-nocheck
import { facesOf, facesOf4 } from './faces.ts';
import { drawLettering2, drawLettering4, drawLettering6 } from './lettering.ts';
import { side } from './size.ts';

const ink = [238, 240, 238];
const ink2 = [22, 22, 24];
const ink3 = [178, 24, 32];
const head = [0, 98, 62];
const head2 = [0, 66, 140];
const ink4 = [246, 190, 20];
const tint = [176, 214, 24];
const tint2 = [238, 106, 20];
const streetSignsNumber = 0.004;
const out = 0.0055;
const streetSignsTable = {
  wear: 0.12,
  gloss: 0.2,
};
const sSquare = facesOf('s.square');
const streetSignsList = [(sSquare.x + sSquare.w / 2) / side, (sSquare.y + sSquare.h / 2) / side];
const out2 = 0.006699999999999999;
const drawStreetSigns = (out, text, x, y, i, a, ink, letters = 'street') =>
  drawLettering4(out, text, x, y, out2, i, a, {
    ...streetSignsTable,
    ink,
    letters,
  });
const drawStreetSigns2 = (out, mark, x, y, i, a, ink, mirror = false) =>
  drawLettering6(out, mark, x, y, out2, i, a, {
    ...streetSignsTable,
    ink,
    mirror,
  });
const streetSignsOf = (list) =>
  makeStreetSigns(ink, ink3, list, {
    letters: 'condensed.caps',
  });
const streetSignsOf2 = (list) =>
  makeStreetSigns(ink, head, list, {
    letters: 'condensed.caps',
  });
const streetSignsTable2 = {
  street: 'St',
  avenue: 'Ave',
  place: 'Pl',
  road: 'Rd',
  lane: 'Ln',
};
const streetSignsTable3 = {
  1: [205, 50, 44],
  2: [205, 50, 44],
  3: [205, 50, 44],
  4: [16, 132, 70],
  5: [16, 132, 70],
  6: [16, 132, 70],
  7: [156, 60, 150],
  A: [24, 74, 150],
  C: [24, 74, 150],
  E: [24, 74, 150],
  B: [232, 116, 32],
  D: [232, 116, 32],
  F: [232, 116, 32],
  M: [232, 116, 32],
  G: [104, 176, 76],
  J: [140, 94, 52],
  Z: [140, 94, 52],
  L: [134, 138, 140],
  N: [242, 196, 26],
  Q: [242, 196, 26],
  R: [242, 196, 26],
  W: [242, 196, 26],
  S: [108, 112, 116],
};
export const streetSignsTable4 = {
  'road.oneway': makeStreetSigns4(false),
  'road.oneway.left': makeStreetSigns4(true),
  'road.stop': (ctx, t, n) => {
    drawStreetSigns3(ctx, listStreetSigns(t, n, 8, Math.PI / 8), ink);
    drawLettering6(ctx, 's.octagon', 0, 0, out, t * 0.95, n * 0.95, {
      ...streetSignsTable,
      ink: ink3,
    });
    drawStreetSigns(ctx, 'STOP', 0, 0, t * 0.8, n * 0.34, ink, 'street');
  },
  'road.yield': (ctx, t, n) => {
    drawStreetSigns3(
      ctx,
      [
        [0, -n * 0.46],
        [t * 0.5, n * 0.42],
        [-t * 0.5, n * 0.42],
      ],
      ink3,
    );
    drawLettering6(ctx, 's.triangle', 0, n * 0.035, out, t * 0.58, n * 0.54, {
      ...streetSignsTable,
      ink,
    });
    drawStreetSigns(ctx, 'YIELD', 0, n * 0.16, t * 0.34, n * 0.095, ink3);
  },
  'road.donotenter': (ctx, t, n) => {
    drawStreetSigns3(ctx, streetSignsOf3(t, n), ink);
    drawLettering6(ctx, 's.disc', 0, 0, out, t * 0.94, n * 0.94, {
      ...streetSignsTable,
      ink: ink3,
    });
    drawStreetSigns6(ctx, 0, 0, t * 0.72, n * 0.13, ink, out2);
    drawStreetSigns(ctx, 'DO NOT', 0, n * 0.2, t * 0.5, n * 0.1, ink);
    drawStreetSigns(ctx, 'ENTER', 0, -n * 0.2, t * 0.5, n * 0.1, ink);
  },
  'road.wrongway': makeStreetSigns(ink3, ink, [
    ['WRONG', 1],
    ['WAY', 1],
  ]),
  'road.noturn.left': makeStreetSigns2('p.turn', true),
  'road.noturn.right': makeStreetSigns2('p.turn'),
  'road.nouturn': makeStreetSigns2('p.uturn'),
  'road.notrucks': makeStreetSigns2('p.truck'),
  'road.nobikes': makeStreetSigns2('p.bike'),
  'road.noturn.red': makeStreetSigns(ink, ink2, [
    ['NO', 1],
    ['TURN', 1],
    ['ON RED', 1],
  ]),
  'road.speed25': makeStreetSigns(
    ink,
    ink2,
    [
      ['SPEED', 0.7],
      ['LIMIT', 0.7],
      ['25', 1.9],
    ],
    {
      letters: 'street',
    },
  ),
  'road.speed20': makeStreetSigns(
    ink,
    ink2,
    [
      ['SPEED', 0.7],
      ['LIMIT', 0.7],
      ['20', 1.9],
    ],
    {
      letters: 'street',
    },
  ),
  'road.school': makeStreetSigns3('p.walker', 'SCHOOL', tint),
  'road.walkers': makeStreetSigns3('p.walker', undefined, tint),
  'road.bikes': makeStreetSigns3('p.bike', undefined, tint),
  'road.signal': makeStreetSigns3(
    '',
    `SIGNAL
AHEAD`,
  ),
  'road.bump': makeStreetSigns3('', 'BUMP'),
  'road.deadend': makeStreetSigns3(
    '',
    `DEAD
END`,
  ),
  'road.work': makeStreetSigns3(
    '',
    `ROAD
WORK
AHEAD`,
    tint2,
  ),
  'road.detour': (out, t, n) => {
    drawStreetSigns3(out, streetSignsOf3(t, n), tint2);
    drawStreetSigns4(out, t, n, n * 0.03, n * 0.03, ink2);
    drawStreetSigns(out, 'DETOUR', 0, n * 0.2, t * 0.8, n * 0.26, ink2);
    drawStreetSigns2(out, 'p.arrow', 0, -n * 0.2, t * 0.6, n * 0.36, ink2);
  },
  'road.closed': makeStreetSigns(ink, ink2, [
    ['SIDEWALK', 1],
    ['CLOSED', 1],
    ['USE OTHER SIDE', 0.7],
    ['>', 0.8],
  ]),
  'road.bikelane': makeStreetSigns(ink, ink2, [
    ['p.bike', 1.5],
    ['BIKE', 0.6],
    ['LANE', 0.6],
  ]),
  'road.bikeroute': makeStreetSigns(head, ink, [
    ['p.bike', 1.4],
    ['BIKE ROUTE', 0.7],
  ]),
  'road.yieldwalkers': makeStreetSigns(ink, ink2, [
    ['TURNING', 0.5],
    ['VEHICLES', 0.5],
    ['p.walker', 1.5],
    ['YIELD', 0.6],
  ]),
  'road.dismount': makeStreetSigns(ink, ink2, [
    ['CYCLISTS', 0.6],
    ['DISMOUNT', 0.6],
    ['p.bike', 1],
  ]),
  'road.busstop': (ctx, t, n) => {
    drawStreetSigns3(ctx, streetSignsOf3(t, n), head2);
    drawStreetSigns2(ctx, 'p.bus', 0, n * 0.33, t * 0.66, t * 0.66, ink);
    drawStreetSigns6(ctx, 0, n * 0.08, t * 0.9, n * 0.012, ink);
    drawStreetSigns(ctx, 'BUS STOP', 0, n * 0.02, t * 0.8, n * 0.05, ink);
    [String(1 + Math.floor(ctx.random() * 34)), String(40 + Math.floor(ctx.random() * 66))].forEach((text, index) => {
      drawStreetSigns6(ctx, 0, -n * (0.1 + index * 0.16), t * 0.8, n * 0.125, ink);
      drawStreetSigns(ctx, text, 0, -n * (0.1 + index * 0.16), t * 0.7, n * 0.08, head2);
    });
    drawStreetSigns(ctx, 'No Standing', 0, -n * 0.42, t * 0.8, n * 0.04, ink);
  },
  'road.parking.a': makeStreetSigns(
    ink,
    ink3,
    [
      ['NO', 1],
      ['STANDING', 0.75],
      ['ANYTIME', 0.62],
      ['<>', 0.6],
    ],
    {
      head: ink3,
      headRows: 1,
      letters: 'condensed.caps',
    },
  ),
  'road.parking.b': streetSignsOf2([
    ['2', 1.7],
    ['HOUR', 0.55],
    ['METERED PARKING', 0.5],
    ['9AM-7PM', 0.5],
    ['EXCEPT SUNDAY', 0.42],
    ['<>', 0.5],
  ]),
  'road.parking.c': (ctx, t, n, r) => {
    makeStreetSigns(
      ink,
      ink3,
      [
        ['', 2.1],
        ['8:30-10AM', 0.62],
        ['TUES & FRI', 0.62],
        ['<>', 0.55],
      ],
      {
        letters: 'condensed.caps',
      },
    )(ctx, t, n, r);
    const i = Math.min(t * 0.66, n * 0.46);
    const y = n * 0.23;
    drawStreetSigns(ctx, 'P', -i * 0.1, y, i, i * 0.76, ink3, 'street');
    drawStreetSigns2(ctx, 'p.broom', i * 0.2, y, i * 0.55, i * 0.66, ink2);
    drawLettering6(ctx, 'p.no', 0, y, 0.007899999999999999, i * 1.04, i * 1.04, {
      ...streetSignsTable,
      ink: ink3,
    });
  },
  'road.parking.d': streetSignsOf([
    ['TRUCK', 0.8],
    ['LOADING', 0.7],
    ['ONLY', 0.7],
    ['8AM-6PM', 0.55],
    ['MON THRU FRI', 0.45],
    ['>', 0.5],
  ]),
  'road.parking.e': streetSignsOf2([
    ['TAXI', 1.2],
    ['STAND', 0.9],
    ['3 CABS', 0.6],
    ['<>', 0.6],
  ]),
  'road.parking.f': makeStreetSigns(
    ink,
    ink3,
    [
      ['NO', 0.9],
      ['PARKING', 0.8],
      ['FIRE HYDRANT', 0.5],
      ['<>', 0.6],
    ],
    {
      head: ink3,
      headRows: 1,
      letters: 'condensed.caps',
    },
  ),
  'road.parking.g': streetSignsOf([
    ['NO STOPPING', 0.62],
    ['7-10AM', 0.6],
    ['4-7PM', 0.6],
    ['EXCEPT SUNDAY', 0.45],
    ['BUSES ONLY', 0.5],
    ['<', 0.5],
  ]),
  'road.parking.h': makeStreetSigns(
    ink,
    head,
    [
      ['PAY AT', 0.55],
      ['METER', 0.75],
      ['DISPLAY RECEIPT', 0.42],
      ['ON DASHBOARD', 0.42],
      ['<', 0.5],
    ],
    {
      head,
      headRows: 2,
      letters: 'condensed.caps',
    },
  ),
  'subway.bullets': (side, t, n) => {
    const r = Math.min(n, t / 3.3);
    ['4', '5', '6'].forEach((text, index) =>
      doStreetSigns(side, text, (index - 1) * r * 1.12, 0, r, streetSignsTable3[text], ink, 0.004, 0.12),
    );
  },
  'subway.station': (side, distance, height, shop) =>
    doStreetSigns2(
      side,
      shop.text ??
        `Corner St
1 2 3`,
      distance,
      height,
    ),
  'note.noparking': makeStreetSigns(
    ink,
    ink3,
    [
      ['NO', 0.9],
      ['PARKING', 0.75],
      ['ACTIVE DRIVEWAY', 0.5],
      ['24 HOURS', 0.5],
    ],
    {
      letters: 'grotesk.condensed',
    },
  ),
  'note.postnobills': makeStreetSigns(
    ink,
    ink2,
    [
      ['POST', 1],
      ['NO', 1],
      ['BILLS', 1],
    ],
    {
      letters: 'slab.caps',
      rim: false,
    },
  ),
  'note.curbdog': makeStreetSigns(
    head,
    ink,
    [
      ['PLEASE', 0.5],
      ['CURB', 1],
      ['YOUR', 0.6],
      ['DOG', 1],
    ],
    {
      letters: 'geometric.heavy',
    },
  ),
  'note.forrent': makeStreetSigns(
    ink3,
    ink,
    [
      ['FOR', 0.8],
      ['RENT', 1.2],
      ['RETAIL SPACE', 0.4],
      ['BY OWNER', 0.4],
    ],
    {
      letters: 'grotesk.condensed',
    },
  ),
  'note.siamese': makeStreetSigns(
    ink3,
    ink,
    [
      ['STANDPIPE', 0.8],
      ['AUTOMATIC', 0.8],
      ['SPRINKLER', 0.8],
    ],
    {
      letters: 'grotesk.condensed',
    },
  ),
  'note.gas': makeStreetSigns(
    ink3,
    ink,
    [
      ['GAS', 1],
      ['SHUT OFF', 0.7],
    ],
    {
      letters: 'grotesk.condensed',
    },
  ),
  'note.exit': (out, t, n) => {
    drawStreetSigns3(out, streetSignsOf3(t, n, n * 0.04), ink);
    drawLettering4(out, 'EXIT', 0, 0, out2, t * 0.84, n * 0.6, {
      ink: [220, 20, 24],
      letters: 'grotesk.condensed',
      day: 0.15,
      night: 0.5,
    });
  },
  'note.permit': makeStreetSigns(
    ink,
    head2,
    [
      ['WORK PERMIT', 1],
      ['DEPARTMENT OF', 0.4],
      ['THINGS THAT GO UP', 0.5],
      ['EXPIRES 06/30', 0.5],
      ['POST WHERE SEEN', 0.4],
    ],
    {
      head: head2,
      headRows: 1,
      letters: 'grotesk.condensed',
    },
  ),
  'note.smile': makeStreetSigns(
    ink4,
    ink2,
    [
      ['SMILE', 1],
      ['YOU ARE', 0.6],
      ['ON CAMERA', 0.6],
    ],
    {
      letters: 'grotesk.condensed',
    },
  ),
  'note.honk': makeStreetSigns(
    ink,
    ink2,
    [
      ["DON'T HONK", 1],
      ['FINE', 0.6],
      ['$350', 0.8],
    ],
    {
      letters: 'street',
    },
  ),
};

const crossed = (rows) => (ctx, t, n, r) => {
  makeStreetSigns(ink, ink2, [['', 2.1], ...rows], { letters: 'condensed.caps' })(ctx, t, n, r);
  const size = Math.min(t * 0.66, n * 0.46);
  drawStreetSigns(ctx, 'P', 0, n * 0.23, size, size * 0.76, ink2, 'street');
  drawLettering6(ctx, 'p.no', 0, n * 0.23, 0.0079, size * 1.04, size * 1.04, { ...streetSignsTable, ink: ink3 });
};
Object.assign(streetSignsTable4, {
  'road.parking.a': streetSignsOf([
    ['NO', 1],
    ['STOPPING', 0.75],
    ['ANYTIME', 0.62],
    ['<>', 0.6],
  ]),
  'road.parking.b': streetSignsOf2([
    ['P', 1.7],
    ['PAID PARKING', 0.5],
    ['<>', 0.5],
  ]),
  'road.parking.c': crossed([
    ['NO PARKING', 0.62],
    ['ANYTIME', 0.62],
    ['<>', 0.55],
  ]),
  'road.parking.d': streetSignsOf([
    ['LOADING', 0.8],
    ['ZONE', 0.8],
    ['>', 0.5],
  ]),
  'road.parking.e': streetSignsOf2([
    ['TAXI', 1.2],
    ['ZONE', 0.9],
    ['<>', 0.6],
  ]),
  'road.parking.f': crossed([
    ['FIRE HYDRANT', 0.6],
    ['<>', 0.55],
  ]),
  'road.parking.g': streetSignsOf([
    ['NO STOPPING', 0.62],
    ['ANYTIME', 0.6],
    ['<', 0.5],
  ]),
  'road.busstop': (ctx, t, n) => {
    drawStreetSigns3(ctx, streetSignsOf3(t, n), head2);
    drawStreetSigns2(ctx, 'p.bus', 0, n * 0.3, t * 0.7, t * 0.7, ink);
    drawStreetSigns(ctx, 'ETS', 0, n * 0.03, t * 0.7, n * 0.12, ink);
    drawStreetSigns6(ctx, 0, -n * 0.24, t * 0.86, n * 0.3, ink);
    drawStreetSigns(ctx, 'BUS', 0, -n * 0.17, t * 0.7, n * 0.11, head2);
    drawStreetSigns(ctx, 'STOP', 0, -n * 0.31, t * 0.7, n * 0.11, head2);
  },
});
function drawStreetSigns3(out, list, tint) {
  const count = list.length;
  out
    .use({
      surface: 'paint.gloss',
      tint,
      wear: 0.2,
    })
    .face(list.map(([e, t]) => [e, t, streetSignsNumber]));
  if (!(out.lod > 0)) {
    out
      .use({
        surface: 'steel.galvanised',
        wear: 0.3,
      })
      .face(
        list.map((e, index) => {
          const [i, a] = list[count - 1 - index];
          return [i, a, 0];
        }),
      );
  }
}
function streetSignsOf3(width, height, height2 = Math.min(width, height) * 0.08) {
  const list = [];
  for (const [i, a, o] of [
    [1, -1, -90],
    [1, 1, 0],
    [-1, 1, 90],
    [-1, -1, 180],
  ]) {
    for (let i2 = 0; i2 <= 3; i2++) {
      const c = ((o + i2 * 30) * Math.PI) / 180;
      list.push([
        i * (width / 2 - height2) + Math.cos(c) * height2,
        a * (height / 2 - height2) + Math.sin(c) * height2,
      ]);
    }
  }
  return list;
}
function listStreetSigns(e, t, length, r) {
  const i = 1 / Math.cos(Math.PI / length);
  return Array.from(
    {
      length,
    },
    (_, index) => {
      const s = r + (index / length) * Math.PI * 2;
      return [(e / 2) * Math.cos(s) * (length === 8 ? i : 1), (t / 2) * Math.sin(s) * (length === 8 ? i : 1)];
    },
  );
}
function drawStreetSigns4(out2, width, height, r, i, ink) {
  if (out2.lod > 0 || i <= 0) {
    return;
  }
  const out3 = out2.pen('sign', {
    shadow: 'none',
  });
  const list = streetSignsOf3(width - 2 * r, height - 2 * r);
  const list2 = streetSignsOf3(width - 2 * (r + i), height - 2 * (r + i));
  drawStreetSigns5(out3, ink);
  const fn = (point) => out3.vertex(point[0], point[1], out, 0, 0, 1, streetSignsList[0], streetSignsList[1]);
  list.forEach((e, index) => {
    const n = (index + 1) % list.length;
    out3.quad(fn(e), fn(list[n]), fn(list2[n]), fn(list2[index]));
  });
}
function drawStreetSigns5(out, ink, night = 0, wear = 0.12, gloss = 0.2) {
  out
    .surface('paint.gloss', wear, gloss)
    .shade(1)
    .tint(ink[0], ink[1], ink[2])
    .data(sSquare.page / 255, 1, 0, night);
}
export function drawStreetSigns6(out2, x, n, radius, i, ink, z = out, sky = {}) {
  if (out2.lod === 2 && i < 1.5) {
    return;
  }
  const out3 = out2.pen('sign', {
    shadow: 'none',
  });
  drawStreetSigns5(out3, ink, sky.night, sky.wear, sky.gloss);
  out3.quad(
    out3.vertex(x - radius / 2, n - i / 2, z, 0, 0, 1, streetSignsList[0], streetSignsList[1]),
    out3.vertex(x + radius / 2, n - i / 2, z, 0, 0, 1, streetSignsList[0], streetSignsList[1]),
    out3.vertex(x + radius / 2, n + i / 2, z, 0, 0, 1, streetSignsList[0], streetSignsList[1]),
    out3.vertex(x - radius / 2, n + i / 2, z, 0, 0, 1, streetSignsList[0], streetSignsList[1]),
  );
}
function makeStreetSigns(ink, ink2, list, r = {}) {
  return (ctx, a, o) => {
    drawStreetSigns3(ctx, streetSignsOf3(a, o), ink);
    const s = Math.min(a, o) * 0.018;
    const c = list.reduce((sum, point) => sum + point[1], 0);
    const headRows = r.headRows ?? 0;
    let u = o / 2 - o * 0.045;
    const d = o * 0.91;
    if (headRows && r.head) {
      const e = list.slice(0, headRows).reduce((sum, point) => sum + point[1], 0) / c;
      drawStreetSigns6(ctx, 0, o / 2 - s * 2 - (d * e) / 2 - o * 0.01, a - s * 4, d * e + o * 0.012, r.head);
    }
    if (r.rim !== false) {
      drawStreetSigns4(ctx, a, o, s * 0.8, s, r.rim ?? ink2);
    }
    list.forEach(([mark, o], index) => {
      const f = (d * o) / c;
      const y = u - f / 2;
      const ink3 = index < headRows ? (r.headInk ?? ink) : ink2;
      u -= f;
      if (mark) {
        if (mark.startsWith('<') || mark.endsWith('>')) {
          const e = mark.startsWith('<');
          const t = mark.endsWith('>');
          const r = Math.min(f * 0.8, a * 0.3);
          if (e && t) {
            drawStreetSigns6(ctx, 0, y, a * 0.5, r * 0.12, ink3, out2);
          }
          if (e) {
            drawStreetSigns2(ctx, 'p.arrow', e && t ? -a * 0.22 : 0, y, e && t ? a * 0.3 : a * 0.66, r, ink3, true);
          }
          if (t) {
            drawStreetSigns2(ctx, 'p.arrow', e && t ? a * 0.22 : 0, y, e && t ? a * 0.3 : a * 0.66, r, ink3);
          }
        } else if (mark.startsWith('p.')) {
          drawStreetSigns2(ctx, mark, 0, y, f * 0.9, f * 0.9, ink3);
        } else {
          drawStreetSigns(ctx, mark, 0, y, a * 0.84, f * 0.74, ink3, r.letters);
        }
      }
    });
  };
}
function makeStreetSigns2(mark, mirror = false) {
  return (out, r, i) => {
    drawStreetSigns3(out, streetSignsOf3(r, i), ink);
    drawStreetSigns4(out, r, i, r * 0.015, r * 0.02, ink2);
    drawStreetSigns2(out, mark, 0, 0, r * 0.56, i * 0.56, ink2, mirror);
    drawLettering6(out, 'p.no', 0, 0, 0.007699999999999999, r * 0.88, i * 0.88, {
      ...streetSignsTable,
      ink: ink3,
    });
  };
}
function makeStreetSigns3(mark, text, tint = ink4) {
  return (ctx, i, a) => {
    drawStreetSigns3(ctx, listStreetSigns(i * 1.06, a * 1.06, 4, 0), tint);
    if (ctx.lod === 0) {
      const out = ctx.turn(0, 0, Math.PI / 4);
      const t = i * 0.75;
      drawStreetSigns4(out, t, t, t * 0.03, t * 0.022, ink2);
    }
    if (mark) {
      drawStreetSigns2(ctx, mark, 0, text ? a * 0.06 : 0, i * 0.44, a * 0.44, ink2);
    }
    if (text) {
      drawStreetSigns(ctx, text, 0, mark ? -a * 0.24 : 0, i * (mark ? 0.4 : 0.62), a * (mark ? 0.1 : 0.34), ink2);
    }
  };
}
function makeStreetSigns4(mirror) {
  return (out, n, r) => {
    drawStreetSigns3(out, streetSignsOf3(n, r, r * 0.06), ink2);
    drawStreetSigns4(out, n, r, r * 0.03, r * 0.03, ink);
    drawLettering6(out, 'p.oneway', 0, 0, out2, n * 0.9, r * 0.78, {
      ...streetSignsTable,
      ink,
      mirror,
    });
    drawLettering4(out, 'ONE WAY', n * (mirror ? 0.035 : -0.035), 0, 0.007899999999999999, n * 0.55, r * 0.25, {
      ...streetSignsTable,
      ink: ink2,
      letters: 'street',
    });
  };
}
export function drawStreetSigns7(out, text, width, height, sign = {}) {
  const board = sign.board ?? head;
  const ink2 = sign.ink ?? ink;
  drawStreetSigns3(out, streetSignsOf3(width, height, height * 0.1), board);
  for (const s of sign.both ? [0, 1] : [0]) {
    const out3 = s ? out.at(0, 0, 0, Math.PI) : out;
    if (s) {
      drawStreetSigns3(out3, streetSignsOf3(width, height, height * 0.1), board);
    }
    drawStreetSigns4(out3, width, height, height * 0.035, height * 0.028, ink2);
    const point = /^(.*\S)\s+(St|Ave|Av|Pl|Blvd|Rd|Dr|Sq|Ln|Ct|Ter|Pkwy|Plz|Way|Street|Avenue|Place|Road|Lane)$/i.exec(
      text.trim(),
    );
    const letters = sign.old ? 'street.old' : 'street';
    const sign2 = {
      ...streetSignsTable,
      ink: ink2,
      letters,
    };
    if (!point || sign.old) {
      drawLettering4(out3, text, 0, -height * 0.01, out2, width * 0.88, height * 0.5, sign2);
      continue;
    }
    const title = point[1];
    const title2 = streetSignsTable2[point[2].toLowerCase()] ?? point[2];
    const m = 0.62;
    const h = 0.42;
    const g = facesOf4(title, letters);
    const _ = facesOf4(title2, letters) * m;
    const height2 = Math.min(height * 0.5, (width * 0.86) / (g + _ + h));
    const long = (-(g + _ + h) * height2) / 2;
    drawLettering2(out3, title, long, -height2 / 2, out2, height2, {
      ...sign2,
      align: 'left',
    });
    drawLettering2(out3, title2, long + (g + h) * height2, -height2 / 2 + height2 * 0.38, out2, height2 * m, {
      ...sign2,
      align: 'left',
    });
  }
}
function doStreetSigns(side, text, x, y, height, ink2, ink3 = ink, out = out2, night = 0) {
  drawLettering6(side, 's.disc', x, y, out, height, height, {
    ...streetSignsTable,
    ink: ink2,
    night,
  });
  drawLettering4(side, text, x, y, out + 0.0012, height * 0.6, height * 0.56, {
    ...streetSignsTable,
    ink: ink3,
    letters: 'grotesk',
    night,
  });
}
export function doStreetSigns2(side, text, distance, height, title) {
  const [text2 = '', text3 = ''] = text.split(`
`);
  const list = text3.split(/[\s,]+/).filter((e) => e in streetSignsTable3);
  const height2 = height * 0.34;
  const night = 0.1;
  side
    .use({
      surface: 'paint.gloss',
      tint: [18, 18, 20],
      wear: 0.15,
    })
    .face([
      [-distance / 2, -height / 2, streetSignsNumber],
      [distance / 2, -height / 2, streetSignsNumber],
      [distance / 2, height / 2, streetSignsNumber],
      [-distance / 2, height / 2, streetSignsNumber],
    ]);
  drawStreetSigns6(side, 0, height * 0.42, distance, height * 0.022, ink);
  const u = drawLettering4(
    side,
    text2,
    -distance * 0.46 + (distance * 0.92) / 2,
    list.length ? height * 0.15 : 0,
    out2,
    distance * 0.92,
    height * (list.length ? 0.25 : 0.4),
    {
      ...streetSignsTable,
      ink,
      letters: 'grotesk',
      align: 'left',
      night,
    },
  );
  list.forEach((text, index) =>
    doStreetSigns(
      side,
      text,
      -distance * 0.46 + height2 / 2 + index * height2 * 1.14,
      -height * 0.22,
      height2,
      streetSignsTable3[text],
      'NQRW'.includes(text) ? ink2 : ink,
      out2,
      night,
    ),
  );
  if (title) {
    drawLettering2(side, title, distance * 0.46, -height * 0.22 - u * 0.2, out2, height * 0.1, {
      ...streetSignsTable,
      ink,
      letters: 'grotesk',
      align: 'right',
      night,
    });
  }
}
