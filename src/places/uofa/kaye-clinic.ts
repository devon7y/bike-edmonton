// @ts-nocheck
import { campus, house, outward, roof, sides } from './kit.ts';
import { box, flat, louvre, mullion, pane, soffit } from './south-kit.ts';

const red = { surface: 'panel.stone', tint: [128, 80, 70], wear: 0.12 };
const redLine = { surface: 'paint.matt', tint: [88, 54, 48] };
const sand = { surface: 'panel.stone', tint: [196, 182, 164], wear: 0.2 };
const sandLine = { surface: 'paint.matt', tint: [150, 136, 118] };
const mauve = { surface: 'panel.stone', tint: [164, 142, 136], wear: 0.15 };
const mint = { surface: 'panel.metal', tint: [186, 210, 206], wear: 0.05, gloss: 0.4 };
const white = { surface: 'panel.metal', tint: [222, 226, 228], wear: 0.08 };
const dark = { surface: 'paint.matt', tint: [46, 44, 46] };
const clear = { tint: [182, 192, 182], mirror: 0.24, room: 'lobby' };
const deep = { tint: [88, 100, 102], mirror: 0.32, room: 'office' };

function panels(wall, x0, x1, y0, y1, look, line, w, h, z = 0) {
  flat(wall.use(look), x0, x1, y0, y1, z);
  if (wall.lod > 0) return;
  const ink = wall.use(line);
  const n = Math.max(1, Math.round((x1 - x0) / w));
  for (let i = 1; i < n; i++)
    flat(ink, x0 + ((x1 - x0) * i) / n - 0.03, x0 + ((x1 - x0) * i) / n + 0.03, y0, y1, z + 0.012);
  for (let y = y1 - h; y > y0 + 0.5; y -= h) flat(ink, x0, x1, y - 0.03, y + 0.03, z + 0.012);
}
const ribbons = [82.95, 86.8, 90.65, 94.5, 98.35, 102.2, 106.05];

function gallery(out, lod) {
  const [low, top] = [79.2, 84.3];
  const pier = { surface: 'concrete', tint: [178, 174, 164], wear: 0.3 };
  const open = (wall, a, b) => {
    flat(wall.use(white), a, b, low, low + 1.5, 0.05);
    pane(wall, a, b, low + 1.5, top - 1.3, 1.7, { tint: [120, 150, 146], mirror: 0.35 }, { frame: mullion });
    flat(wall.use(white), a, b, top - 1.3, top, 0.05);
  };
  const green = (wall, a, b, y1 = top) => {
    flat(wall.use(mint), a, b, low, y1);
    pane(wall, a + 0.6, b - 0.6, low + 2, low + 3.4, 1.6, deep, { z: 0.03, frame: mullion });
    if (lod > 0) return;
    const n = Math.max(1, Math.round((b - a) / 1.6));
    for (let k = 0; k <= n; k++)
      flat(wall.use(mullion), Math.max(a, a + ((b - a) * k) / n - 0.03), a + ((b - a) * k) / n + 0.03, low, y1, 0.045);
  };
  const cover = (ring) => {
    out.use(white).face([...outward(ring)].map(([x, z]) => [x, top, z]));
    soffit(out.use(white), ring, low);
  };
  const north = [
    [-2316.9, 2630],
    [-2312.2, 2630],
    [-2312.2, 2682.4],
    [-2317.3, 2682.4],
    [-2317.3, 2648],
    [-2316.9, 2648],
  ];
  sides(out, north, (wall, length, i, a, b) => {
    const [z0, z1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])];
    if (z1 < 2631 || z1 - z0 > 20) green(wall, 0, length);
  });
  cover(north);
  const hall = box(-2317.6, -2299.4, 2682.3, 2709.3);
  sides(out, hall, (wall, length) => {
    flat(wall.use(white), 0, length, low - 0.4, low + 0.9, 0.05);
    pane(
      wall,
      0,
      length,
      low + 0.9,
      85.7,
      1.5,
      { tint: [120, 150, 146], mirror: 0.35 },
      { frame: mullion, bars: lod ? [] : [82.6] },
    );
    flat(wall.use(white), 0, length, 85.7, 86, 0.05);
  });
  soffit(out.use(white), hall, low - 0.4);
  roof(out.use(white), hall, 85.8, { parapet: 0.2 });
  for (const ring of [box(-2317.6, -2311.4, 2682.3, 2709.3), box(-2303.2, -2299.4, 2682.3, 2709.3)])
    house(out.use(white), ring, 85.8, 87, 'roof.gravel');
  const south = [
    [-2316.7, 2709.3],
    [-2311.6, 2709.3],
    [-2310.8, 2828.3],
    [-2336.6, 2828.3],
    [-2336.6, 2823.4],
    [-2316, 2823.4],
  ];
  sides(out, south, (wall, length, i, a, b) => {
    if (length < 5.2 && Math.abs(a[1] - b[1]) < 1) return;
    if (length < 60) return open(wall, 0, length);
    const cut = (length * Math.abs(2799 - a[1])) / Math.abs(b[1] - a[1]);
    if (b[1] > a[1]) {
      green(wall, 0, cut);
      open(wall, cut, length);
    } else {
      open(wall, 0, cut);
      green(wall, cut, length);
    }
  });
  cover(south);
  out.use(pier).box(-2310.1, 72.6, 2826.6, 1, 12.6, 2.8, ['bottom']);
  for (const z of [2634, 2647, 2660, 2676, 2718, 2738, 2758, 2778, 2799])
    out.use(pier).box(-2314, 72.6, z, 3.4, low - 72.6, 0.9, ['bottom', 'top']);
  for (const z of [2686, 2705])
    for (const x of [-2314, -2301.3]) out.use(pier).box(x, 72.2, z, 1, low - 72.6, 1, ['bottom', 'top']);
  out.use(pier).box(-2324, 73.4, 2825.9, 0.9, low - 73.4, 3.4, ['bottom', 'top']);
}

export const kayeClinic = campus({
  id: 'uofa-kaye-clinic',
  name: 'Kaye Edmonton Clinic',
  at: [-2356, 2881],
  base: 74.6,
  radius: 232,
  height: 46,
  replaces: [88940],
  stop: [box(-2384.2, -2339, 2822.6, 2939), box(-2339, -2329, 2848.8, 2884)],
  build(out, lod) {
    const [w, e, n, s] = [-2384.2, -2339.2, 2820.2, 2941.6];
    sides(out, box(w, e, n, s), (wall, length, i) => {
      if (i === 2) {
        for (const [a, b] of [
          [0, 1.6],
          [length - 1.6, length],
        ])
          panels(wall, a, b, 74.6, 120.6, red, redLine, 2, 2.3);
        panels(wall, 1.6, length - 1.6, 118.6, 120.6, red, redLine, 4.5, 2.3);
        const back = wall.at(0, 0, -2.6);
        flat(back.use(dark), 1.6, length - 1.6, 104.5, 118.6);
        flat(back.use(mauve), 1.6, length - 1.6, 74.6, 104.5);
        for (const y of [81, 85.6, 90.2, 94.8, 99.4])
          pane(back, 2.4, length - 2.4, y, y + 2, 1.5, deep, { z: 0.03, frame: mullion });
        if (lod === 0) louvre(back, 4, length - 4, 107, 116.5);
        wall.use(red).face(
          [
            [1.6, 74.6, 0],
            [1.6, 74.6, -2.6],
            [1.6, 118.6, -2.6],
            [1.6, 118.6, 0],
          ].reverse(),
        );
        wall.use(red).face(
          [
            [length - 1.6, 74.6, -2.6],
            [length - 1.6, 74.6, 0],
            [length - 1.6, 118.6, 0],
            [length - 1.6, 118.6, -2.6],
          ].reverse(),
        );
        wall.use(red).face([
          [1.6, 118.6, -2.6],
          [length - 1.6, 118.6, -2.6],
          [length - 1.6, 118.6, 0],
          [1.6, 118.6, 0],
        ]);
        return;
      }
      panels(wall, 0, length, 79.5, 120.6, red, redLine, 4.5, 2.3);
      flat(wall.use(sand), 0, length, 73.6, 79.5);
      if (i === 1) return;
      for (const y of ribbons) pane(wall, 3, length - 3, y, y + 2, 1.5, deep, { z: 0.03, frame: mullion });
      pane(wall, 3, length - 3, 75, 78.6, 2, deep, { z: 0.03, frame: mullion });
    });
    roof(out.use(red), box(w, e, n, s), 120.2, { parapet: 0.4 });
    const block = box(-2390.7, w, 2836.3, 2899.6);
    sides(out, block, (wall, length) => {
      panels(wall, 0, length, 73.6, 116, sand, sandLine, 4, 4.5);
      if (length > 20)
        for (const y of ribbons) pane(wall, 3, length - 3, y, y + 2, 1.5, deep, { z: 0.03, frame: mullion });
    });
    roof(out.use(sand), block, 115.7, { parapet: 0.4 });

    const front = box(-2339.4, -2335.1, 2823.6, 2849);
    sides(out, front, (wall, length, i) => {
      if (i === 3) return;
      flat(wall.use(mint), 0, length, 82.4, 110.9);
      for (const y of ribbons) {
        pane(wall, 0, length, y, y + 2.35, 1.95, deep, { z: 0.03, frame: mullion });
        if (lod === 0)
          for (const h of [-0.55, 2.35, 2.95]) flat(wall.use(mullion), 0, length, y + h, y + h + 0.09, 0.08);
      }
      flat(wall.use(sand), 0, length, 81.4, 82.4, 0.02);
      pane(wall, 0, length, 74.6, 81.4, 1.5, deep, { frame: mullion, bars: lod ? [] : [76.4, 78, 79.7] });
    });
    roof(out.use(white), front, 110.6, { parapet: 0.3 });
    const shaft = (x, z0, z1, top) => {
      sides(
        out,
        box(-2339.4, x, z0, z1),
        (wall, length, i) => i !== 3 && panels(wall, 0, length, 73.6, top, sand, sandLine, 3.4, 4.5),
      );
      roof(out.use(sand), box(-2339.4, x, z0, z1), top - 0.4, { parapet: 0.4 });
    };
    shaft(-2328.4, 2848.8, 2857.6, 110.8);
    shaft(-2324.5, 2857.6, 2868.5, 118.2);
    shaft(-2324.5, 2870.9, 2884.5, 118.2);
    const slot = out.at(-2326.6, 0, 2870.9, -Math.PI / 2);
    flat(slot.use(red), 0, 2.4, 110.4, 115.6);
    pane(slot, 0, 2.4, 82, 110.4, 1.2, deep, {
      frame: dark,
      bars: lod ? [] : [84.4, 86.4, 89, 91, 93.6, 95.6, 98.2, 100.2, 102.8, 104.8, 107.4],
    });
    flat(slot.use(sand), 0, 2.4, 73.6, 82);
    out.use('roof.gravel').face([
      [-2339, 115.6, 2870.9],
      [-2326.6, 115.6, 2870.9],
      [-2326.6, 115.6, 2868.5],
      [-2339, 115.6, 2868.5],
    ]);
    const name = out.at(-2324.5, 0, 2868.5, -Math.PI / 2);
    pane(name, 0.5, 10.2, 74.6, 81.6, 1.6, deep, { z: 0.05, frame: mullion, bars: lod ? [] : [76.3, 78, 79.8] });
    if (lod < 2) {
      name
        .use(white)
        .sign(5.3, 114.4, 0.12, 5.9, 2.1, { text: 'KAYE', board: null, ink: [236, 236, 234], raised: 0.12 });
      name
        .at(5.1, 96.4, 0.12)
        .turn(0, 0, Math.PI / 2)
        .use(white)
        .sign(0, 0, 0, 28.2, 1.9, {
          text: 'E D M O N T O N   C L I N I C',
          board: null,
          ink: [236, 236, 234],
          raised: 0.12,
        });
      out
        .at(-2324.5, 0, 2884.5, -Math.PI / 2)
        .use(dark)
        .sign(9, 77.4, 0.05, 5.2, 0.5, { text: 'KAYE EDMONTON CLINIC', board: null, ink: [70, 62, 54] });
    }

    const curve = [
      [-2323, 2878.7],
      [-2322.9, 2886],
      [-2323, 2893.5],
      [-2323.6, 2902.2],
      [-2324.9, 2910.4],
      [-2327.6, 2921],
      [-2331, 2928.5],
      [-2336.4, 2939.6],
      [-2339.2, 2941.4],
    ];
    const [foot, crown] = [83.9, 113.4];
    const rows = [110.5, 108.1, 105.7, 103.3, 100.9, 98.5, 96.1, 93.7, 91.3, 88.9, 86.4];
    for (let k = 0; k + 1 < curve.length; k++) {
      const [a, b] = [curve[k + 1], curve[k]];
      const wall = out.at(a[0], 0, a[1], Math.atan2(b[1] - a[1], b[0] - a[0]));
      const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
      flat(wall.use(mint), 0, length, 110.5, crown);
      pane(wall, 0, length, foot, 110.5, 1.35, clear, {
        frame: lod ? undefined : mullion,
        bars: lod === 2 ? [] : lod ? [92, 101] : [...rows.slice(1)].reverse(),
        wide: 0.05,
        deep: 0.1,
      });
      if (lod === 0) for (const y of [foot, ...rows]) flat(wall.use(white), 0, length, y - 0.06, y + 0.07, 0.14);
      if (lod === 0)
        for (let x = 0.67; x < length; x += 1.35) flat(wall.use(mullion), x - 0.03, x + 0.03, 110.5, crown, 0.02);
      flat(wall.use(white), 0, length, 82.9, foot, 0.1);
      const inner = wall.at(0, 0, -5);
      if (k < 7) pane(inner, 0, length, 74.6, 82.9, 1.8, deep, { frame: mullion, bars: lod ? [] : [76.8, 79.8] });
    }
    const cheek = out.at(-2323, 0, 2878.7, Math.PI);
    pane(cheek, 0, 1.6, foot, 113.4, 1.6, clear, { frame: mullion });
    const plan = [...curve, [-2339.2, 2878.7]];
    soffit(out.use(white), plan, 82.9);
    out.use(white).face([[-2339.2, crown - 0.3, 2878.7], ...[...curve].reverse().map(([x, z]) => [x, crown - 0.3, z])]);
    if (lod < 2) {
      for (const [x, z] of [
        [-2325.4, 2887],
        [-2325.6, 2896],
        [-2327, 2905],
        [-2329.6, 2914],
        [-2333, 2923],
        [-2337, 2932],
      ])
        out.use(sand).tube(
          [
            [x, 73.6, z],
            [x, 82.9, z],
          ],
          0.45,
          lod ? 6 : 12,
        );
      const porch = out.at(-2325.6, 0, 2890.5, -Math.PI / 2);
      porch.use(red).box(3, 73.6, -1.8, 0.8, 5.6, 3.6, ['bottom']);
      porch.use(red).box(-3, 73.6, -1.8, 0.8, 5.6, 3.6, ['bottom']);
      porch.use(red).box(0, 77.6, -1.8, 5.2, 1.6, 3.6);
      porch.use(white).sign(0, 78.4, 0.05, 4, 0.5, { text: 'MAIN ENTRANCE', board: null, ink: [236, 232, 226] });
    }
    gallery(out, lod);
  },
});
