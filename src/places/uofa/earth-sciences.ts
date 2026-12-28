// @ts-nocheck
import { campus, house, pane, roof } from './kit.ts';
import { run } from './facade.ts';

const brick = { surface: 'brick.brown', tint: [238, 172, 136], wear: 0.12 };
const stone = { surface: 'paint.matt', tint: [214, 206, 194], wear: 0.14 };
const reveal = { surface: 'paint.matt', tint: [112, 84, 70], wear: 0.15 };
const metal = { surface: 'steel.painted', tint: [40, 62, 100] };
const far = { surface: 'glass.dark', tint: [70, 118, 176] };
const blue = { room: 'office', tint: [34, 74, 136], mirror: 0.55, blinds: 0, lit: 0 };
const G = 69.8;
const TOP = 84.7;
const FOOT = 71.1;
const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

function mirror(wall, long) {
  wall.use(stone).wall(0, long, G, FOOT, []);
  if (wall.lod === 2) wall.use(far).wall(0, long, FOOT, TOP - 0.15, []);
  else {
    const n = Math.max(1, Math.round(long / 1.12));
    const m = 9;
    const [w, h] = [long / n, (TOP - 0.15 - FOOT) / m];
    const by = wall.lod === 0 ? 2 : 6;
    for (let i = 0; i < n; i += by) {
      const k = Math.min(by, n - i);
      for (let j = 0; j < m; j += 3)
        pane(wall, i * w, (i + k) * w, FOOT + j * h, FOOT + (j + 3) * h, 0, { n: k, m: 3, frame: metal, glass: blue });
    }
    if (wall.lod === 0) {
      for (let j = 1; j < m; j++) wall.use(metal).box(long / 2, FOOT + j * h - 0.03, 0.01, long, 0.035, 0.02, ['back']);
      for (let i = 1; i < n; i++)
        wall.use(metal).box(i * w, FOOT, 0.01, 0.03, TOP - 0.15 - FOOT, 0.02, ['back', 'top', 'bottom']);
    }
  }
  wall.use(stone).wall(0, long, TOP - 0.15, TOP + 0.1, []);
}

function gateway(out, x, z) {
  const [half, inner, spring, head] = [2.15, 1.45, 85.05, 87.2];
  const front = out.at(x, 0, z, Math.PI);
  const n = out.lod === 0 ? 16 : out.lod === 1 ? 10 : 6;
  const arc = (r, i) => [-r * Math.cos((Math.PI * i) / n), spring + r * Math.sin((Math.PI * i) / n)];
  const back = -3.4;
  const deep = -1.7;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [arc(half, i), arc(half, i + 1), arc(inner, i), arc(inner, i + 1)];
    front.use(stone).face([
      [...c, 0],
      [...d, 0],
      [...b, 0],
      [...a, 0],
    ]);
    front.use(stone).face([
      [...a, 0],
      [...b, 0],
      [...b, back],
      [...a, back],
    ]);
    front.use(reveal).face([
      [...d, 0],
      [...c, 0],
      [...c, deep],
      [...d, deep],
    ]);
    front.use(stone).face([
      [...b, back],
      [b[0], spring, back],
      [a[0], spring, back],
      [...a, back],
    ]);
  }
  for (const s of [-1, 1]) {
    front.use(stone).box((s * (half + inner)) / 2, G, back / 2, half - inner, spring - G, -back, ['bottom', 'top']);
    front.use(reveal).face(
      (s < 0
        ? [
            [-inner, 77.3, deep],
            [-inner, 77.3, -0.35],
            [-inner, spring, -0.35],
            [-inner, spring, deep],
          ]
        : [
            [inner, 77.3, -0.35],
            [inner, 77.3, deep],
            [inner, spring, deep],
            [inner, spring, -0.35],
          ]
      ).map(([p, q, r]) => [p - s * 0.01, q, r]),
    );
  }
  front.use(stone).box(0, 86.7, -0.1, 0.32, 0.75, 0.3);
  front.use(stone).box(0, 76.3, -1.1, inner * 2, 1, 1.6, []);
  front.use(stone).box(0, 74.9, -1.5, inner * 2, 1.4, 1.2, ['top']);
  front.use(stone).box(0, G, -0.9, half * 2 + 0.6, 1.35, 2.6, ['bottom']);
  const w = front.at(0, 0, deep);
  if (out.lod === 2) {
    w.use(far).face([
      [-inner, 77.3, 0],
      [inner, 77.3, 0],
      [inner, 86, 0],
      [-inner, 86, 0],
    ]);
    return w.use(far).wall(-inner, inner, 71.1, 74.9, []);
  }
  w.use(metal).face([
    [-inner, 77.3, -0.02],
    [inner, 77.3, -0.02],
    ...Array.from({ length: n + 1 }, (_, i) => arc(inner, n - i)).map(([p, q]) => [p, q, -0.02]),
  ]);
  for (const k of [0, 1]) {
    for (let j = 0; j < 4; j++)
      pane(w, -inner + k * inner + 0.03, k * inner - 0.03, 77.35 + j * 1.93, 77.29 + (j + 1) * 1.93, 0.01, {
        frame: metal,
        glass: blue,
      });
  }
  const top = Array.from({ length: n + 1 }, (_, i) => arc(inner - 0.06, i));
  w.use(far).face([...top].reverse().map(([p, q]) => [p, q, 0.01]));
  w.use(stone).wall(-inner, inner, 74.3, 74.95, []);
  pane(w, -inner, inner, 73.35, 74.3, 0, { n: 3, frame: metal, glass: { room: 'lobby', mirror: 0.3 } });
  const light = { surface: 'steel.painted', tint: [196, 196, 192] };
  w.use(light).wall(-inner, inner, 71.1, 73.35, [
    {
      x: -0.95,
      y: 71.16,
      w: 1.9,
      h: 2.1,
      fill: 'doors',
      frame: light,
      glass: { room: 'lobby', mirror: 0.25 },
      panes: [1, 5],
      sill: false,
    },
  ]);
}

export const earthSciences = campus({
  id: 'uofa-earth-sciences-building',
  name: 'Earth Sciences Building',
  at: [-2148.5, 1827],
  base: 70.5,
  radius: 68,
  height: 20,
  replaces: [227355],
  stop: [
    [
      [-2212.2, 1810],
      [-2201.9, 1810],
      [-2201.9, 1811.8],
      [-2165.7, 1811.8],
      [-2165.7, 1808.4],
      [-2131.4, 1808.4],
      [-2131.4, 1811.8],
      [-2084.9, 1811.8],
      [-2084.9, 1833],
      [-2131.7, 1833.2],
      [-2131.7, 1846.2],
      [-2151, 1846.2],
      [-2151, 1833.2],
      [-2212.2, 1833],
    ],
  ],
  build(out) {
    const plain = (wall, long) => wall.use(brick).wall(0, long, G, TOP + 0.1, []);
    run(out, [-2084.9, 1811.8], [-2131.4, 1811.8], mirror);
    run(out, [-2135.7, 1809.5], [-2143.4, 1809.5], mirror);
    run(out, [-2143.4, 1810.6], [-2153.8, 1810.6], mirror);
    run(out, [-2153.8, 1809.5], [-2161.4, 1809.5], mirror);
    run(out, [-2165.7, 1811.8], [-2201.9, 1811.8], mirror);
    run(out, [-2201.9, 1810], [-2212.2, 1810], plain);
    run(out, [-2201.9, 1811.8], [-2201.9, 1810], plain);
    for (const x of [-2143.8, -2153.4]) out.use(brick).box(x, G, 1810, 0.8, TOP + 0.1 - G, 1.9, ['bottom']);
    for (const x of [-2133.55, -2163.55]) gateway(out, x, 1808.3);
    run(out, [-2212.2, 1810], [-2212.2, 1833.1], plain);
    run(out, [-2212.2, 1833.1], [-2084.9, 1833.1], plain);
    run(out, [-2084.9, 1833.1], [-2084.9, 1811.8], plain);
    out.use(brick);
    house(out, box(-2151, -2131.7, 1833, 1846.2), G, 86.25);
    roof(
      out,
      [
        [-2212.2, 1810],
        [-2201.9, 1810],
        [-2201.9, 1811.8],
        [-2084.9, 1811.8],
        [-2084.9, 1833.1],
        [-2212.2, 1833.1],
      ],
      TOP,
      { parapet: 0 },
    );
    roof(out, box(-2161.4, -2135.7, 1809.6, 1811.8), TOP, { parapet: 0 });
    out.use({ surface: 'panel.metal', tint: [206, 200, 190], wear: 0.15 });
    house(out, box(-2171.5, -2141.4, 1818.6, 1827.6), TOP, 88.95);
    house(out, box(-2141.4, -2123.2, 1818.6, 1827.6), TOP, 88.5);
  },
});
