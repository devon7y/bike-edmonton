// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, shopGlass, streetLandmark, strip, windowHead } from './street-kit.ts';

const survey = {
  id: 217236,
  name: 'Old Dominion Hotel',
  key: 'dominion-hotel',
  at: [-311.8, 2907.9],
  ground: 71.8,
  top: 84.45,
  ring: [
    [-316.68, 2916.52],
    [-313.76, 2916.49],
    [-313.75, 2918.16],
    [-309.95, 2918.12],
    [-309.96, 2916.65],
    [-306.35, 2916.62],
    [-306.7, 2880.35],
    [-317.01, 2880.44],
  ],
};

const brick = finish('brick.old', [154, 82, 52], 0.43);
const green = finish('wood.painted', [61, 89, 65], 0.36);
const leaf = finish('wood.painted', [124, 151, 81], 0.3);
const cream = finish('wood.painted', [212, 195, 153], 0.29);
const shadow = finish('wood.varnished', [76, 56, 41]);
const band = finish('paint.gloss', [52, 69, 54], 0.29);
const { ring, top, ground: base } = survey;
const frontageNames = { 2: 'WOODRACK CAFE', 4: "YELO'D ICE CREAM" };

function veranda(out) {
  const wall = out.at(-316.68, 0, 2918.1);
  const width = 10.33;
  const balcony = base + 4.42;
  const awning = base + 8.29;
  const near = wall.lod < 2;
  wall.use(green).box(width / 2, balcony - 0.22, 0.17, width, 0.41, 1.79);
  wall.use(green).box(width / 2, awning, 0.12, width, 0.33, 1.76);
  for (const x of [0.16, 2.92, 6.72, 10.18]) {
    wall.use(green).box(x, base - 0.2, 0.91, 0.18, awning - base + 0.59, 0.21, ['back']);
    for (const height of [base + 0.35, base + 2.62, balcony - 0.38, awning - 0.18])
      wall.use(cream).box(x, height, 0.91, 0.28, 0.12, 0.29, ['back']);
  }
  const rail = wall.at(0, 0, 0.95);
  for (const y of [balcony + 0.03, balcony + 1.02]) strip(rail.use(cream), 0.13, width - 0.13, y, 0.12, 0.1);
  if (near) {
    for (let x = 0.33; x < width - 0.21; x += 0.177) {
      const y = balcony + 0.13;
      const post = rail.use(cream);
      post.face([
        [x - 0.072, y, 0.054],
        [x + 0.072, y, 0.054],
        [x + 0.028, y + 0.42, 0.054],
        [x + 0.069, y + 0.92, 0.054],
        [x - 0.069, y + 0.92, 0.054],
        [x - 0.028, y + 0.42, 0.054],
      ]);
    }
    for (const [from, to] of [
      [0.34, 2.73],
      [3.16, 6.48],
      [6.96, 10.04],
    ]) {
      const fascia = rail.use(leaf);
      strip(fascia, from, to, base + 3.69, 0.27, 0.15);
      for (let x = from + 0.17; x < to - 0.06; x += 0.24) {
        const y = base + 3.47;
        fascia.face([
          [x - 0.09, y + 0.23, 0.08],
          [x, y, 0.08],
          [x + 0.09, y + 0.23, 0.08],
        ]);
      }
    }
  } else strip(rail.use(leaf), 0.13, width - 0.13, balcony + 0.44, 0.23, 0.08);
  label(rail, width * 0.5, awning + 0.22, 0.078, width - 0.8, 0.53, 'DOMINION HOTEL BUILDING', {
    board: [62, 82, 57],
    ink: [227, 215, 175],
    letters: 'roman',
  });
}

export const oldDominionHotel = streetLandmark(survey, (out) => {
  sides(out, ring, (wall, length, i) => {
    const openings = [];
    if (i === 0 || i === 2 || i === 4) {
      const name = frontageNames[i];
      const centre = length / 2;
      const width = Math.min(2.39, length - 0.51);
      const y = base + 0.2;
      const height = 2.91;
      openings.push(
        aperture(centre, y, width, height, {
          frame: green,
          head: 'segment',
          fill: 'doors',
          glass: shopGlass,
          depth: 0.25,
        }),
      );
      windowHead(wall, cream, centre, y + height - 0.41, width / 2, 0.42, 0.085);
      for (const y of [base + 4.93, base + 8.64])
        openings.push(aperture(centre, y, Math.min(1.44, width), 2.24, { frame: green, fill: 'sash', panes: [1, 2] }));
      const projecting = i === 2 ? 0.2 : 0.16;
      strip(wall.use(band), 0.22, length - 0.22, base + 3.16, 0.47, projecting);
      if (name) label(wall, centre, base + 3.42, projecting + 0.025, length - 0.49, 0.34, name);
    } else if (i === 5 || i === 6) {
      const step = i === 5 ? 4.45 : 3.14;
      for (let x = 1.67; x < length - 0.86; x += step) {
        for (const y of [base + 4.94, base + 8.61])
          openings.push(aperture(x, y, 1.15, 2.15, { frame: shadow, head: 'segment', panes: [1, 2] }));
      }
    }
    wall.use(brick).wall(0, length, base - 0.39, top - 0.27, openings, { thick: 0.25 });
    if (i !== 7) cornice(wall, length, top - 0.87, cream, { tall: 0.48, deep: 0.26 });
  });
  roof(out.use(brick), ring, top - 0.27, { parapet: 0.27, coping: green });
  veranda(out);
});
