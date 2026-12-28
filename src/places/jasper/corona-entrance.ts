// @ts-nocheck

import { pane, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228668,
  name: 'Corona LRT entrance',
  key: 'corona-entrance',
  at: [-900.4, 414.3],
  ground: 66.74,
  top: 71.07,
  ring: [
    [-904.46, 406.82],
    [-904.37, 421.82],
    [-896.35, 421.76],
    [-896.45, 406.77],
  ],
};

const teal = finish('panel.metal', [52, 110, 112], 0.24);
const rib = finish('steel.painted', [207, 212, 203], 0.27);
const shadow = finish('paint.gloss', [67, 104, 106], 0.22);
const frame = finish('steel.painted', [75, 96, 94], 0.24);
const concrete = finish('concrete.precast', [175, 169, 153], 0.33);
const glass = { tint: [125, 155, 145], mirror: 0.31, room: 'lobby' };
const { ground: base, ring, top } = survey;

export const coronaEntrance = streetLandmark(survey, (out) => {
  const eaves = base + 2.49;
  sides(out, ring, (wall, length, i) => {
    const z = -0.015;
    strip(wall.use(concrete), 0, length, base - 0.36, 0.69, 0.11);
    if (wall.lod < 2)
      pane(wall, 0.04, length - 0.04, base + 0.33, eaves, z, {
        n: Math.round(length / 1.49),
        m: 2,
        frame,
        glass,
      });
    else wall.use(shadow).wall(0, length, base + 0.33, eaves, []);
    strip(wall.use(teal), 0, length, eaves - 0.19, 0.24, 0.13);
    if (i === 1 || i === 3) {
      const head = wall.use(teal);
      head.box(length / 2, eaves - 0.63, 0.13, length * 0.86, 0.5, 0.22, ['back']);
      label(wall, length * 0.49, eaves - 0.38, 0.25, length * 0.68, 0.36, 'CORONA', {
        ink: [237, 238, 222],
        letters: 'grotesk.wide',
      });
    }
  });
  const centre = (ring[0][0] + ring[3][0]) / 2;
  const radius = (ring[3][0] - ring[0][0]) / 2 + 0.12;
  const near = ring[3][1] - 0.11;
  const far = ring[2][1] + 0.11;
  const segments = out.lod === 2 ? 8 : 15;
  const point = (angle, z, lip = 0) => [
    centre + (radius + lip) * Math.cos(angle),
    eaves + (top - eaves + lip) * Math.sin(angle),
    z,
  ];
  for (let j = 0; j < segments; j++) {
    const a = (Math.PI * j) / segments;
    const b = (Math.PI * (j + 1)) / segments;
    out.use(teal).face([point(a, near), point(b, near), point(b, far), point(a, far)]);
    const archY = eaves - 0.025;
    out
      .use(shadow)
      .face([[point(a, near)[0], archY, near], [point(b, near)[0], archY, near], point(b, near), point(a, near)]);
    out
      .use(shadow)
      .face([[point(a, far)[0], archY, far], [point(b, far)[0], archY, far], point(b, far), point(a, far)].reverse());
    for (const z of out.lod < 2 ? [near, near + 3.5, near + 7.22, far - 3.44, far] : [near, far]) {
      out
        .use(rib)
        .face([
          point(a, z - 0.079, 0.048),
          point(b, z - 0.079, 0.048),
          point(b, z + 0.079, 0.048),
          point(a, z + 0.079, 0.048),
        ]);
    }
  }
});
