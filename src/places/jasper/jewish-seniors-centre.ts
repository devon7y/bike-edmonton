// @ts-nocheck

import { sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, slopingShell, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228980,
  name: 'Jewish Seniors Centre',
  key: 'jewish-seniors-centre',
  at: [-2154.5, 442.7],
  ground: 65.32,
  top: 74.96,
  ring: [
    [-2147.12, 433.14],
    [-2162.02, 433.34],
    [-2161.92, 452.26],
    [-2146.94, 452.21],
  ],
};

const brick = finish('brick.brown', [128, 79, 65], 0.36);
const darkBrick = finish('brick.iron', [111, 67, 54], 0.38);
const cap = finish('panel.metal', [65, 59, 54], 0.3);
const stone = finish('concrete.precast', [166, 154, 137], 0.33);
const steel = finish('steel.painted', [72, 57, 48], 0.27);
const { ground: base, top, ring } = survey;

export const jewishSeniorsCentre = streetLandmark(survey, (out) => {
  const ledge = base + 7.2;
  sides(out, ring, (wall, length, i) => {
    const openings = [];
    if (i === 1 || i === 3) {
      const x = length * (i === 1 ? 0.73 : 0.31);
      openings.push(
        aperture(x, base + 0.1, 2.67, 2.86, { frame: steel, fill: 'doors', glass: shopGlass, depth: 0.29 }),
      );
      for (const at of [length * 0.18, length * 0.42, length * 0.86]) {
        if (Math.abs(x - at) > 2.0)
          openings.push(
            aperture(at, base + 1.94, 1.58, 2.34, { frame: steel, fill: 'fixed', panes: [2, 2], glass: shopGlass }),
          );
      }
      label(wall, x, base + 3.52, 0.13, 5.92, 0.36, 'JEWISH SENIORS CENTRE', { ink: [228, 214, 182] });
    }
    wall.use(brick).wall(0, length, base - 0.38, ledge, openings);
    strip(wall.use(stone), 0, length, base - 0.25, 0.59, 0.11);
    if (out.lod < 2)
      for (let x = 0.22; x < length - 0.09; x += 0.55)
        strip(wall.use(darkBrick), x - 0.067, x + 0.067, base + 4.88, ledge - base - 4.88, 0.085);
  });
  slopingShell(out, ring, ledge, ([, z]) => top - 0.12 - (z - 433.14) * 0.081, cap);
});
