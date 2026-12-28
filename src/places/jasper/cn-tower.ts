// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark } from '../whyte/street-kit.ts';

const survey = {
  id: 232456,
  name: 'Edmonton CN Tower',
  key: 'cn-tower',
  at: [-35.1, -291.6],
  ground: 62.76,
  top: 174.16,
  ring: [
    [-50.23, -250.89],
    [-11.02, -255.46],
    [-20.04, -332.26],
    [-59.28, -327.59],
  ],
};
const shaft = [
  [-49.56, -293.94],
  [-48.67, -280.39],
  [-45.11, -259.47],
  [-38.55, -261.07],
  [-31.88, -261.74],
  [-24.89, -262.04],
  [-18.74, -261.54],
  [-19.11, -279.55],
  [-21.67, -295.84],
  [-23.6, -305.28],
  [-36.64, -302.96],
  [-42.42, -302.45],
  [-49.41, -302.56],
];
const mechanical = [
  [-40.42, -283.97],
  [-39.54, -272.74],
  [-35.53, -273.6],
  [-26.42, -273.97],
  [-27.9, -279.97],
  [-28.78, -285.73],
  [-29.15, -291.3],
  [-33.1, -290.14],
  [-41.07, -289.82],
];

const pale = finish('concrete.precast', [199, 196, 183], 0.24);
const rib = finish('panel.metal', [210, 210, 204], 0.19);
const frame = finish('steel.painted', [74, 85, 87], 0.2);
const dark = finish('paint.gloss', [74, 95, 108], 0.15);
const glass = { tint: [120, 148, 155], mirror: 0.38, room: 'office' };

export const cnTower = streetLandmark(survey, (out) => {
  const skirt = 74.9;
  bandedTier(out, survey.ring, 62.4, skirt, {
    wall: pale,
    glazing: dark,
    frame,
    glass,
    floor: 4.45,
    glassShare: 0.56,
    bay: 2.23,
  });
  sides(out, shaft, (wall, length) => {
    const top = 167.74;
    const span = 1.3;
    const count = Math.max(1, Math.round(length / span));
    if (wall.lod === 2) wall.use(dark).wall(0, length, skirt - 0.22, top, []);
    else
      for (const [a, b] of [
        [74.66, 97.84],
        [97.84, 121.05],
        [121.05, 144.4],
        [144.4, top],
      ])
        pane(wall, 0.06, length - 0.06, a, b, -0.04, { n: count, m: 6, frame, glass });
    const n = wall.lod === 2 ? Math.max(1, Math.round(count * 0.59)) : count;
    const width = wall.lod === 2 ? 0.41 : 0.26;
    for (let j = 0; j <= n; j++) {
      const x = Math.min(length - width * 0.5, Math.max(width * 0.5, (length * j) / n));
      wall.use(rib).box(x, skirt - 0.08, 0.14, width, top - skirt + 0.08, 0.27, ['back']);
    }
    wall.use(rib).box(length / 2, 167.69, 0.05, length, 0.43, 0.27, ['back']);
  });
  roof(out.use(pale), shaft, 167.74, { parapet: 0.35, coping: rib });
  out.use(frame).prism(mechanical, 167.72, 173.66, { top: 'roof.tar' });
  if (out.lod < 2) {
    const sign = out.at(-33.28, 0, -272.46, 0);
    label(sign, 0, 172.46, 0.25, 12.5, 2.18, 'CN', { ink: [191, 53, 49], letters: 'grotesk.wide' });
    for (const x of [-6.8, 6.2]) sign.use(rib).box(x, 168.19, 0.23, 0.2, 5.95, 0.2);
  }
});
