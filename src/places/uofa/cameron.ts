// @ts-nocheck
import { campus, pane } from './kit.ts';

const brick = { surface: 'brick.old', tint: [236, 244, 224], wear: 0.25 };
const dark = { surface: 'brick.old', tint: [176, 176, 164], wear: 0.25 };
const taupe = { surface: 'paint.matt', tint: [172, 158, 154], wear: 0.12 };
const pale = { surface: 'paint.matt', tint: [204, 202, 204], wear: 0.15 };
const gold = { surface: 'paint.matt', tint: [186, 146, 68], wear: 0.12 };
const frame = { surface: 'paint.matt', tint: [150, 142, 138], wear: 0.15 };
const joint = { surface: 'paint.matt', tint: [96, 90, 88], wear: 0.1 };
const roofing = { surface: 'roof.gravel', tint: [226, 224, 218] };
const G = 71.6;
const TOP = 93.75;
const run = (out, a, b) => [
  out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0])),
  Math.hypot(b[0] - a[0], b[1] - a[1]),
];
const rows = [
  [89.2, 90.5],
  [85.5, 86.85],
  [81.75, 83.15],
  [77.95, 79.4],
  [72.5, 76.2],
];

function brickSkin(wall, long, bays, { porch } = {}) {
  const lod = wall.lod;
  const pier = 1.15;
  const w = (long - pier) / bays;
  wall.use(brick).wall(0, long, 91.95, TOP, []);
  for (let i = 0; i <= bays; i++) {
    const x = i * w;
    const foot = porch && porch(x) ? 77.3 : G - 0.8;
    if (lod === 2) wall.use(brick).wall(x, x + pier, foot, 91.95, []);
    else {
      for (const s of [0, 0.64])
        wall.use(brick).box(x + s + 0.255, foot, -0.1, 0.51, 91.95 - foot, 0.5, ['back', 'top']);
      wall.use(dark).wall(x + 0.5, x + 0.66, foot, 91.95, []);
    }
    if (i === bays) break;
    const [a, b] = [x + pier, x + w];
    const m = (a + b) / 2;
    const back = wall.at(0, 0, lod === 2 ? 0 : -0.3);
    let y = 91.95;
    for (const [k, [p, q]] of rows.entries()) {
      const open = porch && porch(m) && k === 4;
      back.use(open ? brick : taupe).wall(a, b, open ? 77.3 : q, y, []);
      if (lod === 0 && !open) {
        back
          .at(0, 0, 0.006)
          .use(joint)
          .wall(m - 0.02, m + 0.02, q, y, []);
        if (y - q > 2)
          back
            .at(0, 0, 0.006)
            .use(joint)
            .wall(a, b, (y + q) / 2 - 0.02, (y + q) / 2 + 0.02, []);
        back
          .at(0, 0, 0.1)
          .use(joint)
          .wall(a, b, q - 0.02, q + 0.1, []);
      }
      y = p;
      if (open) continue;
      if (lod === 2) back.use({ surface: 'glass.dark', tint: [140, 148, 158] }).wall(a, b, p, q, []);
      else
        pane(back, a, b, p, q, -0.05, {
          n: 2,
          m: k === 4 ? 2 : 1,
          frame,
          glass: { room: k === 4 ? 'books' : 'office', mirror: 0.35 },
        });
    }
    if (!(porch && porch(m))) back.use(taupe).wall(a, b, G - 0.8, 72.5, []);
  }
}

function goldSkin(wall, long, porch = 0) {
  const lod = wall.lod;
  const n = Math.max(1, Math.round(long / 6.1));
  const w = long / n;
  wall.use(gold).wall(0, long, TOP - 0.25, TOP, []);
  wall.use(pale).wall(0, long, rows[0][1], TOP - 0.25, []);
  for (let k = 0; k < 4; k++) wall.use(pale).wall(0, long, rows[k + 1][1], rows[k][0], []);
  const end = long - porch;
  wall.use(pale).wall(0, end, G - 0.8, 72.5, []);
  if (porch) wall.use(brick).wall(end, long, 77.3, 77.95, []);
  for (const [k, [p, q]] of rows.entries()) {
    if (lod === 2) {
      wall.use({ surface: 'glass.dark', tint: [140, 148, 158] }).wall(0, k === 4 ? end : long, p, q, []);
      continue;
    }
    for (let i = 0; i < n - (k === 4 && porch ? 1 : 0); i++) {
      wall.use(pale).wall(i * w, i * w + 0.36, p, q, []);
      const s = (w - 0.36) / 4;
      for (let j = 0; j < 4; j++) {
        const [a, b] = [i * w + 0.36 + j * s, i * w + 0.36 + (j + 1) * s];
        const cut = j === 0 ? a + s * 0.3 : j === 3 ? b - s * 0.3 : null;
        for (const [c, d] of cut
          ? [
              [a, cut],
              [cut, b],
            ]
          : [[a, b]])
          pane(wall, c, d, p, q, -0.02, { frame: gold, glass: { room: k === 4 ? 'books' : 'office', mirror: 0.12 } });
      }
    }
    if (lod === 0)
      for (const y of [p - 0.04, q - 0.02]) wall.use(gold).box(long / 2, y, 0.05, long, 0.07, 0.12, ['back']);
  }
  if (lod === 2) return;
  for (let i = 0; i <= n; i++)
    for (const j of i === n ? [0] : [0, 0.36, ...[1, 2, 3].map((q) => 0.36 + (q * (w - 0.36)) / 4)])
      wall.use(gold).box(Math.min(long, i * w + j), G - 0.8, 0.09, 0.11, TOP - G + 0.8, 0.2, ['back', 'bottom']);
}

const ring = [
  [-2134, 2003.8],
  [-2134, 1961.6],
  [-2140.9, 1961.6],
  [-2140.9, 1942.4],
  [-2163.8, 1942.4],
  [-2163.8, 1939.8],
  [-2170.4, 1939.8],
  [-2170.4, 1942.4],
  [-2181, 1942.4],
  [-2181, 1961.8],
  [-2186.6, 1961.8],
  [-2186.6, 2004],
];

export const cameron = campus({
  id: 'uofa-cameron-library',
  name: 'Donald E. Cameron Library',
  at: [-2161, 1973],
  base: G,
  radius: 52,
  height: 27,
  replaces: [227347],
  stop: [
    [...ring],
    [
      [-2193.6, 1965],
      [-2186.6, 1965],
      [-2186.6, 2004],
      [-2193.6, 2000],
    ],
  ],
  build(out) {
    const lod = out.lod;
    const porch = 10.7;
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      const [wall, long] = run(out, a, b);
      const dir = Math.abs(b[0] - a[0]) < 0.5 ? (b[1] > a[1] ? 'w' : 'e') : b[0] > a[0] ? 's' : 'n';
      const tower = a[1] < 1941 || b[1] < 1941;
      if (tower) wall.use(brick).wall(0, long, G - 0.8, 92.6, []);
      else if (dir === 'e' && long > 40) brickSkin(wall, long, 9, { porch: (x) => x < porch });
      else if (dir === 'e') brickSkin(wall, long, 4);
      else if (dir === 's') goldSkin(wall, long, 5.2);
      else if (b[1] < 1961.7 || a[1] < 1961.7) brickSkin(wall, long, Math.max(1, Math.round(long / 4.7)));
      else goldSkin(wall, long);
    }
    out.use(roofing).face([...ring].map(([x, z]) => [x, 92.5, z]));
    for (let i = 0; i < ring.length; i++) {
      const [w, long] = run(out, ring[(i + 1) % ring.length], ring[i]);
      if (lod < 2) w.at(0, 0, 0.45).use(brick).wall(0, long, 92.5, TOP, []);
    }
    const [x0, z0] = [-2139.2, 1993.4];
    out.use(pale).face([
      [x0, 77.3, z0],
      [-2134, 77.3, z0],
      [-2134, 77.3, 2003.8],
      [x0, 77.3, 2003.8],
    ]);
    run(out, [x0, z0], [-2134, z0])[0]
      .use(brick)
      .wall(0, 5.2, G - 0.8, 77.3, []);
    const [door] = run(out, [x0, 2003.8], [x0, z0]);
    door.use(brick).wall(0, 10.4, G - 0.8, 77.3, []);
    if (lod < 2) {
      for (const [p, q] of [
        [72.1, 74.6],
        [74.7, 76.9],
      ])
        for (let i = 0; i < 5; i++)
          pane(door, 1.8 + i * 1.35, 3.1 + i * 1.35, p, q, 0.04, { frame: pale, glass: { room: 'lobby', lit: 0.7 } });
      for (const [x, z] of [
        [-2134.6, 2003.2],
        [-2134.6, 1998.4],
      ])
        out.use(brick).box(x, G - 0.8, z, 1.1, 77.3 - G + 0.8, 1.1, ['top', 'bottom']);
      const post = out.at(-2126.5, 0, 2004.6, -Math.PI / 2);
      post.use(joint).box(0, G - 0.6, 0, 0.55, 3.6, 0.35);
      for (const yaw of [0, Math.PI])
        post
          .at(0, 0, 0, yaw)
          .at(0.03, 72.9, 0.18, 0, 0, Math.PI / 2)
          .sign(0, 0, 0, 1.9, 0.32, {
            text: 'Cameron Library',
            letters: 'grotesk.bold',
            board: null,
            ink: [240, 240, 240],
            raised: 0.004,
          });
    }
    const [pw, pe, pn, ps] = [-2180, -2139, 1967.3, 1999.6];
    const zig = [];
    for (let z = 1968.8; z < 1999; z += 3) zig.push([z, Math.round((z - 1968.8) / 3) % 2 ? 97.6 : 96.9]);
    const line = [[pn, 97.2], ...zig, [ps, 97.1]];
    const nx = [-2172.2, -2146.8];
    for (let i = 0; i + 1 < line.length; i++) {
      const [[z, y], [q, h]] = [line[i], line[i + 1]];
      out.use(roofing).face([
        [pw - 0.5, y, z],
        [pw - 0.5, h, q],
        [pe + 0.5, h, q],
        [pe + 0.5, y, z],
      ]);
      if (lod < 2)
        for (const [x, s] of [
          [pw - 0.5, -1],
          [pe + 0.5, 1],
        ]) {
          const p = [
            [x, y - 0.35, z],
            [x, h - 0.35, q],
            [x, h, q],
            [x, y, z],
          ];
          out.use(pale).face(s < 0 ? p : p.reverse());
        }
      for (const [x, s] of [
        [pw, -1],
        [pe, 1],
      ]) {
        const p = [
          [x, 92.4, z],
          [x, 92.4, q],
          [x, h - 0.2, q],
          [x, y - 0.2, z],
        ];
        out.use(joint).face(s < 0 ? p : p.reverse());
      }
    }
    for (const [a, b] of [
      [
        [pw, ps],
        [pe, ps],
      ],
      [
        [pe, pn],
        [pw, pn],
      ],
    ]) {
      const [w, long] = run(out, a, b);
      w.use(joint).wall(0, long, 92.4, 97.2, []);
    }
    const north = [
      [nx[0], pn],
      [nx[0], 1955.9],
      [nx[1], 1955.9],
      [nx[1], pn],
    ];
    for (let i = 0; i < 3; i++) {
      const [w, long] = run(out, north[i + 1], north[i]);
      w.at(0, 0, 0).use(joint).wall(0, long, 92.4, 97.1, []);
      const [v] = run(out, north[i], north[i + 1]);
      v.use(joint).wall(0, long, 92.4, 97.1, []);
    }
    out.use(roofing).face([
      [nx[0] - 0.4, 97.15, 1955.5],
      [nx[0] - 0.4, 97.15, pn],
      [nx[1] + 0.4, 97.15, pn],
      [nx[1] + 0.4, 97.15, 1955.5],
    ]);
    out.use(brick).prism(
      [
        [-2193.6, 1965],
        [-2186.6, 1965],
        [-2186.6, 2004],
        [-2188, 2004],
        [-2193.6, 2000.6],
      ],
      G - 0.8,
      78,
    );
    out.use(brick).box(-2171.2, G - 0.8, 2005.4, 5.8, 94 - G + 0.8, 3.2, ['bottom']);
  },
});
