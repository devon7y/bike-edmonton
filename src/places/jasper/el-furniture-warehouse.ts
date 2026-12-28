// @ts-nocheck

import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, storefront, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228677,
  name: 'El Furniture Warehouse',
  key: 'el-furniture-warehouse',
  at: [-1018.3, 417.0],
  ground: 66.19,
  top: 73.17,
  ring: [
    [-1026.08, 408.21],
    [-1026.04, 425.79],
    [-1010.51, 425.76],
    [-1010.54, 408.18],
  ],
};

const cream = finish('stucco', [207, 191, 166], 0.31);
const gray = finish('paint.gloss', [59, 56, 53], 0.29);
const white = finish('paint.gloss', [218, 209, 187], 0.3);
const blue = finish('paint.gloss', [71, 104, 123], 0.29);
const red = finish('paint.gloss', [158, 61, 53], 0.34);
const frame = finish('steel.painted', [47, 40, 37]);
const { ground: base, top, ring } = survey;

export const elFurnitureWarehouse = streetLandmark(survey, (out) => {
  sides(out, ring, (wall, length, i) => {
    const holes = [];
    if (i === 3)
      storefront(wall, holes, 0.44, length - 0.47, base, base + 3.14, {
        name: 'EL FURNITURE WAREHOUSE',
        trim: frame,
        ink: [239, 223, 195],
      });
    if (i === 0) {
      holes.push(aperture(length * 0.78, base + 0.16, 1.65, 2.66, { frame, fill: 'doors', glass: shopGlass }));
      holes.push(
        aperture(length * 0.41, base + 0.79, 3.92, 2.03, { frame, fill: 'fixed', panes: [3, 2], glass: shopGlass }),
      );
      label(wall, length * 0.7, base + 3.19, 0.104, 8.91, 0.38, 'EL FURNITURE WAREHOUSE', { board: [47, 40, 37] });
    }
    wall.use(cream).wall(0, length, base - 0.35, top - 0.23, holes);
    strip(wall.use(frame), 0, length, top - 0.12, 0.11, 0.08);
    if (i === 0 || i === 3) {
      const y = base + 4.14;
      wall.use(gray).face([
        [0.19, y, 0.027],
        [length * 0.71, y, 0.027],
        [length * 0.51, y + 1.78, 0.027],
        [0.19, y + 1.72, 0.027],
      ]);
      wall.use(white).face([
        [length * 0.39, y + 0.13, 0.032],
        [length * 0.75, y + 0.22, 0.032],
        [length * 0.84, y + 1.48, 0.032],
        [length * 0.56, y + 1.16, 0.032],
      ]);
      wall.use(red).face([
        [length * 0.19, y + 0.33, 0.039],
        [length * 0.37, y + 0.41, 0.039],
        [length * 0.29, y + 1.57, 0.039],
      ]);
      const x = i === 0 ? 0.48 : length - 2.39;
      wall.use(blue).face([
        [x, y + 0.15, 0.041],
        [x + 1.8, y + 0.37, 0.041],
        [x + 0.38, y + 1.78, 0.041],
      ]);
    }
  });
  roof(out.use(cream), ring, top - 0.23, { parapet: 0.23 });
});
