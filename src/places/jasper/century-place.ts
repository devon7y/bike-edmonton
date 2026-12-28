// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 241234,
  name: 'Century Place',
  key: 'century-place',
  at: [192.8, 0.9],
  ground: 63.62,
  top: 155.09,
  ring: [
    [205.5, -23.86],
    [193.87, -20.39],
    [194.21, -19.24],
    [186.42, -16.96],
    [186.05, -18.05],
    [184.29, -17.52],
    [184.55, -16.61],
    [177.04, -14.48],
    [176.77, -15.28],
    [173.65, -14.34],
    [177.52, -1.35],
    [178.83, -1.66],
    [180.97, 5.73],
    [179.74, 6.08],
    [180.4, 8.28],
    [181.86, 7.86],
    [184.52, 17.13],
    [183.16, 17.52],
    [184.0, 20.34],
    [187.5, 19.3],
    [187.24, 18.55],
    [194.55, 16.55],
    [194.72, 17.15],
    [197.29, 16.37],
    [197.11, 15.79],
    [203.38, 13.93],
    [203.55, 14.5],
    [205.7, 13.86],
    [205.45, 13.11],
    [212.62, 11.11],
    [212.8, 11.74],
    [215.86, 10.83],
    [209.24, -11.35],
    [208.07, -11.03],
    [205.52, -20.41],
    [206.42, -20.77],
  ],
};

const tiers = [
  {
    ring: [
      [205.5, -23.86],
      [193.87, -20.39],
      [194.21, -19.24],
      [186.42, -16.96],
      [186.05, -18.05],
      [184.29, -17.52],
      [184.55, -16.61],
      [177.04, -14.48],
      [176.77, -15.28],
      [173.65, -14.34],
      [177.52, -1.35],
      [178.83, -1.66],
      [180.97, 5.73],
      [179.74, 6.08],
      [180.4, 8.28],
      [181.86, 7.86],
      [184.52, 17.13],
      [183.16, 17.52],
      [184.0, 20.34],
      [187.5, 19.3],
      [187.24, 18.55],
      [194.55, 16.55],
      [194.72, 17.15],
      [197.29, 16.37],
      [197.11, 15.79],
      [203.38, 13.93],
      [203.55, 14.5],
      [205.7, 13.86],
      [205.45, 13.11],
      [212.62, 11.11],
      [212.8, 11.74],
      [215.86, 10.83],
      [209.24, -11.35],
      [208.07, -11.03],
      [205.52, -20.41],
      [206.42, -20.77],
    ],
    bottom: 63.62,
    top: 147.52,
  },
  {
    ring: [
      [198.19, 7.54],
      [203.65, 4.87],
      [201.74, -5.0],
      [195.32, -2.04],
    ],
    bottom: 147.52,
    top: 155.09,
  },
];

const precast = finish('concrete.precast', [202, 194, 175], 0.25);
const frame = finish('steel.painted', [84, 102, 119], 0.2);
const blue = finish('paint.gloss', [73, 108, 146], 0.16);
const glass = { tint: [109, 149, 187], mirror: 0.59, room: 'office' };

export const centuryPlace = streetLandmark(survey, (out) => {
  const [main, rooftop] = tiers;
  sides(out, main.ring, (wall, length, i) => {
    const base = main.bottom;
    const ceiling = main.top - 0.8;
    const foyer = base + 4.97;
    if (length < 3.3) {
      wall.use(precast).wall(0, length, base - 0.38, ceiling, []);
      return;
    }
    const near = wall.lod < 2;
    const bays = Math.max(2, Math.round(length / 1.96));
    wall.use(precast).wall(0, length, base - 0.43, base + 0.37, []);
    const rows = near ? 21 : 1;
    wall.use(precast).wall(0, 0.36, base + 0.37, foyer, []);
    wall.use(precast).wall(length - 0.36, length, base + 0.37, foyer, []);
    if (near)
      pane(wall, 0.36, length - 0.36, base + 0.37, foyer, -0.12, {
        n: bays,
        m: 2,
        frame,
        glass: { tint: [151, 163, 162], mirror: 0.22, room: 'lobby' },
      });
    else wall.use(blue).wall(0.36, length - 0.36, base + 0.37, foyer, []);
    for (let j = 0; j < rows; j++) {
      const step = (ceiling - foyer) / rows;
      const y = foyer + j * step;
      if (near) {
        pane(wall, 0, length, y + 0.29, y + step, -0.19, { n: bays, m: 2, frame, glass });
        strip(wall.use(frame), 0, length, y, 0.29, 0.065);
      } else wall.use(blue).wall(0, length, y, y + step, []);
    }
    const fins = near ? bays : Math.ceil(bays * 0.74);
    for (let j = 0; j <= fins; j++) {
      const x = (j * length) / fins;
      strip(
        wall.use(precast),
        Math.max(0, x - 0.18),
        Math.min(length, x + 0.18),
        foyer - 0.1,
        ceiling - foyer + 0.11,
        0.32,
      );
    }
    strip(wall.use(precast), 0, length, ceiling, 0.8, 0.23);
    if (i === 0) label(wall, length * 0.5, foyer - 0.27, 0.07, 8.15, 0.39, 'CENTURY PLACE');
  });
  roof(out.use(precast), main.ring, main.top, { parapet: 0 });
  out.use(precast).prism(rooftop.ring, rooftop.bottom, rooftop.top, { top: 'roof.gravel' });
});
