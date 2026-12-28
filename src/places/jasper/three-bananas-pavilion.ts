// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, slopingShell, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241267,
  name: 'Three Bananas Cafe pavilion',
  key: 'three-bananas-pavilion',
  at: [100.5, 84.6],
  ground: 62.94,
  top: 71.44,
  ring: [
    [78.81, 81.04],
    [80.22, 93.4],
    [100.44, 90.87],
    [100.2, 92.76],
    [107.67, 91.81],
    [108.1, 89.83],
    [115.87, 89.04],
    [117.73, 75.9],
    [107.07, 72.78],
    [99.85, 75.54],
    [100.89, 79.11],
    [89.75, 83.35],
  ],
};

const tiers = [
  {
    ring: [
      [78.81, 81.04],
      [80.22, 93.4],
      [100.44, 90.87],
      [100.2, 92.76],
      [107.67, 91.81],
      [108.1, 89.83],
      [115.87, 89.04],
      [117.73, 75.9],
      [107.07, 72.78],
      [99.85, 75.54],
      [100.89, 79.11],
      [89.75, 83.35],
    ],
    bottom: 62.94,
    top: 66.19,
  },
  {
    ring: [
      [100.44, 90.87],
      [103.89, 89.31],
      [103.62, 79.27],
      [100.89, 79.11],
      [94.73, 81.45],
      [92.96, 82.64],
      [89.75, 83.35],
      [80.81, 82.17],
      [82.2, 93.08],
    ],
    bottom: 66.19,
    top: 71.44,
  },
];

const limestone = finish('stone.limestone', [201, 186, 156], 0.23);
const green = finish('panel.metal', [86, 112, 101], 0.24);
const shadow = finish('paint.gloss', [82, 114, 104], 0.18);
const frame = finish('steel.painted', [74, 96, 90], 0.23);
const glass = { tint: [123, 157, 143], mirror: 0.32, room: 'shop' };
const { ground: base, top } = survey;

export const threeBananasPavilion = streetLandmark(survey, (out) => {
  const [ground, lantern] = tiers;
  sides(out, ground.ring, (wall, length, i) => {
    const clear = length >= 2.2 && (i === 0 || i <= 7);
    wall.use(limestone).wall(0, length, base - 0.35, base + 0.34, []);
    if (clear && out.lod < 2) {
      pane(wall, 0.12, length - 0.12, base + 0.34, ground.top - 0.27, -0.075, {
        n: Math.round(length / 1.44),
        m: 2,
        frame,
        glass,
      });
    } else wall.use(clear ? shadow : limestone).wall(0, length, base + 0.34, ground.top - 0.27, []);
    strip(wall.use(green), 0, length, ground.top - 0.28, 0.3, 0.19);
    if (i === 1)
      label(wall, length * 0.56, ground.top - 0.37, 0.23, 8.6, 0.35, 'THREE BANANAS CAFE', {
        ink: [231, 216, 178],
        board: [72, 93, 82],
      });
  });
  roof(out.use(green), ground.ring, ground.top, { parapet: 0 });
  const level = base + 4.74;
  sides(out, lantern.ring, (wall, length) => {
    if (length >= 1.5 && out.lod < 2)
      pane(wall, 0, length, lantern.bottom, level, -0.03, { n: Math.max(1, Math.round(length / 1.58)), frame, glass });
    else wall.use(shadow).wall(0, length, lantern.bottom, level, []);
    strip(wall.use(green), 0, length, level - 0.08, 0.26, 0.14);
  });
  slopingShell(out, lantern.ring, level, ([x]) => top - (x - 81.2) * 0.12, green);
});
