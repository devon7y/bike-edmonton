// @ts-nocheck

import { facing, roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228973,
  name: 'LeMarchand Mansion',
  key: 'lemarchand-mansion',
  at: [-1983.3, 662.1],
  ground: 65.29,
  top: 80.69,
  ring: [
    [-2000.43, 670.94],
    [-1999.19, 672.13],
    [-1999.19, 672.52],
    [-1999.76, 672.51],
    [-1999.76, 678.74],
    [-2000.69, 678.74],
    [-2000.69, 683.77],
    [-2000.16, 683.78],
    [-2000.16, 686.05],
    [-2000.63, 686.05],
    [-2000.63, 689.4],
    [-2000.02, 689.4],
    [-1999.15, 690.57],
    [-1995.32, 690.57],
    [-1994.55, 691.08],
    [-1994.55, 691.32],
    [-1990.5, 691.31],
    [-1990.5, 690.97],
    [-1989.59, 690.37],
    [-1985.41, 690.38],
    [-1985.4, 689.29],
    [-1984.05, 689.29],
    [-1981.51, 691.26],
    [-1970.62, 691.27],
    [-1967.61, 689.03],
    [-1966.77, 689.87],
    [-1953.98, 689.88],
    [-1953.24, 688.98],
    [-1953.24, 681.22],
    [-1954.33, 681.23],
    [-1954.33, 672.14],
    [-1953.23, 671.05],
    [-1953.47, 655.18],
    [-1952.75, 655.18],
    [-1952.9, 645.66],
    [-1953.6, 645.67],
    [-1954.48, 644.6],
    [-1958.7, 644.66],
    [-1959.61, 643.74],
    [-1963.59, 643.8],
    [-1964.82, 644.74],
    [-1969.37, 644.82],
    [-1969.37, 645.22],
    [-1969.87, 645.63],
    [-1970.42, 645.64],
    [-1970.36, 649.89],
    [-1969.9, 649.89],
    [-1969.37, 650.32],
    [-1969.36, 651.03],
    [-1968.04, 651.01],
    [-1967.89, 660.67],
    [-1971.29, 660.71],
    [-1971.37, 655.49],
    [-1973.04, 655.53],
    [-1973.08, 652.56],
    [-1980.54, 652.67],
    [-1980.49, 655.58],
    [-1982.54, 655.61],
    [-1982.58, 661.26],
    [-1985.63, 661.23],
    [-1985.62, 650.84],
    [-1984.48, 650.84],
    [-1984.48, 650.47],
    [-1983.87, 649.94],
    [-1983.39, 649.93],
    [-1983.39, 648.44],
    [-1983.94, 648.44],
    [-1983.94, 647.13],
    [-1983.45, 647.14],
    [-1983.45, 645.78],
    [-1983.9, 645.77],
    [-1984.52, 645.12],
    [-1984.52, 644.69],
    [-1989.31, 644.69],
    [-1989.94, 644.29],
    [-1989.94, 643.83],
    [-1994.6, 643.83],
    [-1994.61, 644.14],
    [-1995.35, 644.67],
    [-1999.87, 644.67],
    [-1999.87, 645.44],
    [-2000.39, 645.86],
    [-2001.01, 645.87],
    [-2001.01, 648.15],
    [-2000.47, 648.14],
    [-2000.47, 650.25],
    [-2001.08, 650.24],
    [-2001.09, 655.64],
    [-1999.95, 655.63],
    [-1999.95, 659.59],
    [-1999.45, 659.6],
    [-1999.45, 660.2],
    [-2000.54, 660.2],
    [-2000.55, 663.52],
    [-2001.19, 663.53],
    [-2001.19, 668.79],
    [-2000.43, 668.8],
  ],
};

const brick = finish('brick.old', [154, 81, 67], 0.45);
const stone = finish('stone.rusticated', [192, 182, 159], 0.37);
const trim = finish('stone.limestone', [208, 195, 173], 0.32);
const iron = finish('iron.painted', [57, 53, 48], 0.32);
const wood = finish('wood.varnished', [86, 72, 55]);
const canvas = finish('cloth', [42, 83, 154], 0.3);
const zinc = finish('panel.metal', [153, 169, 176], 0.31);
const glass = { tint: [128, 141, 142], mirror: 0.21 };

function balcony(wall, centre, width, y) {
  wall.use(stone).box(centre, y - 0.16, 0.71, width + 0.18, 0.23, 1.48, ['back']);
  const rail = wall.at(0, 0, 1.43).use(iron);
  strip(rail, centre - width / 2, centre + width / 2, y + 0.88, 0.08, 0.08);
  strip(rail, centre - width / 2, centre + width / 2, y + 0.22, 0.07, 0.064);
  if (wall.lod === 0)
    for (let x = centre - width / 2; x < centre + width / 2 + 0.02; x += 0.22)
      rail.box(x, y + 0.18, 0.012, 0.044, 0.74, 0.047, ['back']);
}

function stonePediment(wall, length, y) {
  const middle = length / 2;
  const outline = [
    [middle - 3.74, y, 0.15],
    [middle + 3.74, y, 0.15],
    [middle, y + 0.94, 0.15],
  ];
  wall.use(stone).face(outline);
  wall.use(stone).face([...outline].reverse());
  for (const direction of [-1, 1]) {
    const peak = [
      [middle, y + 0.83, 0.18],
      [middle + direction * 3.81, y - 0.08, 0.18],
      [middle + direction * 3.81, y + 0.09, 0.18],
      [middle, y + 1.03, 0.18],
    ];
    if (direction < 0) peak.reverse();
    wall.use(trim).face(peak);
  }
}

function courtyardTurret(out, x, z, top) {
  const ring = Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3;
    return [x + 1.39 * Math.cos(angle), z + 1.39 * Math.sin(angle)];
  });
  const spring = top - 1.37;
  sides(out, ring, (wall, length) => {
    wall
      .use(brick)
      .wall(0, length, top - 4.32, spring, [
        aperture(length / 2, spring - 1.85, 0.47, 1.37, { head: 'arch', frame: wood, glass }),
      ]);
    strip(wall.use(trim), 0, length, spring - 0.15, 0.16, 0.15);
  });
  out.use(zinc).lathe(
    x,
    spring - 0.02,
    z,
    [
      [1.51, 0],
      [1.39, 0.18],
      [0.87, 0.55],
      [0.52, 1.19],
      [0.1, 1.71],
      [0, 1.76],
    ],
    6,
  );
  out.use(iron).box(x, spring + 1.7, z, 0.055, 0.36, 0.055);
}

export const lemarchandMansion = streetLandmark(survey, (out) => {
  const { ring, ground: base, top } = survey;
  const stoneTop = base + 4.07;
  const parapet = 0.24;
  sides(out, ring, (wall, length, edge, a, b) => {
    const door = edge === 54;
    const direction = facing(a, b);
    const front = direction === 'n' && Math.min(a[1], b[1]) < 648;
    const courtyard = edge >= 44 && edge <= 70;
    const present = direction === 'w' || front || courtyard;
    const basement = [];
    const upper = [];
    if (length >= 2.18 && wall.lod < 2 && present) {
      const bays = Math.max(1, Math.round(length / 2.7));
      const step = length / bays;
      for (let i = 0; i < bays; i++) {
        const x = (i + 0.5) * step;
        const entrance = door && i === Math.floor(bays / 2);
        basement.push(
          aperture(
            x,
            base + (entrance ? 0.38 : 1.19),
            entrance ? 2.27 : Math.min(1.16, step * 0.6),
            entrance ? 3.35 : 1.82,
            {
              head: entrance ? 'segment' : undefined,
              frame: wood,
              fill: entrance ? 'doors' : 'fixed',
              panes: [1, 2],
              glass,
              depth: 0.29,
            },
          ),
        );
        if (front && [36, 40, 72, 78].includes(edge)) {
          const left = x - 0.65;
          const right = x + 0.65;
          wall.use(canvas).face([
            [left, base + 2.57, 0.78],
            [right, base + 2.57, 0.78],
            [right, base + 3.22, 0.03],
            [left, base + 3.22, 0.03],
          ]);
          strip(wall.at(0, 0, 0.78).use(canvas), left, right, base + 2.42, 0.18, 0.025);
        }
        for (const row of [0, 1, 2]) {
          const y = base + 4.74 + row * 3.29;
          const width = door ? Math.min(1.29, step * 0.7) : Math.min(1.17, step * 0.64);
          upper.push(aperture(x, y, width, door ? 2.57 : 2.17, { frame: wood, panes: [1, 2], glass }));
          strip(wall.use(trim), x - width * 0.62, x + width * 0.62, y - 0.12, 0.13, 0.14);
          if (front && [38, 75].includes(edge)) balcony(wall, x, Math.min(step - 0.24, 2.24), y - 0.17);
        }
      }
    }
    wall.use(stone).wall(0, length, base - 0.38, stoneTop, basement);
    wall.use(brick).wall(0, length, stoneTop, top - parapet, upper);
    if (wall.lod < 2 && present) {
      strip(wall.use(trim), 0, length, stoneTop - 0.13, 0.24, 0.18);
      cornice(wall, length, top - 1.03, trim, { tall: 0.68, deep: 0.39, brackets: 0.73 });
    }
    if (door) {
      const centre = length / 2;
      stonePediment(wall, length, top - 0.18);
      wall.use(trim).box(centre, base + 3.86, 0.67, length - 0.4, 0.44, 1.34, ['back']);
      label(wall, centre, base + 4.03, 1.365, length - 0.75, 0.41, 'LeMARCHAND MANSION', { ink: [63, 56, 49] });
      if (wall.lod < 2)
        for (const x of [0.24, length * 0.34, length * 0.66, length - 0.24]) {
          strip(wall.use(trim), x - 0.12, x + 0.12, base + 8.03, 5.83, 0.21);
        }
    }
  });
  roof(out.use(brick), ring, top - parapet, { parapet: out.lod < 2 ? parapet : 0, coping: trim });
  courtyardTurret(out, -1982.89, 655.74, top);
  courtyardTurret(out, -1970.85, 655.8, top);
  for (const [x, z] of [
    [-1999.2, 649.4],
    [-1986.6, 650.0],
    [-1966.3, 649.6],
    [-1956.6, 650.1],
  ])
    out.use(brick).box(x, top - 0.21, z, 1.13, 1.17, 0.86);
});
