// @ts-nocheck
import { campus, fins, house, roof, sides } from './kit.ts';
import { flat, inset, pane, pedway, soffit } from './south-kit.ts';

const gloss = (tint) => ({ surface: 'paint.gloss', tint, wear: 0.05, gloss: 0.55 });
const paint = {
  G: gloss([84, 146, 104]),
  B: gloss([134, 172, 200]),
  D: gloss([66, 104, 142]),
  L: gloss([160, 184, 110]),
  Y: gloss([206, 194, 108]),
  O: gloss([190, 150, 96]),
  R: gloss([162, 92, 98]),
  M: gloss([110, 52, 72]),
};
const seam = { surface: 'paint.matt', tint: [70, 84, 92], wear: 0.1 };
const grey = { surface: 'panel.metal', tint: [98, 92, 92], wear: 0.15 };
const white = { surface: 'panel.metal', tint: [236, 238, 236], wear: 0.1 };
const plant = { surface: 'paint.matt', tint: [78, 78, 86], wear: 0.2 };
const pale = { surface: 'panel.metal', tint: [206, 210, 208], wear: 0.1 };
const fin = { surface: 'panel.metal', tint: [158, 162, 164], wear: 0.15 };
const brown = { surface: 'panel.metal', tint: [112, 94, 88], wear: 0.15 };
const steel = { surface: 'steel.brushed', tint: [138, 146, 150], wear: 0.2 };
const glass = { tint: [176, 204, 220], mirror: 0.4 };
const [foot, sill, top] = [72.4, 82.45, 98];
const first = 7;
const count = 80;

const rows = [
  [97.45, 'G6 L16 Y26 O38 R49 O61 M73'],
  [96.3, 'B10 G18 L33 Y47 O54 M67 R73'],
  [95.4, 'D5 B17 G30 L42 Y53 R66 O73'],
  [93.95, 'W73'],
  [93.65, 'W2 L12 W73'],
  [92.8, 'G2 L12 W19 Y30 O32 W36 O41 R51 O59 W66 M73'],
  [92.25, 'B8 G21 O28 L32 W36 Y45 O57 M67 R73'],
  [91.05, 'D6 B14 G26 Y32 W36 L43 Y54 R65 O73'],
  [89.6, 'W73'],
  [89.25, 'W4 L11 D15 W73'],
  [88.35, 'G4 L15 W21 Y27 O32 W36 R40 W44 L47 R52 O53 W57 O62 M67 R73'],
  [87.25, 'B7 G18 B23 L31 Y40 W44 M48 O53 W57 M65 R73'],
  [86.7, 'D8 B17 G29 L40 W44 Y53 W57 R63 O73'],
  [84.75, 'W73'],
  [83.9, 'L11 W16 Y27 O39 W44 R50 O53 W57 M66 R73'],
  [82.7, 'B9 G22 L36 Y44 O57 R73'],
  [sill, 'B19 G29 M41 Y57 M73'],
];
const blinds = [
  [95.4, -7, 0],
  [95.4, 12, 16],
  [95.4, 25, 35],
  [95.4, 46, 52],
  [95.4, 69, 73],
  [91.05, 3, 10],
  [91.05, 36, 40],
  [91.05, 50, 53],
  [91.05, 62, 68],
  [86.7, -7, 1],
  [86.7, 14, 20],
  [86.7, 30, 35],
  [86.7, 49, 53],
  [86.7, 69, 73],
];

const ring = [
  [-2317.15, 2647.35],
  [-2317.53, 2473.71],
  [-2326.68, 2473.73],
  [-2326.67, 2477.67],
  [-2334.24, 2477.68],
  [-2334.24, 2476.2],
  [-2366.14, 2476.28],
  [-2365.73, 2654.12],
  [-2333.8, 2654.05],
  [-2333.83, 2643.74],
  [-2326.01, 2643.72],
  [-2326.04, 2647.37],
];
const attic = [
  [-2341.85, 2609.07],
  [-2342.84, 2615.07],
  [-2354.84, 2615.1],
  [-2356.83, 2617.1],
  [-2356.82, 2624.1],
  [-2349.81, 2626.09],
  [-2349.78, 2642.08],
  [-2333.83, 2642.5],
  [-2327.01, 2642.5],
  [-2325.6, 2480],
  [-2336.13, 2480.05],
  [-2356.13, 2482.1],
  [-2358.07, 2510.1],
  [-2355.06, 2511.1],
  [-2355.05, 2515.1],
  [-2357.05, 2516.1],
  [-2357.04, 2522.1],
  [-2350.03, 2525.09],
  [-2348.99, 2544.08],
  [-2356.99, 2545.1],
  [-2356.97, 2553.1],
  [-2349.97, 2555.09],
  [-2349.93, 2572.09],
  [-2343.92, 2577.07],
  [-2355.92, 2578.1],
  [-2355.89, 2589.1],
  [-2357.86, 2606.1],
  [-2343.85, 2607.07],
];

function panels(wall, length, s0, s1) {
  const at = (s) => (length * (s - s0)) / (s1 - s0);
  const [lo, hi] = [Math.min(s0, s1), Math.max(s0, s1)];
  const span = (a, b) => [at(Math.max(lo, a)), at(Math.min(hi, b))].sort((p, q) => p - q);
  let over = top;
  for (const [y, runs] of rows) {
    let from = -first;
    for (const run of runs.split(' ')) {
      const to = Number(run.slice(1));
      if (to > lo && from < hi) {
        const [x0, x1] = span(from, to);
        if (run[0] === 'W')
          pane(wall, x0, x1, y, over, length / Math.abs(s1 - s0), glass, {
            frame: over - y > 1 ? steel : undefined,
            wide: 0.09,
            deep: 0.03,
          });
        else flat(wall.use(paint[run[0]]), x0, x1, y, over);
      }
      from = to;
    }
    over = y;
  }
  if (wall.lod === 2) return;
  for (const [y, a, b] of blinds) {
    if (b <= lo || a >= hi) continue;
    const [x0, x1] = span(a, b);
    flat(wall.use(white), x0, x1, y - 0.55, y, 0.035);
  }
  if (wall.lod > 0) return;
  const ink = wall.use(seam);
  for (const [y] of rows) flat(ink, 0, length, y - 0.02, y + 0.02, 0.012);
  for (let s = Math.ceil(lo); s <= hi; s++)
    flat(ink, Math.max(0, at(s) - 0.02), Math.min(length, at(s) + 0.02), sill, top, 0.012);
}

function strips(wall, length) {
  const floors = [82.45, 85.5, 88.6, 91.75, 94.9, 98.2];
  const n = Math.max(1, Math.round(length / 0.8));
  pane(
    wall,
    0,
    length,
    floors[0],
    floors[5],
    1.6,
    { tint: [190, 206, 214], mirror: 0.45 },
    { bars: floors.slice(1, 5) },
  );
  if (wall.lod === 2) return flat(wall.use(pale), 0, length, 84, 96.5, 0.03);
  const like = [wall.use(pale), wall.use(white), wall.use(fin)];
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < n; i++) {
      const roll = (i * 13 + j * 29 + ((i * j) % 7) * 5) % 11;
      if (roll < 6)
        flat(like[roll % 3], (length * i) / n, (length * (i + 1)) / n, floors[j] + 0.1, floors[j + 1] - 0.1, 0.03);
    }
    flat(wall.use(fin), 0, length, floors[j] - 0.1, floors[j] + 0.1, 0.05);
  }
  if (wall.lod === 0)
    fins(like[2], 0, length, length / Math.max(1, Math.round(n / 2)), floors[0], floors[5], 0.07, 0.3);
}

export const clinicHealthAcademy = campus({
  id: 'uofa-echa',
  name: 'Edmonton Clinic Health Academy',
  at: [-2341.8, 2563.6],
  base: 72.9,
  radius: 96,
  height: 36,
  replaces: [88934],
  stop: [inset(ring, 0.9)],
  build(out, lod) {
    sides(out, ring, (wall, length, i, a, b) => {
      const share = (z) => count * ((2647.35 - z) / 173.6) - first;
      const wide = (a[0] + b[0]) / 2 < -2330;
      if (wide) strips(wall, length);
      else if (length > 100) panels(wall, length, share(a[1]), share(b[1]));
      else if (a[1] < 2560) panels(wall, length, 73, 73 - length / 2.17);
      else panels(wall, length, -7 + length / 2.17, -7);
      flat(wall.use(grey), 0, length, top, 98.35);
      if (lod < 2) flat(wall.use(white), 0, length, top - 0.03, top + 0.12, 0.04);
    });
    roof(out.use(grey), ring, 98.3, { parapet: 0 });
    out.use(grey);
    sides(out.use(grey), inset(ring, 0.35), (wall, length) => flat(wall, 0, length, 98.3, 99.35));
    roof(out.use(grey), inset(ring, 0.35), 98.9, { parapet: 0.45 });
    soffit(out.use(grey), ring, sill);
    sides(out, inset(ring, 0.95), (wall, length) => {
      pane(
        wall,
        0,
        length,
        foot,
        sill,
        1.45,
        { tint: [168, 194, 190], mirror: 0.3 },
        { frame: steel, bars: [75.6, 78.6, 80.6] },
      );
      if (lod === 2) return;
      const n = Math.max(1, Math.round(length / 1.45));
      for (let i = 0; i < n; i++) {
        const x = (length * (i + 0.5)) / n;
        const kind = (i * 7 + Math.floor(i / 5)) % 6;
        if (kind === 0)
          flat(
            wall.use({ surface: 'panel.metal', tint: [132, 122, 60], wear: 0.2 }),
            x - 0.4,
            x + 0.4,
            foot,
            sill,
            0.05,
          );
        else if (kind < 3)
          flat(
            wall.use({ surface: 'panel.metal', tint: [190, 186, 178], wear: 0.2 }),
            x - 0.3,
            x + 0.3,
            foot,
            sill,
            0.05,
          );
      }
      if (lod === 0)
        fins(
          wall.use({ surface: 'panel.metal', tint: [178, 174, 168], wear: 0.2 }),
          0.3,
          length - 0.3,
          0.73,
          foot,
          sill,
          0.12,
          0.34,
        );
    });
    if (lod < 2) {
      const door = out.at(-2326.6, 0, 2476.9, Math.PI);
      flat(door.use(brown), 0, 7.6, foot, 82.4);
      flat(door.use(brown), -0.2, 7.6, 78.3, 79.7, 1.4);
      pane(door, 1.4, 4.4, foot, 78.3, 0.75, { tint: [150, 166, 170] }, { z: 0.05, frame: white, bars: [76.3] });
    }
    pedway(out, [-2317.4, 2499.4], [-2265.6, 2501.1], 78.9, 83.5, 4.4, {
      metal: pale,
      pier: { surface: 'concrete', tint: [178, 174, 164] },
      piers: [9, 43],
    });
    house(out.use(plant), attic, 98.3, 105.1, 'roof.gravel');
    house(
      out.use(plant),
      [
        [-2350.8, 2495.5],
        [-2350.8, 2508.8],
        [-2340.6, 2508.8],
        [-2340.6, 2495.5],
      ],
      105.1,
      108.6,
      'roof.gravel',
    );
    house(
      out.use(plant),
      [
        [-2350.8, 2591.5],
        [-2350.8, 2604.7],
        [-2340.6, 2604.7],
        [-2340.6, 2591.5],
      ],
      105.1,
      108.6,
      'roof.gravel',
    );
  },
});
