// @ts-nocheck
import { campus, roof, sides } from './kit.ts';
import { bays, blue, box, buff, flat, louvre, mullion, pane, silver, soffit, squares, stone } from './south-kit.ts';

const ground = 73.5;
const line = { surface: 'brick.painted', tint: [150, 134, 116], wear: 0.2 };
const floors = [85.4, 89.7, 94, 98.3, 102.6, 106.9];

export const liKaShing = campus({
  id: 'uofa-li-ka-shing',
  name: 'Li Ka Shing Centre for Health Research Innovation',
  at: [-2011, 2464],
  base: 74,
  radius: 48,
  height: 48,
  replaces: [227241],
  stop: [
    [
      [-2029.9, 2492],
      [-2004, 2494.5],
      [-1990.5, 2491],
      [-1985.7, 2486],
      [-1985.8, 2479.5],
      [-1990.4, 2479.5],
      [-1990.6, 2440.9],
      [-2000, 2434.4],
      [-2000, 2430.8],
      [-2029.8, 2430.8],
    ],
  ],
  build(out, lod) {
    const lines = (wall, x0, x1, to) => {
      if (lod < 2)
        for (const y of [79.6, 84.2, 92.9, 101.6, 110.2])
          if (y < to - 1) flat(wall.use(line), x0, x1, y, y + 0.35, 0.03);
    };
    const main = box(-2029.9, -1998.8, 2430.8, 2492);
    sides(out, main, (wall, length, i) => {
      flat(wall.use(buff), 0, length, ground, 116.4);
      flat(wall.use(stone), 0, length, ground, 84.2, 0.02);
      lines(wall, 0, length, 116);
      if (i === 2) {
        squares(wall, [7.2, 27.6], [80.6, ...floors]);
        bays(wall, 9.2, 25.6, 85, 110.4, 2, 6, { pier: 1.2, z: 0.04 });
        squares(wall, [11, 14.6, 20, 23.6], [80.6]);
        for (const x of [10, 18.4])
          pane(wall, x, x + 6.6, 74.6, 78.4, 1.6, blue, { z: 0.04, frame: mullion, bars: [77.2] });
        flat(wall.use(silver), 6, length, 78.9, 79.5, 0.3);
        for (const x of [8, 17.4]) louvre(wall, x, x + 8, 111.6, 115);
        louvre(wall, 1, 6.4, 111.6, 115);
      } else {
        const n = Math.round(length / 4.4);
        squares(
          wall,
          Array.from({ length: n }, (_, k) => ((k + 0.5) * length) / n),
          i === 1 ? [] : [75.4, 80.6, ...floors],
        );
        const m = Math.round(length / 9);
        for (let k = 0; k < m; k++) louvre(wall, (length * k) / m + 1, (length * (k + 1)) / m - 1, 111.6, 115);
      }
    });
    roof(out.use(buff), main, 116, { parapet: 0.4 });
    if (lod < 2)
      for (let i = 0; i < 7; i++) {
        const z = 2447 + i * 4.6;
        const arc = Array.from({ length: 7 }, (_, k) => [
          Math.cos((k * Math.PI) / 6) * 1.9,
          118.6 + Math.sin((k * Math.PI) / 6) * 1.2,
        ]);
        const skin = out.use(silver);
        for (let k = 0; k < 6; k++)
          skin.face(
            [
              [-2003, arc[k][1], z + arc[k][0]],
              [-2003, arc[k + 1][1], z + arc[k + 1][0]],
              [-2009, arc[k + 1][1], z + arc[k + 1][0]],
              [-2009, arc[k][1], z + arc[k][0]],
            ].reverse(),
          );
        for (const [x, way] of [
          [-2003, 1],
          [-2009, -1],
        ]) {
          const cap = arc.map(([d, y]) => [x, y, z + d]);
          skin.face(way > 0 ? [...cap].reverse() : cap);
        }
      }
    sides(
      out,
      box(-2010, -2002.5, 2444, 2478),
      (wall, length) => (louvre(wall, 0, length, 116, 118.6), flat(wall.use(silver), 0, length, 118.5, 118.9)),
    );
    roof(out.use(silver), box(-2010, -2002.5, 2444, 2478), 118.7, { parapet: 0 });
    const low = box(-1999, -1990.5, 2440.9, 2490.5);
    sides(out, low, (wall, length, i) => {
      flat(wall.use(buff), 0, length, ground, 108.4);
      flat(wall.use(stone), 0, length, ground, 84.2, 0.02);
      lines(wall, 0, length, 108);
      if (i !== 1) return;
      const step = (length - 1) / 5;
      bays(wall, 0.5, length - 0.5, 85, 104, 5, 5, { z: 0.04 });
      for (let k = 0; k < 5; k++) {
        const x = 0.5 + step * k;
        louvre(wall, x + 1.1, x + step - 1.1, 104.9, 107.3);
        squares(
          wall,
          [0.2, 0.5, 0.8].map((t) => x + step * t),
          [80.6],
          1.4,
          1.7,
        );
        pane(wall, x + 1.1, x + step - 1.1, 74.8, 78, 1.7, blue, { z: 0.04, frame: mullion, bars: [77] });
      }
      flat(wall.use(stone), 0, length, ground, 75, 0.25);
    });
    roof(out.use(buff), low, 108, { parapet: 0.4 });
    const stair = [
      [-1994, 2441.5],
      [-1994, 2434.4],
      [-2000.2, 2434.4],
      [-2000.2, 2430.7],
      [-2002, 2430.7],
      [-2002, 2441.5],
    ];
    sides(out, stair, (wall, length) => {
      flat(wall.use(silver), 0, length, ground, 109);
      if (length > 3 && length < 8)
        pane(
          wall,
          0.7,
          length - 0.7,
          75,
          108,
          1.5,
          { tint: [58, 72, 96], mirror: 0.5 },
          { z: 0.03, frame: mullion, bars: lod ? [] : Array.from({ length: 14 }, (_, k) => 77.2 + k * 2.15) },
        );
    });
    roof(out.use(silver), stair, 108.8, { parapet: 0.2 });
    const [cx, cz] = [-2001, 2479];
    const arc = Array.from({ length: 11 }, (_, k) => {
      const a = -0.12 + (k / 10) * 1.05;
      return [cx + 15.6 * Math.cos(a), cz + 13.8 * Math.sin(a)];
    });
    const skin = out.use(silver);
    for (let k = 0; k < 10; k++) {
      const [p, q] = [arc[k + 1], arc[k]];
      const lift = (i) => 103.4 - Math.abs(i - 5) * 0.12;
      skin.face([
        [p[0], 81.6, p[1]],
        [q[0], 81.6, q[1]],
        [q[0] + 0.5, lift(k), q[1]],
        [p[0] + 0.5, lift(k + 1), p[1]],
      ]);
    }
    const back = [
      [-1999, 2491],
      [-1999, 2477.4],
    ];
    skin.face([
      ...arc.map(([x, z]) => [x + 0.5, 103, z]).reverse(),
      ...[...back].reverse().map(([x, z]) => [x, 103, z]),
    ]);
    skin.face([...arc.map(([x, z]) => [x, 81.6, z]), ...back.map(([x, z]) => [x, 81.6, z])]);
    skin.face([
      [arc[0][0], 81.6, arc[0][1]],
      [-1999, 81.6, 2477.4],
      [-1999, 103, 2477.4],
      [arc[0][0] + 0.5, 103, arc[0][1]],
    ]);
    skin.face([
      [-1999, 81.6, 2491],
      [arc[10][0], 81.6, arc[10][1]],
      [arc[10][0] + 0.5, 103, arc[10][1]],
      [-1999, 103, 2491],
    ]);
    if (lod === 0) {
      const ink = out.use({ surface: 'panel.metal', tint: [140, 146, 154] });
      for (let k = 0; k < 10; k++)
        for (const y of [85, 88.5, 92, 95.5, 99]) {
          const [p, q] = [arc[k + 1], arc[k]];
          const d = ((y - 81.6) / 21.8) * 0.5 + 0.03;
          ink.face([
            [p[0] + d, y, p[1]],
            [q[0] + d, y, q[1]],
            [q[0] + d, y + 0.06, q[1]],
            [p[0] + d, y + 0.06, p[1]],
          ]);
        }
    }
    const door = out.at(-1986.6, 0, 2490, -Math.PI / 2);
    pane(door, 0.4, 9.6, ground, 81.4, 1.5, { tint: [60, 72, 92] }, { z: -1.6, frame: mullion, bars: [77.4, 79.4] });
    door.use(silver).box(5, 77.6, -0.4, 10.6, 1.5, 2.6);
    door
      .upTo(1)
      ?.sign(5, 78.35, 0.92, 9, 1, {
        text: 'LI KA SHING CENTRE\nFOR HEALTH RESEARCH INNOVATION',
        board: null,
        ink: [40, 42, 46],
      });
    const apron = [
      [-2036, 2489],
      [-2036, 2501.9],
      [-2022.4, 2501.3],
      [-2005.7, 2499],
      [-2004.2, 2490],
    ];
    sides(out, apron, (wall, length) => {
      flat(wall.use(stone), 0, length, ground - 1, 81);
      if (length > 5) pane(wall, 1, length - 1, 75, 78.8, 1.6, blue, { z: 0.03, frame: mullion, bars: [77.4] });
    });
    roof(out.use(stone), apron, 80.6, { parapet: 0.4 });
    soffit(out.use(stone), apron, ground);
  },
});
