// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { box, flat, louvre, mullion, pane } from './south-kit.ts';

const concrete = { surface: 'concrete', tint: [186, 181, 166], wear: 0.4 };
const joint = { surface: 'concrete', tint: [136, 131, 118], wear: 0.5 };
const dark = { tint: [74, 80, 86], mirror: 0.4 };
const ground = 73;

function joints(wall, length, y0, y1) {
  if (wall.lod > 0) return;
  const ink = wall.use(joint);
  for (let y = y0 + 4.2; y < y1; y += 4.2) flat(ink, 0, length, y - 0.03, y + 0.03, 0.012);
  const n = Math.max(1, Math.round(length / 1.3));
  for (let i = 1; i < n; i++) flat(ink, (length * i) / n - 0.02, (length * i) / n + 0.02, y0, y1, 0.012);
}

export const medicalSciences = campus({
  id: 'uofa-medical-sciences',
  name: 'Medical Sciences Building',
  at: [-2200, 2504],
  base: 73.2,
  radius: 72,
  height: 50,
  replaces: [227236],
  stop: [box(-2266, -2134, 2490, 2513.5), box(-2266.4, -2251, 2513, 2525.4)],
  build(out, lod) {
    const body = box(-2264.8, -2141, 2490.2, 2513.4);
    sides(out, body, (wall, length, i) => {
      flat(wall.use(concrete), 0, length, ground, 115.6);
      joints(wall, length, ground, 115.6);
      if (i === 2) return;
      const n = Math.max(1, Math.round(length / 9));
      for (let f = 0; f < 8; f++)
        for (let k = 0; k < n; k++)
          pane(wall, (length * k) / n + 1, (length * (k + 1)) / n - 1, 76 + f * 4.6, 77.9 + f * 4.6, 1.5, dark, {
            z: 0.03,
            frame: mullion,
          });
      for (let k = 0; k < n && lod < 2; k++)
        louvre(wall, (length * k) / n + 1.2, (length * (k + 1)) / n - 1.2, 112.6, 114.4);
    });
    roof(out.use(concrete), body, 115, { parapet: 0.6 });
    house(out.use(concrete), box(-2245, -2168, 2492, 2507.6), 115, 118.8, 'roof.gravel');
    for (const ring of [box(-2266.4, -2253.6, 2513, 2525.4), box(-2146, -2133.6, 2504, 2519.6)]) {
      sides(out, ring, (wall, length, i) => {
        flat(wall.use(concrete), 0, length, ground, 121.4);
        joints(wall, length, ground, 121.4);
        if (i === 0) flat(wall.use({ surface: 'paint.matt', tint: [34, 34, 34] }), 3.4, 4.1, 79, 121.4, 0.03);
      });
      roof(out.use(concrete), ring, 121, { parapet: 0.4 });
    }
    const low = box(-2222, -2181, 2513, 2525);
    sides(out, low, (wall, length) => {
      flat(wall.use(concrete), 0, length, ground, 86.8);
      pane(wall, 1, length - 1, 80.5, 83.4, 1.6, dark, { z: 0.03, frame: mullion });
    });
    roof(out.use(concrete), low, 86.5, { parapet: 0.3 });
  },
});
