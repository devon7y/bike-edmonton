// @ts-nocheck
import { Matrix4 } from 'three/webgpu';
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { Strip } from '../../world/schema.ts';
import { closed, crossings, skewOf } from './crossings.ts';

const SIGHT = 320;
const MOST = 48;
const SECONDS = 7;
const LATE = 4;
const LONG = 6;

const white = { surface: 'paint.gloss', tint: [232, 232, 228], wear: 0.3 };
const red = { surface: 'paint.gloss', tint: [190, 32, 30], wear: 0.3 };
const grey = { surface: 'steel.galvanised', tint: [168, 170, 172], wear: 0.5 };
const black = { surface: 'paint.matt', tint: [22, 22, 24], wear: 0.3 };

function drawMast(out) {
  out.use(grey).box(0, 0, 0, 0.13, 3.7, 0.13);
  out.use(grey).box(0, 0, 0, 0.5, 0.35, 0.5);
  out.use(grey).box(0.02, 0.8, 0, 0.34, 0.5, 0.42);
  for (const s of [-1, 1]) {
    const [c, w] = [0.42, 0.075];
    const at = [
      [-c - w * s * 0.7, 3.35 - c * s + w * 0.7, 0.1],
      [-c + w * s * 0.7, 3.35 - c * s - w * 0.7, 0.1],
      [c + w * s * 0.7, 3.35 + c * s - w * 0.7, 0.1],
      [c - w * s * 0.7, 3.35 + c * s + w * 0.7, 0.1],
    ];
    out.use(white).face(at);
    out.use(white).face([...at].reverse());
  }
  out.use(black).box(0, 2.32, 0.08, 0.95, 0.3, 0.08);
}
function drawArm(out) {
  const n = 8;
  for (let i = 0; i < n; i++) {
    out.use(i % 2 ? red : white).box(-0.3 - (LONG * (i + 0.5)) / n, 0, 0, LONG / n, 0.11, 0.05);
  }
  out.use(grey).box(0.35, -0.08, 0, 0.7, 0.26, 0.14);
}
function drawLamp(out) {
  const pen = out.pen('glow', { shadow: 'none' }).tint(255, 34, 26).data(1.6, 1, 0, 0.2);
  const first = pen.count;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    pen.vertex(Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0, 0, 0, 1, 0, 0);
  }
  for (let i = 1; i < 9; i++) {
    pen.triangle(first, first + i, first + i + 1);
  }
}

let places = [];
const lists = {};
const matrix = new Matrix4();

function placesOf(world) {
  const out = [];
  for (const crossing of crossings) {
    if (!crossing.gates) {
      continue;
    }
    const edge = world.graph.edges[crossing.edge];
    const p = edge.points;
    for (const dir of [1, -1]) {
      const lanes = edge.strips.filter(
        (strip) => strip.dir === dir && (strip.kind === Strip.Travel || strip.kind === Strip.Bus),
      );
      if (!lanes.length) {
        continue;
      }
      const [dx, dz] = directionAt(p, crossing.tracks[0]).map((v) => v * dir);
      const track = crossing.tracks.reduce((a, b) => (b.x * dx + b.z * dz < a.x * dx + a.z * dz ? b : a));
      const right = Math.max(...lanes.map((s) => s.at * dir + s.width / 2));
      const left = Math.min(...lanes.map((s) => s.at * dir - s.width / 2));
      const back = 3.1 + skewOf(track, dx, dz, edge.width / 2);
      const side = right + 0.7;
      const [x, z] = [track.x - dx * back - dz * side, track.z - dz * back + dx * side];
      out.push({ crossing, x, z, dx, dz, long: Math.min(11, right - left + 0.2) });
    }
  }
  return out;
}
function directionAt(p, { x, z }) {
  let best = [0, 1];
  let least = Infinity;
  for (let i = 0; i + 5 < p.length; i += 3) {
    const [ux, uz] = [p[i + 3] - p[i], p[i + 5] - p[i + 2]];
    const long = Math.hypot(ux, uz) || 1;
    const s = Math.min(1, Math.max(0, ((x - p[i]) * ux + (z - p[i + 2]) * uz) / (long * long)));
    const far = Math.hypot(p[i] + ux * s - x, p[i + 2] + uz * s - z);
    if (far < least) {
      least = far;
      best = [ux / long, uz / long];
    }
  }
  return best;
}

export function startGates(ctx) {
  if (!crossings.some((crossing) => crossing.gates)) {
    return;
  }
  places = placesOf(ctx.world);
  const make = (text, draw, most) =>
    ctx.props.moving(
      text,
      makeProp(ctx, text, (out) => draw(out), [60, 160, SIGHT]),
      most,
    );
  lists.mast = make('crossing.mast', drawMast, MOST);
  lists.arm = make('crossing.arm', drawArm, MOST);
  lists.lamp = make('crossing.lamp', drawLamp, MOST);
}

let last = 0;
export function frameGates(ctx) {
  if (!places.length) {
    return;
  }
  const now = ctx.clock.now + ctx.clock.blend / 120;
  const passed = Math.min(0.2, Math.max(0, now - last));
  last = now;
  const { x, z } = ctx.camera.position;
  let used = 0;
  let lamps = 0;
  const e = matrix.elements;
  for (const place of places) {
    if (used >= MOST || Math.hypot(place.x - x, place.z - z) > SIGHT) {
      continue;
    }
    const y = ctx.world.groundY(place.x, place.z);
    const shut = closed(place.crossing, ctx.clock.now);
    place.late = shut ? (place.late ?? LATE) - passed : LATE;
    const to = shut && place.late <= 0 ? 1 : 0;
    place.arm = Math.min(1, Math.max(0, (place.arm ?? 0) + Math.sign(to - (place.arm ?? 0)) * (passed / SECONDS)));
    const { dx, dz } = place;
    const base = (list, index, up, right, back, turn, long) => {
      const [c, s] = [Math.cos(turn), Math.sin(turn)];
      const [rx, rz] = [-dz, dx];
      e[0] = -rx * c * long;
      e[1] = s * long;
      e[2] = -rz * c * long;
      e[4] = rx * s;
      e[5] = c;
      e[6] = rz * s;
      e[8] = dx;
      e[9] = 0;
      e[10] = dz;
      e[12] = place.x + rx * right - dx * back;
      e[13] = y + up;
      e[14] = place.z + rz * right - dz * back;
      list.set(index, matrix);
    };
    base(lists.mast, used, 0, 0, 0, 0, 1);
    base(lists.arm, used, 1.05, 0, 0.16, (1 - place.arm) * 1.45, place.long / LONG);
    if (shut && lamps < MOST) {
      base(lists.lamp, lamps++, 2.47, now % 1 < 0.5 ? -0.32 : 0.32, 0.13, 0, 1);
    }
    used++;
  }
  lists.mast.count = lists.arm.count = used;
  lists.lamp.count = lamps;
  for (const list of Object.values(lists)) {
    list.commit();
  }
}
