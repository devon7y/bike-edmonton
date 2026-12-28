// @ts-nocheck
import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, strip } from '../whyte/street-kit.ts';

const limestone = finish('concrete.precast', [204, 197, 178], 0.3);
const concrete = finish('concrete.precast', [155, 154, 145], 0.31);
const shadow = finish('paint.gloss', [64, 76, 82], 0.22);
const frame = finish('steel.painted', [67, 74, 71], 0.27);
const office = { tint: [121, 135, 137], mirror: 0.38, room: 'office' };
const retail = { tint: [149, 157, 146], mirror: 0.22, room: 'shop' };

export function atbGrid(out, ring, ground, top, storeys, { crown, arcade } = {}) {
  const foyer = ground + 5.27;
  const frieze = top - 2.35;
  sides(out, ring, (wall, length) => {
    if (length < 3.2) {
      wall.use(limestone).wall(0, length, ground - 0.42, top, []);
      return;
    }
    const near = wall.lod < 2;
    const bays = Math.max(1, Math.round(length / 2.86));
    const levels = near ? storeys : Math.ceil(storeys / 2);
    const step = (frieze - foyer) / levels;
    const sill = near ? 0.67 : 1.01;
    const pier = near ? 0.52 : 0.75;
    const width = length / bays;

    const plinth = wall.use(concrete);
    plinth.wall(0, length, ground - 0.46, ground + 0.36, []);
    if (arcade && near) {
      pane(wall, 0.39, length - 0.39, ground + 0.36, foyer, -0.12, {
        n: Math.max(1, bays * 2),
        m: 2,
        frame,
        glass: retail,
      });
      for (let x = width; x < length - 0.5; x += width)
        strip(plinth, x - 0.2, x + 0.2, ground + 0.31, foyer - ground, 0.45);
    } else wall.use(shadow).wall(0, length, ground + 0.36, foyer, []);

    for (let floor = 0; floor < levels; floor++) {
      const y = foyer + floor * step;
      if (near) pane(wall, 0, length, y + sill, y + step, -0.17, { n: bays, frame, glass: office });
      else wall.use(shadow).wall(0, length, y + sill, y + step, []);
      const band = wall.use(limestone);
      if (near) strip(band, 0, length, y, sill, 0.24);
      else band.wall(0, length, y, y + sill, []);
    }
    const fins = wall.use(limestone);
    for (const index of Array.from({ length: bays + 1 }, (_, i) => i)) {
      const x = index * width;
      const left = Math.max(0, x - pier / 2);
      const right = Math.min(length, x + pier / 2);
      strip(fins, left, right, foyer, frieze - foyer, 0.32);
    }
    fins.wall(0, length, frieze, top - 0.25, []);
    if (crown && length > 19)
      label(wall, length / 2, top - 1.43, 0.071, 10.46, 1.57, crown, { ink: [53, 91, 76], letters: 'grotesk.wide' });
  });
  roof(out.use(limestone), ring, top - 0.25, { parapet: 0.25, coping: concrete });
}
