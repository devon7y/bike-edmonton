// @ts-nocheck
import { campus } from '../uofa/kit.ts';
import { run } from '../uofa/facade.ts';
import { jet, spread, water } from './kit.ts';

const paving = { surface: 'concrete.precast', tint: [250, 250, 252], wear: 0.25 };
const buff = { surface: 'concrete.precast', tint: [238, 214, 182], wear: 0.3 };
const bench = { surface: 'panel.stone', tint: [206, 207, 204], wear: 0.2 };
const granite = { surface: 'panel.stone', tint: [98, 102, 106], wear: 0.2 };
const grass = { surface: 'ground.grass', tint: [235, 250, 215] };
const rock = { surface: 'stone.granite', tint: [215, 195, 178], wear: 0.4 };
const black = { surface: 'steel.painted', tint: [34, 35, 37] };
const shaft = { surface: 'concrete.precast', tint: [205, 200, 188], wear: 0.4 };

function rim(out, x0, x1, z0, z1, foot, top, wide, lean, inner) {
  const ring = (d, y) => [
    [x0 - d, y, z0 - d],
    [x0 - d, y, z1 + d],
    [x1 + d, y, z1 + d],
    [x1 + d, y, z0 - d],
  ];
  const [low, edge, lip, down] = [ring(lean, foot), ring(0, top), ring(-wide, top), ring(-wide, inner)];
  for (const [a, b] of [
    [low, edge],
    [edge, lip],
    [lip, down],
  ])
    for (let i = 0; i < 4; i++) {
      const k = (i + 1) % 4;
      out.face([a[i], a[k], b[k], b[i]]);
    }
}

function boulder(out, x, z, y, long, wide, high, turn = 0) {
  const n = out.lod ? 5 : 8;
  const p = out.use(rock).at(x, 0, z, turn);
  const lump = (i, k) => 1 + 0.16 * Math.sin(i * 2.7 + k * 1.9 + x) + 0.1 * Math.sin(i * 5.1 + z);
  const level = (k, r, h) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [
        Math.sin(a) * r * long * 0.5 * lump(i, k),
        y + h * high * (0.86 + 0.14 * lump(i, k + 3)),
        Math.cos(a) * r * wide * 0.5 * lump(i, k),
      ];
    });
  const rings = [level(0, 0.95, -0.4), level(1, 1.05, 0.3), level(2, 0.82, 0.8)];
  const top = [0, y + high * 1.02, 0];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < 2; k++) p.face([rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]]);
    p.face([rings[2][i], rings[2][j], top]);
  }
}

function seat(out, line, ground, high = 0.48, deep = 0.55) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const [ya, yb] = [ground(...a), ground(...b)];
    run(out.use(bench), a, b, (w, l) => {
      const e = i + 2 < line.length ? 0.06 : 0;
      const [h0, h1] = [ya + high, yb + high];
      w.face([
        [0, ya - 0.3, 0],
        [l + e, yb - 0.3, 0],
        [l + e, h1, 0],
        [0, h0, 0],
      ]);
      w.face([
        [0, h0, 0],
        [l + e, h1, 0],
        [l + e, h1, -deep],
        [0, h0, -deep],
      ]);
      w.face([
        [l + e, yb - 0.3, -deep],
        [0, ya - 0.3, -deep],
        [0, h0, -deep],
        [l + e, h1, -deep],
      ]);
      if (!i)
        w.face([
          [0, ya - 0.3, -deep],
          [0, ya - 0.3, 0],
          [0, h0, 0],
          [0, h0, -deep],
        ]);
      if (i + 2 === line.length)
        w.face([
          [l, yb - 0.3, 0],
          [l, yb - 0.3, -deep],
          [l, h1, -deep],
          [l, h1, 0],
        ]);
    });
  }
}

function post(out, x, z, y) {
  if (out.lod === 2) return;
  const p = out.use(black);
  p.box(x, y, z, 0.5, 0.14, 0.5, ['bottom']);
  p.box(x, y, z, 0.13, 5.4, 0.13, ['bottom']);
  for (const d of [-0.22, 0.22]) p.box(x + d, y + 4.95, z, 0.16, 0.34, 0.22);
  if (!out.lod) out.lamp(x, y + 4.9, z, 0.07, [255, 240, 214], 0.9);
}

function skylight(out, x, z, y, half, high) {
  const p = out.at(x, 0, z, Math.PI / 4);
  const oct = (r, cut, h) => {
    const c = r - cut;
    return [
      [-c, r],
      [c, r],
      [r, c],
      [r, -c],
      [c, -r],
      [-c, -r],
      [-r, -c],
      [-r, c],
    ].map(([a, b]) => [a, h, b]);
  };
  const tiers = [
    oct(half, half * 0.28, y - 0.5),
    oct(half * 0.98, half * 0.28, y + high * 0.35),
    oct(half * 0.86, half * 0.3, y + high),
    oct(half * 0.7, half * 0.26, y + high),
  ];
  const s = p.use(shaft);
  for (let k = 0; k < 3; k++)
    for (let i = 0; i < 8; i++) {
      const j = (i + 1) % 8;
      s.face([tiers[k][i], tiers[k][j], tiers[k + 1][j], tiers[k + 1][i]]);
    }
  const g = oct(half * 0.7, half * 0.26, y + high + 0.05);
  const c = oct(half * 0.3, half * 0.12, y + high + 0.85);
  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    if (out.lod === 2) p.use({ surface: 'glass.dark' }).face([g[i], g[j], c[j], c[i]]);
    else p.glass([g[i], g[j], c[j], c[i]], { room: 'none', mirror: 0.35, tint: [70, 84, 92] });
    if (!out.lod) p.use({ surface: 'steel.painted', tint: [196, 200, 202] }).tube([g[i], c[i]], 0.05, 4);
  }
  p.use({ surface: 'glass.dark', tint: [110, 124, 132] }).face(c.map((q) => [q[0], q[1] + 0.02, q[2]]));
}

const P = { x0: -1042.5, x1: -1024.8, z0: 1093.9, z1: 1151.5 };
const F = { x0: -1042.3, x1: -1024.7, z0: 1067.8, z1: 1085.1 };
const box = ({ x0, x1, z0, z1 }) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

export const fountains = campus({
  id: 'leg-fountains',
  name: 'Legislature reflecting pool and fountain',
  at: [-1033.6, 1110],
  base: 59.4,
  radius: 50,
  height: 6,
  replaces: [],
  stop: [box(F)],
  build(b, lod, base, ground) {
    const FLAT = 59.62;
    const s = b.use(paving);
    const slab = (x0, x1, z0, z1) =>
      s.face([
        [x0, FLAT, z1],
        [x1, FLAT, z1],
        [x1, FLAT, z0],
        [x0, FLAT, z0],
      ]);
    const [w, e, n, m] = [P.x0 - 3.2, P.x1 + 3.2, F.z0 - 3, P.z1 + 3.5];
    for (let z = n; z < m; z += 9.7) {
      slab(w, P.x0 + 0.2, z, Math.min(m, z + 9.68));
      slab(P.x1 - 0.2, e, z, Math.min(m, z + 9.68));
    }
    slab(P.x0 + 0.2, P.x1 - 0.2, n, F.z0);
    slab(P.x0 + 0.2, P.x1 - 0.2, F.z1, P.z0);
    slab(P.x0 + 0.2, P.x1 - 0.2, P.z1, m);
    s.sweep(
      [
        [w, n],
        [w, m],
        [e, m],
        [e, n],
      ],
      0,
      [
        [0, FLAT],
        [0.05, FLAT],
        [0.3, 59.1],
      ],
      { closed: true },
    );
    const g = b.use(granite);
    rim(g, P.x0, P.x1, P.z0, P.z1, FLAT - 0.02, 59.98, 0.5, 0.06, 59.6);
    water(b, box({ x0: P.x0 + 0.5, x1: P.x1 - 0.5, z0: P.z0 + 0.5, z1: P.z1 - 0.5 }), 59.86, [92, 110, 110]);
    rim(g, F.x0 + 0.5, F.x1 - 0.5, F.z0 + 0.5, F.z1 - 0.5, FLAT, 60.42, 0.45, 0.4, 60.0);
    water(b, box({ x0: F.x0 + 0.95, x1: F.x1 - 0.95, z0: F.z0 + 0.95, z1: F.z1 - 0.95 }), 60.3, [70, 126, 118]);
    const q = b.use(bench);
    if (lod < 2) {
      q.box(-1033.5, FLAT, F.z0 - 0.75, 19.6, 0.3, 1.1, ['bottom']);
      for (const x of [F.x0 - 0.75, F.x1 + 0.75]) q.box(x, FLAT, 1076.4, 1.1, 0.3, 17.8, ['bottom']);
      const [cx, cz] = [-1033.5, 1076.45];
      const ring = (count, r, rise, thick, off = 0) => {
        for (let k = 0; k < count; k++) {
          const a = ((k + off) * 2 * Math.PI) / count;
          jet(
            b,
            [cx + Math.sin(a) * 0.7, 60.3, cz + Math.cos(a) * 0.7],
            [cx + Math.sin(a) * r, 60.3, cz + Math.cos(a) * r],
            rise,
            thick,
            lod ? 4 : 8,
          );
        }
      };
      ring(lod ? 10 : 24, 6.9, 3.6, 0.028);
      if (!lod) ring(12, 4.3, 2.7, 0.026, 0.5);
      b.use({ surface: 'plastic', tint: [240, 246, 250], wear: 0 }).lathe(
        cx,
        60.28,
        cz,
        [
          [1.1, 0],
          [0.55, 0.35],
          [0.3, 1.0],
          [0.12, 1.7],
          [0, 2.1],
        ],
        7,
      );
    }
  },
});

const stream = [
  [-1042.5, 996.5],
  [-1024.5, 996.5],
  [-1024.5, 1029.3],
  [-1042.6, 1029.3],
];
const lawnWest = [
  [-1042.5, 996.5],
  [-1039.6, 996.5],
  [-1038.1, 1003.6],
  [-1042.5, 1012.8],
];
const lawnEast = [
  [
    [-1024.5, 1001.5],
    [-1029.3, 1005.3],
    [-1030.1, 1007.4],
    [-1024.5, 1007.4],
  ],
  [
    [-1024.5, 1007.4],
    [-1030.1, 1007.4],
    [-1030, 1021.5],
    [-1024.5, 1021.5],
  ],
  [
    [-1024.5, 1021.5],
    [-1030, 1021.5],
    [-1033.7, 1026.7],
    [-1033.6, 1029.3],
    [-1024.5, 1029.3],
  ],
];

export const river = campus({
  id: 'leg-river',
  name: 'Legislature River fountain and lawns',
  at: [-1033.6, 1015],
  base: 60.7,
  radius: 62,
  height: 10,
  replaces: [228251],
  stop: [
    [
      [-1062, 971.8],
      [-998, 971.8],
      [-998, 973.6],
      [-1062, 973.6],
    ],
    [
      [-995, 1026.9],
      [-990.2, 1031.7],
      [-985.6, 1026.9],
      [-990.2, 1022],
    ],
  ],
  build(b, lod, base, real) {
    const inside = (x, z) => x > -1049.5 && x < -1017 && z > 975 && z < 1066;
    const plane = (x, z) => (z < 1040 ? 60.74 : 60.74 - ((z - 1040) / 26) * 1.24);
    const ground = (x, z) => (inside(x, z) ? plane(x, z) : real(x, z));
    if (lod < 2)
      for (const [z0, z1] of [
        [981, 1040],
        [1040, 1064.8],
      ])
        spread(
          b.use(paving),
          plane,
          [
            [-1049, z0],
            [-1017.4, z0],
            [-1017.4, z1],
            [-1049, z1],
          ],
          0.14,
          lod ? 60 : 8,
        );
    const lay = (look, list, up, step = 9) => spread(b.use(look), ground, list, up, lod ? 40 : step);
    lay(buff, stream, 0.17);
    lay(grass, lawnWest, 0.22);
    lawnEast.forEach((q) => lay(grass, q, 0.22));
    lay(
      buff,
      [
        [-1034.9, 990],
        [-1023.6, 990.1],
        [-1023.6, 983.7],
        [-1033.1, 983.7],
      ],
      0.17,
    );
    lay(
      grass,
      [
        [-1048, 975.5],
        [-1019, 975.5],
        [-1019, 979.8],
        [-1032.7, 981.4],
        [-1048, 988.4],
      ],
      0.2,
    );
    lay(
      buff,
      [
        [-1042.3, 1037.1],
        [-1036.7, 1044.9],
        [-1032.2, 1044.7],
        [-1024.5, 1041.7],
        [-1024.4, 1037],
      ],
      0.17,
    );
    lay(
      grass,
      [
        [-1042, 1045.5],
        [-1025, 1045.5],
        [-1025, 1062],
        [-1042, 1062],
      ],
      0.2,
    );
    if (lod === 2) return;
    const s = b.use(bench);
    const slab = (x0, x1, z, deep = 1.5, high = 0.5) => {
      const y = Math.max(ground(x0, z), ground(x1, z), ground((x0 + x1) / 2, z));
      s.box((x0 + x1) / 2, y - 0.6, z, x1 - x0, high + 0.6, deep, ['bottom']);
    };
    slab(-1032.6, -1024.6, 1047.2);
    slab(-1042.4, -1036.8, 1048.6);
    slab(-1035.4, -1024.4, 1052.4);
    slab(-1042.8, -1032.6, 1055.4);
    slab(-1032, -1024.6, 1058.8);
    slab(-1043.6, -1042.7, 1008.5, 11, 0.45);
    const y = 60.86;
    s.face([
      [-1034, y + 0.12, 983.4],
      [-1021.5, y + 0.12, 983.4],
      [-1021.5, y + 0.75, 979.8],
      [-1034, y + 0.75, 979.8],
    ]);
    s.face([
      [-1021.5, y - 0.4, 979.8],
      [-1034, y - 0.4, 979.8],
      [-1034, y + 0.75, 979.8],
      [-1021.5, y + 0.75, 979.8],
    ]);
    s.face([
      [-1034, y - 0.4, 983.4],
      [-1021.5, y - 0.4, 983.4],
      [-1021.5, y + 0.12, 983.4],
      [-1034, y + 0.12, 983.4],
    ]);
    s.face([
      [-1021.5, y - 0.4, 983.4],
      [-1021.5, y - 0.4, 979.8],
      [-1021.5, y + 0.75, 979.8],
      [-1021.5, y + 0.12, 983.4],
    ]);
    s.face([
      [-1034, y - 0.4, 979.8],
      [-1034, y - 0.4, 983.4],
      [-1034, y + 0.12, 983.4],
      [-1034, y + 0.75, 979.8],
    ]);
    for (const [x, z, l, w, h, t] of [
      [-1037.6, 984.6, 3.4, 2.2, 1.2, 0.3],
      [-1040.8, 983.2, 1.9, 1.5, 1.0, 1.2],
      [-1041.2, 997.2, 2.6, 1.4, 0.8, 0.1],
      [-1038.8, 1004.6, 1.5, 1.0, 0.5, 0.8],
      [-1040.2, 1012.2, 2.2, 1.6, 0.7, 0.5],
      [-1041.8, 1014.6, 2.2, 1.3, 0.7, 0.2],
      [-1030.6, 1007.6, 3.2, 2.0, 0.8, 0.6],
      [-1029.6, 1021.8, 1.9, 1.5, 0.7, 0.3],
      [-1027.6, 1024.4, 1.6, 1.3, 0.7, 1.4],
      [-1033.4, 1026.4, 2.4, 1.3, 0.6, 0.1],
      [-1034.2, 1029.2, 2.2, 1.2, 0.5, 0],
      [-1037.4, 1029.6, 2, 1.1, 0.5, 0.2],
      [-1040.6, 1044.2, 2.2, 1.2, 0.6, 0.4],
      [-1042.4, 1042.6, 1.6, 1.0, 0.5, 0.9],
    ])
      boulder(b, x, z, ground(x, z) + 0.15, l, w, h, t);
    const drop = b.use({ surface: 'plastic', tint: [236, 243, 248], wear: 0 });
    const spray = [
      [-1036.4, 1019],
      [-1035, 1021.4],
      [-1037.6, 1022.6],
      [-1034, 1016.2],
      [-1038.8, 1018.4],
      [-1036, 1013],
      [-1030, 987.4],
      [-1027, 988],
      [-1028.4, 985.8],
      [-1036, 1041],
      [-1031, 1040],
      [-1027.5, 1039],
    ];
    if (!lod)
      spray.forEach(([x, z], i) =>
        drop.lathe(
          x,
          ground(x, z) + 0.17,
          z,
          [
            [0.09, 0],
            [0.05, 0.5],
            [0.035, 1.1 + (i % 3) * 0.5],
            [0, 1.3 + (i % 3) * 0.5],
          ],
          4,
        ),
      );
    if (!lod)
      for (const [x, z, dx, dz] of [
        [-1041, 1006, 5, 3],
        [-1041, 1008, 5, 4],
        [-1032.4, 1003, -4, 4],
        [-1032.6, 1001, -5, 3],
      ])
        jet(b, [x, ground(x, z) + 0.17, z], [x + dx, ground(x + dx, z + dz) + 0.17, z + dz], 1.5, 0.022, 6);
    seat(
      b,
      [
        [-1016.6, 981],
        [-1016.6, 994],
        [-1016.6, 1006],
      ],
      ground,
    );
    seat(
      b,
      [
        [-1016.6, 1010],
        [-1016.6, 1024.4],
        [-1015.4, 1026.8],
        [-1010, 1031.6],
        [-1005.2, 1035.8],
      ],
      ground,
    );
    seat(
      b,
      [
        [-1005, 1038],
        [-1015.2, 1049],
        [-1015.2, 1058],
        [-1015.1, 1067.4],
        [-1008.6, 1073.1],
      ],
      ground,
    );
    seat(
      b,
      [
        [-1053.1, 1068.8],
        [-1051.2, 1065.7],
        [-1050.8, 1063.7],
        [-1050.8, 1052],
        [-1050.7, 1039],
      ],
      ground,
    );
    seat(
      b,
      [
        [-1062, 1031.4],
        [-1054.6, 1030.4],
        [-1052.3, 1030],
        [-1051.4, 1029.1],
        [-1050.5, 1026.7],
        [-1050.5, 1020],
      ],
      ground,
    );
    const [ax, az, bx, bz] = [-1066.6, 1009.6, -1077.4, 998.6];
    const foot = Math.min(ground(-1066, 1007), ground(-1075, 998));
    const span = Math.hypot(bx - ax, bz - az);
    const dir = [(bx - ax) / span, (bz - az) / span];
    const nor = [dir[1], -dir[0]];
    const flip = nor[0] > 0 ? -1 : 1;
    for (let k = 0; k < 4; k++) {
      const at = (t, d) => [ax + dir[0] * t + nor[0] * flip * d, az + dir[1] * t + nor[1] * flip * d];
      run(b.use(bench), at(0, k * 1.15), at(span, k * 1.15), (w, l) => {
        const side = w.at(0, 0, 0);
        side.box(l / 2, foot - 0.3, -0.6, l, 0.3 + 0.46 * (k + 1), 1.2, ['bottom']);
      });
    }
    for (const [x, z] of [
      [-1017.6, 984],
      [-1017.6, 1000],
      [-1017.6, 1016],
      [-1049.8, 992],
      [-1049.8, 1006],
      [-1049.8, 1020],
      [-1062, 1013],
      [-1069, 986],
      [-1006, 1024],
      [-1003, 1008],
      [-1005.5, 990],
      [-1016.4, 1054],
      [-1049.6, 1054],
    ])
      post(b, x, z, ground(x, z) + 0.1);
    skylight(b, -990.3, 1026.8, ground(-994, 1026.8), 3.5, 1.7);
    const D = b.use({ surface: 'concrete.precast', tint: [240, 240, 238], wear: 0.3 });
    D.box(-1030, 65.25, 970.8, 64, 1.12, 6, ['bottom', 'back']);
    b.use({ surface: 'paint.matt', tint: [44, 44, 46] }).box(-1030, 60.2, 972, 63, 5.05, 0.4, [
      'bottom',
      'top',
      'back',
    ]);
    for (let x = -1059; x <= -1000; x += 6.5) D.box(x, 60.2, 973.2, 0.7, 5.1, 0.7, ['top', 'bottom']);
    b.use(grass).face([
      [-1061, 66.42, 973.2],
      [-999, 66.42, 973.2],
      [-999, 66.42, 971.2],
      [-1061, 66.42, 971.2],
    ]);
    b.balustrade(
      [
        [-1062, 971],
        [-998, 971],
      ],
      66.37,
      1.05,
      'glass',
    );
  },
});

export const skylights = campus({
  id: 'leg-skylight',
  name: 'Legislature pedway skylight',
  at: [-991.1, 1142.4],
  base: 59.5,
  radius: 8,
  height: 4,
  replaces: [228246],
  build(b, lod, base, ground) {
    skylight(b, -991.1, 1142.4, ground(-994.5, 1142.4), 3.5, 1.9);
  },
});
