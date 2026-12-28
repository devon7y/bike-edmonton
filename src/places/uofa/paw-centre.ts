// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { box, flat, louvre, mullion, pane } from './south-kit.ts';

const shingle = { surface: 'panel.metal', tint: [218, 220, 222], wear: 0.04, gloss: 0.3 };
const edge = { surface: 'panel.metal', tint: [186, 189, 192], wear: 0.1 };
const white = { surface: 'panel.metal', tint: [226, 228, 228], wear: 0.06 };
const black = { surface: 'panel.metal', tint: [52, 54, 58], wear: 0.1 };
const lattice = { surface: 'paint.gloss', tint: [196, 206, 198] };
const green = { tint: [96, 134, 122], mirror: 0.4 };
const smoke = { tint: [70, 78, 86], mirror: 0.45 };
const ground = 73.6;
const [cx, cz] = [-2323.6, 2374.2];

const steps = [
  [73.6, 11.7],
  [77, 12.8],
  [80.5, 13.9],
  [84, 14.9],
  [87.5, 15.7],
  [90.6, 16.2],
];
const wide = (y) => {
  for (let i = 0; i + 1 < steps.length; i++)
    if (y <= steps[i + 1][0])
      return steps[i][1] + ((y - steps[i][0]) / (steps[i + 1][0] - steps[i][0])) * (steps[i + 1][1] - steps[i][1]);
  return Math.min(16.5, 16.2 + (y - 90.6) * 0.1);
};
const rim = (az) => 94.9 + 4.3 * Math.cos(((az - 75) * Math.PI) / 180);
const on = (az, t, out = 0) => {
  const y = ground + (rim(az) - ground) * t;
  const r = wide(y) + out;
  return [cx + r * Math.sin((az * Math.PI) / 180), y, cz - r * Math.cos((az * Math.PI) / 180)];
};
const left = (t) => 157.5 - 11.5 * t;
const right = (t) => 97 + 14 * t;

function drum(out, lod) {
  const [around, up] = lod === 2 ? [20, 4] : lod === 1 ? [36, 8] : [60, 12];
  const skin = out.use(shingle);
  const at = (i, t) => left(t) + ((360 - left(t) + right(t)) * i) / around;
  for (let i = 0; i < around; i++)
    for (let j = 0; j < up; j++) {
      const [t, t2] = [j / up, (j + 1) / up];
      skin.face([on(at(i, t), t), on(at(i, t2), t2), on(at(i + 1, t2), t2), on(at(i + 1, t), t)]);
    }
  const [m, n] = lod === 2 ? [2, 3] : [6, 14];
  const glass = (i, t) => right(t) + ((left(t) - right(t)) * i) / m;
  for (let i = 0; i < m; i++)
    for (let j = 0; j < n; j++) {
      const [t, t2] = [j / n, (j + 1) / n];
      out.glass(
        [
          on(glass(i + 1, t), t, -0.1),
          on(glass(i, t), t, -0.1),
          on(glass(i, t2), t2, -0.1),
          on(glass(i + 1, t2), t2, -0.1),
        ],
        { ...green, room: 'none' },
      );
    }
  if (lod < 2) {
    const bar = out.use(lattice);
    const thick = lod ? 0.09 : 0.07;
    const sides = lod ? 3 : 5;
    const rows = Array.from({ length: n + 1 }, (_, j) => j / n);
    for (let i = 0; i <= m; i++)
      bar.tube(
        rows.filter((_, j) => j % 2 === 0).map((t) => on(glass(i, t), t, 0.02)),
        i % m ? thick : thick * 2.2,
        sides,
      );
    for (const t of rows)
      bar.tube(
        [0, 1, 2, 3, 4, 5, 6].filter((i) => lod === 0 || i % 2 === 0).map((i) => on(glass(i, t), t, 0.02)),
        thick * 0.8,
        sides,
      );
    if (lod === 0)
      for (let j = 0; j + 2 <= n; j += 2)
        for (const i of [0, 2, 4]) {
          const [t, t2] = [j / n, (j + 2) / n];
          bar.tube([on(glass(i, t), t, 0), on(glass(i + 2, t2), t2, 0)], 0.06, 4);
          bar.tube([on(glass(i + 2, t), t, 0), on(glass(i, t2), t2, 0)], 0.06, 4);
        }
  }
  if (lod === 0) {
    const ink = out.use(edge);
    for (const way of [-1, 1])
      for (let k = 0; k < 46; k++)
        for (let j = 0; j < 10; j++) {
          const spot = (q) =>
            left(q / 10) + ((((k / 46 + (way * q) / 40) % 1) + 1) % 1) * (360 - left(q / 10) + right(q / 10));
          const [a, b] = [spot(j), spot(j + 1)];
          if (Math.abs(a - b) > 40) continue;
          const [p, q] = [on(a, j / 10, 0.02), on(b, (j + 1) / 10, 0.02)];
          const [p2, q2] = [on(a + 0.09, j / 10, 0.02), on(b + 0.09, (j + 1) / 10, 0.02)];
          ink.face([p2, p, q, q2]);
        }
  }
  const top = Array.from({ length: 36 }, (_, i) => on(i * 10, 1, 0));
  out.use(edge).face([...top].reverse().map(([x, y, z]) => [x, y - 0.25, z]));
}

export const pawCentre = campus({
  id: 'uofa-paw',
  name: 'Physical Activity and Wellness Centre',
  at: [-2336, 2354],
  base: 73.3,
  radius: 54,
  height: 28,
  replaces: [88916],
  stop: [
    box(-2370, -2357, 2316.6, 2377),
    box(-2357, -2316, 2341.4, 2377),
    Array.from({ length: 16 }, (_, i) => [
      cx + 11.6 * Math.cos((i * Math.PI) / 8),
      cz + 11.6 * Math.sin((i * Math.PI) / 8),
    ]),
  ],
  build(out, lod) {
    drum(out, lod);
    const hall = box(-2360, -2316.2, 2341.5, 2376.8);
    sides(out, hall, (wall, length) => {
      pane(wall, 0, length, ground, 81.4, 1.5, smoke, {
        frame: { ...black, tint: [110, 114, 118] },
        bars: [74.4, 76.6, 78.8],
      });
      flat(wall.use(black), 0, length, 81.4, 82.7, 0.05);
    });
    roof(out.use(black), hall, 82.4, { parapet: 0.3 });
    const bar = box(-2370.2, -2357.2, 2316.6, 2376.8);
    sides(out, bar, (wall, length, i) => {
      flat(wall.use(white), 0, length, 82, 93.4);
      flat(wall.use(black), 0, length, ground, 82);
      if (lod < 2) for (const y of [84.8, 87.6, 90.4]) flat(wall.use(edge), 0, length, y, y + 0.04, 0.012);
      if (i === 0) {
        pane(wall, 0, 2, 82, 93.2, 2, smoke, { z: 0.03, frame: mullion, bars: [84.8, 87.6, 90.4] });
        pane(wall, 2.4, length, 74.4, 81.4, 1.5, smoke, { z: 0.03, frame: mullion, bars: [76.6, 78.8] });
        louvre(wall, 6, 11.4, 88.9, 91.8);
      }
      if (i === 3) {
        pane(wall, length - 2.4, length, 82, 93.2, 1.2, smoke, { z: 0.03, frame: mullion, bars: [84.8, 87.6, 90.4] });
        pane(wall, 1, length - 1, 75, 78.4, 2, smoke, { z: 0.03, frame: mullion });
      }
    });
    roof(out.use(white), bar, 93, { parapet: 0.4 });
    const door = box(-2317, -2308.6, 2343, 2358.6);
    sides(out, door, (wall, length, i) => {
      flat(wall.use(white), 0, length, ground, 78);
      if (i === 1 || i === 0)
        for (const [a, b] of length > 12
          ? [
              [0.4, 3.2],
              [8.2, length - 0.5],
            ]
          : [
              [0.2, 3.8],
              [6.6, length - 0.3],
            ])
          pane(wall, a, b, 74.4, 77.3, 1.4, smoke, { z: 0.03, frame: black, bars: [76.8] });
      if (i === 0) flat(wall.use(edge), 4, 4.9, ground, 77.6, 0.04);
    });
    house(out.use(white), box(-2319, -2310.4, 2341.6, 2353.4), 78.6, 82.4, 'roof.gravel');
    const eave = box(-2317, -2307.2, 2342, 2359.8);
    out.use(black).prism(eave, 77.6, 78.7, { top: 'roof.gravel', bottom: true });
    const face = out.at(-2307.2, 0, 2359.8, -Math.PI / 2).upTo(1);
    out
      .upTo(1)
      ?.at(-2317, 0, 2359.8)
      .sign(6.4, 78.15, 0.04, 5.6, 0.55, { text: 'VAN VLIET COMPLEX', board: null, ink: [236, 236, 232] });
    face?.sign(5.4, 78.15, 0.04, 7.4, 0.4, {
      text: 'PHYSICAL ACTIVITY AND WELLNESS CENTRE',
      board: null,
      ink: [236, 236, 232],
    });
  },
});
