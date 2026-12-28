// @ts-nocheck
import { fins, house, sides } from '../uofa/kit.ts';
import { bays, box, even, flat, glazed, lights, look, mass, site } from './kit.ts';

const white = look('paint.gloss', [238, 238, 232], 0.08);
const bronze = look('steel.painted', [70, 64, 58], 0.1);
const room = { tint: [96, 112, 120], mirror: 0.35, room: 'office' };

const red = look('brick.red', [160, 66, 48], 0.2);
const fin = look('concrete.precast', [230, 226, 214], 0.25);
export const brainAging = site(227334, 'brain-and-aging', 'Brain and Aging Research Building', 91, (out, lod) => {
  mass(
    out,
    [
      [-1995.4, 2315.6],
      [-2015.1, 2315.6],
      [-2014.7, 2362.4],
      [-1995.6, 2362.4],
    ],
    74.2,
    87.2,
    red,
    (w, long) => {
      const blank = 4.2;
      const [x0, x1] = [blank, long - blank];
      flat(w, look('concrete.precast', [206, 200, 186], 0.25), x0, x1, 74.2, 87.7, 0.03);
      const n = Math.round((x1 - x0) / 1.55);
      lights(
        w,
        even(x0, x1, n),
        0.8,
        [
          [75, 76.6],
          [78, 81.4],
          [82.8, 86.4],
        ],
        { frame: bronze, glass: room, m: 2, far: [96, 98, 98] },
      );
      fins(w, x0, x1, (x1 - x0) / n, 74.4, 87.8, 0.24, 0.55);
      if (lod < 2)
        for (const x of [x0 - 0.3, x1 + 0.3]) w.use(fin).box(x, 74.4, 0.25, 0.6, 13.4, 0.5, ['back', 'bottom']);
      flat(w, fin, 0, long, 87.1, 87.9, 0.58);
    },
    { parapet: 0.6, coping: fin },
  );
  mass(
    out,
    [
      [-1997.4, 2308.8],
      [-2010, 2313.6],
      [-2010, 2315.7],
      [-1995.4, 2315.7],
      [-1995.2, 2315],
    ],
    74.2,
    78.4,
    red,
    null,
    { parapet: 0.4 },
  );
  house(out, box(-2013.5, -2004, 2317.5, 2331.5), 87.2, 90.7, look('concrete.precast', [170, 164, 150], 0.3));
  house(out, box(-2003.5, -1996.6, 2342, 2362), 87.2, 90.8, look('concrete.precast', [170, 164, 150], 0.3));
});

const precast = look('concrete.precast', [226, 224, 216], 0.3);
const lit = look('concrete.precast', [240, 238, 230], 0.25);
const shade = look('concrete.precast', [196, 194, 188], 0.25);
export const couttsLibrary = site(227335, 'coutts-library', 'H. T. Coutts Education Library', 86, (out, lod) => {
  mass(
    out,
    [
      [-2060.1, 2301],
      [-2085.5, 2301],
      [-2085.8, 2355.8],
      [-2079.3, 2355.7],
      [-2079.2, 2352.8],
      [-2060.2, 2352.6],
    ],
    74.4,
    85.1,
    precast,
    (w, long, i, a, b) => {
      if (!(a[0] > -2061 && b[0] > -2061)) return;
      const n = lod === 2 ? 9 : 27;
      for (const [y0, y1] of [
        [75, 80.2],
        [80.4, 85.6],
      ])
        for (let k = 0; k < n; k++) {
          const [x0, x1] = [(long * k) / n, (long * (k + 1)) / n];
          const [x, y, d] = [(x0 + x1) / 2, (y0 + y1) / 2, lod === 2 ? 0.06 : 0.32];
          w.use(lit).face(
            [
              [x, y0, 0.04],
              [x, y1, 0.04],
              [x0, y, d],
            ].reverse(),
          );
          w.use(shade).face([
            [x, y0, 0.04],
            [x1, y, d],
            [x, y1, 0.04],
          ]);
        }
    },
    { parapet: 0.6 },
  );
});

const umber = look('brick.brown', [134, 98, 78], 0.25);
const cream = look('concrete.precast', [220, 212, 192], 0.25);
export const humanEcology = site(88866, 'human-ecology', 'Human Ecology Building', 85, (out, lod) => {
  mass(
    out,
    [
      [-2587.2, 2103.6],
      [-2600.9, 2103.7],
      [-2600.9, 2115],
      [-2587.2, 2115],
    ],
    68.8,
    85,
    cream,
    null,
    { parapet: 0.5 },
  );
  mass(
    out,
    [
      [-2586.6, 2115],
      [-2606.2, 2115],
      [-2605.5, 2174],
      [-2585.8, 2174],
    ],
    68.8,
    82.8,
    umber,
    (w, long, i, a, b) => {
      flat(w, cream, 0, long, 82, 83.4, 0.06);
      if (long < 30) return;
      const xs = bays(1, long - 1, 3.1);
      for (const x of xs) {
        flat(w, cream, x - 0.72, x + 0.72, 69.4, 82, 0.04);
        if (lod < 2)
          for (const s of [-0.95, 0.95]) w.use(umber).box(x + s, 69, 0.13, 0.42, 13, 0.26, ['back', 'bottom', 'top']);
      }
      lights(
        w,
        xs,
        1.2,
        [
          [70.6, 73],
          [75, 77.4],
          [79.2, 81.6],
        ],
        { frame: bronze, glass: room, m: 2 },
      );
      if (a[0] < -2600 && lod < 2) {
        const x = long * 0.5;
        w.use(cream).box(x, 72.6, 1.6, 7, 0.4, 3.2, ['back']);
        glazed(w, x - 3, x + 3, 69.5, 72.6, 1.5, 3, {
          frame: bronze,
          glass: { tint: [140, 150, 148], mirror: 0.25, room: 'lobby' },
          z: 0.3,
        });
      }
    },
    { parapet: 0.6 },
  );
});

const buff = look('concrete.precast', [210, 192, 156], 0.25);
const brown = look('brick.brown', [140, 92, 72], 0.2);
export const bloodServices = site(
  88948,
  'canadian-blood-services',
  'Canadian Blood Services',
  91,
  (out, lod) => {
    const ring = box(-2253.2, -2205, 2818.1, 2866.4);
    const inner = box(-2249, -2209.2, 2822.3, 2862.2);
    mass(
      out,
      inner,
      71.8,
      77.4,
      brown,
      (w, long) => lights(w, bays(1, long - 1, 5), 4, [[72.8, 76]], { frame: bronze, glass: room, n: 3 }),
      { parapet: 0 },
    );
    sides(out, ring, (w, long) => {
      for (const [a, b] of [
        [77.2, 80.2],
        [82, 86.9],
      ])
        flat(w, buff, 0, long, a, b, 0);
      if (lod === 2) flat(w, look('paint.matt', [74, 84, 90]), 0, long, 80.2, 82, -0.6);
      else {
        lights(w, bays(0, long, 1.9), 1.9, [[80.2, 82]], { frame: bronze, glass: room, z: -0.6 });
        w.use(buff).face([
          [0, 80.2, 0],
          [long, 80.2, 0],
          [long, 80.2, -0.6],
          [0, 80.2, -0.6],
        ]);
        w.use(buff).face([
          [0, 82, -0.6],
          [long, 82, -0.6],
          [long, 82, 0],
          [0, 82, 0],
        ]);
        flat(w, look('concrete.precast', [184, 166, 130], 0.25), 0, long, 84.3, 84.42, 0.02);
        for (let k = 0; k <= 5; k++)
          w.use(buff).box(Math.max(0.5, Math.min(long - 0.5, (long * k) / 5)), 71.8, -0.55, 0.9, 5.4, 0.9, [
            'top',
            'bottom',
          ]);
      }
    });
    out.use(buff).face([...ring].map(([x, z]) => [x, 77.2, z]).reverse());
    mass(out, ring, 86.2, 86.3, buff, null, { parapet: 0.6 });
    house(out, box(-2230.5, -2211, 2825, 2845), 86.3, 90.7, brown);
    house(out, box(-2242, -2228, 2839, 2855), 86.3, 89.4, brown);
  },
  { radius: 42 },
);

const honey = look('brick.buff', [212, 178, 120], 0.25);
const course = look('concrete.precast', [226, 212, 180], 0.2);
export const aberhart = site(
  88942,
  'aberhart-centre',
  'Aberhart Centre',
  94,
  (out, lod) => {
    const S = [
      [75.4, 77.2],
      [78.9, 80.8],
      [82.3, 84.2],
      [85.6, 87.5],
    ];
    const dress = (rows) => (w, long, i, a, b) => {
      if (long < 5) return;
      flat(w, look('concrete', [170, 164, 152], 0.3), 0, long, 73.4, 74.7, 0.05);
      for (const [y, z] of rows) {
        flat(w, course, 0.6, long - 0.6, y - 0.25, y, 0.08);
        if (lod < 2) flat(w, course, 0.6, long - 0.6, z, z + 0.2, 0.08);
      }
      lights(w, bays(0.8, long - 0.8, 2.5), 1.75, rows, {
        frame: white,
        glass: room,
        n: 2,
        m: 2,
        trim: white,
        edge: 0.08,
      });
    };
    mass(
      out,
      [
        [-2366.3, 2970.2],
        [-2402.6, 2959.8],
        [-2394.6, 2930],
        [-2412.6, 2936],
        [-2418.3, 2956.1],
        [-2454.9, 2945.8],
        [-2467.9, 2949.4],
        [-2464.4, 2963.8],
        [-2453.2, 2961.4],
        [-2374.4, 2982.8],
        [-2366.7, 2990.5],
        [-2356.7, 2980.2],
      ],
      73.4,
      88.4,
      honey,
      dress(S),
      { parapet: 0.6, coping: course },
    );
    mass(
      out,
      [
        [-2392.6, 2922.3],
        [-2432.4, 2910.8],
        [-2437.4, 2928.8],
        [-2412.6, 2936],
        [-2394.6, 2930],
      ],
      73.4,
      81.8,
      honey,
      dress(S.slice(0, 2)),
      { parapet: 0.6, coping: course },
    );
    mass(
      out,
      [
        [-2411, 2957],
        [-2418.6, 2959.2],
        [-2417, 2964.6],
        [-2409.4, 2962.4],
      ],
      88.4,
      93.4,
      honey,
      null,
      { parapet: 0.4 },
    );
  },
  { radius: 74 },
);

const russet = look('brick.red', [138, 72, 56], 0.25);
const sill = look('concrete.precast', [214, 208, 194], 0.2);
export const researchTransition = site(
  88939,
  'research-transition',
  'Research Transition Facility',
  91,
  (out, lod) => {
    const S = [
      [75.2, 76.8],
      [78.6, 80.3],
      [81.8, 83.5],
      [84.6, 86],
    ];
    const dress = (rows) => (w, long) => {
      if (long < 4) return;
      flat(w, sill, 0, long, 73, 74.4, 0.05);
      lights(w, bays(0.8, long - 0.8, 3.7), 1.25, rows, { frame: white, glass: room, m: 2, trim: white, edge: 0.12 });
    };
    const wing = (ring, top, n) =>
      mass(out, ring, 73, top, russet, dress(S.slice(0, n)), { parapet: 0.7, coping: sill });
    wing(box(-2368.2, -2321.8, 2691.7, 2703.3), 86.6, 4);
    wing(box(-2339.5, -2327.8, 2703.3, 2746.6), 86.6, 4);
    wing(box(-2388, -2321.3, 2746.6, 2758.4), 87, 4);
    wing(box(-2400.1, -2388, 2729.6, 2758.4), 85.4, 3);
    house(out, box(-2333, -2324, 2745, 2754), 87, 90.6, russet);
    mass(
      out,
      [
        [-2339.7, 2677.2],
        [-2367.8, 2677.3],
        [-2400, 2681.1],
        [-2400, 2703.6],
        [-2368.2, 2703.3],
        [-2368.2, 2691.7],
        [-2335.7, 2691.7],
        [-2335.7, 2684],
      ],
      73,
      79.4,
      russet,
      (w, long) => {
        if (long < 5) return;
        lights(
          w,
          bays(1, long - 1, 5.6).flatMap((x) => [x - 0.95, x + 0.95]),
          1.2,
          [[74.6, 77.6]],
          { frame: white, glass: room, m: 3, trim: white, edge: 0.1 },
        );
        flat(w, sill, 0, long, 73, 73.9, 0.05);
      },
      { parapet: 0.6, coping: sill },
    );
  },
  { radius: 62 },
);

const shed = look('panel.metal', [222, 220, 208], 0.2);
const yellow = look('panel.metal', [230, 176, 40], 0.1);
export const materialsManagement = site(
  88848,
  'materials-management',
  'Materials Management',
  88.5,
  (out, lod) => {
    const dress = (top) => (w, long) => {
      flat(w, yellow, 0, long, 75.6, 77, 0.05);
      flat(w, look('concrete', [168, 162, 150], 0.35), 0, long, 71.6, 74.6, 0.05);
      if (lod === 0)
        for (let x = 0.9; x < long; x += 1.8) flat(w, look('paint.matt', [204, 202, 190]), x, x + 0.06, 77, top, 0.03);
    };
    mass(out, box(-2514.5, -2455.8, 2649, 2701.6), 71.6, 83.8, shed, dress(84.3), { parapet: 0.6 });
    mass(out, box(-2543.4, -2514.5, 2649, 2701.6), 71.6, 87.8, shed, dress(88.3), { parapet: 0.6 });
  },
  { radius: 56 },
);
