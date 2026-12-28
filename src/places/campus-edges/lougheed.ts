// @ts-nocheck
import { band, house } from '../uofa/kit.ts';
import { bays, box, flat, glazed, lights, look, mass, slope, site } from './kit.ts';

const silver = look('panel.metal', [214, 217, 220], 0.08);
const joint = look('paint.matt', [168, 172, 178], 0);
const slate = look('roof.slate', [92, 98, 112], 0.1);
const brick = look('brick.red', [140, 78, 62], 0.15);
const beige = look('panel.metal', [218, 200, 172], 0.08);
const timber = look('wood.varnished', [206, 150, 88], 0.05);
const char = look('steel.painted', [52, 56, 64], 0.1);
const pearl = look('steel.painted', [232, 234, 234], 0.05);
const frame = look('steel.painted', [196, 200, 202], 0.05);
const clear = { tint: [150, 176, 186], mirror: 0.28, room: 'lobby' };
const cool = { tint: [120, 146, 166], mirror: 0.4, room: 'office' };

const F = [74.3, 77.6, 80.9];

function skin(w, long, top, rows, { from = 0.8, to = long - 0.8, brickTo = 73.4, bay = 4.6 } = {}) {
  flat(w, brick, 0, long, 69, brickTo, 0.05);
  if (w.lod < 2) band(w, 0, long, brickTo, brickTo + 0.35, 0.18);
  if (w.lod === 0) {
    for (let y = brickTo + 1.6; y < top; y += 1.65) flat(w, joint, 0, long, y, y + 0.03, 0.045);
    for (let x = 1.9; x < long; x += 2.3) flat(w, joint, x, x + 0.03, brickTo + 0.35, top, 0.045);
  }
  const xs = bays(from, to, bay);
  const out = [];
  for (const x of xs) out.push(x - 1.05, x, x + 0.95);
  if (w.lod === 2)
    lights(
      w,
      xs,
      2.9,
      rows.map((y) => [y, y + 1.9]),
      {},
    );
  else
    lights(
      w,
      out,
      0.86,
      rows.map((y) => [y, y + 1.95]),
      { frame: pearl, glass: cool, m: 2 },
    );
  if (long > 6) lights(w, bays(1, long - 1, 3.6), 2.7, [[70.2, 72.7]], { frame: char, glass: clear, n: 2 });
}

export const lougheedHall = site(
  227328,
  'peter-lougheed-hall',
  'Peter Lougheed Hall',
  91,
  (out, lod) => {
    const north = [
      [-1759.6, 2030.4],
      [-1717, 2030.4],
      [-1717, 2044.6],
      [-1759.6, 2045],
    ];
    mass(
      out,
      north,
      69,
      84,
      silver,
      (w, long, i, a, b) => {
        const street = Math.abs(a[1] - 2030.4) < 0.3 && Math.abs(b[1] - 2030.4) < 0.3;
        const west = Math.abs(a[0] + 1759.6) < 0.3 && Math.abs(b[0] + 1759.6) < 0.3;
        if (street) {
          skin(w, long, 84.4, F, { from: 6.5, to: long - 7.5, bay: 6.4 });
          flat(w, brick, 0, 5.2, 69, 88.3, 0.16);
          w.use(brick).box(2.6, 84, -3, 5.2, 4.3, 6);
          flat(w, slate, long - 5.6, long, 73.6, 84.4, 0.1);
          if (lod < 2) {
            for (const x of [6.3, long - 6.4])
              glazed(w, x - 0.7, x + 0.7, 73.8, 83.8, 1.4, 1.65, { frame: pearl, glass: cool });
            w.use(brick).box(12, 69, 1.4, 7, 5.6, 2.8, ['back']);
            flat(w, char, 9.6, 14.4, 69.4, 73, 2.84);
            lights(w, [12], 4.4, [[69.5, 72.8]], { frame: pearl, glass: clear, n: 4, m: 2, z: 2.87 });
          }
        } else if (west) {
          skin(w, long, 84.4, F, { from: 9, to: long });
          flat(w, slate, 0, long, 73.6, 84.4, 0.07);
          lights(
            w,
            [9.6, 12.4],
            1.9,
            F.map((y) => [y, y + 1.95]),
            { frame: pearl, glass: cool, n: 2, m: 2, z: 0.1 },
          );
          w.use(silver).box(5.6, 73.4, 0.6, 3.4, 15, 1.4, ['back']);
          if (lod < 2) glazed(w, 4.1, 7.1, 74, 87.8, 1, 1.65, { frame: pearl, glass: cool, z: 1.32 });
        } else skin(w, long, 84.4, F);
      },
      { parapet: 0.4, coping: pearl },
    );
    const lounge = box(-1753, -1722, 2033.4, 2043.6);
    mass(
      out,
      lounge,
      84,
      88.2,
      silver,
      (w, long) => {
        if (lod === 2) flat(w, look('paint.matt', [150, 172, 182], 0), 0.2, long - 0.2, 84.6, 88, 0.05);
        else glazed(w, 0.2, long - 0.2, 84.5, 88.1, 1.5, 1.8, { frame: pearl, glass: clear });
      },
      { parapet: 0 },
    );
    {
      const [x0, x1, z0, z1] = [-1761.6, -1719, 2028, 2046];
      const y = (x, z) => 88.2 + (1.1 * (x1 - x)) / (x1 - x0) + (0.5 * (z1 - z)) / (z1 - z0);
      const c = [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ];
      slope(
        out,
        'roof.gravel',
        c.map(([x, z]) => [x, y(x, z) + 0.8, z]),
      );
      slope(
        out,
        'roof.gravel',
        c.map(([x, z]) => [x, y(x, z) + 0.8, z]),
        { under: beige, thick: 0.8 },
      );
      c.forEach((a, i) => {
        const b = c[(i + 1) % 4];
        const ring = [
          [a[0], y(...a), a[1]],
          [b[0], y(...b), b[1]],
          [b[0], y(...b) + 0.82, b[1]],
          [a[0], y(...a) + 0.82, a[1]],
        ];
        out.use(beige).face([ring[1], ring[0], ring[3], ring[2]]);
      });
      for (const x of [-1758.6, -1756])
        if (lod < 2)
          out.use(pearl).tube(
            [
              [x, 84, 2032],
              [x, 89.4, 2032],
            ],
            0.14,
            6,
          );
    }
    if (lod < 2) {
      out.use(pearl).box(-1754.5, 73, 2028.4, 17, 0.28, 4.2);
      out.use(pearl).box(-1761.5, 73, 2036, 3.6, 0.28, 14);
      for (const [x, z] of [
        [-1747, 2026.6],
        [-1754, 2026.6],
        [-1762.9, 2030],
        [-1762.9, 2036],
        [-1762.9, 2042],
      ])
        out.use(pearl).tube(
          [
            [x, 68.6, z],
            [x, 73, z],
          ],
          0.09,
          8,
        );
    }

    mass(
      out,
      box(-1756.7, -1743, 2045, 2077.3),
      69,
      86.4,
      silver,
      (w, long, i, a, b) => {
        const west = a[0] < -1755 && b[0] < -1755;
        skin(w, long, 87, [...F, 84.0], { from: west ? 5 : 1, to: west ? long - 8 : long - 1, bay: west ? 5.6 : 4.6 });
        if (west)
          for (const x of [3.4, long - 4]) {
            const y = 86.4;
            flat(w, slate, x - 3.4, x + 3.4, 73.4, y, 0.4);
            w.use(slate).face([
              [x - 3.4, y, 0.4],
              [x + 3.4, y, 0.4],
              [x, y + 2.6, 0.4],
            ]);
            if (lod < 2)
              for (const s of [-3.4, 3.4]) w.use(slate).box(x + s * 0.985, 73.4, 0.2, 0.1, y - 73.4, 0.4, ['back']);
            slope(w, slate, [
              [x - 3.4, y, 0.4],
              [x, y + 2.6, 0.4],
              [x, y + 2.6, -5],
              [x - 3.4, y, -5],
            ]);
            slope(w, slate, [
              [x + 3.4, y, 0.4],
              [x, y + 2.6, 0.4],
              [x, y + 2.6, -5],
              [x + 3.4, y, -5],
            ]);
            if (lod < 2)
              lights(
                w,
                [x - 1.1, x + 1.1],
                1,
                [...F, 84].map((h) => [h, h + 1.95]),
                { frame: pearl, glass: cool, m: 2, z: 0.45 },
              );
          }
      },
      { parapet: 0.6, coping: pearl },
    );
    mass(
      out,
      [
        [-1717, 2033.6],
        [-1683, 2049.7],
        [-1677.6, 2052.4],
        [-1683, 2064],
        [-1715.6, 2048.2],
        [-1717, 2047],
      ],
      69,
      86.4,
      silver,
      (w, long) => {
        if (long > 4) skin(w, long, 87, [...F, 84.0], { bay: 5 });
      },
      { parapet: 0.6, coping: pearl },
    );
    house(out, box(-1713, -1704, 2043, 2049), 86.4, 89, char);
    mass(
      out,
      box(-1743, -1677, 2064.8, 2077),
      69,
      80.9,
      silver,
      (w, long) => {
        if (long < 14) return;
        skin(w, long, 81.4, [74.3, 77.6], { bay: 4.9 });
      },
      { parapet: 0.6, coping: pearl },
    );
    for (const [x0, x1, z0, z1, top] of [
      [-1735, -1727, 2060, 2065, 81.6],
      [-1696, -1688, 2060, 2065, 81.6],
      [-1743, -1738, 2045, 2050, 86.4],
      [-1712, -1705, 2047, 2053, 82],
    ])
      mass(
        out,
        box(x0, x1, z0, z1),
        69,
        top,
        silver,
        (w, long) => {
          flat(w, brick, 0, long, 69, 73.4, 0.05);
          if (lod < 2)
            for (let y = 74.2; y < top - 2; y += 3.3)
              glazed(w, 0.6, long - 0.6, y, y + 2, 1.6, 2, { frame: pearl, glass: clear, deep: 0.05 });
        },
        { parapet: 0.5 },
      );

    const [hx0, hx1] = [-1680, -1661.2];
    const south = [
      [2078.4, 73.2],
      [2066.2, 77.6],
    ];
    const north2 = [
      [2067.4, 76.3],
      [2056, 72.6],
    ];
    for (const [[a, h], [b, k]] of [south, north2]) {
      const q = (d) => [
        [hx0, h - d, a],
        [hx1, h - d, a],
        [hx1, k - d, b],
        [hx0, k - d, b],
      ];
      slope(out, char, q(0), { under: timber, thick: 0.45 });
      const w = [
        [hx1, h - 0.45, a],
        [hx1, k - 0.45, b],
        [hx1, k + 0.02, b],
        [hx1, h + 0.02, a],
      ];
      out.use(char).face(b < a ? w : [...w].reverse());
    }
    out.use(timber).face([
      [hx1, 76, 2066.3],
      [hx0, 76, 2066.3],
      [hx0, 77.3, 2066.3],
      [hx1, 77.3, 2066.3],
    ]);
    const hall = [
      [-1677.5, 2059],
      [-1663, 2060.4],
      [-1663.4, 2075.6],
      [-1676.7, 2075.8],
    ];
    const roofAt = (z) => (z > 2066.4 ? 77.5 - ((z - 2066.2) * 4.4) / 12.2 : 76.3 - ((2067.4 - z) * 3.7) / 11.4) - 0.5;
    hall.forEach((_, i) => {
      const ring = [hall[3], hall[2], hall[1], hall[0]];
      const [a, b] = [ring[i], ring[(i + 1) % 4]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const w = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      const n = lod === 2 ? 2 : Math.round(l / 1.5);
      for (let k = 0; k < n; k++) {
        const [x0, x1] = [(l * k) / n, (l * (k + 1)) / n];
        const z = (x) => a[1] + ((b[1] - a[1]) * x) / l;
        const [h0, h1] = [roofAt(z(x0)), roofAt(z(x1))];
        if (lod === 2)
          w.use(look('paint.matt', [178, 160, 120], 0)).face([
            [x0, 69, 0],
            [x1, 69, 0],
            [x1, h1, 0],
            [x0, h0, 0],
          ]);
        else {
          w.glass(
            [
              [x0, 69.4, 0],
              [x1, 69.4, 0],
              [x1, h1, 0],
              [x0, h0, 0],
            ],
            { tint: [190, 196, 180], mirror: 0.2, room: 'lobby' },
          );
          w.use(frame).box(x0, 69.3, 0.05, 0.09, h0 - 69.3, 0.14, ['back']);
          w.use(frame).box((x0 + x1) / 2, 72.2, 0.05, x1 - x0, 0.09, 0.1, ['back']);
        }
      }
    });
    if (lod < 2) {
      out.use(look('concrete', [184, 182, 176], 0.2)).box(-1661, 68.9, 2068, 5, 0.45, 15);
      for (let i = 1; i < 6; i++)
        for (const [[a, h], [b, k]] of [south, north2]) {
          const x = hx0 + ((hx1 - hx0) * i) / 6;
          if (lod === 0)
            out.use(timber).tube(
              [
                [x, h - 0.75, a - Math.sign(a - b) * 0.5],
                [x, k - 0.75, b],
              ],
              0.16,
              4,
            );
        }
    }
  },
  { radius: 62 },
);
