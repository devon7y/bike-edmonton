// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217198,
  name: 'Strathcona Public Library',
  key: 'strathcona-library',
  at: [-380.6, 2739.8],
  ground: 71.1,
  top: 83.35,
  ring: [
    [-382.5, 2730.68],
    [-398.94, 2730.87],
    [-398.9, 2734.4],
    [-401.97, 2734.44],
    [-401.86, 2743.1],
    [-398.55, 2743.06],
    [-398.5, 2746.99],
    [-382.63, 2746.8],
    [-382.58, 2751.76],
    [-379.87, 2751.73],
    [-379.86, 2753.03],
    [-377.7, 2752.25],
    [-375.71, 2751.12],
    [-373.91, 2749.68],
    [-372.38, 2747.98],
    [-371.15, 2746.04],
    [-370.24, 2743.94],
    [-369.68, 2741.71],
    [-369.5, 2739.42],
    [-369.7, 2737.13],
    [-370.26, 2734.91],
    [-371.17, 2732.81],
    [-372.41, 2730.87],
    [-373.96, 2729.18],
    [-375.75, 2727.75],
    [-377.76, 2726.64],
    [-377.69, 2728.24],
    [-382.63, 2728.44],
  ],
};
const original = [
  [-377.69, 2728.24],
  [-382.63, 2728.44],
  [-382.5, 2730.68],
  [-398.94, 2730.87],
  [-398.9, 2734.4],
  [-401.97, 2734.44],
  [-401.86, 2743.1],
  [-398.55, 2743.06],
  [-398.5, 2746.99],
  [-382.63, 2746.8],
  [-380.17, 2745.95],
  [-376.25, 2734.97],
];

const brick = finish('brick.face', [150, 77, 63]);
const stone = finish('stone.limestone', [195, 182, 157]);
const base = finish('stone.ashlar', [157, 146, 124]);
const frame = finish('wood.painted', [105, 104, 87]);
const glass = { tint: [125, 148, 156], mirror: 0.18, room: 'library' };

export const strathconaLibrary = streetLandmark(survey, (out) => {
  const split = 79.15;
  sides(out, survey.ring, (wall, length, i) => {
    const curved = i >= 8 && i <= 25;
    const display = [];
    if (curved && length > 1.65 && i % 2 === 0) {
      for (const y of [72.68, 75.54])
        display.push(aperture(length * 0.49, y, 0.9, 1.94, { frame, glass, panes: [2, 2] }));
    } else if (!curved && length > 3.1) {
      const bays = Math.max(1, Math.round(length / 3.42));
      for (let j = 0; j < bays; j++) {
        const x = ((j + 0.5) * length) / bays;
        const door = i === 6 && j === 1;
        display.push(
          aperture(x, door ? 71.38 : 72.55, door ? 1.52 : 1.16, door ? 3.06 : 1.92, {
            head: door ? 'arch' : 'flat',
            fill: door ? 'doors' : 'sash',
            frame,
            glass,
          }),
        );
        display.push(aperture(x, 75.56, 1.12, 2.12, { head: 'segment', frame, glass }));
      }
    }
    wall.use(brick).wall(0, length, 70.78, split, display);
    strip(wall.use(base), 0, length, 70.77, 0.74, 0.13);
    strip(wall.use(stone), 0, length, 74.89, 0.19, 0.13);
    cornice(wall, length, 78.72, stone, { tall: 0.45, deep: 0.24 });
  });
  roof(out.use(brick), survey.ring, 79.04, { parapet: 0.13, coping: stone });
  sides(out, original, (wall, length) => {
    const apertures =
      length > 5
        ? [
            aperture(length * 0.32, 80.02, 1.1, 2.33, { frame, glass }),
            aperture(length * 0.65, 80.02, 1.1, 2.33, { frame, glass }),
          ]
        : [];
    wall.use(brick).wall(0, length, 79.05, 83.12, apertures);
    cornice(wall, length, 82.94, stone, { tall: 0.18, deep: 0.25 });
  });
  roof(out.use(brick), original, 83.12, { parapet: 0.21, coping: stone });
  const main = out.at(-390.67, 0, 2747.05);
  if (out.lod < 2)
    label(main, 0, 74.93, 0.18, 12.1, 0.43, 'STRATHCONA PUBLIC LIBRARY', { ink: [225, 214, 191], letters: 'roman' });
});
