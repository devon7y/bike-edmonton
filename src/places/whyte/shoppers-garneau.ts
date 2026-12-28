// @ts-nocheck

import { pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 214863,
  name: 'Shoppers Drug Mart at Whyte and 109',
  key: 'shoppers-garneau',
  at: [-1406.6, 2962.5],
  ground: 71.03,
  top: 82.65,
  ring: [
    [-1426.84, 2987.19],
    [-1397.08, 2987.53],
    [-1397.22, 2974.97],
    [-1396.49, 2974.96],
    [-1396.64, 2961.83],
    [-1397.37, 2961.69],
    [-1396.7, 2958.29],
    [-1398.05, 2958.02],
    [-1397.29, 2954.15],
    [-1403.32, 2952.95],
    [-1403.3, 2951.17],
    [-1417.98, 2950.96],
    [-1418.37, 2952.83],
    [-1425.37, 2951.38],
    [-1426.95, 2959.0],
  ],
};

const concrete = finish('concrete.precast', [193, 188, 172], 0.26);
const plinth = finish('panel.stone', [144, 143, 131], 0.31);
const green = finish('paint.gloss', [88, 117, 107], 0.17);
const red = finish('panel.metal', [159, 47, 52], 0.2);
const frame = finish('steel.painted', [71, 91, 83]);
const glass = { tint: [125, 158, 141], mirror: 0.41, room: 'shop' };
const { ground: base, top, ring } = survey;

export const shoppersGarneau = streetLandmark(survey, (out) => {
  const lintel = base + 4.29;
  const end = top - 0.78;
  sides(out, ring, (wall, length, i) => {
    const glazed = [1, 3, 7, 8, 10, 12].includes(i);
    const clad = wall.use(concrete);
    const holes = [];
    if (glazed && length > 3.72) {
      const panels = Math.max(1, Math.round(length / 2.15));
      const w = length / panels;
      for (let j = 0; j < panels; j++) {
        const door = i === 3 && (j === panels - 1 || j === panels - 2);
        holes.push(
          aperture(w * (j + 0.5), base + (door ? 0.1 : 0.6), w - 0.25, door ? 3.26 : 2.83, {
            frame,
            fill: door ? 'doors' : 'fixed',
            panes: [2, 2],
            glass,
            depth: 0.17,
          }),
        );
      }
    }
    clad.wall(0, length, base - 0.43, lintel, holes);
    strip(wall.use(plinth), 0, length, base - 0.27, 0.53, 0.11);
    if (glazed && length > 2.7) {
      const edge = 0.43;
      clad.wall(0, edge, lintel, end, []);
      clad.wall(length - edge, length, lintel, end, []);
      strip(clad, edge, length - edge, lintel, 0.55, 0.23);
      if (out.lod < 2)
        pane(wall, edge, length - edge, lintel + 0.55, end, -0.1, {
          n: Math.max(1, Math.round(length / 1.69)),
          m: 2,
          frame,
          glass,
        });
      else wall.use(green).wall(edge, length - edge, lintel + 0.55, end, []);
      for (let x = edge + 2.54; x < length - edge; x += 2.54)
        strip(clad, x - 0.11, x + 0.11, lintel, end - lintel, 0.19);
    } else clad.wall(0, length, lintel, end, []);
    clad.wall(0, length, end, top - 0.26, []);
    if (i === 3 || i === 10) {
      const x = length * 0.53;
      wall.use(red).box(x, lintel - 0.24, 0.172, length * 0.85, 0.62, 0.14, ['back']);
      label(wall, x, lintel + 0.06, 0.26, length * 0.8, 0.5, 'SHOPPERS DRUG MART', {
        letters: 'grotesk.wide',
        ink: [246, 231, 218],
      });
    }
    if (i === 8 && wall.lod < 2) {
      const blade = wall.at(length * 0.51, 0, 0.86, Math.PI / 2);
      blade.use(red).box(0, base + 4.05, 0, 1.43, 1.9, 0.16);
      for (const turn of [0, Math.PI])
        label(blade.at(0, 0, 0, turn), 0, base + 4.98, 0.097, 1.32, 1.17, 'SHOPPERS\nDRUG MART', {
          letters: 'grotesk.wide',
          ink: [242, 227, 216],
        });
    }
  });
  roof(out.use(concrete), ring, top - 0.26, { parapet: 0.26 });
});
