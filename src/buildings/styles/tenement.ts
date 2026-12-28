// @ts-nocheck
import { brighten, fromOf, mix, surfaceSpec } from './trims.ts';
import { doLooks2 } from '../looks.ts';
import { quoins } from '../../places/drawing.ts';
import { drawGraffiti, graffitiOf } from '../../shops/graffiti.ts';
import {
  drawKit,
  drawKit3,
  drawKit4,
  drawKit5,
  drawKit6,
  drawKit7,
  drawKit8,
  fromOf as fromOf2,
  kitList2,
  kitList3,
  kitOf,
  kitOf2,
  makeGlass,
} from './kit.ts';
import { drawStoops } from './stoops.ts';

const tenementList = [
  [96, 64, 50],
  [72, 76, 70],
  [176, 164, 140],
  [58, 66, 58],
  [128, 116, 98],
  [44, 42, 42],
  [110, 50, 42],
  [150, 146, 136],
];
export const style = {
  name: 'Tenement',
  plan(text) {
    const together = text.together('tenement');
    const random = text.random('tenement');
    const r = text.year < 1901;
    const i = text.wall.surface === 'brick.painted';
    const a = text.roof < 9 ? 0.6 : together.between(0.75, 1.25);
    const chance = random.chance(0.1);
    const heads = r
      ? together.choose([
          ['hood'],
          ['lintel'],
          ['segment'],
          ['pediment', 'hood', 'hood'],
          ['hood', 'segment'],
          ['lintel', 'lintel', 'segment'],
          ['keystone'],
          ['arch', 'segment', 'lintel', 'lintel'],
        ])
      : together.choose([['lintel'], ['keystone'], ['flat'], ['segment'], ['lintel', 'keystone']]);
    const mix2 = mix(
      together.choose([
        [190, 180, 158],
        [150, 112, 92],
        [206, 200, 186],
        [172, 160, 138],
      ]),
      fromOf(text.wall),
      0.12,
    );
    text.trim =
      i && together.chance(0.6)
        ? surfaceSpec(
            'paint.matt',
            random.chance(0.5) ? brighten(fromOf(text.wall), 0.8) : [214, 208, 194],
            text.wall.wear,
          )
        : surfaceSpec(mix2[0] < 170 && mix2[0] > 130 ? 'stone.brownstone' : 'stone.limestone', mix2, text.wall.wear);
    text.frame = {
      surface: 'paint.gloss',
      tint: random.choose(kitList2),
      wear: 0.35,
    };
    text.cornice = !chance;
    const tenement = {
      bay: together.between(1.75, 2.35),
      w: together.between(0.92, 1.08),
      share: together.between(0.56, 0.64),
      panes: together.choose([
        [1, 1],
        [1, 1],
        [2, 1],
      ]),
      heads,
      pairs: together.chance(0.3) ? together.between(0.06, 0.13) : 0,
      belts: together.chance(0.45)
        ? together.chance(0.5)
          ? [2]
          : text.levels.map((level, index) => index).slice(2, -1)
        : [],
      cornice: chance
        ? 'none'
        : r
          ? together.choose(['bracketed', 'bracketed', 'modillion', 'dentil'])
          : together.choose(['modillion', 'dentil', 'simple', 'bracketed']),
      high: chance ? 0.5 : a,
      metal: surfaceSpec('iron.painted', together.choose(tenementList), 0.45 + random() * 0.25),
      frame: text.frame,
      iron: random.choose(kitList3),
      quoins: r && together.chance(0.14),
      strips: r && together.chance(0.3),
      panels: r && together.chance(0.3),
      corbels: together.chance(0.4),
      door: {
        surface: 'wood.painted',
        tint: random.choose([
          [52, 36, 30],
          [34, 44, 40],
          [70, 30, 28],
          [36, 36, 38],
          [88, 62, 44],
        ]),
        wear: 0.4,
      },
    };
    const settings = text.settings;
    if (typeof settings.head == 'string') {
      tenement.heads = [settings.head];
    }
    if (settings.panes !== undefined) {
      tenement.panes = {
        6: [3, 2],
        4: [2, 2],
        2: [2, 1],
      }[String(settings.panes)] ?? [1, 1];
    }
    if (settings.cornice === 'none') {
      tenement.cornice = 'none';
      tenement.high = 0.5;
      text.cornice = false;
    } else if (typeof settings.cornice == 'string') {
      tenement.cornice = settings.cornice;
      text.cornice = true;
    }
    if (typeof settings.bays == 'number') {
      tenement.count = settings.bays;
    }
    text.own.tenement = tenement;
    text.own.glazed = 0.2;
    doLooks2(text, text.levels.length - 1, text.levels[1], tenement.high);
  },
  front(text, side, out) {
    const tenement = text.own.tenement;
    const random = out.random;
    const main = side.main && side.length > 12.5 && !tenement.count;
    const o = kitOf2(side);
    const list = o
      ? o === 'window'
        ? [side.length / 2]
        : []
      : side.main || side.length < 11
        ? kitOf(
            side.length,
            tenement.count && side.main ? (side.length - 0.8) / tenement.count : tenement.bay,
            side.length > 5 ? 0.4 : 0.2,
            tenement.pairs || (main ? 0.09 : 0),
          )
        : tenementOf(text, side, tenement);
    const from = fromOf2(text, side, list, (n, a, s, c, l) => {
      const h = (l - c) * tenement.share;
      const w = o ? Math.min(1.1, side.length - 0.22) : Math.min(tenement.w, side.length * 0.55);
      const head =
        side.main || side.length < 11
          ? tenement.heads[Math.min(n - 1, tenement.heads.length - 1)]
          : tenement.heads[tenement.heads.length - 1] === 'flat'
            ? 'flat'
            : 'lintel';
      return {
        x: s - w / 2,
        y: c + Math.min(0.85, (l - c) * 0.24),
        w,
        h,
        depth: 0.14,
        head,
        fill: random.chance(0.16) ? 'ac' : 'sash',
        panes: tenement.panes,
        frame: tenement.frame,
        trim: text.trim,
        glass: makeGlass(random),
      };
    });
    const start = side.shops ? side.start : text.levels[1];
    if (start > side.start) {
      drawTenement(text, side, out, tenement, list, start);
    }
    drawKit(out, 0, side.length, start, text.roof - 0.02, from);
    const out2 = out.upTo(0);
    const top = text.roof - tenement.high;
    if (tenement.quoins) {
      quoins(out.use(text.trim), 0, start + 0.3, top, 1);
      quoins(out.use(text.trim), side.length, start + 0.3, top, -1);
    } else if (main) {
      const list2 = [0.22, side.length - 0.22];
      for (let i = 4; i < list.length - 1; i += 4) {
        list2.push((list[i - 1] + list[i]) / 2);
      }
      drawKit8(out, list2, 0.42, start + 0.25, top, 0.085);
    } else if (tenement.strips && side.length > 4) {
      drawKit8(
        out,
        side.main && list.length > 3
          ? [0.2, (list[Math.floor(list.length / 2) - 1] + list[Math.floor(list.length / 2)]) / 2, side.length - 0.2]
          : [0.2, side.length - 0.2],
        0.36,
        start + 0.25,
        top,
      );
    }
    if (out2 && tenement.panels && side.main) {
      for (const t of from) {
        if (t.y - 0.75 > start + 0.2) {
          out2.use(text.trim).box(t.x + t.w / 2, t.y - 0.66, 0.018, t.w * 0.86, 0.42, 0.036, ['back', 'bottom']);
        }
      }
    }
    if (out2 && tenement.corbels && side.length > 2) {
      const e = Math.round(side.length / 0.44);
      for (let i = 0; i < e; i++) {
        out2.box(((i + 0.5) * side.length) / e, top - 0.24, 0.035, 0.2, 0.24, 0.07, ['back', 'top']);
      }
    }
    if (out2) {
      for (const list of from) {
        if (list.fill !== 'ac' && random.chance(0.12)) {
          drawKit3(out2, list);
        }
      }
    }
    return from;
  },
  crown(text, t, out) {
    const tenement = text.own.tenement;
    if (tenement.cornice === 'none') {
      out
        .use(text.wall)
        .upTo(0)
        ?.sweep(t, text.roof - 0.55, [
          [0, 0],
          [0.05, 0.03],
          [0.05, 0.16],
          [0, 0.16],
        ]);
    } else {
      out.use(tenement.metal).cornice(t, text.roof - tenement.high, tenement.cornice, tenement.high);
    }
    for (const belt of tenement.belts) {
      if (text.levels[belt]) {
        out.use(text.trim).sweep(t, text.levels[belt] - 0.1, [
          [0, 0],
          [0.05, 0.02],
          [0.07, 0.14],
          [0, 0.17],
        ]);
      }
    }
    if (text.levels.length > 2) {
      out.use(text.trim).sweep(t, text.levels[1] + 0.02, [
        [0, 0],
        [0.06, 0.03],
        [0.1, 0.16],
        [0.1, 0.2],
        [0, 0.24],
      ]);
    }
  },
};
function tenementOf(e, side, tenement) {
  const together = e.together('flank' + side.index);
  const list = [];
  for (let e = 1.1 + together() * 0.6; e < side.length - 0.8;) {
    list.push(e);
    e += together.chance(0.55) ? tenement.bay * together.between(0.85, 1) : tenement.bay * together.between(1.5, 1.9);
  }
  return list;
}
function drawTenement(text, side, out, tenement, list, start) {
  const together = text.together('door');
  const random = out.random;
  const main = side.main && side.length > 3.2 && start - side.high > 2.5;
  const setback = side.setback - 2.2;
  const u = together.between(0.5, 1);
  const rise = start - side.high > 3.2 && (!main || setback > 0.9) ? u : 0.17;
  const from = [];
  const count = list.length;
  const m = main
    ? count < 3
      ? 0
      : together.chance(0.45)
        ? Math.floor(count / 2)
        : together.chance(0.5)
          ? 0
          : count - 1
    : -1;
  list.forEach((n, index) => {
    const pave = side.pave(n);
    const y = pave + rise;
    if (index === m) {
      from.push({
        x: n - 0.62,
        y,
        w: 1.24,
        h: Math.min(2.75, start - y - 0.45),
        depth: 0.3,
        head: together.choose(['hood', 'pediment', 'arch', 'lintel']),
        fill: 'door',
        frame: tenement.door,
        trim: text.trim,
      });
    } else if (start - pave > 2.4 && !(m >= 0 && Math.abs(n - list[m]) < 1.35)) {
      from.push({
        x: n - tenement.w / 2,
        y: pave + rise + 0.75,
        w: tenement.w,
        h: Math.max(1, Math.min(start - pave - rise - 1.3, 1.8)),
        depth: 0.14,
        head: tenement.heads[0],
        fill: 'sash',
        panes: tenement.panes,
        frame: tenement.frame,
        trim: text.trim,
        glass: makeGlass(random),
      });
    }
  });
  drawKit(out, 0, side.length, side.start, start, from);
  drawKit7(out, side, Math.min(rise * 0.9, 0.55) + (rise < 0.3 ? 0.25 : 0), text.trim, from);
  for (const list of from) {
    if (list.fill === 'sash' && text.random('bars')() < 0.6) {
      drawKit4(out, list, tenement.iron);
    }
  }
  drawGraffiti(
    out,
    0,
    side.length,
    start,
    from,
    (e) => side.pave(e) + rise * 0.4,
    0,
    graffitiOf(text.place),
    text.random('night' + side.index),
  );
  if (m < 0) {
    return;
  }
  const x = list[m];
  const pave = side.pave(x);
  drawStoops(out, {
    x,
    y: pave + rise,
    w: 1.24,
    h: 2.6,
    houseNo: side.houseNo,
    fancy: false,
    many: true,
    ink: [206, 170, 92],
  });
  if (rise > 0.3 && setback > 0.9) {
    const i = drawKit5(out, pave, {
      x,
      width: 1.5,
      rise,
      out: Math.min(0.35, setback - 0.8),
      cheeks: together.chance(0.5),
      stone: text.trim,
      iron: tenement.iron,
    });
    if (together.chance(0.5)) {
      const a = Math.min(1.1, i);
      drawKit6(out, side, 0.15, x - 1.15, a, tenement.iron, text.trim);
      drawKit6(out, side, x + 1.15, side.length - 0.15, a, tenement.iron, text.trim);
    }
  }
}
