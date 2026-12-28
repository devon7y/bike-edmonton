// @ts-nocheck
import { roof, sides } from '../uofa/kit.ts';
import { aperture, cornice, finish, label, streetLandmark, strip } from '../whyte/street-kit.ts';

const survey = {
  id: 228805,
  name: 'St. Joseph’s Basilica',
  key: 'saint-josephs',
  at: [-1708.6, 436.5],
  ground: 63.8,
  top: 89.2,
  ring: [
    [-1742.33, 418.67],
    [-1742.18, 452.64],
    [-1724.57, 452.53],
    [-1724.54, 456.58],
    [-1703.47, 456.46],
    [-1703.53, 445.74],
    [-1699.54, 445.79],
    [-1699.42, 447.06],
    [-1694.49, 447.03],
    [-1694.52, 445.52],
    [-1690.83, 445.5],
    [-1690.82, 447.11],
    [-1686.34, 447.08],
    [-1686.27, 447.64],
    [-1687.71, 447.76],
    [-1688.42, 448.53],
    [-1688.39, 453.28],
    [-1687.33, 454.27],
    [-1682.85, 454.18],
    [-1682.18, 453.35],
    [-1682.14, 449.77],
    [-1681.05, 449.77],
    [-1680.81, 458.12],
    [-1681.77, 458.28],
    [-1681.72, 464.49],
    [-1675.53, 464.4],
    [-1675.56, 459.12],
    [-1676.57, 459.05],
    [-1677.03, 449.31],
    [-1675.4, 449.05],
    [-1675.45, 442.1],
    [-1668.31, 442.05],
    [-1668.41, 429.31],
    [-1675.19, 429.36],
    [-1675.25, 420.89],
    [-1682.75, 420.94],
    [-1682.72, 424.94],
    [-1686.19, 424.97],
    [-1686.2, 423.85],
    [-1691.2, 423.89],
    [-1691.19, 425.11],
    [-1694.39, 425.13],
    [-1694.4, 423.98],
    [-1699.43, 424.01],
    [-1699.43, 424.86],
    [-1703.89, 424.89],
    [-1703.97, 414.52],
    [-1725.52, 414.67],
    [-1725.48, 418.55],
  ],
};
const nave = [
  [-1682.72, 424.94],
  [-1686.19, 424.97],
  [-1691.19, 428.07],
  [-1699.43, 424.86],
  [-1703.89, 424.89],
  [-1706.3, 427.31],
  [-1724.55, 426.99],
  [-1730.73, 432.97],
  [-1731.02, 440.03],
  [-1726.83, 444.87],
  [-1722.9, 445.6],
  [-1716.63, 444.72],
  [-1699.54, 445.79],
  [-1699.42, 447.06],
  [-1694.52, 445.52],
  [-1690.83, 445.5],
  [-1689.56, 447.1],
  [-1686.34, 447.08],
  [-1686.27, 447.64],
  [-1678.36, 446.71],
  [-1676.21, 446.09],
  [-1675.45, 442.1],
  [-1675.19, 429.36],
  [-1675.53, 425.88],
  [-1679.46, 425.15],
  [-1680.81, 426.93],
];

const limestone = finish('stone.ashlar', [189, 181, 160]);
const stone = finish('stone.limestone', [197, 190, 173]);
const slate = finish('roof.slate', [104, 109, 101]);
const copper = finish('steel.painted', [102, 105, 82]);
const oak = finish('wood.varnished', [137, 102, 76]);
const bronze = finish('steel.painted', [90, 86, 70]);
const glass = { tint: [115, 143, 164], room: 'hall', mirror: 0.15 };

function lancet(x, y, w, h) {
  return aperture(x, y, w, h, { head: 'pointed', fill: 'fixed', frame: bronze, glass, panes: [1, 3], depth: 0.27 });
}

export const basilica = streetLandmark(survey, (out) => {
  sides(out, survey.ring, (wall, length, i) => {
    const windows = [];
    if (i === 31) {
      for (const x of [length * 0.23, length * 0.5, length * 0.77])
        windows.push(aperture(x, 65.05, 2.05, 5.1, { head: 'pointed', fill: 'doors', frame: oak, depth: 0.35 }));
      cornice(wall, length, 73.01, stone, { tall: 0.64, deep: 0.38 });
      label(wall, length / 2, 70.5, 0.055, length * 0.92, 0.43, 'ST. JOSEPH’S BASILICA', { ink: [61, 61, 52] });
      wall.use(stone).steps(length / 2, 63.68, 3.7, length, 8, 0.17, 0.41);
    } else if ((i >= 5 && i <= 29) || (i >= 32 && i <= 44)) {
      if (length > 5.4) for (const x of [length * 0.3, length * 0.7]) windows.push(lancet(x, 69.27, 0.96, 4.84));
      if (length > 8) strip(wall.use(stone), 0, length, 74.87, 0.23, 0.21);
    } else if (length > 12) {
      for (let x = 3; x < length - 2; x += 4.8) windows.push(lancet(x, 68.25, 1.24, 4.12));
    }
    wall.use(limestone).wall(0, length, survey.ground - 0.44, 75.64, windows);
  });
  roof(out.use(limestone), survey.ring, 75.54, { parapet: 0.2 });
  sides(out, nave, (wall, length, i, a, b) => {
    const opens = [];
    if (length > 9 && Math.abs(a[0] - b[0]) > length * 0.7) {
      for (let x = 2; x < length - 1.0; x += 4.6) opens.push(lancet(x, 77.02, 1.55, 4.33));
    }
    wall.use(limestone).wall(0, length, 75.55, 82.38, opens);
  });
  roof(out.use(limestone), nave, 82.22, { parapet: 0.18 });
  const axis = out.at(-1702.4, 0, 436.44);
  axis.use(slate).roof('gable', 54.0, 15.61, 82.24, 5.92, { over: 0.09, ends: limestone });
  const front = out.at(-1675.15, 0, 436.34, -Math.PI / 2);
  front
    .use(limestone)
    .wall(-6.71, 6.71, 75.53, 83.36, [
      lancet(-2.02, 76.17, 1.23, 5.73),
      lancet(0, 76.03, 1.3, 6.68),
      lancet(2.02, 76.17, 1.23, 5.73),
    ]);
  front.use(limestone).face([
    [-6.71, 83.34, 0.01],
    [6.71, 83.34, 0.01],
    [0, 88.35, 0.01],
  ]);
  for (const x of [-6.28, 6.28]) {
    front.use(stone).box(x, 75.28, 0.24, 0.78, 7.8, 0.55, ['back']);
    strip(front.use(stone), x - 0.48, x + 0.48, 82.62, 0.51, 0.33);
  }
  front.use(copper).box(0, 88.3, -0.04, 0.17, 0.89, 0.17);
  front.use(copper).box(0, 88.79, -0.04, 0.66, 0.15, 0.17);
});
