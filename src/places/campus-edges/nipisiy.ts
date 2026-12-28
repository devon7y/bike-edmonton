// @ts-nocheck
import { sides } from '../uofa/kit.ts';
import { bays, brackets, eaves, flat, glazed, lights, look, mass, site } from './kit.ts';

const panel = look('panel.metal', [226, 224, 214], 0.08);
const batten = look('paint.matt', [204, 201, 190], 0);
const grey = look('panel.metal', [118, 122, 130], 0.08);
const brick = look('brick.brown', [92, 72, 78], 0.12);
const eave = look('steel.painted', [70, 72, 76], 0.1);
const orange = look('paint.gloss', [226, 84, 34], 0.05);
const timber = look('wood.varnished', [204, 122, 34], 0.05);
const lime = look('paint.gloss', [164, 206, 24], 0.05);
const yellow = look('paint.gloss', [240, 170, 32], 0.05);
const beige = look('paint.matt', [196, 188, 174], 0.1);
const stone = look('concrete', [184, 182, 176], 0.2);
const white = look('paint.gloss', [240, 240, 236], 0.05);
const room = { tint: [110, 128, 142], mirror: 0.3, room: 'home' };
const lobby = { tint: [168, 190, 194], mirror: 0.25, room: 'lobby' };

function front(w, long, sills, top, { pale, brickTo = 73.6, gap } = {}) {
  flat(w, brick, 0, long, 69, brickTo, 0.05);
  const y1 = pale ?? top;
  const xs = bays(0.6, long - 0.6, 4.7);
  if (y1 < top) flat(w, grey, 0, long, y1, top, 0.05);
  if (w.lod === 0) {
    for (let y = brickTo + 1.5; y < y1; y += 1.55) flat(w, batten, 0, long, y, y + 0.05, 0.055);
    for (let x = 2.35; x < long; x += 2.35) flat(w, batten, x, x + 0.05, brickTo, y1, 0.055);
  }
  const at = xs.filter((x) => !gap || x < gap[0] - 1 || x > gap[1] + 1);
  const pairs = at.flatMap((x) => [x - 0.62, x + 0.62]);
  const rows = sills.map((y) => [y, y + 1.65]);
  if (w.lod === 2) lights(w, at, 2.4, rows, {});
  else lights(w, pairs, 1.08, rows, { frame: white, glass: room, m: 2, trim: white, edge: 0.09 });
  if (w.lod < 2) lights(w, at, 1.9, [[71, 72.4]], { frame: eave, glass: room, n: 2 });
}

function porch(w, x, floor) {
  if (w.lod === 2) return;
  flat(w, lime, x - 1.1, x - 0.08, floor, floor + 2.3, 0.12);
  flat(w, lime, x + 0.08, x + 1.1, floor, floor + 2.3, 0.12);
  w.use(stone).box(x, 69, 0.9, 3.6, floor - 69, 1.8, ['back']);
  for (let i = 0; i < 6; i++)
    w.use(beige).box(x, 69, 2 + i * 0.3, 2, floor - 69 - (i + 1) * ((floor - 69.9) / 7), 0.3, ['back']);
  for (const s of [-1.55, 1.55]) {
    w.use(brick).box(x + s, floor - 0.4, 1.5, 0.55, 2, 0.55);
    w.use(beige).box(x + s, floor + 1.6, 1.5, 0.22, 1.1, 0.22);
    if (w.lod === 0)
      w.use(beige).railing(
        [
          [x + s * 0.7, floor, 1.9],
          [x + s * 0.7, 70, 3.8],
        ],
        0.95,
      );
  }
  w.use(eave).box(x, floor + 2.7, 1.05, 4.4, 0.24, 2.3, ['back']);
}

export const nipisiyHouse = site(
  227327,
  'nipisiy-house',
  'Nîpisîy House',
  91.5,
  (out, lod, base, ground) => {
    const [n, s] = [2101, 2180];
    const F = [74.4, 77.6, 80.8, 84];
    const [e0, e1] = [2128, 2146];
    const range = (z0, z1) =>
      mass(
        out,
        [
          [-1757.3, z0],
          [-1757.3, z1],
          [-1741.6, z1],
          [-1741.6, z0],
        ],
        69,
        88,
        panel,
        (w, long, i, a, b) => {
          front(w, long, F, 88);
          const west = a[0] < -1757 && b[0] < -1757;
          if (long > 16)
            for (const [p, q] of west ? [[0.36, 0.7]] : [[0.2, 0.8]]) {
              flat(w, grey, long * p, long * q, 73.6, 88, 0.045);
              const xs = bays(0.6, long - 0.6, 4.7).filter((x) => x > long * p && x < long * q);
              if (lod < 2)
                lights(
                  w,
                  xs.flatMap((x) => [x - 0.62, x + 0.62]),
                  1.08,
                  F.map((y) => [y, y + 1.65]),
                  { frame: white, glass: room, m: 2, trim: white, edge: 0.09, z: 0.09 },
                );
            }
          brackets(w, bays(0, long, 3.6), 87.7, 1.3, eave, 1);
        },
        { parapet: 0 },
      );
    range(n, e0);
    range(e1, s);
    mass(
      out,
      [
        [-1749, e0],
        [-1749, e1],
        [-1741.6, e1],
        [-1741.6, e0],
      ],
      69,
      88,
      panel,
      (w, long, i, a) => {
        if (long < 10 || a[0] > -1742) {
          front(w, long, F, 88);
          return;
        }
        glazed(w, 0, long, 69.6, 79.4, 1.5, 1.6, { frame: grey, glass: lobby });
      },
      { parapet: 0 },
    );
    const block = [
      [-1757.8, e0],
      [-1757.8, e1 - 5.4],
      [-1749, e1 - 5.4],
      [-1749, e0],
    ];
    mass(
      out,
      block,
      79.4,
      88,
      panel,
      (w, long) => {
        if (lod === 0) for (let y = 81; y < 88; y += 1.55) flat(w, batten, 0, long, y, y + 0.05, 0.03);
        if (long > 9)
          lights(
            w,
            bays(0.6, long - 0.6, 3.6).flatMap((x) => [x - 0.62, x + 0.62]),
            1.08,
            [
              [80.8, 82.4],
              [84, 85.65],
            ],
            { frame: white, glass: room, m: 2, trim: white, edge: 0.09 },
          );
        brackets(w, bays(0, long, 3.6), 87.7, 1.3, eave, 1);
      },
      { parapet: 0 },
    );
    out.use(timber).face([
      [-1757.8, 79.4, e0],
      [-1749, 79.4, e0],
      [-1749, 79.4, e1 - 5.4],
      [-1757.8, 79.4, e1 - 5.4],
    ]);
    out
      .at(-1757.3, 0, e0, 0)
      .use(timber)
      .face(
        [
          [8.3, 73.8, 0.06],
          [0, 73.8, 0.06],
          [0, 79.4, 0.06],
          [8.3, 79.4, 0.06],
        ].reverse(),
      );
    out.use(panel).box(-1753.2, 69, e0 + 3.2, 8.2, 4.8, 6.4);
    const stair = [
      [-1757.5, e1 - 5.4],
      [-1757.5, e1 - 1.2],
      [-1749, e1 - 1.2],
      [-1749, e1 - 5.4],
    ];
    sides(out, stair, (w, long) => {
      if (lod === 2) flat(w, look('paint.matt', [140, 158, 164], 0), 0, long, 69, 88, 0);
      else
        glazed(w, 0, long, 69.6, 87.9, 1.4, 2.05, { frame: look('steel.painted', [168, 172, 176], 0), glass: lobby });
    });
    out.use(grey).box(-1753.4, 69, e1 - 0.6, 8.4, 19, 1.3);
    if (lod < 2) {
      const w = out.at(-1757.5, 0, e1 - 5.4, Math.PI / 2);
      lights(w, [1.2, 2.3], 1.05, [[69.9, 72.6]], { frame: yellow, glass: lobby, z: 0.2 });
      flat(w, yellow, 0.4, 4.2, 74.4, 74.7, 0.2);
      w.sign(2, 73, 0.24, 2.4, 1.05, {
        text: 'NÎPISÎY\nHOUSE',
        letters: 'grotesk.bold',
        board: null,
        ink: [244, 244, 240],
        raised: 0.02,
      });
      for (const x of [1.58, 2.41])
        for (const t of [-1, 1])
          w.use(white).face(
            t > 0
              ? [
                  [x + 0.1, 73.42, 0.27],
                  [x + 0.1, 73.46, 0.27],
                  [x, 73.54, 0.27],
                  [x, 73.49, 0.27],
                ]
              : [
                  [x, 73.49, 0.27],
                  [x, 73.54, 0.27],
                  [x - 0.1, 73.46, 0.27],
                  [x - 0.1, 73.42, 0.27],
                ],
          );
      for (let k = 0; k < 4; k++) {
        const [z0, z1] = [e0 + (18 * k) / 4, e0 + (18 * (k + 1)) / 4];
        for (const [x0, x1] of [
          [-1764, -1757.5],
          [-1757.5, -1749],
        ])
          out.use(stone).face(
            [
              [x0, z1],
              [x1, z1],
              [x1, z0],
              [x0, z0],
            ].map(([x, z]) => [x, ground(x, z) + 0.06, z]),
          );
      }
      for (const [z0, z1, x] of [
        [e1 - 9.4, e1 - 6.4, -1756.6],
        [e1 - 6.6, e1 - 9.2, -1755.4],
        [e1 - 11, e1 - 11, -1752.4],
      ])
        out.use(orange).tube(
          [
            [x, 69.8, z0],
            [x, 79.4, z1],
          ],
          0.38,
          lod ? 7 : 14,
        );
      for (let i = 0; i < 6; i++)
        out.use(look('steel.brushed', [176, 180, 182], 0)).tube(
          [
            [-1761.5, 69.8, e0 + 2 + i * 2.8],
            [-1761.5, 70.95, e0 + 2 + i * 2.8],
          ],
          0.1,
          8,
        );
    }
    const main = [
      [-1757.6, n],
      [-1757.6, s],
      [-1741.6, s],
      [-1741.6, n],
    ];
    eaves(out, main, 88.1, { over: 1.4, thick: 0.3, rise: 1.6, back: 6, cover: eave });
    out.use(eave).box(-1749.6, 89.6, 2140.5, 5, 0.12, 66);
    const wing = (z0, z1, x1, top, sills, pale, doors) => {
      const ring = [
        [-1741.6, z0],
        [-1741.6, z1],
        [x1, z1],
        [x1, z0],
      ];
      mass(
        out,
        ring,
        69,
        top,
        panel,
        (w, long, i, a, b) => {
          if (a[0] < -1741 && b[0] < -1741) return;
          front(w, long, sills, top, { pale, brickTo: doors ? 72 : 73.6 });
          brackets(w, bays(0, long, 3.4), top - 0.3, 1.4, eave, 1.1);
          const street = Math.abs((a[1] + b[1]) / 2 - doors) < 1;
          if (doors && street) for (const x of [long * 0.3, long * 0.72]) porch(w, x, 73);
        },
        { parapet: 0 },
      );
      eaves(out, ring, top, { over: 1.5, thick: 0.28, rise: 1.1, back: 5, cover: eave });
      out.use(eave).box((-1741.6 + x1) / 2, top + 1.02, (z0 + z1) / 2, x1 + 1741.6 - 9, 0.1, z1 - z0 - 9);
    };
    wing(2130, 2147, -1725, 88, F, undefined);
    wing(n - 0.6, 2116.6, -1708.1, 81, [73.8, 76.7, 79], 78.4, n - 0.6);
    wing(2164.2, s, -1707.6, 83.8, [74.2, 77.4, 81], 80, s);
  },
  { radius: 60 },
);
