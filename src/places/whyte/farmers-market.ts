// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217242,
  name: 'Old Strathcona Farmers’ Market',
  key: 'farmers-market',
  at: [-301.2, 2766.3],
  ground: 71.1,
  top: 79.6,
  ring: [
    [-281.76, 2723.15],
    [-308.97, 2723.61],
    [-309.34, 2721.07],
    [-325.31, 2721.24],
    [-325.25, 2726.39],
    [-322.73, 2729.74],
    [-321.91, 2771.58],
    [-322.08, 2810.78],
    [-280.08, 2810.56],
    [-279.53, 2725.79],
  ],
};

const brick = finish('brick.brown', [140, 94, 76]);
const teal = finish('steel.painted', [59, 119, 119]);
const cream = finish('concrete.precast', [201, 187, 166]);
const dark = finish('panel.metal', [78, 85, 84]);
const glass = { tint: [124, 161, 157], room: 'market', mirror: 0.16 };

export const farmersMarket = streetLandmark(survey, (out) => {
  sides(out, survey.ring, (wall, length, i) => {
    const y = 71.0;
    const openings = [];
    const streetSide = i === 8 || i === 7 || i === 0 || i === 2;
    if (streetSide) {
      const pairs = Math.max(2, Math.floor(length / 4.5));
      for (let j = 0; j < pairs; j++) {
        const x = ((j + 0.5) * length) / pairs;
        const door = (i === 8 && j === 9) || (i === 7 && j === 4);
        openings.push(
          aperture(x, y + (door ? 0.08 : 2.11), door ? 3.05 : 2.32, door ? 3.56 : 1.94, {
            fill: door ? 'doors' : 'fixed',
            frame: teal,
            glass,
            panes: [3, 2],
          }),
        );
        if (wall.lod < 2 && !door) strip(wall.use(cream), x - 1.31, x + 1.31, y + 1.94, 0.13, 0.18);
      }
      strip(wall.use(cream), 0, length, 75.61, 0.18, 0.13);
      if (i === 8 || i === 7) {
        const x = i === 8 ? length * 0.5 : length * 0.5;
        label(wall, x, 75.22, 0.036, Math.min(length * 0.63, 26), 0.72, 'OLD STRATHCONA FARMERS’ MARKET', {
          ink: [225, 220, 198],
          letters: 'grotesk.wide',
        });
        wall.use(teal).box(x, 74.05, 0.6, Math.min(6.8, length * 0.33), 0.22, 1.2, ['back']);
      }
    }
    wall.use(brick).wall(0, length, y - 0.39, 76.72, openings);
  });
  roof(out.use(brick), survey.ring, 76.37, { parapet: 0.35, coping: cream });
  const monitor = out.at(-306.0, 0, 2765.32, Math.PI / 2);
  monitor.use(dark).box(0, 76.4, 0, 53.6, 1.28, 4.62, ['bottom']);
  if (out.lod < 2) monitor.use(teal).box(0, 77.13, 2.32, 51.4, 0.38, 0.071, ['back']);
  monitor.use(dark).roof('gable', 54.0, 4.8, 77.66, 1.94, { over: 0.17 });
});
