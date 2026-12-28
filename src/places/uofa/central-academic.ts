// @ts-nocheck
import { campus, house, pane, roof } from './kit.ts';
import { run } from './facade.ts';

const white = { surface: 'paint.matt', tint: [224, 222, 214], wear: 0.14 };
const rough = { surface: 'panel.stone', tint: [158, 150, 138], wear: 0.1 };
const cast = { surface: 'paint.matt', tint: [168, 162, 150], wear: 0.3 };
const metal = { surface: 'steel.painted', tint: [70, 66, 62] };
const far = { surface: 'glass.dark', tint: [96, 110, 124] };
const glass = { room: 'office', tint: [40, 54, 70], mirror: 0.35, blinds: 0, lit: 0 };
const hall = { room: 'lobby', tint: [40, 46, 50], mirror: 0.2, blinds: 0, lit: 0.2 };
const G = 69.2;
const FLOOR = 75;
const TOP = 98.5;
const [W, E, N, S] = [-2250.9, -2213.8, 1972.2, 2028.8];
const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const rows = [0, 1, 2, 3, 4].map((i) => [95.25 - i * 3.47, 97.35 - i * 3.47]);
const [LOW, HIGH] = [79.1, 80.9];
const DEEP = 0.32;

function side(wall, long, bays, panes, door = -1) {
  const back = wall.at(0, 0, -DEEP);
  const step = (long - 0.75) / bays;
  back.use(cast).wall(0, long, G, FLOOR, []);
  back.use(rough).wall(0, long, FLOOR, TOP, []);
  for (let i = 0; i < bays; i++) {
    const [a, b] = [0.75 + i * step, (i + 1) * step];
    for (const [y0, y1] of [...rows, [FLOOR, LOW]]) {
      if (wall.lod === 2) {
        back.at(0, 0, 0.05).use(far).wall(a, b, y0, y1, []);
        continue;
      }
      const ground = y0 === FLOOR;
      for (let k = 0; k < panes; k++)
        pane(back, a + ((b - a) * k) / panes, a + ((b - a) * (k + 1)) / panes, y0, y1, 0.03, {
          frame: metal,
          glass: ground ? hall : glass,
        });
      if (wall.lod === 0)
        for (let k = 0; k <= panes; k++)
          back.use(metal).box(a + ((b - a) * k) / panes, y0, 0.05, 0.07, y1 - y0, 0.08, ['back', 'top', 'bottom']);
      if (wall.lod === 0 && !ground) back.use(white).box((a + b) / 2, y0 - 0.12, 0.09, b - a, 0.12, 0.18, ['back']);
    }
    if (i === door && wall.lod < 2) {
      const mid = (a + b) / 2;
      back
        .at(0, 0, 0.1)
        .use(metal)
        .wall(
          mid - 2.1,
          mid + 2.1,
          FLOOR,
          77.9,
          [0, 1].map((k) => ({
            x: mid - 2 + k * 2.05,
            y: FLOOR + 0.05,
            w: 1.95,
            h: 2.4,
            fill: 'doors',
            frame: metal,
            glass: hall,
            panes: [1, 1],
            sill: false,
          })),
        );
    }
  }
  const frame = wall.at(0, 0, -DEEP / 2).use(white);
  for (let i = 0; i <= bays; i++) frame.box(0.375 + i * step, G, 0, 0.75, TOP - G, DEEP, ['back', 'bottom']);
  frame.box(long / 2, 97.4, 0, long, TOP - 97.4, DEEP, ['back']);
  frame.box(long / 2, LOW, 0, long, HIGH - LOW, DEEP, ['back']);
}

const [LW, LE, LS] = [-2238.1, -2221.5, 2050.8];
const GAP = 2039;
const SOFFIT = 73.75;
const ribbed = { surface: 'concrete.precast', tint: [186, 172, 142], wear: 0.55 };
const wire = { surface: 'steel.galvanised', tint: [150, 154, 156] };
const paving = { surface: 'ground.concrete', tint: [206, 200, 190], wear: 0.5 };

function link(out) {
  const [w, e, n, s] = [LW, LE, S, LS];
  for (const [a, b, doors] of [
    [[w, n], [w, s], true],
    [[e, s], [e, n], false],
  ])
    run(out, a, b, (wall, long) => {
      wall.use(cast).wall(0, long, 78.35, 80.1, []);
      const back = wall.at(0, 0, -0.45);
      const [x0, x1] = doors ? [GAP - n, long] : [0, s - GAP];
      back.use(cast).wall(x0, x1, G, FLOOR, []);
      wall.use(cast).wall(doors ? 0 : x1, doors ? x0 : long, SOFFIT, FLOOR, []);
      if (wall.lod === 2) return back.use(far).wall(0, long, FLOOR, 78.35, []);
      const bays = 4;
      for (let i = 0; i < bays; i++) {
        const [x0, x1] = [(long * i) / bays + 0.2, (long * (i + 1)) / bays - 0.2];
        const entrance = doors && i === 2;
        const n2 = 4;
        for (let k = 0; k < n2; k++) {
          const [p, q] = [x0 + ((x1 - x0) * k) / n2, x0 + ((x1 - x0) * (k + 1)) / n2];
          if (entrance) pane(back, p, q, 77.35, 78.35, 0, { frame: metal, glass: hall });
          else pane(back, p, q, FLOOR, 78.35, 0, { frame: metal, glass: hall });
        }
        if (entrance) {
          back.use(metal).wall(
            x0,
            x1,
            FLOOR,
            77.35,
            [0, 1].map((k) => ({
              x: x0 + 0.35 + k * 2.2,
              y: FLOOR + 0.05,
              w: 2,
              h: 2.15,
              fill: 'doors',
              frame: { surface: 'steel.painted', tint: [170, 170, 168] },
              glass: hall,
              panes: [1, 1],
              sill: false,
            })),
          );
          for (let k = 0; k < 3; k++)
            wall
              .use(paving)
              .box((x0 + x1) / 2, 73, 0.9 + k * 0.2, x1 - x0, 2 - k * 0.17, 1.8 + k * 0.4, ['back', 'bottom']);
        }
      }
      for (let i = 0; i <= bays; i++) {
        const open = doors ? (long * i) / bays < x0 - 0.3 : (long * i) / bays > x1 + 0.3;
        const y = open ? SOFFIT : G;
        wall.use(cast).box((long * i) / bays, y, -0.25, 0.42, 78.4 - y, 0.5, ['bottom', 'top']);
      }
      wall.use(cast).face([
        [0, 78.35, -0.45],
        [long, 78.35, -0.45],
        [long, 78.35, 0],
        [0, 78.35, 0],
      ]);
    });
  roof(out.at(0, 0, 0), box(w, e, n, s), 79.8, { parapet: 0.3 });
  out.use(cast).face([
    [w, SOFFIT, n],
    [e, SOFFIT, n],
    [e, SOFFIT, GAP],
    [w, SOFFIT, GAP],
  ]);
}

function passage(out, ground) {
  const lod = out.lod;
  const [x0, x1] = [-2252, -2206.5];
  const n = lod === 2 ? 4 : 12;
  const xs = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
  const level = (x) => ground(x, 2037.2) + 0.05;
  const top = (x) => Math.max(ground(x, GAP + 2.2), level(x)) + 0.75;
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const y = (x, z) => (z < 2036 ? level(x) : Math.max(level(x), ground(x, z) + 0.05));
    const zs = lod === 2 ? [2035.6, 2038.7] : [2035.6, 2036.6, 2037.3, 2038, 2038.7];
    for (let k = 1; k < zs.length; k++)
      out.use(paving).face([
        [a, y(a, zs[k]), zs[k]],
        [b, y(b, zs[k]), zs[k]],
        [b, y(b, zs[k - 1]), zs[k - 1]],
        [a, y(a, zs[k - 1]), zs[k - 1]],
      ]);
    out.use(paving).face(
      [
        [a, level(a) - 1.2, 2035.6],
        [a, level(a), 2035.6],
        [b, level(b), 2035.6],
        [b, level(b) - 1.2, 2035.6],
      ].reverse(),
    );
    const under = a > LW - 1 && b < LE + 1;
    const [ya, yb] = under ? [SOFFIT, SOFFIT] : [top(a), top(b)];
    out.use(ribbed).face(
      [
        [a, level(a) - 0.3, 2038.7],
        [b, level(b) - 0.3, 2038.7],
        [b, yb, 2038.7],
        [a, ya, 2038.7],
      ].reverse(),
    );
    if (under) continue;
    out.use(cast).face([
      [a, ya, GAP],
      [b, yb, GAP],
      [b, yb, 2038.7],
      [a, ya, 2038.7],
    ]);
    out.use(ribbed).face([
      [a, ya - 1.6, GAP],
      [b, yb - 1.6, GAP],
      [b, yb, GAP],
      [a, ya, GAP],
    ]);
  }
  if (lod === 2) return;
  if (lod === 0)
    for (let x = x0 + 0.3; x < x1; x += 0.6) {
      const y = level(x) - 0.2;
      const head = x > LW - 1 && x < LE + 1 ? SOFFIT : top(x) - 0.05;
      out.use(ribbed).box(x, y, 2038.66, 0.22, head - y, 0.1, ['back', 'bottom', 'top']);
    }
  for (let i = 0; i < n; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    const at = (x, up) => [x, level(x) + up, 2035.65];
    out.use(wire).tube([at(a, 0), at(a, 1.15)], 0.035, 4);
    for (const up of lod ? [1.15] : [1.15, 0.95, 0.75, 0.55, 0.35, 0.15])
      out.use(wire).tube([at(a, up), at(b, up)], up > 1.1 ? 0.025 : 0.007, 3);
  }
}

export const centralAcademic = campus({
  id: 'uofa-central-academic-building',
  name: 'Central Academic Building',
  at: [-2232, 2008],
  base: 70,
  radius: 48,
  height: 37,
  replaces: [88930],
  stop: [box(W, E, N, S), box(LW, LE, GAP, LS), box(-2252, LW, 2038.7, GAP), box(LE, -2206.5, 2038.7, GAP)],
  build(out, lod, base, ground) {
    run(out, [W, N], [W, S], (wall, long) => side(wall, long, 9, 4, 1));
    run(out, [W, S], [E, S], (wall, long) => side(wall, long, 3, 8));
    run(out, [E, S], [E, N], (wall, long) => side(wall, long, 9, 4));
    run(out, [E, N], [W, N], (wall, long) => side(wall, long, 3, 8));
    out.use(white);
    roof(out, box(W, E, N, S), 98.3, { parapet: 0.2 });
    house(out, box(-2237.4, -2225, 1985.6, 1991.4), 98.3, 99.8);
    house(out, box(-2236.8, -2225, 2009.2, 2013.9), 98.3, 99.75);
    house(out, box(-2236.8, -2225, 2013.9, 2022), 98.3, 105.2);
    link(out);
    passage(out, ground);
  },
});
