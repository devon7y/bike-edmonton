// @ts-nocheck
import { Side } from '../../world/schema.ts';
import { clapboards } from '../../places/drawing.ts';
import { brighten, fromOf as fromOf2, mix, surfaceSpec } from './trims.ts';
import { drawKit, drawKit4, drawKit5, drawKit6, fromOf, kitList3, kitOf, kitOf2, makeGlass } from './kit.ts';
import { drawStoops } from './stoops.ts';

const rowhouseList = [
  [64, 38, 28],
  [36, 34, 34],
  [78, 46, 30],
  [30, 44, 40],
  [96, 30, 30],
  [40, 50, 66],
  [52, 60, 46],
];
const rowhouseTable = {
  6: [3, 2],
  2: [2, 1],
  1: [1, 1],
  4: [2, 2],
};
const rowhouseTable2 = {
  front(front, side, out) {
    const row = front.own.row;
    const random = out.random;
    const main = side.main && side.length > 3.4;
    const o = kitOf2(side);
    const s = !o && rowhouseOf3(side);
    const list = s
      ? [side.length / 2]
      : o
        ? o === 'window'
          ? [side.length / 2]
          : []
        : side.main
          ? kitOf(side.length, side.length / row.columns, 0.3)
          : rowhouseOf4(front, side);
    const point =
      side.main && row.bow === 'oriel'
        ? [Math.floor(list.length / 2) - +(list.length > 4), front.levels.length > 5 ? 3 : 2]
        : null;
    const u = side.main && !o ? rowhouseOf5(front, side, row, list) : null;
    const from = fromOf(front, side, list, (n, d, f, p, m) => {
      const h = (m - p) * row.tall[Math.min(n - 1, row.tall.length - 1)];
      const w = s
        ? Math.min(1.1, side.length - 0.5)
        : o
          ? Math.min(1.15, side.length - 0.22)
          : Math.min(row.w, side.length * 0.6);
      return w < 0.55 ||
        (n === 1 && main && row.stoop && d === rowhouseOf2(row, list)) ||
        (point && n === point[1] && Math.abs(d - point[0]) < 0.6) ||
        (u && n >= u.from && n < u.to && Math.abs(f - u.x) < u.half + w / 2 + 0.05)
        ? null
        : {
            x: f - w / 2,
            y: p + (n === 1 ? 0.42 : Math.min(0.75, (m - p) * 0.22)),
            w,
            h,
            depth: 0.2,
            head: side.main ? row.heads[Math.min(n - 1, row.heads.length - 1)] : 'lintel',
            fill: random.chance(0.05) ? 'ac' : 'sash',
            panes: row.panes,
            frame: row.frame,
            trim: front.trim,
            glass: makeGlass(random),
          };
    });
    if (u) {
      drawRowhouse5(front, side, out, row, u);
    }
    const level = front.levels[1];
    if (side.shops) {
      drawKit(out, 0, side.length, side.start, front.roof - 0.02, from);
      return from;
    }
    if (row.carriage && main) {
      drawRowhouse2(front, side, out, row, from);
      return from;
    }
    const from2 = [...from];
    const x = main ? list[rowhouseOf2(row, list)] : 0;
    const pave = main ? side.pave(x) : 0;
    if (main && row.stoop) {
      from2.push({
        x: x - 0.68,
        y: level,
        w: 1.36,
        h: Math.min(3, (front.levels[2] - level) * 0.82),
        depth: 0.45,
        head: row.door === 'arch' ? 'arch' : 'flat',
        fill: 'doors',
        frame: row.wood,
        trim: front.trim,
      });
    }
    const g = level - side.low > 1.35;
    const list2 = [];
    list.forEach((n, index) => {
      const main2 = main && index === rowhouseOf2(row, list);
      const pave = side.pave(n);
      if (main2 && !row.stoop) {
        list2.push({
          x: n - 0.62,
          y: pave + 0.12,
          w: 1.24,
          h: 2.65,
          depth: 0.35,
          head: row.door === 'arch' ? 'arch' : row.door,
          fill: 'door',
          frame: row.wood,
          trim: front.trim,
        });
      } else if (!main2 && g) {
        list2.push({
          x: n - (s ? Math.min(1, side.length - 0.5) : row.w) / 2,
          y: pave + 0.3,
          w: s ? Math.min(1, side.length - 0.5) : row.w,
          h: Math.max(0.5, Math.min(1.45, level - pave - 0.62)),
          depth: 0.2,
          head: 'flat',
          sill: true,
          fill: 'sash',
          panes: row.panes,
          frame: row.frame,
          trim: front.trim,
          glass: makeGlass(random),
        });
      }
    });
    const roof = level - 0.02;
    const from3 = row.stoop ? list2 : list2.filter((list) => list.fill !== 'door');
    if (!row.stoop && list2.some((list) => list.fill === 'door')) {
      from2.push(...list2.filter((list) => list.fill === 'door'));
    }
    if (row.stoop || !main) {
      drawKit(row.garden ? out.use(row.garden) : out, 0, side.length, side.start, roof, from3);
      drawKit(out, 0, side.length, roof, front.roof - 0.02, from2);
    } else if (row.noble && side.main && !o && front.levels.length > 3) {
      drawRowhouse(
        front,
        side,
        out,
        row,
        [...from.filter((e) => !rowhouseOf(e, list2)), ...list2],
        point !== null || u !== null,
      );
    } else {
      drawKit(out, 0, side.length, side.start, front.roof - 0.02, [
        ...from.filter((e) => !rowhouseOf(e, list2)),
        ...list2,
      ]);
    }
    if (g) {
      for (const e of from3) {
        drawKit4(out, e, row.iron);
      }
    }
    if (row.shutters) {
      const e = list.length > 1 ? list[1] - list[0] : 9;
      for (const side of from) {
        drawRowhouse4(out, side, row.shutters, Math.min(side.w / 2, (e - side.w) / 2 - 0.05));
      }
    }
    if (side.main && typeof front.settings.vine == 'number' && front.settings.vine > 0) {
      out.vines(
        0.1,
        side.length - 0.1,
        side.low,
        Math.min(front.roof - front.crown - 0.3, side.low + 3 + 9 * front.settings.vine),
        0.06,
        front.settings.vine,
      );
    }
    if (main) {
      drawRowhouse3(front, side, out, row, x, pave, level);
    }
    if (point && from.length) {
      drawRowhouse6(
        front,
        out,
        row,
        list[point[0]],
        front.levels[point[1]],
        front.levels[point[1] + 1] ?? front.roof - front.crown,
        side,
      );
    }
    return from;
  },
  crown(text, t, out, list) {
    const row = text.own.row;
    if (row.cornice !== 'none') {
      out.use(row.crownFinish).cornice(t, text.roof - row.high, row.cornice, row.high);
    }
    if (row.stoop || !list.some((side) => side.main && !side.shops)) {
      out.use(text.trim).sweep(t, text.levels[1] - 0.12, [
        [0, 0],
        [0.05, 0.02],
        [0.07, 0.12],
        [0.07, 0.17],
        [0, 0.2],
      ]);
    }
    if (row.belts) {
      for (let i = 2; i + 1 < text.levels.length; i++) {
        out.use(text.trim).sweep(t, text.levels[i] + 0.05, [
          [0, 0],
          [0.04, 0.02],
          [0.06, 0.1],
          [0, 0.13],
        ]);
      }
    }
  },
};
const rowhouseOf = (e, list) =>
  list.some((t) => e.x < t.x + t.w + 0.1 && e.x + e.w > t.x - 0.1 && e.y < t.y + t.h + 0.35 && e.y + e.h > t.y - 0.1);
const rowhouseOf2 = (row, list) => (row.middle ? Math.floor(list.length / 2) : row.doorLeft ? 0 : list.length - 1);
export const styles = [
  {
    name: 'Brownstone',
    plan: makePlan('brownstone'),
    ...rowhouseTable2,
  },
  {
    name: 'Rowhouse',
    plan: makePlan('row'),
    ...rowhouseTable2,
  },
  {
    name: 'Mansion',
    plan: makePlan('mansion'),
    ...rowhouseTable2,
  },
];
function doRowhouse(e, parlour, crown) {
  const roof = e.roof - crown;
  const length = Math.max(1, Math.round((roof - parlour) / 3.15));
  const from = Array.from(
    {
      length,
    },
    (_, index) => (index === 0 ? 1.24 : index === length - 1 ? 0.9 : 1.02),
  );
  const o = from.reduce((sum, t) => sum + t, 0);
  e.crown = crown;
  e.levels = [0, parlour];
  for (let i = 0, parlour2 = parlour; i < length; i++) {
    parlour2 += ((roof - parlour) * from[i]) / o;
    e.levels.push(parlour2);
  }
}
function makePlan(e) {
  return (text) => {
    const together = text.together(e);
    const random = text.random(e);
    const side = text.sides.find((side) => side.main);
    const count = side?.length ?? 6;
    const pave = side ? side.pave(count / 2) : 0.15;
    text.fireEscape = text.notes.fireEscape ?? random.chance(e === 'row' ? 0.1 : 0.05);
    if (text.wall.surface === 'stone.ashlar' && !text.notes.surface) {
      text.wall = surfaceSpec('stone.limestone', fromOf2(text.wall), text.wall.wear * 0.8);
    }
    const shops = side?.shops ?? false;
    const c = e === 'row' && text.year < 1850;
    const from = fromOf2(text.wall);
    const u = text.wall.surface.startsWith('stone') || text.wall.surface === 'stucco';
    const roof = text.roof - pave;
    const crown = e === 'mansion' ? 1.1 : c ? 0.45 : together.between(0.65, 1);
    const chance =
      e === 'brownstone'
        ? (text.year < 1890 || together.chance(0.5)) && roof > 8
        : e === 'row' && !c && roof > 8 && together.chance(0.4);
    const stoop = text.notes.stoop ?? ((chance && random.chance(0.86)) || text.stoop);
    const parlour =
      pave + (chance ? together.between(1.55, 2.15) : e === 'mansion' ? 0.9 : together.between(0.55, 1.05));
    if (shops) {
      text.levels = [0, side.start];
      const roof = text.roof - crown;
      const n = Math.max(1, Math.round((roof - side.start) / 3.1));
      for (let i = 1; i <= n; i++) {
        text.levels.push(side.start + ((roof - side.start) * i) / n);
      }
      text.crown = crown;
    } else {
      doRowhouse(text, parlour, crown);
    }
    const roofColour = [126, 92, 74];
    const roofColour2 =
      e === 'row' && !u
        ? mix(together.chance(0.55) ? roofColour : [196, 188, 168], from, 0.08)
        : text.notes.trim
          ? text.notes.trim
          : e === 'mansion' && !u
            ? mix([200, 183, 167], from, 0.06)
            : brighten(from, together.between(0.9, 1.04));
    const surface = u ? text.wall.surface : roofColour2[0] < 150 ? 'stone.brownstone' : 'stone.limestone';
    text.trim = surfaceSpec(surface, roofColour2, text.wall.wear);
    const columns = count < 4.6 ? 2 : count < 8.6 ? 3 : Math.max(3, Math.round(count / (e === 'mansion' ? 2.9 : 2.35)));
    const C = text.year >= 1893 || e === 'mansion';
    text.cornice = true;
    text.frame = {
      surface: 'paint.gloss',
      tint:
        e === 'row'
          ? random.choose([
              [228, 226, 218],
              [228, 226, 218],
              [36, 36, 36],
              [52, 62, 54],
            ])
          : random.choose([
              [46, 34, 28],
              [30, 30, 30],
              [62, 46, 36],
              [214, 208, 192],
              [40, 38, 36],
            ]),
      wear: 0.25,
    };
    const row = {
      parlour,
      columns,
      w: Math.min(1.15, (count / columns) * 0.52),
      tall: [together.between(0.66, 0.72), together.between(0.6, 0.66), 0.6, 0.56],
      heads:
        e === 'mansion'
          ? together.choose([['pediment', 'hood', 'lintel'], ['arch', 'keystone', 'lintel'], ['keystone']])
          : e === 'brownstone'
            ? together.choose([
                ['hood'],
                ['pediment', 'hood'],
                ['segment', 'segment'],
                ['hood', 'hood', 'lintel'],
                ['arch', 'hood'],
                ['lintel'],
              ])
            : c
              ? together.choose([['lintel'], ['flat']])
              : together.choose([['lintel'], ['hood'], ['segment']]),
      panes: c
        ? [3, 2]
        : text.year < 1870
          ? [2, 2]
          : e === 'mansion'
            ? [1, 1]
            : together.choose([
                [1, 1],
                [1, 1],
                [2, 1],
              ]),
      door:
        e === 'brownstone'
          ? together.choose(['pediment', 'arch', 'hood', 'arch'])
          : together.choose(['lintel', 'pediment', 'arch']),
      doorLeft: together.chance(0.5),
      cornice: c
        ? together.choose(['simple', 'dentil'])
        : e === 'mansion'
          ? together.choose(['modillion', 'deep'])
          : C
            ? together.choose(['modillion', 'dentil'])
            : together.choose(['bracketed', 'bracketed', 'modillion']),
      high: crown,
      crownFinish:
        e === 'row'
          ? surfaceSpec(
              'wood.painted',
              random.choose([
                [222, 216, 200],
                [54, 48, 42],
                [84, 92, 84],
                [150, 134, 112],
              ]),
              0.35,
            )
          : e === 'mansion' || together.chance(0.35)
            ? text.trim
            : surfaceSpec('iron.painted', brighten(roofColour2, random.between(0.62, 0.95)), 0.4),
      stone: text.trim,
      garden: e === 'row' && !u && together.chance(0.4) ? surfaceSpec('stone.brownstone', roofColour, 0.4) : null,
      iron: random.choose(kitList3),
      wood: {
        surface: random.chance(0.5) ? 'wood.varnished' : 'wood.painted',
        tint: [255, 255, 255],
        wear: 0.25,
      },
      frame: text.frame,
      stoop: stoop && !shops,
      cheeks: e === 'brownstone' || together.chance(0.4),
      out: together.between(0.3, 0.9),
      bow: C && e !== 'row' && count > 5 && text.levels.length > 4 && together.chance(0.3) ? 'oriel' : 'none',
      belts: together.chance(e === 'row' ? 0.15 : 0.5),
      shutters:
        e === 'row' && c && random.chance(0.5)
          ? random.choose([
              [30, 44, 36],
              [28, 30, 32],
              [44, 54, 70],
              [86, 30, 30],
            ])
          : null,
      rustic: C && e !== 'row' && together.chance(0.6),
    };
    row.noble = e === 'mansion' && count > 5 && !shops;
    doRowhouse2(text, row, count);
    if (
      !shops &&
      e !== 'mansion' &&
      count > 4.5 &&
      count < 10 &&
      (text.settings.carriage === true ||
        (text.settings.carriage !== false &&
          roof < 9.2 &&
          text.year < 1915 &&
          !text.notes.stoop &&
          text.settings.door === undefined &&
          random.chance(e === 'row' && c ? 0.12 : 0.4)))
    ) {
      row.carriage = true;
      row.stoop = false;
      row.shutters = null;
      const pave2 = pave + Math.min(4, roof * 0.52);
      const roof2 = text.roof - crown;
      const r = Math.max(1, Math.round((roof2 - pave2) / 3.1));
      text.levels = [0, pave2];
      for (let i = 1; i <= r; i++) {
        text.levels.push(pave2 + ((roof2 - pave2) * i) / r);
      }
    }
    if (row.wood.surface === 'wood.painted') {
      row.wood = {
        ...row.wood,
        tint: random.choose(rowhouseList),
      };
    }
    text.own.row = row;
    text.own.glazed = 0.2;
  };
}
function doRowhouse2(e, row, count) {
  const settings = e.settings;
  if (typeof settings.bays == 'number') {
    row.columns = settings.bays;
    row.w = Math.min(1.15, (count / row.columns) * 0.52);
  }
  if (typeof settings.head == 'string') {
    row.heads = [settings.head];
  }
  if (settings.panes !== undefined) {
    row.panes = rowhouseTable[String(settings.panes)] ?? row.panes;
  }
  if (typeof settings.door == 'string') {
    row.columned = settings.door === 'columns' ? 'doric' : settings.door === 'pilasters' ? 'plain' : undefined;
    row.door = settings.door === 'columns' || settings.door === 'pilasters' ? 'lintel' : settings.door;
  }
  if (settings.doorBay === 'left' || settings.doorBay === 'right') {
    row.doorLeft = settings.doorBay === 'left';
  }
  row.middle = settings.doorBay === 'middle';
  if (settings.cornice === 'none') {
    row.cornice = 'none';
    e.cornice = false;
  } else if (typeof settings.cornice == 'string') {
    row.cornice = settings.cornice;
  }
  if (typeof settings.bow == 'number') {
    row.bow = 'none';
    if (settings.bow > 0) {
      row.bay = {
        from: settings.bow === 1 ? 2 : 1,
        count: settings.bow,
        round: settings.bowShape === 'round',
      };
    }
  }
  if (settings.shutters !== undefined) {
    row.shutters = settings.shutters ? (row.shutters ?? [30, 44, 36]) : null;
  }
}
function drawRowhouse(front, side, out, row, list, a) {
  const roof = front.levels[2] - 0.05;
  const s = front.wall.surface.startsWith('brick');
  const out2 = out.use(
    s
      ? {
          ...front.trim,
          surface: 'stone.limestone',
        }
      : front.wall,
  );
  const from = list.filter((e) => e.y < roof);
  const from2 = list.filter((e) => e.y >= roof);
  drawKit(out2, 0, side.length, side.start, roof, from);
  drawKit(out, 0, side.length, roof, front.roof - 0.02, from2);
  const out3 = out.use(front.trim);
  out3.box(side.length / 2, roof - 0.06, 0.06, side.length, 0.24, 0.12, ['back', 'left', 'right']);
  if (out.lod) {
    return;
  }
  if (row.rustic) {
    clapboards(
      out2,
      0,
      side.length,
      side.low + 0.5,
      roof - 0.1,
      from.map((e) => ({
        ...e,
        x: e.x - 0.1,
        w: e.w + 0.2,
        h: e.h + 0.12,
      })),
      {
        high: 0.46,
        out: 0.045,
      },
    );
  }
  const out4 = out.use({
    surface: 'iron.painted',
    tint: row.iron,
    wear: 0.3,
  });
  const level = front.levels[3];
  for (const e of from2) {
    const x = e.x + e.w / 2;
    const width = 0.13;
    if (e.head === 'flat' || e.head === 'keystone' || e.head === 'lintel') {
      for (const r of [-1, 1]) {
        out3.box(x + r * (e.w / 2 + width / 2), e.y, 0.03, width, e.h, 0.06, ['back', 'bottom', 'top']);
      }
    }
    if (e.y < level && !a && row.belts) {
      out4.balustrade(
        [
          [e.x - 0.22, 0.02],
          [e.x - 0.22, 0.34],
          [e.x + e.w + 0.22, 0.34],
          [e.x + e.w + 0.22, 0.02],
        ],
        e.y - 0.04,
        0.8,
        'iron',
      );
    }
  }
}
function rowhouseOf3(side) {
  const fn = (meshStandardMaterial) => {
    const side2 = meshStandardMaterial.side;
    const r = side2.nx * side.nx + side2.nz * side.nz;
    return side2.seen && r > 0.5 && r < 0.97;
  };
  return side.length >= 1.15 && side.length < 3.2 && (fn(side.left) || fn(side.right));
}
function rowhouseOf4(front, side) {
  if (side.length < 1.6) {
    return [];
  }
  if (side.length < 5 || side.kind === Side.Street) {
    return kitOf(side.length, 2.9, 0.6);
  }
  const together = front.together('flank' + side.index);
  const list = [];
  for (let e = together.between(1.2, 3); e < side.length - 1; e += together.between(2.6, 5)) {
    list.push(e);
  }
  return list;
}
function drawRowhouse2(front, side, out, row, from) {
  const together = front.together('stable');
  const level = front.levels[1];
  const chance = together.chance(0.5);
  const w = Math.min(2.9, side.length * 0.46);
  const doorLeft = row.doorLeft;
  const chance2 = together.chance(0.5) && side.length > 6.4;
  const x = chance2 ? side.length / 2 : doorLeft ? 0.7 + w / 2 : side.length - 0.7 - w / 2;
  const pave = side.pave(x);
  const h = Math.min(3.2, level - pave - 0.35);
  const from2 = [
    {
      x: x - w / 2,
      y: pave + 0.03,
      w,
      h,
      depth: 0.28,
      head: chance ? 'segment' : 'lintel',
      fill: 'doors',
      frame: row.wood,
      trim: front.trim,
    },
  ];
  for (const i of chance2 ? [-1, 1] : [doorLeft ? 1 : -1]) {
    const a = i < 0 ? x - w / 2 : side.length - x - w / 2;
    const l = i < 0 ? a / 2 : side.length - a / 2;
    const pave = side.pave(l);
    if (!(a < 1.5)) {
      if (i > 0 || !chance2) {
        from2.push({
          x: l - 0.5,
          y: pave + 0.12,
          w: 1,
          h: Math.min(2.5, level - pave - 0.45),
          depth: 0.28,
          head: chance ? 'segment' : 'lintel',
          fill: 'door',
          frame: row.wood,
          trim: front.trim,
        });
      } else {
        from2.push({
          x: l - Math.min(row.w, a - 0.6) / 2,
          y: pave + 0.95,
          w: Math.min(row.w, a - 0.6),
          h: 1.6,
          depth: 0.18,
          head: chance ? 'segment' : 'lintel',
          fill: 'sash',
          panes: row.panes,
          frame: row.frame,
          trim: front.trim,
          glass: makeGlass(out.random),
        });
      }
    }
  }
  drawKit(out, 0, side.length, side.start, level, from2);
  drawKit(out, 0, side.length, level, front.roof - 0.02, from);
  const h2 = from2.find((list) => list.fill === 'door');
  if (h2) {
    drawStoops(out, {
      x: h2.x + 0.5,
      y: h2.y,
      w: 1,
      h: 2.5,
      houseNo: side.houseNo,
      fancy: false,
      many: false,
      ink: [212, 176, 96],
    });
  }
  if (together.chance(0.45) && front.roof - front.crown - front.levels[front.levels.length - 2] > 2.6) {
    out
      .use({
        surface: 'iron.painted',
        tint: [30, 30, 30],
        wear: 0.5,
      })
      .upTo(0)
      ?.box(x, front.levels[front.levels.length - 1] - 0.18, 0.5, 0.14, 0.2, 1, ['back']);
  }
}
function drawRowhouse3(front, side, out, row, x, pave, level) {
  const out2 = out.use(front.trim);
  const setback = side.setback - 1.9;
  const level2 = level + Math.min(3, (front.levels[2] - level) * 0.82);
  const together = front.together('entry');
  drawStoops(out, {
    x,
    y: row.stoop ? level : pave + 0.12,
    w: 1.36,
    h: 2.6,
    houseNo: side.houseNo,
    fancy: front.style === 'Mansion' || (row.stoop && front.together('lamps').chance(0.4)),
    many: front.style !== 'Mansion' && front.random('bells').chance(0.6),
    ink: [212, 176, 96],
  });
  if (row.stoop) {
    if (row.columned === 'doric') {
      for (const e of [-1, 1]) {
        out2.column(x + e * 0.86, level, 0.2, level2 + 0.04 - level, 0.12, 'doric');
      }
      out2.box(x, level2 + 0.04, 0.2, 2.1, 0.3, 0.4, ['back']);
      out2.box(x, level2 + 0.34, 0.24, 2.25, 0.1, 0.5, ['back']);
    } else if (row.door === 'arch') {
      out.use(front.trim).arch(x, level2 - 0.68, 1.36, 0.68, {
        ring: 0.24,
        out: 0.09,
        keystone: true,
      });
    } else if (out.lod === 0 || row.door === 'pediment') {
      for (const e of [-1, 1]) {
        out2.pilaster(x + e * 0.86, level, level2 + 0.02, 0.26, 0.1, row.door === 'pediment' ? 'doric' : 'plain');
      }
      if (row.door === 'pediment') {
        out2.box(x, level2 + 0.02, 0.13, 2.1, 0.26, 0.26, ['back']);
        out2.pediment(x, level2 + 0.28, 2.25, 0.5, 0.3, {
          round: together.chance(0.35),
        });
      } else if (row.door === 'hood') {
        out2.box(x, level2 + 0.02, 0.12, 2.05, 0.22, 0.24, ['back']);
        out2.box(x, level2 + 0.24, 0.2, 2.3, 0.12, 0.4, ['back']);
        for (const e of [-1, 1]) {
          out2.box(x + e * 0.92, level2 - 0.35, 0.12, 0.16, 0.37, 0.2, ['back']);
        }
      } else {
        out2.box(x, level2 + 0.02, 0.05, 2, 0.26, 0.1, ['back']);
      }
    }
    const rise = level - pave;
    const f = Math.round(rise / 0.18) * 0.28;
    const out3 = Math.max(0.05, Math.min(row.out, setback - f));
    const m = drawKit5(out, pave, {
      x,
      width: 1.45,
      rise,
      out: out3,
      cheeks: row.cheeks,
      stone: row.stone,
      iron: row.iron,
    });
    if (rise > 1.2) {
      const e = Math.min(m * 0.62, 1.75);
      const x2 = x + (row.doorLeft ? 1 : -1) * 1.05;
      const o = row.doorLeft ? side.length - 0.12 : 0.12;
      drawKit6(
        out,
        side,
        Math.min(x2, o),
        Math.max(x2, o),
        e,
        row.iron,
        row.stone,
        row.doorLeft ? [false, true] : [true, false],
      );
    }
  } else {
    const e = Math.min(1.3, Math.max(0.6, setback * 0.5));
    drawKit6(out, side, 0.12, x - 0.95, e, row.iron, row.stone, [true, true], 0.9);
    drawKit6(out, side, x + 0.95, side.length - 0.12, e, row.iron, row.stone, [true, true], 0.9);
  }
}
function drawRowhouse4(out, side, tint, width) {
  const out2 = out.upTo(1);
  if (!(!out2 || width < 0.18)) {
    for (const x of [side.x - width / 2 - 0.03, side.x + side.w + width / 2 + 0.03]) {
      out2
        .use({
          surface: 'wood.painted',
          tint,
          wear: 0.35,
        })
        .box(x, side.y - 0.02, 0.03, width, side.h + 0.04, 0.05, ['back', 'bottom']);
    }
  }
}
function rowhouseOf5(front, side, row, list) {
  if (!row.bay || side.length < 4.2 || list.length < 2 || (side.shops && row.bay.from === 1)) {
    return null;
  }
  const count = front.levels.length - 1;
  const from = Math.min(row.bay.from, count - 1);
  const to = Math.min(count, from + row.bay.count);
  const list2 = from === 1 && list.length > 2 ? list.filter((e, index) => index !== rowhouseOf2(row, list)) : list;
  const x = from === 1 && list.length === 2 ? list[+!!row.doorLeft] : (list2[0] + list2[list2.length - 1]) / 2;
  const half = Math.min(
    from === 1 ? 1.85 : 1.5,
    x - 0.3,
    side.length - x - 0.3,
    from === 1 && list.length === 2 ? 1.25 : 9,
  );
  return from < to && half > 0.9
    ? {
        x,
        half,
        from,
        to,
        round: row.bay.round,
      }
    : null;
}
function drawRowhouse5(front, side, out, row, i) {
  const a = i.from === 1;
  const o = a && side.setback < 1.4 ? 0.45 : i.round ? 0.7 : 0.8;
  const half = Math.min(0.7, i.half * 0.42);
  const roof = i.to === front.levels.length - 1 ? front.levels[i.to] - 0.32 : front.levels[i.to] - 0.1;
  const start = a ? side.low - 0.1 : front.levels[i.from] - 0.12;
  const list = i.round
    ? [-1, -0.6, 0, 0.6, 1].map((e) => [i.x + Math.sin((e * Math.PI) / 2) * i.half, Math.cos((e * Math.PI) / 2) * o])
    : [
        [i.x - i.half, 0],
        [i.x - i.half + half, o],
        [i.x + i.half - half, o],
        [i.x + i.half, 0],
      ];
  const out2 = a ? out : out.use(front.trim);
  const out3 = out.use(front.trim);
  list.slice(0, -1).forEach((point, index) => {
    const point2 = list[index + 1];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    const out3 = out2.at(point[0], 0, point[1], Math.atan2(point2[1] - point[1], point2[0] - point[0]));
    const distance2 = Math.min(1.15, distance - 0.3);
    const m = !i.round && index === 1 && distance > 2.3;
    const distance3 = m ? (distance - 0.55) / 2 : distance2;
    const from = [];
    for (let from2 = i.from; from2 < i.to && distance2 > 0.4; from2++) {
      const level = front.levels[from2];
      const level2 = front.levels[from2 + 1];
      const h = (level2 - level) * row.tall[Math.min(from2 - 1, row.tall.length - 1)];
      for (const x of m ? [0.2, distance - 0.2 - distance3] : [(distance - distance2) / 2]) {
        from.push({
          x,
          y: level + (from2 === 1 ? 0.42 : Math.min(0.75, (level2 - level) * 0.22)),
          w: distance3,
          h,
          depth: 0.12,
          head: 'flat',
          fill: 'sash',
          panes: [1, 1],
          frame: row.frame,
          trim: front.trim,
          glass: makeGlass(out.random),
        });
      }
    }
    drawKit(out3, 0, distance, start, roof, from);
  });
  for (let from = i.from; from < i.to; from++) {
    if (from > i.from || a) {
      out3.sweep(list, front.levels[from] - 0.1, [
        [0, 0],
        [0.06, 0.02],
        [0.08, 0.14],
        [0, 0.2],
      ]);
    }
  }
  out3.cornice(list, roof, i.to === front.levels.length - 1 ? 'simple' : 'dentil', 0.32);
  out3.face(list.map((point) => [point[0], roof + 0.32, point[1]]));
  if (a) {
    return;
  }
  const out4 = out3.pen('solid').shade(0.75);
  const start2 = start - 0.6;
  for (let i2 = 0; i2 + 1 < list.length; i2++) {
    const point = list[i2];
    const point2 = list[i2 + 1];
    const fn = (e) => [i.x + (e[0] - i.x) * 0.55, start2, 0.02];
    const list2 = [fn(point), fn(point2), [point2[0], start, point2[1]], [point[0], start, point[1]]];
    const point3 = [(point[0] + point2[0]) / 2 - i.x, -0.9, 0.6];
    const distance = Math.hypot(point3[0], point3[1], point3[2]);
    const c = list2.map((point) =>
      out4.vertex(
        point[0],
        point[1],
        point[2],
        point3[0] / distance,
        point3[1] / distance,
        point3[2] / distance,
        point[0],
        point[1],
      ),
    );
    out4.quad(c[0], c[1], c[2], c[3]);
  }
}
function drawRowhouse6(front, out, row, r, level, level2, side) {
  const s = Math.min(1.45, side.length * 0.22);
  const c = 0.6;
  const l = 0.45;
  const start = level - 0.12;
  const roof = level2 - 0.05;
  const list = [
    [r - s, 0],
    [r - s + l, c],
    [r + s - l, c],
    [r + s, 0],
  ];
  const out2 = out.use(front.trim);
  list.slice(0, 3).forEach((point, index) => {
    const point2 = list[index + 1];
    const distance = Math.hypot(point2[0] - point[0], point2[1] - point[1]);
    const out3 = out2.at(point[0], 0, point[1], Math.atan2(point2[1] - point[1], point2[0] - point[0]));
    const distance2 = index === 1 ? distance - 0.5 : distance - 0.28;
    const length = index === 1 && distance2 > 1.5 ? 2 : 1;
    const w = (distance2 - (length - 1) * 0.14) / length;
    drawKit(
      out3,
      0,
      distance,
      start,
      roof,
      Array.from(
        {
          length,
        },
        (_, index) => ({
          x: (distance - distance2) / 2 + index * (w + 0.14),
          y: level + 0.62,
          w,
          h: (level2 - level) * 0.62,
          depth: 0.1,
          head: 'flat',
          fill: 'sash',
          frame: row.frame,
          trim: front.trim,
          glass: makeGlass(out.random),
        }),
      ),
    );
  });
  out2.cornice(list, roof, 'simple', 0.32);
  out2.face([
    [r - s, roof + 0.32, 0],
    [r - s + l, roof + 0.32, c],
    [r + s - l, roof + 0.32, c],
    [r + s, roof + 0.32, 0],
  ]);
  const out3 = out2.pen('solid').shade(0.75);
  const start2 = start - 0.55;
  for (let i = 0; i < 3; i++) {
    const point = list[i];
    const point2 = list[i + 1];
    const fn = (e) => [r + (e[0] - r) * 0.55, start2, 0.02];
    const list2 = [fn(point), fn(point2), [point2[0], start, point2[1]], [point[0], start, point[1]]];
    const point3 = [(point[0] + point2[0]) / 2 - r, -0.9, 0.6];
    const distance = Math.hypot(point3[0], point3[1], point3[2]);
    const c = list2.map((point) =>
      out3.vertex(
        point[0],
        point[1],
        point[2],
        point3[0] / distance,
        point3[1] / distance,
        point3[2] / distance,
        point[0],
        point[1],
      ),
    );
    out3.quad(c[0], c[1], c[2], c[3]);
  }
}
