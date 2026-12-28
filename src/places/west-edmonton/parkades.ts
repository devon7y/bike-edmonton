// @ts-nocheck

import { outward } from '../uofa/kit.ts';
import { run } from '../uofa/facade.ts';
import { plate } from '../lrt/kit.ts';
import { RING } from './outline.ts';
import {
  cast,
  char,
  column,
  dim,
  link,
  look,
  mark,
  mass,
  mast,
  part,
  piece,
  rect,
  silver,
  white,
  words,
  yellow,
} from './kit.ts';

const deckSkin = look('stucco', [172, 164, 144], 0.5);
const wallSkin = look('stucco', [176, 166, 142], 0.35);
const under = look('stucco', [124, 118, 108], 0.4);
const red = look('paint.gloss', [190, 36, 36], 0.2);

const nearest = (p, a, b) => {
  const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t);
};
const toRing = (p, ring) =>
  ring.reduce((best, a, i) => Math.min(best, nearest(p, a, ring[(i + 1) % ring.length])), 1e9);
const inside = ([x, z], ring) => {
  let odd = false;
  ring.forEach(([x0, z0], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length];
    if (z0 > z !== z1 > z && x < x0 + ((x1 - x0) * (z - z0)) / (z1 - z0)) odd = !odd;
  });
  return odd;
};

function deck(out, ground, { ring, cuts, level, gaps = [], solid = [], rails = [], lamps = 33, first = 50 }) {
  const lod = out.lod;
  const parts = cuts.map((c) => part(c, ring)).filter((p) => p.length > 2);
  for (const p of parts) {
    plate(
      out,
      deckSkin,
      p.map(([x, z]) => [x, level(x, z), z]),
    );
    if (lod < 2)
      plate(
        out,
        under,
        p.map(([x, z]) => [x, level(x, z) - 0.45, z]),
        false,
      );
    const round = outward(p);
    round.forEach((a, i) => {
      const b = round[(i + 1) % round.length];
      const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (long < 0.4 || toRing(mid, ring) > 0.3 || toRing(mid, RING) < 2.6 || inside(mid, RING)) return;
      let pieces = [[0, long]];
      for (const [x, z, r] of gaps) {
        const t = ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / long;
        const d = Math.hypot(a[0] + ((b[0] - a[0]) * t) / long - x, a[1] + ((b[1] - a[1]) * t) / long - z);
        if (d >= r) continue;
        const w = Math.sqrt(r * r - d * d);
        pieces = pieces.flatMap(([u, v]) =>
          t + w <= u || t - w >= v
            ? [[u, v]]
            : [
                [u, t - w],
                [t + w, v],
              ].filter(([m, n]) => n - m > 0.3),
        );
      }
      const [h, k] = [level(...a), level(...b)];
      const at = (x) => h + ((k - h) * x) / long;
      run(out, a, b, (wall) => {
        for (const [u, v] of pieces) {
          const strip = (lo, hi, z, back) => {
            const f = [
              [u, at(u) + lo, z],
              [v, at(v) + lo, z],
              [v, at(v) + hi, z],
              [u, at(u) + hi, z],
            ];
            wall.use(wallSkin).face(back ? f.reverse() : f);
          };
          strip(-0.95, 0.95, 0.02);
          if (lod === 2) continue;
          strip(-0.45, 0.95, -0.25, true);
          wall.use(wallSkin).face([
            [u, at(u) + 0.95, 0.02],
            [v, at(v) + 0.95, 0.02],
            [v, at(v) + 0.95, -0.25],
            [u, at(u) + 0.95, -0.25],
          ]);
          if (lod === 0) {
            for (let x = Math.ceil(u / 9) * 9; x < v; x += 9)
              wall.use(dim).face([
                [x - 0.04, at(x) - 0.95, 0.03],
                [x + 0.04, at(x) - 0.95, 0.03],
                [x + 0.04, at(x) + 0.95, 0.03],
                [x - 0.04, at(x) + 0.95, 0.03],
              ]);
          }
        }
      });
    });
  }
  for (const line of solid) {
    for (let i = 0; i + 1 < line.length; i++)
      run(out, line[i], line[i + 1], (wall, long) => {
        const h = level(...line[i]) - 0.9;
        const k = level(...line[i + 1]) - 0.9;
        wall.use(wallSkin).face([
          [0, 73.8, 0],
          [long, 73.8, 0],
          [long, k, 0],
          [0, h, 0],
        ]);
      });
    out.stop(line);
  }
  if (lod === 2) return;
  for (const line of rails) {
    for (let i = 0; i + 1 < line.length; i++)
      run(out, line[i], line[i + 1], (wall, long) => {
        const [h, k] = [ground(...line[i]), ground(...line[i + 1])];
        wall.use(yellow).railing(
          [
            [0, h + 0.1, 0],
            [long, k + 0.1, 0],
          ],
          1.1,
          lod === 0 ? 'picket' : 'pipe',
        );
        wall.use(yellow).box(long / 2, Math.min(h, k) - 0.1, 0.35, long, 0.28, 0.2, ['bottom']);
      });
    out.stop(line);
  }
  const [xs, zs] = [ring.map((p) => p[0]), ring.map((p) => p[1])];
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  const all = parts;
  const over = (x, z) => all.some((p) => inside([x, z], p)) && toRing([x, z], ring) > 0.7 && !inside([x, z], RING);
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2];
  const step = lod === 0 ? 9 : 18;
  for (let u = x0 - 12; u < x1 + 12; u += 16)
    for (let v = z0 - 12; v < z1 + 12; v += step) {
      const [x, z] = [u - (v - cz) * 0.066, v + (u - cx) * 0.066];
      if (!over(x, z)) continue;
      const g = ground(x, z);
      const h = level(x, z) - 0.45;
      if (h - g > 0.8) column(out, x, z, g - 0.1, h);
      if (lod > 0 || h - g < 1.5) continue;
      const [x2, z2] = [x - step * 0.066, z + step];
      if (over(x2, z2))
        run(out, [x, z], [x2, z2], (w, long) => {
          const k = level(x2, z2) - 0.45;
          for (const [d, turn] of [
            [0.28, false],
            [-0.28, true],
          ]) {
            const f = [
              [0, h - 0.5, d],
              [long, k - 0.5, d],
              [long, k, d],
              [0, h, d],
            ];
            w.use(under).face(turn ? f.reverse() : f);
          }
          w.use(under).face([
            [0, h - 0.5, -0.28],
            [long, k - 0.5, -0.28],
            [long, k - 0.5, 0.28],
            [0, h - 0.5, 0.28],
          ]);
        });
      if (over(x + 8, z))
        out.use(look('plastic', [246, 240, 214])).box(x + 8, level(x + 8, z) - 0.62, z, 1.3, 0.14, 0.3);
    }
  let n = first;
  for (let u = x0 + 14; u < x1; u += lamps)
    for (let v = z0 + 15; v < z1; v += lamps) {
      const [x, z] = [u - (v - cz) * 0.066, v + (u - cx) * 0.066];
      if (over(x, z) && toRing([x, z], ring) > 4)
        mast(out, x, z, level(x, z), { high: 9.5, text: `${n}-${'ABCD'[Math.round((v - z0) / lamps) % 4]}` });
      if (v + lamps >= z1) n++;
    }
}

function ramp(out, ground, points, wide = 7.4, { posts = true } = {}) {
  const side = points.map((p, i) => {
    const [a, b] = [points[Math.max(0, i - 1)], points[Math.min(points.length - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  });
  const at = (i, w, d = 0) => [points[i][0] + side[i][0] * w, points[i][2] + d, points[i][1] + side[i][1] * w];
  const h = wide / 2;
  for (let i = 0; i + 1 < points.length; i++) {
    const j = i + 1;
    plate(out, look('ground.asphalt', [186, 183, 178], 0.5), [at(i, -h), at(j, -h), at(j, h), at(i, h)]);
    plate(out, under, [at(i, -h, -0.7), at(j, -h, -0.7), at(j, h, -0.7), at(i, h, -0.7)], false);
    for (const s of [-1, 1]) {
      const [p, q] = s < 0 ? [i, j] : [j, i];
      out.use(wallSkin).face([at(q, s * h, -0.9), at(p, s * h, -0.9), at(p, s * h, 0.95), at(q, s * h, 0.95)]);
      if (out.lod === 2) continue;
      const k = s * (h - 0.25);
      out.use(wallSkin).face([at(p, k, 0), at(q, k, 0), at(q, k, 0.95), at(p, k, 0.95)]);
      plate(out, wallSkin, [at(p, s * h, 0.95), at(q, s * h, 0.95), at(q, k, 0.95), at(p, k, 0.95)]);
      if (out.lod === 0)
        out
          .use(yellow)
          .face([at(p, k * 0.995, 0), at(q, k * 0.995, 0), at(q, k * 0.995, 0.22), at(p, k * 0.995, 0.22)]);
    }
  }
  if (posts && out.lod < 2)
    for (let i = 1; i < points.length; i++) {
      const [x, z, y] = points[i];
      const g = ground(x, z);
      if (y - g > 2.4)
        for (const s of [-1, 1])
          column(out, x + side[i][0] * s * (h - 1), z + side[i][1] * s * (h - 1), g, y - 0.7, 0.8);
    }
  const low = points.map((p, i) => i).filter((i) => points[i][2] - ground(points[i][0], points[i][1]) < 3.1);
  let group = [];
  const close = () => {
    if (group.length > 1) {
      const ring = [...group.map((i) => at(i, -h)), ...[...group].reverse().map((i) => at(i, h))].map((p) => [
        p[0],
        p[2],
      ]);
      out.stop([...ring, ring[0]]);
      for (const s of [-1, 1])
        for (let k = 0; k + 1 < group.length; k++) {
          const [p, q] = s < 0 ? [group[k], group[k + 1]] : [group[k + 1], group[k]];
          const f = (i) => ground(points[i][0] + side[i][0] * s * h, points[i][1] + side[i][1] * s * h) - 0.4;
          const [a, b] = [at(p, s * h, -0.8), at(q, s * h, -0.8)];
          if (a[1] - f(p) > 0.05 || b[1] - f(q) > 0.05)
            out.use(wallSkin).face([[b[0], f(q), b[2]], [a[0], f(p), a[2]], a, b]);
        }
    }
    group = [];
  };
  low.forEach((i) => {
    if (group.length && i !== group[group.length - 1] + 1) close();
    group.push(i);
  });
  close();
}

function gantry(out, ground, a, b, high = 3) {
  if (out.lod === 2) return;
  run(out, a, b, (w, long) => {
    const g = Math.max(ground(...a), ground(...b));
    for (const x of [0, long]) {
      w.use(yellow).box(x, g - 0.5, 0, 0.2, high + 0.7, 0.2);
      if (out.lod === 0)
        for (const s of [-1, 1])
          w.use(yellow).tube(
            [
              [x, g + 1.2, 0],
              [x + s * 0.7, g, 0.35],
            ],
            0.05,
            5,
          );
    }
    w.use(yellow).box(long / 2, g + high, 0, long + 0.3, 0.22, 0.22);
    w.use(red).box(long / 2, g + high - 0.55, 0.02, Math.min(6, long - 0.8), 0.5, 0.12);
    for (const t of [0, Math.PI])
      words(w.at(long / 2, 0, 0.02, t), 0, g + high - 0.3, 0.07, Math.min(5.4, long - 1.2), 0.28, 'HEIGHT RESTRICTION');
  });
}

function stairs(out, ground, x, z, yaw, top) {
  if (out.lod === 2) return;
  const w = out.at(x, 0, z, yaw);
  const g = ground(x, z);
  const n = Math.round((top - g) / 0.36);
  const run_ = n * 0.3;
  const step = out.lod === 0 ? 1 : 2;
  for (let i = 0; i < n; i += step)
    w.use(yellow).box((i * run_) / n, g + ((i + 1) * (top - g)) / n - 0.05, 0, 0.32 * step, 0.06, 1.3);
  for (const s of [-0.68, 0.68]) {
    w.use(yellow).tube(
      [
        [0, g, s],
        [run_, top, s],
      ],
      0.09,
      4,
    );
    w.use(yellow).tube(
      [
        [0, g + 1.05, s],
        [run_, top + 1.05, s],
      ],
      0.04,
      4,
    );
    if (out.lod === 0)
      for (let i = 0; i <= n; i += 3) w.use(yellow).box((i * run_) / n, g + (i * (top - g)) / n, s, 0.05, 1.05, 0.05);
  }
}

const EAST = [
  [-8402, 2322.2],
  [-8404, 2351.6],
  [-8407.2, 2402.6],
  [-8410.4, 2449.6],
  [-8344, 2454.5],
  [-8347.8, 2515.6],
  [-8353.1, 2585.6],
  [-8403.7, 2581.8],
  [-8408.8, 2581.5],
  [-8411.2, 2610.9],
  [-8415.8, 2679.3],
  [-8418, 2708.5],
  [-8286.3, 2718.2],
  [-8280.1, 2608.8],
  [-8338.6, 2604.7],
  [-8337.8, 2594.1],
  [-8337.2, 2581.2],
  [-8336.8, 2575.3],
  [-8290.4, 2578.7],
  [-8284.6, 2574],
  [-8280.4, 2507.9],
  [-8280.1, 2500.7],
  [-8275, 2423.2],
  [-8315.9, 2420.3],
  [-8314.4, 2401.2],
  [-8281.3, 2403.4],
  [-8275.7, 2330.4],
];
const eastLevel = (x) => 78.65 + (-8290 - x) * 0.0212;

export const eastNorth = piece({
  id: 'parkade-east-n',
  name: 'East parkade, north part',
  at: [-8343, 2413],
  radius: 115,
  height: 18,
  replaces: [53499],
  build(out, lod, ground) {
    deck(out, ground, {
      ring: EAST,
      cuts: [
        [
          [-8430, 2300],
          [-8430, 2503],
          [-8250, 2503],
          [-8250, 2300],
        ],
      ],
      level: eastLevel,
      gaps: [
        [-8315, 2411, 6],
        [-8280.5, 2500, 9],
      ],
      first: 58,
    });
    ramp(
      out,
      ground,
      [
        [-8258, 2399, 76],
        [-8263, 2405, 76.4],
        [-8272, 2410.5, 76.9],
        [-8282, 2412.6, 77.8],
        [-8293, 2412, 78.4],
        [-8304, 2411.6, 78.9],
        [-8316, 2411, 79.25],
      ],
      8,
    );
    ramp(
      out,
      ground,
      [
        [-8270, 2478, 77.5],
        [-8274, 2488, 78],
        [-8281, 2496, 78.5],
      ],
      7,
      { posts: false },
    );
    link(out, [-8426.5, 2409.6], [-8407, 2411], 11);
    link(out, [-8418, 2349.8], [-8403.8, 2350.8], 3);
    link(out, [-8391, 2449.8], [-8392, 2462.6], 11);
    gantry(out, ground, [-8262, 2447], [-8272, 2449]);
    gantry(out, ground, [-8274, 2397.6], [-8274, 2406.6]);
    stairs(out, ground, -8411.6, 2386, Math.PI / 2, 80.9);
    stairs(out, ground, -8273, 2352, -Math.PI / 2, 78.3);
  },
});

export const eastSouth = piece({
  id: 'parkade-east-s',
  name: 'East parkade, south part, and flyover from 170 Street',
  at: [-8345, 2608],
  radius: 150,
  height: 18,
  build(out, lod, ground) {
    deck(out, ground, {
      ring: EAST,
      cuts: [
        [
          [-8430, 2503],
          [-8430, 2730],
          [-8250, 2730],
          [-8250, 2503],
        ],
      ],
      level: eastLevel,
      gaps: [
        [-8338, 2594, 8.5],
        [-8357, 2713, 5.5],
      ],
      first: 62,
    });
    ramp(
      out,
      ground,
      [
        [-8235.5, 2700, 76.4],
        [-8237, 2683, 76.7],
        [-8238, 2662, 77.1],
        [-8238, 2642, 78],
        [-8238, 2624, 79.1],
        [-8239.6, 2611, 79.7],
        [-8245.5, 2602.8, 79.9],
        [-8256, 2599, 79.7],
        [-8267, 2596.6, 79.6],
      ],
      8,
    );
    ramp(
      out,
      ground,
      [
        [-8264, 2598.4, 79.6],
        [-8281, 2598.4, 79.6],
        [-8303, 2597, 79.7],
        [-8322, 2596, 79.7],
        [-8339, 2595, 79.7],
      ],
      7.2,
    );
    ramp(
      out,
      ground,
      [
        [-8264, 2596.4, 79.6],
        [-8278, 2592, 79],
        [-8292, 2587.4, 78.3],
        [-8298, 2585.6, 77.8],
        [-8304, 2584, 77.3],
      ],
      5.2,
    );
    ramp(
      out,
      ground,
      [
        [-8412, 2725.8, 75.8],
        [-8398, 2726.6, 76.8],
        [-8386, 2727.4, 77.9],
        [-8374, 2727.4, 78.9],
        [-8362, 2723, 79.7],
        [-8357, 2712.6, 80],
      ],
      7.4,
    );
    link(out, [-8440, 2607.8], [-8410.8, 2610], 11);
    link(out, [-8359.6, 2514], [-8347, 2515], 11);
    link(out, [-8406, 2567.8], [-8403, 2582], 11);
    link(out, [-8430.4, 2677.6], [-8415, 2678.8], 6);
    gantry(out, ground, [-8262, 2646], [-8272, 2646]);
    stairs(out, ground, -8419.6, 2650, Math.PI / 2, 80.9);
    stairs(out, ground, -8278.6, 2560, -Math.PI / 2, 78.5);
  },
});

const NORTH = [
  [-9106.8, 2273.6],
  [-9108, 2315.2],
  [-9094.9, 2316.5],
  [-9095.6, 2325],
  [-9015.2, 2330.9],
  [-9015.8, 2340.3],
  [-9003.3, 2341.2],
  [-9002.5, 2331.6],
  [-8958.9, 2334.6],
  [-8958.8, 2332.3],
  [-8940.7, 2333.6],
  [-8940.7, 2335.9],
  [-8937.4, 2336.2],
  [-8928.5, 2343],
  [-8924.6, 2341.9],
  [-8920.2, 2342.2],
  [-8919.7, 2336.7],
  [-8910.3, 2337.3],
  [-8910.3, 2338.1],
  [-8859.7, 2341.6],
  [-8860.5, 2354],
  [-8802.8, 2357.9],
  [-8802.1, 2345.7],
  [-8801.4, 2345.7],
  [-8797.7, 2342.7],
  [-8796, 2320.1],
  [-8788.9, 2239.1],
  [-8831.8, 2234.6],
  [-8888.9, 2242.5],
  [-8967.8, 2254.7],
  [-9035.6, 2263.4],
];
const northLevel = (x, z) => 79.2 + (z - 2263) * 0.0265;

export const northEastDeck = piece({
  id: 'parkade-north-e',
  name: 'North parkade, 90 Avenue at 175 Street',
  at: [-8878, 2293],
  radius: 115,
  height: 18,
  replaces: [53282],
  build(out, lod, ground) {
    deck(out, ground, {
      ring: NORTH,
      cuts: [
        [
          [-8965, 2200],
          [-8965, 2380],
          [-8770, 2380],
          [-8770, 2200],
        ],
      ],
      level: northLevel,
      solid: [
        [
          [-8796, 2238.3],
          [-8831.8, 2234.6],
          [-8850, 2237.1],
        ],
        [
          [-8862.5, 2238.8],
          [-8888.9, 2242.5],
          [-8962, 2253.8],
        ],
      ],
      first: 52,
      rails: [
        [
          [-8795.4, 2313],
          [-8790, 2252],
        ],
      ],
    });
    gantry(out, ground, [-8789.4, 2268], [-8777.8, 2268]);
    link(out, [-8796.4, 2320], [-8780, 2321.2], 5.5);
    stairs(out, ground, -8787.8, 2246, -Math.PI / 2 - 0.08, 78.7);
    stairs(out, ground, -8794.6, 2324, -Math.PI / 2, 80.8);
  },
});

export const northWestDeck = piece({
  id: 'parkade-north-w',
  name: 'North parkade, 90 Avenue at 178 Street',
  at: [-9034, 2297],
  radius: 92,
  height: 18,
  build(out, lod, ground) {
    deck(out, ground, {
      ring: NORTH,
      cuts: [
        [
          [-9120, 2200],
          [-9120, 2380],
          [-8965, 2380],
          [-8965, 2200],
        ],
      ],
      level: northLevel,
      solid: [
        [
          [-8971, 2255.2],
          [-9031, 2262.8],
        ],
        [
          [-9047, 2265],
          [-9106.8, 2273.6],
        ],
      ],
      first: 56,
    });
    link(out, [-9107.6, 2310.4], [-9122.4, 2309.4], 8, 80.7);
    gantry(out, ground, [-8970.6, 2252], [-8962.4, 2251]);
    stairs(out, ground, -9104, 2318.6, 0, 80.5);
  },
});

const WEST = [
  [-9141.3, 2566.1],
  [-9129.8, 2413.4],
  [-9119, 2414.4],
  [-9113.7, 2349.4],
  [-9124.8, 2348.6],
  [-9122.8, 2314.2],
  [-9108, 2315.2],
  [-9107.8, 2306],
  [-9122.1, 2304.7],
  [-9120.5, 2276.4],
  [-9178.4, 2272.4],
  [-9184, 2346],
  [-9176.7, 2354.6],
  [-9180.5, 2410.8],
  [-9172.1, 2416.3],
  [-9148.5, 2417.7],
  [-9149.4, 2433.1],
  [-9173, 2431.4],
  [-9181.6, 2435.1],
  [-9186.1, 2496.1],
  [-9186.6, 2500.1],
  [-9194.9, 2507.4],
  [-9201, 2593.6],
  [-9193.1, 2601.3],
  [-9069.2, 2632.5],
  [-9054.2, 2622],
  [-9052.7, 2608],
  [-9051.2, 2580.7],
  [-9064.5, 2571.5],
];
const bend = -9173 + 1.5 / 0.035;
const westLevel = (x, z) => Math.min(81, 79.5 + (x + 9173) * 0.035) - Math.max(0, z - 2570) * 0.022;
const cell = (x0, x1, z0, z1) => [
  [x0, z0],
  [x0, z1],
  [x1, z1],
  [x1, z0],
];

export const westNorth = piece({
  id: 'parkade-west-n',
  name: 'West parkade, north part',
  at: [-9150, 2350],
  radius: 95,
  height: 18,
  replaces: [21811],
  build(out, lod, ground) {
    deck(out, ground, {
      ring: WEST,
      cuts: [cell(-9215, bend, 2260, 2425), cell(bend, -9040, 2260, 2425)],
      level: westLevel,
      gaps: [[-9149, 2422, 7]],
      first: 48,
    });
    ramp(
      out,
      ground,
      [
        [-9185, 2374, 76.7],
        [-9185, 2385, 77.2],
        [-9185, 2393, 77.8],
        [-9185.4, 2401, 78.4],
        [-9184, 2409, 78.8],
        [-9180.4, 2416, 79.2],
        [-9172, 2420.4, 79.7],
        [-9160, 2422, 80.2],
        [-9146, 2422.6, 80.7],
      ],
      5.8,
    );
    gantry(out, ground, [-9200, 2366], [-9190, 2364]);
    stairs(out, ground, -9112, 2356, Math.PI / 2, 80.9);
  },
});

export const westSouth = piece({
  id: 'parkade-west-s',
  name: 'West parkade, south part, with ramps to 87 Avenue',
  at: [-9135, 2540],
  radius: 140,
  height: 18,
  build(out, lod, ground) {
    deck(out, ground, {
      ring: WEST,
      cuts: [
        cell(-9215, bend, 2425, 2570),
        cell(bend, -9040, 2425, 2570),
        cell(-9215, bend, 2570, 2640),
        cell(bend, -9040, 2570, 2640),
      ],
      level: westLevel,
      gaps: [
        [-9149, 2430, 4],
        [-9053, 2612, 6],
      ],
      first: 44,
    });
    ramp(
      out,
      ground,
      [
        [-9194, 2465.6, 77.4],
        [-9192, 2457, 78.2],
        [-9190, 2447, 78.6],
        [-9186, 2438, 79],
        [-9178, 2431.6, 79.5],
        [-9168, 2428.8, 79.9],
        [-9148, 2429.4, 80.6],
      ],
      5.8,
    );
    mass(
      out,
      [
        [-9063, 2608],
        [-9061, 2618.6],
        [-9036.6, 2617.4],
        [-9035.4, 2608.6],
      ],
      79.2,
      80.9,
      wallSkin,
      { cover: deckSkin, lip: 0.95, rim: 0.25 },
    );
    plate(
      out,
      under,
      [
        [-9063, 79.18, 2608],
        [-9035.4, 79.18, 2608.6],
        [-9036.6, 79.18, 2617.4],
        [-9061, 79.18, 2618.6],
      ],
      false,
    );
    for (const p of [
      [-9060, 2610],
      [-9038, 2610],
      [-9049, 2609.6],
    ])
      column(out, ...p, ground(...p), 79.2);
    ramp(
      out,
      ground,
      [
        [-9050.5, 2616, 79.95],
        [-9052, 2625, 79.5],
        [-9058, 2632, 79],
        [-9072, 2635, 78.4],
        [-9088, 2632, 77.8],
        [-9099, 2629.4, 77.1],
      ],
      7,
    );
    ramp(
      out,
      ground,
      [
        [-9043.4, 2616, 79.95],
        [-9042.6, 2627, 79.6],
        [-9037, 2640.4, 78.9],
        [-9024, 2647, 78.2],
        [-9010, 2650.6, 77.5],
        [-8998, 2653.6, 76.9],
      ],
      6.4,
    );
    link(out, [-9060, 2574.6], [-9044, 2554.6], 4.6, 81.6);
    link(out, [-9140, 2488], [-9125.4, 2489.2], 8);
    link(out, [-9141, 2514.6], [-9127, 2515.6], 3.4);
    run(out, [-9141, 2514.6], [-9127, 2515.6], (w, long) => w.use(silver).box(long / 2, 84, 0, long, 0.3, 4.2));
    gantry(out, ground, [-9180, 2424.8], [-9180, 2419.6], 2.8);
    stairs(out, ground, -9127.4, 2540, Math.PI / 2, 80.9);
  },
});

const MID = [
  [-8739.5, 2612.3],
  [-8745.6, 2682.6],
  [-8708.5, 2685.1],
  [-8708.8, 2690.1],
  [-8656, 2694.3],
  [-8654, 2694.4],
  [-8655.6, 2719.6],
  [-8617.9, 2722.3],
  [-8614.4, 2678.3],
  [-8614.4, 2674],
  [-8609.3, 2603.4],
  [-8607.1, 2578.3],
  [-8612.7, 2578.1],
  [-8612.4, 2574.5],
  [-8664.1, 2571],
  [-8667.9, 2617.4],
];
const FLAT = [
  [-8609.3, 2603.4],
  [-8614.4, 2674],
  [-8614.4, 2678.3],
  [-8617.9, 2723.6],
  [-8599.5, 2724.9],
  [-8596.8, 2688.3],
  [-8570.5, 2690.1],
  [-8542.8, 2691.6],
  [-8537.8, 2621.9],
  [-8537.5, 2613.9],
  [-8548.6, 2613.2],
  [-8548.2, 2607.2],
  [-8564.2, 2605.8],
  [-8603, 2603.9],
];

export const south = piece({
  id: 'parkade-south',
  name: 'South parkades, 87 Avenue at 175 Street',
  at: [-8645, 2645],
  radius: 135,
  height: 18,
  replaces: [53396, 53397],
  build(out, lod, ground) {
    deck(out, ground, {
      ring: MID,
      cuts: [cell(-8760, -8600, 2560, 2692), cell(-8760, -8600, 2692, 2730)],
      level: (x, z) => Math.max(79, 81.3 - (z - 2590) * 0.0225),
      gaps: [
        [-8745, 2668.8, 4.6],
        [-8640, 2721, 9],
        [-8638, 2572.6, 5],
      ],
      first: 14,
    });
    deck(out, ground, {
      ring: FLAT,
      cuts: [cell(-8630, -8520, 2590, 2740)],
      level: () => 81.35,
      gaps: [[-8614.4, 2677, 4]],
      first: 18,
    });
    ramp(
      out,
      ground,
      [
        [-8769.6, 2667.7, 76.1],
        [-8763, 2668, 77.1],
        [-8754, 2668.4, 78.4],
        [-8744.6, 2669, 79.5],
      ],
      8,
    );
    ramp(
      out,
      ground,
      [
        [-8644, 2716, 79],
        [-8640, 2724, 78.9],
        [-8628, 2728.6, 78.5],
        [-8604, 2730, 77.3],
        [-8584, 2731, 76],
      ],
      7.6,
    );
    link(out, [-8542.6, 2662], [-8532.8, 2662.6], 6);
    mass(out, rect(-8694, -8683.4, 2604, 2616), 83.6, 84.1, silver, { cover: silver, lip: 0.02 });
    for (const p of [
      [-8693, 2605],
      [-8684, 2605],
      [-8693, 2615],
      [-8684, 2615],
    ])
      column(out, ...p, ground(...p), 83.6, 0.3);
    run(out, [-8739.9, 2617], [-8742.6, 2648], (w) => {
      w.use(char).box(15, 79.6, 0.2, 13, 1.7, 0.3, ['back']);
      if (lod === 2) return;
      mark(w, 10.4, 80.45, 0.36, 1, white);
      words(w, 16.6, 80.45, 0.35, 8.6, 0.85, 'ENTRANCE 48');
    });
    gantry(out, ground, [-8748, 2644], [-8748, 2656]);
    stairs(out, ground, -8748, 2622, Math.PI / 2, 80.4);
    stairs(out, ground, -8535.6, 2640, Math.PI / 2, 81.3);
  },
});

const TOP = [
  [-8775.1, 2244.5],
  [-8780.4, 2312.8],
  [-8762.1, 2314],
  [-8761.3, 2301.1],
  [-8686.7, 2306.5],
  [-8687.5, 2319.2],
  [-8669.5, 2320.7],
  [-8668.5, 2308.3],
  [-8616.6, 2312.1],
  [-8616.5, 2311],
  [-8612.1, 2311.3],
  [-8610.7, 2294],
  [-8601, 2294.7],
  [-8599.7, 2276.5],
  [-8589.2, 2277.1],
  [-8587.9, 2258.7],
  [-8666, 2252.9],
];

export const top = piece({
  id: 'parkade-casino',
  name: 'North parkade by the casino',
  at: [-8690, 2280],
  radius: 108,
  height: 18,
  replaces: [53392],
  build(out, lod, ground) {
    deck(out, ground, {
      ring: TOP,
      cuts: [
        cell(-8790, -8674.4, 2240, 2309),
        cell(-8790, -8674.4, 2309, 2330),
        cell(-8674.4, -8663, 2291, 2330),
        cell(-8663, -8580, 2240, 2309),
        cell(-8663, -8580, 2309, 2330),
      ],
      level: (x, z) => Math.min(81.3, 79.3 + (z - 2252) * 0.035),
      first: 30,
      solid: [
        [
          [-8674.4, 2252.3],
          [-8720, 2248.8],
          [-8775.1, 2244.6],
        ],
        [
          [-8587.9, 2258.8],
          [-8622, 2256.3],
          [-8663, 2253.2],
        ],
      ],
    });
    ramp(
      out,
      ground,
      [
        [-8665.4, 2247, 76.4],
        [-8666.6, 2256, 77.5],
        [-8667.8, 2272, 79.2],
        [-8669, 2292, 80.7],
      ],
      8.6,
    );
    if (lod < 2) {
      out.use(cast).box(-8778.6, 75.6, 2280, 1.6, 1.1, 46);
      for (const z of [2262, 2277, 2292])
        run(out, [-8779.6, z], [-8780.4, z + 11], (w, long) =>
          w.use(yellow).railing(
            [
              [0, 76.7, 0],
              [long, 76.7, 0],
            ],
            1.1,
            'picket',
          ),
        );
    }
    stairs(out, ground, -8776.9, 2253, Math.PI / 2, 79.2);
    stairs(out, ground, -8606, 2300, Math.PI / 2, 80.9);
  },
});
