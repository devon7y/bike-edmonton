// @ts-nocheck
import { campus, roof, sides } from '../uofa/kit.ts';
import { surfaceSpec } from '../../buildings/styles/trims.ts';

const brick = surfaceSpec('brick.face', [143, 82, 65], 0.42);
const addition = surfaceSpec('brick.face', [148, 77, 66], 0.3);
const stone = surfaceSpec('stone.ashlar', [182, 173, 153], 0.44);
const trim = surfaceSpec('stone.limestone', [196, 185, 161], 0.35);
const plinth = surfaceSpec('stone.rusticated', [157, 151, 135], 0.5);
const roofMetal = surfaceSpec('panel.metal', [144, 146, 126], 0.32);
const seam = { surface: 'steel.painted', tint: [98, 102, 93], wear: 0.32 };
const frame = { surface: 'wood.painted', tint: [75, 77, 64], wear: 0.35 };
const doorFrame = { surface: 'wood.varnished', tint: [130, 98, 69], wear: 0.3 };
const iron = { surface: 'iron.painted', tint: [38, 41, 38], wear: 0.3 };
const glass = { room: 'shop', tint: [145, 157, 149], mirror: 0.26 };

const outline = [
  [-652.4, 2966.15],
  [-643.89, 2966.05],
  [-643.82, 2971.98],
  [-637.93, 2971.9],
  [-637.83, 2980.5],
  [-626.93, 2980.38],
  [-627.26, 2953.01],
  [-626.13, 2952.99],
  [-626.2, 2947.04],
  [-632.54, 2947.11],
  [-632.53, 2947.98],
  [-649.03, 2948.17],
  [-649.06, 2946.14],
  [-652.63, 2946.17],
  [-652.71, 2963.57],
];
const ground = 71.5;
const roofLevel = 82.4;
const baseCourse = 72.75;
const towerRing = [
  [-626.37, 2951.97],
  [-626.42, 2947.18],
  [-631.08, 2947.23],
  [-631.03, 2952.02],
];

const band = (wall, a, b, y, high, depth) => wall.box((a + b) / 2, y, depth / 2, b - a, high, depth, ['back']);
const arc = (x, y, radius, rise, z, angle) => [x + radius * Math.cos(angle), y + rise * Math.sin(angle), z];

function archBand(wall, x, y, radius, rise, thickness, z, back = z) {
  const count = wall.lod === 0 ? 16 : 8;
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI) / count;
    const b = ((i + 1) * Math.PI) / count;
    const outer = (depth, angle) => arc(x, y, radius + thickness, rise + thickness, depth, angle);
    wall.face([outer(z, a), outer(z, b), arc(x, y, radius, rise, z, b), arc(x, y, radius, rise, z, a)]);
    if (back !== z) wall.face([outer(z, a), outer(back, a), outer(back, b), outer(z, b)]);
  }
}

function bay(wall, openings, x, { door = false, historic = true } = {}) {
  const w = door ? 1.75 : 1.54;
  const y = door ? 72.46 : 72.98;
  const top = 76.12;
  openings.push({
    x: x - w / 2,
    y,
    w,
    h: top - y,
    head: 'arch',
    depth: 0.22,
    fill: door ? 'doors' : 'fixed',
    panes: [2, 2],
    sill: false,
    frame: door ? doorFrame : frame,
    glass,
  });
  openings.push({
    x: x - 0.57,
    y: 77.57,
    w: 1.14,
    h: 2.05,
    depth: 0.19,
    fill: 'sash',
    sill: false,
    frame,
    glass,
  });
  const pier = wall.use(trim);
  band(pier, x - 0.74, x + 0.74, 77.42, 0.13, 0.16);
  if (!door) {
    band(pier, x - 0.93, x + 0.93, y - 0.14, 0.14, 0.2);
    if (wall.lod < 2) {
      const spring = top - w / 2;
      wall.use(frame).box(x, y, -0.1, 0.06, spring - y, 0.065, ['back']);
      wall.use(frame).box(x, spring - 0.04, -0.1, w, 0.07, 0.065, ['back']);
    }
  }
  archBand(pier, x, top - w / 2, w / 2, w / 2, historic ? 0.21 : 0.13, 0.027);
  if (historic && wall.lod < 2) {
    for (const side of [-1, 1]) {
      for (const [offset, high, width] of [
        [0.85, 0.02, 0.22],
        [0.7, 0.31, 0.26],
        [0.53, 0.62, 0.32],
      ]) {
        const a = x + side * offset - width / 2;
        band(pier, a, a + width, top - 0.96 + high, 0.31, 0.044);
      }
    }
    band(pier, x - 0.48, x + 0.48, top + 0.14, 0.31, 0.044);
  }
}

function pier(wall, x, width) {
  const face = wall.use(stone);
  band(face, x - width / 2, x + width / 2, baseCourse, 7.5, 0.14);
  band(wall.use(trim), x - width / 2 - 0.08, x + width / 2 + 0.08, 80.25, 0.23, 0.24);
}

function cornice(wall, length, isOriginal) {
  const face = wall.use(trim);
  for (const [y, high, depth] of [
    [80.39, 0.28, 0.2],
    [80.67, 0.43, 0.1],
    [81.1, 0.22, 0.32],
    [81.32, 0.16, 0.44],
  ]) {
    band(face, 0, length, y, high, depth);
  }
  band(face, 0, length, 77.38, 0.09, 0.15);
  if (wall.lod === 0 && isOriginal) {
    for (let x = 0.25; x < length - 0.13; x += 0.37) face.box(x, 81.0, 0.19, 0.14, 0.1, 0.18, ['back']);
  }
}

function entrance(wall, x, name) {
  const chianti = name === 'CHIANTI';
  const radius = chianti ? 1.52 : 1.16;
  const depth = chianti ? 1.56 : 1.23;
  const bottom = 75.24;
  const rise = chianti ? 1.02 : 0.79;
  const canvas = [chianti ? [49, 92, 76] : [41, 43, 40], chianti ? [219, 218, 188] : [41, 43, 40]];
  const cloth = (tint) => wall.use({ surface: 'cloth', tint, wear: 0.25 });
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 10;
    const b = ((i + 1) * Math.PI) / 10;
    const tint = canvas[Math.floor(i / 2) % 2];
    cloth(tint).face([
      arc(x, bottom, radius, rise, depth, a),
      arc(x, bottom, radius, rise, 0.02, a),
      arc(x, bottom, radius, rise, 0.02, b),
      arc(x, bottom, radius, rise, depth, b),
    ]);
    cloth(chianti ? canvas[1] : tint).face([
      [x, bottom, depth],
      arc(x, bottom, radius, rise, depth, a),
      arc(x, bottom, radius, rise, depth, b),
    ]);
  }
  cloth(canvas[0]).box(x, bottom - 0.17, depth / 2, radius * 2, 0.17, depth, ['back', 'top']);
  wall.use(plinth).steps(x, 71.54, 2.13, radius * 2, 6, 0.155, 0.33);
  wall.use(plinth).box(x, 72.32, 0.075, radius * 2, 0.15, 0.15, ['back', 'bottom']);
  if (wall.lod > 1) return;
  wall.sign(x, bottom + 0.24, depth + 0.012, radius * 1.76, 0.39, {
    text: name,
    letters: 'roman',
    board: null,
    ink: chianti ? [125, 42, 36] : [219, 188, 114],
    raised: 0.004,
  });
  for (const direction of [-1, 1]) {
    const px = x + direction * (radius - 0.12);
    wall.use(iron).tube(
      [
        [px, 72.48, 2.05],
        [px, 73.4, 2.05],
        [px, 73.42, 0.26],
      ],
      0.033,
      5,
    );
  }
}

function postOfficeWall(wall, length, i) {
  const openings = [];
  const bayAt = (x, options) => bay(wall, openings, x, options);
  const original = [5, 7, 8, 10].includes(i);
  if (i === 8) {
    bayAt(2.23, { door: true });
    bayAt(5.13);
    for (const x of [0.3, 3.77, 6.08]) pier(wall, x, 0.46);
    entrance(wall, 2.23, 'CHIANTI');
  } else if (i === 10) {
    for (const x of [1.55, 4.35, 7.2]) bayAt(x);
    for (const x of [0.16, 2.95, 5.78, 8.72]) pier(wall, x, 0.66);
    for (const x of [10.14, 12.57]) bayAt(x, { historic: false });
    bayAt(15.08, { historic: false, door: true });
    entrance(wall, 15.08, 'SQUIRES');
  } else if (i === 7) {
    bayAt(3.43);
    for (const x of [1.04, 5.68]) pier(wall, x, 0.54);
  } else if (i === 5) {
    for (const x of [2.04, 5.27]) bayAt(x, { historic: false });
    for (const x of [9.1, 12.64, 16.2, 19.75, 23.3, 26.05]) bayAt(x);
    for (const x of [7.3, 10.9, 14.4, 18.01, 21.5, 24.7, 27.16]) pier(wall, x, 0.43);
  } else if (i === 12) {
    const w = 2.38;
    openings.push({
      x: (length - w) / 2,
      y: 77.63,
      w,
      h: 4.56,
      head: 'arch',
      depth: 0.18,
      fill: 'fixed',
      frame,
      glass,
    });
    archBand(wall.use(trim), length / 2, 81, w / 2, w / 2, 0.18, 0.028);
    band(wall.use(stone), 0.46, length - 0.46, 72.54, 4.96, 0.035);
    band(wall.use(trim), 0, length, 82.64, 0.22, 0.08);
  }
  wall
    .use(i === 12 || i === 11 ? addition : brick)
    .wall(0, length, ground - 0.36, roofLevel, openings, { thick: 0.26 });
  let start = 0;
  const base = wall.at(0, 0, 0.034).use(plinth);
  for (const opening of openings.filter(({ fill }) => fill === 'doors')) {
    base.wall(start, opening.x, ground - 0.35, baseCourse, []);
    start = opening.x + opening.w;
  }
  base.wall(start, length, ground - 0.35, baseCourse, []);
  if (original) cornice(wall, length, i !== 10);
  if (i === 8 || i === 7) {
    const shaft = i === 8 ? 2.47 : 3.42;
    band(wall.use(stone), shaft - 2.32, shaft + 2.32, 81.46, 0.94, 0.12);
    wall.sign(i === 8 ? 2.23 : 3.43, 80.87, 0.115, 2.48, 0.31, {
      text: 'POST OFFICE',
      letters: 'roman',
      board: null,
      ink: [123, 115, 96],
      raised: 0.004,
    });
  }
  if (wall.lod < 2 && i === 10) {
    const rails = wall.use(iron);
    for (let x = 0.35; x < 13.42; x += 0.37) rails.box(x, 71.72, 0.77, 0.027, 0.92, 0.027, ['bottom']);
    rails.box(6.85, 72.52, 0.77, 13.55, 0.05, 0.055, []);
  }
}

function dial(wall, x, y) {
  const surround = wall.use(trim);
  const face = wall.use({ surface: 'paint.matt', tint: [48, 59, 64], wear: 0.21 });
  const hands = wall.use({ surface: 'steel.painted', tint: [193, 192, 178], wear: 0.16 });
  const count = wall.lod === 0 ? 32 : 16;
  for (let i = 0; i < count; i++) {
    const a = (i * 2 * Math.PI) / count;
    const b = ((i + 1) * 2 * Math.PI) / count;
    const p = (radius, z, angle) => arc(x, y, radius, radius, z, angle);
    face.face([[x, y, 0.069], p(0.55, 0.069, a), p(0.55, 0.069, b)]);
    surround.face([p(0.73, 0.07, a), p(0.73, 0.07, b), p(0.54, 0.07, b), p(0.54, 0.07, a)]);
  }
  if (wall.lod === 2) return;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    hands.tube([arc(x, y, 0.46, 0.46, 0.078, a), arc(x, y, 0.51, 0.51, 0.078, a)], 0.012, 4);
  }
  for (const [a, r] of [
    [Math.PI * 0.84, 0.31],
    [Math.PI * 0.66, 0.44],
  ])
    hands.tube([[x, y, 0.081], arc(x, y, r, r, 0.081, a)], 0.025, 5);
}

function clockTower(out) {
  const shoulder = 87.24;
  const roofFoot = 87.7;
  const apex = 93.85;
  const [peakX, peakZ] = [-628.72, 2949.6];
  sides(out, towerRing, (wall, length, i, a, b) => {
    const mid = length / 2;
    const seen = i !== 3;
    const slots = seen
      ? [-0.34, 0, 0.34].map((offset) => ({
          x: mid + offset - 0.11,
          y: 83.05,
          w: 0.22,
          h: 1.17,
          fill: 'louvre',
          sill: false,
          depth: 0.22,
          frame: iron,
        }))
      : [];
    wall.use(stone).wall(0, length, 81.43, roofFoot, slots, { thick: 0.27 });
    for (const x of [0.33, length - 0.33]) {
      band(wall.use(trim), x - 0.29, x + 0.29, 81.47, 5.79, 0.15);
      band(wall.use(trim), x - 0.36, x + 0.36, 82.12, 0.28, 0.22);
    }
    band(wall.use(trim), -0.11, length + 0.11, 81.61, 0.23, 0.24);
    if (seen) {
      band(wall.use(trim), -0.13, mid - 1.82, shoulder - 0.06, 0.18, 0.28);
      band(wall.use(trim), mid + 1.82, length + 0.13, shoulder - 0.06, 0.18, 0.28);
    } else {
      band(wall.use(trim), -0.13, length + 0.13, shoulder - 0.06, 0.18, 0.28);
    }
    const dx = (b[0] - a[0]) / length;
    const dz = (b[1] - a[1]) / length;
    const roofX = (peakX - a[0]) * dx + (peakZ - a[1]) * dz;
    const roofZ = (peakZ - a[1]) * dx - (peakX - a[0]) * dz;
    wall.use(roofMetal).face([
      [0, roofFoot, 0],
      [length, roofFoot, 0],
      [roofX, apex, roofZ],
    ]);
    if (seen) {
      const crown = Array.from({ length: 13 }, (_, k) => arc(mid, shoulder, 1.94, 1.4, 0.065, (k * Math.PI) / 12));
      wall.use(stone).face(crown);
      archBand(wall.use(trim), mid, shoulder, 1.87, 1.34, 0.24, 0.22, -0.83);
      dial(wall, mid, 86.96);
      const ventHeight = 89.05;
      const ventZ = roofZ * ((ventHeight - roofFoot) / (apex - roofFoot));
      wall.use(iron).face([
        [mid - 0.29, ventHeight, ventZ + 0.029],
        [mid + 0.29, ventHeight, ventZ + 0.029],
        [mid + 0.23, ventHeight + 0.64, ventZ + 0.029 + (roofZ * 0.64) / (apex - roofFoot)],
        [mid - 0.23, ventHeight + 0.64, ventZ + 0.029 + (roofZ * 0.64) / (apex - roofFoot)],
      ]);
    }
    if (wall.lod < 2) {
      for (const ratio of [0.18, 0.37, 0.63, 0.82])
        wall.use(seam).tube(
          [
            [length * ratio, roofFoot, 0.016],
            [roofX, apex, roofZ + 0.018],
          ],
          0.017,
          4,
        );
    }
  });
  out.use(roofMetal).lathe(
    -628.72,
    apex - 0.03,
    2949.6,
    [
      [0.3, 0],
      [0.13, 0.49],
      [0.25, 0.52],
      [0.24, 0.68],
      [0.1, 0.69],
      [0.13, 0.77],
      [0.16, 0.86],
      [0.11, 0.95],
      [0, 0.99],
    ],
    8,
  );
}

export const oldPostOffice = campus({
  id: 'old-strathcona-post-office',
  name: 'Strathcona Public Building',
  at: [-638.1, 2961.2],
  base: ground,
  radius: 24,
  height: 23.4,
  replaces: [216973],
  stop: [outline],
  build(out) {
    sides(out, outline, postOfficeWall);
    roof(out.use(brick), outline, roofLevel - 0.53, { parapet: 0.53, thick: 0.24 });
    const rear = [
      [-649.1, 2957.9],
      [-649.3, 2959.9],
      [-643, 2967],
      [-641, 2968.6],
      [-640.1, 2961.4],
      [-646.1, 2957.3],
    ];
    out.use(brick).prism(rear, roofLevel - 0.55, 83.6, { top: 'roof.gravel' });
    const westBay = [
      [-652.63, 2946.17],
      [-652.67, 2950.2],
      [-649.02, 2950.17],
      [-649.06, 2946.14],
    ];
    out.use(addition).prism(westBay, roofLevel, 83.37, { top: 'roof.gravel' });
    clockTower(out);
  },
});
