// @ts-nocheck
import { finish, masonry, label, aperture, shopGlass } from '../whyte/street-kit.ts';

const survey = {
  id: 241280,
  name: 'Canadian Bank of Commerce',
  key: 'commerce-bank',
  at: [-7.7, 326.9],
  ground: 66.3,
  top: 77.05,
  ring: [
    [-25.46, 306.82],
    [-20.28, 350.61],
    [9.91, 347.06],
    [5.16, 303.38],
  ],
};

const wall = finish('stone.ashlar', [208, 194, 165]);
const trim = finish('stone.limestone', [205, 191, 160]);

export const commerceBank = masonry(survey, {
  material: wall,
  trim,
  levels: [{ y: 71.73, h: 2.56, w: 1.53, head: 'segment' }],
  edges: {
    1: {
      bays: 6,
      margin: 1.3,
      cornice: { tall: 1.12, deep: 0.72 },
      bands: [74.65],
      base: trim,
      details(face, length, openings) {
        for (const f of [0.17, 0.39, 0.61, 0.83])
          openings.push(aperture(length * f, 66.86, 2.42, 4.47, { head: 'arch', fill: 'fixed', glass: shopGlass }));
        for (const f of [0.063, 0.26, 0.49, 0.74, 0.94])
          face.use(trim).column(length * f, 66.98, 0.38, 8.27, 0.59, 'corinthian', true);
        label(face, length * 0.5, 75.37, 0.23, 22.5, 0.42, 'CANADIAN BANK OF COMMERCE', { ink: [111, 101, 83] });
      },
    },
    0: { bays: 8, margin: 1.8, cornice: { tall: 0.95, deep: 0.59 }, bands: [74.66] },
    2: { bays: 8, margin: 1.8, cornice: { tall: 0.95, deep: 0.59 }, bands: [74.66] },
  },
});
