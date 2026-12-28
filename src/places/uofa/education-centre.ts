// @ts-nocheck
import { campus, fins, house, roof, sides } from './kit.ts';
import { box, flat, louvre, mullion, pane, soffit } from './south-kit.ts';

const cream = { surface: 'concrete.precast', tint: [226, 223, 212], wear: 0.25 };
const joint = { surface: 'paint.matt', tint: [188, 178, 160] };
const fin = { surface: 'concrete.precast', tint: [236, 233, 224], wear: 0.25 };
const skin = { surface: 'panel.stone', tint: [232, 227, 212], wear: 0.2 };
const black = { surface: 'panel.metal', tint: [54, 52, 50], wear: 0.2 };
const base = { surface: 'brick.painted', tint: [92, 80, 72], wear: 0.3 };
const dark = { tint: [66, 74, 82], mirror: 0.4 };

function bands(wall, length, y0, y1, sills, high = 2.1) {
  let from = y0;
  for (const y of [...sills, y1]) {
    flat(wall.use(from === y0 ? base : cream), 0, length, from, y);
    if (y < y1)
      pane(wall, 0, length, y, y + high, 1.35, dark, { z: -0.15, frame: { ...mullion, tint: [150, 150, 144] } });
    if (y < y1 && wall.lod < 2) for (const e of [y - 0.16, y + high]) flat(wall.use(fin), 0, length, e, e + 0.16, 0.06);
    from = y + high;
  }
  if (wall.lod > 0) return;
  const n = Math.max(1, Math.round(length / 5.4));
  for (let i = 1; i < n; i++)
    for (const [k, y] of sills.entries())
      flat(
        wall.use(joint),
        (length * i) / n - 0.02,
        (length * i) / n + 0.02,
        y + high + 0.2,
        (sills[k + 1] ?? y1) - 0.2,
        0.012,
      );
}

function slots(wall, length) {
  flat(wall.use(cream), 0, length, 74.6, 107.4);
  const rows = [103.2, 99, 94.8];
  for (const [x0, x1] of [
    [1, 3.9],
    [length * 0.33, length * 0.33 + 2.7],
    [length * 0.4, length * 0.65],
    [length * 0.67, length * 0.67 + 2.5],
    [length - 3.4, length - 0.8],
  ]) {
    for (const y of rows)
      pane(wall, x0, x1, y, y + 1.9, 1.35, dark, { z: 0.03, frame: { ...mullion, tint: [150, 150, 144] } });
    if (x1 - x0 < 5) flat(wall.use(black), x0, x1, 86, 91.2, 0.03);
  }
  if (wall.lod === 0)
    for (let x = 6; x < length - 4; x += 6) flat(wall.use(joint), x - 0.02, x + 0.02, 74.6, 107, 0.012);
}

function mural(wall, x0, y0) {
  const [n, m] = wall.lod === 2 ? [5, 4] : [15, 14];
  const [w, h] = [36.6 / n, 17.1 / m];
  let s = 1987;
  const roll = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const pick = (u, v) => {
    const r = roll();
    if (Math.abs(v - 0.5 - (u - 0.68) * 0.9) < 0.12 && u > 0.6) return r < 0.6 ? [204, 58, 84] : [226, 128, 142];
    if (v < 0.24) return r < 0.4 ? [198, 146, 178] : r < 0.7 ? [92, 116, 104] : [112, 92, 160];
    if (u > 0.55 && v < 0.5) return r < 0.6 ? [206, 206, 190] : [126, 170, 200];
    if (u > 0.2 && u < 0.37) return r < 0.6 ? [196, 212, 230] : [122, 170, 214];
    if (u >= 0.37 && u < 0.52) return r < 0.7 ? [38, 74, 176] : [64, 118, 200];
    if (u <= 0.2) return r < 0.45 ? [66, 112, 104] : r < 0.8 ? [58, 132, 180] : [40, 66, 120];
    return r < 0.6 ? [44, 112, 188] : [104, 160, 206];
  };
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const [u, v] = [(i + 0.5) / n, (j + 0.5) / m];
      const tint = pick(u + (roll() - 0.5) * 0.2, v + (roll() - 0.5) * 0.16).map((t) => t * 0.78 + 36);
      const edge = Math.min(u * n, (1 - u) * n, (v * m) / 0.8, ((1 - v) * m) / 0.8);
      if (wall.lod < 2 && edge < 1.1 && roll() < 0.45) continue;
      flat(
        wall.use({ surface: 'paint.matt', tint, wear: 0.2 }),
        x0 + i * w,
        x0 + (i + 1) * w,
        y0 + j * h,
        y0 + (j + 1) * h,
        0.05,
      );
      if (wall.lod === 0) {
        const [a, b, c] = [roll() * h * 0.6, roll() * h * 0.6, 0.12 + roll() * 0.4];
        const k = tint.map((t) => Math.min(250, t * (roll() < 0.5 ? 0.74 : 1.25)));
        wall.use({ surface: 'paint.matt', tint: k, wear: 0.2 }).face([
          [x0 + i * w, y0 + j * h + a, 0.06],
          [x0 + (i + 1) * w, y0 + j * h + b, 0.06],
          [x0 + (i + 1) * w, y0 + j * h + b + c, 0.06],
          [x0 + i * w, y0 + j * h + a + c * 1.4, 0.06],
        ]);
      }
    }
}

function low(out, ring, y0, y1, sills, high) {
  sides(out, ring, (wall, length) => bands(wall, length, y0, y1, sills, high));
  roof(out.use(cream), ring, y1 - 0.4, { parapet: 0.4 });
}

export const educationCentre = campus({
  id: 'uofa-education',
  name: 'Education Centre',
  at: [-2136, 2330],
  base: 74.6,
  radius: 92,
  height: 51,
  replaces: [227338, 227339],
  stop: [
    box(-2208, -2073, 2356, 2378.5),
    box(-2159, -2122, 2356, 2385),
    box(-2147, -2101, 2265, 2327),
    box(-2147, -2116, 2327, 2359),
  ],
  build(out, lod) {
    const wings = [box(-2208.4, -2159, 2355.8, 2378.6), box(-2121.6, -2073, 2355.9, 2377.3)];
    for (const ring of wings) low(out, ring, 74.8, 93.8, [77.6, 81.9, 86.2, 90.1]);
    const tower = box(-2159.4, -2121.8, 2359.2, 2385);
    sides(out, tower, (wall, length, i) => {
      const y0 = i === 2 || i === 0 ? 78.8 : 75;
      if (i === 1 || i === 3) {
        const [a, b] = [length * 0.435, length * 0.6];
        flat(wall.use(skin), 0, a, y0, 120.4);
        flat(wall.use(skin), b, length, y0, 120.4);
        flat(wall.use(black), a, b, y0, 120.4, -0.1);
        for (let f = 0; f < 10; f++)
          pane(wall, a + 0.2, b - 0.2, 80.4 + f * 3.9, 82 + f * 3.9, 1.3, dark, { z: -0.06, frame: mullion });
        louvre(wall, i === 3 ? 0.6 : b + 0.6, i === 3 ? a - 0.4 : length - 0.6, 115.6, 118.2);
        if (lod === 0) {
          const ink = wall.use(joint);
          for (let x = 0.75; x < length; x += 0.75)
            if (x < a - 0.2 || x > b + 0.2) flat(ink, x - 0.03, x + 0.03, y0, 120.2, 0.012);
          for (let y = 79; y < 120; y += 3.9)
            for (const [p, q] of [
              [0, a],
              [b, length],
            ])
              flat(ink, p, q, y - 0.03, y + 0.03, 0.014);
        }
        return;
      }
      const n = 13;
      const step = length / n;
      flat(wall.use(skin), 0, length, y0, 120.4, -0.2);
      for (let k = 0; k < n; k++) {
        const x = step * k + 0.24;
        if (lod === 2) {
          flat(wall.use(black), x, x + step - 0.48, y0, 119.6, -0.17);
          continue;
        }
        flat(wall.use(black), x, x + step - 0.48, y0, 119.9, -0.17);
        for (let f = 0; f < 10; f++) {
          const y = y0 + 0.15 + f * 4.1 + (k % 2 ? 2.05 : 0);
          if (y + 2 < 120)
            pane(
              wall,
              x + 0.05,
              x + step - 0.53,
              y,
              y + 1.95,
              step,
              { ...dark, tint: [150, 160, 166] },
              { z: -0.14, frame: lod ? undefined : mullion },
            );
        }
      }
      fins(wall.use(fin), 0, length, step, y0, 120.4, lod === 2 ? 0.4 : 0.42, 0.14);
    });
    roof(out.use(cream), tower, 120, { parapet: 0.4 });
    soffit(out.use(cream), tower, 78.8);
    house(out.use(cream), box(-2150, -2125.4, 2367.6, 2377), 120, 124.2, 'roof.gravel');
    if (lod === 0)
      sides(out, box(-2150, -2125.4, 2367.6, 2377), (wall, length) =>
        fins(wall.use(fin), 0.4, length - 0.4, 1.1, 120.6, 124, 0.4, 0.2),
      );
    sides(out, box(-2158, -2123, 2361, 2383), (wall, length) =>
      pane(wall, 0, length, 74.8, 78.8, 2, dark, { frame: mullion, bars: [77.4] }),
    );
    out.use(cream).box(-2140.6, 79.4, 2386.6, 26.4, 0.7, 4.2);
    if (lod < 2)
      for (const x of [-2152, -2144.4, -2136.8, -2129.2])
        out.use(fin).box(x, 74.8, 2388, 0.45, 4.6, 0.45, ['top', 'bottom']);
    const north = box(-2147.2, -2101, 2265, 2325);
    sides(out, north, (wall, length, i, a, b) => {
      if (length > 50) return slots(wall, length);
      if (a[1] > 2300) return bands(wall, length, 74.6, 107.4, [77.6, 81.9, 86.2, 90.5, 94.8, 99.1, 103.2]);
      flat(wall.use(cream), 0, length, 74.6, 107.4);
      mural(wall, 2.4, 88.4);
    });
    roof(out.use(cream), north, 107, { parapet: 0.4 });
    house(out.use(cream), box(-2148.1, -2137, 2267.3, 2286.3), 107, 114, 'roof.gravel');
    low(out, box(-2147, -2117, 2324, 2359.4), 74.6, 85.8, [77.6, 81.9]);
  },
});
