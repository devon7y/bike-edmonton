// @ts-nocheck
import { clapboards, quoins } from '../../places/drawing.ts';
import { brighten, fromOf, mix, surfaceSpec } from './trims.ts';
import { doLooks2 } from '../looks.ts';
import { allStylesOf } from '../all-styles.ts';
import { drawKit } from './kit.ts';

const civicOf = (prev, t) => (prev.tile.data.t.buildings.known[prev.i] >>> (t * 2)) & 3;
const civicList = [
  [214, 210, 198],
  [62, 66, 62],
  [150, 146, 134],
  [84, 70, 56],
];
export const style = {
  name: 'Civic',
  also: ['school', 'library', 'firehouse'],
  plan: planCivic,
  front: frontCivic,
  crown: crownCivic,
};
function planCivic(prev) {
  const whole0 = prev.parts > 1 ? prev.whole0('civic') : prev.random('civic');
  const n = prev.name.toLowerCase();
  const count = prev.sides.find((side) => side.main)?.length ?? prev.width;
  const roof = prev.roof;
  const a = /engine|ladder|fdny|hook/.test(n)
    ? 'firehouse'
    : /school|p\.s\.|academy|j\.?h\.?s/.test(n)
      ? 'school'
      : /library|club|museum|mission|consul|institute/.test(n)
        ? 'palazzo'
        : undefined;
  const kind = prev.settings.kind ?? a;
  const style =
    kind && prev.year < 1946 && roof < 40 ? '' : prev.year >= 1946 ? 'GlassTower' : roof > 34 ? 'PrewarOffice' : '';
  if (style) {
    const square = allStylesOf(style);
    prev.style = style;
    square.plan?.(prev);
    return;
  }
  const c = /stone|terracotta|concrete/.test(prev.wall.surface ?? '');
  const l = civicOf(prev, 5) >= 2;
  const kind2 =
    kind ??
    (count < 11.5 && roof < 17
      ? whole0.chance(0.35) && !c
        ? 'firehouse'
        : 'palazzo'
      : count < 24
        ? 'palazzo'
        : c && whole0.chance(0.6)
          ? 'hall'
          : 'school');
  if ((kind2 === 'school' || kind2 === 'firehouse') && !l && c) {
    prev.wall = surfaceSpec(
      whole0.chance(0.55) ? 'brick.red' : 'brick.buff',
      whole0.chance(0.5) ? [150, 88, 70] : [182, 152, 116],
      0.42,
    );
  }
  const from = fromOf(prev.wall);
  const f = /^brick/.test(prev.wall.surface ?? '');
  const roofColour = f ? [192, 182, 160] : mix(from, [200, 192, 174], 0.25);
  const stone = surfaceSpec('stone.limestone', roofColour, 0.42);
  const h = Math.max(1, prev.levels.length - 1);
  const civic = {
    kind: kind2,
    bay:
      kind2 === 'school'
        ? whole0.between(5.6, 7.4)
        : kind2 === 'hall'
          ? whole0.between(3.8, 4.8)
          : count < 11
            ? Math.max(2.4, count / 3)
            : whole0.between(3, 3.8),
    gothic: whole0.chance(0.45),
    stone,
    foot:
      kind2 === 'hall' || kind2 === 'palazzo'
        ? surfaceSpec('stone.limestone', mix(roofColour, from, f ? 0 : 0.6), 0.45)
        : stone,
    sash: {
      surface: 'wood.painted',
      tint: whole0.choose(civicList),
      wear: 0.35,
    },
    door: {
      surface: 'wood.painted',
      tint:
        kind2 === 'firehouse'
          ? [168, 28, 24]
          : whole0.choose([
              [58, 42, 30],
              [36, 52, 44],
              [88, 40, 30],
              [40, 40, 42],
            ]),
      wear: 0.3,
    },
    group: whole0.chance(0.5) ? 3 : 4,
    order: whole0.choose(['ionic', 'corinthian', 'doric']),
    arched: whole0.chance(0.6),
    belt: +!!whole0.chance(0.7),
    crest: whole0.chance(0.7),
    pediments: whole0.chance(0.5),
    lettering: letteringOf(prev.name),
  };
  prev.own.civic = civic;
  prev.own.glazed = kind2 === 'school' ? 0.34 : 0.2;
  prev.trim = stone;
  prev.frame = civic.sash;
  prev.cornice = true;
  prev.fireEscape = kind2 === 'school' && prev.fireEscape;
  doLooks2(
    prev,
    kind2 === 'hall' && h > 4 ? 4 : h,
    Math.max(kind2 === 'firehouse' ? 4.9 : 4.2, Math.min(5.6, prev.levels[1] ?? 4.6)),
    kind2 === 'palazzo' || kind2 === 'hall' ? 1.3 : 1,
  );
}
function letteringOf(name) {
  return /ladder\D*\d/i.test(name) && !/engine\D*\d/i.test(name) ? 'HOOK & LADDER' : 'ENGINE COMPANY';
}
function frontCivic(out, side, out2) {
  const civic = out.own.civic;
  const count = side.length;
  const high = Math.max(0, side.high);
  const start = side.start;
  if (count < 2.2 || out.roof - start < 3) {
    out2.wall(0, count, start, out.roof, []);
    return;
  }
  const s = Math.max(1, Math.round(count / civic.bay));
  const width = count / s;
  const level = out.levels[1] ?? out.roof;
  const level2 = out.levels[out.levels.length - 1];
  const list = [];
  const f = Math.floor(s / 2);
  const main = side.main && !side.shops && out.foot < 1 && out.roof - high > 4.6;
  const g = side.hidden < 1;
  const glass = {
    room: 'hall',
    blinds: civic.kind === 'school' ? 0.4 : 0.15,
    lit: 0.3,
  };
  if (start < level - 0.5) {
    const list = [];
    for (let i = 0; i < s && g; i++) {
      const n = (i + 0.5) * width;
      const level2 = level - high;
      if (main && civic.kind === 'firehouse') {
        const w = Math.min(3.7, width * s * 0.62);
        if (s <= 3 ? i === 0 : i === f) {
          list.push({
            x: (s <= 3 ? count / 2 : n) - w / 2,
            y: high,
            w,
            h: Math.min(3.9, level2 - 0.7),
            fill: 'doors',
            head: count > 8 ? 'segment' : 'lintel',
            depth: 0.28,
            frame: civic.door,
            trim: civic.stone,
          });
        } else if (s > 3) {
          list.push({
            x: n - 0.6,
            y: high + 1.1,
            w: 1.2,
            h: level2 * 0.5,
            head: 'segment',
            frame: civic.sash,
            trim: civic.stone,
            glass,
          });
        }
        continue;
      }
      if (main && i === f) {
        list.push({
          x: n - 1.2,
          y: high,
          w: 2.4,
          h: Math.min(level2 - 0.6, 3.9),
          fill: 'doors',
          head: civic.kind === 'school' && civic.gothic ? 'segment' : 'arch',
          rise: 1,
          depth: 0.5,
          frame: civic.door,
          trim: civic.stone,
        });
        continue;
      }
      const high2 = Math.min(high, Math.max(0, side.pave(n)));
      const level3 = level2 > 2.9 ? level2 : level - high2;
      if (civic.kind === 'school') {
        const level4 = Math.max(level2, Math.min(4.7, level3)) - 1.8;
        const t = level4 < 1 && level3 > 1.35;
        const level5 = t ? Math.min(1.1, level3 - 0.7) : level4;
        doCivic(
          list,
          n,
          level - (t ? 0.35 : 0.75) - level5,
          Math.min(width - 1.5, civic.group * 1.15),
          level5,
          civic,
          glass,
          false,
        );
      } else {
        const w = Math.min(1.7, width * 0.46);
        const t = level3 < 2.9;
        const h = t ? Math.min(1.4, level3 - 0.7) : Math.max(level2, Math.min(4.5, level3)) - 1.6;
        if (h > 0.6) {
          list.push({
            x: n - w / 2,
            y: level - (t ? 0.35 : 0.7) - h,
            w,
            h,
            head: civic.arched ? 'arch' : 'keystone',
            fill: 'sash',
            panes: [2, 2],
            depth: 0.26,
            frame: civic.sash,
            trim: civic.stone,
            glass,
          });
        }
      }
    }
    const out3 = out2.use(civic.kind === 'firehouse' && count > 8 ? out.wall : civic.foot);
    out3.wall(0, count, start, level, list, {
      thick: 0.45,
    });
    if (civic.kind === 'palazzo' || civic.kind === 'hall') {
      clapboards(out3, 0.02, count - 0.02, high + 0.5, level - 0.25, list, {
        high: 0.46,
        out: 0.056,
      });
    }
    out2
      .upTo(1)
      ?.use(civic.stone)
      .box(count / 2, level - 0.16, 0.07, count, 0.3, 0.14, ['back']);
    if (main && out2.lod === 0) {
      drawCivic(civic, out2, side, list, high, level);
    }
  }
  const v = civic.kind === 'hall' && out.levels.length > 3 && g;
  for (let i = 1; i + 1 < out.levels.length; i++) {
    const level = out.levels[i];
    const level2 = out.levels[i + 1];
    const f = i + 2 === out.levels.length;
    const roof = f ? out.roof : level2;
    const level3 = level2 - level;
    const from = [];
    if (level2 < start + 1) {
      continue;
    }
    const g = side.hidden < level + 0.5;
    for (let i2 = 0; i2 < s && g; i2++) {
      const t = (i2 + 0.5) * width;
      if (civic.kind === 'school') {
        doCivic(
          from,
          t,
          level + 0.85,
          Math.min(width - 1.3, civic.group * 1.2),
          level3 - 1.35,
          civic,
          glass,
          f && civic.arched,
          level > 12 || (width < count / 8 && i > 1) ? [1, 1] : [2, 2],
        );
      } else {
        const w = Math.min(civic.kind === 'hall' ? 1.9 : 1.35, width * 0.44);
        const n = i === 1 && civic.kind !== 'firehouse';
        from.push({
          x: t - w / 2,
          y: level + (n ? 0.45 : 0.8),
          w,
          h: level3 - (n ? 1.25 : 1.45),
          head:
            civic.kind === 'firehouse'
              ? civic.arched
                ? 'arch'
                : 'keystone'
              : n
                ? civic.pediments
                  ? 'pediment'
                  : 'hood'
                : f && civic.arched
                  ? 'segment'
                  : 'lintel',
          fill: 'sash',
          panes: count > 45 || level > 14 ? [1, 1] : [2, civic.kind === 'hall' ? 2 : 1],
          depth: 0.24,
          frame: civic.sash,
          trim: civic.stone,
          glass,
        });
      }
    }
    drawKit(out2, 0, count, Math.max(level, start), roof, from);
    list.push(...from);
    if (civic.belt && out2.lod === 0 && i > 1 && (f || i === 2)) {
      out2.use(civic.stone).box(count / 2, level - 0.1, 0.05, count, 0.2, 0.1, ['back']);
    }
  }
  if (v) {
    const out = out2.use(civic.foot);
    for (let i = 0; i <= s; i++) {
      out.pilaster(
        Math.min(count - 0.5, Math.max(0.5, i * width)),
        level,
        level2 - 0.1,
        Math.min(0.95, width * 0.24),
        0.22,
        s > 12 ? 'plain' : civic.order,
      );
    }
  } else if (out2.lod < 2 && (civic.kind === 'palazzo' || (civic.kind === 'school' && civic.arched)) && count > 6) {
    quoins(out2.use(civic.stone), 0.01, level, level2 - 0.4, 1);
    quoins(out2.use(civic.stone), count - 0.01, level, level2 - 0.4, -1);
  }
  if (civic.kind === 'school' && side.main && civic.crest && count > 18) {
    drawCivic2(out, civic, out2, count, (f + 0.5) * width, width);
  }
  if (civic.kind === 'firehouse' && side.main && out2.lod === 0) {
    out2
      .use({
        surface: 'iron.painted',
        tint: [60, 60, 60],
      })
      .tube(
        [
          [count / 2, level + 0.5, 0.05],
          [count / 2, level + 2.7, 1.7],
        ],
        0.035,
      );
    out2.flag(count / 2 + 0.02, level + 2.5, 1.55, 1.5, 0.9, 'usa');
  }
  return list;
}
function doCivic(from, t, y, r, h, civic, glass, arched, panes = [2, 2]) {
  const l = Math.max(2, Math.round(r / 1.2));
  const u = r / l;
  if (!(h < 0.6)) {
    for (let i = 0; i < l; i++) {
      from.push({
        x: t - r / 2 + i * u + 0.07,
        y,
        w: u - 0.14,
        h,
        fill: 'sash',
        panes,
        head: arched ? 'segment' : 'lintel',
        depth: 0.2,
        frame: civic.sash,
        trim: civic.stone,
        glass,
      });
    }
  }
}
function drawCivic(civic, out, side, from, high, level) {
  const o = from.find((list) => list.fill === 'doors');
  const out2 = out.use(civic.stone);
  if (!o) {
    return;
  }
  const x = o.x + o.w / 2;
  const w = o.w / 2;
  if (civic.kind === 'firehouse') {
    out2.box(x, Math.min(level - 0.75, o.y + o.h + 0.32), 0.04, Math.min(side.length - 0.6, 4.6), 0.5, 0.08, ['back']);
    out.sign(x, Math.min(level - 0.75, o.y + o.h + 0.32) + 0.25, 0.09, 3.6, 0.3, {
      text: civic.lettering,
      letters: 'roman',
      ink: [70, 58, 40],
      board: null,
    });
    for (const e of [-1, 1]) {
      out.use('bronze').tube(
        [
          [x + e * (w + 0.35), high + 2.9, 0],
          [x + e * (w + 0.35), high + 3, 0.3],
        ],
        0.025,
      );
      out.lamp(x + e * (w + 0.35), high + 3.08, 0.3, 0.13, [255, 60, 40], 0.7);
    }
    return;
  }
  const y = Math.min(level + 0.1, o.y + o.h + 0.35);
  const d = civic.kind !== 'school' && side.setback > 2.5;
  for (const n of [-1, 1]) {
    if (d) {
      out2.box(x + n * (w + 0.42), high - 0.2, 0.3, 0.6, 0.5, 0.6, ['back', 'bottom']);
      out2.column(
        x + n * (w + 0.42),
        high + 0.3,
        0.32,
        y - high - 0.3,
        0.22,
        civic.order === 'corinthian' ? 'ionic' : civic.order,
      );
    } else {
      out2.pilaster(x + n * (w + 0.36), high, y, 0.5, 0.18, civic.kind === 'school' ? 'plain' : civic.order);
    }
    out.use('bronze').box(x + n * (w + 0.95), high + 2.3, 0.12, 0.16, 0.42, 0.2, ['back']);
    out.lamp(x + n * (w + 0.95), high + 2.24, 0.13, 0.06, [255, 226, 180], 0.5);
  }
  const width = o.w + (d ? 1.9 : 1.6);
  const depth = d ? 0.62 : 0.26;
  out2.box(x, y, depth / 2, width, 0.4, depth, ['back']);
  if (civic.kind === 'school' && civic.gothic) {
    out2.box(x, y + 0.4, depth / 2, width * 0.86, 0.7, depth * 0.8, ['back', 'bottom']);
    out2.box(x, y + 1.1, depth / 2, width * 0.4, 0.4, depth * 0.7, ['back', 'bottom']);
  } else {
    out2.pediment(x, y + 0.4, width + 0.2, width * 0.2, depth + 0.08, {
      round: civic.arched,
    });
  }
  out.use('stone.granite').steps(x, high, 0.02, o.w + 1, 2, 0.14, 0.32, {
    rail: false,
  });
}
function drawCivic2(out, civic, out2, count, x, count2) {
  const roof = out.roof;
  const width = Math.min(count2 * 1.5, count * 0.4);
  const out3 = out2.use(civic.stone);
  const out4 = out2.at(0, 0, 0);
  const list = (
    civic.gothic
      ? [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 0.9],
          [0.32, 1.1],
          [0.32, 1.7],
          [0.12, 2.3],
          [-0.12, 2.3],
          [-0.32, 1.7],
          [-0.32, 1.1],
          [-0.5, 0.9],
        ]
      : [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 0.35],
          [0, 2.2],
          [-0.5, 0.35],
        ]
  ).map(([e, t]) => [x + e * width, roof + t, 0.03]);
  out4.face(list);
  if (out2.lod !== 2) {
    out4.face(list.map((point) => [point[0], point[1], -0.35]).reverse());
    for (let i = 1; i < list.length; i++) {
      const point = list[i];
      const point2 = list[(i + 1) % list.length];
      if (i === list.length - 1) {
        break;
      }
      out3.face(
        [
          [point[0], point[1], 0.09],
          [point2[0], point2[1], 0.09],
          [point2[0], point2[1], -0.4],
          [point[0], point[1], -0.4],
        ].reverse(),
      );
    }
    if (out2.lod === 0) {
      out3.box(x, roof + 0.5, 0.06, 1.1, 0.9, 0.1, ['back']);
      out3.cornice(
        [
          [x - width / 2, 0.03],
          [x + width / 2, 0.03],
        ],
        roof + 0.02,
        'simple',
        0.18,
      );
    }
  }
}
function crownCivic(e, list, out) {
  const civic = e.own.civic;
  const level = e.levels[e.levels.length - 1];
  const out2 = out.use(civic.stone);
  if (civic.kind === 'palazzo' || civic.kind === 'hall') {
    const n = list.reduce(
      (sum, point, r) => (r ? sum + Math.hypot(point[0] - list[r - 1][0], point[1] - list[r - 1][1]) : 0),
      0,
    );
    out2.cornice(
      list,
      level + 0.1,
      n > 90 ? 'deep' : civic.kind === 'hall' || civic.arched ? 'modillion' : 'dentil',
      0.85,
    );
    if (e.roof - level > 0.9 && civic.pediments && n < 60) {
      out2.upTo(0)?.balustrade(list, e.roof, 0.9, 'stone');
    }
  } else if (civic.kind === 'firehouse') {
    out
      .use(civic.arched ? civic.stone : surfaceSpec('iron.painted', brighten([120, 104, 84], 1), 0.5))
      .cornice(list, e.roof - 0.75, 'bracketed', 0.75);
  } else {
    out2.cornice(list, level + 0.05, 'simple', 0.4);
    out2.cornice(list, e.roof - 0.02, 'coping', 0.14);
  }
}
