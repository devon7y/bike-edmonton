// @ts-nocheck
import { campus, roof } from './kit.ts';

export const pale = { surface: 'paint.gloss', tint: [226, 226, 220], wear: 0.2 };
const steps = { surface: 'stone.granite', tint: [206, 206, 204], wear: 0.5 };

export const patch = (wall, x0, x1, y0, y1, z = 0.03) =>
  wall.face([
    [x0, y0, z],
    [x1, y0, z],
    [x1, y1, z],
    [x0, y1, z],
  ]);

export function quoins(wall, x, way, y0, y1, n, long = 0.36, short = 0.18, z = 0.03) {
  for (let i = 0; i < n; i++) {
    const x2 = x + way * (i % 2 ? short : long);
    patch(wall, Math.min(x, x2), Math.max(x, x2), y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n, z);
  }
}

function crest(wall, brick, cap, line, y0, thick = 0.38) {
  const front = wall.use(brick);
  const stone = wall.use(cap);
  const h = 0.17;
  for (let i = 0; i + 1 < line.length; i++) {
    const [x, y] = line[i];
    const [x2, y2] = line[i + 1];
    if (Math.abs(x2 - x) < 0.02) {
      const up = y2 > y;
      const [lo, hi] = up ? [y, y2] : [y2, y];
      const side = [
        [x, lo, 0.05],
        [x, lo, -thick],
        [x, hi, -thick],
        [x, hi, 0.05],
      ];
      stone.face(up ? side.reverse() : side);
      if (wall.lod < 2) patch(stone, up ? x : x - h, up ? x + h : x, lo, hi, 0.05);
      continue;
    }
    front.face([
      [x, y0, 0],
      [x2, y0, 0],
      [x2, y2, 0],
      [x, y, 0],
    ]);
    front.face([
      [x2, y0, -thick],
      [x, y0, -thick],
      [x, y, -thick],
      [x2, y2, -thick],
    ]);
    stone.face([
      [x, y, 0.05],
      [x2, y2, 0.05],
      [x2, y2, -thick],
      [x, y, -thick],
    ]);
    if (wall.lod < 2)
      stone.face([
        [x, y - h, 0.05],
        [x2, y2 - h, 0.05],
        [x2, y2, 0.05],
        [x, y, 0.05],
      ]);
  }
}

export function merlons(x0, x1, n, low, high) {
  const line = [[x0, low]];
  const w = (x1 - x0) / (2 * n - 1);
  for (let i = 0; i < n; i++) {
    const a = x0 + 2 * i * w;
    line.push([a, high], [a + w, high]);
    if (i < n - 1) line.push([a + w, low], [a + 2 * w, low]);
  }
  line.push([x1, low]);
  return line;
}

function balcony(wall, x, y, w, deep = 1) {
  if (wall.lod === 2) return;
  const iron = wall.use({ surface: 'steel.painted', tint: [168, 62, 56], wear: 0.4 });
  iron.box(x, y - 0.1, deep / 2, w, 0.1, deep, ['back']);
  iron.railing(
    [
      [x - w / 2, y, 0],
      [x - w / 2, y, deep],
      [x + w / 2, y, deep],
      [x + w / 2, y, 0],
    ],
    1.05,
  );
  for (const e of [-1, 1])
    iron.tube(
      [
        [x + e * w * 0.4, y - 0.9, 0.02],
        [x + e * w * 0.4, y - 0.1, deep * 0.8],
      ],
      0.03,
      4,
    );
}

function escape(wall, x, levels, foot, way) {
  if (wall.lod === 2) return;
  const iron = wall.use({ surface: 'steel.painted', tint: [196, 92, 84], wear: 0.4 });
  const run = 3.2;
  const stops = [...levels].reverse();
  stops.forEach((y, i) => {
    balcony(wall.use('steel.painted'), x + (way * run) / 2, y, run + 1.6, 1.7);
    const below = stops[i + 1] ?? foot;
    const [a, b] = i % 2 ? [x, x + way * run] : [x + way * run, x];
    const z = 1.25;
    for (const d of [-0.35, 0.35]) {
      iron.tube(
        [
          [a, y, z + d],
          [b, below, z + d],
        ],
        0.05,
        4,
      );
      iron.tube(
        [
          [a, y + 0.95, z + d],
          [b, below + 0.95, z + d],
        ],
        0.025,
        4,
      );
    }
    const n = 13;
    for (let k = 1; k < n; k++) iron.box(a + ((b - a) * k) / n, y + ((below - y) * k) / n, z, 0.24, 0.03, 0.7);
  });
  for (const e of [-0.8, run + 0.8]) iron.box(x + way * e, foot, 1.65, 0.09, stops[0] + 1 - foot, 0.09);
}

export function hall(spec) {
  const { id, name, box, brick, stone, foot, floors, belt, cornice, top, ground } = spec;
  const { west, front, east, north, south, wing } = box;
  const zc = (north + south) / 2;
  const c = 1.45;
  const [n2, s2] = [north + wing, south - wing];
  const half = (s2 - n2) / 2 - c;
  const out4 = front + 1.3;
  const line = [
    [west, south, 'flankS'],
    [east, south, 'end'],
    [east, s2, 'innerS'],
    [front + c, s2, 'cutS'],
    [front, s2 - c, 'mainS'],
    [front, zc + 7.35, 'cantA'],
    [out4, zc + 6.25, 'bay'],
    [out4, zc + 3.45, 'cantB'],
    [front, zc + 2.35, 'centre'],
    [front, zc - 2.35, 'cantA'],
    [out4, zc - 3.45, 'bay'],
    [out4, zc - 6.25, 'cantB'],
    [front, zc - 7.35, 'mainN'],
    [front, n2 + c, 'cutN'],
    [front + c, n2, 'innerN'],
    [east, n2, 'end'],
    [east, north, 'flankN'],
    [west, north, 'back'],
  ];
  const ring = line.map(([x, z]) => [x, z]);

  function window(wall, x, w, level, style) {
    const [y0, y1] = floors[level];
    const trim = wall.use(stone);
    if (wall.lod < 2) {
      const low = level === 0 && style !== 'end';
      if (spec.trim === 'lintel') {
        if (!low) {
          patch(trim, x - w / 2 - 0.17, x + w / 2 + 0.17, y1, y1 + 0.36);
          if (wall.lod === 0) trim.box(x, y0 - 0.18, 0.05, w + 0.34, 0.18, 0.1, ['back']);
          else patch(trim, x - w / 2 - 0.17, x + w / 2 + 0.17, y0 - 0.18, y0);
        }
      } else {
        const long = Math.min(0.4, w * 0.36);
        patch(trim, x - w / 2 - long, x + w / 2 + long, y1, y1 + 0.3);
        patch(trim, x - w / 2 - long * 0.9, x + w / 2 + long * 0.9, y0 - 0.2, y0, 0.06);
        const n = wall.lod === 0 ? 5 : 1;
        for (const e of [-1, 1]) quoins(trim, x + (e * w) / 2, e, y0, y1, n, wall.lod ? long * 0.7 : long, long * 0.5);
      }
    }
    return {
      x: x - w / 2,
      y: y0,
      w,
      h: y1 - y0,
      fill: 'sash',
      panes: [w > 0.8 ? 3 : 2, 2],
      frame: pale,
      sill: false,
      glass: { room: 'office', blinds: 0.5 },
    };
  }

  return campus({
    id,
    name,
    at: [(west + east) / 2, zc],
    base: ground,
    radius: 42,
    height: 17,
    replaces: spec.replaces,
    stop: [ring],
    build(out, lod) {
      line.forEach(([x, z, kind], i) => {
        const [x2, z2] = line[(i + 1) % line.length];
        const length = Math.hypot(x2 - x, z2 - z);
        const wall = out.at(x, 0, z, Math.atan2(z2 - z, x2 - x)).use(brick);
        const list = [];
        const add = (at, w = 1.15, levels = [0, 1, 2, 3], style) => {
          for (const k of levels) list.push(window(wall, at, w, k, style));
        };
        if (kind === 'mainS' || kind === 'mainN')
          for (const d of spec.main) add(kind === 'mainS' ? half - d : d - 7.35);
        if (kind === 'bay') add(length / 2, 1.2);
        if (kind.startsWith('cant')) add(length / 2, 0.62);
        if (kind.startsWith('cut')) {
          add(length / 2, 1.05, spec.eye ? [1, 2] : [1, 2, 3]);
          if (spec.eye) spec.eye(wall, length / 2);
          spec.sidedoor(wall, length / 2, list);
        }
        if (kind === 'innerS') for (const d of spec.inner) add(d, 1);
        if (kind === 'innerN') for (const d of spec.inner) add(length - d, 1);
        if (kind === 'end') {
          for (const d of [-2.15, 2.15]) add(length / 2 + d, 1.2, [0, 1, 2, 3], 'end');
          spec.end(wall, length / 2, list, (k) => add(length / 2, 1.1, [k], 'end'), balcony);
        }
        if (kind === 'flankS' || kind === 'flankN') {
          const plan = spec[kind];
          const at = (d) => (kind === 'flankS' ? length - d : d);
          for (const d of plan.windows) add(at(d), 1.1);
          if (plan.door) {
            for (const [y0] of floors.slice(1))
              list.push({
                x: at(plan.door) - 0.5,
                y: y0 - 0.55,
                w: 1,
                h: 2.5,
                fill: 'door',
                frame: { surface: 'wood.painted', tint: [96, 44, 36] },
                sill: false,
              });
            escape(
              wall,
              at(plan.door),
              floors.slice(1).map(([y]) => y - 0.55),
              foot + 0.2,
              kind === 'flankS' ? -1 : 1,
            );
          }
        }
        if (kind === 'back') spec.back(length, add, list, wall);
        if (kind === 'centre') spec.centre(wall, length / 2, list, add, stone, brick);
        wall.wall(0, length, foot, cornice + 0.4, list);
        const trim = wall.use(stone);
        if (lod < 2) {
          patch(trim, 0, length, belt - 0.12, belt + 0.16, 0.05);
          if (spec.bands) for (const y of spec.bands) patch(trim, 0, length, y, y + 0.32, 0.028);
          if (kind === 'end' || kind.startsWith('flank')) {
            const n = lod === 0 ? 22 : 1;
            const ends =
              kind === 'end'
                ? [
                    [0, 1],
                    [length, -1],
                  ]
                : [[kind === 'flankS' ? length : 0, kind === 'flankS' ? -1 : 1]];
            for (const [at, way] of ends) quoins(trim, at, way, foot, cornice, n, lod ? 0.55 : 0.66, 0.45, 0.04);
          }
          if (kind === 'mainS') quoins(trim, length - 0.05, -1, foot, top - 0.1, lod === 0 ? 22 : 1, 0.6, 0.42, 0.04);
          if (kind === 'mainN') quoins(trim, 0.05, 1, foot, top - 0.1, lod === 0 ? 22 : 1, 0.6, 0.42, 0.04);
        }
        crest(
          wall,
          brick,
          stone,
          spec.crest(kind, length, top) ?? [
            [0, top],
            [length, top],
          ],
          cornice + 0.4,
        );
      });
      const shape = [
        [0, -0.45],
        [0.06, -0.45],
        [0.06, -0.1],
        [0.2, 0.02],
        [0.3, 0.16],
        [0.42, 0.22],
        [0.42, 0.4],
        [0, 0.46],
      ];
      if (lod < 2) out.use(stone).sweep(ring, cornice, shape, { closed: true });
      roof(out, ring, spec.roof, { parapet: 0 });
      spec.over?.(out, zc);
    },
  });
}

export function flight(wall, x, sill, rise, width, stone, brick) {
  const n = Math.round(rise / 0.17);
  const run = n * 0.3;
  wall.use(steps).box(x, sill - rise - 0.4, 0.6, width, rise + 0.4, 1.2, ['back']);
  wall.use(steps).steps(x, sill - rise, 1.2 + run, width, n, rise / n, 0.3);
  if (wall.lod === 2) return;
  for (const e of [-1, 1]) {
    const a = x + e * (width / 2);
    const b = a + e * 0.45;
    const [l, r] = [Math.min(a, b), Math.max(a, b)];
    const z1 = 1.35 + run;
    const y0 = sill - rise - 0.4;
    const prof = [
      [0, sill + 0.75],
      [0.9, sill + 0.7],
      [z1 - 0.35, sill - rise + 0.75],
      [z1, sill - rise + 0.75],
    ];
    for (let i = 0; i + 1 < prof.length; i++) {
      const [z, y] = prof[i];
      const [z2, y2] = prof[i + 1];
      wall.use(stone).face([
        [l, y2, z2],
        [r, y2, z2],
        [r, y, z],
        [l, y, z],
      ]);
      wall.use(brick).face([
        [r, y0, z2],
        [r, y0, z],
        [r, y - 0.2, z],
        [r, y2 - 0.2, z2],
      ]);
      wall.use(brick).face([
        [l, y0, z],
        [l, y0, z2],
        [l, y2 - 0.2, z2],
        [l, y - 0.2, z],
      ]);
      wall.use(stone).face([
        [r, y2 - 0.2, z2],
        [r, y - 0.2, z],
        [r, y, z],
        [r, y2, z2],
      ]);
      wall.use(stone).face([
        [l, y - 0.2, z],
        [l, y2 - 0.2, z2],
        [l, y2, z2],
        [l, y, z],
      ]);
    }
    wall.use(brick).face([
      [l, y0, z1],
      [r, y0, z1],
      [r, sill - rise + 0.55, z1],
      [l, sill - rise + 0.55, z1],
    ]);
    wall.use(stone).face([
      [l, sill - rise + 0.55, z1],
      [r, sill - rise + 0.55, z1],
      [r, sill - rise + 0.75, z1],
      [l, sill - rise + 0.75, z1],
    ]);
  }
}

export function archway(wall, x, y, w, h, wood, stone, list, glazed) {
  const like = glazed ? { glass: { room: 'lobby' }, panes: [2, 3] } : {};
  list.push({
    x: x - w / 2,
    y,
    w,
    h,
    head: 'arch',
    fill: 'doors',
    frame: { surface: 'wood.painted', tint: wood },
    trim: stone,
    depth: 0.3,
    ...like,
  });
  if (wall.lod === 2) return;
  const n = wall.lod === 0 ? 7 : 1;
  for (const e of [-1, 1]) quoins(wall.use(stone), x + (e * w) / 2, e, y, y + h - w / 2, n, 0.62, 0.36, 0.05);
}

export function globes(wall, x, y, stone) {
  if (wall.lod > 0) return;
  for (const e of [-1, 1]) {
    wall.use('iron.painted').box(x + e * 1.55, y + 0.1, 0.12, 0.1, 0.35, 0.24, ['back']);
    wall.use({ surface: 'paint.gloss', tint: [240, 240, 232] }).lathe(
      x + e * 1.55,
      y - 0.25,
      0.24,
      [
        [0.02, 0],
        [0.12, 0.05],
        [0.17, 0.17],
        [0.12, 0.3],
        [0.02, 0.34],
      ],
      10,
    );
  }
}
