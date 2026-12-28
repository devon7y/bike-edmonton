// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 232619,
  name: 'Edmonton Law Courts',
  key: 'law-courts',
  at: [174.5, -185.3],
  ground: 65.07,
  top: 101.0,
  ring: [
    [235.09, -163.0],
    [225.72, -161.92],
    [224.76, -170.65],
    [233.45, -171.64],
    [231.78, -186.34],
    [229.59, -186.09],
    [228.13, -198.93],
    [222.06, -198.24],
    [221.0, -207.53],
    [208.78, -206.14],
    [208.74, -206.45],
    [201.79, -205.62],
    [201.81, -205.39],
    [190.85, -204.18],
    [190.29, -208.93],
    [183.67, -208.14],
    [183.76, -207.41],
    [172.55, -206.09],
    [172.45, -206.91],
    [165.67, -206.16],
    [165.77, -205.18],
    [154.78, -203.91],
    [154.69, -204.76],
    [147.65, -203.88],
    [148.26, -198.97],
    [137.21, -197.72],
    [137.15, -198.18],
    [130.39, -197.36],
    [130.43, -197.07],
    [118.1, -195.69],
    [119.62, -185.83],
    [113.26, -185.34],
    [114.65, -173.11],
    [112.14, -172.82],
    [113.88, -157.6],
    [129.97, -159.43],
    [132.71, -135.42],
    [170.01, -139.65],
    [175.93, -88.29],
    [242.83, -95.98],
  ],
};

const tiers = [
  {
    ring: [
      [235.09, -163.0],
      [225.72, -161.92],
      [224.76, -170.65],
      [233.45, -171.64],
      [231.78, -186.34],
      [229.59, -186.09],
      [228.13, -198.93],
      [222.06, -198.24],
      [221.0, -207.53],
      [208.78, -206.14],
      [208.74, -206.45],
      [201.79, -205.62],
      [201.81, -205.39],
      [190.85, -204.18],
      [190.29, -208.93],
      [183.67, -208.14],
      [183.76, -207.41],
      [172.55, -206.09],
      [172.45, -206.91],
      [165.67, -206.16],
      [165.77, -205.18],
      [154.78, -203.91],
      [154.69, -204.76],
      [147.65, -203.88],
      [148.26, -198.97],
      [137.21, -197.72],
      [137.15, -198.18],
      [130.39, -197.36],
      [130.43, -197.07],
      [118.1, -195.69],
      [119.62, -185.83],
      [113.26, -185.34],
      [114.65, -173.11],
      [112.14, -172.82],
      [113.88, -157.6],
      [129.97, -159.43],
      [132.71, -135.42],
      [170.01, -139.65],
      [175.93, -88.29],
      [242.83, -95.98],
    ],
    bottom: 65.07,
    top: 76.65,
  },
  {
    ring: [
      [215.12, -160.71],
      [214.12, -169.45],
      [206.73, -168.61],
      [207.04, -165.87],
      [194.36, -164.43],
      [194.51, -163.28],
      [174.7, -161.19],
      [175.23, -156.13],
    ],
    bottom: 65.07,
    top: 85.07,
  },
  {
    ring: [
      [135.29, -160.04],
      [129.97, -159.43],
      [131.48, -146.2],
      [168.76, -150.43],
      [168.2, -155.32],
      [175.23, -156.13],
      [174.7, -161.19],
      [135.65, -156.42],
    ],
    bottom: 65.07,
    top: 80.07,
  },
];

const concrete = finish('concrete.precast', [226, 219, 203], 0.18);
const stone = finish('concrete.precast', [158, 154, 142], 0.29);
const metal = finish('steel.painted', [118, 126, 120], 0.22);
const frame = finish('steel.painted', [73, 83, 84], 0.24);
const dark = finish('paint.gloss', [77, 91, 98], 0.18);
const glass = { tint: [134, 151, 150], mirror: 0.37, room: 'office' };
const atriumGlass = { tint: [130, 158, 154], mirror: 0.34, room: 'lobby' };
const { ground: base, ring } = survey;

const southWing = [
  [170.01, -139.65],
  [175.93, -88.29],
  [242.83, -95.98],
  [236.24, -153.76],
  [224.65, -152.41],
  [223.55, -145.83],
];
const northWing = [
  [140.13, -188.93],
  [144.25, -158.76],
  [229.68, -171.07],
  [226.91, -195.37],
  [219.81, -194.54],
  [219.01, -204.02],
  [170.25, -198.41],
  [170.52, -195.25],
];

function courtWing(out, outline, bottom, cap, levels) {
  sides(out, outline, (wall, length) => {
    const head = cap - 4.64;
    const corners = 0.48;
    const side = wall.use(concrete);
    const columns = Math.max(1, Math.round(length / 3.41));
    const step = length / columns;
    if (length < 3.1) {
      side.wall(0, length, bottom, cap, []);
      return;
    }
    const count = wall.lod < 2 ? levels : Math.min(levels, 3);
    const floor = (head - bottom) / count;
    const ledge = wall.lod < 2 ? 2.55 : 3.14;
    for (let row = 0; row < count; row++) {
      const y = bottom + row * floor;
      const sill = y + Math.min(ledge, floor * 0.63);
      const lintel = y + floor - Math.min(0.65, floor * 0.12);
      side.wall(0, length, y, sill, []);
      side.wall(0, length, lintel, y + floor, []);
      side.wall(0, corners, sill, lintel, []);
      side.wall(length - corners, length, sill, lintel, []);
      if (wall.lod < 2)
        pane(wall, corners, length - corners, sill, lintel, -0.23, {
          n: columns,
          m: 1,
          frame,
          glass,
        });
      else wall.use(dark).wall(corners, length - corners, sill, lintel, []);
      if (wall.lod < 2) {
        strip(side, 0, length, y - 0.15, 0.2, 0.47);
        for (let j = 1; j < columns; j++) {
          const x = j * step;
          const pier = (j + row) % 3 === 1 ? 0.76 : 0.32;
          strip(side, x - pier / 2, x + pier / 2, y, floor, pier * 0.5);
        }
      }
    }
    const bays = Math.max(1, Math.round(length / 2.36));
    if (wall.lod < 2) {
      const openings = Array.from({ length: bays }, (_, j) =>
        aperture((length * (j + 0.5)) / bays, head + 1.43, Math.min(1.31, (length / bays) * 0.65), 1.52, {
          frame,
          fill: 'fixed',
          glass,
          depth: 0.31,
        }),
      );
      side.wall(0, length, head, cap - 0.18, openings);
      strip(side, 0, length, head, 0.2, 0.41);
    } else {
      side.wall(0, length, head, head + 1.29, []);
      wall.use(dark).wall(0, length, head + 1.29, head + 2.94, []);
      for (let j = 0; j <= bays; j++) {
        const x = (length * j) / bays;
        strip(side, Math.max(0, x - 0.29), Math.min(length, x + 0.29), head + 1.29, 1.7, 0.14);
      }
      side.wall(0, length, head + 2.94, cap - 0.18, []);
    }
  });
  roof(out.use(concrete), outline, cap - 0.18, { parapet: 0.18 });
}

function glassAtrium(out) {
  const west = 122.8;
  const east = 168.79;
  const centre = -151.3;
  const radius = 7.58;
  const sill = base + 6.29;
  const rise = 10.52;
  const segment = out.lod === 2 ? 6 : 12;
  const point = (a, x) => [x, sill + rise * Math.sin(a), centre - radius * Math.cos(a)];
  const e = (a) => (Math.PI * a) / segment;
  const panel = (points) => {
    if (out.lod < 2) out.glass(points, atriumGlass);
    else out.use(dark).face(points);
  };
  for (let j = 0; j < segment; j++) {
    const a = e(j);
    const b = e(j + 1);
    panel([point(a, west), point(b, west), point(b, east), point(a, east)]);
    const corner = point(a, west);
    const next = point(b, west);
    panel([[west, base + 0.45, corner[2]], corner, next, [west, base + 0.45, next[2]]]);
    if (out.lod < 2) {
      for (const x of [west, west + 3.65, west + 8.65, east - 8.33]) {
        out.use(metal).tube([point(a, x), point(b, x)], 0.076, 5);
      }
      if (j > 0) {
        out.use(metal).tube([[west, base + 0.47, corner[2]], corner], 0.092, 5);
        out.use(frame).tube([corner, point(a, east)], 0.044, 4);
      }
    }
  }
  for (const side of [-1, 1]) {
    const z = centre + side * radius;
    const bottom = [
      [west, base, z],
      [east, base, z],
      [east, sill, z],
      [west, sill, z],
    ];
    panel(side > 0 ? bottom : [...bottom].reverse());
  }
  if (out.lod < 2)
    for (let y = base + 2.75; y < sill + rise - 1.1; y += 2.54) {
      const half = radius * Math.sqrt(1 - Math.max(0, (y - sill) / rise) ** 2);
      out.use(metal).tube(
        [
          [west, y, centre - half],
          [west, y, centre + half],
        ],
        0.081,
        5,
      );
    }
}

export const lawCourts = streetLandmark(survey, (out) => {
  const raised = tiers[0].top;
  sides(out, ring, (wall, length, i) => {
    const front = (i === 35 || i === 36 || i === 37) && length > 5;
    if (front && out.lod < 2) {
      wall.use(stone).wall(0, length, base - 0.48, base + 0.47, []);
      pane(wall, 0.36, length - 0.36, base + 0.47, base + 4.42, -0.17, {
        n: Math.round(length / 1.48),
        m: 2,
        frame,
        glass: atriumGlass,
      });
      wall.use(concrete).wall(0, length, base + 4.42, raised, []);
    } else wall.use(concrete).wall(0, length, base - 0.48, raised, []);
    if (out.lod < 2) strip(wall.use(stone), 0, length, raised - 0.42, 0.35, 0.27);
  });
  roof(out.use(concrete), ring, raised, { parapet: 0 });
  courtWing(out, southWing, base + 5.15, base + 35.8, 5);
  courtWing(out, northWing, raised - 0.09, 91.2, 4);
  glassAtrium(out);
  const sign = out.at(116.32, 0, -135.5, Math.PI / 2);
  sign.use(stone).box(0, base - 0.1, 0, 5.4, 1.51, 0.48);
  label(sign, 0, base + 0.65, 0.25, 4.72, 0.52, 'LAW COURTS', { ink: [55, 57, 53], letters: 'grotesk.wide' });
  label(sign, 0, base + 0.24, 0.25, 4.98, 0.23, '1A SIR WINSTON CHURCHILL SQUARE', { ink: [55, 57, 53] });
});
