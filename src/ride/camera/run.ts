// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { mix, smoothNoise, smoothstep, yawOf } from './maths.ts';
import { makeView, viewOf3 } from './view.ts';

const fovOf = (far, share) => (typeof far == 'number' ? far : mix(far[0], far[1], share));
class Run {
  p;
  run = [0];
  static FINE = 40;
  constructor(list) {
    this.p = list.length > 1 ? [...list] : [list[0], list[0].clone()];
    const vector3 = new Vector3();
    const vector3_2 = new Vector3();
    this.raw(0, vector3);
    const i = (this.p.length - 1) * Run.FINE;
    for (let i2 = 1; i2 <= i; i2++) {
      this.raw(i2 / Run.FINE, vector3_2);
      this.run.push(this.run[i2 - 1] + vector3.distanceTo(vector3_2));
      vector3.copy(vector3_2);
    }
  }
  get length() {
    return this.run[this.run.length - 1];
  }
  raw(e, list) {
    const count = this.p.length;
    const count2 = Math.min(count - 2, Math.floor(e));
    const i = e - count2;
    const list2 = this.p[count2];
    const list3 = this.p[count2 + 1];
    const multiplyScalar = this.p[count2 - 1] ?? vector3.copy(list2).multiplyScalar(2).sub(list3);
    const multiplyScalar2 = this.p[count2 + 2] ?? vector3_2.copy(list3).multiplyScalar(2).sub(list2);
    for (const e of ['x', 'y', 'z']) {
      list[e] =
        0.5 *
        (2 * list2[e] +
          (list3[e] - multiplyScalar[e]) * i +
          (2 * multiplyScalar[e] - 5 * list2[e] + 4 * list3[e] - multiplyScalar2[e]) * i * i +
          (3 * list2[e] - multiplyScalar[e] - 3 * list3[e] + multiplyScalar2[e]) * i * i * i);
    }
    return list;
  }
  at(t, n) {
    const r = Math.min(1, Math.max(0, t)) * this.length;
    let i = 0;
    let count = this.run.length - 1;
    while (count - i > 1) {
      const e = (i + count) >> 1;
      if (this.run[e] <= r) {
        i = e;
      } else {
        count = e;
      }
    }
    const o = this.run[count] - this.run[i];
    return this.raw((i + (o > 0 ? (r - this.run[i]) / o : 0)) / Run.FINE, n);
  }
}
const vector3 = new Vector3();
const vector3_2 = new Vector3();
export class Stream {
  view = makeView();
  film = null;
  index = 0;
  time = 0;
  path = null;
  aims = null;
  centre = new Vector3();
  yaw = 0;
  over = false;
  aim = new Vector3();
  listening = false;
  get borrowed() {
    return this.film?.shots[this.index]?.view;
  }
  play(ctx, t, n, r = 0) {
    this.listen(ctx.bus);
    this.film = n.shots.length ? n : null;
    if (this.film) {
      this.open(ctx, t, Math.min(r, n.shots.length - 1));
    }
  }
  stop(out) {
    this.film = null;
    out.clock.rate = 1;
  }
  listen(piece) {
    if (!this.listening) {
      this.listening = true;
      for (const t of [
        'trick',
        'bell',
        'jump',
        'dock.take',
        'dock.return',
        'map.fly',
        'bump',
        'place',
        'horn',
        'flock',
      ]) {
        piece.on(t, (e) => {
          const until = this.film?.shots[this.index]?.until;
          if (!until) {
            return;
          }
          const [r, i] = until.split(':');
          const last = e;
          if (!(r !== t || (i && i !== last?.trick && i !== last?.phase && i !== last?.id))) {
            this.over = true;
          }
        });
      }
    }
  }
  open(ctx, t, index) {
    const shot = this.film.shots[index];
    this.index = index;
    this.time = 0;
    this.over = false;
    const fn = (point) =>
      new Vector3(point[0], point[1] + (shot.sea ? 0 : ctx.world.groundY(point[0], point[2])), point[2]);
    this.path = shot.path ? new Run(shot.path.map(fn)) : null;
    this.aims = Array.isArray(shot.aim) ? new Run(shot.aim.map(fn)) : null;
    if (shot.orbit) {
      this.centre.copy(fn(shot.orbit.round));
    }
    this.yaw = t.heading;
    ctx.clock.rate = shot.rate ?? 1;
  }
  update(out, t, n) {
    let r = false;
    this.time += n;
    const shot = this.film.shots[this.index];
    if (this.time >= shot.for - 0.000001 || this.over) {
      const index = this.index + 1;
      if (index >= this.film.shots.length && !this.film.loop) {
        this.stop(out);
        return true;
      }
      const time = this.over ? 0 : this.time - shot.for;
      this.open(out, t, index % this.film.shots.length);
      this.time = time;
      r = true;
    }
    const shot2 = this.film.shots[this.index];
    const { view, aim } = this;
    const share = runOf(Math.min(1, this.time / shot2.for), shot2.ease);
    this.yaw = yawOf(this.yaw, t.heading, shot2.beside?.loose ?? 0.35, r ? 1000 : n);
    if (shot2.path) {
      this.path.at(share, view.at);
    } else if (shot2.orbit) {
      const e = ((shot2.orbit.from + shot2.orbit.by * share) * Math.PI) / 180;
      const fov = fovOf(shot2.orbit.far, share);
      view.at.set(
        this.centre.x + Math.sin(e) * fov,
        this.centre.y + fovOf(shot2.orbit.high, share),
        this.centre.z - Math.cos(e) * fov,
      );
    } else if (shot2.beside) {
      this.riding(t, shot2.beside.off, shot2.beside.to, share, view.at);
    }
    if (this.aims) {
      this.aims.at(share, aim);
    } else if (shot2.aim === 'rider') {
      this.riding(t, [0, 1.05, 0], undefined, share, aim);
    } else if (shot2.aim && 'rider' in shot2.aim) {
      this.riding(t, shot2.aim.rider, shot2.aim.to, share, aim);
    } else if (shot2.orbit) {
      aim.copy(this.centre);
    } else if (shot2.path) {
      const count = this.path.length || 1;
      const t = Math.min(12, count * 0.15) / count;
      this.path.at(Math.min(1, share + t), aim);
      if (share + t > 1) {
        this.path.at(1 - t, vector3_3);
        this.path.at(1, aim);
        aim.addScaledVector(vector3_3.subVectors(aim, vector3_3), (share + t - 1) / t);
      }
    } else {
      this.riding(t, [0, 1.05, 0], undefined, share, aim);
    }
    const hand = shot2.hand ?? 0;
    const now = out.clock.now;
    if (hand) {
      view.at.x += 0.03 * hand * smoothNoise(now, 0.5, 51);
      view.at.y += 0.025 * hand * smoothNoise(now, 0.7, 52);
      view.at.z += 0.03 * hand * smoothNoise(now, 0.5, 53);
    }
    viewOf3(view.turn, view.at, aim, 0.012 * hand * smoothNoise(now, 0.4, 54));
    view.fov = fovOf(shot2.lens ?? 45, share);
    return r;
  }
  riding(out, point, point2, share, table) {
    const mix2 = point2 ? mix(point[0], point2[0], share) : point[0];
    const mix3 = point2 ? mix(point[1], point2[1], share) : point[1];
    const mix4 = point2 ? mix(point[2], point2[2], share) : point[2];
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    table.set(out.at.x + cos * mix2 + sin * mix4, out.at.y + mix3, out.at.z + sin * mix2 - cos * mix4);
  }
}
const vector3_3 = new Vector3();
function runOf(e, ease) {
  return ease === 'both'
    ? smoothstep(0, 1, e)
    : ease === 'out'
      ? 1 - runOf(1 - e, 'in')
      : ease === 'in'
        ? e < 0.5
          ? (e * e) / 0.75
          : (e - 0.25) / 0.75
        : e;
}
