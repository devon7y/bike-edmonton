// @ts-nocheck
import { finish, masonry, label } from '../whyte/street-kit.ts';

const survey = {
  id: 228647,
  name: 'Alberta Block',
  key: 'alberta-block',
  at: [-726.7, 352.4],
  ground: 68.8,
  top: 85.46,
  ring: [
    [-734.55, 329.79],
    [-734.53, 375.27],
    [-718.14, 375.3],
    [-718.24, 367.79],
    [-719.73, 367.77],
    [-719.84, 351.83],
    [-718.38, 351.82],
    [-718.28, 345.86],
    [-719.43, 344.22],
    [-719.52, 337.6],
    [-718.16, 335.88],
    [-718.14, 329.74],
  ],
};

const wall = finish('brick.iron', [127, 69, 52]);
const trim = finish('stone.limestone', [176, 156, 132]);
const dark = finish('steel.painted', [47, 48, 46], 0.23);

export const albertaBlock = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 74.79, h: 2.36, head: 'segment' },
    { y: 78.31, h: 2.18 },
    { y: 81.67, h: 2.14 },
  ],
  edges: {
    1: {
      bays: 4,
      margin: 0.7,
      stores: [{ trim: dark }, { trim: dark }],
      bands: [73.94, 77.53, 81.14],
      cornice: { tall: 0.7, deep: 0.39, brackets: 0.46 },
      details(face, length) {
        label(face, length / 2, 84.38, 0.04, 8.0, 0.43, 'ALBERTA BLOCK', { ink: [212, 198, 165] });
      },
    },
    0: { bays: 11, margin: 1.1, bands: [74.01, 77.54], cornice: { tall: 0.58, deep: 0.27 } },
  },
  build(out) {
    const rear = [
      [-731.55, 330.3],
      [-732.55, 344.3],
      [-728.55, 346.3],
      [-719.43, 344.22],
      [-718.16, 335.88],
      [-718.14, 329.74],
    ];
    out.use(wall).prism(rear, 85.01, 92.9, { top: 'roof.gravel' });
  },
});
