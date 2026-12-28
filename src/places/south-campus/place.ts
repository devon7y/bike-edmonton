// @ts-nocheck

import { campus, sides } from '../uofa/kit.ts';
import { block, clad, coping, lid, panel, run, seams, sheet, strips } from '../uofa/facade.ts';
import { look, plate, spread } from '../lrt/kit.ts';

const rust = look('panel.metal', [138, 74, 42]);
const maroon = look('panel.metal', [112, 54, 38]);
const char = look('panel.metal', [62, 62, 64]);
const pale = look('panel.metal', [214, 214, 206]);
const green = look('panel.metal', [22, 84, 62]);
const gold = look('panel.metal', [240, 180, 24]);
const glow = look('paint.matt', [226, 160, 44]);
const cast = look('concrete.precast', [176, 172, 160]);
const tan = look('concrete.precast', [214, 194, 166]);
const cream = look('concrete.precast', [212, 196, 172]);
const mauve = look('concrete.precast', [176, 148, 140]);
const steel = look('steel.painted', [96, 100, 104]);
const black = look('steel.painted', [40, 42, 44]);
const white = look('panel.metal', [226, 228, 226]);
const bright = 'roof.gravel';
const smoke = { tint: [58, 62, 66], mirror: 0.3, room: 'office' };
const lettering = (wall, x, y, z, w, h, text, ink = [236, 238, 238]) =>
  wall.lod < 2 && wall.sign(x, y, z, w, h, { text, letters: 'grotesk.bold', board: null, ink, raised: 0.03 });

function bowed(out, x0, x1, line, cover, wall, y0) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [[a, h], [b, k]] = [line[i], line[i + 1]];
    plate(out, cover, [
      [x0, h, a],
      [x1, h, a],
      [x1, k, b],
      [x0, k, b],
    ]);
    out.use(wall).face([
      [x1, y0, b],
      [x1, y0, a],
      [x1, h, a],
      [x1, k, b],
    ]);
    out.use(wall).face([
      [x0, y0, a],
      [x0, y0, b],
      [x0, k, b],
      [x0, h, a],
    ]);
  }
}

const go = campus({
  id: 'sc-go-centre',
  name: 'Saville Community Sports Centre (GO Community Centre)',
  at: [-2783, 4729],
  base: 68,
  radius: 122,
  height: 18,
  replaces: [89995],
  stop: [],
  build(out) {
    const G = 68.2;
    const [n, s, ridge] = [4678, 4780, 4726];
    const wall = (a, b, y1, skin, foot = 1.9) =>
      run(out, a, b, (w, long) => {
        w.use(char).wall(0, long, G, G + foot, []);
        w.use(skin).wall(0, long, G + foot, y1, []);
        w.use(black).box(long / 2, y1 - 0.15, 0.04, long, 0.3, 0.1, ['back']);
      });
    wall([-2881, n], [-2881, s], 81.2, pale);
    wall([-2881, s], [-2781, s - 1], 81.2, pale);
    wall([-2760, n - 2], [-2881, n], 81.6, pale);
    bowed(
      out,
      -2881,
      -2755,
      [
        [n, 81.6],
        [ridge, 83.5],
        [s, 81.2],
      ],
      white,
      pale,
      81,
    );
    wall([-2781, s - 1], [-2755, s - 1], 81.2, rust);
    wall([-2697, 4724], [-2697, 4668.5], 82.2, rust);
    wall([-2697, 4668.5], [-2760, 4669], 82.2, rust);
    wall([-2760, 4669], [-2760, n], 82.2, rust);
    bowed(
      out,
      -2760,
      -2697,
      [
        [4668.5, 82.2],
        [ridge, 83.6],
      ],
      white,
      rust,
      81.6,
    );
    run(out, [-2754, 4769], [-2754, 4790], (w, long) => {
      clad(w, maroon, long, G + 1.9, 85, [], []);
      w.use(char).wall(0, long, G, G + 1.9, []);
      panel(w, {
        x: long - 3.2,
        y: G + 1.9,
        w: 1.1,
        h: 14.4,
        cols: 1,
        rows: 6,
        frame: steel,
        glass: { room: 'lobby', tint: [200, 206, 208] },
      });
      seams(w, look('panel.metal', [122, 56, 38]), 0, long, G + 1.9, 85, 1.6);
    });
    run(out, [-2754, 4790], [-2699, 4790], (w, long) => {
      w.use(char).wall(0, long, G, G + 2.6, []);
      w.use(rust).wall(0, long, G + 2.6, 85, []);
      seams(w, look('panel.metal', [118, 62, 34]), 0, long, G + 2.6, 85, 1.6);
      for (const x of [9, 11, 13])
        if (w.lod < 2) w.use(steel).box(x + 1, G + 0.1, 0.03, 1.7, 2.3, 0.08, ['back', 'bottom']);
      lettering(w, 17.5, G + 7.3, 0.08, 15.6, 1.35, 'SAVILLE COMMUNITY');
      lettering(w, 20.3, G + 5.5, 0.08, 10, 1.35, 'SPORTS CENTRE');
      lettering(w, 18.5, G + 3.4, 0.08, 14, 0.55, 'BASKETBALL • VOLLEYBALL • GYMNASTICS');
    });
    run(out, [-2699, 4790], [-2699, 4724], (w, long) => {
      w.use(rust).wall(0, long, G, 85, []);
      seams(w, look('panel.metal', [118, 62, 34]), 0, long, G + 9, 85, 1.6);
    });
    run(out, [-2699, 4724], [-2754, 4724], (w, long) => w.use(char).wall(0, long, 81.5, 85, []));
    run(out, [-2754, 4724], [-2754, 4769], (w, long) => w.use(char).wall(0, long, 80.5, 85, []));
    lid(
      out,
      [
        [-2754, 4724],
        [-2699, 4724],
        [-2699, 4790],
        [-2754, 4790],
      ],
      84.9,
      look('panel.metal', [112, 116, 122]),
    );
    block(out, rust, -2699, -2686, 4731, 4772, G, 76.7);
    block(out, rust, -2697, -2687, 4709, 4731, G, 80.7);
    block(out, pale, -2697, -2687, 4691, 4709, G, 76.7);
    run(out, [-2698.6, 4772], [-2686.4, 4772], (w, long) =>
      panel(w.at(0, 0, 0.12), {
        x: 0,
        y: G + 0.1,
        w: long,
        h: 5.4,
        cols: 7,
        rows: 3,
        frame: black,
        glass: { room: 'lobby' },
        deep: 0,
      }),
    );
    const [x0, x1, z0, z1] = [-2707, -2685.5, 4772, 4802];
    const top = [
      [z0, 74.6],
      [z1, 75.8],
    ];
    bowed(out, x0, x1, top, bright, rust, 74.4);
    plate(
      out,
      glow,
      [
        [x0, 73.9, z0],
        [x1, 73.9, z0],
        [x1, 75, z1],
        [x0, 75, z1],
      ],
      false,
    );
    run(out, [x0, z1], [x1, z1], (w, long) => w.use(rust).wall(0, long, 75, 75.8, []));
    if (!out.lod)
      for (const x of spread(x0 + 0.6, x1 - 0.6, 2.4))
        out.use(glow).sweep(
          [
            [x, z1],
            [x, z1 - 11],
          ],
          74.3,
          [
            [0.13, 0],
            [0.13, 0.6],
            [-0.13, 0.6],
            [-0.13, 0],
          ],
        );
    for (const x of [-2705, -2696.5, -2688])
      for (const z of [4793.5, 4800]) {
        out.use(cast).box(x, G - 0.4, z, 0.9, 2.2, 0.9, ['bottom']);
        if (out.lod < 2) out.use(steel).box(x, G + 1.8, z, 0.34, 4.8, 0.34, ['bottom', 'top']);
      }
  },
});

const saville = campus({
  id: 'sc-saville',
  name: 'Saville Community Sports Centre, east halls',
  at: [-2609, 4707],
  base: 68.6,
  radius: 92,
  height: 15,
  replaces: [89982],
  stop: [],
  build(out) {
    const G = 67.9;
    const hall = (x0, x1, z0, z1, eave, crown, mid) => {
      const line = Array.from({ length: 9 }, (_, i) => {
        const t = i / 8;
        return [z0 + (z1 - z0) * t, eave + (crown - eave) * (1 - (2 * t - 1) ** 2)];
      });
      const ring = [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ];
      ring.forEach((a, i) =>
        run(out, a, ring[(i + 1) % 4], (w, long) => {
          w.use(pale).wall(0, long, G, mid, []);
          w.use(green).wall(0, long, mid, eave, []);
          seams(w, look('panel.metal', [196, 196, 188]), 0, long, G, mid, 3.2);
        }),
      );
      bowed(out, x0, x1, line, white, green, eave);
      if (out.lod < 2)
        for (const [z, y] of [line[0], line[8]])
          out.use(green).box((x0 + x1) / 2, y - 0.5, z + (z === z0 ? -0.12 : 0.12), x1 - x0, 0.6, 0.24);
    };
    hall(-2686.5, -2620.5, 4671.5, 4750, 80.5, 82.0, 76.4);
    hall(-2620.5, -2558.5, 4677.5, 4737.5, 77.3, 78.5, 74.6);
    hall(-2558.5, -2530, 4689, 4727, 77.3, 78.2, 74.6);
    block(out, green, -2685, -2659, 4661.5, 4672, G, 73.9);
    block(out, green, -2651, -2633, 4661, 4672, G, 73.9);
    const bend = [
      [-2620.5, 4752.3],
      [-2614.3, 4752.2],
      [-2609.8, 4750.9],
      [-2605.1, 4748.2],
      [-2602, 4744.6],
      [-2598.8, 4738],
      [-2598.8, 4737],
      [-2620.5, 4737],
    ];
    bend.slice(0, 5).forEach((a, i) =>
      run(out, a, bend[i + 1], (w, long) => {
        w.use(green).wall(0, long, G + 4.4, 73.9, []);
        panel(w, {
          x: 0,
          y: G,
          w: long,
          h: 4.4,
          cols: Math.max(1, Math.round(long / 1.7)),
          rows: 2,
          frame: gold,
          glass: { room: 'lobby' },
          deep: 0,
        });
      }),
    );
    lid(out, bend, 73.8);
    if (out.lod < 2)
      out.use(gold).sweep([...bend.slice(0, 6)], 72.2, [
        [0.05, 0],
        [1.6, 0],
        [1.6, 0.35],
        [0.05, 0.35],
      ]);
    run(out, bend[1], bend[2], (w, long) => lettering(w, long / 2, 73.3, 0.1, 4.2, 0.7, 'SAVILLE'));
  },
});

const foote = campus({
  id: 'sc-foote-field',
  name: 'Foote Field',
  at: [-2612, 4550],
  base: 67,
  radius: 112,
  height: 28,
  replaces: [87524, 413014, 397097, 399538, 439726],
  stop: [],
  build(out, lod, base, ground) {
    const [cx, cz, r, G] = [-2640, 4511, 8.6, 67.2];
    const n = out.lod === 2 ? 14 : 32;
    const rim = Array.from({ length: n }, (_, i) => [
      cx + Math.sin((i / n) * Math.PI * 2) * r,
      cz + Math.cos((i / n) * Math.PI * 2) * r,
    ]);
    out.use(gold).sweep(
      rim,
      0,
      [
        [0, G - 0.5],
        [0, 77.8],
        [-0.35, 77.8],
        [-0.35, 77.2],
      ],
      { closed: true },
    );
    lid(out, rim, 77.2);
    const slot = Array.from({ length: 13 }, (_, i) => {
      const a = ((8 + i * 11) * Math.PI) / 180;
      return [cx + Math.sin(a) * (r + 0.03), cz + Math.cos(a) * (r + 0.03)];
    });
    slot.slice(0, -1).forEach((a, i) =>
      run(out, a, slot[i + 1], (w, long) => {
        const q = [
          [0, 72.2, 0],
          [long, 72.2, 0],
          [long, 73.3, 0],
          [0, 73.3, 0],
        ];
        w.lod < 2 ? w.glass(q, smoke) : w.use(black).face(q);
      }),
    );
    block(out, look('concrete.precast', [146, 144, 138]), -2650, -2641, 4516, 4535.5, G, 76.1);
    const club = [
      [-2653, 4491],
      [-2653, 4550.5],
      [-2649.3, 4568],
      [-2649.3, 4593],
      [-2637, 4593],
      [-2637, 4520],
      [-2645, 4518],
      [-2645, 4491],
    ];
    sides(out, club, (w, long) => {
      w.use(look('concrete.precast', [134, 132, 126])).wall(0, long, G - 0.4, 72.2, []);
      if (long > 14 && w.lod < 2) strips(w, 2, long - 2, [[G + 1.2, G + 3]], { step: 2.4, frame: green, glass: smoke });
    });
    lid(out, club, 72.1, look('roof.gravel', [222, 212, 186]));
    const wing = [
      [-2656.5, 4501.2],
      [-2672.5, 4505.7],
      [-2660, 4552],
      [-2653, 4550.5],
      [-2653, 4513],
    ];
    sides(out, wing, (w, long) => w.use(look('concrete.precast', [134, 132, 126])).wall(0, long, G - 0.4, 72.2, []));
    lid(out, wing, 72.1, look('roof.gravel', [222, 212, 186]));
    block(out, black, -2643, -2637, 4553, 4567, 72.1, 75);
    const rows = out.lod === 0 ? 8 : 3;
    [
      [4521, 4536, green],
      [4537.5, 4555, green],
      [4556.5, 4574, cream],
      [4575.5, 4584, cream],
      [4584, 4599, green],
    ].forEach(([a, b, seat]) => {
      for (let i = 0; i < rows; i++) {
        const [x, deep, high] = [-2637 + ((i + 0.5) * 9) / rows, 9 / rows, 4.6 / rows];
        const y = 73 - (i + 1) * high;
        sheet(out, i === rows - 1 ? cast : seat, [
          [x - deep / 2, y, a],
          [x + deep / 2, y, a],
          [x + deep / 2, y, b],
          [x - deep / 2, y, b],
        ]);
        run(out, [x + deep / 2, b], [x + deep / 2, a], (w, long) =>
          w.use(i === rows - 1 ? cast : seat).wall(0, long, y - high, y, []),
        );
      }
      for (const [z, turn] of [
        [b, 0],
        [a, Math.PI],
      ])
        out
          .at(-2632.5, 0, z, turn)
          .use(cast)
          .face(
            turn
              ? [
                  [-4.5, G, 0],
                  [4.5, G, 0],
                  [4.5, 73, 0],
                  [-4.5, 68.4, 0],
                ]
              : [
                  [-4.5, G, 0],
                  [4.5, G, 0],
                  [4.5, 68.4, 0],
                  [-4.5, 73, 0],
                ],
          );
    });
    const track = out.at(-2676, 0, 4527, Math.atan2(77, 21));
    track.use(cast).box(0, G, -1.6, 78, 1.4, 6, ['bottom']);
    track.use(green).box(0, 71.6, 0, 78, 0.3, 7);
    if (track.lod < 2) {
      track.use(black).box(0, G + 1.4, -3, 78, 3.8, 0.2, ['top', 'bottom']);
      for (const x of spread(-37, 37, 9.2)) track.use(green).box(x, G, 3, 0.25, 5, 0.25, ['bottom', 'top']);
    }
    const curl = Array.from({ length: 17 }, (_, i) => {
      const a = ((88 - i * 10.5) * Math.PI) / 180;
      return [-2643 + Math.cos(a) * 23, 4475.5 + Math.sin(a) * 23, 73.6 - Math.max(0, i * 10.5 - 58) * 0.055];
    });
    curl.slice(0, -1).forEach(([x, z, h], i) => {
      const [x2, z2, h2] = curl[i + 1];
      for (const [a, b, ha, hb, d] of [
        [[x, z], [x2, z2], h, h2, 0],
        [[x2, z2], [x, z], h2, h, 0.4],
      ])
        run(out, a, b, (w, long) =>
          w.use(cast).face([
            [0, G - 0.5, d],
            [long, G - 0.5, d],
            [long, hb, d],
            [0, ha, d],
          ]),
        );
    });
    run(out, curl[4], curl[7], (w, long) =>
      w
        .at(long, 0, 0, Math.PI)
        .sign(long / 2, 70.4, 0.45, 8, 0.9, {
          text: 'FOOTE FIELD',
          letters: 'grotesk.bold',
          board: null,
          ink: [60, 74, 66],
          raised: 0.03,
        }),
    );
    for (const x of [-2635.5, -2546.6])
      for (const z of [4529, 4607]) {
        out.use(steel).box(x, G, z, 0.45, 25, 0.45, ['bottom']);
        out.use(black).box(x, G + 22.6, z, 0.4, 3, 4.4);
      }
    for (let i = 0; i < 4; i++) out.use(white).box(-2524 - i * 1.7, G, 4567, 1.7, 2.8 - i * 0.65, 73, ['bottom']);
    out.use(green).box(-2522.4, G, 4567, 3, 6, 6, ['bottom']);
    if (out.lod === 2) return;
    const [w0, w1, z0, z1] = [-2614.6, -2555.2, 4499.5, 4636.7];
    const lie = ([x, z], up = 0) => [x, ground(x, z) + 0.09 + up, z];
    const patch = (cover, a, b, c, d) => {
      const [xs, zs] = [spread(a, b, 6), spread(c, d, 6)];
      for (let i = 0; i + 1 < xs.length; i++)
        for (let k = 0; k + 1 < zs.length; k++)
          sheet(
            out,
            cover,
            [
              [xs[i], zs[k]],
              [xs[i + 1], zs[k]],
              [xs[i + 1], zs[k + 1]],
              [xs[i], zs[k + 1]],
            ].map((p) => lie(p)),
          );
    };
    const [yellow, line] = [look('paint.matt', [236, 198, 30]), look('paint.matt', [232, 234, 230])];
    patch(yellow, w0, w1, z0, z0 + 18.3);
    patch(yellow, w0, w1, z1 - 18.3, z1);
    for (let i = 0; i <= 22; i++) patch(line, w0, w1, z0 + 18.3 + i * 4.57 - 0.08, z0 + 18.3 + i * 4.57 + 0.08);
    for (const x of [w0, w1]) patch(line, x - 0.25, x + 0.25, z0, z1);
    const [mx, mz] = [(w0 + w1) / 2, (z0 + z1) / 2];
    const stroke = (p) =>
      sheet(
        out,
        yellow,
        p.map(([u, v]) => lie([mx - 5 + v, mz + u], 0.03)),
      );
    stroke([
      [-5, 1.6],
      [-2.6, 1.6],
      [1.2, 10],
      [-1.2, 10],
    ]);
    stroke([
      [5, 1.6],
      [2.6, 1.6],
      [-1.2, 10],
      [1.2, 10],
    ]);
    stroke([
      [-2.4, 4],
      [2.4, 4],
      [1.8, 5.6],
      [-1.8, 5.6],
    ]);
    for (const s of [-3.8, 3.8])
      stroke([
        [s - 2.4, 0],
        [s + 2.4, 0],
        [s + 2.4, 1.7],
        [s - 2.4, 1.7],
      ]);
  },
});

function offices(out, ring, foot, top, floors) {
  const step = (top - foot) / floors;
  sides(out, ring, (w, long) => {
    if (long < 9) return w.use(tan).wall(0, long, foot - 1.5, top + 2.6, []);
    for (let i = 0; i < floors; i++) {
      const y = foot + i * step;
      w.use(tan).wall(0, long, i ? y : foot - 1.5, y + step * 0.46, []);
      const q = [
        [0, y + step * 0.46, -0.5],
        [long, y + step * 0.46, -0.5],
        [long, y + step, -0.5],
        [0, y + step, -0.5],
      ];
      if (w.lod === 2) w.use(black).face(q);
      else {
        panel(w, {
          x: 0,
          y: y + step * 0.46,
          w: long,
          h: step * 0.54,
          cols: Math.round(long / 2.4),
          rows: 1,
          frame: black,
          glass: smoke,
          deep: 0.5,
        });
        w.use(tan).face([
          [0, y + step * 0.46, 0],
          [long, y + step * 0.46, 0],
          [long, y + step * 0.46, -0.5],
          [0, y + step * 0.46, -0.5],
        ]);
      }
    }
    w.use(tan).box(long / 2, top - 0.1, -0.35, long, 1.3, 0.7);
  });
  lid(out, ring, top + 0.4);
}

const donoghue = campus({
  id: 'sc-odonoghue',
  name: "J.G. O'Donoghue Building",
  at: [-2252, 4262.5],
  base: 66.2,
  radius: 78,
  height: 22,
  replaces: [89622],
  stop: [],
  build(out) {
    offices(
      out,
      [
        [-2290, 4210],
        [-2289.5, 4314.3],
        [-2211.7, 4314.1],
        [-2214, 4210],
      ],
      67,
      79.9,
      3,
    );
    for (const [x0, x1, z0, z1] of [
      [-2277, -2270.7, 4313, 4318],
      [-2232, -2225, 4207, 4211],
      [-2294, -2289, 4232.5, 4238],
      [-2214, -2210.2, 4285.7, 4292.4],
    ])
      block(out, tan, x0, x1, z0, z1, 65.5, 83.1);
    block(out, tan, -2250, -2238, 4222, 4240, 80.2, 84.8);
    block(out, tan, -2259, -2250, 4222, 4227.5, 80.2, 84.8);
    block(out, tan, -2259, -2248, 4285, 4304, 80.2, 84.8);
    block(out, tan, -2248, -2238, 4298, 4304, 80.2, 84.8);
    const [a, m, b] = [-2256, -2248.5, -2241];
    const glass = { tint: [92, 104, 112], mirror: 0.3, room: 'lobby' };
    out.glass(
      [
        [b, 81.6, 4285],
        [b, 81.6, 4240],
        [m, 86.4, 4240],
        [m, 86.4, 4285],
      ],
      glass,
    );
    out.glass(
      [
        [a, 81.6, 4240],
        [a, 81.6, 4285],
        [m, 86.4, 4285],
        [m, 86.4, 4240],
      ],
      glass,
    );
    for (const [z, turn] of [
      [4285, 0],
      [4240, Math.PI],
    ])
      out.at(m, 0, z, turn).glass(
        [
          [-7.5, 81.6, 0],
          [7.5, 81.6, 0],
          [0, 86.4, 0],
        ].concat([[0, 86.4, 0]]),
        glass,
      );
    sides(
      out,
      [
        [a, 4240],
        [b, 4240],
        [b, 4285],
        [a, 4285],
      ],
      (w, long) => w.use(tan).wall(0, long, 80, 81.6, []),
    );
    if (!out.lod)
      for (const z of spread(4240, 4285, 3))
        for (const x of [a, b])
          out.use(black).tube(
            [
              [x, 81.7, z],
              [m, 86.5, z],
            ],
            0.07,
            4,
          );
  },
});

const crawford = campus({
  id: 'sc-crawford',
  name: 'Neil Crawford Provincial Centre',
  at: [-2377, 4329.5],
  base: 66.5,
  radius: 78,
  height: 19,
  replaces: [89550],
  stop: [],
  build(out) {
    offices(
      out,
      [
        [-2426.8, 4291],
        [-2426.8, 4368],
        [-2326, 4367.5],
        [-2326, 4291],
      ],
      67.4,
      79.5,
      3,
    );
    for (const [x0, x1, z0, z1] of [
      [-2430.4, -2426, 4303.2, 4309.9],
      [-2404.4, -2398, 4367, 4371.8],
      [-2327, -2322, 4348, 4355],
      [-2354, -2347, 4287, 4292],
    ])
      block(out, tan, x0, x1, z0, z1, 65.5, 82.6);
    block(out, tan, -2444, -2426, 4322, 4340, 65.8, 71.6);
    block(out, tan, -2415, -2395, 4322, 4333, 79.7, 84.1);
    block(out, tan, -2352, -2331, 4331, 4342, 79.7, 84.1);
    block(out, tan, -2395, -2352, 4322, 4331, 79.7, 82.7);
    block(out, tan, -2395, -2352, 4333, 4342, 79.7, 82.7);
  },
});

const longman = campus({
  id: 'sc-longman',
  name: 'O. S. Longman Building',
  at: [-2574, 4312],
  base: 65.3,
  radius: 46,
  height: 46,
  replaces: [89544],
  stop: [],
  build(out) {
    const [x0, x1, z0, z1, foot, top] = [-2606, -2575, 4295, 4327.6, 64.6, 101];
    sides(
      out,
      [
        [x0, z0],
        [x1, z0],
        [x1, z1],
        [x0, z1],
      ],
      (w, long) => {
        const list =
          w.lod === 2
            ? []
            : [0.27, 0.73].flatMap((t) =>
                Array.from({ length: 8 }, (_, i) => ({
                  x: long * t - 0.6,
                  y: 72 + i * 3.6,
                  w: 1.2,
                  h: 1.9,
                  fill: 'fixed',
                  sill: false,
                  glass: { room: 'office', blinds: 0.4 },
                })),
              );
        w.use(cream).wall(0, long, foot, top, list);
        if (!w.lod)
          for (const x of spread(0.2, long - 0.2, 6))
            w.use(look('concrete.precast', [196, 180, 156])).box(x, foot, 0.06, 0.4, top - foot, 0.14, [
              'back',
              'top',
              'bottom',
            ]);
        w.use(white).face([
          [0, top, 0],
          [long, top, 0],
          [long - 5.4, 107.8, -5.4],
          [5.4, 107.8, -5.4],
        ]);
      },
    );
    lid(
      out,
      [
        [x0 + 5.4, z0 + 5.4],
        [x1 - 5.4, z0 + 5.4],
        [x1 - 5.4, z1 - 5.4],
        [x0 + 5.4, z1 - 5.4],
      ],
      107.8,
    );
    block(out, white, -2595.5, -2587, 4308, 4316.5, 107.7, 110.7);
    sides(
      out,
      [
        [-2576, 4294.3],
        [-2540.2, 4294],
        [-2540.2, 4326.4],
        [-2576, 4327.4],
      ],
      (w, long) => {
        w.use(cream).wall(0, long, foot, 71, []);
        if (long > 20) strips(w, 3, long - 3, [[67, 68.9]], { step: 1.8, frame: black, glass: smoke });
      },
    );
    lid(
      out,
      [
        [-2576, 4294.3],
        [-2540.2, 4294],
        [-2540.2, 4326.4],
        [-2576, 4327.4],
      ],
      70.7,
    );
  },
});

const examiner = campus({
  id: 'sc-examiner',
  name: 'Alberta Medical Examiner',
  at: [-2537, 4194],
  base: 64.2,
  radius: 58,
  height: 12,
  replaces: [89471],
  stop: [],
  build(out) {
    const ring = [
      [-2577.4, 4167.7],
      [-2577.3, 4187.4],
      [-2580.8, 4187.4],
      [-2580.8, 4204.3],
      [-2577.9, 4204.3],
      [-2574.2, 4208.1],
      [-2574.2, 4218.9],
      [-2557.7, 4218.9],
      [-2557.7, 4222.4],
      [-2549.5, 4222.4],
      [-2549.5, 4219.1],
      [-2551.1, 4219.1],
      [-2551.1, 4208.1],
      [-2555.8, 4208.1],
      [-2555.8, 4190.3],
      [-2536.3, 4190.3],
      [-2536.3, 4203.5],
      [-2535.5, 4203.6],
      [-2535.5, 4209.3],
      [-2533.8, 4209.3],
      [-2533.8, 4230.1],
      [-2511.9, 4230.1],
      [-2511.9, 4210.3],
      [-2514.6, 4210.3],
      [-2514.6, 4205.5],
      [-2516.2, 4205.5],
      [-2516.2, 4203.5],
      [-2513.0, 4203.5],
      [-2513.0, 4198.2],
      [-2503.6, 4198.3],
      [-2503.6, 4197.2],
      [-2502.2, 4197.2],
      [-2500.1, 4191.9],
      [-2500.1, 4188.1],
      [-2503.8, 4188.1],
      [-2503.8, 4186.0],
      [-2498.2, 4182.5],
      [-2498.1, 4171.6],
      [-2493.2, 4171.7],
      [-2493.1, 4158.4],
      [-2513.9, 4158.2],
      [-2516.6, 4159.8],
      [-2534.1, 4159.9],
      [-2534.1, 4162.6],
      [-2551.5, 4162.7],
      [-2551.4, 4167.6],
    ];
    sides(out, ring, (w, long) => {
      w.use(mauve).wall(0, long, 63.4, 70.4, []);
      seams(w, look('concrete.precast', [150, 124, 118]), 0, long, 63.4, 70.4, 3, 0.05);
    });
    lid(out, ring, 69.9);
    coping(out, ring, 70.4, look('panel.metal', [150, 128, 122]));
    block(out, mauve, -2576.5, -2557.5, 4187, 4208.5, 69.8, 72.6);
    block(out, mauve, -2526.5, -2512, 4210.3, 4230, 69.8, 74.6);
  },
});

const barn = campus({
  id: 'sc-dairy-barn',
  name: 'University Farm dairy barn',
  at: [-2843, 4642],
  base: 68.2,
  radius: 30,
  height: 11,
  replaces: [446860],
  stop: [],
  build(out) {
    const [walls, cover] = [look('paint.matt', [226, 224, 214]), look('roof.shingle', [128, 92, 76])];
    const wing = (o, long, wide, eave, ridge) => {
      const h = wide / 2;
      const line = [
        [-h - 0.4, eave - 0.2],
        [-h * 0.62, eave + (ridge - eave) * 0.66],
        [0, ridge],
        [h * 0.62, eave + (ridge - eave) * 0.66],
        [h + 0.4, eave - 0.2],
      ];
      for (const turn of [0, Math.PI]) {
        const w = o.at(0, 0, 0, turn).at(-long / 2, 0, h);
        w.use(walls).wall(
          0,
          long,
          67.6,
          eave,
          w.lod === 2
            ? []
            : Array.from({ length: Math.floor(long / 3) }, (_, i) => ({
                x: 1 + i * 3,
                y: 69.4,
                w: 0.9,
                h: 1,
                fill: 'fixed',
                sill: false,
                glass: { room: 'office' },
              })),
        );
      }
      bowed(o, -long / 2, long / 2, line, cover, walls, eave - 0.2);
      for (const [x, turn] of [
        [long / 2, -Math.PI / 2],
        [-long / 2, Math.PI / 2],
      ])
        o.at(x, 0, turn < 0 ? h : -h, turn)
          .use(walls)
          .wall(0, wide, 67.6, eave, []);
    };
    wing(out.at(-2847.6, 0, 4642, Math.PI / 2), 35.4, 12.6, 72, 78.1);
    wing(out.at(-2832, 0, 4630.2), 18, 9.8, 71.4, 76.5);
    block(out, walls, -2862.8, -2854, 4625.3, 4632.4, 67.6, 71.6);
  },
});

export const place = {
  id: 'south-campus',
  name: 'South Campus',
  landmarks: [go, saville, foote, donoghue, crawford, longman, examiner, barn],
};
