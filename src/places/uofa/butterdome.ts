// @ts-nocheck
import { campus } from './kit.ts';

const yellow = { surface: 'paint.gloss', tint: [238, 184, 6], wear: 0.15, gloss: 0.5 };
const seam = { surface: 'paint.matt', tint: [120, 88, 10], wear: 0.3 };
const concrete = { surface: 'concrete', tint: [176, 170, 156], wear: 0.6 };
const foot = 74.4;

const ring = [
  [-2498.82, 2312.19],
  [-2498.78, 2391.76],
  [-2486.35, 2391.91],
  [-2486.46, 2393.48],
  [-2389.33, 2392.71],
  [-2389.32, 2375.86],
  [-2390.77, 2376],
  [-2390.91, 2354.33],
  [-2376.44, 2354.36],
  [-2376.99, 2312.3],
];

function section(top, r, deep) {
  const list = [[0, foot]];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    list.push([r * (Math.cos(a) - 1), top - r + r * Math.sin(a)]);
  }
  list.push([-deep, top]);
  return list;
}

function side(out, a, b, steps, top, r, { ends = true } = {}) {
  const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
  const shape = section(top, r, r);
  const cheek = (x, front, back, way) => {
    for (let i = 0; i + 1 < shape.length; i++) {
      const [d, y] = shape[i];
      const [d2, y2] = shape[i + 1];
      if (y2 - y < 0.001) continue;
      const quad = [
        [x, y, front + d],
        [x, y, back ?? -r - 2],
        [x, y2, back ?? -r - 2],
        [x, y2, front + d2],
      ];
      if (back !== undefined) {
        quad[1][2] = back + d;
        quad[2][2] = back + d2;
      }
      wall.use(yellow).face(way > 0 ? quad : quad.reverse());
    }
  };
  steps.forEach(([x0, x1, z], i) => {
    const own = [...shape.slice(0, -1), [-r - 2 - z, top]];
    wall.use(yellow).sweep(
      [
        [x0, z],
        [x1, z],
      ],
      0,
      own,
    );
    const next = steps[i + 1]?.[2];
    if (next !== undefined && next !== z) cheek(x1, Math.max(z, next), Math.min(z, next), z > next ? 1 : -1);
    if (ends && i === 0) cheek(x0, z, undefined, -1);
    if (ends && i === steps.length - 1) cheek(x1, z, undefined, 1);
    if (wall.lod > 0) return;
    const ink = wall.use(seam);
    const n = Math.max(1, Math.round((x1 - x0) / 1.7));
    for (let k = 0; k <= n; k++) {
      const x = x0 + ((x1 - x0) * k) / n;
      for (let j = 0; j + 2 < shape.length; j++) {
        const [d, y] = shape[j];
        const [d2, y2] = shape[j + 1];
        const f = z + 0.012;
        ink.face([
          [x - 0.016, y, f + d],
          [x + 0.016, y, f + d],
          [x + 0.016, y2, f + d2],
          [x - 0.016, y2, f + d2],
        ]);
      }
    }
    const rows = Math.round((top - r - foot) / 1.35);
    for (let k = 1; k <= rows; k++) {
      const y = foot + ((top - r - foot) * k) / rows;
      ink.face([
        [x0, y - 0.016, z + 0.012],
        [x1, y - 0.016, z + 0.012],
        [x1, y + 0.016, z + 0.012],
        [x0, y + 0.016, z + 0.012],
      ]);
    }
    for (const j of [2, 4, 6]) {
      const [d, y] = shape[j + 1];
      ink.face([
        [x0, y - 0.016, z + d + 0.02],
        [x1, y - 0.016, z + d + 0.02],
        [x1, y + 0.016, z + d + 0.01],
        [x0, y + 0.016, z + d + 0.01],
      ]);
    }
  });
  return wall;
}

function ribs(length, spans, forward) {
  const steps = [];
  let x = 0;
  for (const [from, to] of spans) {
    if (from > x + 0.01) steps.push([x, from, 0]);
    steps.push([from, to, forward]);
    x = to;
  }
  if (x < length - 0.01) steps.push([x, length, 0]);
  return steps;
}

function ledge(wall, x0, x1, z, glazed) {
  const r = 1.7;
  const y = foot + 1.5;
  wall.use(yellow).sweep(
    [
      [x0, z + r - 0.1],
      [x1, z + r - 0.1],
    ],
    0,
    [
      [0, foot],
      [0, y],
    ],
  );
  const arc = Array.from({ length: 7 }, (_, i) => [
    r * Math.cos((i * Math.PI) / 12) - 0.1,
    y + r * Math.sin((i * Math.PI) / 12),
  ]);
  wall.use(glazed ? { surface: 'glass.dark', tint: [150, 140, 96] } : yellow).sweep(
    [
      [x0, z],
      [x1, z],
    ],
    0,
    arc,
  );
  for (const [x, way] of [
    [x0, -1],
    [x1, 1],
  ]) {
    const cap = [
      [x, foot, z + r - 0.1],
      [x, foot, z],
      [x, y + r, z],
      ...[...arc].reverse().map(([d, h]) => [x, h, z + d]),
    ];
    wall.use(yellow).face(way > 0 ? cap : cap.reverse());
  }
  if (!glazed || wall.lod > 0) return;
  const n = Math.round((x1 - x0) / 1.5);
  for (let i = 0; i <= n; i++)
    wall.use('steel.galvanised').tube(
      arc.map(([d, h]) => [x0 + ((x1 - x0) * i) / n, h, z + d]),
      0.035,
      4,
    );
}

export const butterdome = campus({
  id: 'uofa-butterdome',
  name: 'Universiade Pavilion (Butterdome)',
  at: [-2440, 2352],
  base: 70.8,
  radius: 80,
  height: 23,
  replaces: [88915],
  stop: [ring],
  build(out, lod) {
    const south = [
      [0, 6.3],
      [19.3, 24.6],
      [39.5, 44.8],
      [59.8, 65.1],
      [78.7, 84],
    ];
    const front = side(out, [-2486.4, 2392.1], [-2402.4, 2392.1], ribs(84, south, 1.35), 92.5, 5);
    const slots = [
      [0, 20.8],
      [23.3, 39.8],
      [42.2, 58.7],
      [61.3, 84],
    ];
    side(out, [-2402.4, 2311.9], [-2486.4, 2311.9], ribs(84, slots, 0.9), 92.5, 6);
    out.use('roof.gravel').face([
      [-2486.4, 92.48, 2388],
      [-2402.4, 92.48, 2388],
      [-2402.4, 92.48, 2317],
      [-2486.4, 92.48, 2317],
    ]);
    const west = [
      [13.8, 22.2],
      [65.6, 70.8],
    ];
    side(out, [-2497.6, 2312.2], [-2497.6, 2391.8], ribs(79.6, west, 1.2), 88.4, 3);
    side(out, [-2497.6, 2391.8], [-2486.4, 2391.8], [[0, 11.2, 0]], 88.4, 3);
    side(out, [-2486.4, 2312.3], [-2497.6, 2312.3], [[0, 11.2, 0]], 88.4, 3);
    const low = side(out, [-2402.4, 2392.2], [-2389.3, 2392.2], [[0, 13.1, 0]], 88.4, 3);
    side(out, [-2389.3, 2392.2], [-2389.3, 2376], [[0, 16.2, 0]], 88.4, 3);
    side(out, [-2390.8, 2376], [-2390.8, 2354.3], [[0, 21.7, 0]], 88.4, 3);
    side(out, [-2390.8, 2354.3], [-2376.4, 2354.3], [[0, 14.4, 0]], 88.4, 3);
    side(out, [-2376.4, 2354.3], [-2376.8, 2312.3], [[0, 42, 0]], 88.4, 3);
    side(out, [-2376.8, 2312.3], [-2402.4, 2312.3], [[0, 25.6, 0]], 88.4, 3);
    const cover = out.use('roof.gravel');
    cover.face([
      [-2494.7, 88.38, 2389],
      [-2486.4, 88.38, 2389],
      [-2486.4, 88.38, 2315],
      [-2494.7, 88.38, 2315],
    ]);
    cover.face([
      [-2402.4, 88.38, 2389.4],
      [-2392, 88.38, 2389.4],
      [-2392, 88.38, 2315],
      [-2402.4, 88.38, 2315],
    ]);
    cover.face([
      [-2392, 88.38, 2351.4],
      [-2379.6, 88.38, 2351.4],
      [-2379.6, 88.38, 2315],
      [-2392, 88.38, 2315],
    ]);
    [
      [6.3, 19.3],
      [24.6, 39.5],
      [44.8, 59.8],
      [65.1, 78.7],
    ].forEach(([a, b]) => ledge(front, a, b, 0, false));
    ledge(low, 0, 13.1, 0, true);
    out.use(concrete).prism(
      ring.map(([x, z]) => [x + (x > -2440 ? 0.15 : -0.15), z + (z > 2350 ? 0.35 : -0.15)]),
      69.5,
      foot,
      { top: concrete },
    );
  },
});
