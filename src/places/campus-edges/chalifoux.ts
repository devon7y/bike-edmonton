// @ts-nocheck
import '../uofa/kit.ts';
import { bays, box, flat, glazed, lights, look, mass, site, sites } from './kit.ts';

const rib = look('panel.metal', [214, 217, 222], 0.05);
const groove = look('paint.matt', [186, 190, 197], 0);
const char = look('panel.metal', [68, 71, 80], 0.08);
const wood = look('panel.metal', [206, 150, 104], 0.05);
const frame = look('steel.painted', [226, 230, 230], 0.05);
const iron = look('steel.painted', [54, 57, 64], 0.05);
const stone = look('concrete', [188, 186, 180], 0.2);
const room = { tint: [120, 140, 148], mirror: 0.35, room: 'home' };
const clear = { tint: [128, 160, 166], mirror: 0.35, room: 'lobby' };
const S = [74.9, 78.1, 81.3, 84.5];

function portal(w, long, deep, foot, top) {
  w.use(char).box(-0.2, foot, deep / 2 - 0.4, 0.3, top - foot, deep + 0.8, ['back']);
  w.use(char).box(long + 0.2, foot, deep / 2 - 0.4, 0.3, top - foot, deep + 0.8, ['back']);
  for (const [a, b, y0, y1] of [
    [-0.2, 0.75, foot, top],
    [long - 0.75, long + 0.2, foot, top],
    [0.7, long - 0.7, top - 1.3, top],
    [0.7, long - 0.7, foot, foot + 1.3],
  ])
    w.use(wood).box((a + b) / 2, y0, deep / 2, b - a, y1 - y0, deep, ['back']);
  if (w.lod === 2) return flat(w, look('paint.matt', [96, 122, 130], 0), 0.7, long - 0.7, foot + 1.3, top - 1.3, 0.1);
  glazed(w, 0.7, long - 0.7, foot + 1.3, top - 1.3, 1.25, 1.6, { frame, glass: clear, z: 0.1 });
}

export const chalifouxHall = site(
  88854,
  'thelma-chalifoux-hall',
  'Thelma Chalifoux Hall',
  90.5,
  (out, lod, base, ground) => {
    const { ring } = sites[88854];
    let turn = 0;
    mass(
      out,
      ring,
      69.2,
      87.6,
      rib,
      (w, long, i, a, b) => {
        const mx = (a[0] + b[0]) / 2;
        const mz = (a[1] + b[1]) / 2;
        const near = (x, z) => Math.hypot(mx - x, mz - z) < 1.6;
        flat(w, char, 0, long, 69.2, 74, 0.04);
        if (near(-2658.3, 2682)) {
          portal(w, long, 1.6, 74, 89);
          if (lod < 2) {
            glazed(w, 0.3, long - 0.3, 71.2, 74, 1.3, 2.2, { frame, glass: clear, z: 0.05 });
            w.sign(long / 2, 74.35, 1.66, 4.6, 0.42, {
              text: 'THELMA CHALIFOUX HALL',
              letters: 'grotesk.bold',
              board: null,
              ink: [214, 210, 204],
              raised: 0.03,
            });
            for (let k = 0; k < 5; k++)
              w.use(stone).box(
                long / 2,
                69.4,
                1.5 + k * 0.34 + (k ? 1.1 : 0),
                long + 1,
                1.7 - k * 0.32,
                k ? 0.36 : 2.6,
                ['back'],
              );
            for (let k = 0; k < 6; k++) {
              const p = w.at(-4 + k * 3, 0, 8);
              p.use(look('steel.brushed', [150, 154, 160], 0)).tube(
                [
                  [0, 70, 0],
                  [0, 71.4, 0],
                ],
                0.13,
                8,
              );
            }
          }
          return;
        }
        if (near(-2663.2, 2679.5)) {
          flat(w, char, 0, long, 69.2, 89, 0.05);
          if (lod < 2) glazed(w, long * 0.42, long * 0.72, 72, 86.4, 1.2, 1.6, { frame, glass: clear });
          return;
        }
        if (near(-2630.5, 2678) || near(-2682.6, 2652.8) || near(-2631.5, 2661.5) || near(-2665.6, 2650.2)) {
          portal(w, long, 1, 73.6, 88.6);
          return;
        }
        if (long < 3.2) {
          if (long > 1.5)
            lights(
              w,
              [long / 2],
              0.8,
              S.map((y) => [y, y + 1.5]),
              { frame: iron, glass: room, z: 0.09 },
            );
          return;
        }
        if (lod === 0) for (let x = 0.35; x < long; x += 0.7) flat(w, groove, x, x + 0.12, 74, 88, 0.03);
        const xs = bays(0.7, long - 0.7, 3.7);
        const wide = Math.min(2.7, (long / xs.length) * 0.78);
        xs.forEach((x, k) => {
          const h = (k * 7 + turn * 5) % 11;
          if (h === 2 || h === 7) flat(w, char, x - 1.7, x + 1.7, S[h % 3] - 0.15, S[(h % 3) + 1] + 1.6, 0.05);
          if (h === 4 && k + 1 < xs.length) flat(w, char, x - 1.7, xs[k + 1] + 1.7, S[2] - 0.15, S[3] + 1.6, 0.05);
        });
        turn++;
        lights(
          w,
          xs,
          wide,
          S.map((y) => [y, y + 1.45]),
          { frame, glass: room, n: 3, trim: iron, edge: 0.07 },
        );
        const open = mz > 2674 && mx < -2664;
        if (open) glazed(w, 0.3, long - 0.3, 70.4, 73.7, 1.5, 1.7, { frame, glass: clear });
        else if (mx < -2680 && mz > 2655) flat(w, wood, 0.2, long - 3, 69.4, 73.4, 0.07);
        else lights(w, xs, wide, [[71.6, 73.2]], { frame, glass: room, n: 3 });
      },
      { parapet: 0.5, coping: frame },
    );
    for (const [x0, x1, z0, z1] of [
      [-2673.5, -2667.5, 2655, 2665],
      [-2652, -2641.5, 2666, 2672],
    ])
      mass(out, box(x0, x1, z0, z1), 87.6, 90.3, rib, null, { parapet: 0.2 });
  },
);
