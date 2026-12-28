// @ts-nocheck
import { groundHeight } from '../street/ground-height.ts';
import { hashCell, kitOf5, kitOf7 } from './kit.ts';
import { makePromise } from './promise.ts';
import { courtDataList } from './court-data.ts';
import { y } from '../street/kerb-height.ts';

const listCourts = (e, t, n, r) => [
  [e, t],
  [n, t],
  [n, r],
  [e, r],
  [e, t],
];
const courtsList = [
  [
    [62, 98, 76],
    [124, 56, 46],
  ],
  [
    [58, 84, 112],
    [62, 98, 76],
  ],
  [
    [118, 54, 46],
    [58, 84, 112],
  ],
];
const makeCourts = (parse) => ({
  strokes: parse.strokes.map((stroke) => stroke.map(([e, t]) => [-t, e])),
  panes: parse.panes.map(({ at, rgb }) => ({
    at: [-at[1], at[0], -at[3], at[2]],
    rgb,
  })),
  things: parse.things.map((thing) => ({
    ...thing,
    a: -thing.b,
    b: thing.a,
    turn: thing.turn + Math.PI / 2,
  })),
});
const byKey = new Map();
function listCourts2(e, b, n, r, i) {
  const a = Math.max(6, Math.ceil((Math.abs(i - r) * n) / 0.7));
  return Array.from(
    {
      length: a + 1,
    },
    (_, index) => {
      const c = r + ((i - r) * index) / a;
      return [e + Math.cos(c) * n, b + Math.sin(c) * n];
    },
  );
}
function doCourts(parse, t, b, r, i, a) {
  const o = Math.min(14.3, r / 2 - 0.9);
  const s = Math.min(7.6, i / 2 - 0.6);
  const strokes = parse.strokes;
  const l = Math.min(5.8, o * 0.42);
  const u = Math.min(2.45, s * 0.4);
  strokes.push(
    listCourts(t - o, b - s, t + o, b + s),
    [
      [t, b - s],
      [t, b + s],
    ],
    listCourts2(t, b, 1.8, 0, Math.PI * 2),
  );
  if (a < 3) {
    const [rgb, rgb2] = courtsList[a];
    parse.panes.push({
      at: [t - o, b - s, t + o, b + s],
      rgb,
    });
    for (const r of [-1, 1]) {
      parse.panes.push({
        at: [t + r * o, b - u, t + r * (o - l), b + u],
        rgb: rgb2,
      });
    }
  }
  for (const r of [-1, 1]) {
    const i = t + r * o;
    const a = i - r * 1.6;
    strokes.push(
      [
        [i, b - u],
        [i - r * l, b - u],
        [i - r * l, b + u],
        [i, b + u],
      ],
      listCourts2(i - r * l, b, 1.8, Math.PI / 2 + (r > 0 ? 0 : Math.PI), Math.PI * 1.5 + (r > 0 ? 0 : Math.PI)),
    );
    const d = Math.min(6.7, s - 0.5);
    if (o > 9) {
      strokes.push([[i, b - d], ...listCourts2(a, b, d, Math.PI * 1.5, Math.PI * (r > 0 ? 0.5 : 2.5)), [i, b + d]]);
    }
    parse.things.push({
      prop: 'green.hoop',
      a: i + r * 0.15,
      b,
      turn: r > 0 ? Math.PI : 0,
    });
  }
}
function doCourts2(parse, a, b, r, i) {
  const a2 = 11.885;
  const o = 5.485;
  const s = 4.115;
  const c = 6.4;
  parse.panes.push(
    {
      at: [
        a - Math.min(16.884999999999998, r / 2),
        b - Math.min(8.485, i / 2),
        a + Math.min(16.884999999999998, r / 2),
        b + Math.min(8.485, i / 2),
      ],
      rgb: [66, 98, 74],
    },
    {
      at: [a - a2, b - o, a + a2, b + o],
      rgb: [60, 86, 116],
    },
  );
  parse.strokes.push(
    listCourts(a - a2, b - o, a + a2, b + o),
    [
      [a - a2, b - s],
      [a + a2, b - s],
    ],
    [
      [a - a2, b + s],
      [a + a2, b + s],
    ],
    [
      [a - c, b - s],
      [a - c, b + s],
    ],
    [
      [a + c, b - s],
      [a + c, b + s],
    ],
    [
      [a - c, b],
      [a + c, b],
    ],
  );
  parse.things.push({
    prop: 'green.net',
    a,
    b,
    turn: 0,
  });
}
function doCourts3(parse, t, n) {
  const r = t > 17;
  const i = r ? t : n;
  const a = r ? n : t;
  const o = Math.max(1, Math.min(8, Math.floor(i / 6.7)));
  const s = Math.min(10.36, a - 1.2);
  const list = [];
  const l = a > 20;
  const u = l ? [0] : [-a / 2 + 0.5];
  for (let i2 = 0; i2 < o; i2++) {
    const b = (i2 - (o - 1) / 2) * Math.min(i / o, 7.6);
    for (const b2 of u) {
      for (const e of l ? [1, -1] : [1]) {
        list.push(
          [
            [b2, b - 3.05],
            [b2 + e * s, b - 3.05],
            [b2 + e * s, b + 3.05],
            [b2, b + 3.05],
          ],
          [
            [b2 + e * Math.min(4.88, s * 0.5), b - 3.05],
            [b2 + e * Math.min(4.88, s * 0.5), b + 3.05],
          ],
        );
      }
      parse.things.push(
        r
          ? {
              prop: 'green.court',
              a: -b,
              b: b2,
              turn: Math.PI / 2,
            }
          : {
              prop: 'green.court',
              a: b2,
              b,
              turn: 0,
            },
      );
    }
  }
  parse.strokes.push(...list.map((list) => list.map(([e, t]) => (r ? [-t, e] : [e, t]))));
}
function doCourts4(parse, t, n) {
  const r = Math.SQRT1_2;
  const i = Math.min(t * 0.95, 95);
  const strokes = parse.strokes;
  const point = [n * r, n * r];
  for (const t of [1, -1]) {
    strokes.push(
      [
        [1.2 * r, t * 1.2 * r],
        [i * r, t * i * r],
      ],
      listCourts(-0.9, t * 0.38, 0.9, t * 1.6),
    );
    parse.panes.push({
      at: [point[0] - 0.25, t * point[1] - 0.25, point[0] + 0.25, t * point[1] + 0.25],
      rgb: [238, 238, 234],
    });
  }
  parse.panes.push(
    {
      at: [n * 2 * r - 0.25, -0.25, n * 2 * r + 0.25, 0.25],
      rgb: [238, 238, 234],
    },
    {
      at: [-0.22, -0.22, 0.22, 0.22],
      rgb: [240, 240, 236],
    },
    {
      at: [n * 0.66, -0.3, n * 0.66 + 0.15, 0.3],
      rgb: [238, 238, 234],
    },
  );
  parse.clay = {
    reach: n * 1.52,
    round: n * 0.66,
  };
  for (let t = -2; t <= 2; t++) {
    const turn = Math.PI + t * 0.42;
    parse.things.push({
      prop: 'green.chainTall',
      a: Math.cos(turn) * 6.2,
      b: Math.sin(turn) * 6.2,
      turn,
    });
  }
}
function doCourts5(parse) {
  parse.strokes.push(
    listCourts(-9, -4.5, 9, 4.5),
    [
      [0, -4.5],
      [0, 4.5],
    ],
    [
      [-3, -4.5],
      [-3, 4.5],
    ],
    [
      [3, -4.5],
      [3, 4.5],
    ],
  );
  parse.things.push({
    prop: 'green.net',
    a: 0,
    b: 0,
    turn: 0,
    scale: 0.8,
  });
}
function doCourts6(parse, t, n, r) {
  const i = t / 2 - 3;
  const a = n / 2 - 3;
  const strokes = parse.strokes;
  const s = r ? Math.min(16.5, i * 0.32) : i * 0.3;
  const c = Math.min(20.1, a * 0.62);
  const l = s / 3;
  const u = c * 0.455;
  strokes.push(
    listCourts(-i, -a, i, a),
    [
      [0, -a],
      [0, a],
    ],
    listCourts2(0, 0, r ? Math.min(9.15, a * 0.3) : 3, 0, Math.PI * 2),
  );
  for (const t of [-1, 1]) {
    strokes.push([
      [t * i, -c],
      [t * (i - s), -c],
      [t * (i - s), c],
      [t * i, c],
    ]);
    if (r) {
      strokes.push([
        [t * i, -u],
        [t * (i - l), -u],
        [t * (i - l), u],
        [t * i, u],
      ]);
    }
    parse.things.push({
      prop: 'green.goal',
      a: t * (i + 0.1),
      b: 0,
      turn: t > 0 ? Math.PI : 0,
      scale: r ? 1 : 0.62,
    });
  }
}
function courtsOf(e) {
  let parse = byKey.get(e);
  if (parse) {
    return parse;
  }
  const [n, r, i, , a, o] = e;
  const x0 = Math.round(r * 7);
  const c = Math.floor(hashCell(x0, Math.round(i * 7), 3) * 6);
  parse = {
    strokes: [],
    panes: [],
    things: [],
  };
  if (n === 'hoops') {
    doCourts(parse, 0, 0, a, o, c);
  } else if (n === 'tennis') {
    doCourts2(parse, 0, 0, a, o);
  } else if (n === 'football') {
    doCourts6(parse, a, o, true);
  } else if (n === 'small') {
    doCourts6(parse, a, o, false);
  } else if (n === 'wall') {
    doCourts3(parse, a, o);
  } else if (n === 'volley') {
    doCourts5(parse);
  } else if (n === 'diamond') {
    doCourts4(parse, a, o);
  } else if (n === 'rally') {
    const fn = (e, t) => [Math.max(1, Math.floor(e / 33)), Math.max(1, Math.floor(t / 15.2))];
    const [n, r] = fn(a, o);
    const [i, s] = fn(o, a);
    const c = i * s > n * r;
    const parse2 = {
      strokes: [],
      panes: [],
      things: [],
    };
    const u = c ? i : n;
    const d = c ? s : r;
    const f = (c ? o : a) / u;
    const p = (c ? a : o) / d;
    for (let i = 0; i < u; i++) {
      for (let i2 = 0; i2 < d; i2++) {
        doCourts2(parse2, (i - (u - 1) / 2) * f, (i2 - (d - 1) / 2) * p, f, p);
      }
    }
    parse = c ? makeCourts(parse2) : parse2;
  } else if (n === 'many') {
    const fn = (e, t) => [Math.max(0, Math.floor((e - 1) / 29)), Math.max(0, Math.floor((t - 1) / 16.5))];
    const [n, r] = fn(a, o);
    const [i, s] = fn(o, a);
    const l = i * s > n * r;
    const u = l ? i : n;
    const d = l ? s : r;
    const f = (l ? o : a) / (u || 1);
    const p = (l ? a : o) / (d || 1);
    const parse2 = l
      ? {
          strokes: [],
          panes: [],
          things: [],
        }
      : parse;
    for (let i = 0; i < Math.min(u, 4); i++) {
      for (let i2 = 0; i2 < Math.min(d, 6); i2++) {
        doCourts(parse2, (i - (u - 1) / 2) * f, (i2 - (d - 1) / 2) * p, Math.min(f, 30.5), Math.min(p, 17), c);
      }
    }
    if (l) {
      Object.assign(parse, makeCourts(parse2));
    }
  }
  byKey.set(e, parse);
  return parse;
}
export function doCourts7(tile, sheet, n) {
  if (sheet.lod === 2) {
    return;
  }
  const { x0, z0, size } = tile;
  const o = sheet.lod === 0;
  const list = kitOf5(x0, z0, x0 + size, z0 + size);
  let out = null;
  for (const l of courtDataList) {
    const [u, d, f, p, m, h] = l;
    const g = u === 'diamond' ? m + 8 : Math.hypot(m, h) / 2 + 2;
    if (d + g < x0 || d - g > x0 + size || f + g < z0 || f - g > z0 + size) {
      continue;
    }
    const cos = Math.cos(p);
    const sin = Math.sin(p);
    const y2 = u === 'football' || u === 'small' || u === 'diamond';
    const parse = courtsOf(l);
    const y3 = y + (y2 ? 0.022 : 0.004);
    const fn = (e, t) => [d + e * cos - t * sin, f + e * sin + t * cos];
    const fn2 = (x0_2, z0_2) =>
      x0_2 >= x0 && x0_2 < x0 + size && z0_2 >= z0 && z0_2 < z0 + size && !list.some((n) => kitOf7(n, x0_2, z0_2));
    out ??= sheet.pen('decal');
    const fn3 = (list, list2) => {
      const i = y2 ? groundHeight(tile.data, (list[0][0] + list[2][0]) / 2, (list[0][1] + list[2][1]) / 2) : -1;
      const y = y3 + (i >= 0 && makePromise(tile.data.t.areas.kind[i], tile.data.t.areas.surface[i]).turf ? n : 0);
      const o = list.map(([x, z], index) =>
        out.vertex(x, tile.ground(x, z) + y, z, 0, 1, 0, list2[index][0], list2[index][1]),
      );
      if (
        (list[1][0] - list[0][0]) * (list[2][1] - list[0][1]) - (list[1][1] - list[0][1]) * (list[2][0] - list[0][0]) >
        0
      ) {
        out.quad(o[0], o[3], o[2], o[1]);
      } else {
        out.quad(o[0], o[1], o[2], o[3]);
      }
    };
    if (parse.clay) {
      const { reach, round } = parse.clay;
      const n = o ? 1.5 : 4;
      const r = Math.ceil((reach * 1.25) / n);
      out.surface('paint.matt', 0.3).tint(150, 114, 84).shade(1).data(0, 0.94, 0, 0.4);
      const fn4 = (n) => {
        const reach2 = reach * 0.53;
        const cos = Math.cos(n);
        const sin = Math.sin(n);
        return reach2 * cos + Math.sqrt(Math.max(0, (round * 1.46) ** 2 - (reach2 * sin) ** 2));
      };
      for (let i = 0; i < 16; i++) {
        for (let i2 = 0; i2 < r; i2++) {
          const n = -0.86 + (i / 16) * 1.72;
          const a = -0.86 + ((i + 1) / 16) * 1.72;
          const o = i2 / r;
          const s = (i2 + 1) / r;
          const fn5 = (e, t) => fn(Math.cos(e) * fn4(e) * t - 1.5, Math.sin(e) * fn4(e) * t);
          const point = [fn5(n, o), fn5(n, s), fn5(a, s), fn5(a, o)];
          if (fn2((point[0][0] + point[2][0]) / 2, (point[0][1] + point[2][1]) / 2)) {
            fn3(point, [
              [0.3, 0.3],
              [0.7, 0.3],
              [0.7, 0.7],
              [0.3, 0.7],
            ]);
          }
        }
      }
    }
    for (const {
      at: [e, t, n, r],
      rgb,
    } of parse.panes) {
      const a = Math.max(1, Math.ceil(Math.abs(n - e) / 4));
      const o = Math.max(1, Math.ceil(Math.abs(r - t) / 4));
      out.surface('paint.matt', 0.35).tint(rgb[0], rgb[1], rgb[2]).shade(1).data(0, 0.86, 0, 0.4);
      for (let i = 0; i < a; i++) {
        for (let i2 = 0; i2 < o; i2++) {
          const point = [
            [i, i2],
            [i + 1, i2],
            [i + 1, i2 + 1],
            [i, i2 + 1],
          ].map(([i, s]) => fn(e + ((n - e) * i) / a, t + ((r - t) * s) / o));
          if (fn2((point[0][0] + point[2][0]) / 2, (point[0][1] + point[2][1]) / 2)) {
            fn3(point, [
              [0.3, 0.3],
              [0.7, 0.3],
              [0.7, 0.7],
              [0.3, 0.7],
            ]);
          }
        }
      }
    }
    const T = (y2 ? 0.1 : 0.05) * (o ? 1 : 2.4);
    out
      .surface('paint.matt', y2 ? 0.25 : 0.45)
      .tint(232, 232, 226)
      .shade(1)
      .data(0, o ? 0.92 : 0.5, 0, 0.5);
    for (const stroke of parse.strokes) {
      for (let i = 0; i + 1 < stroke.length; i++) {
        const [n, r] = stroke[i];
        const [i2, a] = stroke[i + 1];
        const distance = Math.hypot(i2 - n, a - r);
        const c = Math.max(1, Math.ceil(distance / (o ? 5 : 16)));
        const l = (-(a - r) / distance) * T;
        const u = ((i2 - n) / distance) * T;
        for (let i = 0; i < c; i++) {
          const fn4 = (e, t) => fn(n + (i2 - n) * e + l * t, r + (a - r) * e + u * t);
          const o = i / c;
          const s = (i + 1) / c;
          const [d, f] = fn4((o + s) / 2, 0);
          if (fn2(d, f)) {
            fn3(
              [fn4(o, -1), fn4(s, -1), fn4(s, 1), fn4(o, 1)],
              [
                [0.5, -0.5],
                [0.5, -0.5],
                [0.5, 1.5],
                [0.5, 1.5],
              ],
            );
          }
        }
      }
    }
    for (const thing of parse.things) {
      const [x, y2] = fn(thing.a, thing.b);
      if (
        !fn2(x, y2) ||
        (sheet.stand(thing.prop, x, tile.ground(x, y2) + y, y2, p + thing.turn + Math.PI / 2, thing.scale ?? 1), !o)
      ) {
        continue;
      }
      if (thing.prop === 'green.hoop') {
        sheet.wall(x, y2, x, y2, 0.12);
      }
      const a =
        thing.prop === 'green.court'
          ? 3.05
          : thing.prop === 'green.chainTall'
            ? 1.5
            : thing.prop === 'green.net'
              ? 6.4 * (thing.scale ?? 1)
              : 0;
      const s = -Math.sin(p + thing.turn) * a;
      const cos = Math.cos(p + thing.turn) * a;
      if (a) {
        sheet.wall(x - s, y2 - cos, x + s, y2 + cos, 0.1, thing.prop === 'green.net' ? 1 : 4);
      }
    }
  }
}
