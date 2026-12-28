// @ts-nocheck
import { campus, pane } from './kit.ts';
import { clad, coping, lid, panel, run } from './facade.ts';

const brown = { surface: 'brick.white', tint: [176, 118, 78], wear: 0.3 };
const dim = { surface: 'brick.white', tint: [150, 100, 66], wear: 0.3 };
const cream = { surface: 'concrete.precast', tint: [230, 218, 192], wear: 0.15 };
const black = { surface: 'panel.metal', tint: [34, 33, 34], wear: 0.1 };
const silver = { surface: 'panel.metal', tint: [196, 200, 202], wear: 0.15 };
const white = { surface: 'panel.metal', tint: [222, 222, 214] };
const frame = { surface: 'steel.painted', tint: [120, 112, 100] };
const pale = { surface: 'steel.painted', tint: [206, 212, 208] };
const glass = { tint: [104, 116, 124], mirror: 0.3, room: 'office' };
const house = { tint: [176, 206, 192], mirror: 0.25, room: 'lobby' };
const foot = 67;

const flat = (w, look, x0, x1, y0, y1, z = 0.04) =>
  w.use(look).face([
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]);

function light(w, x, y, wide = 0.95, high = 1.7, n = 1) {
  if (w.lod < 2) flat(w, cream, x - wide / 2 - 0.22, x + wide / 2 + 0.22, y - 0.22, y + high + 0.22);
  pane(w, x - wide / 2, x + wide / 2, y, y + high, 0.06, { n, m: 1, frame, glass });
}

const belt = (w, x0, x1, y, high = 0.42) =>
  w.lod < 2
    ? w.use(cream).box((x0 + x1) / 2, y, 0.05, x1 - x0, high, 0.1, ['back'])
    : flat(w, cream, x0, x1, y, y + high);

function net(w, x0, x1, floors, step, rows = () => 2) {
  for (let f = 0; f + 1 < floors.length; f++) {
    if (w.lod === 2 && f % 2) continue;
    const [a, b] = [floors[f] + 0.42, floors[f + 1]];
    belt(w, x0, x1, floors[f]);
    const n = Math.max(1, w.lod === 2 ? Math.round((x1 - x0) / 9) : rows(f, Math.round((x1 - x0) / step)));
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      const y = a + (b - a) * 0.3;
      light(w, x, y);
      if (w.lod === 0) {
        flat(w, cream, x - 0.09, x + 0.09, a, y - 0.22, 0.035);
        flat(w, cream, x - 0.09, x + 0.09, y + 1.92, b, 0.035);
      }
    }
    if (w.lod < 2 && x1 - x0 > 5) for (const x of [x0 + 0.5, x1 - 0.5]) flat(w, cream, x - 0.08, x + 0.08, a, b, 0.03);
  }
  belt(w, x0, x1, floors[floors.length - 1]);
}

function shaft(w, x, y0, y1) {
  w.use(black).box(x, y0, 0.2, 1, y1 - y0, 0.5, ['back', 'bottom']);
  if (w.lod < 2) w.use(black).box(x, y1 - 0.5, 0.35, 1.3, 0.5, 0.9, ['back']);
}

const steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
const rect = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

export const biology = campus({
  id: 'uofa-biological-sciences',
  name: 'Biological Sciences',
  at: [-2333, 1717],
  base: 68.3,
  radius: 100,
  height: 58,
  replaces: [88926],
  stop: [
    [
      [-2411.8, 1666],
      [-2394, 1658.8],
      [-2391.8, 1656.5],
      [-2353.2, 1656.1],
      [-2349, 1680.3],
      [-2348.5, 1718.5],
      [-2352.4, 1747.3],
      [-2352.4, 1775],
      [-2369.9, 1775.1],
      [-2370.6, 1717.2],
      [-2364.7, 1713],
      [-2364.8, 1685.1],
      [-2407.9, 1685.3],
    ],
    [
      [-2352, 1718.5],
      [-2284, 1718.5],
      [-2284, 1747],
      [-2352, 1747.3],
    ],
    [
      [-2293.6, 1718.5],
      [-2293.8, 1688.8],
      [-2278, 1685.2],
      [-2271.2, 1706.6],
      [-2254.9, 1719.4],
      [-2262.7, 1726.9],
      [-2262, 1773.9],
      [-2265.4, 1778.2],
      [-2279.5, 1778.3],
      [-2284.2, 1746.5],
    ],
  ],
  build(out, lod, base, ground) {
    const box = (ring, y0, y1, wall, look = brown) => {
      ring.forEach((a, i) =>
        run(out, a, ring[(i + 1) % ring.length], (w, length) => {
          clad(w, look, length, y0, y1);
          wall?.(w, length, i);
        }),
      );
      lid(out, ring, y1 - 0.4);
      coping(out, ring, y1, cream, { drop: 0.4, wide: 0.35, high: 0.12, out: 0.03 });
    };
    const column = (w, x, list) => {
      for (const y of list) light(w, x, y, 0.85, 1.35);
    };

    const low = [71.6, 76.4, 81.2, 85.2];
    box(rect(-2391.8, -2353.2, 1656.3, 1672), foot, 86.1, (w, length, i) => {
      if (i === 1) {
        for (const x of [2.4, 6.4, 10.6, 14.2]) light(w, x, 82.2, 1.3, 1.5);
        light(w, 4.4, 77, 1.1, 1.5);
        if (lod < 2)
          w.use(cream).face([
            [0.2, 74.6, 0.05],
            [15.4, 71.6, 0.05],
            [15.4, 71.95, 0.05],
            [0.2, 74.95, 0.05],
          ]);
      }
      if (i === 2) {
        const n = 12;
        for (let k = 0; k < n; k++) {
          const x = ((k + 0.5) * length) / n;
          if (lod < 2) flat(w, cream, x - 0.62, x + 0.62, 69.4, 79.2, 0.03);
          for (const y of [71.4, 76]) pane(w, x - 0.5, x + 0.5, y, y + 2.3, 0.06, { frame, glass });
        }
        belt(w, 0, length, 81);
      }
    });
    box(
      [
        [-2407.9, 1685.2],
        [-2353, 1685.2],
        [-2353, 1668],
        [-2388, 1668],
        [-2388, 1662.6],
        [-2407.9, 1662.6],
      ],
      foot,
      90.7,
      (w, length, i) => {
        if (i === 5 || (i === 4 && length > 10)) net(w, 0.6, length - 0.6, [70.2, 75.4, 80.6, 85.8], 4.6, (f, n) => n);
        if (i === 0) net(w, 0.6, 40, [70.2, 75.4, 80.6, 85.8], 6.4, (f, n) => n);
      },
    );
    box(rect(-2411.8, -2407.6, 1666, 1682.1), foot, 90.6, (w, length, i) => {
      if (i !== 3) return;
      belt(w, 0, 3.4, 80.6);
      for (const y of [70.6, 76.2, 81.6, 86.6]) light(w, length - 3, y, 1, 2.2);
      light(w, length - 8.4, 70.6, 1.3, 2.4);
    });
    box(rect(-2388, -2368.8, 1668, 1682), 90.4, 95.3);

    const floors = steps(71.6, 120.9, 10);
    box(rect(-2364.8, -2349, 1680, 1719), foot, 122.4, (w, length, i) => {
      if (i === 1) {
        for (let k = 0; k < 4; k++)
          net(w, (k * length) / 4 + (k ? 0.6 : 0.1), ((k + 1) * length) / 4 - (k < 3 ? 0.6 : 0.1), floors, 4.4);
        for (const k of [1, 2, 3]) shaft(w, (k * length) / 4, foot, 123.4);
      }
      if (i === 3) net(w, 0.1, length - 0.1, floors.slice(3), 4, (f) => (f > 4 ? 10 : 5));
      if (i === 2) net(w, 0.1, 1.8, floors, 9, () => 1);
    });
    box(rect(-2364, -2351.1, 1676, 1680.4), foot, 121.2, (w, length, i) => {
      if (i === 2) column(w, length * 0.38, [90, 94.9, 99.8, 104.7, 109.6, 114.5]);
    });
    box(rect(-2360.2, -2343.4, 1719, 1730.6), foot, 124, (w, length, i) => {
      if (i === 1) column(w, length * 0.7, steps(100, 117, 4));
      if (i === 2) column(w, 1.8, steps(92, 117, 5));
    });
    box(rect(-2369.6, -2360, 1713, 1722), foot, 98);

    const wing = (w, length, i) => {
      if (i === 3)
        for (let k = 0; k < 3; k++)
          net(w, (k * length) / 3 + 0.5, ((k + 1) * length) / 3 - 0.5, [71.6, 76.4, 81.2, 86], 4.6, (f, n) => n);
    };
    box(rect(-2370.4, -2366.6, 1722, 1775), foot, 90.9, wing);
    box(rect(-2366.6, -2352.4, 1722, 1753), foot, 100.6, (w, length, i) => {
      if (i === 1) net(w, 6, length - 9, [91.4, 96.2], 4.8, (f, n) => n);
      if (i === 3) net(w, 0.5, length - 0.5, [92, 96.6], 4.8, (f, n) => n);
    });
    box(rect(-2366.6, -2352.4, 1753, 1775), foot, 95.4, (w, length, i) => {
      if (i === 1) net(w, 0.5, length - 0.5, [74.6, 79.4, 84.2, 89], 4.6, (f, n) => n);
    });

    const front = (w, length) => {
      const n = 6;
      const bay = length / n;
      for (let k = 0; k < n; k++) {
        const c = (k + 0.5) * bay;
        for (const d of [-0.27, 0.27]) light(w, c + d * bay, 70.8, 1.1, 2);
        for (const d of [-0.36, -0.17, 0.17, 0.36]) light(w, c + d * bay, 76, 1.1, 1.8);
        if (lod < 2) flat(w, cream, c - 1.7, c + 1.7, 81, 86, 0.03);
        for (const d of [-0.85, 0.85]) pane(w, c + d - 0.65, c + d + 0.65, 81.4, 85.4, 0.06, { m: 2, frame, glass });
        if (lod < 2) {
          w.use(brown).box(c, 86, 0.45, bay * 0.68, 2.5, 0.9, ['back']);
          for (let q = 0; q < 5 && lod === 0; q++)
            flat(w, black, c + (q - 2) * 0.8 - 0.14, c + (q - 2) * 0.8 + 0.14, 86.6, 87.9, 0.92);
          belt(w, k * bay, (k + 1) * bay, 88.6, 0.3);
        }
      }
    };
    box(rect(-2349, -2293.6, 1718.5, 1724.4), foot, 90.2, (w, length, i) => i === 2 && front(w, length));
    box(rect(-2349, -2284, 1724.4, 1728), 89, 94.2, (w, length, i) => {
      if (i !== 2) return;
      flat(w, cream, 9.6, length, 90, 92.2, 0.03);
      for (let k = 0; k < 12; k++) pane(w, 10.4 + k * 4.5, 12.6 + k * 4.5, 90.2, 91.9, 0.06, { n: 2, frame, glass });
    });
    box(rect(-2349, -2284, 1728, 1733), 90, 98, (w, length, i) => {
      if (i !== 2) return;
      for (let k = 0; k <= 6; k++)
        if (lod < 2)
          flat(w, cream, 9.6 + (k * (length - 10)) / 6 - 0.3, 9.6 + (k * (length - 10)) / 6 + 0.3, 94.2, 98, 0.05);
      for (let k = 0; k < 6; k++) light(w, 9.6 + ((k + 0.5) * (length - 10)) / 6, 95.2, 0.9, 1.3);
    });
    box(rect(-2352.4, -2284, 1733, 1736.6), 90, 96.4);
    box(rect(-2352.4, -2284.2, 1736.6, 1747.2), foot, 90.5, (w, length, i) => {
      if (i === 0)
        for (let k = 0; k < 6; k++)
          net(w, (k * length) / 6 + 0.4, ((k + 1) * length) / 6 - 0.4, [75.4, 80.2, 85], 4.6, (f, n) => n);
    });
    const [ga, gb] = [-2351, -2285];
    const n = lod === 0 ? 24 : 1;
    for (let i = 0; i < n; i++) {
      const [a, b] = [ga + ((gb - ga) * i) / n, ga + ((gb - ga) * (i + 1)) / n];
      out.glass(
        [
          [a, 90.6, 1743],
          [b, 90.6, 1743],
          [b, 95.6, 1736.7],
          [a, 95.6, 1736.7],
        ],
        house,
      );
      if (lod === 0)
        out.use(pale).tube(
          [
            [a, 90.65, 1743],
            [a, 95.65, 1736.7],
          ],
          0.05,
          4,
        );
    }
    for (const x of [ga, gb]) {
      const q = [
        [x, 90, 1743],
        [x, 90, 1736.7],
        [x, 95.6, 1736.7],
        [x, 90.6, 1743],
      ];
      out.glass(x === gb ? q : q.reverse(), house);
    }

    box(rect(-2293.7, -2273.6, 1686.6, 1720), foot, 99.6, (w, length, i) => {
      if (i === 2) column(w, length * 0.62, steps(74.6, 94, 4));
      if (i === 3) {
        for (let k = 0; k < 4; k++)
          net(
            w,
            (k * length) / 4 + (k ? 0.6 : 0.1),
            ((k + 1) * length) / 4 - (k < 3 ? 0.6 : 0.1),
            steps(71, 98, 6),
            3.8,
          );
        for (const k of [1, 2, 3]) shaft(w, (k * length) / 4, foot, 100.8);
      }
      if (i === 1) net(w, 14, length - 0.3, steps(71, 98, 6), 4.8, (f, m) => m);
    });
    box(rect(-2290, -2277.6, 1700, 1719), 99, 104.6, null, dim);
    box(
      [
        [-2286, 1732.5],
        [-2273.6, 1732.5],
        [-2270.6, 1729],
        [-2270.6, 1719],
        [-2286, 1719],
      ],
      foot,
      105.6,
    );
    const wide = (w, length, i) => {
      if (i !== 1 && i !== 0) return;
      const k = Math.max(1, Math.round(length / 9.5));
      for (let q = 0; q < k; q++)
        net(w, (q * length) / k + 0.3, ((q + 1) * length) / k - 0.3, [71.6, 76.4, 81.2, 86, 90], 4.6, (f, m) => m);
    };
    box(rect(-2284, -2262, 1732.5, 1774), foot, 91.2, wide);
    box(rect(-2277, -2271.5, 1735, 1772), 91, 94.6, null, dim);
    box(rect(-2279.5, -2265.4, 1773.9, 1778.2), foot, 90.5);
    box(
      [
        [-2262.7, 1732.5],
        [-2262.7, 1726.9],
        [-2254.9, 1719.4],
        [-2261.2, 1716.9],
        [-2268.3, 1712.5],
        [-2274, 1712.5],
        [-2274, 1732.5],
      ],
      foot,
      77.3,
      (w, length, i) => {
        if (i === 1 && lod < 2)
          panel(w, { x: 2.4, y: 68.6, w: 5, h: 5, cols: 4, rows: 3, frame, glass: { room: 'lobby' }, deep: -0.05 });
      },
    );
    for (const x of [-2291.6, -2284]) {
      const y = ground(x, 1683.4) - 0.3;
      out.use(black).box(x, y, 1683.4, 1.7, 9.8, 0.35);
      out.use(black).box(x - 0.7, y, 1682.7, 0.3, 9.8, 1.4);
    }
    out.use(dim).box(-2287.8, ground(-2288, 1683.4) - 0.3, 1683.6, 6, 1, 0.6);
    if (lod === 2) return;
    out.use(silver).box(-2357.6, 121.2, 1678, 10, 0.9, 2.2, ['bottom']);
    for (const [z, h] of [
      [1686, 1.9],
      [1689.4, 1.7],
      [1691, 1.7],
    ]) {
      out.use(white).tube(
        [
          [-2361.4, 122, z],
          [-2361.4, 122 + h, z],
        ],
        0.42,
        lod === 0 ? 10 : 6,
      );
      out.use(white).box(-2361.4, 122 + h, z, 1.2, 0.35, 1.2);
    }
    out.use(silver).box(-2361, 100.2, 1742, 2.4, 1.9, 20, ['bottom']);
    out.use(silver).box(-2361, 95, 1768, 4, 2.8, 5, ['bottom']);
    const [sx, sz] = [-2388.5, 1648.6];
    const sign = out.at(sx, ground(sx, sz), sz, Math.PI);
    sign.use(black).box(0, -0.2, 0, 0.62, 4, 0.2);
    sign
      .turn(0, 0, Math.PI / 2)
      .sign(2.3, -0.1, 0.11, 2.9, 0.34, {
        text: 'Biological Sciences',
        letters: 'grotesk.bold',
        board: null,
        ink: [240, 240, 240],
        raised: 0.004,
      });
  },
});
