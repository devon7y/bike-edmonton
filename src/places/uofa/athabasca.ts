// @ts-nocheck
import { archway, flight, globes, hall, merlons, patch } from './halls.ts';

const brick = { surface: 'brick.white', tint: [214, 128, 98], wear: 0.35 };
const stone = { surface: 'panel.stone', tint: [180, 152, 118], wear: 0.3 };

export const athabasca = hall({
  id: 'uofa-athabasca',
  name: 'Athabasca Hall',
  replaces: [88925],
  box: { west: -2363, front: -2352.6, east: -2338.05, north: 1953.9, south: 2017.25, wing: 10 },
  brick,
  stone,
  trim: 'quoin',
  ground: 75.4,
  foot: 74.2,
  floors: [
    [75.6, 77.5],
    [79, 80.95],
    [82.65, 84.45],
    [86, 87.75],
  ],
  belt: 78,
  bands: [84.6],
  cornice: 88.35,
  top: 90.2,
  roof: 88.9,
  main: [18.8, 15.9, 12.2, 9.3],
  inner: [2, 4.9, 8.1, 11.4],
  flankS: { windows: [1.9, 4.6, 7.4, 10.1, 13, 16.5, 19.6, 22.8] },
  flankN: { windows: [1.9, 4.6, 7.4, 10.1, 13, 16.5, 22.8], door: 20 },
  sidedoor() {},
  back(length, add) {
    for (let i = 0; i < 20; i++) add(((i + 0.5) * length) / 20, 1.15);
  },
  end(wall, x, list, add, balcony) {
    for (const k of [1, 2, 3]) {
      add(k);
      balcony(wall, x, [0, 78.85, 82.5, 85.85][k], 2.4);
    }
    list.push({
      x: x - 0.5,
      y: 74.9,
      w: 1,
      h: 2.4,
      fill: 'door',
      frame: { surface: 'wood.painted', tint: [70, 36, 32] },
      sill: false,
    });
  },
  centre(wall, x, list, add) {
    for (const d of [-1.75, 1.75]) add(x + d, 0.75, [2, 3]);
    archway(wall, x, 77.7, 1.6, 3.05, [206, 138, 52], stone, list);
    flight(wall, x, 77.7, 2.1, 2.9, stone, brick);
    globes(wall, x, 79.9);
    const trim = wall.use(stone);
    if (wall.lod < 2) {
      for (const e of [-1, 1]) {
        trim.box(x + e * 1.95, 75.2, 0.07, 0.42, 5.7, 0.14, ['back']);
        trim.box(x + e * 1.35, 80.4, 0.22, 0.35, 0.75, 0.44, ['back']);
        trim.box(x + e * 1.35, 81.5, 0.2, 0.36, 0.7, 0.4, ['back']);
        if (wall.lod === 0) trim.dome(x + e * 1.35, 82.2, 0.22, 0.2, 0.3);
      }
      trim.face([
        [x - 1, 81.45, 0.3],
        [x + 1, 81.45, 0.3],
        [x + 1, 82.1, 0.3],
        [x + 0.75, 82.25, 0.3],
        [x + 0.5, 82.4, 0.3],
        [x + 0.2, 82.65, 0.3],
        [x - 0.2, 82.65, 0.3],
        [x - 0.5, 82.4, 0.3],
        [x - 0.75, 82.25, 0.3],
        [x - 1, 82.1, 0.3],
      ]);
      trim.face([
        [x - 0.17, 82.6, 0.31],
        [x + 0.17, 82.6, 0.31],
        [x, 83.35, 0.31],
      ]);
    }
    trim.box(x, 81.15, 0.38, 4.9, 0.32, 0.76, ['back']);
    trim.box(x, 81.45, 0.13, 4.2, 0.6, 0.26, ['back']);
    if (wall.lod === 2) return;
    for (const e of [-1, 1]) trim.box(x + e * 1.5, 88.8, 0.08, 0.36, 2.35, 0.16, ['back']);
    trim.box(x, 89.75, 0.07, 2.7, 0.12, 0.14, ['back']);
    patch(trim, x - 1, x + 1, 89.1, 89.5, 0.04);
    patch(trim, x - 0.18, x + 0.18, 90.15, 91, 0.04);
    trim.face([
      [x, 90.2, 0.05],
      [x + 0.13, 90.57, 0.09],
      [x, 90.95, 0.05],
      [x - 0.13, 90.57, 0.09],
    ]);
    trim.box(x, 91.65, 0.08, 0.16, 0.8, 0.18, ['back']);
  },
  crest(kind, length, top) {
    const x = length / 2;
    if (kind === 'end')
      return [
        [0, top + 0.35],
        [0.4, top + 0.35],
        [0.4, top],
        [x - 2.5, top],
        [x - 2.5, top + 0.3],
        [x - 1.5, top + 0.3],
        [x - 1.5, top + 0.7],
        [x, top + 1.45],
        [x + 1.5, top + 0.7],
        [x + 1.5, top + 0.3],
        [x + 2.5, top + 0.3],
        [x + 2.5, top],
        [length - 0.4, top],
        [length - 0.4, top + 0.35],
        [length, top + 0.35],
      ];
    if (kind === 'bay') return merlons(0, length, 3, top - 0.45, top - 0.05);
    if (kind.startsWith('cant'))
      return kind === 'cantA'
        ? [
            [0, top - 0.45],
            [length - 0.5, top - 0.45],
            [length - 0.5, top - 0.05],
            [length, top - 0.05],
          ]
        : [
            [0, top - 0.05],
            [0.5, top - 0.05],
            [0.5, top - 0.45],
            [length, top - 0.45],
          ];
    if (kind !== 'centre') return undefined;
    const side = [
      [2.35, 0.15],
      [2.1, 0.3],
      [1.95, 0.55],
      [1.88, 0.85],
      [1.05, 0.85],
      [0.95, 1.1],
      [0.8, 1.3],
      [0.62, 1.4],
      [0.62, 1.55],
      [0.45, 1.55],
      [0.38, 1.85],
      [0.2, 2.05],
      [0, 2.12],
    ];
    return [
      ...side.map(([d, y]) => [x - d, top + y]),
      ...side
        .slice(0, -1)
        .reverse()
        .map(([d, y]) => [x + d, top + y]),
    ];
  },
  over(out) {
    out.use({ surface: 'panel.metal', tint: [150, 150, 148] }).prism(
      [
        [-2360.3, 1983],
        [-2355.2, 1983],
        [-2355.2, 1979.9],
        [-2360.3, 1979.9],
      ],
      88.8,
      92.5,
      { top: 'roof.gravel' },
    );
  },
});
