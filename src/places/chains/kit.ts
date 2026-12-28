// @ts-nocheck

import { campus } from '../uofa/kit.ts';
import { coping, lid, run } from '../uofa/facade.ts';
import { big, small, canopyOf } from './brands.ts';
import { black, mark, paint, quad, red, steel, white, words } from './marks.ts';

const dock = paint([150, 152, 150]);
const plant = paint([176, 180, 180]);

function walls(out, ring, y0, layers) {
  ring.forEach((a, i) =>
    run(out, a, ring[(i + 1) % ring.length], (w, long) => {
      let foot = y0;
      for (const [top, look] of layers) {
        quad(w, look, 0, long, foot, top);
        foot = top;
      }
    }),
  );
}

function roadSign(out, brand, [x, z, g, deg], fuel) {
  const s = out.at(x / 10, 0, z / 10, ((deg + 90) * Math.PI) / 180);
  const y = g / 10;
  const draw = mark[brand];
  if (!draw || s.lod === 2) return;
  const [wide, high] = [2.3, fuel ? 5.6 : 6.6];
  s.use(fuel ? white : steel).box(0, y - 0.3, 0, fuel ? wide : 0.4, high, 0.36, ['bottom']);
  if (!fuel) s.use(brand === 'mcd' ? red : white).box(0, y + high - 2.2, 0, 3, 1.9, 0.44);
  for (const turn of [0, Math.PI]) {
    const f = s.at(0, 0, 0, turn);
    if (!fuel) draw(f, 0, y + high - 1.25, brand === 'mcd' ? 1.6 : 1.25, 0.24);
    else {
      draw(f, 0, y + high - 1.2, 1.15, 0.2);
      quad(f, black, -0.95, 0.95, y + 2.3, y + 3.3, 0.2);
      if (!s.lod) words(f, '139.9', 0, y + 2.8, 0.22, 1.7, 0.8, [255, 60, 44]);
    }
  }
}

const metres = (list) => list.map((v) => v / 10);
function ringOf(steps) {
  let [x, z] = [0, 0];
  const ring = [];
  for (let i = 0; i < steps.length; i += 2) ring.push([(x += steps[i]) / 10, (z += steps[i + 1]) / 10]);
  return ring;
}
const middle = (ring) => {
  const xs = ring.map((p) => p[0]);
  const zs = ring.map((p) => p[1]);
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  return { at: [(x0 + x1) / 2, (z0 + z1) / 2], radius: Math.hypot(x1 - x0, z1 - z0) / 2 + 3 };
};

export function store([brand, id, ground, drop, tall, side, along, sign, steps]) {
  const ring = ringOf(steps);
  const [g, deep, h, at] = metres([ground, drop, tall, along]);
  const { at: centre, radius } = middle(ring);
  const large = big[brand];
  return campus({
    id: `chain-${brand}-${id}`,
    name: (large ?? small[brand]).title,
    at: centre,
    base: g,
    radius,
    height: h + 4,
    replaces: [id],
    stop: [ring],
    build(out) {
      const top = g + h;
      const foot = g - deep - 0.5;
      const [a, b] = [ring[side], ring[(side + 1) % ring.length]];
      const like = large ?? small[brand];
      const layers = out.lod === 2 ? [[top, like.wall]] : like.layers(g, top);
      walls(out, ring, foot, layers);
      if (out.lod === 0) coping(out, ring, top, like.cap ?? like.wall);
      lid(out, ring, out.lod ? top : top - 0.5, like.cover);
      if (large) {
        run(out, a, b, (w, long) => like.front(w, Math.min(Math.max(at, 4), Math.max(4, long - 4)), g, top, long));
        flanks(out, ring, side, g, top, like);
        if (!out.lod && radius > 25)
          for (const [dx, dz] of [
            [-0.3, -0.1],
            [0.05, 0.12],
            [0.3, -0.14],
          ])
            out.use(plant).box(centre[0] + dx * radius, top - 0.5, centre[1] + dz * radius, 3.6, 1.7, 2.6, ['bottom']);
      } else {
        ring.forEach((p, i) => {
          const q = ring[(i + 1) % ring.length];
          const [ax, az, bx, bz] = [b[0] - a[0], b[1] - a[1], q[0] - p[0], q[1] - p[1]];
          const turn = (ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz) || 1);
          if (turn > -0.7 && Math.hypot(bx, bz) > 4)
            run(out, p, q, (w, long) =>
              like.wallOf(w, long, g, top, i === side, i === side ? at : long / 2, turn > 0.7),
            );
        });
        if (sign) roadSign(out, brand, sign, like.fuel);
      }
    },
  });
}

function flanks(out, ring, side, g, top, like) {
  if (out.lod === 2) return;
  const edge = (i) => [ring[i], ring[(i + 1) % ring.length]];
  const way = ([p, q]) => [q[0] - p[0], q[1] - p[1]];
  const [fx, fz] = way(edge(side));
  const best = {};
  ring.forEach((_, i) => {
    const [x, z] = way(edge(i));
    const long = Math.hypot(x, z);
    const [dot, cross] = [(x * fx + z * fz) / long, (fx * z - fz * x) / long];
    const f = Math.hypot(fx, fz) * 0.8;
    const where = dot < -f ? 'back' : cross > f ? 'left' : cross < -f ? 'right' : null;
    if (where && long > (best[where]?.[1] ?? 12)) best[where] = [i, long];
  });
  for (const [where, [i, long]] of Object.entries(best))
    run(out, ...edge(i), (w) => {
      if (where === 'back') {
        if (!w.lod)
          for (let k = 0; k < Math.min(4, long / 9); k++)
            quad(w, dock, long * 0.2 + k * 5, long * 0.2 + k * 5 + 3, g + 1, g + 4.2, 0.04);
      } else like.end?.(w, long / 2, top - 2.1, Math.min(long * 0.6, 17), g, long);
    });
}

export function strip([brand, building, x, z, ground, tall, width, tenth], index) {
  const [g, h, wide] = metres([ground, tall, width]);
  return campus({
    id: `chain-front-${brand}-${building}-${index}`,
    name: big[brand].title,
    at: [x / 10, z / 10],
    base: g,
    radius: wide / 2 + 3,
    height: h + 2,
    replaces: [],
    stop: [],
    build(out) {
      const w = out.at(x / 10, 0, z / 10, (tenth * Math.PI) / 1800);
      big[brand].front(w, 0, g, g + h, wide, { wide, deep: 1.7, up: 0.9 });
    },
  });
}

export function canopy([brand, id, title, x, z, ground, tall, length, width, tenth, sign, outline]) {
  const [cx, cz, g, h, long, wide] = metres([x, z, ground, tall, length, width]);
  const like = canopyOf(brand, title || '');
  return campus({
    id: `chain-canopy-${id || Math.round(cx) + '-' + Math.round(cz)}`,
    name: like.title,
    at: [cx, cz],
    base: g,
    radius: long / 2 + 4,
    height: h + 2,
    replaces: id ? [id] : [],
    stop: [],
    build(out) {
      const c = out.at(cx, 0, cz, (tenth * Math.PI) / 1800);
      const [y1, y0] = [g + h, g + h - 1];
      const ring = outline
        ? Array.from({ length: outline.length / 2 }, (_, i) => [outline[i * 2] / 10, outline[i * 2 + 1] / 10])
        : null;
      const box = [
        [-long / 2, wide / 2],
        [long / 2, wide / 2],
        [long / 2, -wide / 2],
        [-long / 2, -wide / 2],
      ];
      const [o, edge] = ring ? [out, ring] : [c, box];
      lid(o, edge, y1, 'roof.silver');
      o.use(white).face(under(edge, y0));
      const ends = edge.map((a, i) => [
        i,
        Math.hypot(edge[(i + 1) % edge.length][0] - a[0], edge[(i + 1) % edge.length][1] - a[1]),
      ]);
      const named = new Set(
        [...ends]
          .sort((a, b) => b[1] - a[1])
          .slice(0, ring ? 3 : 4)
          .map((e) => e[0]),
      );
      edge.forEach((a, i) =>
        run(o, a, edge[(i + 1) % edge.length], (w, n) => like.fascia(w, n, y0, y1, named.has(i) && n > 5)),
      );
      const n = Math.max(2, Math.round(long / 8));
      const rows = wide > 13 ? [-wide / 4, wide / 4] : [0];
      for (const zz of rows)
        for (let k = 0; k < n; k++) {
          const px = long * ((k + 0.5) / n - 0.5);
          if (
            ring &&
            !inside(
              ring,
              cx + px * Math.cos((tenth * Math.PI) / 1800) - zz * Math.sin((tenth * Math.PI) / 1800),
              cz + px * Math.sin((tenth * Math.PI) / 1800) + zz * Math.cos((tenth * Math.PI) / 1800),
            )
          )
            continue;
          if (out.lod === 2) {
            c.use(white).face([
              [px - 0.3, g, zz],
              [px + 0.3, g, zz],
              [px + 0.3, y0, zz],
              [px - 0.3, y0, zz],
            ]);
            c.use(white).face([
              [px + 0.3, g, zz],
              [px - 0.3, g, zz],
              [px - 0.3, y0, zz],
              [px + 0.3, y0, zz],
            ]);
            continue;
          }
          c.use(white).box(px, g - 0.3, zz, 0.42, h - 0.7, 0.42, ['top', 'bottom']);
          if (!out.lod && k < 6) {
            c.use('concrete').box(px, g - 0.1, zz, 4.6, 0.27, 1.2, ['bottom']);
            for (const s of [-1, 1]) {
              c.use(white).box(px + s * 1.4, g + 0.17, zz, 0.75, 1.2, 0.45, ['bottom', 'top']);
              c.use(like.pump ?? red).box(px + s * 1.4, g + 1.37, zz, 0.8, 0.5, 0.5, ['bottom']);
            }
          }
        }
      if (sign) roadSign(out, brand, sign, true);
    },
  });
}

function under(ring, y) {
  let area = 0;
  ring.forEach(([x, z], i) => {
    const [x2, z2] = ring[(i + 1) % ring.length];
    area += x * z2 - x2 * z;
  });
  return (area > 0 ? ring : [...ring].reverse()).map(([x, z]) => [x, y, z]);
}

function inside(ring, x, z) {
  let odd = false;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) odd = !odd;
  });
  return odd;
}
