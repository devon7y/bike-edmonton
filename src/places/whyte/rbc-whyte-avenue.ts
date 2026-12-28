// @ts-nocheck

import { aperture, finish, label, masonry, shopGlass, strip } from './street-kit.ts';

const survey = {
  id: 214861,
  name: 'RBC Royal Bank on Whyte',
  key: 'rbc-whyte-avenue',
  at: [-1309.3, 2961.3],
  ground: 71.74,
  top: 76.33,
  ring: [
    [-1287.1, 2951.11],
    [-1331.77, 2951.44],
    [-1331.62, 2971.4],
    [-1286.9, 2971.13],
  ],
};

const cream = finish('panel.stone', [203, 193, 168], 0.25);
const stone = finish('concrete.precast', [165, 147, 116], 0.24);
const navy = finish('brick.glazed', [52, 66, 93], 0.22);
const blue = finish('panel.metal', [38, 75, 128], 0.22);
const frame = finish('steel.painted', [63, 72, 79]);

export const rbcWhyteAvenue = masonry(survey, {
  material: cream,
  coping: cream,
  parapet: 0.24,
  edges: {
    0: {
      details(wall, length, holes) {
        const base = survey.ground;
        const count = Math.round(length / 3.74);
        const step = length / count;
        for (let j = 0; j < count; j++) {
          const x = step * (j + 0.5);
          const door = j === Math.round(count * 0.51);
          holes.push(
            aperture(x, base + (door ? 0.11 : 0.63), Math.min(2.89, step - 0.48), door ? 2.77 : 2.22, {
              frame,
              fill: door ? 'doors' : 'fixed',
              panes: [2, 1],
              glass: shopGlass,
              depth: 0.25,
            }),
          );
          if (wall.lod < 2) strip(wall.use(navy), x - step / 2 + 0.052, x - step / 2 + 0.32, base - 0.24, 3.1, 0.15);
        }
        const high = survey.top - 0.57;
        if (wall.lod < 2) {
          const sections = Math.floor(length / 0.88);
          for (let j = 0; j < sections; j++) {
            const x = (j * length) / sections;
            const next = ((j + 1) * length) / sections;
            const left = high + (j % 2) * 0.14;
            const right = high + ((j + 1) % 2) * 0.14;
            wall.use(stone).face([
              [x, left, 0.074],
              [next, right, 0.074],
              [next, right + 0.065, 0.074],
              [x, left + 0.065, 0.074],
            ]);
          }
        } else strip(wall.use(stone), 0, length, high, 0.09, 0.08);
        const name = length * 0.64;
        wall.use(blue).box(name, base + 3.09, 0.095, 9.84, 0.67, 0.085, ['back']);
        label(wall, name, base + 3.4, 0.152, 9.4, 0.48, 'RBC ROYAL BANK', { letters: 'grotesk.wide' });
      },
    },
  },
});
