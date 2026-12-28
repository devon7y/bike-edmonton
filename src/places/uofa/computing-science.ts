// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, punched, run } from './facade.ts';

const brick = { surface: 'brick.white', tint: [218, 116, 82], wear: 0.25 };
const buff = { surface: 'panel.stone', tint: [186, 170, 146], wear: 0.3 };
const green = { surface: 'steel.painted', tint: [34, 58, 54] };
const glass = { tint: [30, 82, 66], mirror: 0.05, room: 'office' };
const corner = { tint: [12, 44, 36], mirror: 0, room: 'none' };
const cap = { surface: 'panel.metal', tint: [150, 146, 138], wear: 0.2 };
const top = 89.4;
const foot = 74.6;
const floors = [
  [75.95, 78.1],
  [80.3, 82.5],
  [84.4, 86.6],
];
const dark = { frame: green, panes: [2, 3], glass: { room: 'office', blinds: 0.1, tint: [58, 92, 78], mirror: 0.04 } };

const base = (wall, length) => {
  if (wall.lod === 2) return;
  wall.use(buff).box(length / 2, 78.5, 0.03, length, 0.2, 0.06, ['back']);
};
const plain =
  (y1 = top, y0 = foot) =>
  (wall, length) => {
    clad(wall, brick, length, y0, y1);
    if (y0 < 78) base(wall, length);
  };

const rail = { surface: 'steel.painted', tint: [153, 78, 58], wear: 0.27 };
const concrete = { surface: 'concrete', tint: [210, 202, 182], wear: 0.32 };
const southBrick = { surface: 'brick.white', tint: [197, 98, 72], wear: 0.32 };

function southFront(wall, length) {
  const bays = [3.3, 6.5, 9.6, 12.7, 15.7, 19];
  const levels = [
    [76.94, 78.78],
    [80.54, 82.52],
    [84.38, 86.42],
  ];
  const sash = { ...dark, panes: [1, 1], depth: 0.19, glass: { ...dark.glass, tint: [60, 96, 86], blinds: 0.04 } };
  const openings = punched(wall, bays, 1.34, levels, sash);
  clad(wall, southBrick, length, foot, top, openings);
  if (wall.lod === 2) return;
  wall.use(buff).box(length / 2, 79.02, 0.044, length, 0.18, 0.1, ['back']);
  wall.use(concrete).box(length / 2, foot, 0.035, length, 2.02, 0.08, ['back']);
  for (const x of bays) {
    for (const [sill, head] of levels) {
      wall.use(buff).box(x, sill - 0.12, 0.036, 1.62, 0.12, 0.21, ['back']);
      wall.use(buff).box(x, head, 0.028, 1.54, 0.1, 0.09, ['back']);
      if (!wall.lod) wall.use(green).box(x, head - 0.4, -0.105, 1.32, 0.065, 0.08);
    }
  }
}

function southLanding(wall) {
  if (wall.lod === 2) return;
  const ramp = wall.use(concrete);
  const level = 76.69;
  ramp.face([
    [0, 76.41, 2.9],
    [8, level, 2.9],
    [8, level, 0],
    [0, 76.41, 0],
  ]);
  ramp.face([
    [0, 75.7, 2.9],
    [8, 75.7, 2.9],
    [8, level, 2.9],
    [0, 76.41, 2.9],
  ]);
  ramp.box(11.2, 75.76, 1.45, 6.4, level - 75.76, 2.9);
  for (let i = 0; i < 4; i++) {
    ramp.box(12.2, 75.8, 3.07 + i * 0.34, 4.35, level - 75.8 - (i + 1) * 0.145, 0.345);
  }
  const rails = wall.use(rail);
  rails.railing(
    [
      [0.12, 76.41, 2.81],
      [8, level, 2.81],
      [10, level, 2.81],
    ],
    0.96,
    'pipe',
  );
  for (const x of [10.1, 14.26])
    rails.railing(
      [
        [x, level, 2.54],
        [x, 76.08, 4.29],
      ],
      0.94,
      'pipe',
    );
  wall.use(buff).box(5, 76.02, 2.92, 10, 0.47, 0.15);
}

export const computing = campus({
  id: 'uofa-computing-science',
  name: 'Computing Science Centre',
  at: [-2389, 1975],
  base: 75,
  radius: 38,
  height: 19,
  replaces: [88924],
  stop: [
    [
      [-2411.5, 1968.2],
      [-2411.5, 1993.2],
      [-2408.9, 1996.1],
      [-2388, 1996.1],
      [-2388, 1998.2],
      [-2373.6, 1998.2],
      [-2373.6, 1997.3],
      [-2362.9, 1997.3],
      [-2363, 1980.4],
      [-2366.9, 1969.8],
      [-2377, 1955.4],
      [-2382.4, 1952.3],
      [-2410.6, 1952.4],
      [-2408, 1960.6],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const entrance = (wall, x0, x1, y) => {
      panel(wall, {
        x: x0,
        y: 75.2,
        w: x1 - x0,
        h: y - 75.2,
        cols: Math.round((x1 - x0) / 1.4),
        rows: 2,
        frame: green,
        glass: { ...glass, room: 'lobby', tint: [170, 190, 180] },
        deep: 0.02,
      });
    };
    side(-2408.9, 1996.1, -2388, 1996.1, southFront);
    side(-2388, 1996.1, -2388, 1995.3, plain());
    side(-2388, 1995.3, -2377.3, 1995.3, (wall, length) => {
      clad(
        wall,
        southBrick,
        length,
        foot,
        top,
        punched(wall, [2.2], 0.95, floors.slice(1), { ...dark, panes: [1, 3] }, buff),
      );
      wall.use(buff).box(length / 2, 79.02, 0.044, length, 0.18, 0.1, ['back']);
      southLanding(wall);
    });
    side(-2377.3, 1995.3, -2377.3, 1996.4, plain(88.7));
    side(-2377.3, 1996.4, -2362.9, 1996.4, (wall, length) => {
      panel(wall, { x: 0, y: 79.68, w: length, h: 9.02, cols: 11, rows: 7, frame: green, glass, deep: 0 });
      wall.use(buff).box(length / 2, 79.04, -0.3, length, 0.64, 1.4, ['back']);
      const back = wall.at(0, 0, -1.2);
      const doors = [0.4, 2.65, 6.3, 8.55].map((x) => ({
        x,
        y: 76.7,
        w: 2.13,
        h: 2.27,
        fill: 'doors',
        panes: [1, 1],
        depth: 0.11,
        glass: { ...glass, room: 'lobby' },
        frame: green,
        sill: false,
      }));
      clad(back, green, length, foot, 79.1, doors);
      back.use(buff).box(5.4, 75.7, 0.6, 0.64, 3.34, 0.65);
      wall.use(concrete).box(7.1, 75.72, -0.18, 14.2, 0.97, 2.12);
      if (lod < 2) {
        for (let i = 0; i < 4; i++)
          wall.use(concrete).box(8.98, 75.72, 1.05 + i * 0.34, 10.44, 0.97 - (i + 1) * 0.145, 0.345);
        for (const x of [5.46, 11.24])
          wall.use(rail).railing(
            [
              [x, 76.69, 0.83],
              [x, 76.08, 2.26],
            ],
            0.94,
            'pipe',
          );
        wall.sign(5.44, 79.36, 0.425, 7.3, 0.34, { text: 'COMPUTING SCIENCE CENTRE', ink: [49, 62, 50], board: null });
        for (const x of [1.45, 3.7, 7.35, 9.6]) {
          back.use('paint.matt').box(x + 0.32, 77.8, 0.02, 0.23, 0.3, 0.025);
        }
      }
    });
    side(-2363, 1980.4, -2373.1, 1980.4, (wall, length) => {
      clad(
        wall,
        brick,
        length,
        foot,
        88.8,
        [],
        [{ x: 0.5, y: 82.6, w: length - 1, h: 5.8, cols: 5, rows: 4, frame: green, glass }],
      );
    });
    side(-2366.9, 1980.4, -2366.9, 1969.8, (wall, length) =>
      clad(
        wall,
        brick,
        length,
        foot,
        82.8,
        [],
        [
          { x: 0.8, y: 79, w: 2.6, h: 1.35, cols: 4, rows: 2, frame: green, glass },
          { x: 4.4, y: 79, w: 5.6, h: 1.35, cols: 8, rows: 2, frame: green, glass },
        ],
      ),
    );
    side(-2366.9, 1969.8, -2373.1, 1969.8, (wall, length) =>
      clad(
        wall,
        brick,
        length,
        foot,
        82.8,
        [],
        [{ x: 0.6, y: 79, w: 4.8, h: 1.35, cols: 7, rows: 2, frame: green, glass }],
      ),
    );
    lid(
      out,
      [
        [-2366.9, 1980.4],
        [-2366.9, 1969.8],
        [-2373.1, 1969.8],
        [-2373.1, 1980.4],
      ],
      82.4,
    );
    coping(
      out,
      [
        [-2373.1, 1980.4],
        [-2366.9, 1980.4],
        [-2366.9, 1969.8],
        [-2373.1, 1969.8],
      ],
      82.8,
      cap,
      { drop: 0.4 },
    );
    side(-2373.1, 1980.4, -2373.1, 1963.9, (wall, length) => {
      const list = [
        ...punched(wall, [5.5, 8.1], 1.55, [floors[2]], dark, buff),
        ...punched(wall, [13.4, 15.1], 1, floors.slice(1), { ...dark, panes: [1, 3] }, buff),
      ];
      if (lod < 2) list.push({ x: 12.6, y: 76.2, w: 1, h: 1.3, fill: 'louvre', sill: false });
      clad(wall, brick, length, foot, top, list);
      base(wall.at(10.6, 0, 0), length - 10.6);
    });
    side(-2373.1, 1963.9, -2375.1, 1963.9, plain());
    for (const [a, b, c, d, cols] of [
      [-2375.1, 1963.9, -2375.1, 1953.2, 7],
      [-2375.1, 1953.2, -2382.4, 1953.2, 5],
    ])
      side(a, b, c, d, (wall, length) => {
        panel(wall, { x: 0, y: 79.5, w: length, h: 9.2, cols, rows: 7, frame: green, glass: corner, deep: 0 });
        wall.use(buff).box(length / 2, 78.5, -0.1, length, 1, 0.3, ['back']);
      });
    out.use(buff).face([
      [-2382.4, 78.5, 1953.2],
      [-2375.1, 78.5, 1953.2],
      [-2375.1, 78.5, 1963.9],
      [-2382.4, 78.5, 1963.9],
    ]);
    side(-2378.4, 1963.9, -2378.4, 1956.4, (wall, length) =>
      clad(wall, brick, length, foot, 78.6, [
        {
          x: 1.2,
          y: 75,
          w: 1.8,
          h: 2.4,
          fill: 'doors',
          frame: green,
          glass: { room: 'lobby' },
          panes: [1, 1],
          sill: false,
        },
      ]),
    );
    side(-2378.4, 1956.4, -2382.4, 1956.4, (wall, length) => {
      clad(wall, brick, length, foot, 78.6);
      entrance(wall.at(0, 0, 0.05), 0.3, 3.7, 78);
    });
    side(-2375.1, 1963.9, -2378.4, 1963.9, plain(78.6));
    out.use(buff).lathe(
      -2375.8,
      0,
      1954,
      [
        [0.36, foot],
        [0.36, 78.5],
      ],
      lod === 0 ? 16 : 8,
    );
    if (lod < 2)
      for (const [x, z] of [
        [-2380.6, 1954.6],
        [-2378.2, 1954.6],
        [-2376.6, 1957],
        [-2376.6, 1960],
      ])
        out.use({ surface: 'paint.gloss', tint: [255, 246, 222] }).box(x, 78.2, z, 0.3, 0.3, 0.3, ['top']);
    side(-2382.4, 1964, -2382.4, 1952.3, (wall, length) => clad(wall, brick, length, foot, top));
    side(-2382.4, 1952.3, -2410.6, 1952.4, (wall, length) => {
      const list = [
        ...punched(wall, [2.4, 4.9, 20.6, 23.1, 25.6], 1.55, floors.slice(1), dark, buff),
        ...punched(wall, [20.6, 23.1, 25.6], 1.55, [floors[0]], dark, buff),
      ];
      if (lod < 2) list.push({ x: 1.8, y: 75.9, w: 1.2, h: 1.9, fill: 'louvre', sill: false });
      clad(wall, brick, length, foot, top, list);
      base(wall, length);
    });
    side(-2410.6, 1952.4, -2410.6, 1960.6, (wall, length) => {
      clad(wall, brick, length, foot, top, punched(wall, [2.4, 6], 1.55, floors, dark, buff));
      base(wall, length);
    });
    side(-2410.6, 1960.6, -2408, 1960.6, plain());
    side(-2408, 1960.6, -2408, 1968.2, (wall, length) => {
      clad(
        wall,
        brick,
        length,
        foot,
        top,
        [],
        [{ x: 0.4, y: 79.6, w: length - 0.8, h: 9.2, cols: 5, rows: 4, frame: green, glass }],
      );
      wall.use(buff).box(length / 2, 78.5, 1.5, length, 0.9, 3.2, ['back']);
      entrance(wall.at(0, 0, 0.06), 0.4, length - 0.4, 78.3);
    });
    side(-2408, 1968.2, -2411.5, 1968.2, plain());
    side(-2411.5, 1968.2, -2411.5, 1993.2, (wall, length) => {
      clad(
        wall,
        brick,
        length,
        foot,
        top,
        punched(wall, [4.9, 10.4, 15.9, 21.4], 2.8, floors, { ...dark, panes: [4, 2] }, buff),
      );
      base(wall, length);
    });
    side(-2411.5, 1993.2, -2408.9, 1993.2, plain());
    side(-2408.9, 1993.2, -2408.9, 1996.1, (wall, length) => {
      clad(wall, brick, length, foot, top, punched(wall, [1.45], 1.2, floors, { ...dark, panes: [1, 3] }, buff));
      base(wall, length);
    });
    const ring = [
      [-2408.9, 1996.1],
      [-2388, 1996.1],
      [-2388, 1995.3],
      [-2373.1, 1995.3],
      [-2373.1, 1963.9],
      [-2382.4, 1963.9],
      [-2382.4, 1952.3],
      [-2410.6, 1952.4],
      [-2410.6, 1960.6],
      [-2408, 1960.6],
      [-2408, 1968.2],
      [-2411.5, 1968.2],
      [-2411.5, 1993.2],
      [-2408.9, 1993.2],
    ];
    lid(out, ring, 88.8);
    coping(out, ring, top, cap, { drop: 0.6 });
    const link = [
      [-2377.3, 1996.4],
      [-2362.9, 1996.4],
      [-2362.9, 1980.4],
      [-2373.1, 1980.4],
      [-2373.1, 1995.3],
      [-2377.3, 1995.3],
    ];
    lid(out, link, 88.6);
    lid(
      out,
      [
        [-2382.4, 1963.9],
        [-2375.1, 1963.9],
        [-2375.1, 1953.2],
        [-2382.4, 1953.2],
      ],
      88.4,
    );
    coping(
      out,
      [
        [-2382.4, 1963.9],
        [-2375.1, 1963.9],
        [-2375.1, 1953.2],
        [-2382.4, 1953.2],
      ],
      88.8,
      cap,
      { drop: 0.4 },
    );
    const [w, e, n, s, m] = [-2395.5, -2387.9, 1966, 1992.6, -2391.7];
    const like = lod === 2 ? out.use({ surface: 'steel.painted', tint: [70, 104, 98] }) : out;
    const pane = (q) => (lod === 2 ? like.face(q) : out.glass(q, glass));
    pane([
      [w, 88.8, n],
      [w, 88.8, s],
      [m, 93.2, s],
      [m, 93.2, n + 4],
    ]);
    pane([
      [e, 88.8, s],
      [e, 88.8, n],
      [m, 93.2, n + 4],
      [m, 93.2, s],
    ]);
    pane(
      [
        [e, 88.8, n],
        [w, 88.8, n],
        [m, 93.2, n + 4],
      ].concat([[m, 93.2, n + 4]]),
    );
    out.use(buff).face([
      [w, 88.8, s],
      [e, 88.8, s],
      [m, 93.2, s],
    ]);
    if (lod === 0)
      for (let i = 0; i <= 14; i++) {
        const z = n + 4 + ((s - n - 4) * i) / 14;
        for (const x of [w, e])
          out.use(green).tube(
            [
              [x, 88.85, z],
              [m, 93.25, z],
            ],
            0.05,
            4,
          );
      }
  },
});
