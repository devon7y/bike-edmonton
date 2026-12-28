// @ts-nocheck
import { campus, house, outward, roof, sides } from './kit.ts';
import { flat, inset, louvre, pane } from './south-kit.ts';

const buff = { surface: 'brick.painted', tint: [228, 219, 198], wear: 0.2 };
const split = { surface: 'brick.painted', tint: [184, 158, 126], wear: 0.3 };
const seam = { surface: 'brick.painted', tint: [178, 168, 146], wear: 0.3 };
const red = { surface: 'brick.painted', tint: [136, 82, 70], wear: 0.3 };
const orange = { surface: 'brick.painted', tint: [156, 98, 78], wear: 0.3 };
const frame = { surface: 'concrete.precast', tint: [228, 228, 222], wear: 0.25 };
const white = { surface: 'paint.gloss', tint: [232, 234, 232] };
const sash = { tint: [138, 152, 160], mirror: 0.35, room: 'home' };

function pairs(wall, length, y0, y1, floors) {
  flat(wall.use(buff), 0, length, y0, y1);
  if (wall.lod < 2) for (const y of floors) flat(wall.use(seam), 0, length, y - 0.55, y - 0.47, 0.015);
  if (length < 3.4) return;
  const n = Math.max(1, Math.round(length / 6.4));
  const step = length / n;
  const xs =
    length < 5
      ? [length / 2]
      : Array.from({ length: n }, (_, i) => [step * (i + 0.5) - 1.45, step * (i + 0.5) + 1.45]).flat();
  for (const y of floors) {
    if (y + 1.7 > y1) continue;
    for (const x of xs) {
      if (wall.lod === 2) {
        if (length > 7 && x < length / 2 + 2)
          pane(
            wall,
            x - 1,
            x + 1,
            y,
            y + 1.6,
            2,
            { ...sash, tint: [204, 206, 202], mirror: 0.12, room: 'none' },
            { z: 0.03 },
          );
        continue;
      }
      flat(wall.use(white), x - 0.72, x + 0.72, y - 0.1, y + 1.7, 0.02);
      pane(wall, x - 0.6, x + 0.6, y + 0.5, y + 1.6, 2, sash, { z: 0.035 });
      flat(wall.use({ surface: 'panel.metal', tint: [176, 180, 178] }), x - 0.6, x + 0.6, y + 0.02, y + 0.42, 0.035);
    }
  }
}

function schaffer(out, lod) {
  const floors = Array.from({ length: 11 }, (_, i) => 71.7 + i * 2.88);
  const shoulder = [
    [-2661.49, 2444.19],
    [-2678.2, 2436.4],
    [-2701, 2427.2],
    [-2706.6, 2441.2],
    [-2693.69, 2446.75],
    [-2692.52, 2444.03],
    [-2674.53, 2451.74],
    [-2674.5, 2456.18],
    [-2692.6, 2463.95],
    [-2693.49, 2461.86],
    [-2707.4, 2467.9],
    [-2701.8, 2481.6],
    [-2678.62, 2471.66],
    [-2661.35, 2464.36],
    [-2653.71, 2464.33],
    [-2653.8, 2444.1],
  ];
  const high = [
    [-2661.45, 2444.15],
    [-2678.2, 2436.36],
    [-2694.6, 2429.75],
    [-2699.4, 2441.4],
    [-2694.3, 2446.55],
    [-2693.66, 2446.8],
    [-2692.5, 2444.08],
    [-2674.48, 2451.78],
    [-2674.45, 2456.14],
    [-2692.62, 2464],
    [-2693.5, 2461.9],
    [-2699.8, 2466.2],
    [-2694.6, 2478.68],
    [-2678.6, 2471.7],
    [-2661.35, 2464.4],
    [-2657.6, 2464.4],
    [-2657.6, 2444.12],
  ];
  sides(out, shoulder, (wall, length) => pairs(wall, length, 70, 97.5, floors));
  roof(out.use(buff), shoulder, 97.1, { parapet: 0.4 });
  sides(out, high, (wall, length) => pairs(wall, length, 97.4, 103.1, floors.slice(9)));
  roof(out.use(buff), high, 102.7, { parapet: 0.4 });
  const lift = [
    [-2676, 2449.5],
    [-2668.4, 2449.5],
    [-2668.4, 2458.4],
    [-2676, 2458.4],
  ];
  house(out.use(buff), lift, 102.6, 108.2, 'roof.gravel');
  sides(out, lift, (wall) => louvre(wall, 1, 2.2, 106, 106.8));
  for (const ring of [
    [
      [-2701, 2427.2],
      [-2707.43, 2424.61],
      [-2713.33, 2438.33],
      [-2706.6, 2441.2],
    ],
    [
      [-2707.4, 2467.9],
      [-2712.88, 2470.16],
      [-2706.96, 2483.79],
      [-2701.8, 2481.6],
    ],
  ]) {
    sides(out, ring, (wall, length) => pairs(wall, length, 70, 77.1, floors.slice(0, 2)));
    roof(out.use(buff), ring, 76.7, { parapet: 0.4 });
  }
  if (lod < 2)
    for (const y of [72.6, 74.2])
      sides(out, inset(shoulder, -0.05), (wall, length) => flat(wall.use(frame), 0, length, y, y + 0.35));
}

function classic(out, ring, y0, top, lift, high) {
  const n = 10;
  const storey = (top - 0.5 - y0) / n;
  sides(out, ring, (wall, length) => {
    flat(wall.use(length < 4.6 ? buff : red), 0, length, y0, top);
    if (length < 4.6) {
      flat(wall.use(frame), 0, length, top - 0.4, top, 0.05);
      if (wall.lod < 2) for (const x of [0.2, length - 0.2]) flat(wall.use(frame), x - 0.2, x + 0.2, y0, top, 0.06);
      return;
    }
    const m = Math.max(1, Math.round(length / 3.7));
    for (let f = 0; f < n; f++) {
      const y = y0 + storey * (f + 1) - 1.6;
      if (wall.lod === 2) {
        if (length > 6 && f % 2 === 0) pane(wall, 0, length, y, y + 1.55, length, sash, { z: 0.03 });
        continue;
      }
      for (let i = 0; i < m; i++) {
        const [a, b] = [(length * i) / m + 0.3, (length * (i + 1)) / m - 0.3];
        flat(wall.use(white), a - 0.08, b + 0.08, y - 0.08, y + 1.63, 0.02);
        for (const [p, q] of wall.lod
          ? [[a, b]]
          : [
              [a, a + (b - a) * 0.3],
              [a + (b - a) * 0.3 + 0.08, a + (b - a) * 0.7 - 0.08],
              [a + (b - a) * 0.7, b],
            ])
          pane(wall, p, q, y, y + 1.55, 3, sash, { z: 0.035 });
      }
    }
    for (let i = 0; i <= m; i += wall.lod === 2 ? 2 : 1) {
      const x = Math.max(0.17, Math.min(length - 0.17, (length * i) / m));
      if (wall.lod === 0) wall.use(frame).box(x, y0, 0.12, 0.34, top - y0, 0.26, ['bottom', 'back']);
      else flat(wall.use(frame), x - 0.2, x + 0.2, y0, top, 0.08);
    }
    flat(wall.use(frame), 0, length, top - 0.42, top, 0.14);
  });
  roof(out.use(frame), ring, top - 0.4, { parapet: 0.4 });
  house(out.use(red), lift, top - 0.4, high - 3.7, 'roof.gravel');
  house(out.use(red), inset(lift, 1.6), high - 3.8, high, 'roof.gravel');
}

const kelsey = [
  [-2678.43, 2483.06],
  [-2692.2, 2504.87],
  [-2698.75, 2508.97],
  [-2721.78, 2509.06],
  [-2724.93, 2513.82],
  [-2724.9, 2520.54],
  [-2721.68, 2521.72],
  [-2699.65, 2521.64],
  [-2691.05, 2526.45],
  [-2680.47, 2544.84],
  [-2675.12, 2545.31],
  [-2669.35, 2541.92],
  [-2669.88, 2538.63],
  [-2680.77, 2520.42],
  [-2680.93, 2510.8],
  [-2669.87, 2491.43],
  [-2672.81, 2486.28],
];
const mackenzie = [
  [-2658.73, 2594.13],
  [-2679.02, 2588.85],
  [-2686.13, 2581.97],
  [-2691.83, 2561.18],
  [-2694.28, 2559.12],
  [-2699.11, 2560.59],
  [-2703.65, 2564.49],
  [-2697.74, 2585.37],
  [-2699.93, 2594.29],
  [-2715.84, 2609.64],
  [-2716.37, 2612.71],
  [-2712.46, 2616.08],
  [-2706.89, 2618.32],
  [-2692.35, 2603.8],
  [-2680.47, 2601.2],
  [-2661.68, 2606.23],
  [-2659.11, 2604.88],
  [-2657.8, 2599.93],
];
const henday = [
  [-2635.96, 2581.58],
  [-2641.25, 2584.13],
  [-2644.53, 2589.98],
  [-2642.22, 2592.49],
  [-2623.06, 2602.38],
  [-2618.44, 2610.27],
  [-2618.09, 2632.37],
  [-2613.3, 2635.56],
  [-2606.64, 2635.45],
  [-2605.78, 2632.15],
  [-2606.14, 2610.3],
  [-2601.14, 2602.15],
  [-2582.54, 2591.22],
  [-2582.21, 2585.51],
  [-2585.46, 2579.97],
  [-2588.91, 2580.49],
  [-2607.81, 2591.8],
  [-2617.25, 2591.86],
];
const centre = [
  [-2603.53, 2485.23],
  [-2626.17, 2485.6],
  [-2643.35, 2503.07],
  [-2643.22, 2529.22],
  [-2646.75, 2532.49],
  [-2637.22, 2542.13],
  [-2628.14, 2551.35],
  [-2598.58, 2550.47],
  [-2580.85, 2532.74],
  [-2584.87, 2528.71],
  [-2585.25, 2502.43],
];

const dining = [
  [-2658.62, 2464.33],
  [-2634.19, 2488.76],
  [-2625.38, 2479.87],
  [-2620.17, 2485.52],
  [-2615.3, 2485.51],
  [-2607.42, 2477.84],
  [-2615.56, 2469.71],
  [-2608.45, 2462.68],
  [-2621.21, 2449.63],
  [-2624.65, 2449.68],
  [-2624.49, 2431.58],
  [-2653.81, 2431.92],
  [-2653.7, 2464.33],
];
const link = [
  [-2690.2, 2567.16],
  [-2686.13, 2581.97],
  [-2679.02, 2588.85],
  [-2664.7, 2592.54],
  [-2659.88, 2574.6],
  [-2656.32, 2567.99],
  [-2666.05, 2558.54],
  [-2672.84, 2562.39],
];

function low(out, lod) {
  const [G, floor, sill, head, top] = [70, 72.9, 73.8, 76.5, 79.4];
  const lit = { ...sash, room: 'lobby' };
  sides(out, dining, (wall, length, i, a, b) => {
    const near = (x, z) => Math.hypot((a[0] + b[0]) / 2 - x, (a[1] + b[1]) / 2 - z) < 1.5;
    const gallery = near(-2614.8, 2456.2);
    const corner = near(-2612, 2466.2);
    const welcome = near(-2611.5, 2473.8);
    const open = gallery ? floor : 69;
    flat(wall.use(split), 0, length, open, head);
    flat(wall.use(buff), 0, length, head, top);
    if (lod < 2) for (const y of [70.9, 73.1, head]) if (y > open) flat(wall.use(frame), 0, length, y, y + 0.32, 0.05);
    if (gallery) {
      pane(wall, 0.15, length - 0.4, sill, head, 1.35, lit, { z: 0.05, frame: white, bars: [sill + 1.7], wide: 0.09 });
      const back = wall.at(0, 0, -2.4);
      flat(back.use(split), 0, length, 69, floor);
      pane(back, 1, length - 1, 70.2, 72.5, 1.6, lit, { z: 0.04, frame: white });
      wall.use(frame).face([
        [0, floor, -2.4],
        [length, floor, -2.4],
        [length, floor, 0],
        [0, floor, 0],
      ]);
      for (let k = 0; k < 5; k++)
        wall.use(split).column(0.5 + (k * (length - 1)) / 4, 69.2, -0.4, floor - 69.2, 0.33, 'plain');
    } else if (corner) {
      pane(wall, 0.4, 3, sill, head, 1.3, lit, { z: 0.05, frame: white, bars: [sill + 1.7], wide: 0.09 });
      pane(wall, 0.8, 2.2, 70.2, 72.6, 1.4, lit, { z: 0.05, frame: white });
    } else if (welcome) {
      pane(wall, 0.3, length - 0.5, sill, head, 1.4, lit, { z: 0.05, frame: white, bars: [sill + 1.7], wide: 0.09 });
      pane(wall, length * 0.45, length - 0.5, 70, 72.7, 1.4, lit, { z: 0.05, frame: white });
      if (lod < 2) {
        wall.sign(length * 0.4, sill + 2.05, 0.09, 4, 0.5, {
          text: 'WELCOME TO',
          letters: 'grotesk.bold',
          board: [240, 208, 60],
          ink: [40, 90, 60],
        });
        wall.sign(length * 0.44, sill + 1.1, 0.09, 6.6, 1, {
          text: 'RESIDENCE',
          letters: 'grotesk.bold',
          board: [238, 226, 130],
          ink: [30, 110, 84],
        });
      }
    } else if (near(-2624.6, 2440.6) && lod < 2) {
      const ink = [92, 84, 76];
      wall.sign(length * 0.24, 78, 0.06, 4.4, 0.46, {
        text: 'UNIVERSITY OF',
        letters: 'grotesk',
        board: null,
        ink,
        raised: 0.05,
      });
      wall.sign(length * 0.24, 77.3, 0.06, 4.4, 0.8, { text: 'ALBERTA', board: null, ink, raised: 0.05 });
      wall.sign(length * 0.74, 78, 0.06, 4.6, 0.62, { text: 'CONFERENCE', board: null, ink, raised: 0.05 });
      wall.sign(length * 0.74, 77.2, 0.06, 3.4, 0.62, { text: 'CENTRE', board: null, ink, raised: 0.05 });
    } else if (length > 20)
      for (let k = 0; k < 5; k++)
        pane(wall, (length * (k + 0.5)) / 5 - 1, (length * (k + 0.5)) / 5 + 1, 74.6, 76.4, 1, sash, {
          z: 0.03,
          frame: white,
        });
  });
  if (lod < 2) {
    const door = out.at(-2612.4, 0, 2469.7, -Math.PI / 2);
    door.use(split).box(0, 69.2, -0.6, 6.6, floor - 69.2, 1.2, ['bottom']);
    pane(door, -2.7, 2.7, 70, 72.5, 0.9, lit, { z: 0.04, frame: white, wide: 0.12 });
    door.use(split).box(0, floor, 0.5, 9.4, 0.3, 3.4);
    door.use(buff).box(0, floor + 0.3, 0.6, 9.8, 0.7, 3.8);
    door.sign(0, floor + 0.68, 2.56, 6.4, 0.62, {
      text: 'LISTER CENTRE',
      board: null,
      ink: [92, 84, 76],
      raised: 0.06,
    });
    if (lod === 0)
      for (let k = 0; k < 5; k++)
        door.use('gold').lathe(
          -3 + k * 1.5,
          floor + 1,
          2.2,
          [
            [0.05, 0],
            [0.05, 0.3],
            [0.2, 0.32],
            [0.12, 0.5],
            [0, 0.56],
          ],
          8,
        );
  }
  roof(out.use(buff), dining, 79.1, { parapet: 0.3 });
  sides(out, link, (wall, length) => {
    flat(wall.use(orange), 0, length, 68.6, 72.9);
    if (length > 5) pane(wall, 0.6, length - 0.6, 70, 72, 1.5, sash, { z: 0.03, frame: white });
  });
  roof(out.use(frame), link, 72.6, { parapet: 0.3 });
}

function lister(out, lod) {
  low(out, lod);
  sides(out, centre, (wall, length) => {
    flat(wall.use(orange), 0, length, 70, 78.9);
    flat(wall.use(frame), 0, length, 70, 72.6, 0.04);
    const n = Math.max(1, Math.round(length / 3));
    for (let i = 0; i < n; i++) {
      const [a, b] = [(length * i) / n + 0.5, (length * (i + 1)) / n - 0.5];
      for (const [y, h] of [
        [72.7, 1.5],
        [75.8, 2.1],
      ])
        pane(wall, a, b, y, y + h, 1.1, sash, { z: 0.04, frame: white, wide: 0.12, bars: lod ? [] : [y + h * 0.55] });
    }
    if (lod < 2)
      for (let i = 0; i <= n; i++)
        wall
          .use(buff)
          .box(Math.max(0.35, Math.min(length - 0.35, (length * i) / n)), 71.4, 0.18, 0.7, 7.4, 0.4, [
            'bottom',
            'back',
          ]);
    flat(wall.use(frame), 0, length, 78.5, 79, 0.42);
  });
  roof(out.use(frame), centre, 78.7, { parapet: 0.3 });
  const hall = [
    [-2618.6, 2504.5],
    [-2624, 2510.4],
    [-2623.5, 2522.1],
    [-2617, 2526.1],
    [-2606.6, 2526.1],
    [-2600.3, 2523.8],
    [-2599.9, 2509.8],
    [-2606.4, 2503.9],
  ];
  sides(out, hall, (wall, length) => {
    flat(wall.use(frame), 0, length, 78.6, 82.3);
    pane(wall, 0.3, length - 0.3, 79.3, 81.4, 1.6, sash, { z: 0.03, frame: white });
  });
  roof(out.use(frame), hall, 82.1, { parapet: 0.2 });
}

export const listerResidence = campus({
  id: 'uofa-lister',
  name: 'Lister Residence',
  at: [-2650, 2530],
  base: 70,
  radius: 128,
  height: 41,
  replaces: [88856, 88857, 88633, 88630, 88631, 88632, 88852],
  stop: [
    outward(centre),
    outward(kelsey),
    outward(mackenzie),
    outward(henday),
    [
      [-2661.5, 2444.2],
      [-2707.4, 2424.6],
      [-2713.3, 2438.3],
      [-2674.5, 2454],
      [-2712.9, 2470.2],
      [-2707, 2483.8],
      [-2661.3, 2464.4],
      [-2653.7, 2464.3],
      [-2653.8, 2444.1],
    ],
  ],
  build(out, lod) {
    schaffer(out, lod);
    classic(
      out,
      kelsey,
      70,
      100.9,
      [
        [-2692.5, 2503.6],
        [-2699.4, 2508.7],
        [-2699.3, 2521.5],
        [-2690.2, 2527.4],
        [-2682, 2521],
        [-2682, 2510.4],
      ],
      108,
    );
    classic(
      out,
      mackenzie,
      69.4,
      101.4,
      [
        [-2695, 2585.9],
        [-2699.4, 2593.4],
        [-2691.2, 2603.2],
        [-2681, 2600],
        [-2680.6, 2589.8],
        [-2686.6, 2583.6],
      ],
      108.7,
    );
    classic(
      out,
      henday,
      71.4,
      101.6,
      [
        [-2616.6, 2593],
        [-2622, 2602],
        [-2618.2, 2611],
        [-2606.6, 2610.4],
        [-2602, 2602],
        [-2607.6, 2593],
      ],
      108.8,
    );
    lister(out, lod);
  },
});
