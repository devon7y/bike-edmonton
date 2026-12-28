// @ts-nocheck

import { facing, pane, roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, shopGlass, storefront, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217269,
  name: 'The Station on Whyte',
  key: 'station-on-whyte',
  at: [-180.8, 2989.2],
  ground: 71.89,
  top: 87.47,
  ring: [
    [-190.41, 2945.98],
    [-202.64, 2947.28],
    [-202.5, 2948.58],
    [-202.92, 2948.62],
    [-183.98, 3126.42],
    [-164.58, 3124.36],
    [-174.91, 3027.42],
    [-174.14, 3027.34],
    [-174.55, 3023.48],
    [-175.32, 3023.56],
    [-176.06, 3016.64],
    [-174.99, 3016.54],
    [-175.38, 3012.85],
    [-176.45, 3012.96],
    [-176.73, 3010.38],
    [-175.8, 3010.29],
    [-176.6, 3002.72],
    [-177.53, 3002.83],
    [-177.93, 2999.07],
    [-176.84, 2998.95],
    [-177.43, 2993.4],
    [-178.53, 2993.52],
    [-178.8, 2990.92],
    [-177.55, 2990.79],
    [-177.99, 2986.68],
    [-179.24, 2986.81],
    [-180.16, 2978.21],
    [-179.04, 2978.09],
    [-180.61, 2963.37],
    [-181.73, 2963.49],
    [-182.22, 2958.79],
    [-180.88, 2958.65],
    [-181.35, 2954.21],
    [-182.7, 2954.36],
    [-183.06, 2950.94],
    [-181.78, 2950.81],
    [-182.22, 2946.73],
    [-183.5, 2946.87],
    [-183.53, 2946.55],
    [-190.28, 2947.28],
  ],
};

const sage = finish('wood.painted', [133, 150, 129], 0.25);
const brick = finish('brick.face', [135, 70, 62], 0.27);
const cream = finish('panel.stone', [204, 194, 169], 0.23);
const frame = finish('steel.painted', [65, 73, 67], 0.23);
const restaurant = finish('steel.painted', [48, 44, 43], 0.19);
const glass = { tint: [133, 154, 147], mirror: 0.27, room: 'flat' };
const { ground: base, top, ring } = survey;

export const stationOnWhyte = streetLandmark(survey, (out) => {
  const streetFloor = base + 4.16;
  const head = top - 0.28;
  sides(out, ring, (wall, length, i, a, b) => {
    const direction = facing(a, b);
    const retail = [0, 23, 25, 27, 38].includes(i);
    const masonry = direction === 'n' || [27, 35, 36, 37].includes(i);
    const width = length / Math.max(1, Math.round(length / 5.7));
    const openings = [];
    if (retail && length >= 3.9) {
      const shops = Math.round(length / width);
      for (let j = 0; j < shops; j++) {
        const from = j * width + 0.26;
        const to = (j + 1) * width - 0.26;
        storefront(wall, openings, from, to, base + 0.08, base + 3.39, {
          trim: i === 38 ? restaurant : frame,
          name: i === 38 ? 'DORINKU TOKYO' : undefined,
        });
      }
    } else if (wall.lod < 2 && length > 4.8) {
      const count = Math.round(length / 7.6);
      for (let j = 0; j < count; j++)
        openings.push(
          aperture((length * (j + 0.5)) / count, base + 1.05, 1.58, 2.0, {
            frame,
            fill: 'fixed',
            panes: [2, 1],
            glass: shopGlass,
          }),
        );
    }
    wall.use(cream).wall(0, length, base - 0.34, streetFloor, openings);
    const sidings = masonry ? brick : sage;
    if (out.lod === 2 || length < 2.0) {
      wall.use(sidings).wall(0, length, streetFloor, head, []);
      if (length > 7 && direction !== 's') strip(wall.use(cream), 0.13, length - 0.13, streetFloor + 3.38, 0.43, 0.12);
      return;
    }
    strip(wall.use(cream), 0, length, streetFloor - 0.23, 0.23, 0.17);
    const count = Math.max(1, Math.round(length / width));
    const floor = (head - streetFloor) / 3;
    const trim = wall.use(cream);
    const holes = [];
    for (let i = 0; i < count; i++) {
      const x = width * (i + 0.5);
      const clear = Math.min(1.92, width * 0.65);
      for (let j = 0; j < 3; j++) {
        const y = streetFloor + floor * j;
        holes.push(aperture(x, y + 0.74, clear, 2.01, { frame, fill: 'fixed', panes: [2, 1], glass }));
        if ((masonry || direction === 'e') && i % 2 === 0 && width >= 4.2) {
          const setback = 0.89;
          const left = x - clear * 0.76;
          const right = x + clear * 0.76;
          strip(trim, left, right, y + 0.49, 0.15, setback);
          const rail = wall.at(0, 0, setback - 0.045);
          pane(rail, left + 0.05, right - 0.05, y + 0.64, y + 1.46, 0.015, {
            n: 3,
            frame,
            glass: { tint: [143, 162, 159], mirror: 0.27 },
          });
          strip(rail.use(frame), left, right, y + 1.44, 0.065, 0.072);
        }
      }
    }
    wall.use(sidings).wall(0, length, streetFloor, head, holes);
    if (i === 0) label(wall, length * 0.5, streetFloor + 0.41, 0.12, length - 1.27, 0.39, 'THE STATION ON WHYTE');
  });
  roof(out.use(brick), ring, head, { parapet: 0.28, coping: cream });
});
