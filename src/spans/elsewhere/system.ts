// @ts-nocheck
import { Matrix4 } from 'three/webgpu';
import { makeProp } from '../../core/props/levels-of-detail.ts';
import { drawFlexity, drawSd160 } from './vehicles.ts';
import { setCrossings } from './crossings.ts';
import { frameGates, startGates } from './gates.ts';

export const passing = { distance: Infinity, x: 0, y: 0, z: 0, vx: 0, vz: 0, kind: 'subway' };

const SIGHT = 1100;
const GAP = 0.5;
let open = false;
const kinds = {
  sd: { draw: drawSd160, long: 24.8, wide: 2.65, top: 3.72, truck: 8 },
  flexity: { draw: drawFlexity, long: 14, wide: 2.65, top: 3.55, truck: 4 },
};

class Run {
  constructor({ kind, cars, gap, p, t }) {
    this.kind = kind;
    this.cars = cars;
    this.points = p.map(([x, y, z, hidden]) => [x / 100, y / 100, z / 100, hidden]);
    this.along = [0];
    for (let i = 1; i < p.length; i++) {
      const [a, b] = [this.points[i - 1], this.points[i]];
      this.along.push(this.along[i - 1] + Math.hypot(b[0] - a[0], b[2] - a[2]));
    }
    this.times = t.map(([seconds]) => seconds - t[0][0]);
    this.metres = t.map(([, metres]) => metres);
    this.lasts = this.times.at(-1) + 30;
    this.trains = Math.max(1, Math.round(this.lasts / gap));
    this.gap = this.lasts / this.trains;
    this.box = this.points.reduce(
      (box, [x, , z]) => [Math.min(box[0], x), Math.min(box[1], z), Math.max(box[2], x), Math.max(box[3], z)],
      [Infinity, Infinity, -Infinity, -Infinity],
    );
  }
  near(x, z) {
    const [x0, z0, x1, z1] = this.box;
    return x > x0 - SIGHT && x < x1 + SIGHT && z > z0 - SIGHT && z < z1 + SIGHT;
  }
  head(seconds) {
    const i = search(this.times, seconds);
    const span = this.times[i + 1] - this.times[i];
    return (
      this.metres[i] +
      (this.metres[i + 1] - this.metres[i]) * Math.min(1, span > 0 ? (seconds - this.times[i]) / span : 0)
    );
  }
  at(metres, to) {
    const i = search(this.along, metres);
    const [a, b] = [this.points[i], this.points[i + 1]];
    const r = (metres - this.along[i]) / (this.along[i + 1] - this.along[i] || 1);
    to[0] = a[0] + (b[0] - a[0]) * r;
    to[1] = a[1] + (b[1] - a[1]) * r;
    to[2] = a[2] + (b[2] - a[2]) * r;
    to[3] = a[3] || b[3];
    return to;
  }
}
function search(list, value) {
  let low = 0;
  let high = list.length - 2;
  while (low < high) {
    const middle = (low + high + 1) >> 1;
    if (list[middle] <= value) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  return low;
}

let runs = [];
const lengthOf = (run) => run.cars * (kinds[run.kind].long + GAP);
const props = {};
const matrix = new Matrix4();
const front = [0, 0, 0, 0];
const back = [0, 0, 0, 0];

function place(list, index, a, b) {
  const e = matrix.elements;
  if (!a) {
    e.fill(0, 0, 15);
    list.set(index, matrix);
    list.jump(index);
    return;
  }
  const long = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) || 1;
  const [dx, dy, dz] = [(a[0] - b[0]) / long, (a[1] - b[1]) / long, (a[2] - b[2]) / long];
  const flat = Math.hypot(dx, dz) || 1;
  e[0] = -dz / flat;
  e[1] = 0;
  e[2] = dx / flat;
  e[8] = -dx;
  e[9] = -dy;
  e[10] = -dz;
  e[4] = e[9] * e[2] - e[10] * e[1];
  e[5] = e[10] * e[0] - e[8] * e[2];
  e[6] = e[8] * e[1] - e[9] * e[0];
  e[12] = (a[0] + b[0]) / 2;
  e[13] = (a[1] + b[1]) / 2;
  e[14] = (a[2] + b[2]) / 2;
  list.set(index, matrix);
}
const BODY = 6.5;
const NEAR = 150;
const bodies = [];
function moveBodies(ctx) {
  const { x, z } = ctx.rider.at;
  let used = 0;
  for (const run of runs) {
    if (!run.near(x, z)) {
      continue;
    }
    const spec = kinds[run.kind];
    const step = spec.long + GAP;
    for (let k = 0; k < run.trains; k++) {
      const since = (ctx.clock.now + k * run.gap) % run.lasts;
      const head = run.head(since);
      run.at(head, front);
      if (Math.hypot(front[0] - x, front[2] - z) > NEAR + run.cars * step) {
        continue;
      }
      const speed = (run.head(Math.min(run.lasts, since + 0.2)) - head) / 0.2;
      const pieces = Math.ceil(spec.long / BODY);
      for (let i = 0; i < run.cars * pieces; i++) {
        const centre = head - Math.floor(i / pieces) * step - ((i % pieces) + 0.5) * (spec.long / pieces);
        if (centre < 1) {
          break;
        }
        run.at(centre + 1, front);
        run.at(centre - 1, back);
        const [px, py, pz] = [(front[0] + back[0]) / 2, (front[1] + back[1]) / 2, (front[2] + back[2]) / 2];
        if (front[3] || Math.hypot(px - x, pz - z) > NEAR || py - ctx.world.groundY(px, pz) > 2.5) {
          continue;
        }
        const body = (bodies[used] ??= ctx.movers.add('train'));
        used++;
        Object.assign(body, {
          x: px,
          y: py,
          z: pz,
          yaw: Math.atan2(front[0] - back[0], -(front[2] - back[2])),
          speed,
          halfLength: spec.long / pieces / 2 + 0.3,
          halfWidth: spec.wide / 2,
          height: spec.top,
        });
      }
    }
  }
  while (bodies.length > used) {
    ctx.movers.remove(bodies.pop());
  }
}

export const system = {
  name: 'light-rail',
  async start(ctx) {
    ctx.bus.on('shown', () => {
      open = true;
    });
    const given = ctx.files.has('spans/rail.json') ? await ctx.files.json('spans/rail.json') : [];
    runs = (given.runs ?? given).map((run) => new Run(run));
    setCrossings(given.crossings ?? [], runs, lengthOf);
    startGates(ctx);
    for (const [name, spec] of Object.entries(kinds)) {
      const mine = runs.filter((run) => run.kind === name);
      const rows = mine.reduce((sum, run) => sum + run.trains * (run.cars - 2), 0);
      const tips = mine.reduce((sum, run) => sum + run.trains * 2, 0);
      const make = (end, most) => {
        const text = 'lrt.' + name + (end ? '.end' : '');
        return ctx.props.moving(
          text,
          makeProp(ctx, text, (out, lod) => spec.draw(out, lod, end), [70, 300, 1150]),
          Math.max(1, most),
        );
      };
      props[name] = { spec, mine, rows, tips, cars: make(false, rows), ends: make(true, tips) };
    }
  },
  step(ctx) {
    moveBodies(ctx);
  },
  frame(_, ctx) {
    frameGates(ctx);
    const now = ctx.clock.now + ctx.clock.blend / 120;
    const { x, y, z } = ctx.camera.position;
    passing.distance = Infinity;
    for (const { spec, mine, rows, tips, cars, ends } of Object.values(props)) {
      if (!open || !mine.some((run) => run.near(x, z))) {
        if (cars.count || ends.count) {
          cars.count = ends.count = 0;
          cars.commit();
          ends.commit();
        }
        continue;
      }
      cars.count = rows;
      ends.count = tips;
      const step = spec.long + GAP;
      let middle = 0;
      let outer = 0;
      for (const run of mine) {
        for (let k = 0; k < run.trains; k++) {
          const since = (now + k * run.gap) % run.lasts;
          const head = run.head(since);
          const near = Math.hypot(run.at(head, front)[0] - x, front[2] - z) < SIGHT;
          for (let car = 0; car < run.cars; car++) {
            const last = car === run.cars - 1;
            const [list, index] = car === 0 || last ? [ends, outer++] : [cars, middle++];
            const centre = head - (car + 0.5) * step;
            let shown = near && centre > spec.truck;
            if (shown) {
              run.at(centre + spec.truck, front);
              run.at(centre - spec.truck, back);
              shown = !(front[3] && back[3]);
            }
            place(list, index, shown && (last ? back : front), last ? front : back);
            if (shown) {
              const to = [front, back].map((p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z));
              const distance = (to[0] + to[1]) / 2;
              if (distance < passing.distance) {
                const speed = (run.head(Math.min(run.lasts, since + 0.2)) - head) / 0.2 / (2 * spec.truck);
                Object.assign(passing, {
                  distance,
                  x: (front[0] + back[0]) / 2,
                  y: (front[1] + back[1]) / 2,
                  z: (front[2] + back[2]) / 2,
                  vx: (front[0] - back[0]) * speed,
                  vz: (front[2] - back[2]) * speed,
                  kind: 'commuter',
                });
              }
            }
          }
        }
      }
      cars.commit();
      ends.commit();
    }
  },
};
