// @ts-nocheck
import { finish, masonry, label } from '../whyte/street-kit.ts';

const survey = {
  id: 228572,
  name: 'Enterprise Square',
  key: 'enterprise-square',
  at: [-369.0, 327.7],
  ground: 69.0,
  top: 89.2,
  ring: [
    [-417.52, 282.65],
    [-417.34, 370.89],
    [-414.24, 373.49],
    [-323.36, 372.98],
    [-320.54, 370.13],
    [-320.73, 281.96],
  ],
};

const wall = finish('stone.ashlar', [182, 173, 151]);
const trim = finish('stone.limestone', [201, 189, 164]);
const granite = finish('stone.graniteDark', [63, 64, 62]);
const banner = finish('cloth', [62, 106, 88]);
export const enterpriseSquare = masonry(survey, {
  material: wall,
  trim,
  levels: [
    { y: 78.25, h: 2.15, w: 1.57 },
    { y: 81.04, h: 1.91, w: 1.41 },
    { y: 84.02, h: 2.75, w: 1.51 },
  ],
  edges: {
    2: {
      bays: 17,
      margin: 1.04,
      stores: [null, { trim: granite }, { trim: granite }, null, { trim: granite }, null],
      bands: [74.2, 77.12, 83.5],
      cornice: { tall: 0.83, deep: 0.31 },
      piers: [74.34, 85.11],
      base: granite,
      details(face, length) {
        label(face, length * 0.49, 77.08, 0.18, 20, 1, 'ENTERPRISE SQUARE', { ink: [67, 63, 54], letters: 'roman' });
        if (face.lod < 2)
          for (const x of [length * 0.23, length * 0.7, length * 0.89])
            face.use(banner).box(x, 75.75, 0.2, 0.8, 4.38, 0.08, ['back']);
      },
    },
    0: { bays: 14, margin: 2, base: granite, bands: [74.2, 77.08, 83.5], cornice: { tall: 0.71, deep: 0.28 } },
    4: { bays: 14, margin: 2, base: granite, bands: [74.2, 77.08, 83.5], cornice: { tall: 0.71, deep: 0.28 } },
  },
  build(out) {
    for (const [x, z, wide, deep, high] of [
      [-393, 293, 20, 12, 90.4],
      [-375, 328, 14, 14, 93.3],
      [-338, 339, 8, 12, 91.8],
    ])
      out.use(wall).box(x, 88.88, z, wide, high - 88.88, deep, ['bottom']);
  },
});
