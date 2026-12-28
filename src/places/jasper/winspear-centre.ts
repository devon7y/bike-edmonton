// @ts-nocheck

import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241235,
  name: 'Francis Winspear Centre for Music',
  key: 'winspear-centre',
  at: [229.1, 23.2],
  ground: 63.48,
  top: 93.63,
  ring: [
    [174.35, 81.75],
    [185.82, 77.16],
    [184.97, 75.53],
    [191.92, 74.82],
    [192.27, 75.68],
    [215.56, 66.36],
    [214.98, 64.91],
    [218.11, 63.65],
    [218.62, 64.92],
    [247.34, 53.43],
    [246.32, 49.42],
    [248.52, 48.85],
    [248.68, 49.45],
    [265.5, 45.2],
    [262.89, 33.88],
    [264.21, 34.03],
    [264.51, 33.69],
    [264.64, 32.43],
    [265.94, 32.2],
    [270.31, 28.28],
    [272.77, 26.81],
    [278.36, 24.46],
    [284.27, 23.16],
    [287.96, 23.05],
    [291.37, 23.45],
    [291.93, 23.21],
    [292.06, 22.41],
    [277.13, -38.76],
    [276.71, -39.59],
    [276.09, -40.25],
    [275.35, -40.53],
    [274.64, -40.51],
    [266.57, -38.38],
    [265.85, -37.85],
    [265.34, -36.49],
    [264.96, -35.98],
    [264.0, -35.56],
    [256.52, -33.52],
    [255.02, -39.07],
    [245.79, -36.72],
    [246.13, -35.46],
    [215.98, -27.98],
    [221.06, -9.94],
    [229.65, -12.06],
    [230.21, -10.58],
    [228.94, -10.33],
    [233.6, 9.06],
    [185.7, 27.1],
    [185.5, 26.06],
    [167.43, 27.95],
    [167.6, 29.54],
    [164.78, 29.86],
    [166.05, 41.11],
    [157.23, 42.11],
    [158.24, 51.09],
    [156.39, 51.31],
    [157.91, 64.7],
    [151.83, 65.39],
    [154.11, 85.55],
    [172.36, 83.48],
    [171.4, 75.16],
    [171.72, 75.17],
  ],
};

const tiers = [
  {
    ring: [
      [174.35, 81.75],
      [185.82, 77.16],
      [184.97, 75.53],
      [191.92, 74.82],
      [192.27, 75.68],
      [215.56, 66.36],
      [214.98, 64.91],
      [218.11, 63.65],
      [218.62, 64.92],
      [247.34, 53.43],
      [246.32, 49.42],
      [248.52, 48.85],
      [248.68, 49.45],
      [265.5, 45.2],
      [262.89, 33.88],
      [264.21, 34.03],
      [264.51, 33.69],
      [264.64, 32.43],
      [265.94, 32.2],
      [270.31, 28.28],
      [272.77, 26.81],
      [278.36, 24.46],
      [284.27, 23.16],
      [287.96, 23.05],
      [291.37, 23.45],
      [291.93, 23.21],
      [292.06, 22.41],
      [277.13, -38.76],
      [276.71, -39.59],
      [276.09, -40.25],
      [275.35, -40.53],
      [274.64, -40.51],
      [266.57, -38.38],
      [265.85, -37.85],
      [265.34, -36.49],
      [264.96, -35.98],
      [264.0, -35.56],
      [256.52, -33.52],
      [255.02, -39.07],
      [245.79, -36.72],
      [246.13, -35.46],
      [215.98, -27.98],
      [221.06, -9.94],
      [229.65, -12.06],
      [230.21, -10.58],
      [228.94, -10.33],
      [233.6, 9.06],
      [185.7, 27.1],
      [185.5, 26.06],
      [167.43, 27.95],
      [167.6, 29.54],
      [164.78, 29.86],
      [166.05, 41.11],
      [157.23, 42.11],
      [158.24, 51.09],
      [156.39, 51.31],
      [157.91, 64.7],
      [151.83, 65.39],
      [154.11, 85.55],
      [172.36, 83.48],
      [171.4, 75.16],
      [171.72, 75.17],
    ],
    bottom: 63.48,
    top: 66.48,
  },
  {
    ring: [
      [185.7, 27.1],
      [185.5, 26.06],
      [182.41, 26.38],
      [180.32, 27.22],
      [175.51, 27.11],
      [167.43, 27.95],
      [167.6, 29.54],
      [164.78, 29.86],
      [166.05, 41.11],
      [160.93, 41.69],
      [157.42, 43.82],
      [158.24, 51.09],
      [156.39, 51.31],
      [157.91, 64.7],
      [155.62, 65.11],
      [159.9, 78.48],
      [166.58, 79.03],
      [171.61, 77.02],
      [171.4, 75.16],
      [171.72, 75.17],
      [174.35, 81.75],
      [185.82, 77.16],
      [184.97, 75.53],
      [187.8, 75.24],
      [188.49, 74.57],
      [191.92, 74.82],
      [192.27, 75.68],
      [215.56, 66.36],
      [214.98, 64.91],
      [218.11, 63.65],
      [218.62, 64.92],
      [247.34, 53.43],
      [246.32, 49.42],
      [248.52, 48.85],
      [248.68, 49.45],
      [265.5, 45.2],
      [262.89, 33.88],
      [264.21, 34.03],
      [264.51, 33.69],
      [264.64, 32.43],
      [265.94, 32.2],
      [261.09, 21.82],
      [262.58, 14.77],
      [256.26, -1.02],
      [252.54, -15.68],
      [236.2, -13.45],
      [229.65, -12.06],
      [230.21, -10.58],
      [228.94, -10.33],
      [233.6, 9.06],
    ],
    bottom: 66.48,
    top: 79.29,
  },
  {
    ring: [
      [178.46, 44.12],
      [178.83, 50.43],
      [183.66, 62.5],
      [188.12, 68.26],
      [190.72, 69.37],
      [230.46, 55.63],
      [235.28, 51.54],
      [239.18, 42.44],
      [244.01, 38.35],
      [239.55, 27.21],
      [230.45, 23.31],
      [224.88, 25.54],
      [215.97, 24.8],
      [180.13, 40.22],
    ],
    bottom: 79.29,
    top: 93.63,
  },
];

const stone = finish('panel.stone', [193, 183, 162], 0.22);
const pale = finish('stone.limestone', [223, 213, 187], 0.21);
const brick = finish('brick.face', [138, 90, 72], 0.28);
const frame = finish('steel.painted', [62, 86, 78], 0.18);
const glass = { tint: [111, 142, 140], mirror: 0.35, room: 'lobby' };
const { ground: base } = survey;
const lantern = [
  [173.45, 68.48],
  [171.5, 74.45],
  [177.34, 76.87],
  [179.47, 70.83],
];
const lobby = [
  [151.95, 65.27],
  [154.15, 85.44],
  [171.9, 83.31],
  [170.0, 63.54],
];

function hallGlass(wall, length, bottom, top, glassHeight) {
  const n = Math.max(1, Math.round(length / 1.42));
  if (length < 2 || wall.lod === 2) {
    wall.use(frame).wall(0, length, bottom, top, []);
    return;
  }
  pane(wall, 0.13, length - 0.13, bottom + 0.23, glassHeight, -0.04, { n, m: 3, frame, glass });
  strip(wall.use(stone), 0, length, bottom, 0.24, 0.16);
  strip(wall.use(frame), 0, length, glassHeight, top - glassHeight, 0.2);
  strip(wall.use(frame), 0, length, bottom + (glassHeight - bottom) * 0.46, 0.18, 0.12);
  for (let i = 0; i <= n; i++) {
    const x = Math.min(length - 0.04, Math.max(0.04, (i * length) / n));
    strip(wall.use(frame), x - 0.041, x + 0.041, bottom, glassHeight - bottom, 0.19);
  }
}
export const winspearCentre = streetLandmark(survey, (out) => {
  const [skirt, middle, auditorium] = tiers;
  sides(out, skirt.ring, (wall, length, i) => {
    if (i === 57 || i === 58) hallGlass(wall, length, base - 0.32, skirt.top + 0.05, skirt.top - 0.23);
    else wall.use(stone).wall(0, length, base - 0.56, skirt.top, []);
  });
  roof(out.use(stone), skirt.ring, skirt.top, { parapet: 0 });
  sides(out, middle.ring, (wall, length, i, a, b) => {
    const sun = facing(a, b) === 's' && length > 8;
    const y = middle.bottom;
    const y1 = middle.top;
    wall.use(sun ? brick : stone).wall(0, length, y, y1, []);
    if (sun && out.lod < 2) {
      for (const sill of [y + 1.24, y + 4.12, y + 7.35]) {
        pane(wall, 0.6, length - 0.6, sill, sill + 1.58, 0.045, { n: Math.round(length / 2.55), frame, glass });
        strip(wall.use(pale), 0, length, sill - 0.2, 0.18, 0.17);
      }
    }
  });
  roof(out.use(stone), middle.ring, middle.top, { parapet: 0 });
  sides(out, auditorium.ring, (wall, length) => {
    wall.use(pale).wall(0, length, auditorium.bottom, auditorium.top, []);
    if (out.lod < 2)
      for (const h of [auditorium.bottom + 4.2, auditorium.top - 1.23])
        strip(wall.use(stone), 0, length, h, 0.14, 0.13);
  });
  roof(out.use(pale), auditorium.ring, auditorium.top - 0.28, { parapet: 0.28 });
  const lobbyTop = middle.top - 0.9;
  sides(out, lobby, (wall, length, i) => {
    hallGlass(wall, length, skirt.top, lobbyTop, lobbyTop - 0.43);
    if (i === 0) {
      wall.use(frame).box(length / 2, base + 3.29, 1.13, length - 0.6, 0.34, 2.26, ['back']);
      label(wall, length / 2, base + 3.47, 2.29, length - 1.08, 0.45, 'WINSPEAR CENTRE', { letters: 'grotesk.wide' });
    }
  });
  roof(out.use(frame), lobby, lobbyTop - 0.2, { parapet: 0.2 });
  const lanternTop = auditorium.top + 1.25;
  sides(out, lantern, (wall, length) => {
    hallGlass(wall, length, skirt.top, lanternTop, lanternTop - 0.35);
    if (out.lod < 2)
      for (let y = skirt.top + 2.1; y < lanternTop - 1; y += 3.17) {
        strip(wall.use(frame), 0, length, y, 0.27, 0.18);
        wall.use(frame).face([
          [0, y, 0.045],
          [length, y + 1.8, 0.045],
          [length, y + 2.0, 0.045],
          [0, y + 0.2, 0.045],
        ]);
      }
  });
  roof(out.use(frame), lantern, lanternTop - 0.23, { parapet: 0.23 });
});
