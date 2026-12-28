// @ts-nocheck
import { block } from '../uofa/facade.ts';
import { pane, roof, sides } from '../uofa/kit.ts';
import { finish, label, streetLandmark } from '../whyte/street-kit.ts';

const survey = {
  id: 241237,
  name: 'Art Gallery of Alberta',
  key: 'art-gallery',
  at: [151.9, -61.8],
  ground: 64.8,
  top: 95.3,
  ring: [
    [158.96, -87.23],
    [138.47, -84.95],
    [138.24, -80.3],
    [121.51, -80.92],
    [120.95, -61.34],
    [124.68, -61.08],
    [128.38, -42.37],
    [132.35, -39.88],
    [135.66, -38.33],
    [168.09, -42.3],
    [168.4, -40.71],
    [175.65, -41.63],
    [175.02, -44.78],
    [184.81, -45.82],
    [181.42, -74.9],
    [177.21, -74.49],
    [177.38, -73.03],
    [170.04, -72.24],
    [169.56, -79.41],
    [166.07, -79.04],
    [165.27, -84.89],
    [159.47, -84.36],
  ],
};

const zinc = finish('panel.metal', [76, 88, 104], 0.2);
const fascia = finish('steel.painted', [161, 171, 169], 0.15);
const silver = finish('steel.brushed', [188, 198, 193], 0.15);
const frame = finish('steel.painted', [79, 93, 95], 0.2);
const glass = { tint: [124, 168, 181], room: 'lobby', mirror: 0.34 };

function bend(nodes, time) {
  const i = Math.min(nodes.length - 2, Math.floor(time));
  const t = time - i;
  const p = nodes[Math.max(0, i - 1)];
  const q = nodes[i];
  const r = nodes[i + 1];
  const s = nodes[Math.min(nodes.length - 1, i + 2)];
  return q.map(
    (v, k) =>
      0.5 *
      (2 * v +
        (-p[k] + r[k]) * t +
        (2 * p[k] - 5 * v + 4 * r[k] - s[k]) * t * t +
        (-p[k] + 3 * v - 3 * r[k] + s[k]) * t * t * t),
  );
}

function ribbon(out, edgeA, edgeB) {
  const segments = (edgeA.length - 1) * [6, 4, 2][out.lod];
  const steel = out.use(silver);
  const first = [],
    second = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i * (edgeA.length - 1)) / segments;
    first.push(bend(edgeA, t));
    second.push(bend(edgeB, t));
  }
  for (let i = 0; i < segments; i++) {
    const a = first[i],
      b = first[i + 1],
      c = second[i + 1],
      d = second[i];
    steel.face([a, b, d]);
    steel.face([b, c, d]);
    steel.face([d, b, a]);
    steel.face([d, c, b]);
  }
  if (out.lod === 0) for (const edge of [first, second]) out.use(fascia).tube(edge, 0.055, 5);
}

export const artGallery = streetLandmark(survey, (out) => {
  const wallTop = 77.16;
  sides(out, survey.ring, (wall, length, i) => {
    const clear = [5, 6, 7, 8, 10].includes(i);
    if (!clear) {
      wall.use(zinc).wall(0, length, survey.ground - 0.3, wallTop, []);
      return;
    }
    if (wall.lod === 2) wall.use('glass.dark').wall(0, length, 65.1, wallTop, []);
    else {
      pane(wall, 0, length, 65.1, 71.23, 0, { n: Math.max(1, Math.round(length / 2.4)), m: 3, frame, glass });
      pane(wall, 0, length, 71.23, wallTop, 0, { n: Math.max(1, Math.round(length / 2.4)), m: 3, frame, glass });
    }
  });
  const west = [
    [121.4, -77.6],
    [121.1, -61.4],
    [124.7, -61.1],
    [128.0, -45.1],
    [135.8, -43.1],
    [139.1, -45.0],
    [135.9, -77.3],
  ];
  const upper = [
    [148.4, -84.1],
    [138.4, -81.4],
    [135.2, -73.1],
    [142.4, -57.5],
    [149.3, -49.8],
    [163.7, -54.9],
    [169.5, -67.4],
    [165.3, -82.5],
  ];
  for (const [wing, high] of [
    [west, 86.35],
    [upper, 89.55],
  ]) {
    sides(out, wing, (wall, length) => wall.use(zinc).wall(0, length, wallTop - 0.12, high, []));
    roof(out.use(zinc), wing, high - 0.26, { parapet: 0.26 });
  }
  const sail = out.at(143.5, 0, -38.1, 0.06);
  const face = [
    [-11, 65.08, -0.15],
    [12.3, 65.08, -0.15],
    [9.9, 82.0, -3.2],
    [-8.3, 84.8, -3.8],
  ];
  if (out.lod < 2) sail.glass(face, glass);
  else sail.use('glass.dark').face(face);
  if (out.lod < 2) {
    for (const x of [-8, -4.3, -0.2, 4.1, 8.3, 11.7])
      sail.use(frame).tube(
        [
          [x, 65.1, 0.04],
          [x * 0.82, 81.8, -3.23],
        ],
        0.096,
        5,
      );
    for (const x of [-8, -4.3, -0.2, 4.1, 8.3])
      sail.use(frame).tube(
        [
          [x, 65.25, 0.1],
          [x + 5.7, 77.45, -2.45],
        ],
        0.057,
        4,
      );
    label(sail, 0.8, 67.03, 0.05, 14, 0.54, 'ART GALLERY OF ALBERTA', { letters: 'grotesk' });
  }
  const upperGlass = [
    [-8.1, 80.82, -3.5],
    [8.7, 80.8, -3.1],
    [5.2, 89.4, -6.8],
    [-5.4, 89.9, -7.5],
  ];
  if (out.lod < 2) {
    sail.glass(upperGlass, glass);
    for (let x = -6.8; x < 7.1; x += 2.12)
      sail.use(frame).tube(
        [
          [x, 80.89, -3.29],
          [x * 0.66, 89.46, -7.03],
        ],
        0.071,
        4,
      );
  } else sail.use('glass.dark').face(upperGlass);
  block(out, zinc, 171, 182.8, -70.8, -47.5, 76.3, 80.1);
  ribbon(
    out,
    [
      [124, 75.4, -50],
      [131, 77.1, -36],
      [140, 81.1, -33.2],
      [147, 83.46, -34.4],
      [154, 79.5, -34.8],
      [162, 77.72, -36.5],
      [170, 82.3, -42.8],
    ],
    [
      [123, 70.4, -52],
      [131.2, 69.8, -38.1],
      [141.12, 75.7, -36.3],
      [147.3, 79.97, -37.8],
      [152, 76.31, -38.5],
      [157.7, 67.05, -42.2],
      [161.65, 69.2, -39.5],
    ],
  );
  ribbon(
    out,
    [
      [127.6, 86.6, -60.3],
      [133.1, 88.4, -46.65],
      [138.8, 91.55, -42.1],
      [144.02, 95.3, -47.7],
      [152.8, 91.2, -48.3],
      [159.8, 87.1, -51.45],
      [162.2, 83.8, -58.8],
    ],
    [
      [128.8, 82.5, -52.5],
      [135.8, 83.3, -42.15],
      [140.7, 88.8, -37.4],
      [147.7, 90.3, -41.7],
      [152.5, 87.3, -43.1],
      [154.3, 82.7, -46.1],
      [156.3, 81.73, -55.5],
    ],
  );
});
