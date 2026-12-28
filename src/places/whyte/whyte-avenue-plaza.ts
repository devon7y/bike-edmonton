// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, storefront, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 216886,
  name: 'Whyte Avenue Plaza',
  key: 'whyte-avenue-plaza',
  at: [-962.6, 2896.5],
  ground: 70.4,
  top: 76.13,
  ring: [
    [-954.38, 2879.61],
    [-988.39, 2879.61],
    [-988.39, 2896.83],
    [-963.69, 2896.83],
    [-961.25, 2899.27],
    [-961.34, 2918.56],
    [-946.06, 2918.38],
    [-945.96, 2889.57],
    [-954.38, 2889.54],
  ],
};

const brick = finish('brick.face', [147, 94, 72], 0.26);
const sand = finish('stucco', [196, 176, 146], 0.27);
const canopy = finish('panel.metal', [83, 102, 76], 0.27);
const frame = finish('steel.painted', [64, 63, 51], 0.21);
const green = finish('panel.metal', [64, 102, 61], 0.22);
const { ground: base, top, ring } = survey;

export const whyteAvenuePlaza = streetLandmark(survey, (out) => {
  const fascia = base + 3.4;
  sides(out, ring, (wall, length, i) => {
    const shop = [1, 2, 4, 5].includes(i);
    const openings = [];
    if (shop) {
      const spans = Math.max(2, Math.round(length / 6.44));
      const width = length / spans;
      for (let j = 0; j < spans; j++) {
        const names = i === 5 ? [undefined, 'SUBWAY', 'THE UPS STORE'] : i === 4 ? ['CHECKERS PIZZA & KEBAB'] : [];
        const colour = i === 5 && j === 1 ? green : frame;
        storefront(wall, openings, j * width + 0.18, (j + 1) * width - 0.18, base + 0.1, fascia, {
          trim: colour,
          name: names[j],
          ink: [241, 217, 152],
        });
      }
      wall.use(canopy).face([
        [0.09, fascia + 0.68, 0.76],
        [length - 0.09, fascia + 0.68, 0.76],
        [length - 0.09, top - 0.35, 0.04],
        [0.09, top - 0.35, 0.04],
      ]);
      strip(wall.at(0, 0, 0.76).use(canopy), 0.09, length - 0.09, fascia + 0.53, 0.17, 0.035);
    } else if (length > 8 && i === 6) {
      openings.push(aperture(length * 0.59, base + 0.42, 1.58, 2.61, { frame, fill: 'doors', glass: shopGlass }));
    }
    wall.use(shop ? sand : brick).wall(0, length, base - 0.35, top - 0.24, openings);
    strip(wall.use(brick), 0, length, base - 0.28, 0.62, 0.1);
  });
  roof(out.use(brick), ring, top - 0.24, { parapet: 0.24, coping: sand });
  const sign = out.at(-977.5, 0, 2911.5);
  for (const x of [-1.27, 1.27]) sign.use(frame).box(x, base - 0.19, 0, 0.16, 4.52, 0.18);
  sign.use(green).box(0, base + 3.91, 0, 3.67, 1.26, 0.19);
  for (const turn of [0, Math.PI])
    label(sign.at(0, 0, 0, turn), 0, base + 4.55, 0.13, 3.36, 0.66, 'WHYTE AVENUE\nPLAZA', { ink: [242, 218, 158] });
});
