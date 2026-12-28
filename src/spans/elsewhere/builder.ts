// @ts-nocheck
import { Kit } from '../highways/kit.ts';
import { Out, Way, raise } from '../kit.ts';
import { Bed } from './bridges.ts';

const cache = new Map();
const MOST = 160;

function deckOf({ index, deck }) {
  let made = cache.get(index);
  if (!made) {
    const half = deck.w / 200;
    const knots = deck.k.map(([x, y, z, flags]) => [x / 100, z / 100, y / 100, half, half, flags]);
    made = new Kit({ style: deck.s, name: deck.n ?? '', knots, bents: deck.b ?? [], oneway: !!deck.o, plain: true });
    if (cache.size >= MOST) {
      cache.delete(cache.keys().next().value);
    }
    cache.set(index, made);
  }
  return made;
}

const rail = { surface: 'steel.galvanised', tint: [120, 112, 104], wear: 0.8 };
const slab = { surface: 'concrete', tint: [150, 146, 140], wear: 0.7 };
function drawTracks(kit, sheet, tile) {
  const out = new Out(sheet, kit.way, tile, tile.ground);
  const half = kit.laid.knots[0][3];
  out.each(0, kit.way.length, 12, (from, to) => {
    out.use(slab, 1, 'none').strip(from, to, -Math.min(1.5, half), Math.min(1.5, half), 0.09);
    out.use(rail, 1, 'none');
    for (const x of [-0.76, 0.69]) {
      out.strip(from, to, raise(x, 0), raise(x, 0.07), 0.2);
      if (out.near) {
        out.side(from, to, x, 0.09, 0.2, -1);
        out.side(from, to, x + 0.07, 0.09, 0.2, 1);
      }
    }
  });
}

function drawBar(pen, bar, lod) {
  const [ax, ay, az, bx, by, bz, w, h] = bar.map((v) => v / 100);
  const dx = bx - ax;
  const dy = by - ay;
  const dz = bz - az;
  const long = Math.hypot(dx, dy, dz);
  const flat = Math.hypot(dx, dz);
  const side = flat > 0.02 * long ? [-dz / flat, 0, dx / flat] : [1, 0, 0];
  const up = [
    (side[1] * dz - side[2] * dy) / long,
    (side[2] * dx - side[0] * dz) / long,
    (side[0] * dy - side[1] * dx) / long,
  ];
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  const at = (end, [s, u]) => {
    const p = end ? [bx, by, bz] : [ax, ay, az];
    return p.map((v, i) => v + (side[i] * s * w) / 2 + (up[i] * u * h) / 2);
  };
  for (let k = 0; k < 4; k++) {
    const c = corners[k];
    const d = corners[(k + 1) % 4];
    const s = (c[0] + d[0]) / 2;
    const u = (c[1] + d[1]) / 2;
    const normal = side.map((v, i) => v * s + up[i] * u);
    const wide = s ? h : w;
    const list = [at(0, c), at(0, d), at(1, d), at(1, c)].map((p, i) =>
      pen.vertex(p[0], p[1], p[2], ...normal, i === 1 || i === 2 ? wide : 0, i > 1 ? long : 0),
    );
    const [p, q, r] = [at(0, c), at(0, d), at(1, d)];
    const a = q.map((v, i) => v - p[i]);
    const b = r.map((v, i) => v - p[i]);
    const facing =
      (a[1] * b[2] - a[2] * b[1]) * normal[0] +
      (a[2] * b[0] - a[0] * b[2]) * normal[1] +
      (a[0] * b[1] - a[1] * b[0]) * normal[2];
    if (facing > 0) {
      pen.quad(list[0], list[1], list[2], list[3]);
    } else {
      pen.quad(list[3], list[2], list[1], list[0]);
    }
  }
}

function drawEnds(pen, bar) {
  const [ax, ay, az, bx, by, bz, w, h] = bar.map((v) => v / 100);
  const flat = Math.hypot(bx - ax, bz - az);
  if (w * h < 1.5 || flat < 0.5) {
    return;
  }
  const [dx, dz] = [(bx - ax) / flat, (bz - az) / flat];
  for (const [x, y, z, k] of [
    [ax, ay, az, -1],
    [bx, by, bz, 1],
  ]) {
    const list = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([s, u]) =>
      pen.vertex(
        x + dz * k * s * (w / 2),
        y + (u * h) / 2,
        z - dx * k * s * (w / 2),
        dx * k,
        0,
        dz * k,
        (s * w) / 2,
        (u * h) / 2,
      ),
    );
    pen.quad(list[0], list[1], list[2], list[3]);
  }
}

function drawFace(pen, list) {
  const p = [];
  for (let i = 0; i < list.length; i += 3) {
    p.push([list[i] / 100, list[i + 1] / 100, list[i + 2] / 100]);
  }
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = (a) => a.map((v) => v / (Math.hypot(...a) || 1));
  const u = unit(sub(p[1], p[0]));
  const normal = unit(cross(u, sub(p[2], p[0])));
  const v = cross(normal, u);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const at = p.map((q) => pen.vertex(...q, ...normal, dot(sub(q, p[0]), u), dot(sub(q, p[0]), v)));
  for (let i = 1; i + 1 < at.length; i++) {
    pen.triangle(at[0], at[i], at[i + 1]);
  }
}

const steel = { surface: 'steel.galvanised', tint: [128, 120, 112], wear: 0.7 };
const wood = { surface: 'concrete', tint: [92, 84, 76], wear: 0.8 };
const bed = { surface: 'concrete', tint: [168, 164, 156], wear: 0.6 };
const HALF = 0.755;
const SLEEPERS = 0.75;
const CROWN = 0.09;

function drawGroundTracks(out, rails, tile, lod) {
  const { pen } = out;
  const level = (x, z, nx, nz, wide) => {
    let y = tile.ground(x, z) + CROWN;
    for (const s of wide) y = Math.max(y, tile.street(x + nx * s, z + nz * s));
    return y;
  };
  const found = [];
  for (const [ax, ay, az, bx, by, bz, kind] of rails) {
    const long = Math.hypot(bx - ax, bz - az);
    if (long < 0.05) {
      continue;
    }
    const [dx, dz] = [(bx - ax) / long, (bz - az) / long];
    const n = lod ? 1 : Math.max(1, Math.round(long / 2));
    const across = kind === Bed.Siding ? [0] : [-1.9, 0, 1.9];
    const knots = Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const [x, z] = [ax + (bx - ax) * t, az + (bz - az) * t];
      const ground = level(x, z, -dz, dx, across);
      const y = ay === null ? ground : ay + (by - ay) * t - 0.03;
      return {
        x,
        z,
        d: long * t,
        y: Math.min(Math.max(y, ground), ground + 0.3),
        over: y - ground,
        paved: tile.street(x, z) > tile.ground(x, z) + 0.13,
      };
    });
    if (knots.some(({ over }) => over > 0.8)) {
      continue;
    }
    found.push({ knots, dx, dz, long, kind });
  }
  const strip = ({ knots, dx, dz }, i, from, to, up) => {
    const [a, b] = [knots[i], knots[i + 1]];
    const at = (k, s) => pen.vertex(k.x - dz * s, k.y + up, k.z + dx * s, 0, 1, 0, s, k.d);
    pen.quad(at(a, from), at(a, to), at(b, to), at(b, from));
  };
  const flank = ({ knots, dx, dz }, i, s, up, side) => {
    const [a, b] = [knots[i], knots[i + 1]];
    const at = (k, y) => pen.vertex(k.x - dz * s, k.y + y, k.z + dx * s, -dz * side, 0, dx * side, k.d, y);
    if (side > 0) {
      pen.quad(at(a, 0), at(b, 0), at(b, up), at(a, up));
    } else {
      pen.quad(at(b, 0), at(a, 0), at(a, up), at(b, up));
    }
  };
  out.use(bed);
  for (const track of found) {
    if (track.kind === Bed.Slab) {
      for (let i = 0; i + 1 < track.knots.length; i++) strip(track, i, -1.95, 1.95, 0.03);
    }
  }
  if (!lod) {
    out.use(wood);
    for (const { knots, dx, dz, long, kind } of found) {
      if (kind === Bed.Slab) {
        continue;
      }
      const count = Math.max(1, Math.round(long / SLEEPERS));
      for (let i = 0; i < count; i++) {
        const d = ((i + 0.5) * long) / count;
        const k = Math.min(knots.length - 2, Math.floor((d / long) * (knots.length - 1)));
        const [a, b] = [knots[k], knots[k + 1]];
        if (a.paved || b.paved) {
          continue;
        }
        const t = (d - a.d) / (b.d - a.d);
        const [x, y, z] = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + 0.04, a.z + (b.z - a.z) * t];
        const at = (s, w) => pen.vertex(x - dz * s + dx * w, y, z + dx * s + dz * w, 0, 1, 0, s, w);
        pen.quad(at(-1.25, -0.12), at(1.25, -0.12), at(1.25, 0.12), at(-1.25, 0.12));
      }
    }
  }
  out.use(steel);
  for (const track of found) {
    for (let i = 0; i + 1 < track.knots.length; i++) {
      const flush = track.kind === Bed.Slab || track.knots[i].paved || track.knots[i + 1].paved;
      const up = flush ? 0.05 : 0.18;
      for (const s of [-HALF, HALF]) {
        strip(track, i, s - 0.04, s + 0.04, up);
        if (!lod && !flush) {
          flank(track, i, s - 0.04, up, -1);
          flank(track, i, s + 0.04, up, 1);
        }
      }
    }
  }
}

export const builder = {
  owner: 'bridges',
  lods: [0, 1],
  build(tile, sheet) {
    const given = tile.data.bridges;
    if (!given) {
      return;
    }
    for (const one of given.decks) {
      const kit = deckOf(one);
      kit.draw(sheet, tile, tile.ground);
      if (one.deck.s === 'rail') {
        drawTracks(kit, sheet, tile);
      }
    }
    for (const [ax, az, bx, bz, half, y, high] of given.walls) {
      sheet.wall(ax, az, bx, bz, half, high, y);
    }
    if (given.bars.length || given.faces.length || given.rails?.length) {
      const out = new Out(
        sheet,
        new Way(
          [
            [tile.x0, tile.z0, 0],
            [tile.x0 + 1, tile.z0, 0],
          ],
          undefined,
          true,
        ),
        tile,
        tile.ground,
      );
      let last = null;
      for (const [material, ...p] of given.faces) {
        if (material !== last) {
          last = material;
          out.use(given.materials[last]);
        }
        drawFace(out.pen, p);
      }
      last = null;
      for (const bar of given.bars) {
        if (sheet.lod && Math.max(bar[6], bar[7]) < 12) {
          continue;
        }
        if (bar[8] !== last) {
          last = bar[8];
          out.use(given.materials[last]);
        }
        drawBar(out.pen, bar, sheet.lod);
        drawEnds(out.pen, bar);
      }
      if (given.rails?.length) {
        drawGroundTracks(out, given.rails, tile, sheet.lod);
      }
    }
  },
};
