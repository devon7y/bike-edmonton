// @ts-nocheck

import { pane, sides } from '../uofa/kit.ts';
import { bandedTier } from './tower-kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 232447,
  name: 'JW Marriott Edmonton',
  key: 'jw-marriott',
  at: [-370.8, -143.4],
  ground: 65.95,
  top: 256.9,
  ring: [
    [-381.94, -182.86],
    [-384.57, -165.6],
    [-386.39, -156.05],
    [-387.53, -151.13],
    [-379.13, -150.23],
    [-377.0, -149.51],
    [-376.56, -148.8],
    [-376.11, -146.46],
    [-376.28, -127.58],
    [-376.16, -126.56],
    [-372.21, -116.68],
    [-371.05, -115.77],
    [-369.84, -115.49],
    [-323.6, -115.81],
    [-323.79, -183.22],
  ],
};

const tiers = [
  {
    ring: [
      [-381.94, -182.86],
      [-384.57, -165.6],
      [-386.39, -156.05],
      [-387.53, -151.13],
      [-379.13, -150.23],
      [-377.0, -149.51],
      [-376.56, -148.8],
      [-376.11, -146.46],
      [-376.28, -127.58],
      [-376.16, -126.56],
      [-372.21, -116.68],
      [-371.05, -115.77],
      [-369.84, -115.49],
      [-323.6, -115.81],
      [-323.79, -183.22],
    ],
    bottom: 65.95,
    top: 91.3,
  },
  {
    ring: [
      [-330.68, -139.69],
      [-329.76, -139.94],
      [-328.85, -140.77],
      [-327.11, -149.18],
      [-327.25, -179.24],
      [-327.59, -180.12],
      [-328.25, -180.36],
      [-354.66, -180.27],
      [-355.38, -179.75],
      [-355.85, -178.97],
      [-355.83, -174.94],
      [-351.49, -142.44],
      [-351.06, -141.43],
      [-350.1, -141.2],
    ],
    bottom: 65.95,
    top: 256.9,
  },
];

const steel = finish('panel.metal', [156, 166, 170], 0.14);
const shadow = finish('paint.gloss', [58, 76, 96], 0.18);
const silver = finish('steel.painted', [92, 110, 134], 0.12);
const net = finish('panel.metal', [80, 96, 118], 0.14);
const tan = finish('panel.metal', [192, 174, 140], 0.12);
const glass = { room: 'hotel', tint: [70, 98, 134], mirror: 0.16 };
const darkGlass = { room: 'hotel', tint: [54, 78, 110], mirror: 0.16 };
const house = [
  [-349.5, -174],
  [-349.5, -151.5],
  [-330.5, -151.5],
  [-330.5, -174],
];

export const jwMarriott = streetLandmark(survey, (out) => {
  const [podium, tower] = tiers;
  const entryTop = survey.ground + 6.56;
  bandedTier(out, podium.ring, survey.ground - 0.42, podium.top, {
    wall: steel,
    glazing: shadow,
    frame: silver,
    glass: darkGlass,
    bay: 1.65,
    floor: 4.1,
    glassShare: 0.76,
    edge(wall, length, i) {
      if (i !== 13 && i !== 14) return false;
      const border = 0.45;
      const levels = [entryTop, entryTop + 4.4, entryTop + 8.8, podium.top - 0.28];
      const across = Math.round(length / 1.76);
      pane(wall, border, length - border, survey.ground + 0.21, entryTop, -0.06, {
        n: across,
        m: 2,
        frame: silver,
        glass,
      });
      for (let j = 1; j < levels.length; j++)
        pane(wall, border, length - border, levels[j - 1] + 0.42, levels[j], -0.06, {
          n: across,
          m: 2,
          frame: silver,
          glass: darkGlass,
        });
      for (const y of levels) strip(wall.use(steel), 0, length, y - 0.08, 0.5, 0.23);
      wall.use(steel).wall(0, border, survey.ground - 0.4, podium.top, []);
      wall.use(steel).wall(length - border, length, survey.ground - 0.4, podium.top, []);
      wall.use(steel).wall(border, length - border, survey.ground - 0.4, survey.ground + 0.21, []);
      if (i === 13) {
        const centre = length * 0.51;
        wall.use(shadow).box(centre, entryTop - 0.98, 1.36, 11.4, 0.39, 2.72);
        label(wall, centre, entryTop - 0.79, 2.75, 10.3, 0.53, 'JW MARRIOTT', { lit: 'front' });
        label(wall, length * 0.36, survey.ground + 3.36, 0.02, 6.4, 0.35, 'BRAVEN');
        label(wall, length * 0.67, survey.ground + 3.36, 0.02, 8.4, 0.33, 'KINDRED FOOD + DRINK');
      }
      return true;
    },
  });
  const belt = podium.top + 38.1;
  const crown = tower.top - 10.4;
  bandedTier(out, tower.ring, podium.top - 0.15, belt - 0.75, {
    wall: shadow,
    glazing: shadow,
    frame: silver,
    glass,
    bay: 1.62,
    floor: 3.08,
    glassShare: 0.58,
    close: false,
  });
  out.use(steel).prism(tower.ring, belt - 0.75, belt + 0.67, { top: false });
  bandedTier(out, tower.ring, belt + 0.67, crown, {
    wall: net,
    glazing: shadow,
    frame: silver,
    glass,
    bay: 1.82,
    floor: 3.05,
    glassShare: 0.56,
    close: false,
    ledge: 0.26,
  });
  bandedTier(out, tower.ring, crown, tower.top, {
    wall: shadow,
    glazing: shadow,
    frame: silver,
    glass: darkGlass,
    bay: 1.28,
    floor: 5.1,
    glassShare: 0.8,
  });
  out.use(shadow).prism(house, tower.top - 0.3, 264, { top: 'roof.gravel' });
  sides(out, tower.ring, (wall, length) => {
    if (length < 15) return;
    if (out.lod < 2) label(wall, length * 0.3, belt + 2.4, 0.3, 10, 1.3, 'JW MARRIOTT', { ink: [232, 226, 210] });
    const [left, right, low, high] = [length * 0.14, length * 0.86, crown - 15, crown + 1];
    if (out.lod === 2)
      wall.use(tan).face([
        [left, low, 0.12],
        [right, low, 0.12],
        [right, high, 0.12],
        [left, high, 0.12],
      ]);
    else for (let y = low; y < high; y += 3.05) strip(wall.use(tan), left, right, y, 1.5, 0.95);
  });
  if (out.lod < 2) {
    sides(out, tower.ring, (wall, length, i) => {
      if (i !== 4 && i !== 7 && i !== 10 && i !== 13) return;
      const lifts = Math.round((crown - belt) / 3.05);
      for (let j = 1; j < lifts; j++) {
        const y = belt + ((crown - belt) * j) / lifts;
        const left = length * 0.16;
        const right = length * 0.47;
        strip(wall.use(steel), left, right, y, 0.15, 0.86);
        pane(wall, left, right, y + 0.15, y + 1.05, 0.79, { n: 5, frame: silver, glass: darkGlass });
      }
    });
  }
});
