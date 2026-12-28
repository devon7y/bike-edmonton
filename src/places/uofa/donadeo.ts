// @ts-nocheck
import { campus } from './kit.ts';
import { clad, coping, lid, panel, run, seams } from './facade.ts';
import { badge, eave, light, red } from './engineering-kit.ts';

const bar = { surface: 'stone.schist', tint: [196, 190, 188], wear: 0.1 };
const fin = { surface: 'panel.metal', tint: [104, 108, 112], wear: 0.1 };
const soffit = { surface: 'panel.metal', tint: [74, 78, 80], wear: 0.1 };
const silver = { surface: 'panel.metal', tint: [150, 156, 160], wear: 0.1 };
const stone = { surface: 'panel.stone', tint: [198, 184, 156], wear: 0.2 };
const joint = { surface: 'panel.stone', tint: [120, 108, 88] };
const sky = { tint: [150, 184, 194], mirror: 0.34, room: 'office', blinds: 0.35 };
const link = { tint: [118, 160, 158], mirror: 0.28, room: 'lobby' };

const pseudo = (n) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

function striped(wall, length, y0, y1, seed, h = 4.05) {
  const floors = Math.round((y1 - y0) / h);
  panel(wall, {
    x: 0,
    y: y0,
    w: length,
    h: y1 - y0,
    cols: Math.round(length / 1.5),
    rows: floors * 2,
    frame: light,
    glass: sky,
    deep: 0,
  });
  if (wall.lod === 2) return;
  const rows = wall.lod === 0 ? floors * 4 : floors;
  for (let r = 0; r < rows; r++) {
    const y = y0 + ((y1 - y0) * (r + 0.1)) / rows;
    let x = -pseudo(seed + r * 3.3) * 6;
    for (let k = 0; x < length; k++) {
      const w = 5 + pseudo(seed + r * 7.7 + k) * 13;
      const thick = r % 4 === 0;
      if (thick || pseudo(seed + r * 5.1 + k * 2.3) > 0.42) {
        const [a, b] = [Math.max(0, x), Math.min(length, x + w)];
        if (b - a > 0.6)
          wall
            .use(thick || pseudo(seed + k * 9.1 + r) > 0.75 ? bar : fin)
            .box((a + b) / 2, y, 0.1, b - a, thick ? 0.62 : 0.16, thick ? 0.12 : 0.3, ['back']);
      }
      x += w + (thick ? 0 : 1.5);
    }
  }
}

export const donadeo = campus({
  id: 'uofa-donadeo',
  name: 'Donadeo Innovation Centre for Engineering',
  at: [-2548, 1820],
  base: 72.2,
  radius: 58,
  height: 66,
  replaces: [88904],
  stop: [
    [
      [-2597.7, 1807.3],
      [-2597.6, 1829.3],
      [-2594.6, 1833.2],
      [-2551.6, 1833.1],
      [-2501.3, 1828.9],
      [-2499, 1824.7],
      [-2499.1, 1806.8],
    ],
  ],
  build(out, lod) {
    const side = (x, z, x2, z2, fn) => run(out, [x, z], [x2, z2], fn);
    const [w, e, n, s] = [-2597.6, -2499, 1808.4, 1829.2];
    const [low, frame, step, top] = [84, 89.4, 113.9, 131.6];
    side(w, n, w, s, (wall, length) => {
      clad(wall, red, length, low, step);
      panel(wall.at(0, 0, 0.12), {
        x: -1.4,
        y: frame,
        w: 14.2,
        h: 111.4 - frame,
        cols: 10,
        rows: 10,
        frame: light,
        glass: sky,
        deep: 0,
      });
      if (lod < 2)
        for (let i = 0; i <= 5; i++)
          wall.use(silver).box(5.7, frame + (i * (111.4 - frame)) / 5 - 0.1, 0.16, 14.2, 0.2, 0.12, ['back']);
      badge(wall, 3.4, 112.6, 0.95);
      clad(wall.at(0, 0, -5), soffit, length, 71.4, low);
      panel(wall, { x: 0, y: 78.4, w: 8, h: low - 78.4, cols: 6, rows: 2, frame: light, glass: link, deep: 0 });
      wall.use({ surface: 'panel.metal', tint: [122, 170, 156] }).box(4, 77.2, -2.5, 8, 1.2, 5);
      const g = wall.at(8, 0, 0);
      panel(g, { x: 0, y: 72, w: 7.6, h: low - 72, cols: 5, rows: 6, frame: light, glass: link, deep: 0 });
      if (lod < 2) {
        for (let i = 0; i < 9; i++)
          g.use(i % 3 ? fin : bar).box(3.8, 72.5 + i * 1.3, 0.1, 7.6, i % 3 ? 0.2 : 0.55, 0.16, ['back']);
        wall.use(silver).column(1.6, 71.6, -1.4, 5.7, 0.4, 'plain');
        const b = wall.at(16.2, 0, 0);
        b.use(silver).box(1.7, 77.4, 1.1, 3.4, 0.35, 2.4);
        b.use(silver).box(1.7, 92.6, 1.1, 3.4, 0.35, 2.4);
        b.use(silver).box(0.12, 77.4, 1.1, 0.24, 15.5, 2.4);
        b.use(silver).box(3.28, 77.4, 1.1, 0.24, 15.5, 2.4);
        panel(b.at(0, 0, 1.7), { x: 0.2, y: 77.7, w: 3, h: 14.9, cols: 2, rows: 5, frame: light, glass: sky, deep: 0 });
        wall
          .at(0, 0, -1.6)
          .use(light)
          .wall(
            15.8,
            20.8,
            72,
            76.6,
            [0, 1].map((i) => ({
              x: 16 + i * 2.4,
              y: 72.2,
              w: 2.2,
              h: 2.6,
              fill: 'doors',
              frame: light,
              glass: { room: 'lobby' },
              sill: false,
            })),
          );
      }
    });
    out.use(soffit).face([
      [w, low, n],
      [-2584, low, n],
      [-2584, low, s],
      [w, low, s],
    ]);
    side(w, s, w + 12, s, (wall, length) => clad(wall, red, length, low, step));
    side(-2594.6, s, -2594.6, 1840, (wall, length) => {
      panel(wall, { x: 0, y: 82.6, w: length, h: 26, cols: 7, rows: 12, frame: light, glass: link, deep: 0 });
      if (lod < 2)
        for (let i = 0; i < 7; i++) wall.use(silver).box(length / 2, 82.4 + i * 4.3, 0.06, length, 0.3, 0.12, ['back']);
      const low = wall.at(0, 0, 1.4);
      clad(low, stone, length, 71.4, 82.4);
      wall.use(soffit).box(length / 2, 82.3, 0.7, length, 0.3, 1.5);
      if (lod < 2) {
        low.sign(6, 77.9, 0.05, 4.6, 0.62, { text: 'DONADEO', board: null, ink: [40, 42, 46], raised: true });
        low.sign(7.2, 77.1, 0.05, 7, 0.42, {
          text: 'Innovation Centre for Engineering',
          board: null,
          ink: [40, 42, 46],
        });
        low.sign(4.9, 76.5, 0.05, 2.6, 0.36, { text: '9211 - 116 ST', board: null, ink: [40, 42, 46] });
        badge(low, 2.3, 77.3, 0.85);
      }
      if (lod === 0)
        for (let r = 0; r < 4; r++) {
          low.use(joint).box(length / 2, 74 + r * 2.4, 0.004, length, 0.05, 0.02, ['back']);
          for (let i = 0; i < 6; i++)
            low
              .use(joint)
              .box(((i + (r % 2) * 0.5 + 0.3) * length) / 6.4, 74 + r * 2.4, 0.004, 0.05, 2.4, 0.02, ['back']);
        }
    });
    out.use(stone).box(-2595.3, 71.4, 1829.3, 1.5, 11, 0.3);
    lid(
      out,
      [
        [-2594.6, 1833],
        [-2570, 1833],
        [-2570, s],
        [-2594.6, s],
      ],
      108.6,
    );
    side(-2503, n, -2538, n, (wall, length) => clad(wall, red, length, 127.8, top));
    side(-2503, 1807, -2538, 1807, (wall, length) => {
      striped(wall, length, frame - 0.5, 127.8, 3);
      if (lod < 2) {
        for (const [x, y, w, h] of [[6, 100.5, 8, 4]]) {
          wall.use(soffit).box(x + w / 2, y, 0.8, w, 0.3, 1.6);
          wall.use(soffit).box(x + w / 2, y + h, 0.8, w, 0.3, 1.6);
          wall.use(soffit).box(x + 0.15, y, 0.8, 0.3, h, 1.6);
          wall.use(soffit).box(x + w - 0.15, y, 0.8, 0.3, h, 1.6);
          panel(wall.at(0, 0, 1.3), {
            x: x + 0.3,
            y: y + 0.3,
            w: w - 0.6,
            h: h - 0.3,
            cols: 5,
            rows: 1,
            frame: light,
            glass: sky,
            deep: 0,
          });
        }
      }
    });
    side(-2539.5, 1807, w - 0.1, 1807, (wall, length) => {
      striped(wall, length, frame - 0.5, 110.2, 17);
      if (lod < 2) {
        wall.use(soffit).box(10, 97, 0.6, 2.4, 7, 1.2);
        panel(wall.at(0, 0, 1.22), {
          x: 9,
          y: 97.2,
          w: 2,
          h: 6.6,
          cols: 1,
          rows: 3,
          frame: light,
          glass: sky,
          deep: 0,
        });
      }
    });
    side(e, n, -2503, n, (wall, length) =>
      panel(wall, {
        x: 0,
        y: frame - 0.5,
        w: length,
        h: 127.8 - frame + 0.5,
        cols: 3,
        rows: 19,
        frame: light,
        glass: link,
        deep: 0,
      }),
    );
    for (const [x, y] of [
      [-2503, 127.8],
      [-2539.5, 110.2],
    ])
      side(x, n + 1, x, 1807, (wall, length) => clad(wall, silver, length, frame - 0.5, y));
    for (const [x, y] of [
      [-2538, 127.8],
      [w - 0.1, 110.2],
    ])
      side(x, 1807, x, n + 1, (wall, length) => clad(wall, silver, length, frame - 0.5, y));
    lid(
      out,
      [
        [w, n + 0.2],
        [-2539.5, n + 0.2],
        [-2539.5, 1807],
        [w, 1807],
      ],
      110.2,
    );
    out.use(soffit).face([
      [w, frame - 0.5, 1807],
      [e, frame - 0.5, 1807],
      [e, frame - 0.5, n + 2],
      [w, frame - 0.5, n + 2],
    ]);
    side(-2538, n + 0.6, -2586, n + 0.6, (wall, length) => {
      if (lod < 2) wall.use(fin).louvres(0, length, 110.2, 112.4, 0.05);
      else clad(wall, fin, length, 110, 112.4);
      panel(wall, {
        x: 0,
        y: 112.4,
        w: length,
        h: 128.6 - 112.4,
        cols: 32,
        rows: 8,
        frame: light,
        glass: sky,
        deep: 0,
      });
      clad(wall, eave, length, 128.6, top);
    });
    side(e, n + 1.4, w, n + 1.4, (wall, length) => clad(wall, red, length, low - 0.4, frame));
    side(-2503, 1810, -2584, 1810, (wall, length) => clad(wall, soffit, length, 71.4, low));
    side(-2586, n + 0.6, -2586, 1832, (wall, length) => {
      panel(wall, { x: 0, y: 110.4, w: 13, h: 18.2, cols: 9, rows: 8, frame: light, glass: sky, deep: 0 });
      clad(wall.at(13, 0, 0), red, length - 13, 110.4, 128.6);
      clad(wall, eave, length, 128.6, top);
    });
    lid(
      out,
      [
        [w, s],
        [-2586, s],
        [-2586, n],
        [w, n],
      ],
      110.4,
    );
    side(-2586, n, w, n, (wall, length) => clad(wall, red, length, 110, step));
    side(-2586, s, -2586, n, (wall, length) => clad(wall, red, length, 110.4, step));
    side(e, 1824.7, e, n, (wall, length) => {
      clad(wall, red, length, low, 127.8);
      striped(wall.at(4.6, 0, 0.12), length - 4.6 + 1.4, frame + 0.6, 124.6, 31);
      clad(wall.at(0, 0, -2.6), soffit, length, 71.4, low);
      panel(wall.at(0, 0, -0.4), {
        x: 7,
        y: 71.8,
        w: 7.4,
        h: low - 71.8,
        cols: 5,
        rows: 4,
        frame: light,
        glass: link,
        deep: 0,
      });
      badge(wall.at(0, 0, -2.5), 4.4, 79.4, 1.1);
      if (lod < 2)
        wall
          .at(0, 0, -2.5)
          .use(light)
          .wall(2.6, 6.6, 72, 75, [
            { x: 3, y: 72.2, w: 3, h: 2.5, fill: 'doors', frame: light, glass: { room: 'lobby' }, sill: false },
          ]);
    });
    out.use(soffit).face([
      [-2503, low, n],
      [e, low, n],
      [e, low, 1824.7],
      [-2503, low, 1824.7],
    ]);
    side(-2506, 1824.7, -2506, n, (wall, length) => clad(wall, red, length, 127.8, top));
    lid(
      out,
      [
        [-2506, 1824.7],
        [e, 1824.7],
        [e, 1807],
        [-2506, 1807],
      ],
      127.8,
    );
    lid(
      out,
      [
        [-2538, n],
        [-2506, n],
        [-2506, 1807],
        [-2538, 1807],
      ],
      127.8,
    );
    side(-2525, s, -2501.4, s, (wall, length) => {
      panel(wall, { x: 0, y: 83, w: length, h: 44, cols: 15, rows: 21, frame: light, glass: sky, deep: 0 });
      if (lod < 2)
        for (let i = 0; i <= 11; i++) wall.use(silver).box(length / 2, 83 + i * 4, 0.06, length, 0.26, 0.12, ['back']);
      clad(wall, eave, length, 127, top);
    });
    side(-2501.4, s, -2501.4, 1824.7, (wall, length) => clad(wall, red, length, 83, 127.8));
    side(-2501.4, 1824.7, e, 1824.7, (wall, length) => clad(wall, red, length, 71.4, 127.8));
    side(-2537, 1831, -2525, 1831, (wall, length) => clad(wall, red, length, 83, top));
    side(-2525, 1831, -2525, s, (wall, length) => clad(wall, red, length, 83, top));
    side(-2586, 1832, -2537, 1832, (wall, length) => {
      clad(wall, soffit, length, 100, 113);
      panel(wall, { x: 0, y: 113, w: length, h: 15.6, cols: 32, rows: 8, frame: light, glass: sky, deep: 0 });
      clad(wall, eave, length, 128.6, top);
    });
    const ring = [
      [-2586, 1832],
      [-2525, 1832],
      [-2525, s],
      [-2506, s],
      [-2506, n],
      [-2586, n],
    ];
    lid(out, ring, top - 0.1);
    coping(out, ring, top, eave, { drop: 0.5, out: 0.9, wide: 1.4 });
    const p = [
      [-2539, 1822.4],
      [-2525, 1822.4],
      [-2525, 1809.4],
      [-2539, 1809.4],
    ];
    p.forEach((a, i) =>
      run(out, a, p[(i + 1) % 4], (wall, length) => {
        clad(wall, silver, length, top - 0.1, 137.2);
        seams(wall, fin, 0, length, top, 137, 1.2);
      }),
    );
    lid(out, p, 137.2);
  },
});
