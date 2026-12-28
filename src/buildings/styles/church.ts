// @ts-nocheck
import { RoofShape } from '../../world/schema.ts';
import { makeOut } from '../../core/make/make.ts';
import { quoins, roseWindow, squareDome, steeple } from '../../places/drawing.ts';
import { openingsOf3 } from '../openings.ts';
import { brighten, fromOf, mix, surfaceSpec } from './trims.ts';
import { outlinesOf4 } from '../outlines.ts';

const churchList = [
  [70, 80, 128],
  [104, 76, 92],
  [74, 104, 104],
  [120, 102, 74],
  [86, 90, 110],
];
const churchList2 = [
  [134, 32, 30],
  [92, 42, 30],
  [64, 40, 28],
  [46, 56, 50],
  [120, 44, 32],
];
const headOf = (manner) => (manner === 'gothic' ? 'pointed' : 'arch');
const windowSpec = (
  church,
  t,
  high,
  w,
  h,
  panes = [Math.max(1, Math.round(w / 0.7)), Math.max(2, Math.round(h / 0.9))],
) => ({
  x: t - w / 2,
  y: high,
  w,
  h,
  head: headOf(church.manner),
  depth: 0.34,
  fill: 'fixed',
  panes,
  frame: church.stone,
  trim: church.stone,
  glass: church.glass,
  sill: true,
});
export const style = {
  name: 'Church',
  also: ['Worship'],
  plan: planChurch,
  front() {},
  draw: drawChurch,
};
function planChurch(notes) {
  const whole0 = notes.parts > 1 ? notes.whole0('church') : notes.random('church');
  const wall = notes.wall;
  const r = /^brick/.test(wall.surface ?? '');
  const from = fromOf(wall);
  const sides = notes.sides
    .filter(
      (side) => side.ring === 0 && side.seen && side.length > 5.5 && side.hidden < notes.roof * 0.4 && notes.foot < 1,
    )
    .sort((a, b) => a.length - b.length);
  const side = notes.sides.find((side) => side.main && side.seen) ?? null;
  const side2 = side && side.length > 20 && sides[0] && sides[0].length < side.length * 0.75 ? sides[0] : side;
  const wide = side2?.length ?? Math.min(notes.width, notes.depth);
  const manner =
    notes.settings.manner ??
    (notes.year < 1852 && r && whole0.chance(0.5)
      ? 'classical'
      : r
        ? whole0.chance(0.55)
          ? 'round'
          : 'gothic'
        : /ashlar|limestone|marble/.test(wall.surface ?? '')
          ? whole0.choose(['classical', 'round', 'gothic', 'gothic'])
          : whole0.chance(0.78)
            ? 'gothic'
            : 'round');
  const roof = notes.roof;
  const alone =
    notes.parts > 1 && Math.max(notes.width, notes.depth) < 13 && roof > Math.max(notes.width, notes.depth) * 1.7;
  const f = wide > 11 && roof > 10.5;
  const whole0_2 = whole0();
  const tower =
    notes.settings.tower ??
    (notes.parts > 1 || !f
      ? 'none'
      : manner === 'classical'
        ? whole0_2 < 0.4
          ? 'middle'
          : 'none'
        : whole0_2 < 0.32
          ? 'left'
          : whole0_2 < 0.64
            ? 'right'
            : whole0_2 < 0.76 && wide > 19
              ? 'both'
              : 'none');
  const towerWide = Math.min(6.8, Math.max(3.6, wide * 0.28));
  const mix2 = r ? mix([186, 174, 150], from, 0.15) : brighten(from, 1.1);
  const church = {
    manner,
    front: side2,
    wide,
    deep: side2 ? churchOf(notes, side2) : 0,
    eaves: roof * (manner === 'classical' ? 0.84 : whole0.between(0.62, 0.7)),
    ridge: roof * (manner === 'classical' ? 1.06 : whole0.between(1.04, 1.14)),
    tower,
    towerWide,
    towerTop: roof * whole0.between(1.22, 1.5),
    spire: whole0.chance(manner === 'gothic' ? 0.7 : manner === 'classical' ? 0.9 : 0.35)
      ? towerWide * whole0.between(1.7, 3.2)
      : 0,
    stone: surfaceSpec(
      /brownstone/.test(wall.surface ?? '') || (r && whole0.chance(0.35)) ? 'stone.brownstone' : 'stone.limestone',
      /brownstone/.test(wall.surface ?? '') ? brighten(from, 1.12) : mix2,
      (wall.wear ?? 0.4) + 0.05,
    ),
    roof: {
      surface: whole0.chance(0.75) ? 'roof.slate' : 'copper.green',
      wear: 0.4,
    },
    door: whole0.choose(churchList2),
    glass: {
      room: 'dark',
      tint: whole0.choose(churchList),
      blinds: 0,
      lit: 0.15,
    },
    rose: whole0.chance(0.6),
    bay: whole0.between(3.9, 4.9),
    alone,
  };
  notes.own.church = church;
  if (!alone && notes.foot < 1) {
    notes.own.shut = church.eaves;
  }
  notes.own.glazed = 0.14;
  notes.trim = church.stone;
  notes.crown = 0.4;
  notes.waterTank = false;
  notes.fireEscape = false;
}
function churchOf(buildings, front) {
  const ring = buildings.rings[0];
  let r = Infinity;
  for (const e of [0.2, 0.5, 0.8]) {
    const i = front.a[0] + (front.b[0] - front.a[0]) * e - front.nx * 0.05;
    const a = front.a[1] + (front.b[1] - front.a[1]) * e - front.nz * 0.05;
    let o = 0;
    ring.forEach((point, index) => {
      const ring2 = ring[(index + 1) % ring.length];
      const c = ring2[0] - point[0];
      const l = ring2[1] - point[1];
      const u = -front.nx * -l - -front.nz * -c;
      if (Math.abs(u) < 0.000001) {
        return;
      }
      const d = point[0] - i;
      const f = point[1] - a;
      const p = (d * -l + f * c) / u;
      const m = (-front.nx * f + front.nz * d) / u;
      if (p > 0.5 && m >= 0 && m <= 1 && (o === 0 || p < o)) {
        o = p;
      }
    });
    r = Math.min(r, o || Infinity);
  }
  return Number.isFinite(r) ? r : 0;
}
function drawChurch(out, sheet) {
  const church = out.own.church;
  const lod = sheet.lod;
  const i = out.foot < 1;
  if (church.alone) {
    doChurch(out, church, sheet);
    return;
  }
  const a =
    church.front !== null &&
    church.deep > 6 &&
    church.wide > 5 &&
    (out.parts === 1 ||
      out.roofShape === RoofShape.Gabled ||
      (out.roofShape === RoofShape.Flat && out.part === 0 && i));
  const eaves = a ? church.eaves : out.roof;
  for (const side of out.sides) {
    const edge = makeOut(
      sheet,
      out.random('side' + side.ring + '.' + side.index),
      {
        x: side.a[0],
        y: out.base,
        z: side.a[1],
        yaw: side.yaw,
      },
      out.wall,
    );
    const start = Math.max(i ? (side.seen ? side.start : -0.3) : out.foot, side.hidden > 1 ? side.hidden - 0.3 : -1);
    if (side === church.front && a) {
      drawChurch3(out, side, edge, church, start);
      continue;
    }
    const l =
      a &&
      ((church.front.left.side === side && (church.tower === 'left' || church.tower === 'both')) ||
        (church.front.right.side === side && (church.tower === 'right' || church.tower === 'both')));
    const out2 = side.seen ? edge : edge.use(out.back);
    if (start < eaves - 0.2) {
      drawChurch2(side, l ? out2.at(0, 0, -0.025) : out2, church, start, eaves, a);
    }
  }
  const ring = out.rings[0][0];
  const edge = makeOut(sheet, out.random('roof'), {
    x: ring[0],
    y: out.base,
    z: ring[1],
  });
  const pen = edge.use(surfaceSpec('roof.tar', out.roofColour, 0.5)).pen('solid');
  const y = a ? eaves - 0.02 : eaves;
  const list = out.rings
    .flat()
    .map((ring2) =>
      pen.vertex(ring2[0] - ring[0], y, ring2[1] - ring[1], 0, 1, 0, ring2[0] - ring[0], ring[1] - ring2[1]),
    );
  const list2 = outlinesOf4(out.rings.map((ring) => ring.map((point) => [point[0], -point[1]])));
  for (let i = 0; i < list2.length; i += 3) {
    pen.triangle(list[list2[i]], list[list2[i + 1]], list[list2[i + 2]]);
  }
  if (!a || !church.front) {
    if (out.rise > 1 && out.roofShape === RoofShape.Pyramid) {
      edge
        .at(
          (out.sides[0].a[0] + out.sides[Math.floor(out.sides.length / 2)].a[0]) / 2 - ring[0],
          0,
          (out.sides[0].a[1] + out.sides[Math.floor(out.sides.length / 2)].a[1]) / 2 - ring[1],
          out.sides[0].yaw,
        )
        .use(church.roof)
        .spire(0, out.roof, 0, Math.min(out.width, out.depth), Math.min(out.width, out.depth), out.rise, 4);
    }
    return;
  }
  const front = church.front;
  const edge2 = makeOut(
    sheet,
    out.random('nave'),
    {
      x: front.a[0],
      y: out.base,
      z: front.a[1],
      yaw: front.yaw,
    },
    out.wall,
  );
  const deep = church.deep - 0.15;
  edge2
    .at(front.length / 2, 0, -deep / 2 - 0.1, 0)
    .turn(Math.PI / 2)
    .use(church.roof)
    .roof('gable', deep, front.length - 0.1, eaves, church.ridge - eaves, {
      over: 0,
      ends: {
        ...out.back,
      },
    });
  if (lod < 2) {
    for (const e of [0, 1]) {
      edge2.use(church.stone).box(e ? front.length - 0.1 : 0.1, eaves - 0.25, -deep / 2, 0.34, 0.3, deep, ['bottom']);
    }
  }
}
function drawChurch2(side, out, church, start, eaves, a) {
  const count = side.length;
  const high = Math.max(0, side.high);
  const c = Math.max(1, Math.round(count / church.bay));
  const count2 = count / c;
  const eaves2 = eaves - high;
  const list = [];
  const f = side.hidden < 1 && count > 3.4 && eaves2 > 3.6;
  if (f) {
    for (let i = 0; i < c; i++) {
      const count = Math.min(1.9, count2 * 0.42);
      const high2 = high + eaves2 * 0.26;
      list.push({
        ...windowSpec(church, (i + 0.5) * count2, high2, count, eaves2 * 0.58),
        trim: church.stone,
      });
    }
  }
  out.wall(0, count, start, eaves, list, {
    thick: 0.45,
  });
  if (!f || out.lod === 2) {
    return;
  }
  const out2 = out.upTo(0);
  out2?.use(church.stone).box(count / 2, high + eaves2 * 0.16, 0.04, count, 0.16, 0.08, ['back']);
  out2?.use(church.stone).cornice(
    [
      [0, 0],
      [count, 0],
    ],
    eaves - 0.3,
    'simple',
    0.3,
  );
  if (church.manner !== 'classical' && a) {
    for (let i = 0; i <= c; i++) {
      const x = Math.min(count - 0.3, Math.max(0.3, i * count2));
      out.box(x, start, 0.25, 0.56, high + eaves2 * 0.5 - start, 0.5, ['back', 'bottom', 'top']);
      out.box(x, high + eaves2 * 0.5, 0.14, 0.56, eaves2 * 0.3, 0.28, ['back', 'bottom', 'top']);
      if (out2) {
        for (const [e, t, r] of [
          [high + eaves2 * 0.5, 0.5, 0.28],
          [high + eaves2 * 0.8, 0.28, 0],
        ]) {
          out2.use(church.stone).face([
            [x - 0.3, e - 0.02, t + 0.03],
            [x + 0.3, e - 0.02, t + 0.03],
            [x + 0.3, e + 0.45, r],
            [x - 0.3, e + 0.45, r],
          ]);
        }
      }
    }
  }
}
function drawChurch3(out, side, out2, church, y) {
  const count = side.length;
  const high = Math.max(0, side.high);
  const { lod } = out2;
  const c = church.tower === 'both' ? 2 : +(church.tower === 'left' || church.tower === 'right');
  const towerWide = church.tower === 'left' || church.tower === 'both' ? church.towerWide : 0;
  const count2 = count - (church.tower === 'right' || church.tower === 'both' ? church.towerWide : 0);
  const width = count2 - towerWide;
  const x = (towerWide + count2) / 2;
  const p = (church.ridge - church.eaves) / (count / 2);
  const fn = (e) => church.eaves + p * Math.min(e, count - e);
  const _ = Math.min(4.6, Math.max(2.7, church.eaves * 0.36));
  const v = width > 12.5;
  const y2 = width < 7.5 || church.eaves < 6.5;
  const eaves = church.eaves - high;
  const x2 = high + _ + eaves * 0.1;
  const eaves2 = church.eaves - x2;
  const u = Math.min(width * 0.2, eaves2 * 0.4, 3.2);
  const rose = church.rose && !y2 && church.manner !== 'classical' && u > 1.1;
  const fn2 = (e, w, h) => ({
    x: e - w / 2,
    y: high,
    w,
    h,
    head: headOf(church.manner),
    rise: Math.min(w * 0.85, h * 0.36),
    depth: 0.5,
    fill: 'doors',
    frame: {
      surface: 'wood.painted',
      tint: church.door,
      wear: 0.4,
    },
    trim: church.stone,
  });
  const list = [fn2(x, y2 ? 1.7 : 2.3, _)];
  if (v) {
    for (const e of [-1, 1]) {
      list.push(fn2(x + e * width * 0.31, 1.6, _ * 0.82));
    }
  } else if (width > 6) {
    for (const e of [-1, 1]) {
      list.push(windowSpec(church, x + e * width * 0.33, high + _ * 0.3, 0.9, _ * 0.6));
    }
  }
  out2.wall(towerWide, count2, y, x2, list, {
    thick: 0.6,
  });
  if (lod === 0) {
    for (const list2 of list) {
      if (list2.fill === 'doors') {
        out2.use(church.stone).face(openingsOf3(list2, 10).map(([e, t]) => [e, t, -0.44]));
      }
    }
  }
  if (rose) {
    const y = x2 + eaves2 * 0.5;
    const bigH = Math.min(u * 1.2, eaves2 * 0.5 - 0.01);
    const fn = (e, t) => {
      const i =
        t - e > 1.9
          ? [windowSpec(church, (e + t) / 2, x2 + eaves2 * 0.16, Math.min(1.2, (t - e) * 0.4), eaves2 * 0.62)]
          : [];
      out2.wall(e, t, x2, church.eaves, i, {
        thick: 0.5,
      });
    };
    fn(towerWide, x - bigH);
    fn(x + bigH, count2);
    out2.wall(x - bigH, x + bigH, x2, y - bigH, []);
    out2.wall(x - bigH, x + bigH, y + bigH, church.eaves, []);
    squareDome(out2, x, y, u, bigH);
    roseWindow(out2, x, y, u, u > 2 ? 12 : 8, {
      glass: church.glass,
      trim: church.stone,
    });
  } else {
    const e = church.manner === 'classical' ? (v ? 5 : 3) : y2 ? 1 : 3;
    const list = [];
    const width2 = church.manner === 'classical' ? width / e : Math.min(width * 0.2, 1.9);
    for (let i = 0; i < e; i++) {
      const a = i - (e - 1) / 2;
      const eaves = eaves2 * (church.manner === 'classical' ? 0.66 : 0.84 - Math.abs(a) * 0.14);
      list.push(windowSpec(church, x + a * width2, x2 + eaves2 * 0.08, Math.min(1.5, width2 * 0.62), eaves));
    }
    out2.wall(towerWide, count2, x2, church.eaves, list, {
      thick: 0.5,
    });
  }
  const k = 0.45;
  const list2 = [
    [towerWide, church.eaves, 0],
    [count2, church.eaves, 0],
    [count2, fn(count2) + k, 0],
  ];
  if (count / 2 > towerWide && count / 2 < count2) {
    list2.push([count / 2, church.ridge + k, 0]);
  }
  list2.push([towerWide, fn(towerWide) + k, 0]);
  out2.face(list2);
  const j = list2.map((point) => [point[0], point[1], -0.4]).reverse();
  if (lod < 2) {
    out2.face(j);
    const limestone = out2.use(church.stone);
    const list2 = [[towerWide, fn(towerWide) + k]];
    if (count / 2 > towerWide && count / 2 < count2) {
      list2.push([count / 2, church.ridge + k]);
    }
    list2.push([count2, fn(count2) + k]);
    for (let i = 0; i + 1 < list2.length; i++) {
      drawChurch4(limestone, list2[i], list2[i + 1]);
    }
    if (lod === 0) {
      limestone.box(x, x2 - 0.12, 0.05, width, 0.2, 0.1, ['back']);
      limestone.box(x, church.eaves - 0.1, 0.04, width, 0.16, 0.08, ['back']);
      let towerWide2 = towerWide;
      for (const n of [...list].filter((e) => e.y < high + 0.6).sort((a, b) => a.x - b.x)) {
        if (n.x - towerWide2 > 0.1) {
          limestone.box((towerWide2 + n.x) / 2, y, 0.06, n.x - towerWide2, high + 0.6 - y, 0.12, ['back', 'bottom']);
        }
        towerWide2 = n.x + n.w;
      }
      if (count2 - towerWide2 > 0.1) {
        limestone.box((towerWide2 + count2) / 2, y, 0.06, count2 - towerWide2, high + 0.6 - y, 0.12, [
          'back',
          'bottom',
        ]);
      }
      if (church.ridge - church.eaves > 3.4 && width > 8) {
        out2.use(church.stone).louvres(x - 0.45, x + 0.45, church.eaves + 0.6, church.eaves + 2.1, 0.02);
      }
      if (!c || church.tower !== 'both') {
        const x = count / 2;
        const ridge = church.ridge + k;
        limestone.box(x, ridge, -0.2, 0.16, 1.5, 0.14);
        limestone.box(x, ridge + 0.95, -0.2, 0.8, 0.15, 0.13);
      }
    }
    if (church.manner === 'gothic' && !y2) {
      for (const x of [towerWide > 0 ? NaN : 0.35, count2 < count ? NaN : count - 0.35]) {
        if (x === x) {
          out2.box(x, y, 0.3, 0.8, church.eaves * 0.9 - y, 0.6, ['back', 'bottom']);
          steeple(limestone, x, church.eaves * 0.9, 0.12, 0.62, 3.4);
        }
      }
    }
    if (church.manner === 'classical') {
      for (let i = 0; i <= (v ? 5 : 3); i++) {
        limestone.pilaster(
          towerWide + 0.45 + ((width - 0.9) * i) / (v ? 5 : 3),
          high,
          church.eaves - 0.5,
          0.7,
          0.18,
          'ionic',
        );
      }
      limestone.cornice(
        [
          [towerWide, 0],
          [count2, 0],
        ],
        church.eaves - 0.5,
        'dentil',
        0.5,
      );
    } else if (church.manner === 'round' && lod === 0) {
      quoins(limestone, towerWide + 0.01, high, church.eaves, 1);
      quoins(limestone, count2 - 0.01, high, church.eaves, -1);
    }
  }
  if (lod === 0 && !(high > 0.02)) {
    out2.use('stone.bluestone').steps(x, high, 0.01, v ? width * 0.8 : 3.4, 1, 0.13, 0.5, {
      rail: false,
    });
  }
  const towerWide2 = church.towerWide;
  if (church.tower === 'left' || church.tower === 'both') {
    drawChurch5(
      out2.at(towerWide2 / 2, 0, -towerWide2 / 2 + 0.25),
      church,
      out.wall,
      y,
      high,
      towerWide2,
      church.tower === 'both',
    );
  }
  if (church.tower === 'right' || church.tower === 'both') {
    drawChurch5(
      out2.at(count - towerWide2 / 2, 0, -towerWide2 / 2 + 0.25),
      church,
      out.wall,
      y,
      high,
      towerWide2,
      church.tower === 'both',
    );
  }
  if (church.tower === 'middle') {
    const towerWide = towerWide2 * 0.86;
    drawChurch6(out2.at(count / 2, 0, -towerWide / 2 - 0.6), church, church.ridge - 1.4, towerWide);
  }
}
function drawChurch4(out, point, point2) {
  const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]) || 1;
  const i = (point2[0] - point[0]) / distance;
  const a = (point2[1] - point[1]) / distance;
  const o = 0.16;
  const fn = (point, t, n) => [point[0] - a * t, point[1] + i * t, n];
  out.face([fn(point, -0.16, 0.07), fn(point2, -0.16, 0.07), fn(point2, o, 0.07), fn(point, o, 0.07)]);
  out.face([fn(point, o, 0.07), fn(point2, o, 0.07), fn(point2, o, -0.46), fn(point, o, -0.46)]);
  out.face([fn(point2, -0.16, 0.07), fn(point, -0.16, 0.07), fn(point, -0.16, 0), fn(point2, -0.16, 0)]);
}
function drawChurch5(out, church, wall, y, high, towerWide, o) {
  const y2 = o ? church.towerTop * 0.92 : church.towerTop;
  const z = towerWide / 2;
  const y3 = y2 - Math.min(towerWide * 1.25, y2 * 0.24);
  const out2 = out.use(wall);
  const out3 = out.use(church.stone);
  if (out.lod === 2) {
    out2.box(0, y, 0, towerWide, y2 - y, towerWide, ['bottom']);
  } else {
    for (let i = 0; i < 4; i++) {
      const out = out2.at(0, 0, 0, (i * Math.PI) / 2).at(0, 0, z);
      const list = [];
      const towerWide2 = Math.min(0.9, towerWide * 0.2);
      const f = Math.max(2, Math.round((y3 - high) / 6));
      for (let i2 = 0; i2 < f; i2++) {
        if (i !== 2 || i2 > 0) {
          list.push(windowSpec(church, 0, high + ((y3 - high) * (i2 + 0.28)) / f, towerWide2, ((y3 - high) / f) * 0.5));
        }
      }
      out.wall(-z, z, i === 0 ? y : high - 0.3, y3, list, {
        thick: 0.4,
      });
      const p = [-1, 1].map((e) => ({
        x: e * towerWide * 0.2 - towerWide * 0.13,
        y: y3 + 0.3,
        w: towerWide * 0.26,
        h: (y2 - y3) * 0.76,
        head: headOf(church.manner),
        fill: 'louvre',
        depth: 0.25,
        frame: {
          surface: 'wood.weathered',
          wear: 0.6,
        },
        trim: church.stone,
      }));
      out.wall(-z, z, y3, y2, p, {
        thick: 0.4,
      });
    }
  }
  if (out.lod < 2) {
    const i = [
      [-z, z],
      [z, z],
      [z, -z],
      [-z, -z],
    ];
    out3.sweep(
      i,
      y3,
      [
        [0, -0.12],
        [0.1, -0.1],
        [0.1, 0.08],
        [0, 0.14],
      ],
      {
        closed: true,
      },
    );
    out3.cornice([...i, i[0]], y2 - 0.45, church.manner === 'gothic' ? 'simple' : 'dentil', 0.5);
    if (church.manner !== 'classical') {
      for (const [o, c] of i) {
        const point = [o * 0.97, c * 0.97];
        out
          .use(church.manner === 'gothic' ? wall : church.stone)
          .box(point[0], y, point[1], 0.6, y3 - y, 0.6, ['bottom']);
        if (church.manner === 'gothic') {
          steeple(out3, point[0], y2, point[1], 0.55, church.spire ? towerWide * 0.55 : towerWide * 0.4);
        }
      }
    }
  }
  if (church.spire) {
    out
      .use((church.manner === 'gothic' && church.roof.surface, church.roof))
      .spire(0, y2, 0, towerWide * 0.94, towerWide * 0.94, church.spire, church.manner === 'gothic' ? 8 : 4);
  } else {
    out
      .use('roof.tar')
      .box(0, y2 - 0.1, 0, towerWide - 0.1, 0.12, towerWide - 0.1, ['bottom', 'front', 'back', 'left', 'right']);
    if (out.lod === 0) {
      for (let i = 0; i < 4; i++) {
        const out = out2.at(0, 0, 0, (i * Math.PI) / 2);
        for (let e = -1; e <= 1; e++) {
          out.box(e * towerWide * 0.34, y2, z - 0.2, towerWide * 0.2, 0.75, 0.4, ['bottom']);
        }
      }
    } else if (out.lod === 1) {
      for (let i = 0; i < 4; i++) {
        out2.at(0, 0, 0, (i * Math.PI) / 2).box(0, y2, z - 0.2, towerWide * 0.9, 0.4, 0.4, ['bottom']);
      }
    }
  }
}
function drawChurch6(out, church, y, towerWide) {
  const out2 = out.use({
    surface: 'wood.painted',
    tint: [222, 220, 210],
    wear: 0.35,
  });
  const width = towerWide * 0.9;
  const width2 = towerWide * 0.62;
  const height = towerWide * 1.25;
  const height2 = towerWide * 1.05;
  out2.box(0, y, 0, width, height, width, ['bottom']);
  out2.box(0, y + height, 0, width2, height2, width2, ['bottom']);
  if (out.lod < 2) {
    for (let i = 0; i < 4; i++) {
      out2
        .at(0, 0, 0, (i * Math.PI) / 2)
        .use({
          surface: 'wood.painted',
          tint: [70, 74, 70],
        })
        .louvres(
          -width2 * 0.25,
          width2 * 0.25,
          y + height + height2 * 0.2,
          y + height + height2 * 0.8,
          width2 / 2 + 0.02,
        );
    }
    out2.cornice(
      [
        [-width / 2, width / 2],
        [width / 2, width / 2],
        [width / 2, -width / 2],
        [-width / 2, -width / 2],
        [-width / 2, width / 2],
      ],
      y + height - 0.2,
      'simple',
      0.35,
    );
    out2.cornice(
      [
        [-width2 / 2, width2 / 2],
        [width2 / 2, width2 / 2],
        [width2 / 2, -width2 / 2],
        [-width2 / 2, -width2 / 2],
        [-width2 / 2, width2 / 2],
      ],
      y + height + height2 - 0.15,
      'simple',
      0.3,
    );
  }
  out
    .use(church.roof)
    .spire(0, y + height + height2 + 0.1, 0, width2, width2, Math.max(towerWide * 1.6, church.spire), 8);
}
function doChurch(e, church, sheet) {
  const side = e.sides[0];
  const width = Math.min(e.width, e.depth);
  if (e.sides.length > 6) {
    for (const side of e.sides) {
      makeOut(
        sheet,
        e.random('s' + side.index),
        {
          x: side.a[0],
          y: e.base,
          z: side.a[1],
          yaw: side.yaw,
        },
        e.wall,
      ).wall(
        0,
        side.length,
        e.foot < 1 ? -0.3 : e.foot,
        e.roof,
        side.length > 1.6 && e.roof - e.foot > 5
          ? [
              windowSpec(
                church,
                side.length / 2,
                e.roof - Math.min(5.5, (e.roof - e.foot) * 0.5),
                side.length * 0.36,
                Math.min(4.2, (e.roof - e.foot) * 0.4),
              ),
            ]
          : [],
      );
    }
    let x = 0;
    let z = 0;
    for (const point of e.rings[0]) {
      x += point[0] / e.rings[0].length;
      z += point[1] / e.rings[0].length;
    }
    makeOut(sheet, e.random('spire'), {
      x,
      y: e.base,
      z,
      yaw: side.yaw,
    })
      .use(church.roof)
      .spire(0, e.roof, 0, width, width, e.rise || width * 1.4, 8);
    return;
  }
  let x = 0;
  let z = 0;
  for (const point of e.rings[0]) {
    x += point[0] / e.rings[0].length;
    z += point[1] / e.rings[0].length;
  }
  const spire = e.rise > 1 ? e.rise : e.roofShape === RoofShape.Flat ? 0 : width * 1.6;
  drawChurch5(
    makeOut(
      sheet,
      e.random('shaft'),
      {
        x,
        y: e.base,
        z,
        yaw: side.yaw,
      },
      e.wall,
    ),
    {
      ...church,
      towerTop: e.roof,
      spire,
    },
    e.wall,
    e.foot < 1 ? -0.4 : e.foot,
    e.foot < 1 ? 0 : e.foot,
    Math.max(2.5, Math.min(width, side.length)),
    false,
  );
}
