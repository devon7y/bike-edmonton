// @ts-nocheck
import { archway, flight, globes, hall, merlons, patch } from './halls.ts';

const brick = { surface: 'brick.white', tint: [202, 120, 98], wear: 0.35 };
const stone = { surface: 'panel.stone', tint: [170, 158, 146], wear: 0.3 };
const wood = [96, 62, 44];

export const assiniboia = hall({
  id: 'uofa-assiniboia',
  name: 'Assiniboia Hall',
  replaces: [88923],
  box: { west: -2363.9, front: -2353.25, east: -2338.45, north: 1867.9, south: 1931.7, wing: 10.5 },
  brick,
  stone,
  trim: 'lintel',
  ground: 73.7,
  foot: 72.6,
  floors: [
    [74, 75.5],
    [76.75, 78.75],
    [80.2, 82.1],
    [83.45, 85.35],
  ],
  belt: 76,
  cornice: 86.35,
  top: 88.3,
  roof: 87.1,
  main: [18.5, 15.6, 11.9, 9.1],
  inner: [2, 5, 8, 11],
  flankS: { windows: [2.25, 5, 8.3, 11.6, 16.3, 22.5], door: 20 },
  flankN: { windows: [2.25, 5, 8.3, 11.6, 16.3, 19.8, 22.9] },
  sidedoor() {},
  back(length, add) {
    for (let i = 0; i < 20; i++) add(((i + 0.5) * length) / 20, 1.15);
  },
  end(wall, x, list, add, balcony) {
    for (const k of [1, 2, 3]) {
      add(k);
      balcony(wall, x, [0, 76.6, 80.05, 83.3][k], 2.4);
    }
    list.push({
      x: x - 0.5,
      y: 73.2,
      w: 1,
      h: 2.2,
      fill: 'door',
      frame: { surface: 'wood.painted', tint: [70, 36, 32] },
      sill: false,
    });
  },
  centre(wall, x, list, add) {
    for (const d of [-1, 1]) add(x + d, 1.15, [2, 3]);
    archway(wall, x, 75.7, 1.7, 2.85, wood, stone, list);
    flight(wall, x, 75.7, 1.9, 2.8, stone, brick);
    const trim = wall.use(stone);
    if (wall.lod < 2) for (const e of [-1, 1]) trim.box(x + e * 1.95, 73.4, 0.14, 0.42, 5.6, 0.28, ['back']);
    trim.box(x, 78.95, 0.35, 4.7, 0.3, 0.7, ['back']);
    trim.box(x, 79.25, 0.2, 4.3, 0.55, 0.4, ['back']);
    trim.box(x, 79.8, 0.3, 4.6, 0.14, 0.6, ['back']);
    globes(wall, x, 77.5);
    medal(wall, x, 87.75);
  },
  crest(kind, length, top) {
    if (kind === 'end')
      return [
        [0, top + 0.3],
        [0.75, top + 0.3],
        [0.75, top],
        [length - 0.75, top],
        [length - 0.75, top + 0.3],
        [length, top + 0.3],
      ];
    if (kind === 'bay') return merlons(0, length, 3, top - 0.35, top + 0.1);
    if (kind.startsWith('cant'))
      return kind === 'cantA'
        ? [
            [0, top - 0.35],
            [length - 0.5, top - 0.35],
            [length - 0.5, top + 0.1],
            [length, top + 0.1],
          ]
        : [
            [0, top + 0.1],
            [0.5, top + 0.1],
            [0.5, top - 0.35],
            [length, top - 0.35],
          ];
    if (kind !== 'centre') return undefined;
    const x = length / 2;
    const line = [
      [0, top - 0.35],
      [x - 1.85, top - 0.35],
      [x - 1.85, top],
      [x - 1.55, top],
    ];
    for (let i = 1; i <= 10; i++)
      line.push([x - 1.55 * Math.cos((i * Math.PI) / 10), top + 1.05 * Math.sin((i * Math.PI) / 10)]);
    return [...line, [x + 1.85, top], [x + 1.85, top - 0.35], [length, top - 0.35]];
  },
  over(out) {
    const room = out.use({ surface: 'panel.metal', tint: [196, 200, 202], wear: 0.2 });
    room.prism(
      [
        [-2363.6, 1908.6],
        [-2354.6, 1908.6],
        [-2354.6, 1892.2],
        [-2363.6, 1892.2],
      ],
      87,
      90.4,
      { top: 'roof.silver' },
    );
  },
});

function medal(wall, x, y) {
  if (wall.lod === 2) return;
  const disc = (r, z) =>
    Array.from({ length: 16 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 8), y + r * Math.sin((i * Math.PI) / 8), z]);
  wall.use(stone).face(disc(0.55, 0.05));
  if (wall.lod > 0) return;
  for (const [i, t] of ['1', '9', '1', '2'].entries())
    wall.sign(x + (i % 2 ? 0.18 : -0.18), y + (i < 2 ? 0.18 : -0.18), 0.055, 0.3, 0.26, {
      text: t,
      board: null,
      ink: [104, 100, 82],
      raised: 0.02,
    });
  patch(wall.use({ surface: 'stone.sandstone', tint: [120, 116, 96] }), x - 0.5, x + 0.5, y - 0.02, y + 0.02, 0.06);
  patch(wall.use({ surface: 'stone.sandstone', tint: [120, 116, 96] }), x - 0.02, x + 0.02, y - 0.5, y + 0.5, 0.06);
}
