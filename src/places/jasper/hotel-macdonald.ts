// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241292,
  name: 'Fairmont Hotel Macdonald',
  key: 'hotel-macdonald',
  at: [96.4, 455.9],
  ground: 65.8,
  top: 112.8,
  ring: [
    [120.18, 426.93],
    [90.51, 430.31],
    [88.58, 432.94],
    [88.6, 434.53],
    [86.67, 434.73],
    [87.27, 438.94],
    [83.09, 439.7],
    [71.94, 453.05],
    [72.45, 457.28],
    [68.32, 457.69],
    [71.77, 487.51],
    [77.34, 491.67],
    [83.88, 490.88],
    [87.95, 485.77],
    [87.35, 479.68],
    [88.67, 479.59],
    [97.15, 468.62],
    [98.28, 469.34],
    [100.33, 468.2],
    [102.2, 466.59],
    [103.59, 464.65],
    [104.48, 462.9],
    [104.77, 460.61],
    [104.41, 457.54],
    [138.73, 454.11],
    [135.72, 429.06],
    [134.32, 419.86],
    [119.53, 421.7],
  ],
};
const wings = [
  [
    [85.39, 466.09],
    [85.95, 470.01],
    [96.84, 456.17],
    [93.93, 453.78],
    [98.2, 448.57],
    [87.51, 440.57],
    [74.37, 457.1],
  ],
  [
    [93.93, 453.78],
    [98.23, 457.34],
    [102.32, 452.07],
    [98.2, 448.57],
  ],
  [
    [83.88, 490.88],
    [87.95, 485.77],
    [87.35, 479.68],
    [81.12, 475.46],
    [75.9, 476.03],
    [71.06, 481.39],
    [71.77, 487.51],
    [77.34, 491.67],
  ],
  [
    [138.73, 454.11],
    [135.72, 429.06],
    [120.07, 431.01],
    [123.03, 455.72],
  ],
  [
    [110.84, 439.96],
    [117.17, 439.19],
    [116.32, 431.53],
    [109.96, 432.26],
  ],
  [
    [86.67, 434.73],
    [87.51, 440.57],
    [98.2, 448.57],
    [101.58, 451.38],
    [103.74, 448.86],
    [121.91, 446.59],
    [120.07, 431.01],
    [116.32, 431.53],
    [117.17, 439.19],
    [110.84, 439.96],
    [109.96, 432.26],
  ],
  [
    [75.9, 476.03],
    [81.12, 475.46],
    [87.35, 479.68],
    [85.39, 466.09],
    [74.37, 457.1],
    [68.32, 457.69],
    [71.06, 481.39],
  ],
];
const heights = [103.9, 103.9, 99.95, 101.6, 101.1, 99.47, 97.86];

const sand = finish('stone.ashlar', [179, 164, 132]);
const pale = finish('stone.limestone', [202, 186, 151]);
const slate = finish('roof.slate', [89, 98, 98]);
const copper = finish('copper.green', [72, 105, 89]);
const frame = finish('wood.painted', [98, 94, 82]);
const glass = { tint: [139, 156, 157], mirror: 0.19, room: 'hotel' };

function blockWalls(out, ring, low, top, step, arcade = false) {
  sides(out, ring, (wall, length) => {
    const holes = [];
    if (length > 2.3)
      for (let y = low + 1.15; y < top - 2.25; y += step)
        for (let x = 1.05; x < length - 0.74; x += 2.32) {
          const arched = arcade && length > 14 && y < low + step;
          if (arched) holes.push(aperture(x, y, 1.31, 2.61, { fill: 'sash', head: 'arch', glass, frame }));
          else if (wall.lod < 2) pane(wall, x - 0.51, x + 0.51, y, y + 1.7, 0.035, { frame, glass, m: 2 });
          if (wall.lod === 0) strip(wall.use(pale), x - 0.65, x + 0.65, y - 0.11, 0.11, 0.12);
        }
    wall.use(sand).wall(0, length, low, top, holes);
    if (length > 2.3) cornice(wall, length, top - 0.54, pale, { tall: 0.55, deep: 0.26, brackets: arcade ? 0.67 : 0 });
  });
}

export const hotelMacdonald = streetLandmark(survey, (out) => {
  blockWalls(out, survey.ring, 65.48, 81.48, 3.49, true);
  roof(out.use(sand), survey.ring, 81.21, { parapet: 0.29, coping: pale });
  wings.forEach((ring, i) => {
    const y = heights[i];
    blockWalls(out, ring, 81.25, y, 3.13);
    roof(out.use(sand), ring, y - 0.17, { parapet: 0.23, coping: pale });
  });
  for (const [x, z, y, w, d, rise, turn] of [
    [102.9, 442.2, 100.3, 33.7, 16.7, 8.0, -0.12],
    [85.0, 453.8, 102.4, 24.5, 16.1, 8.4, -0.85],
    [77.1, 471.7, 99.5, 23.0, 12.4, 7.7, Math.PI * 0.46],
    [126.54, 441.72, 101.5, 21.9, 15.1, 7.2, Math.PI * 0.46],
  ])
    out.at(x, 0, z, turn).use(slate).roof('hip', w, d, y, rise, { over: 0.37 });
  for (const [x, z, y, s] of [
    [84.0, 449.06, 105.21, 5.2],
    [97.93, 452.64, 104.48, 4.56],
    [113.37, 435.7, 100.9, 4.13],
    [80.41, 485.4, 101.4, 5.14],
  ])
    out.use(copper).lathe(
      x,
      y,
      z,
      [
        [s, 0],
        [s * 0.84, 0.71],
        [0.15, 6.89],
        [0.13, 7.33],
        [0, 7.49],
      ],
      out.lod === 0 ? 8 : 6,
    );
  const entry = out.at(103.55, 0, 428.26, Math.PI - 0.113);
  entry.use(pale).box(0, 69.33, 0.91, 18.61, 0.61, 3.22);
  for (const x of [-7.4, -3.6, 3.6, 7.4]) entry.use(pale).column(x, 65.8, 2.4, 3.48, 0.31, 'ionic', false);
  if (out.lod < 2) label(entry, 0, 69.66, 2.54, 15.1, 0.56, 'HOTEL MACDONALD', { ink: [77, 65, 48], letters: 'roman' });
});
