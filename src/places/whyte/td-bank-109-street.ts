// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 214874,
  name: 'TD Canada Trust at 109 Street',
  key: 'td-bank-109-street',
  at: [-1354.4, 2902.1],
  ground: 69.89,
  top: 78.52,
  ring: [
    [-1343.4, 2921.18],
    [-1343.47, 2893.68],
    [-1351.6, 2893.7],
    [-1351.61, 2891.44],
    [-1368.32, 2891.48],
    [-1368.24, 2921.24],
  ],
};

const ivory = finish('panel.metal', [218, 214, 200], 0.24);
const cream = finish('concrete.precast', [202, 196, 179], 0.27);
const green = finish('panel.metal', [33, 116, 68], 0.21);
const black = finish('steel.painted', [58, 74, 65]);
const glass = { tint: [136, 155, 143], room: 'lobby', mirror: 0.29 };
const shadow = finish('paint.gloss', [67, 93, 80], 0.17);
const { ground: base, top, ring } = survey;

export const tdBank109Street = streetLandmark(survey, (out) => {
  const fascia = base + 4.15;
  const eaves = base + 4.92;
  sides(out, ring, (wall, length, i) => {
    const publicSide = i === 4 || i === 5;
    const border = 0.4;
    wall.use(cream).wall(0, length, base - 0.42, base + 0.44, []);
    if (publicSide && out.lod < 2)
      pane(wall, border, length - border, base + 0.44, fascia, -0.09, {
        n: Math.round(length / 1.67),
        m: 2,
        frame: black,
        glass,
      });
    else wall.use(publicSide ? shadow : cream).wall(0, length, base + 0.44, fascia, []);
    if (publicSide) {
      strip(wall.use(cream), 0, border, base + 0.44, fascia - base - 0.44, 0.1);
      strip(wall.use(cream), length - border, length, base + 0.44, fascia - base - 0.44, 0.1);
      strip(wall.use(green), 0, length, fascia, 0.73, 0.24);
      label(wall, length * 0.59, fascia + 0.37, 0.264, Math.min(11.1, length - 1), 0.58, 'TD CANADA TRUST', {
        ink: [242, 244, 227],
        letters: 'grotesk.wide',
      });
    } else wall.use(cream).wall(0, length, fascia, eaves, []);
    const low = 0.72;
    const high = -0.06;
    wall.use(ivory).face([
      [0, eaves, low],
      [length, eaves, low],
      [length, top - 0.27, high],
      [0, top - 0.27, high],
    ]);
    if (out.lod < 2)
      for (let x = 0.15; x < length - 0.07; x += 0.34)
        wall.use(cream).face([
          [x - 0.031, eaves, low + 0.028],
          [x + 0.031, eaves, low + 0.028],
          [x + 0.031, top - 0.27, high + 0.028],
          [x - 0.031, top - 0.27, high + 0.028],
        ]);
  });
  roof(out.use(ivory), ring, top - 0.27, { parapet: 0.27 });
});
