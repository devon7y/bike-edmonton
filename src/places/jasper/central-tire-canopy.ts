// @ts-nocheck

import { campus, roof, sides } from '../uofa/kit.ts';
import { finish, label, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228853,
  name: 'Central Tire and Auto Gas Bar canopy',
  key: 'central-tire-canopy',
  at: [-1182.8, 702.0],
  ground: 68.61,
  top: 73.66,
  ring: [
    [-1190.71, 698.28],
    [-1190.58, 705.98],
    [-1174.98, 705.71],
    [-1175.11, 698.01],
  ],
};

const black = finish('panel.metal', [54, 51, 44], 0.28);
const yellow = finish('steel.painted', [216, 177, 58], 0.24);
const grey = finish('concrete.precast', [164, 158, 142], 0.33);
const rubber = finish('paint.gloss', [43, 43, 42], 0.31);
const { id, key, name, at, ground: base, top, ring } = survey;
const posts = [
  [-1186.95, 701.83],
  [-1178.95, 701.73],
];
const foundations = posts.map(([x, z]) => [
  [x - 0.32, z - 0.32],
  [x - 0.32, z + 0.32],
  [x + 0.32, z + 0.32],
  [x + 0.32, z - 0.32],
]);

export const centralTireCanopy = campus({
  id: key,
  name,
  at,
  base,
  height: top - base,
  radius: 11.0,
  replaces: [id],
  stop: foundations,
  build(out) {
    const underside = top - 0.81;
    sides(out, ring, (wall, length, i) => {
      wall.use(black).wall(0, length, underside, top - 0.12, []);
      strip(wall.use(yellow), 0, length, underside + 0.095, 0.075, 0.08);
      if (i === 1 || i === 2)
        label(wall, length / 2, underside + 0.42, 0.087, length * 0.86, 0.42, 'CENTRAL TIRE', {
          ink: [233, 195, 70],
          letters: 'grotesk.wide',
        });
    });
    roof(out.use(black), ring, top - 0.12, { parapet: 0.12 });
    const bottom = ring.map(([x, z]) => [x, underside, z]).reverse();
    out.use(grey).face(bottom);
    for (const [x, z] of posts) {
      out.use(grey).box(x, base - 0.18, z, 0.54, underside - base + 0.23, 0.54);
      out.use(rubber).box(x, base - 0.11, z, 0.64, 0.5, 0.64);
      if (out.lod < 2) out.use(yellow).box(x, underside - 0.064, z, 0.96, 0.052, 0.52);
    }
  },
});
