// @ts-nocheck
import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 232455,
  name: 'Royal Alberta Museum',
  key: 'royal-alberta-museum',
  at: [97.0, -302.7],
  ground: 64.15,
  top: 85.07,
  ring: [
    [91.67, -265.5],
    [98.57, -236.24],
    [128.89, -243.74],
    [128.78, -259.6],
    [148.74, -264.46],
    [150.97, -255.77],
    [186.55, -264.83],
    [184.12, -274.37],
    [193.92, -276.95],
    [191.27, -287.81],
    [189.82, -287.52],
    [179.53, -327.99],
    [196.04, -332.06],
    [191.92, -348.57],
    [193.67, -348.94],
    [185.99, -379.27],
    [165.68, -373.99],
    [164.76, -377.89],
    [122.64, -366.72],
    [123.76, -362.16],
    [52.23, -344.45],
    [57.52, -323.02],
    [42.37, -319.18],
    [41.17, -319.46],
    [40.93, -318.61],
    [45.57, -315.88],
    [47.14, -314.47],
    [48.98, -312.42],
    [50.12, -310.66],
    [51.46, -307.76],
    [52.3, -304.55],
    [52.38, -299.92],
    [52.94, -299.92],
    [52.98, -301.15],
    [53.64, -301.21],
    [54.66, -298.16],
    [55.38, -296.64],
    [56.21, -295.26],
    [58.23, -293.0],
    [58.56, -293.4],
    [57.83, -294.33],
    [59.63, -295.51],
    [60.57, -294.19],
    [62.03, -292.82],
    [64.0, -291.71],
    [66.66, -290.77],
    [68.89, -290.32],
    [71.07, -290.16],
    [73.31, -290.28],
    [75.51, -290.67],
    [78.79, -291.86],
    [80.88, -292.97],
    [82.26, -294.08],
    [83.56, -295.68],
    [84.76, -292.43],
    [107.48, -292.85],
    [108.39, -269.65],
  ],
};
const north = [
  [165.68, -373.99],
  [164.76, -377.89],
  [122.64, -366.72],
  [123.76, -362.16],
  [80.51, -348.0],
  [77.81, -350.78],
  [52.23, -344.45],
  [57.52, -323.02],
  [63.56, -315.37],
  [87.65, -318.8],
  [90.35, -330.14],
  [96.07, -331.95],
  [111.23, -330.45],
  [118.86, -332.86],
  [126.39, -328.95],
  [191.92, -348.57],
  [193.67, -348.94],
  [184.69, -376.76],
];
const middle = [
  [148.74, -264.46],
  [150.97, -255.77],
  [186.55, -264.83],
  [184.12, -274.37],
  [193.92, -276.95],
  [191.27, -287.81],
  [189.82, -287.52],
  [179.53, -327.99],
  [175.87, -338.31],
  [191.92, -348.57],
  [193.67, -348.94],
  [185.99, -379.27],
  [165.68, -373.99],
  [164.76, -377.89],
  [122.64, -366.72],
  [123.76, -362.16],
  [52.23, -344.45],
  [57.52, -323.02],
  [59.75, -314.17],
  [78.11, -315.78],
  [83.56, -295.68],
  [84.76, -292.43],
  [107.48, -292.85],
  [108.39, -269.65],
  [91.67, -265.5],
  [98.57, -236.24],
  [128.89, -243.74],
  [128.78, -259.6],
];

const limestone = finish('panel.stone', [189, 183, 166], 0.21);
const lighter = finish('panel.stone', [207, 204, 190], 0.17);
const metal = finish('panel.metal', [145, 159, 159], 0.19);
const frame = finish('steel.painted', [87, 105, 107], 0.15);
const glassSkin = finish('paint.gloss', [100, 140, 145], 0.11);
const glass = { tint: [131, 171, 174], mirror: 0.31, room: 'lobby' };

function stoneScreen(wall, length, from, to, look) {
  wall.use(look).wall(0, length, from, to, []);
  if (wall.lod > 0 || length < 4) return;
  for (let x = 2.45; x < length - 0.1; x += 2.45)
    wall.use(limestone).box(x, from, 0.013, 0.026, to - from, 0.026, ['back']);
  for (let y = from + 1.93; y < to - 0.08; y += 1.93) strip(wall.use(limestone), 0, length, y, 0.025, 0.035);
}

const museum = streetLandmark(survey, (out) => {
  const start = 63.72,
    podium = 76.31;
  sides(out, survey.ring, (wall, length, i, a, b) => {
    const z = (a[1] + b[1]) * 0.5;
    const x = (a[0] + b[0]) * 0.5;
    const direction = facing(a, b);
    const entrance = (direction === 's' && z > -285 && x < 131) || (direction === 'w' && z > -319 && x < 80);
    if (entrance && length > 2.6) {
      if (wall.lod < 2) {
        pane(wall, 0, length, 64.11, 70.38, 0, { n: Math.max(1, Math.round(length / 2.45)), m: 3, frame, glass });
        pane(wall, 0, length, 70.56, 75.85, 0, { n: Math.max(1, Math.round(length / 2.45)), m: 3, frame, glass });
      } else wall.use(glassSkin).wall(0, length, 64.11, podium, []);
      strip(wall.use(metal), 0, length, 70.36, 0.18, 0.16);
    } else stoneScreen(wall, length, start, podium, limestone);
  });
  roof(out.use(limestone), survey.ring, podium - 0.14, { parapet: 0.18, coping: metal });
  for (const [wing, low, top] of [
    [middle, 75.96, 81.89],
    [north, 81.54, 85.07],
  ]) {
    sides(out, wing, (wall, length, i, a, b) => {
      if (facing(a, b) === 's' && length > 14) {
        stoneScreen(wall.at(0, 0, 0.71), length, low, top, lighter);
        if (out.lod < 2 && low < 80 && length > 35)
          label(wall, length * 0.27, low + 1.4, 0.77, Math.min(17.7, length * 0.44), 0.77, 'ROYAL ALBERTA MUSEUM', {
            letters: 'grotesk.wide',
            ink: [51, 48, 44],
          });
      } else stoneScreen(wall, length, low, top, limestone);
    });
    roof(out.use(limestone), wing, top - 0.17, { parapet: 0.19 });
  }
});
export const royalAlbertaMuseum = { ...museum, replaces: [...museum.replaces, 232454] };
