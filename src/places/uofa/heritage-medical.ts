// @ts-nocheck
import { campus, house, roof, sides } from './kit.ts';
import { box, flat, mullion, pane, pedway, silver } from './south-kit.ts';

const ground = 73.5;
const top = 105.4;
const white = { surface: 'panel.metal', tint: [214, 218, 220], wear: 0.1 };
const green = { tint: [120, 146, 150], mirror: 0.55 };
const gap = { tint: [46, 54, 62], mirror: 0.4 };

function front(wall, length) {
  if (length < 20) {
    flat(wall.use(white), 0, length, ground, top);
    if (length > 8)
      pane(wall, length - 4.4, length - 1.2, 76, top - 1.6, 1.6, green, {
        z: 0.02,
        frame: mullion,
        bars: wall.lod ? [] : Array.from({ length: 13 }, (_, i) => 78.2 + i * 2.05),
      });
    if (wall.lod === 0) for (let y = 77; y < top; y += 3) flat(wall.use(mullion), 0, length, y, y + 0.05, 0.015);
    return;
  }
  const bars =
    wall.lod === 2
      ? []
      : Array.from({ length: 7 }, (_, i) => 78.4 + i * 3.85)
          .flatMap((y) => [y, y + 1.3])
          .filter((y) => y < top - 1);
  pane(wall, 0.9, length - 0.9, ground, top - 0.9, 1.5, green, { frame: { ...white }, bars, wide: 0.09, deep: 0.12 });
  for (const [a, b] of [
    [0, 0.9],
    [length - 0.9, length],
  ])
    flat(wall.use(white), a, b, ground, top, 0.1);
  flat(wall.use(white), 0, length, top - 0.9, top, 0.1);
}

export const heritageMedical = campus({
  id: 'uofa-heritage',
  name: 'Heritage Medical Research Centre',
  at: [-2085, 2449],
  base: 73.5,
  radius: 66,
  height: 34,
  replaces: [227239],
  stop: [box(-2140.6, -2030, 2431, 2467)],
  build(out, lod) {
    for (const ring of [box(-2140.6, -2080.5, 2431, 2467), box(-2071.5, -2037, 2431, 2467)]) {
      sides(out, ring, (wall, length) => front(wall, length));
      roof(out.use(white), ring, top - 0.3, { parapet: 0.3 });
    }
    for (const ring of [box(-2081, -2071, 2435.8, 2462.6), box(-2037.5, -2029.5, 2435.8, 2462.2)]) {
      sides(out, ring, (wall, length) =>
        pane(wall, 0, length, ground, top - 0.4, 1.6, gap, {
          frame: mullion,
          bars: lod ? [] : [78, 82, 86, 90, 94, 98, 102],
        }),
      );
      roof(out.use(white), ring, top - 0.4, { parapet: 0.2 });
    }
    house(out.use(silver), box(-2119.5, -2113, 2437, 2448), 105, 107.4, 'roof.gravel');
    house(out.use(silver), box(-2077, -2070, 2444, 2453), 105, 108.4, 'roof.gravel');
    if (lod === 0)
      for (let x = -2139; x < -2037; x += 3)
        if (x < -2081 || x > -2071) for (const z of [2431.4, 2466.6]) out.use(silver).box(x, 105.3, z, 0.8, 1.5, 0.35);
    pedway(out, [-2134.2, 2431.2], [-2133.6, 2388.6], 79.6, 84.7, 4.4, {
      metal: white,
      glass: { tint: [62, 70, 78], mirror: 0.5 },
      pier: { surface: 'concrete', tint: [214, 210, 200] },
      piers: [5.5, 37],
      low: 1.2,
      high: 1,
      bay: 1.9,
      thick: 1.4,
    });
  },
});
