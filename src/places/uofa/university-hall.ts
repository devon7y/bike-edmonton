// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run } from './facade.ts';

const brick = { surface: 'brick.white', tint: [146, 88, 68], wear: 0.35 };
const stone = { surface: 'panel.stone', tint: [212, 200, 174], wear: 0.25 };
const frame = { surface: 'steel.painted', tint: [216, 214, 204] };
const pane = { room: 'office', blinds: 0.35 };
const foot = 73.6;
const top = 88;
const floors = [
  [75, 76.6, 2],
  [78.6, 82, 3],
  [84.2, 86.4, 2],
];

export const hall = campus({
  id: 'uofa-university-hall',
  name: 'University Hall',
  at: [-2338, 2238],
  base: 74.2,
  radius: 38,
  height: 15,
  replaces: [88918],
  stop: [
    [
      [-2329.8, 2223.1],
      [-2338.2, 2223.1],
      [-2338.9, 2227.7],
      [-2368.7, 2227.7],
      [-2368.4, 2247.5],
      [-2317, 2247.3],
      [-2317, 2253.5],
      [-2312.5, 2253.5],
      [-2312.5, 2247],
      [-2307.2, 2240.7],
      [-2306.3, 2237.2],
      [-2307.2, 2233.7],
      [-2313.4, 2227.7],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2368.6, -2313.4, 2227.7, 2247.4];
    const rows = (wall, length, xs, w = 1.9) => {
      const list = floors.flatMap(([a, b, r]) =>
        xs.map((x) => ({
          x: x - w / 2,
          y: a,
          w,
          h: b - a,
          fill: 'fixed',
          frame,
          panes: [2, r],
          sill: false,
          glass: pane,
        })),
      );
      clad(wall, brick, length, foot, top, list);
      if (lod < 2)
        for (const [a, b] of floors) {
          const [p, q] = [xs[0] - w / 2 - 0.3, xs[xs.length - 1] + w / 2 + 0.3];
          wall.use(stone).box((p + q) / 2, a - 0.2, 0.06, q - p, 0.2, 0.14, ['back']);
          if (b > 86) wall.use(stone).box((p + q) / 2, b, 0.06, q - p, 0.2, 0.14, ['back']);
        }
    };
    const many = (a, b, step) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);
    side(e, n, w, n, (wall, length) => rows(wall, length, [...many(2.6, 14, 2.75), ...many(27.6, length - 2, 2.75)]));
    side(w, s, e, s, (wall, length) => rows(wall, length, many(2.6, 51, 2.75)));
    side(w, n, w, s, (wall, length) => rows(wall, length, many(3, length - 2.4, 2.75)));
    side(e, s, e, n, (wall, length) => clad(wall, brick, length, foot, top));
    const arc = [];
    const k = lod === 0 ? 14 : lod === 1 ? 8 : 5;
    for (let i = 0; i <= k; i++) {
      const t = Math.PI / 2 - (Math.PI * i) / k;
      arc.push([e + 7.1 * Math.cos(t), 2237.2 + 7.1 * Math.sin(t)]);
    }
    for (let i = 0; i < k; i++)
      run(out, arc[i], arc[i + 1], (wall, length) => {
        clad(wall, brick, length, foot, 87.6);
        for (const [a, b, r] of floors) {
          panel(wall, {
            x: 0,
            y: a,
            w: length,
            h: b - a,
            cols: lod === 0 ? 1 : 2,
            rows: r,
            frame,
            glass: pane,
            deep: -0.04,
          });
          if (lod === 0) wall.use(stone).box(length / 2, a - 0.2, 0.06, length + 0.03, 0.2, 0.14, ['back']);
        }
        if (lod < 2) wall.use(stone).box(length / 2, 87.4, 0.15, length + 0.08, 0.3, 0.5);
      });
    out.use('roof.gravel').face([...arc].map(([x, z]) => [x, 87.6, z]));
    const [pw, pe, pn] = [-2338.2, -2329.8, 2223.1];
    side(pe, pn, pw, pn, (wall, length) => {
      clad(wall, stone, length, foot, 81);
      if (lod === 2) return;
      wall
        .at(0, 0, 0.04)
        .use(stone)
        .wall(1.6, 6.8, 74, 77.6, [
          { x: 2, y: 74.4, w: 2, h: 2.7, fill: 'doors', frame, glass: { room: 'lobby' }, sill: false },
          { x: 4.4, y: 74.4, w: 2, h: 2.7, fill: 'doors', frame, glass: { room: 'lobby' }, sill: false },
        ]);
      panel(wall, { x: 1.6, y: 78, w: 5.2, h: 2.1, cols: 4, rows: 1, frame, glass: { room: 'lobby' }, deep: -0.05 });
      wall.use(stone).box(length / 2, 80.8, 0.2, length + 0.6, 0.35, 0.9);
      wall.use('concrete').steps(length / 2, foot + 0.1, 0.1, 6.4, 4, 0.17, 0.32);
      wall.sign(length / 2, 77.3, 0.07, 4.4, 0.42, { text: 'UNIVERSITY HALL', board: null, ink: [60, 56, 50] });
    });
    side(pe, n, pe, pn, (wall, length) => clad(wall, stone, length, foot, 81));
    side(pw, pn, pw, n, (wall, length) => clad(wall, stone, length, foot, 81));
    lid(
      out,
      [
        [pw, n],
        [pe, n],
        [pe, pn],
        [pw, pn],
      ],
      80.8,
    );
    side(-2317, 2253.5, -2312.5, 2253.5, (wall, length) => clad(wall, brick, length, foot, 87));
    side(-2312.5, 2253.5, -2312.5, s, (wall, length) => clad(wall, brick, length, foot, 87));
    side(-2317, s, -2317, 2253.5, (wall, length) => clad(wall, brick, length, foot, 87));
    lid(
      out,
      [
        [-2317, 2253.5],
        [-2312.5, 2253.5],
        [-2312.5, s - 0.4],
        [-2317, s - 0.4],
      ],
      86.9,
    );
    const ring = [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
    ];
    lid(out, ring, 87.7);
    coping(out, ring, top, stone, { drop: 0.35 });
  },
});
