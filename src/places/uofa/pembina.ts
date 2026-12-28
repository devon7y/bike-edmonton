// @ts-nocheck
import { archway, flight, globes, hall, pale, patch, quoins } from './halls.ts';

const brick = { surface: 'brick.white', tint: [206, 126, 98], wear: 0.35 };
const stone = { surface: 'panel.stone', tint: [194, 178, 165], wear: 0.25 };

const lettering = (wall, x, y, w, text) =>
  wall.lod === 0 && wall.sign(x, y, 0.54, w, 0.3, { text, board: null, ink: [128, 118, 96], raised: 0.012 });

export const pembina = hall({
  id: 'uofa-pembina',
  name: 'Pembina Hall',
  replaces: [88919],
  box: { west: -2362.6, front: -2352, east: -2337.4, north: 2039.6, south: 2102.6, wing: 9.9 },
  brick,
  stone,
  trim: 'quoin',
  ground: 76.4,
  foot: 75.6,
  floors: [
    [76.75, 78.35],
    [79.75, 81.75],
    [83.2, 85.1],
    [86.55, 88.4],
  ],
  belt: 78.65,
  cornice: 89.05,
  top: 90.75,
  roof: 89.5,
  main: [18.9, 15.6, 12.5, 9.3],
  inner: [2, 4.6, 8.8, 11.4],
  flankS: { windows: [2, 5, 9.5, 12.5, 15.5, 19.5, 22.8] },
  flankN: { windows: [2, 5, 9.5, 12.5, 15.5, 19.5, 22.8] },
  eye(wall, x) {
    const y = 87.55;
    const ring = (r, z) =>
      Array.from({ length: 16 }, (_, i) => [
        x + r * Math.cos((i * Math.PI) / 8),
        y + r * Math.sin((i * Math.PI) / 8),
        z,
      ]);
    if (wall.lod === 2) return;
    wall.use(stone).face(ring(0.82, 0.04));
    wall.use(pale).face(ring(0.52, 0.06));
    wall.use({ surface: 'glass.dark' }).face(ring(0.44, 0.07));
    if (wall.lod > 0) return;
    for (const d of [-0.15, 0.15]) {
      patch(wall.use(pale), x - 0.42, x + 0.42, y + d - 0.02, y + d + 0.02, 0.08);
      patch(wall.use(pale), x + d - 0.02, x + d + 0.02, y - 0.42, y + 0.42, 0.081);
    }
  },
  sidedoor(wall, x, list) {
    list.push({
      x: x - 0.55,
      y: 76.3,
      w: 1.1,
      h: 2.1,
      fill: 'door',
      frame: { surface: 'wood.varnished', tint: [120, 76, 48] },
      sill: false,
    });
    const trim = wall.use(stone);
    for (const e of [-1, 1]) wall.lod < 2 && trim.box(x + e * 0.75, 76, 0.4, 0.3, 2.5, 0.8, ['back']);
    trim.box(x, 78.5, 0.5, 2.1, 0.35, 1, ['back']);
  },
  back(length, add, list, wall) {
    for (let i = 0; i < 20; i++) add(((i + 0.5) * length) / 20, 1.15);
  },
  end(wall, x, list, add) {
    if (wall.lod < 2)
      for (const e of [-1, 1])
        patch(wall.use(stone), x + (e > 0 ? 0.45 : -0.75), x + (e > 0 ? 0.75 : -0.45), 79.4, 88.7, 0.035);
    for (const [y, y1] of [
      [79.4, 81.75],
      [82.85, 85.1],
      [86.2, 88.4],
    ]) {
      list.push({
        x: x - 0.45,
        y,
        w: 0.9,
        h: y1 - y,
        fill: 'door',
        frame: pale,
        glass: { room: 'office' },
        panes: [3, 4],
        sill: false,
      });
      if (wall.lod < 2) patch(wall.use(stone), x - 0.45, x + 0.45, y1, y1 + 0.3, 0.035);
    }
    add(0);
  },
  centre(wall, x, list, add) {
    for (const d of [-1.3, 1.3]) add(x + d, 1, [3]);
    const trim = wall.use(stone);
    archway(wall, x, 78.7, 1.7, 2.95, [132, 78, 44], stone, list, true);
    flight(wall, x, 78.7, 2, 3, stone, brick);
    for (const d of [-0.62, 0.62])
      list.push({ x: x + d - 0.42, y: 83.75, w: 0.84, h: 1.7, fill: 'sash', panes: [2, 2], frame: pale, sill: false });
    trim.box(x, 81.95, 0.26, 4.1, 0.75, 0.52, ['back']);
    trim.box(x, 82.65, 0.35, 4.5, 0.2, 0.7, ['back']);
    trim.box(x, 82.85, 0.22, 3.9, 0.7, 0.44, ['back']);
    if (wall.lod === 2) return;
    for (const e of [-1, 1]) {
      trim.column(x + e * 1.6, 78.6, 0.24, 3.35, 0.19);
      trim.box(x + e * 1.6, 76, 0.24, 0.5, 2.6, 0.48, ['back']);
      patch(trim, x + (e > 0 ? 1.04 : -1.35), x + (e > 0 ? 1.35 : -1.04), 83.55, 85.6, 0.1);
      if (wall.lod === 0) trim.dome(x + e * 1.75, 83.55, 0.24, 0.24, 0.45);
    }
    patch(trim, x - 0.2, x + 0.2, 83.55, 85.6, 0.1);
    trim.box(x, 85.5, 0.2, 2.9, 0.3, 0.4, ['back']);
    for (const e of [-1, 1]) {
      const arc = Array.from({ length: 6 }, (_, i) => [
        x + e * (1.35 - 0.95 * Math.sin((i * Math.PI) / 10)),
        85.8 + 0.75 * (1 - Math.cos((i * Math.PI) / 10)),
        0.2,
      ]);
      trim.tube(arc, 0.13, 5);
    }
    trim.box(x, 85.8, 0.15, 0.3, 1.1, 0.3, ['back']);
    globes(wall, x, 80.6);
    lettering(wall, x, 82.32, 2.6, 'PEMBINA HALL');
    lettering(wall, x, 83.2, 2.3, 'QUAECUMQUE VERA');
    patch(trim, x - 0.75, x + 0.75, 89.55, 91.35, 0.05);
    wall
      .use({ surface: 'stone.limestone', tint: [150, 132, 100], wear: 0.8 })
      .box(x, 89.8, 0.08, 1.05, 1.3, 0.12, ['back']);
    if (wall.lod === 0) for (const e of [-1, 1]) quoins(trim, x + e * 0.75, e, 89.55, 91.1, 5, 0.3, 0.1, 0.05);
  },
  crest(kind, length, top) {
    const x = length / 2;
    if (kind === 'end')
      return [
        [0, top],
        [0.9, top],
        [0.9, top - 0.3],
        [1.6, top - 0.3],
        [1.6, top],
        [2.1, top],
        [2.1, top + 0.3],
        [length - 2.1, top + 0.3],
        [length - 2.1, top],
        [length - 1.6, top],
        [length - 1.6, top - 0.3],
        [length - 0.9, top - 0.3],
        [length - 0.9, top],
        [length, top],
      ];
    if (kind === 'bay')
      return [
        [0, top + 0.05],
        [length, top + 0.05],
      ];
    if (kind.startsWith('cant'))
      return kind === 'cantA'
        ? [
            [0, top - 0.35],
            [length - 0.55, top - 0.35],
            [length - 0.55, top + 0.05],
            [length, top + 0.05],
          ]
        : [
            [0, top + 0.05],
            [0.55, top + 0.05],
            [0.55, top - 0.35],
            [length, top - 0.35],
          ];
    if (kind !== 'centre') return undefined;
    return [
      [0, top - 0.35],
      [0.45, top - 0.35],
      [0.45, top],
      [x - 0.95, top],
      [x - 0.95, top + 0.5],
      [x - 0.75, top + 0.5],
      [x - 0.75, top + 0.75],
      [x + 0.75, top + 0.75],
      [x + 0.75, top + 0.5],
      [x + 0.95, top + 0.5],
      [x + 0.95, top],
      [length - 0.45, top],
      [length - 0.45, top - 0.35],
      [length, top - 0.35],
    ];
  },
  over(out, zc) {
    for (const e of [-1, 1]) {
      out.use(brick).box(-2354.6, 89.4, zc + e * 6.9, 0.9, 2.6, 1.5, ['bottom']);
      if (out.lod < 2) out.use(stone).box(-2354.6, 92, zc + e * 6.9, 1.05, 0.18, 1.65, ['bottom']);
    }
  },
});
