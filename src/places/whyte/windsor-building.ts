// @ts-nocheck

import { aperture, cornice, finish, label, masonry, storefront, strip } from './street-kit.ts';

const survey = {
  id: 227681,
  name: 'Windsor Building',
  key: 'windsor-building',
  at: [-1351.4, 2417.3],
  ground: 73.15,
  top: 84.13,
  ring: [
    [-1330.5, 2409.37],
    [-1347.54, 2409.41],
    [-1358.39, 2409.79],
    [-1370.86, 2409.93],
    [-1370.6, 2432.97],
    [-1330.25, 2432.52],
  ],
};

const stucco = finish('stucco', [202, 184, 142], 0.3);
const band = finish('stucco', [188, 169, 126]);
const bronze = finish('steel.painted', [83, 64, 42]);
const cafe = finish('steel.painted', [126, 90, 45]);
const canvas = finish('cloth', [202, 159, 55]);
const { ground: base, top } = survey;
const levels = [{ y: base + 5.86, h: 1.81, head: 'segment' }];
const street = { frame: bronze, trim: band, levels, bands: [base + 5.2] };
export const windsorBuilding = masonry(survey, {
  material: stucco,
  trim: band,
  parapet: 0.55,
  edges: {
    2: {
      ...street,
      bays: 4,
      width: 1.23,
      details(wall, length, holes) {
        storefront(wall, holes, 0.5, length - 0.49, base, base + 3.4, { name: 'PHOBULOUS', trim: bronze });
      },
    },
    3: {
      ...street,
      bays: 7,
      width: 1.62,
      details(wall, length, holes) {
        const step = (length - 0.68) / 5;
        for (let i = 0; i < 5; i++) {
          if (i === 0) storefront(wall, holes, 0.36, step, base, base + 3.42, { trim: bronze });
          else
            holes.push(
              aperture(0.36 + (i + 0.5) * step, base + 0.71, step * 0.75, 2.47, { fill: 'fixed', frame: bronze }),
            );
        }
        cornice(wall, length, top - 1.8, band, { tall: 0.43, deep: 0.19 });
      },
    },
    4: {
      ...street,
      bays: 12,
      width: 1.3,
      details(wall, length, holes) {
        storefront(wall, holes, 0.5, 11.65, base, base + 3.4, {
          trim: cafe,
          awning: canvas,
        });
        label(wall, 6.1, base + 4.27, 0.04, 10.4, 0.43, 'REMEDY CAFE', {
          ink: [243, 218, 142],
          board: [126, 90, 45],
        });
        for (let x = 14.2; x < length - 1.15; x += 2.94) {
          holes.push(aperture(x, base + 0.85, 1.75, 2.48, { frame: bronze, fill: 'fixed' }));
        }
        strip(wall.use(band), 0, length, base + 4.12, 0.19, 0.13);
      },
    },
  },
  build(out) {
    out.use(stucco).box(-1367.9, top - 0.09, 2413.5, 7.6, 0.62, 8.2);
    out.use(band).box(-1367.9, top + 0.51, 2413.5, 7.75, 0.15, 8.37);
  },
});
