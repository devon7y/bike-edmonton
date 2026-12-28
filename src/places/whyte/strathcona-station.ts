// @ts-nocheck
import { sides } from '../uofa/kit.ts';
import { aperture, finish, label, streetLandmark, strip } from './street-kit.ts';

const survey = {
  id: 217270,
  name: 'Strathcona Station',
  key: 'strathcona-station',
  at: [-216.9, 3054.4],
  ground: 71.9,
  top: 83.6,
  ring: [
    [-205.63, 3083.72],
    [-209.75, 3047.39],
    [-206.78, 3043.54],
    [-207.31, 3038.84],
    [-211.01, 3036.29],
    [-212.42, 3023.89],
    [-228.69, 3025.73],
    [-221.91, 3085.56],
  ],
};

const brick = finish('brick.brown', [146, 87, 64]);
const stone = finish('stone.rusticated', [184, 167, 142]);
const roofing = finish('roof.slate', [122, 113, 100]);
const wood = finish('wood.painted', [104, 87, 66]);
const glass = { tint: [144, 154, 142], room: 'hall', mirror: 0.2 };

export const strathconaStation = streetLandmark(survey, (out) => {
  const ground = survey.ground;
  const eaves = 76.31;
  sides(out, survey.ring, (wall, length, i) => {
    const windows = [];
    if (i === 0 || i === 6 || i === 7 || i === 5) {
      const bays = Math.max(2, Math.floor(length / 4.4));
      for (let j = 0; j < bays; j++) {
        const x = (length * (j + 0.5)) / bays;
        const door = (i === 6 && (j === 3 || j === 7)) || (i === 0 && j === 4);
        const y = door ? ground + 0.06 : ground + 0.84;
        const w = door ? 1.7 : 1.45;
        const high = door ? 2.74 : 2.15;
        windows.push(aperture(x, y, w, high, { fill: door ? 'doors' : 'sash', head: 'segment', frame: wood, glass }));
        if (wall.lod < 2 && !door) strip(wall.use(stone), x - w / 2 - 0.13, x + w / 2 + 0.13, y - 0.14, 0.15, 0.17);
      }
    }
    wall.use(brick).wall(0, length, ground - 0.34, eaves, windows);
    strip(wall.use(stone), 0, length, ground - 0.28, 0.77, 0.095);
    strip(wall.use(wood), 0, length, eaves - 0.12, 0.21, 0.18);
    if (i === 6) label(wall, length * 0.27, 75.55, 0.17, 10.3, 0.58, 'STRATHCONA', { ink: [223, 210, 180] });
  });
  const axis = out.at(-217.25, 0, 3054.86, Math.PI * 0.535);
  axis.use(roofing).roof('hip', 60.34, 16.12, eaves, 4.31, { over: 0.82 });
  const upper = out.at(-216.14, 0, 3048.22, Math.PI * 0.535);
  upper.use(brick).box(0, 77.74, 0, 24.32, 2.1, 10.52, ['bottom']);
  upper.use(roofing).roof('hip', 24.5, 11.1, 79.83, 3.77, { over: 0.39 });
  const bay = out.at(-209.04, 0, 3040.88);
  for (let i = 0; i < 6; i++) {
    const side = bay.at(0, 0, 0, (i * Math.PI) / 3).at(0, 0, 2.31);
    side.use(stone).wall(-1.4, 1.4, 75.39, 80.12, [aperture(0, 77.31, 0.92, 1.78, { frame: wood, glass })]);
    strip(side.use(wood), -1.42, 1.42, 79.83, 0.35, 0.21);
  }
  bay.use(roofing).lathe(
    0,
    80.1,
    0,
    [
      [2.78, 0],
      [2.63, 0.17],
      [0.17, 2.83],
      [0, 3.03],
    ],
    6,
  );
  for (const [x, z] of [
    [-220.43, 3057.28],
    [-217.12, 3034.62],
  ])
    out.use(brick).box(x, 79.32, z, 0.76, 3.88, 0.8, ['bottom']);
});
