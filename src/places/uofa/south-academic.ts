// @ts-nocheck
import { campus, house, pane, roof } from './kit.ts';
import { run } from './facade.ts';

const brick = { surface: 'brick.red', tint: [232, 196, 188], wear: 0.12 };
const stone = { surface: 'paint.matt', tint: [214, 206, 190], wear: 0.12 };
const cream = { surface: 'paint.matt', tint: [226, 220, 204], wear: 0.14 };
const pier = { surface: 'paint.matt', tint: [150, 166, 170], wear: 0.14 };
const white = { surface: 'paint.matt', tint: [226, 226, 218], wear: 0.1 };
const far = { surface: 'glass.dark', tint: [130, 146, 146] };
const glass = { room: 'office', blinds: 0.5, mirror: 0.12 };
const box = (x0, x1, z0, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
const G = 71.6;
const TOP = 88.05;
const rows = [
  [75.55, 77.05],
  [79.05, 81.45],
  [83.4, 85.85],
];

function wing(wall, long, wins, door) {
  const list = rows.flatMap(([y0, y1]) =>
    wins.map(([x, w, n]) => ({
      x: x - w / 2,
      y: y0,
      w,
      h: y1 - y0,
      fill: 'fixed',
      panes: [n, 2],
      sill: false,
      depth: 0.16,
      frame: white,
      glass,
    })),
  );
  if (wall.lod === 2) {
    wall.use(brick).wall(0, long, G, TOP, []);
    for (const h of list)
      wall
        .at(0, 0, 0.05)
        .use(far)
        .wall(h.x, h.x + h.w, h.y, h.y + h.h, []);
    if (door)
      wall
        .at(0, 0, 0.05)
        .use(far)
        .wall(door - 1.5, door + 1.5, 80.5, 86, []);
    return;
  }
  const hole = door ? [{ x: door - 1.5, y: 75.5, w: 3, h: 3.6, fill: 'none', depth: 0.4, sill: false }] : [];
  wall.use(brick).wall(0, long, G, TOP, [...list, ...hole]);
  const parts = door
    ? [
        [0, door - 2.1],
        [door + 2.1, long],
      ]
    : [[0, long]];
  for (const [a, b] of parts) {
    for (const y of [78.8, 81.5, 83.15]) wall.use(stone).box((a + b) / 2, y, 0.05, b - a, 0.22, 0.1, ['back']);
    wall.use(stone).box((a + b) / 2, TOP - 0.25, 0.05, b - a, 0.3, 0.12, ['back']);
  }
  if (!door) return;
  const s = wall.at(0, 0, 0.12);
  s.use(stone).wall(door - 2.05, door + 2.05, 79.5, TOP + 0.1, []);
  for (const e of [-2.05, 2.05]) wall.use(stone).box(door + e, 79.5, 0.05, 0.12, TOP - 79.4, 0.14, ['back']);
  const [x0, x1, y0, y1] = [door - 1.5, door + 1.5, 80.5, 86];
  s.use(white).box(door, y0 - 0.1, 0.03, x1 - x0 + 0.2, y1 - y0 + 0.2, 0.06, ['back']);
  for (let j = 0; j < 4; j++) {
    const h = (y1 - y0) / 4;
    let x = x0;
    for (const w of [0.45, 0.88, 0.88, 0.45]) {
      pane(s, x + 0.06, x + w + 0.05, y0 + j * h + 0.06, y0 + (j + 1) * h - 0.06, 0.08, {
        frame: white,
        glass: { room: 'lobby', mirror: 0.2 },
      });
      x += w + 0.11;
    }
  }
  wall.use(stone).box(door, 79.15, 0.9, 7, 0.28, 1.8, ['back']);
  wall
    .at(0, 0, -0.2)
    .use(white)
    .wall(door - 1.5, door + 1.5, 75.5, 79.15, [
      {
        x: door - 0.98,
        y: 75.55,
        w: 1.96,
        h: 2.35,
        fill: 'doors',
        frame: white,
        glass: { room: 'lobby' },
        panes: [1, 2],
        sill: false,
      },
      ...[-1.48, 1.03].map((x) => ({
        x: door + x,
        y: 75.6,
        w: 0.45,
        h: 2.3,
        fill: 'fixed',
        panes: [1, 2],
        sill: false,
        frame: white,
        glass: { room: 'lobby' },
      })),
      {
        x: door - 1.45,
        y: 78.02,
        w: 2.9,
        h: 1,
        fill: 'fixed',
        panes: [3, 1],
        sill: false,
        frame: white,
        glass: { room: 'lobby' },
      },
    ]);
  for (let i = 0; i < 4; i++)
    wall.use(stone).box(door, G, 1.1 + i * 0.17, 3.6, 75.5 - i * 0.17 - G, 2.2 + i * 0.34, ['back', 'bottom']);
  for (const e of [-2.3, 2.3]) wall.use(stone).box(door + e, G, 1.4, 0.45, 76.15 - G, 2.8, ['back', 'bottom']);
}

function panels(wall, long, y0 = G) {
  wall.use(cream).wall(0, long, y0, 92.45, []);
  wall
    .at(0, 0, 0.14)
    .use(brick)
    .wall(-0.14, long + 0.14, 92.45, 95.1, []);
  wall.use(white).box(long / 2, 92.35, 0.09, long, 0.16, 0.2, ['back']);
  const n = Math.max(1, Math.round(long / 4.49));
  const g = long / n;
  const m = (g - 0.55) / 3;
  const rowsUp = [92.3, 88.4, 84.5, 80.6, 76.7].filter((y) => y - 1.9 > y0);
  if (wall.lod === 2) {
    for (const y of rowsUp)
      wall
        .at(0, 0, 0.04)
        .use(far)
        .wall(0.6, long - 0.2, y - 1.75, y - 0.5, []);
    return;
  }
  for (let i = 0; i < n; i++) {
    wall.use(pier).box(i * g + 0.275, y0, 0.05, 0.55, 92.4 - y0, 0.12, ['back', 'bottom', 'top']);
    for (let k = 0; k < 3; k++) {
      const x = i * g + 0.55 + k * m;
      if (wall.lod === 0 && k) wall.use(cream).box(x, y0, 0.05, 0.16, 92.4 - y0, 0.12, ['back', 'bottom', 'top']);
      for (const y of rowsUp) {
        pane(wall, x + 0.24, x + m - 0.2, y - 1.3, y - 0.05, 0.03, { frame: white, glass });
        pane(wall, x + 0.24, x + m - 0.2, y - 1.8, y - 1.36, 0.03, { frame: white, glass });
      }
    }
  }
}

export const southAcademic = campus({
  id: 'uofa-south-academic-building',
  name: 'South Academic Building',
  at: [-2215, 2103],
  base: 73,
  radius: 66,
  height: 30,
  replaces: [227346],
  stop: [
    [
      [-2240.3, 2050.8],
      [-2177.7, 2050.8],
      [-2177.7, 2072.6],
      [-2217.8, 2072.6],
      [-2217.8, 2141.2],
      [-2192.8, 2141.2],
      [-2192.8, 2153.3],
      [-2217.7, 2153.3],
      [-2217.7, 2156.2],
      [-2240.2, 2156.2],
      [-2242.2, 2087.1],
      [-2242.2, 2072.7],
      [-2240.3, 2072.7],
    ],
  ],
  build(out) {
    const even = (from, to) => {
      const n = Math.floor((to - from) / 3.9);
      return Array.from({ length: n }, (_, i) => [from + ((to - from) * (i + 0.5)) / n, 3.1, 3]);
    };
    const door = 2121 - 2087.1;
    const right = [
      [5.4, 2.6, 2],
      [9.1, 3.2, 3],
      [13, 3.2, 3],
      [16.9, 3.2, 3],
      [20.8, 3.2, 3],
      [24.7, 3.2, 3],
      [28.6, 3.2, 3],
      [32.5, 3.2, 3],
    ];
    const left = [
      [-5.4, 2.6, 2],
      [-11, 3, 3],
      [-15.8, 4.2, 3],
      [-20.4, 2, 1],
      [-24.6, 3.2, 3],
      [-28.6, 3.2, 3],
    ];
    run(out, [-2240.2, 2087.1], [-2240.2, 2156.2], (wall, long) =>
      wing(
        wall,
        long,
        [...left, ...right].map(([x, w, n]) => [door + x, w, n]),
        door,
      ),
    );
    run(out, [-2240.2, 2156.2], [-2217.75, 2156.2], (wall, long) => wing(wall, long, even(1, long - 1)));
    run(out, [-2217.75, 2156.2], [-2217.75, 2072.6], (wall, long) => wing(wall, long, even(16, long - 1)));
    roof(out.at(0, 0, 0), box(-2240.2, -2217.75, 2087.1, 2156.2), 87.6, { parapet: 0 });
    run(out, [-2177.7, 2050.8], [-2240.3, 2050.8], (wall, long) => panels(wall, long));
    run(out, [-2240.3, 2050.8], [-2240.3, 2072.7], (wall, long) => panels(wall, long));
    run(out, [-2177.7, 2072.6], [-2177.7, 2050.8], (wall, long) => panels(wall, long));
    run(out, [-2217.8, 2072.6], [-2177.7, 2072.6], (wall, long) => panels(wall, long));
    roof(out, box(-2240.3, -2177.7, 2050.8, 2072.6), 94.95, { parapet: 0 });
    out.use(brick);
    house(
      out,
      [
        [-2230.2, 2064.2],
        [-2217.85, 2064.2],
        [-2217.85, 2087.1],
        [-2242.2, 2087.1],
        [-2242.2, 2072.7],
        [-2230.2, 2072.7],
      ],
      G,
      99.25,
    );
    house(out, box(-2233.6, -2218.3, 2113.7, 2129.1), 87.6, 91.8);
    house(out, box(-2217.75, -2192.8, 2141.2, 2153.3), G, 77.45);
  },
});
