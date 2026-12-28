// @ts-nocheck

import { outward } from '../uofa/kit.ts';
import { run } from '../uofa/facade.ts';
import { plate } from '../lrt/kit.ts';
import { hotelSign } from './hotel.ts';
import {
  TAN,
  black,
  brick,
  cast,
  char,
  column,
  dim,
  entrance,
  flat,
  front,
  glaze,
  joints,
  look,
  mark,
  mass,
  night,
  piece,
  pylon,
  silver,
  white,
  words,
} from './kit.ts';

const slate = look('roof.shingle', [93, 93, 97], 0.3);
const loop = (ring) => [...ring, ring[0]];
const box = (x0, x1, z0, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

function rows(
  wall,
  long,
  list,
  step,
  w,
  { frame = look('steel.painted', [214, 210, 202]), z = 0.05, trim, m = 1, n = 2 } = {},
) {
  const k = Math.max(1, Math.floor((long - 0.8) / step));
  for (let i = 0; i < k; i++) {
    const x = (long * (i + 0.5)) / k;
    for (const [y, h] of list) {
      if (wall.lod === 2) {
        flat(wall, look('panel.metal', [70, 76, 82]), x - w / 2, x + w / 2, y, y + h, z);
        continue;
      }
      if (trim && wall.lod === 0) wall.use(trim).box(x, y - 0.12, 0.05, w + 0.24, h + 0.24, 0.1, ['back']);
      glaze(
        wall,
        [
          [x - w / 2, y, z + 0.06],
          [x + w / 2, y, z + 0.06],
          [x + w / 2, y + h, z + 0.06],
          [x - w / 2, y + h, z + 0.06],
        ],
        { n, m, frame },
      );
    }
  }
}

function hip(out, [x0, x1, z0, z1], foot, top, over = 0.6, skin = slate) {
  const [a, b, c, d] = [x0 - over, x1 + over, z0 - over, z1 + over];
  const deep = d - c;
  const wide = b - a;
  const r = Math.min(deep, wide) / 2;
  const [p, q] =
    wide >= deep
      ? [
          [a + r, (c + d) / 2],
          [b - r, (c + d) / 2],
        ]
      : [
          [(a + b) / 2, c + r],
          [(a + b) / 2, d - r],
        ];
  const v = ([x, z], y) => [x, y, z];
  if (wide >= deep) {
    plate(out, skin, [v([a, d], foot), v([b, d], foot), v(q, top), v(p, top)]);
    plate(out, skin, [v([a, c], foot), v([b, c], foot), v(q, top), v(p, top)]);
    plate(out, skin, [v([a, c], foot), v([a, d], foot), v(p, top)]);
    plate(out, skin, [v([b, c], foot), v([b, d], foot), v(q, top)]);
  } else {
    plate(out, skin, [v([a, c], foot), v([a, d], foot), v(q, top), v(p, top)]);
    plate(out, skin, [v([b, c], foot), v([b, d], foot), v(q, top), v(p, top)]);
    plate(out, skin, [v([a, c], foot), v([b, c], foot), v(p, top)]);
    plate(out, skin, [v([a, d], foot), v([b, d], foot), v(q, top)]);
  }
  if (out.lod < 2)
    out.use(look('panel.metal', [200, 192, 176])).box((a + b) / 2, foot - 0.3, (c + d) / 2, b - a, 0.3, d - c, ['top']);
}

export const inn = piece({
  id: 'inn',
  name: 'West Edmonton Mall Inn',
  at: [-8818, 2168],
  radius: 46,
  height: 20,
  replaces: [53356],
  stops: [
    loop([
      [-8853, 2177],
      [-8784, 2177],
      [-8784, 2158.5],
      [-8853, 2158.5],
    ]),
  ],
  build(out, lod, ground) {
    const g = 75.8;
    const wallSkin = look('brick.painted', [146, 114, 96], 0.3);
    const band = look('stucco', [212, 200, 178], 0.2);
    const maroon = look('panel.metal', [138, 48, 44], 0.2);
    const body = [
      [-8849.9, 2176.9],
      [-8787, 2177],
      [-8787, 2158.6],
      [-8849.9, 2158.5],
    ];
    mass(out, body, 73.6, 86, wallSkin);
    for (const x of [
      [-8853, -8849.8],
      [-8787.1, -8784],
    ])
      mass(out, box(x[0], x[1], 2162, 2168.5), 73.6, 86.4, band);
    const round = outward(body);
    round.forEach((a, i) =>
      run(out, a, round[(i + 1) % 4], (w, long) => {
        if (long > 30)
          rows(
            w,
            long,
            [0, 1, 2, 3].map((k) => [g + 0.3 + k * 2.5, 1.35]),
            3.5,
            1.7,
            { frame: look('steel.painted', [96, 84, 76]), z: 0.08 },
          );
        if (lod === 2) return;
        w.use(band).box(long / 2, 85.5, 0.1, long, 0.55, 0.2, ['back']);
        flat(w, band, 0, long, g - 1.4, g, 0.04);
        for (const y of [g + 2.2, g + 4.7, g + 7.2]) flat(w, band, 0, long, y, y + 0.2, 0.03);
        flat(w, band, 0, long, g + 1.9, g + 2.05, 0.03);
      }),
    );
    mass(out, box(-8824, -8814.6, 2169, 2179), 73.6, 86.6, band, { cover: TAN });
    hip(out, [-8824, -8814.6, 2169, 2179], 86.6, 89.6, 0.5, look('roof.shingle', [194, 137, 106], 0.3));
    run(out, [-8824, 2179], [-8814.6, 2179], (w, long) => {
      front(w, 0.6, long - 0.6, g, g + 3.2, { bay: 1.4, rows: 2 });
      front(w, 1.6, long - 1.6, g + 5, g + 9.6, { bay: 1.3, rows: 3, glass: night });
      if (lod < 2) words(w, long / 2, 85.9, 0.1, 8.4, 0.8, 'WEST EDMONTON MALL INN', [120, 34, 34]);
    });
    mass(out, box(-8823, -8815.6, 2179, 2185.4), 79.4, 80.6, band, { cover: silver });
    out.use(dim).face([
      [-8823, 79.4, 2179],
      [-8815.6, 79.4, 2179],
      [-8815.6, 79.4, 2185.4],
      [-8823, 79.4, 2185.4],
    ]);
    for (const x of [-8822.3, -8816.3]) column(out, x, 2184.6, ground(x, 2184.6), 79.4, 0.7);
    const y = ground(-8797, 2199);
    const f = out.at(-8797, 0, 2199, Math.PI / 2 - 0.1);
    for (const s of [-1, 1]) f.use(maroon).box(s * 1.9, y - 0.2, 0, 0.6, 5.8, 0.7);
    f.use(maroon).box(0, y + 5.2, 0, 4.8, 0.6, 0.8);
    f.use(look('plastic', [28, 112, 62])).box(0, y + 1.2, 0, 3.2, 4, 0.4);
    if (lod < 2)
      for (const t of [0, Math.PI]) {
        const w = f.at(0, 0, 0, t);
        mark(w, 0, y + 4.4, 0.23, 0.8, white);
        words(w, 0, y + 2.9, 0.22, 2.7, 1.3, 'INN', [244, 244, 240], 'serif');
      }
  },
});

function shops(wall, foot, list, from = 0) {
  let x = from;
  for (const [w, top, tint, name, ink, letters] of list) {
    const c = x + w / 2;
    wall.use(look('stucco', tint, 0.2)).box(c, foot + 3.5, 0.25, w - 0.1, top - foot - 3.5, 0.5, ['back']);
    front(wall, x + 0.5, x + w - 0.5, foot + 0.25, foot + 3.2, { bay: 1.6, rows: 2, z: 0.06 });
    if (wall.lod < 2) {
      for (const s of [x + 0.25, x + w - 0.25])
        wall.use(look('brick.painted', [150, 116, 92], 0.3)).box(s, foot - 0.3, 0.2, 0.5, 3.8, 0.4, ['back']);
      wall.use(char).box(c, foot + 3.2, 0.8, w - 0.6, 0.25, 1.6, ['back']);
      wall.use(look('panel.metal', [108, 100, 92])).box(c, top, 0.25, w, 0.22, 0.7, ['back']);
      if (name)
        words(
          wall,
          c,
          foot + 3.5 + (top - foot - 3.5) * 0.5,
          0.52,
          Math.min(w - 1.6, name.length * 0.72),
          Math.min(1.1, (top - foot - 3.5) * 0.62),
          name,
          ink,
          letters,
        );
    }
    x += w;
  }
}
const sand = [206, 190, 162];
const taupe = [142, 126, 110];
const cream = [222, 212, 192];
const slatey = [92, 90, 92];
const [navy, crimson, ink, leaf] = [
  [24, 62, 134],
  [196, 30, 40],
  [40, 38, 38],
  [44, 128, 60],
];

export const terrace = piece({
  id: 'shops-north',
  name: 'Shops at 90 Avenue and 170 Street',
  at: [-8370, 2068],
  radius: 84,
  height: 14,
  replaces: [53478],
  stops: [
    loop([
      [-8435, 2097.8],
      [-8303.5, 2096.4],
      [-8303, 2083],
      [-8302.5, 2021],
      [-8334, 2021],
      [-8344, 2033],
      [-8435.2, 2041.5],
    ]),
  ],
  build(out, lod) {
    const ring = [
      [-8334.3, 2032.6],
      [-8344.3, 2032.7],
      [-8345.1, 2040.5],
      [-8395.2, 2041.2],
      [-8397, 2033.2],
      [-8409, 2033.5],
      [-8409.9, 2041.3],
      [-8435.2, 2041.5],
      [-8434.8, 2097.9],
      [-8303.6, 2096.5],
      [-8303.8, 2083.1],
      [-8304.9, 2083.1],
      [-8305.2, 2034.8],
      [-8302.6, 2034.8],
      [-8302.6, 2021],
      [-8334.4, 2021],
    ];
    mass(out, ring, 74, 81.4, look('stucco', [198, 184, 160], 0.25), {
      cover: look('roof.gravel', [216, 218, 208], 0.4),
    });
    const f = 75.6;
    run(out, [-8434.8, 2097.9], [-8303.6, 2096.5], (w) =>
      shops(w, f, [
        [17, 81.9, cream, '', crimson],
        [11, 81.4, taupe, 'NAILS', [246, 240, 226]],
        [10, 82.3, sand, 'CoCo', [226, 116, 40], 'rounded'],
        [13, 81.4, cream, 'SHOE COMFORT', crimson],
        [12, 82, [48, 110, 176], 'X-RAY', [248, 248, 248]],
        [11, 81.4, taupe, 'BIJOU', [240, 232, 214], 'serif'],
        [2.4, 81.4, sand],
        [17.4, 82.6, cream],
        [12, 81.6, slatey, 'SPENCE DIAMONDS', [240, 240, 240], 'serif'],
        [12, 82.2, [34, 98, 70], 'servus', [240, 246, 236], 'rounded'],
        [13.2, 82, sand, 'ITALIAN CENTRE SHOP', crimson, 'serif'],
      ]),
    );
    const plaster = look('stucco', [214, 204, 184], 0.2);
    for (const [x, z] of [
      [-8357.4, 2099],
      [-8341.4, 2099],
      [-8357, 2104],
      [-8342, 2104],
      [-8356, 2112],
      [-8343, 2112],
    ]) {
      out.use(plaster).box(x, 75, z, 1.3, 7, 1.3);
      if (lod < 2) out.use(brick).box(x, 75, z, 1.5, 1.4, 1.5);
    }
    for (const z of [2098.6, 2104, 2112.4])
      out.use(plaster).box(-8349.4, z > 2110 ? 80 : 80.6, z, 17.4, z > 2110 ? 2.8 : 1.6, 1.4);
    for (const x of [-8357.2, -8341.6]) out.use(plaster).box(x, 80.6, 2105.5, 1.4, 1.5, 14);
    run(out, [-8303.4, 2096.4], [-8305, 2034.8], (w, long) => {
      if (lod === 2) return;
      front(w, 2, 24, f + 0.3, f + 3.4, { bay: 1.8, rows: 2, z: 0.3 });
      w.use(look('stucco', cream)).box(13, f + 3.6, 0.5, 24, 82.8 - f - 3.6, 1, ['back']);
      words(w, 13, 81.1, 1.02, 19, 1.2, 'ITALIAN CENTRE SHOP', crimson, 'serif');
      w.use(look('canvas', [196, 40, 44])).box(13, f + 3.4, 0.9, 23, 0.5, 1.8, ['back']);
      rows(w, long, [], 9, 2);
    });
    for (const [x, z] of [
      [-8424, 2060],
      [-8396, 2066],
      [-8386, 2058],
      [-8362, 2072],
      [-8351, 2060],
      [-8322, 2074],
      [-8314, 2050],
      [-8406, 2086],
      [-8335, 2086],
    ])
      if (lod < 2) out.use(silver).box(x, 81, z, 2.8, 1.3, 2, ['bottom']);
  },
});

export const westShops = piece({
  id: 'shops-west',
  name: 'Shops and petrol station on 90 Avenue',
  at: [-8459, 2150],
  radius: 70,
  height: 10,
  replaces: [53475, 53474],
  stops: [
    loop([
      [-8472, 2088],
      [-8470.5, 2192],
      [-8447, 2192],
      [-8447, 2088],
    ]),
  ],
  build(out, lod, ground) {
    mass(
      out,
      [
        [-8471.8, 2088],
        [-8472, 2167.3],
        [-8470.5, 2167.3],
        [-8470.5, 2191.9],
        [-8447, 2191.9],
        [-8446.9, 2160.9],
        [-8448.7, 2160.9],
        [-8448.6, 2131],
        [-8447.1, 2131],
        [-8447, 2088.1],
      ],
      74,
      80.5,
      look('stucco', [188, 170, 146], 0.25),
      { cover: look('roof.gravel', [211, 215, 205], 0.4) },
    );
    run(out, [-8446.8, 2191.9], [-8446.8, 2088], (w) =>
      shops(w, 75.5, [
        [14, 81.4, slatey, 'SUBWAY', [240, 196, 40]],
        [12, 80.7, sand, '', crimson],
        [11, 81.2, taupe, '', [244, 238, 224], 'script.soft'],
        [11, 80.7, cream, '', navy],
        [12, 81.3, sand, '', leaf],
        [11, 80.7, taupe, '', [240, 240, 236]],
        [13, 81.2, cream, '', navy],
        [10, 80.7, slatey, '', [240, 220, 180]],
        [10, 81.3, sand, '', navy],
      ]),
    );
    run(out, [-8470.5, 2192], [-8447, 2192], (w, long) => {
      if (lod === 2) return;
      front(w, 3, long - 2, 75.8, 78.6, { bay: 1.8, rows: 2 });
      flat(w, look('panel.metal', [34, 84, 160]), 0, long, 79, 80.4, 0.05);
    });
    mass(out, box(-8470, -8458.4, 2194.6, 2209.6), 79.4, 80.5, white, { cover: white, lip: 0.15 });
    out.use(white).face([
      [-8470, 79.4, 2194.6],
      [-8458.4, 79.4, 2194.6],
      [-8458.4, 79.4, 2209.6],
      [-8470, 79.4, 2209.6],
    ]);
    const edge = outward(box(-8470.05, -8458.35, 2194.55, 2209.65));
    if (lod < 2)
      edge.forEach((a, i) =>
        run(out, a, edge[(i + 1) % 4], (w, long) => {
          flat(w, look('panel.metal', [30, 92, 176]), 0, long, 79.4, 79.85, 0.02);
          words(w, long / 2, 80.18, 0.02, 4, 0.5, 'CENTEX', [196, 30, 40]);
        }),
      );
    for (const z of [2198, 2206]) {
      const g = ground(-8464.2, z);
      column(out, -8464.2, z, g, 79.4, 0.5);
      if (lod < 2)
        for (const s of [-1.4, 1.4]) {
          out.use(cast).box(-8464.2, g - 0.05, z + s, 1.2, 0.2, 1.6);
          out.use(look('paint.gloss', [226, 228, 228])).box(-8464.2, g + 0.15, z + s, 0.6, 1.7, 1);
          out.use(look('paint.gloss', [30, 92, 176])).box(-8464.2, g + 1.85, z + s, 0.7, 0.35, 1.1);
        }
    }
    const g = ground(-8450, 2212.5);
    const f = out.at(-8450, 0, 2212.5, Math.PI / 2);
    f.use(white).box(0, g - 0.1, 0, 0.5, 2.2, 0.4);
    f.use(look('paint.gloss', [30, 84, 168])).box(0, g + 2, 0, 2.2, 1.5, 0.4);
    f.use(look('plastic', [236, 236, 232])).box(0, g + 3.5, 0, 2.2, 2, 0.4);
    if (lod < 2)
      for (const t of [0, Math.PI]) {
        words(f.at(0, 0, 0, t), 0, g + 2.75, 0.22, 1.9, 0.6, 'CENTEX');
        words(f.at(0, 0, 0, t), 0, g + 4.9, 0.22, 1.8, 0.5, 'REGULAR', [196, 30, 40]);
      }
  },
});

export const cornerFood = piece({
  id: 'shops-corner',
  name: "Boston Pizza and McDonald's, 90 Avenue",
  at: [-8345, 2172],
  radius: 56,
  height: 12,
  replaces: [53477, 53476],
  stops: [
    loop([
      [-8346.6, 2186],
      [-8297, 2186],
      [-8297, 2157],
      [-8346.6, 2157],
    ]),
    loop([
      [-8387, 2183.5],
      [-8369.7, 2185.6],
      [-8371.5, 2157],
      [-8386, 2156],
    ]),
  ],
  build(out, lod, ground) {
    mass(
      out,
      [
        [-8346.6, 2157.2],
        [-8346.4, 2185.8],
        [-8297.1, 2185.2],
        [-8297.3, 2156.8],
        [-8316.1, 2156.9],
        [-8316, 2166.6],
        [-8321.3, 2166.6],
        [-8321.3, 2157],
      ],
      74.4,
      80.9,
      look('stucco', [196, 178, 150], 0.25),
      { cover: look('roof.gravel', [211, 217, 207], 0.4) },
    );
    run(out, [-8346.4, 2185.9], [-8297.1, 2185.4], (w, long) => {
      shops(w, 75.9, [
        [13, 81.6, slatey, 'BOSTON PIZZA', [240, 240, 238]],
        [11.6, 80.9, sand, 'SAFFRON', [214, 122, 36], 'serif'],
        [12.7, 82.2, [150, 58, 52], 'FIREHOUSE SUBS', [248, 240, 226]],
        [11.6, 80.9, cream, 'THE UPS STORE', [110, 74, 40]],
      ]);
      if (lod < 2) w.use(look('panel.metal', [186, 62, 58])).box(28, 80.6, 1.6, 8, 2, 3.2, ['back']);
    });
    run(out, [-8297.1, 2185.2], [-8297.3, 2156.8], (w, long) => {
      if (lod === 2) return;
      front(w, 2, 12, 76.2, 79, { bay: 1.7, rows: 2 });
      words(w, 7, 80.1, 0.08, 8, 0.8, 'THE UPS STORE', [110, 74, 40]);
      joints(w, 12, long, 75, 80.8, 4);
    });
    const cocoa = look('brick.painted', [92, 74, 64], 0.2);
    const [x0, x1, z0, z1] = [-8386.6, -8371.6, 2156.2, 2183.4];
    mass(out, box(x0, x1, z0, z1), 74.6, 81, cocoa, { cover: look('roof.gravel', [196, 192, 180]) });
    mass(out, box(-8378.6, -8369.8, 2177, 2185.6), 74.6, 81.4, look('stucco', [176, 170, 162]), {});
    hip(out, [-8378.6, -8369.8, 2177, 2185.6], 81.4, 84.2, 0.4);
    const g = 76;
    const gold = look('paint.gloss', [250, 192, 32], 0.1);
    const arch = (w, x, y, h, z) => {
      for (const s of [-1, 1]) {
        const c = x + s * h * 0.27;
        const pts = Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (i / 8);
          return [c - Math.cos(a) * h * 0.27, y + Math.sin(a) ** 0.75 * h, z];
        });
        w.use(gold).tube(pts, h * 0.065, 6);
      }
    };
    run(out, [-8386.6, 2183.5], [-8378.6, 2183.5], (w, long) =>
      front(w, 0.5, long - 0.4, g, g + 3, { bay: 1.5, rows: 2 }),
    );
    run(out, [-8378.6, 2185.7], [-8369.8, 2185.7], (w, long) => {
      front(w, 0.6, long - 0.6, g, g + 4.4, { bay: 1.5, rows: 3 });
      w.use(look('panel.metal', [204, 40, 36])).box(1.8, 75.4, 0.5, 2.8, 9.4, 1, []);
      if (lod < 2) arch(w, 1.8, 82.2, 1.7, 1.06);
      if (lod < 2) words(w, 5.8, 80.95, 0.08, 4.8, 0.55, "McDonald's", [250, 250, 248]);
    });
    run(out, [-8371.5, 2177], [-8371.5, 2156.2], (w, long) => {
      front(w, 1, 9, g, g + 3, { bay: 1.6, rows: 2 });
      if (lod === 2) return;
      w.use(white).box(5, 79.2, 0.6, 9, 0.35, 1.2, ['back']);
      words(w, 7, 80.3, 0.08, 7.4, 0.95, "McDonald's", [250, 250, 248]);
    });
    run(out, [-8386.7, 2156.2], [-8386.7, 2183.4], (w, long) => {
      if (lod === 2) return;
      for (const x of [8, 17]) front(w, x, x + 2, g + 0.8, g + 2.4, { rows: 1 });
      words(w, 21.6, 80.3, 0.08, 7.4, 0.95, "McDonald's", [250, 250, 248]);
    });
    const [sx, sz] = [-8324, 2212];
    const s = out.at(sx, 0, sz, Math.PI / 2);
    const y = ground(sx, sz);
    for (const t of [-1, 1]) s.use(white).box(t * 1.9, y - 0.2, 0, 0.4, 8.6, 0.6);
    const boards = [
      [[238, 240, 238], 'servus', [40, 120, 60], 1.7],
      [[62, 150, 62], 'ITALIAN CENTRE', [248, 248, 244], 0.8],
      [[206, 44, 38], "McDonald's", [250, 200, 40], 1.4],
      [[32, 70, 142], 'BOSTON PIZZA', [248, 248, 248], 1],
      [[240, 190, 40], 'UPS', [90, 60, 30], 0.7],
    ];
    let h = y + 8;
    for (const [tint, text, col, tall] of boards) {
      s.use(look('plastic', tint)).box(0, h - tall, 0, 3.4, tall - 0.06, 0.45);
      if (lod < 2)
        for (const t of [0, Math.PI]) words(s.at(0, 0, 0, t), 0, h - tall / 2, 0.24, 2.9, tall * 0.42, text, col);
      h -= tall;
    }
    if (lod < 2)
      for (const t of [0, Math.PI])
        s.at(0, 0, 0, t)
          .use(white)
          .face([
            [-2.3, y + 8.3, 0.25],
            [2.3, y + 8.3, 0.25],
            [0, y + 10, 0.25],
          ]);
    out.stop([
      [sx - 0.4, sz - 2.1],
      [sx + 0.4, sz - 2.1],
      [sx + 0.4, sz + 2.1],
      [sx - 0.4, sz + 2.1],
      [sx - 0.4, sz - 2.1],
    ]);
  },
});

export const baymont = piece({
  id: 'baymont',
  name: 'Baymont and Jollibee, 90 Avenue',
  at: [-8512, 2176],
  radius: 46,
  height: 24,
  replaces: [53473, 53400],
  stops: [
    loop([
      [-8514.9, 2198],
      [-8492.3, 2198],
      [-8492.3, 2152.3],
      [-8514.9, 2152.3],
    ]),
    loop([
      [-8545.6, 2197],
      [-8526, 2197],
      [-8526, 2177.4],
      [-8545.6, 2177.4],
    ]),
  ],
  build(out, lod, ground) {
    const [x0, x1, z0, z1] = [-8514.4, -8492.8, 2152.6, 2197.8];
    const wallSkin = look('stucco', [212, 198, 170], 0.2);
    const stone = look('panel.stone', [142, 122, 102], 0.3);
    mass(out, box(x0, x1, z0, z1), 74.4, 90.2, wallSkin);
    hip(out, [x0, x1, z0, z1], 90.2, 94.2, 0.7);
    const ring = outward(box(x0, x1, z0, z1));
    ring.forEach((a, i) =>
      run(out, a, ring[(i + 1) % 4], (w, long) => {
        const list = [0, 1, 2, 3, 4].map((k) => [76.6 + k * 2.85, 1.5]);
        if (long > 30) rows(w, long, list, 3.8, 1.8);
        else {
          front(w, long / 2 - 1.3, long / 2 + 1.3, 79, 89, { rows: 7, glass: night });
          words(w, long / 2, 89.55, 0.1, 7, 0.9, 'BAYMONT', [30, 70, 120]);
        }
        if (lod === 2) return;
        flat(w, stone, 0, long, 74.4, 78.6, 0.03);
        const n = Math.max(2, Math.round(long / 11.4));
        for (let k = 0; k <= n; k++)
          w.use(stone).box(Math.max(0.6, Math.min(long - 0.6, (long * k) / n)), 74.6, 0.16, 1.2, 15.4, 0.32, [
            'back',
            'bottom',
          ]);
      }),
    );
    mass(out, box(-8527, -8514, 2150.6, 2157.4), 78.8, 79.6, stone, { cover: silver });
    const w0 = look('panel.metal', [236, 234, 228], 0.1);
    const red = look('panel.metal', [214, 32, 44], 0.1);
    const jr = box(-8546.4, -8526, 2177, 2197);
    mass(out, jr, 74.6, 80.4, w0);
    mass(out, box(-8538, -8530, 2174.8, 2177.2), 74.6, 79.2, look('stucco', slatey));
    outward(jr).forEach((a, i, all) =>
      run(out, a, all[(i + 1) % 4], (w, long) => {
        w.use(red).box(long / 2, 79, 0.12, long, 1, 0.24, ['back']);
        front(w, 2, long * (i % 2 ? 0.5 : 0.8), 76, 78.7, { bay: 1.7, rows: 1 });
        if (lod === 2) return;
        w.use(red).box(long * 0.7, 78.6, 0.3, 7.4, 2.6, 0.6, ['back']);
        words(w, long * 0.7, 79.9, 0.62, 6.4, 1.5, 'Jollibee', [255, 255, 255], 'rounded');
      }),
    );
  },
});

function shelter(out, x, z, yaw, ground, wide = 4.6) {
  if (out.lod === 2) return;
  const y = ground(x, z) + 0.05;
  const f = out.at(x, y, z, yaw);
  const clear = { tint: [176, 194, 194], mirror: 0.15, room: 'none' };
  f.use(silver).box(0, 2.35, 0, wide + 0.4, 0.18, 2);
  for (const s of [-1, 1]) for (const d of [-0.8, 0.8]) f.use(char).box((s * wide) / 2, 0, d, 0.08, 2.4, 0.08);
  for (const t of [0, Math.PI])
    glaze(
      f.at(0, 0, -0.8, t),
      [
        [-wide / 2, 0.2, 0.01],
        [wide / 2, 0.2, 0.01],
        [wide / 2, 2.2, 0.01],
        [-wide / 2, 2.2, 0.01],
      ],
      { n: 4, m: 1, glass: clear, frame: look('steel.painted', [60, 62, 64]) },
    );
  f.use(look('wood.varnished', [150, 112, 74])).box(0, 0.42, -0.5, wide - 1, 0.07, 0.4);
}
function stopPost(out, x, z, ground) {
  if (out.lod === 2) return;
  const y = ground(x, z);
  out.use(silver).box(x, y, z, 0.07, 2.9, 0.07);
  out.use(look('paint.gloss', [24, 74, 150])).box(x, y + 2.3, z, 0.5, 0.6, 0.05);
}

export const buses = piece({
  id: 'bus-stops',
  name: 'Bus stops on 90 Avenue (temporary transit centre)',
  at: [-8680, 2208],
  radius: 110,
  height: 6,
  replaces: [53357, 53389, 53390, 53391, 53399],
  build(out, lod, ground) {
    for (const x of [-8741.5, -8712, -8647.5, -8633]) shelter(out, x, 2215.6 + (x < -8720 ? -1.6 : 0.4), 0, ground);
    for (const x of [-8716, -8687, -8659, -8625, -8593.5]) shelter(out, x, 2200.4, Math.PI, ground);
    for (const x of [-8736, -8706, -8640, -8612]) stopPost(out, x, 2217.6, ground);
    for (const x of [-8722, -8680, -8652, -8620]) stopPost(out, x, 2198, ground);
    for (const x of [-8678.2, -8669.4]) {
      const g = ground(x, 2205);
      out.use(look('panel.metal', [122, 126, 130])).box(x, g - 0.2, 2205, 3.6, 3.1, 8.6);
      if (lod === 2) continue;
      out.use(char).box(x, g + 2.9, 2205, 4.2, 0.25, 9.2);
      for (const s of [1, -1]) {
        const w = out.at(x, 0, 2205, (s * Math.PI) / 2);
        w.use(look('steel.painted', [70, 76, 82])).box(-2, g, 1.82, 1, 2.1, 0.08);
        front(w, 0.4, 3.6, g + 1.1, g + 2.2, { rows: 1, z: 1.84 });
      }
      out.stop(loop(box(x - 1.8, x + 1.8, 2200.7, 2209.3)));
    }
  },
});

function board(out, ground, x, z, yaw, { w, h, foot, tint, lines, posts = 1, skin }) {
  const g = ground(x, z);
  const f = out.at(x, 0, z, yaw);
  if (posts === 1) f.use(cast).box(0, g - 0.2, 0, w * 0.55, foot + 0.3, 0.6);
  else for (const s of [-1, 1]) f.use(silver).box(s * w * 0.42, g - 0.2, 0, 0.2, foot + h, 0.2);
  f.use(skin ?? look('panel.metal', tint)).box(0, g + foot, 0, w, h, 0.5);
  if (out.lod < 2)
    for (const t of [0, Math.PI])
      for (const [y, size, text, col, letters] of lines) {
        const k = f.at(0, 0, 0, t);
        if (text === 'W') mark(k, 0, g + foot + y, 0.27, size, col === 'black' ? black : white);
        else words(k, 0, g + foot + y, 0.26, w * 0.84, size, text, col, letters);
      }
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)];
  const u = w * 0.45;
  out.stop([
    [x - u * c, z - u * s],
    [x + u * c, z + u * s],
  ]);
}

export const signNorth = piece({
  id: 'sign-90',
  name: 'Tall sign on 90 Avenue',
  at: [-8763, 2237.5],
  radius: 48,
  height: 18,
  build(out, lod, ground) {
    pylon(out, -8763, 2237.6, Math.PI / 2 + 0.12, ground(-8763, 2237.6) - 0.2, {
      high: 11.5,
      wide: 4.6,
      boards: [
        { h: 1.6, tint: [84, 78, 74] },
        { h: 1.6, tint: [84, 78, 74] },
        { h: 1.6, tint: [84, 78, 74] },
      ],
    });
    board(out, ground, -8733, 2241.4, Math.PI / 2 + 0.08, {
      w: 3.6,
      h: 6.4,
      foot: 3.4,
      tint: [30, 30, 34],
      lines: [
        [5.6, 0.4, 'UPPER LEVEL', [220, 220, 220]],
        [3.6, 2, 'W', 'white'],
      ],
    });
    board(out, ground, -8757, 2194, Math.PI / 2 - 0.3, {
      w: 5,
      h: 4,
      foot: 1.6,
      tint: [196, 196, 186],
      posts: 2,
      lines: [
        [2.7, 1.5, 'W', 'black'],
        [0.6, 0.6, 'OVERFLOW PARKING', [40, 40, 40]],
      ],
    });
  },
});
export const signSouth = piece({
  id: 'sign-87',
  name: 'Tall sign on 87 Avenue',
  at: [-8800, 2704],
  radius: 20,
  height: 20,
  build(out, lod, ground) {
    pylon(out, -8800, 2704, Math.PI / 2 + 0.24, ground(-8800, 2704) - 0.2, {
      high: 15,
      wide: 5.4,
      boards: [
        { h: 1.7, tint: [30, 30, 32], text: 'WINNERS', ink: [246, 246, 246], letters: 'grotesk' },
        { h: 1.7, tint: [30, 66, 142], text: 'Marshalls', ink: [246, 246, 250] },
        { h: 1.7, tint: [190, 28, 46], text: 'HOMESENSE', ink: [250, 246, 244], letters: 'serif' },
        { h: 1.7, tint: [150, 150, 150], text: 'SCOTIABANK THEATRE', ink: [36, 36, 38] },
        { h: 1.7, tint: [40, 38, 42], text: 'THE REC ROOM', ink: [236, 226, 206] },
      ],
    });
  },
});
export const signWest = piece({
  id: 'sign-178',
  name: 'Tall sign on 178 Street',
  at: [-9207, 2520],
  radius: 20,
  height: 20,
  build(out, lod, ground) {
    pylon(out, -9207, 2520, 0.06, ground(-9207, 2520) - 0.2, {
      high: 14,
      wide: 5.4,
      boards: [{ h: 5.4, tint: [112, 98, 88], text: 'simons', ink: [240, 236, 226], letters: 'grotesk' }],
    });
  },
});
export const signHotel = piece({
  id: 'sign-hotel',
  name: 'Fantasyland Hotel sign',
  at: [-9046.5, 2647.5],
  radius: 14,
  height: 14,
  build: (out, lod, ground) => hotelSign(out, ground),
});

export const wash = piece({
  id: 'car-wash',
  name: 'Car wash',
  at: [-8787, 2561],
  radius: 24,
  height: 8,
  replaces: [53394],
  stops: [
    loop([
      [-8794.3, 2576.3],
      [-8781.6, 2577],
      [-8780, 2545.9],
      [-8792.7, 2545.3],
    ]),
  ],
  build(out, lod, ground) {
    const ring = [
      [-8792.7, 2545.3],
      [-8794.3, 2576.3],
      [-8781.6, 2577],
      [-8780, 2545.9],
    ];
    const g = ground(-8787, 2561);
    mass(out, ring, 74.4, g + 4.4, look('stucco', [176, 168, 152], 0.3), { cover: silver });
    mass(
      out,
      [
        [-8793.2, 2545],
        [-8794.9, 2576.8],
        [-8781.1, 2577.5],
        [-8779.5, 2545.4],
      ],
      g + 4.2,
      g + 5.4,
      look('panel.metal', [118, 122, 126]),
      { cover: look('panel.metal', [150, 154, 156]) },
    );
    if (lod === 2) return;
    run(out, ring[2], ring[3], (w, long) => {
      for (let i = 0; i < 4; i++) {
        const x = (long * (i + 0.5)) / 4;
        w.use(look('steel.painted', [214, 216, 214])).box(x, g, 0.05, 4.6, 3.4, 0.1, ['back', 'bottom']);
        for (const y of [1.1, 2.2])
          flat(w, look('panel.metal', [92, 100, 106]), x - 1.9, x + 1.9, g + y, g + y + 0.5, 0.12);
      }
      words(w, long / 2, g + 4.8, 0.66, 12, 0.7, 'CAR WASH');
    });
    run(out, ring[1], ring[2], (w, long) => entrance(w, long / 2, 4, g, '', { high: 2.6, deep: 1 }));
  },
});
export const shed = piece({
  id: 'shed',
  name: 'White shelter by the service court',
  at: [-8532, 2350],
  radius: 46,
  height: 6,
  replaces: [53398, 53395],
  stops: [
    loop([
      [-8541.1, 2389.2],
      [-8528.5, 2390],
      [-8522.8, 2309.7],
      [-8535.5, 2308.8],
    ]),
  ],
  build(out, lod, ground) {
    const g = ground(-8532, 2350);
    const ring = [
      [-8541.1, 2389.2],
      [-8528.5, 2390],
      [-8522.8, 2309.7],
      [-8535.5, 2308.8],
    ];
    mass(out, ring, g - 0.6, g + 3.4, white, { cover: white, lip: 0.05 });
    if (lod === 2) return;
    outward(ring).forEach((a, i, all) =>
      run(out, a, all[(i + 1) % 4], (w, long) => {
        for (let x = 0.6; x < long; x += lod ? 2.4 : 0.6)
          flat(w, look('panel.metal', [196, 200, 200]), x - 0.08, x + 0.08, g, g + 3.3, 0.02);
        if (long > 30)
          for (const x of [16, 40, 64])
            w.use(look('steel.painted', [150, 154, 158])).box(x, g, 0.05, 3.6, 2.8, 0.1, ['back', 'bottom']);
      }),
    );
  },
});

const flats = (id, name, at, ring, replaces) =>
  piece({
    id,
    name,
    at,
    radius: 28,
    height: 14,
    replaces: [replaces],
    stops: [loop(ring)],
    build(out, lod) {
      const clay = look('brick.painted', [146, 92, 74], 0.3);
      const panel = look('panel.metal', [224, 220, 210], 0.2);
      mass(out, ring, 74, 87, clay);
      const round = outward(ring);
      round.forEach((a, i) =>
        run(out, a, round[(i + 1) % round.length], (w, long) => {
          if (long < 5) return;
          const list = [0, 1, 2, 3].map((k) => [76.6 + k * 2.65, 1.45]);
          const n = Math.max(1, Math.round(long / 6.5));
          for (let k = 0; k < n; k++) {
            const x = (long * (k + 0.5)) / n;
            flat(w, panel, x - 1.7, x + 1.7, 76.2, 86.6, 0.03);
            for (const [y, h] of list) {
              glaze(
                w,
                [
                  [x - 1.3, y, 0.06],
                  [x + 1.3, y, 0.06],
                  [x + 1.3, y + h, 0.06],
                  [x - 1.3, y + h, 0.06],
                ],
                { n: 3, m: 1, frame: look('steel.painted', [230, 228, 220]) },
              );
              if (lod === 0 && long > 15 && k % 2 === 0 && y > 78) {
                w.use(cast).box(x, y - 0.9, 0.7, 3.4, 0.18, 1.4, ['back']);
                w.use(char).railing(
                  [
                    [x - 1.7, y - 0.72, 0.05],
                    [x - 1.7, y - 0.72, 1.35],
                    [x + 1.7, y - 0.72, 1.35],
                    [x + 1.7, y - 0.72, 0.05],
                  ],
                  1,
                  'pipe',
                );
              }
            }
          }
          if (lod < 2) flat(w, look('panel.metal', [96, 84, 74]), 0, long, 86.5, 87, 0.04);
        }),
      );
    },
  });
export const flatsEast = flats(
  'flats-a',
  'Flats, 87 Avenue at 170 Street',
  [-8300, 2878],
  [
    [-8290.8, 2889.6],
    [-8291.7, 2863.2],
    [-8290.1, 2863.1],
    [-8290.2, 2858.7],
    [-8311.1, 2859.3],
    [-8311, 2863.6],
    [-8308.6, 2863.5],
    [-8307.6, 2890.1],
    [-8309.5, 2890.2],
    [-8309.2, 2898.2],
    [-8288.4, 2897.7],
    [-8288.7, 2889.5],
  ],
  53500,
);
export const flatsMid = flats(
  'flats-b',
  'Flats, 87 Avenue',
  [-8372, 2854],
  [
    [-8358.3, 2848.2],
    [-8385.9, 2847.1],
    [-8385.8, 2844.6],
    [-8393.5, 2844.3],
    [-8394.1, 2860.8],
    [-8386.1, 2861.1],
    [-8386, 2859.7],
    [-8359.1, 2860.7],
    [-8359.2, 2862.8],
    [-8351.5, 2863.1],
    [-8350.7, 2846.1],
    [-8358.2, 2845.8],
  ],
  53595,
);
export const flatsWest = flats(
  'flats-c',
  'Flats, 87 Avenue at 172 Street',
  [-8432, 2864],
  [
    [-8439, 2875.3],
    [-8441.5, 2875.4],
    [-8441.1, 2883.5],
    [-8422.3, 2882.5],
    [-8423.8, 2851.8],
    [-8421.2, 2851.6],
    [-8421.6, 2843.9],
    [-8442.7, 2844.8],
    [-8442.3, 2852.6],
    [-8440.2, 2852.5],
  ],
  53596,
);
