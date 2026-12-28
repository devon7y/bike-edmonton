// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241278,
  name: 'McLeod Building',
  key: 'mcleod-building',
  at: [-3.8, 270.5],
  ground: 66.43,
  top: 106.25,
  ring: [
    [14.07, 249.59],
    [-17.46, 252.97],
    [-15.52, 270.85],
    [-14.13, 270.7],
    [-13.81, 273.65],
    [-1.69, 272.34],
    [0.0, 287.84],
    [18.0, 285.91],
  ],
};

const terraCotta = finish('brick.face', [173, 149, 125], 0.34);
const glazedTile = finish('stone.ashlar', [205, 181, 151], 0.28);
const darkBronze = finish('steel.painted', [57, 49, 41]);
const glass = { room: 'office', tint: [165, 171, 167], mirror: 0.2 };
const { ground: base, top } = survey;
const levels = [9.1, 13.3, 17.48, 21.67, 25.87, 30.08, 34.53].map((rise) => ({
  y: base + rise,
  h: 2.23,
  panes: [1, 2],
  glass,
}));

const street = (bays) => ({
  bays,
  margin: 0.47,
  width: 1.44,
  levels,
  frame: darkBronze,
  trim: glazedTile,
  bands: [base + 7.91, base + 8.23, top - 6.33],
  cornice: { tall: 1.28, deep: 0.84, brackets: 0.47 },
  details(wall, length, holes) {
    const spacing = length / bays;
    for (let i = 0; i < bays; i++) {
      const x = spacing * (i + 0.5);
      holes.push(
        aperture(x, base + 0.25, spacing - 0.58, 3.59, {
          frame: darkBronze,
          fill: 'fixed',
          panes: [2, 2],
          glass: shopGlass,
        }),
      );
      holes.push(aperture(x, base + 4.72, spacing - 0.88, 2.11, { frame: darkBronze, panes: [2, 1] }));
      if (wall.lod < 2) strip(wall.use(glazedTile), i * spacing, i * spacing + 0.24, base, 7.9, 0.3);
    }
    strip(wall.use(glazedTile), 0, length, base + 3.89, 0.52, 0.29);
    label(wall, length / 2, base + 4.16, 0.31, 5.5, 0.34, 'McLEOD BUILDING', { ink: [77, 60, 44] });
  },
});

export const mcleodBuilding = masonry(survey, {
  material: terraCotta,
  coping: glazedTile,
  parapet: 0.39,
  edges: { 0: street(10), 7: street(12) },
});
