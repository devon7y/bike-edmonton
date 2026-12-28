// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 220588,
  name: 'Old Strathcona Mall',
  key: 'old-strathcona-mall',
  at: [105.2, 2965.5],
  ground: 71.19,
  top: 78.81,
  ring: [
    [124.18, 2981.07],
    [124.09, 2944.11],
    [104.27, 2944.15],
    [104.29, 2952.91],
    [88.02, 2952.95],
    [88.09, 2983.8],
    [104.13, 2983.76],
    [104.13, 2981.12],
  ],
};

const dark = finish('panel.metal', [66, 66, 62], 0.29);
const white = finish('stucco', [199, 196, 183], 0.34);
const gold = finish('paint.gloss', [211, 193, 148], 0.29);
const frame = finish('steel.painted', [54, 58, 56], 0.25);
const masonry = finish('concrete.precast', [147, 144, 131], 0.31);
const { ring, ground: base, top } = survey;

function sunburst(wall, x, y) {
  const colour = wall.use(gold);
  const z = 0.054;
  const radius = 0.67;
  const n = 12;
  colour.face(
    Array.from({ length: n }, (_, i) => {
      const angle = (Math.PI * 2 * i) / n;
      return [x + radius * Math.cos(angle), y + radius * Math.sin(angle), z];
    }),
  );
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.5) * Math.PI * 2) / n;
    const c = (theta, r) => [x + r * Math.cos(theta), y + r * Math.sin(theta), z];
    colour.face([c(a - 0.083, 0.78), c(a - 0.04, 1.28), c(a + 0.04, 1.28), c(a + 0.083, 0.78)]);
  }
}

export const oldStrathconaMall = streetLandmark(survey, (out) => {
  const fascia = base + 3.44;
  const edgeTop = top - 0.23;
  sides(out, ring, (wall, length, i) => {
    const shop = i === 1 || i === 3;
    const coating = i === 0 ? white : dark;
    if (shop) {
      const bays = Math.round(length / 4.5);
      const openings = [];
      for (let j = 0; j < bays; j++) {
        const x = (length * (j + 0.5)) / bays;
        const door = j === 0;
        openings.push(
          aperture(x, base + (door ? 0.11 : 0.63), Math.min(3.56, length / bays - 0.52), door ? 2.96 : 2.44, {
            frame,
            fill: door ? 'doors' : 'fixed',
            panes: [2, 2],
            glass: shopGlass,
          }),
        );
      }
      wall.use(coating).wall(0, length, base - 0.39, edgeTop, openings);
    } else if (i === 4 && out.lod < 2) {
      wall.use(masonry).wall(0, length, base - 0.39, base + 0.51, []);
      pane(wall, 0.34, length - 0.34, base + 0.51, fascia - 0.17, -0.08, {
        n: Math.round(length / 3.17),
        m: 2,
        frame,
        glass: shopGlass,
      });
      wall.use(coating).wall(0, length, fascia - 0.17, edgeTop, []);
    } else wall.use(coating).wall(0, length, base - 0.39, edgeTop, []);
    strip(wall.use(masonry), 0, length, base - 0.33, 0.53, 0.081);
    if (shop) strip(wall.use(frame), 0, length, fascia, 0.43, 0.17);
    if (i === 1) {
      const centre = length * 0.4;
      if (out.lod < 2) sunburst(wall, centre, base + 5.48);
      label(wall, length * 0.72, base + 5.39, 0.13, length * 0.55, 0.55, 'OLD STRATHCONA MALL', {
        ink: [229, 212, 176],
        letters: 'grotesk.wide',
      });
    }
  });
  roof(out.use(dark), ring, edgeTop, { parapet: 0.23 });
});
