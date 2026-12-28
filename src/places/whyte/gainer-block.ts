// @ts-nocheck

import { aperture, cornice, finish, label, masonry, shopGlass, strip, windowHead } from './street-kit.ts';

const survey = {
  id: 217231,
  name: 'Gainer Block',
  key: 'gainer-block',
  at: [-352.5, 2956.8],
  ground: 72.09,
  top: 82.24,
  ring: [
    [-356.92, 2966.13],
    [-348.16, 2966.16],
    [-348.03, 2947.59],
    [-357.06, 2947.41],
  ],
};

const brick = finish('brick.old', [148, 76, 58], 0.36);
const joint = finish('brick.face', [128, 66, 54], 0.41);
const wood = finish('wood.varnished', [108, 72, 52]);
const { ground: base, top } = survey;

export const gainerBlock = masonry(survey, {
  material: brick,
  coping: joint,
  edges: {
    2: {
      trim: joint,
      details(wall, length, holes) {
        const spacing = length * 0.215;
        for (let i = 0; i < 4; i++) {
          const centre = length / 2 + (i - 1.5) * spacing;
          const width = 1.5;
          holes.push(
            aperture(centre, base + 5.36, width, 2.92, {
              frame: wood,
              fill: 'sash',
              head: 'segment',
              panes: [1, 2],
              depth: 0.24,
            }),
          );
          windowHead(wall, joint, centre, base + 7.75, width / 2, 0.59, 0.19);
          strip(wall.use(joint), centre - width * 0.59, centre + width * 0.59, base + 5.2, 0.15, 0.17);
          holes.push(
            aperture(centre, base + (i === 1 ? 0.07 : 0.45), width + 0.09, i === 1 ? 3.5 : 3.17, {
              frame: wood,
              fill: i === 1 ? 'doors' : 'fixed',
              panes: [2, 2],
              glass: shopGlass,
              depth: 0.22,
            }),
          );
        }
        cornice(wall, length, base + 4.1, joint, { tall: 0.46, deep: 0.25 });
        cornice(wall, length, top - 0.96, joint, { tall: 0.44, deep: 0.24, brackets: 0.58 });
        const mid = length / 2;
        strip(wall.use(brick), mid - 1.93, mid + 1.93, top - 0.27, 1.13, 0.19);
        strip(wall.use(joint), mid - 1.99, mid + 1.99, top + 0.82, 0.15, 0.28);
        windowHead(wall.at(0, 0, 0.2), joint, mid, top - 0.16, 1.38, 0.66, 0.15);
        if (wall.lod < 2)
          label(wall, mid + 1.83, base + 3.89, 0.1, 3.38, 0.31, 'THE LUXX', {
            ink: [224, 154, 143],
            board: [57, 48, 46],
          });
      },
    },
  },
});
