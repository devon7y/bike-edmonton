// @ts-nocheck
import { bandedTier } from './tower-kit.ts';
import { aperture, darkMetal, finish, label, streetLandmark, windowHead } from '../whyte/street-kit.ts';

const survey = {
  id: 228524,
  name: 'ATCO Centre',
  key: 'atco-centre',
  at: [-638.3, 480.9],
  ground: 70.2,
  top: 147.0,
  ring: [
    [-657.84, 500.8],
    [-618.68, 500.71],
    [-618.76, 460.95],
    [-657.92, 461.03],
  ],
};
const top = [
  [-618.76, 460.95],
  [-653.92, 461.02],
  [-653.84, 498.79],
  [-618.68, 498.72],
];

const red = finish('panel.metal', [153, 53, 49], 0.18);
const terra = finish('panel.metal', [179, 67, 61], 0.17);
const glazing = finish('paint.gloss', [79, 94, 96], 0.12);
const glass = { tint: [113, 133, 133], mirror: 0.36, room: 'office' };

export const atcoCentre = streetLandmark(survey, (out) => {
  const tower = [
    [-654.2, 461.0],
    [-656.89, 462.21],
    [-657.85, 464.7],
    [-657.8, 497.22],
    [-656.4, 499.47],
    [-653.9, 500.7],
    [-621.95, 500.65],
    [-619.32, 499.43],
    [-618.71, 496.78],
    [-618.78, 464.5],
    [-620, 462.22],
    [-622.68, 461],
  ];
  const design = { wall: red, glazing, glass, bay: 2.22, floor: 3.71, glassShare: 0.49 };
  bandedTier(out, tower, 70.0, 84.1, { ...design, glassShare: 0.62, floor: 4.6, close: false });
  bandedTier(out, tower, 84.1, 136.95, { ...design, close: false });
  bandedTier(out, top, 136.83, 146.97, { ...design, glassShare: 0.38 });
  const arch = out.at(-638.45, 0, 460.91, Math.PI);
  const width = 6.9;
  const head = 82.55;
  if (out.lod < 2) {
    arch.use(terra).wall(-width / 2 - 0.42, width / 2 + 0.42, 70.23, 83.15, [
      aperture(0, 70.37, width, head - 70.37, {
        head: 'arch',
        fill: 'fixed',
        depth: 0.09,
        frame: darkMetal,
        glass,
        panes: [4, 4],
      }),
    ]);
    windowHead(arch, terra, 0, head - width / 2, width / 2, width / 2, 0.33);
    label(arch, 0, 72.62, 0.11, 5.0, 0.49, 'ATCO CENTRE', { letters: 'grotesk' });
  }
});
