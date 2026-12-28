// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip, windowHead } from './street-kit.ts';

const survey = {
  id: 217241,
  name: 'Walterdale Playhouse',
  key: 'walterdale-playhouse',
  at: [-331.4, 2794.8],
  ground: 71.3,
  top: 94.99,
  ring: [
    [-322.13, 2807.35],
    [-321.96, 2782.14],
    [-340.64, 2782.44],
    [-340.85, 2807.46],
  ],
};

const brick = finish('brick.old', [164, 87, 57], 0.41);
const ashlar = finish('stone.ashlar', [184, 169, 143], 0.31);
const trim = finish('stone.limestone', [214, 199, 170], 0.27);
const red = finish('wood.varnished', [114, 52, 42], 0.27);
const black = finish('steel.painted', [44, 39, 33]);
const tin = finish('panel.metal', [193, 187, 167], 0.27);
const glazing = { tint: [139, 148, 137], mirror: 0.17 };
const { ground: base, ring } = survey;
const towerCentre = [-326.9, 2800.7];
const tower = [
  [-328.96, 2798.53],
  [-329.05, 2802.75],
  [-324.88, 2802.83],
  [-324.8, 2798.55],
];

export const walterdalePlayhouse = streetLandmark(survey, (out) => {
  const corniceTop = base + 9.17;
  sides(out, ring, (wall, length, i) => {
    const openings = [];
    if (i === 3) {
      for (const centre of [3.3, 7.58, 11.85]) {
        const y = base + 0.13;
        const w = 3.21;
        openings.push(
          aperture(centre, y, w, 4.32, { fill: 'doors', head: 'arch', frame: red, glass: glazing, depth: 0.26 }),
        );
        const archBase = y + 4.32 - w * 0.5;
        windowHead(wall, ashlar, centre, archBase, w * 0.5, w * 0.5, 0.31);
        for (const side of [-1, 1]) {
          strip(
            wall.use(ashlar),
            centre + side * (w * 0.5 + 0.16) - 0.16,
            centre + side * (w * 0.5 + 0.16) + 0.16,
            y,
            archBase - y + 0.08,
            0.15,
          );
        }
        if (out.lod < 2) {
          wall.use(red).box(centre, y + 0.04, -0.05, w - 0.2, 1.66, 0.13);
          for (const side of [-1, 1]) {
            const a = centre + side * 0.09;
            const b = centre + side * (w / 2 - 0.14);
            for (const [lo, hi] of [
              [0.16, 1.34],
              [1.34, 0.16],
            ]) {
              const brace = [
                [a, y + lo, 0.036],
                [b, y + hi, 0.036],
                [b, y + hi + 0.07, 0.036],
                [a, y + lo + 0.07, 0.036],
              ];
              if (side < 0) brace.reverse();
              wall.use(black).face(brace);
            }
          }
        }
      }
      openings.push(aperture(15.98, base + 0.11, 0.99, 2.67, { fill: 'doors', frame: red, glass: glazing }));
      for (const x of [2.03, 5.57, 8.39, 11.22, 16.0]) {
        openings.push(aperture(x, base + 5.64, 0.94, 1.68, { frame: red, glass: glazing, panes: [1, 2] }));
        strip(wall.use(trim), x - 0.61, x + 0.61, base + 5.52, 0.13, 0.17);
      }
      label(wall, 3.31, base + 4.86, 0.18, 4.7, 0.33, 'WALTERDALE THEATRE', { board: [119, 58, 44] });
      const centre = length / 2;
      const crest = [
        [centre - 4.5, corniceTop, 0.036],
        [centre + 4.5, corniceTop, 0.036],
        [centre + 4.5, corniceTop + 0.44, 0.036],
        [centre, corniceTop + 1.43, 0.036],
        [centre - 4.5, corniceTop + 0.44, 0.036],
      ];
      wall.use(brick).face(crest);
      wall.use(brick).face([...crest].reverse());
      for (const side of [-1, 1]) {
        const coping = [
          [centre, corniceTop + 1.34, 0.065],
          [centre + side * 4.53, corniceTop + 0.39, 0.065],
          [centre + side * 4.53, corniceTop + 0.55, 0.065],
          [centre, corniceTop + 1.5, 0.065],
        ];
        if (side < 0) coping.reverse();
        wall.use(trim).face(coping);
      }
      label(wall, centre, corniceTop + 0.8, 0.07, 4.3, 0.36, 'FIRE HALL');
      label(wall, centre, corniceTop + 0.29, 0.07, 1.86, 0.25, 'No. 1');
    } else if (i < 3) {
      const count = i === 1 ? 4 : 5;
      for (let j = 0; j < count; j++) {
        const x = (length * (j + 0.5)) / count;
        openings.push(aperture(x, base + 5.44, 0.92, 1.79, { frame: red, glass: glazing }));
      }
    }
    wall.use(brick).wall(0, length, base - 0.36, corniceTop, openings);
    cornice(wall, length, corniceTop - 0.81, trim, { tall: 0.54, deep: 0.53, brackets: 1.55 });
    if (out.lod < 2)
      for (let y = base + 0.15; y < corniceTop - 0.9; y += 0.73) {
        strip(wall.use(ashlar), 0, 0.41, y, 0.4, 0.15);
        strip(wall.use(ashlar), length - 0.41, length, y, 0.4, 0.15);
      }
  });
  roof(out.use(brick), ring, corniceTop - 0.18, { parapet: 0.18, coping: trim });
  const shaftTop = base + 15.37;
  sides(out, tower, (wall, length) => {
    const upper = [aperture(length / 2, base + 10.05, 0.77, 1.98, { frame: red, glass: glazing, panes: [2, 3] })];
    wall.use(brick).wall(0, length, corniceTop - 0.46, shaftTop, upper);
    cornice(wall, length, shaftTop - 0.53, trim, { tall: 0.5, deep: 0.45 });
  });
  const lantern = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * (i + 0.5);
    return [towerCentre[0] + 1.94 * Math.cos(a), towerCentre[1] + 1.94 * Math.sin(a)];
  });
  sides(out, lantern, (wall, length) => {
    wall
      .use(brick)
      .wall(0, length, shaftTop, base + 18.18, [
        aperture(length / 2, shaftTop + 0.45, 0.82, 1.71, { head: 'arch', frame: red, glass: glazing, depth: 0.27 }),
      ]);
    strip(wall.use(trim), 0, length, base + 18.0, 0.28, 0.16);
  });
  out.use(tin).lathe(
    towerCentre[0],
    base + 18.25,
    towerCentre[1],
    [
      [1.98, 0],
      [1.72, 0.24],
      [1.48, 0.56],
      [1.18, 1.23],
      [0.69, 1.67],
      [0.32, 1.86],
      [0.0, 1.89],
    ],
    8,
  );
  out.use(black).box(towerCentre[0], base + 20.14, towerCentre[1], 0.063, 3.45, 0.063);
  out.flag(towerCentre[0], base + 23.34, towerCentre[1], 1.52, 0.79, 'canada');
});
