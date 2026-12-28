// @ts-nocheck
import { finish, masonry, label } from '../whyte/street-kit.ts';

const survey = {
  id: 241285,
  name: 'Union Bank Inn',
  key: 'union-bank-inn',
  at: [-85.9, 413.0],
  ground: 67.1,
  top: 81.4,
  ring: [
    [-96.04, 390.6],
    [-90.77, 436.77],
    [-75.58, 434.35],
    [-79.28, 402.36],
    [-82.3, 402.55],
    [-82.93, 402.11],
    [-83.22, 398.67],
    [-79.93, 398.2],
    [-80.85, 389.07],
  ],
};

const wall = finish('stone.ashlar', [176, 163, 142]);
const trim = finish('stone.limestone', [207, 194, 168]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);
const sideBrick = finish('brick.brown', [134, 88, 69]);
export const unionBankInn = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 72.65, h: 1.76, w: 0.96 },
    { y: 75.36, h: 1.71, w: 1.06, head: 'arch' },
    { y: 78.42, h: 1.67, w: 1.04 },
  ],
  edges: {
    8: {
      bays: 5,
      margin: 0.48,
      stores: [{ trim: dark }, { name: 'UNION BANK INN', trim: dark }],
      storeHeight: 3.72,
      bands: [71.6, 74.53, 78.12],
      cornice: { tall: 0.82, deep: 0.41, brackets: 0.45 },
      piers: [67.3, 79.43],
      details(face, length) {
        if (face.lod < 2) {
          face.use(dark).box(length - 0.63, 73.6, 0.66, 0.24, 3.28, 1.2, ['back']);
          const blade = face.at(length - 0.75, 0, 0.7, -Math.PI / 2);
          for (const [i, char] of [...'HOTEL'].entries())
            label(blade, 0, 76.49 - i * 0.56, 0.04, 1.04, 0.48, char, { letters: 'grotesk' });
        }
      },
    },
    0: { material: sideBrick },
    1: { material: sideBrick },
    2: { material: sideBrick },
  },
  build(out) {
    const rear = [
      [-89.43, 409.98],
      [-93.41, 410.43],
      [-90.77, 436.77],
      [-77.56, 434.66],
      [-79.81, 414.92],
      [-86, 413.61],
    ];
    out.use(sideBrick).prism(rear, 80.97, 85.56, { top: 'roof.gravel' });
  },
});
