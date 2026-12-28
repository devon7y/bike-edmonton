// @ts-nocheck
import { band, house } from '../uofa/kit.ts';
import { bays, box, even, flat, glazed, lights, look, mass, night, site, sites } from './kit.ts';

const white = look('paint.gloss', [236, 236, 230], 0.08);
const bronze = look('steel.painted', [74, 66, 58], 0.1);
const flatGlass = { tint: [118, 132, 138], mirror: 0.32, room: 'home' };
const office = { tint: [70, 92, 96], mirror: 0.42, room: 'office' };
const dim = [92, 98, 102];

function balconies(w, x0, x1, floors, deep, slab, rail, high = 1.05) {
  if (w.lod === 2) {
    const mid = (x0 + x1) / 2;
    if (x1 - x0 < 5)
      return flat(
        w,
        rail,
        mid - (x1 - x0) * 0.22,
        mid + (x1 - x0) * 0.22,
        floors[0],
        floors[floors.length - 1] + high,
        0.3,
      );
    for (let i = 0; i < floors.length; i += 2) flat(w, rail, x0, x1, floors[i] - 0.4, floors[i] + 1.6, 0.3);
    return;
  }
  for (const y of floors) {
    if (w.lod === 1) {
      w.use(rail).face([
        [x0, y - 0.2, deep],
        [x1, y - 0.2, deep],
        [x1, y + high, deep],
        [x0, y + high, deep],
      ]);
      w.use(slab).face([
        [x0, y - 0.2, 0],
        [x1, y - 0.2, 0],
        [x1, y - 0.2, deep],
        [x0, y - 0.2, deep],
      ]);
      continue;
    }
    w.use(slab).box((x0 + x1) / 2, y - 0.2, deep / 2, x1 - x0, 0.2, deep, ['back']);
    const p = w.use(rail);
    p.face([
      [x0, y + 0.12, deep],
      [x1, y + 0.12, deep],
      [x1, y + high, deep],
      [x0, y + high, deep],
    ]);
    for (const x of [x0, x1]) p.box(x, y + 0.1, deep / 2, 0.05, high - 0.1, deep, ['back', 'bottom']);
  }
}

const cream = look('paint.matt', [232, 224, 200], 0.2);
const buff = look('brick.buff', [158, 134, 98], 0.2);
const rust = look('panel.metal', [160, 58, 48], 0.15);
export const garneauTowers = site(
  227291,
  'garneau-towers',
  'Garneau Towers',
  134,
  (out, lod) => {
    const ring = [
      [-1800.6, 2527.6],
      [-1816, 2527.6],
      [-1816, 2558],
      [-1821, 2558],
      [-1821, 2599.4],
      [-1805.5, 2599.4],
      [-1805.5, 2574],
      [-1800.6, 2574],
    ];
    const rows = Array.from({ length: 19 }, (_, i) => [79.9 + i * 2.53, 81.35 + i * 2.53]);
    mass(
      out,
      ring,
      74,
      127.8,
      cream,
      (w, long, i, a, b) => {
        const face = Math.abs(a[0] - b[0]) < 0.5;
        if (!face || long < 6) {
          if (long > 12) {
            flat(w, look('panel.metal', [192, 116, 98], 0.15), long * 0.36, long * 0.64, 78.6, 127.8, 0.05);
            lights(w, [long / 2], 1.7, rows, { frame: white, glass: flatGlass, n: 2, far: dim });
          }
          flat(w, rust, 0, long, 126.7, 128.4, 0.08);
          return;
        }
        const n = Math.round(long / 5.85);
        if (lod < 2) for (const [y] of rows) flat(w, buff, 0, long, y - 0.92, y - 0.12, 0.04);
        else flat(w, look('paint.matt', [206, 194, 166]), 0, long, 79, 126.6, 0.03);
        const xs = even(0, long, n * 2);
        lights(w, xs, 1.75, rows, { frame: white, glass: flatGlass, n: 2, far: dim });
        for (let k = 0; k <= n; k++) {
          const x = Math.max(0.2, Math.min(long - 0.2, (long * k) / n));
          if (lod === 2) flat(w, rust, x - 0.25, x + 0.25, 78.6, 127.8, 0.2);
          else w.use(rust).box(x, 78.6, 0.12, 0.42, 49.5, 0.26, ['back', 'bottom']);
        }
        flat(w, rust, 0, long, 126.7, 128.4, 0.3);
        flat(w, rust, 0, long, 77.2, 78.6, 0.3);
        lights(w, xs, 2, [[74.7, 76.9]], { frame: white, glass: flatGlass, n: 2 });
      },
      { parapet: 0.6 },
    );
    house(out, box(-1821.4, -1800.2, 2557, 2571), 128, 134, rust);
    out.use(cream).box(-1795.5, 77.2, 2537, 10, 1.3, 9);
    if (lod < 2) {
      for (const [x, z] of [
        [-1791.4, 2533.4],
        [-1791.4, 2540.6],
        [-1796.5, 2533.4],
        [-1796.5, 2540.6],
      ])
        out.use(cream).box(x, 74, z, 0.5, 3.2, 0.5);
      for (const [x, z, t] of [
        [-1790.45, 2537, -Math.PI / 2],
        [-1795.5, 2541.55, 0],
        [-1795.5, 2532.45, Math.PI],
      ])
        out
          .at(x, 0, z, t)
          .sign(0, 77.55, 0.03, 7, 0.75, { text: 'GARNEAU TOWERS', letters: 'serif', board: null, ink: [40, 34, 32] });
    }
  },
  { radius: 52 },
);

const cast = look('concrete.precast', [186, 170, 140], 0.35);
const castDark = look('concrete.precast', [158, 142, 116], 0.35);
export const newtonPlace = site(
  227310,
  'newton-place',
  'Newton Place',
  135.5,
  (out, lod) => {
    const ring = [
      [-1910.3, 2529.2],
      [-1927, 2529.4],
      [-1926.3, 2556.4],
      [-1932.8, 2556.5],
      [-1932.5, 2598.1],
      [-1916.8, 2598.1],
      [-1916.6, 2568.8],
      [-1910.6, 2568],
    ];
    const floors = Array.from({ length: 20 }, (_, i) => 79.2 + i * 2.52);
    const rows = floors.map((y) => [y + 0.75, y + 2.1]);
    mass(
      out,
      ring,
      74.4,
      129.8,
      cast,
      (w, long, i, a, b) => {
        const face = Math.abs(a[0] - b[0]) < 1.2;
        if (!face || long < 7) {
          if (long > 12) lights(w, even(3, long - 3, 2), 1.2, rows, { frame: bronze, glass: flatGlass, far: dim });
          return;
        }
        const n = Math.max(2, Math.round(long / 8.2));
        even(0, long, n).forEach((x) => {
          const u = long / n;
          flat(w, castDark, x - 1.5, x + 1.5, 78, 129.4, 0.04);
          lights(
            w,
            [x],
            2.4,
            floors.map((y) => [y + 0.1, y + 2.2]),
            { frame: bronze, glass: flatGlass, n: 2, far: [70, 70, 70] },
          );
          balconies(w, x - 1.6, x + 1.6, floors, 1.35, cast, cast, 1);
          lights(w, [x - u / 2 + 0.95, x + u / 2 - 0.95], 1.2, rows, { frame: bronze, glass: flatGlass, far: dim });
        });
      },
      { parapet: 0.9 },
    );
    house(out, box(-1930, -1919, 2557, 2571), 129.8, 135.4, cast);
    mass(
      out,
      box(-1938.5, -1926.6, 2571, 2597),
      74.4,
      78.8,
      castDark,
      (w, long, i, a, b) => {
        if (lod === 2) return;
        glazed(w, 0.4, long - 0.4, 75, 77.6, 2.2, 2.6, {
          frame: bronze,
          glass: { tint: [150, 160, 160], mirror: 0.25, room: 'lobby' },
        });
        if (a[0] < -1938 && b[0] < -1938) {
          w.sign(long * 0.3, 77.75, 0.12, 5, 0.7, {
            text: 'The UPS Store',
            letters: 'grotesk.bold',
            board: [246, 246, 244],
            ink: [92, 58, 34],
          });
          w.sign(long * 0.74, 77.75, 0.12, 5, 0.7, {
            text: 'NEWTON PLACE',
            letters: 'grotesk.bold',
            board: [40, 38, 36],
            ink: [236, 234, 226],
          });
        }
      },
      { parapet: 0.5 },
    );
  },
  { radius: 52 },
);

const pale = look('paint.matt', [226, 218, 196], 0.2);
const rib = look('concrete.precast', [196, 184, 158], 0.25);
const railWhite = look('steel.painted', [238, 238, 234], 0.05);
export const franklinHouse = site(
  227304,
  'sir-john-franklin',
  'Sir John Franklin House',
  122,
  (out, lod) => {
    const ring = [
      [-1833, 2425.2],
      [-1827.3, 2426.3],
      [-1818.2, 2425],
      [-1810.4, 2423.6],
      [-1803, 2425],
      [-1793.8, 2426.2],
      [-1788, 2425.3],
      [-1788.4, 2445.2],
      [-1793.6, 2444.3],
      [-1803, 2445.4],
      [-1810.5, 2446.8],
      [-1818, 2445.4],
      [-1827.2, 2444.4],
      [-1833, 2445.3],
    ];
    const floors = Array.from({ length: 14 }, (_, i) => 80.4 + i * 2.6);
    mass(
      out,
      ring,
      75.4,
      116.7,
      pale,
      (w, long, i, a, b) => {
        const end = Math.abs(a[0] - b[0]) < 1;
        flat(w, look('paint.matt', [66, 58, 52], 0.1), 0, long, 75.4, 79.4, 0.05);
        if (lod < 2)
          glazed(w, 0.2, long - 0.2, 75.9, 78.7, 2, 2.8, {
            frame: bronze,
            glass: { tint: [120, 134, 134], mirror: 0.3, room: 'lobby' },
          });
        if (end) {
          for (const x of [long * 0.26, long * 0.74]) flat(w, rib, x - 1.4, x + 1.4, 79.6, 116.7, 0.06);
          lights(
            w,
            [long * 0.5 - 1.3, long * 0.5 + 1.3],
            1.8,
            floors.map((y) => [y + 0.6, y + 2.1]),
            { frame: white, glass: flatGlass, n: 2, far: dim },
          );
          return;
        }
        lights(
          w,
          bays(0.2, long - 0.2, 3),
          2.3,
          floors.map((y) => [y + 0.15, y + 2.15]),
          { frame: white, glass: flatGlass, n: 2, far: dim },
        );
        balconies(w, 0.15, long - 0.15, floors, 1.7, pale, railWhite);
      },
      { parapet: 0.8 },
    );
    house(out, box(-1819, -1807, 2430.5, 2441), 116.7, 121.9, rib);
  },
  { radius: 34 },
);

const olive = look('wood.painted', [128, 120, 100], 0.15);
const ash = look('wood.painted', [168, 162, 148], 0.12);
const stone = look('stone.ashlar', [150, 138, 122], 0.2);
export const campusCourt = site(227299, 'campus-court', 'Campus Court', 94.5, (out, lod) => {
  const floors = Array.from({ length: 6 }, (_, i) => 75.7 + i * 2.8);
  mass(
    out,
    sites[227299].ring,
    74.8,
    92.4,
    ash,
    (w, long) => {
      flat(w, stone, 0, long, 74.8, 78.3, 0.05);
      if (long < 5) return;
      const n = Math.round(long / 8.2);
      even(0, long, n).forEach((x, k) => {
        flat(w, olive, x - 2.2, x + 2.2, k % 2 ? 78.3 : 81.2, 92.4, 0.06);
        lights(
          w,
          [x - 1.1, x + 1.1],
          1.6,
          floors.map((y) => [y + 0.75, y + 2.3]),
          { frame: white, glass: flatGlass, n: 2, m: 2, trim: white, edge: 0.08 },
        );
        if (k < n - 1) {
          const c = x + long / n / 2;
          lights(
            w,
            [c],
            2.2,
            floors.map((y) => [y + 0.1, y + 2.2]),
            { frame: white, glass: flatGlass, n: 2 },
          );
          balconies(w, c - 1.7, c + 1.7, floors.slice(1), 1.5, white, look('steel.painted', [72, 72, 70], 0.1), 1);
        }
      });
      if (lod < 2) band(w, 0, long, 92.1, 92.6, 0.5);
    },
    { parapet: 0.5 },
  );
  for (const z of [2421, 2443]) house(out, box(-1753, -1744, z, z + 6), 92.4, 94.6, olive);
});

const umber = look('brick.brown', [92, 74, 68], 0.15);
const reddish = look('brick.red', [142, 76, 58], 0.15);
export const garneauCentre = site(
  214190,
  'garneau-professional-centre',
  'Garneau Professional Centre',
  94,
  (out, lod) => {
    const inner = [
      [-1706.6, 2893],
      [-1747, 2893.8],
      [-1746.4, 2917.6],
      [-1706, 2916.9],
    ];
    mass(
      out,
      sites[214190].ring,
      70,
      78.2,
      umber,
      (w, long) => {
        flat(w, reddish, 0, long, 70, 74.8, 0.06);
        flat(w, umber, 0, long, 75.6, 78.8, 0.25);
        const n = Math.round(long / 5.2);
        even(0, long, n).forEach((x) => {
          const r = 1.9;
          if (lod === 2) return flat(w, night, x - r, x + r, 70.4, 73.6, 0.09);
          const k = lod ? 6 : 10;
          w.use(night).face([
            [x - r, 70.4, 0.09],
            [x + r, 70.4, 0.09],
            ...Array.from({ length: k + 1 }, (_, i) => [
              x + r * Math.cos((Math.PI * i) / k),
              72.4 + 1.5 * Math.sin((Math.PI * i) / k),
              0.09,
            ]),
          ]);
          lights(w, [x], 3.2, [[70.6, 72.5]], {
            frame: bronze,
            glass: { tint: [156, 160, 150], mirror: 0.2, room: 'lobby' },
            n: 3,
            z: 0.13,
          });
        });
        if (lod < 2) flat(w, look('paint.gloss', [226, 222, 212]), 1, long - 1, 74.75, 75.5, 0.3);
      },
      { parapet: 0.6 },
    );
    mass(
      out,
      inner,
      78.2,
      90,
      umber,
      (w, long) => {
        for (const y of [79.3, 82.2, 85.1, 88]) {
          if (lod === 2) flat(w, look('paint.matt', [66, 74, 80]), 0.4, long - 0.4, y, y + 1.3, 0.05);
          else lights(w, bays(0.4, long - 0.4, 1.7), 1.68, [[y, y + 1.35]], { frame: bronze, glass: office });
          if (lod < 2) flat(w, look('steel.painted', [176, 172, 164]), 0, long, y - 0.16, y, 0.1);
        }
      },
      { parapet: 0.6 },
    );
    house(out, box(-1725, -1710, 2894, 2906), 90, 93.6, umber);
  },
);

const tan = look('concrete.precast', [172, 152, 122], 0.3);
const deepTan = look('concrete.precast', [140, 120, 94], 0.3);
const ochre = look('paint.matt', [206, 164, 104], 0.15);
const oxide = look('brick.red', [146, 72, 50], 0.15);
const green = { tint: [70, 112, 104], mirror: 0.42, room: 'office' };
export const universityTerrace = site(
  214163,
  'university-terrace',
  'University Terrace',
  107.6,
  (out, lod) => {
    const tower = (ring, y0, y1) =>
      mass(
        out,
        ring,
        y0,
        y1,
        tan,
        (w, long) => {
          const n = Math.max(2, Math.round(long / 4.2));
          const xs = even(0, long, n);
          const rows = [];
          for (let y = y0 + 1; y < y1 - 2; y += 3.15) rows.push([y + 0.6, y + 2.1]);
          if (lod === 0)
            for (const [y] of rows)
              for (let k = 0; k < 3; k++) flat(w, deepTan, 0, long, y - 0.35 - k * 0.36, y - 0.25 - k * 0.36, 0.03);
          lights(w, xs, (long / n) * 0.74, rows, { frame: bronze, glass: green, n: 2, far: [84, 96, 88] });
          if (lod < 2)
            for (let k = 0; k <= n; k++)
              w.use(tan).box(Math.max(0.3, Math.min(long - 0.3, (long * k) / n)), y0, 0.18, 0.6, y1 - y0 + 0.6, 0.36, [
                'back',
                'bottom',
              ]);
        },
        { parapet: 0.8 },
      );
    tower(
      [
        [-1896, 2783.6],
        [-1939.8, 2783.6],
        [-1939.8, 2801.8],
        [-1932.4, 2801.8],
        [-1932.4, 2811.6],
        [-1896, 2811.6],
      ],
      78,
      101.8,
    );
    tower(box(-1931, -1901, 2784.4, 2810.8), 101.8, 107.2);
    for (const [x0, x1, y] of [
      [-1896, -1888, 91],
      [-1888, -1879, 87],
      [-1879, -1870, 82.4],
    ])
      mass(
        out,
        box(x0, x1, 2783.6, 2811.6),
        70,
        y,
        tan,
        (w, long) => {
          for (let h = 73; h < y - 2; h += 3.6)
            if (lod === 2) flat(w, look('paint.matt', [84, 96, 88]), 0.4, long - 0.4, h, h + 1.6, 0.05);
            else lights(w, bays(0.4, long - 0.4, 3), 2.7, [[h, h + 1.6]], { frame: bronze, glass: green, n: 2 });
        },
        { parapet: 0.7 },
      );
    mass(
      out,
      sites[214163].ring,
      70,
      78.4,
      oxide,
      (w, long) => {
        if (long < 4) return;
        flat(w, ochre, 0, long, 74.4, 75.2, 0.1);
        const n = Math.round(long / 5);
        even(0, long, n).forEach((x, k) => {
          flat(w, k % 3 === 1 ? ochre : oxide, x - 2.2, x + 2.2, 75.2, 78.2, 0.06);
          lights(w, [x], 3.2, [[75.6, 77.4]], { frame: bronze, glass: green, n: 3 });
          lights(w, [x], 3.7, [[70.9, 73.5]], {
            frame: bronze,
            glass: { tint: [120, 140, 140], mirror: 0.25, room: 'lobby' },
            n: 3,
          });
          if (lod < 2)
            flat(
              w,
              look(
                'paint.matt',
                [
                  [44, 60, 92],
                  [120, 40, 34],
                  [40, 78, 62],
                ][k % 3],
              ),
              x - 1.8,
              x + 1.8,
              73.6,
              74.2,
              0.14,
            );
        });
        if (lod < 2) w.use(bronze).box(long / 2, 78.1, 0.45, long + 0.9, 0.7, 0.9, ['back']);
      },
      { parapet: 0.5 },
    );
  },
  { radius: 52 },
);

const snow = look('panel.metal', [226, 228, 230], 0.08);
const slate = look('panel.metal', [142, 146, 154], 0.08);
const royal = look('panel.metal', [32, 66, 168], 0.05);
export const universityHeights = site(
  88845,
  'university-heights',
  'University Heights',
  93,
  (out, lod, base, ground) => {
    const floors = Array.from({ length: 6 }, (_, i) => 72.4 + i * 3);
    const rows = floors.map((y) => [y + 0.7, y + 2.35]);
    const { ring } = sites[88845];
    const towers = [
      [-2482.9, -2475, 3099.2, 3107, 93],
      [-2468, -2459.8, 3099.4, 3108, 91.8],
      [-2446.2, -2439, 3106.9, 3115, 91.8],
      [-2416, -2408.7, 3113.6, 3121, 91.4],
    ];
    mass(
      out,
      ring,
      71,
      90.8,
      snow,
      (w, long, i, a, b) => {
        if (long < 3.5) return;
        if (lod === 0)
          for (let y = 73.5; y < 90; y += 1.5) flat(w, look('paint.matt', [204, 207, 212]), 0, long, y, y + 0.03, 0.03);
        const n = Math.max(1, Math.round(long / 7.6));
        const hid = (x, r) => {
          const [px, pz] = [a[0] + ((b[0] - a[0]) * x) / long, a[1] + ((b[1] - a[1]) * x) / long];
          return towers.some(([x0, x1, z0, z1]) => px > x0 - r && px < x1 + r && pz > z0 - r && pz < z1 + r);
        };
        even(0, long, n).forEach((x, k) => {
          const u = long / n;
          if (!hid(x - u * 0.3, 0.9)) lights(w, [x - u * 0.3], 1.9, rows, { frame: white, glass: flatGlass, n: 2 });
          if (u > 6 && !hid(x + u * 0.17, 1.8)) {
            if (lod < 2)
              lights(
                w,
                [x + u * 0.17],
                2.4,
                floors.map((y) => [y + 0.1, y + 2.3]),
                { frame: white, glass: flatGlass, n: 2 },
              );
            balconies(w, x + u * 0.17 - 1.6, x + u * 0.17 + 1.6, floors.slice(1), 1.4, snow, slate, 1.05);
          }
        });
      },
      { parapet: 0.6, coping: slate },
    );
    const bay = (x0, x1, z0, z1, top) => {
      mass(
        out,
        box(x0, x1, z0, z1),
        71,
        top,
        slate,
        (w, long) => {
          flat(w, royal, 0, long, top - 0.7, top + 0.5, 0.2);
          if (lod < 2) for (const x of [0, long - 0.5]) flat(w, royal, x, x + 0.5, 71, top, 0.12);
          const xs = even(0.9, long - 0.9, Math.max(1, Math.round(long / 3.4)));
          const wide = ((long - 1.8) / xs.length) * 0.82;
          lights(w, lod === 2 ? [long / 2] : xs, lod === 2 ? long * 0.5 : wide, rows, {
            frame: white,
            glass: flatGlass,
            n: 2,
          });
          if (lod < 2)
            for (const y of floors.slice(1))
              for (const x of xs) flat(w, royal, x - wide / 2, x + wide / 2, y - 0.4, y + 0.62, 0.07);
        },
        { parapet: 0.3 },
      );
      out.use(royal).box((x0 + x1) / 2, top + 0.3, (z0 + z1) / 2, x1 - x0 + 1.4, 0.3, z1 - z0 + 1.4);
    };
    for (const t of towers) bay(...t);
    if (lod < 2) {
      const w = out.at(-2459.8, 0, 3099.35, Math.PI);
      flat(w, look('paint.matt', [240, 240, 240]), 3.4, 4.8, 79, 90, 0.24);
      [...'UNIVERSITY HEIGHTS'].forEach(
        (c, k) =>
          c !== ' ' &&
          w.sign(4.1, 89.2 - k * 0.56, 0.27, 0.5, 0.46, {
            text: c,
            letters: 'grotesk.bold',
            board: null,
            ink: [40, 58, 130],
          }),
      );
      const y = ground(-2453, 3100);
      const fence = look('steel.painted', [214, 216, 218]);
      if (lod === 0)
        out.use(fence).railing(
          [
            [-2459, y, 3100.4],
            [-2447, y, 3103.6],
          ],
          1.8,
        );
      const wood = look('wood.varnished', [150, 98, 58], 0.2);
      const p = Array.from({ length: 7 }, (_, i) => [
        -2458.4 + i * 1.8,
        y + 3 + Math.sin((Math.PI * i) / 6) * 0.9,
        3100.6 + i * 0.5,
      ]);
      out.use(wood).tube(p, 0.26, 5);
      for (const k of [0, 6]) out.use(wood).tube([[p[k][0], y - 0.2, p[k][2]], p[k]], 0.2, 5);
    }
  },
);
