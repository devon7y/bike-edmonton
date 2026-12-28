// @ts-nocheck
import { STEP } from '../../core/lift.ts';
import { makeYaw } from '../../street/lanes.ts';
import { Carried } from '../pose.ts';
import { makeVoiceLines } from './voice-lines.ts';
import { makeFinder } from './finder.ts';

export const scenesNumber = STEP * 4;
const scenesNumber2 = 1.9;
export const scenesNumber3 = 0.506;
export const yawTo = (dx, dz) => Math.atan2(dx, -dz);
export const scenesOf = (e, yawTo) => Math.atan2(Math.sin(yawTo - e), Math.cos(yawTo - e));
export const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const makeBell = () => ({
  at: -1000000000,
  x: 0,
  z: 0,
  size: 0,
  mover: null,
});
const seen = new Set();
export class Scenes {
  part;
  who = -1;
  born;
  stage;
  constructor(stage, t) {
    this.stage = stage;
    this.born = stage.now;
    this.part = stage.crowd.cast(t);
  }
  static of(stage, walker, how = 'near') {
    seen.add(walker);
    const who = walker.who;
    return new Scenes(stage, {
      x: walker.x,
      z: walker.z,
      yaw: walker.yaw,
      how,
      fromX: walker.x,
      fromZ: walker.z,
      reach: 4,
      score: (walker2) => (walker2 === walker && walker2.who === who ? 1 : -1),
    });
  }
  static at(x, y, z, yaw, pitch = {}) {
    return new Scenes(x, {
      x: y,
      z,
      yaw,
      how: 'bring',
      ...pitch,
    });
  }
  get walker() {
    const walker = this.part.walker;
    if (!walker || !walker.here) {
      return null;
    }
    if (this.who < 0) {
      this.who = walker.who;
      seen.add(walker);
    }
    return walker.who === this.who ? walker : null;
  }
  get lost() {
    return this.walker === null && (this.who >= 0 || this.stage.now - this.born > 0.3);
  }
  go(x, z, pace) {
    this.part.x = x;
    this.part.z = z;
    this.part.pace = pace;
  }
  stay() {
    const walker = this.walker;
    if (walker) {
      this.part.x = walker.x;
      this.part.z = walker.z;
    }
  }
  face(yaw) {
    this.part.yaw = yaw;
  }
  faceTo(e, t) {
    const walker = this.walker;
    if (walker) {
      this.part.yaw = yawTo(e - walker.x, t - walker.z);
    }
  }
  look(lookX, lookZ) {
    this.part.lookX = lookX;
    this.part.lookZ = lookZ;
  }
  lookAway() {
    this.part.lookX = this.part.lookZ = undefined;
  }
  watch() {
    this.look(this.stage.rider.at.x, this.stage.rider.at.z);
  }
  act(doing, gesture = 0) {
    this.part.doing = doing;
    this.part.gesture = gesture;
  }
  away(e, t) {
    const walker = this.walker;
    return walker ? Math.hypot(walker.x - e, walker.z - t) : Infinity;
  }
  say(e) {
    const walker = this.walker;
    if (
      !walker ||
      !this.stage.voice.say(
        e,
        walker.x,
        walker.y + 0.92 * (this.stage.crowd.bodies[walker.body]?.height ?? 1.7),
        walker.z,
      )
    ) {
      return false;
    }
    walker.speaks = this.stage.voice.endedAt;
    return true;
  }
  end() {
    this.part.done = true;
    if (this.part.walker) {
      seen.delete(this.part.walker);
    }
  }
}
export function scenesOf2(ctx, crowd) {
  const { rider, clock, world } = ctx;
  const rng = ctx.random('street.scenes');
  const voice = makeVoiceLines(ctx);
  const spots = makeFinder();
  const list = [];
  const at = ctx.rider.at.clone();
  const u = {
    y: 0,
    surface: '',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  const yaw = makeYaw();
  const f = {
    ctx,
    rider,
    voice,
    rng,
    crowd,
    spots,
    fx: 0,
    fz: -1,
    v: 0,
    rode: 0,
    moved: 0,
    still: 0,
    road: yaw,
    cues: {
      bell: makeBell(),
      horn: makeBell(),
      birds: makeBell(),
      miss: makeBell(),
      bump: makeBell(),
      trick: makeBell(),
      map: makeBell(),
    },
    get now() {
      return clock.now;
    },
    between: (e, t) => e + (t - e) * rng(),
    chance: (e) => rng() < e,
    mark(e, x, z, size = 1, mover = null) {
      e.at = clock.now;
      e.x = x;
      e.z = z;
      e.size = size;
      e.mover = mover;
    },
    ago: (bell) => clock.now - bell.at,
    spend(close) {
      close.at = -1000000000;
    },
    ahead: (e, t) => (e - rider.at.x) * f.fx + (t - rider.at.z) * f.fz,
    aside: (e, t) => (t - rider.at.z) * f.fx - (e - rider.at.x) * f.fz,
    far: (e, t) => Math.hypot(e - rider.at.x, t - rider.at.z),
    clear(e, t, n = 0.3) {
      for (const station of world.stations) {
        if (Math.abs(e - station.x) > 45 || Math.abs(t - station.z) > 45) {
          continue;
        }
        const r = e - station.x;
        const i = t - station.z;
        const sin = Math.sin(station.yaw);
        const cos = Math.cos(station.yaw);
        if (Math.abs(r * sin - i * cos) < station.length / 2 + 0.7 && Math.abs(r * cos + i * sin) < scenesNumber2) {
          return false;
        }
      }
      at.set(e, world.groundY(e, t), t);
      return !world.push(at, n) || Math.hypot(at.x - e, at.z - t) < 0.03;
    },
    open(e, t, n, r) {
      const i = Math.max(1, Math.ceil(Math.hypot(n - e, r - t) / 0.4));
      for (let i2 = 0; i2 <= i; i2++) {
        if (!f.clear(e + ((n - e) * i2) / i, t + ((r - t) * i2) / i)) {
          return false;
        }
      }
      return true;
    },
    under(e, t) {
      return world.footing(e, t, world.groundY(e, t) + 0.4, u).kind;
    },
    traffic(x, z, r) {
      for (let i = ctx.movers.near(x, z, r, list) - 1; i >= 0; i--) {
        const e = list[i];
        if (e.kind !== 'person' && e.kind !== 'parked' && e.kind !== 'rider' && e.speed > 0.8) {
          return true;
        }
      }
      return false;
    },
    mover(x, z, r, fn) {
      let a = null;
      let distance = r;
      for (let s = ctx.movers.near(x, z, r, list) - 1; s >= 0; s--) {
        const e = list[s];
        const distance2 = Math.hypot(e.x - x, e.z - z);
        if (distance2 < distance && fn(e)) {
          distance = distance2;
          a = e;
        }
      }
      return a;
    },
    find(fn) {
      let walker = null;
      let i = 0;
      for (const walker2 of crowd.walkers) {
        if (!walker2.here || walker2.speaks > clock.now || seen.has(walker2)) {
          continue;
        }
        const t = fn(walker2, f.ahead(walker2.x, walker2.z), f.aside(walker2.x, walker2.z));
        if (t > i) {
          i = t;
          walker = walker2;
        }
      }
      return walker;
    },
    company(walker, n) {
      let r = 0;
      for (const walker2 of crowd.walkers) {
        if (
          walker2 !== walker &&
          walker2.here &&
          Math.abs(walker2.x - walker.x) < n &&
          Math.abs(walker2.z - walker.z) < n
        ) {
          r++;
        }
      }
      return r;
    },
    can: (look, n) => ((crowd.bodies[look.body]?.can ?? 0) & Carried[n]) !== 0,
    female: (look) => crowd.bodies[look.body]?.female ?? false,
    beat(e) {
      const rider2 = rider;
      const r = rider2.state === 'riding';
      const distance = Math.hypot(rider2.velocity.x, rider2.velocity.z);
      f.v = r ? Math.max(distance, Math.abs(rider2.speed)) : 0;
      if (distance > 1) {
        f.fx = rider2.velocity.x / distance;
        f.fz = rider2.velocity.z / distance;
      } else {
        f.fx = Math.sin(rider2.yaw);
        f.fz = -Math.cos(rider2.yaw);
      }
      if (r) {
        f.rode += e;
        if (f.v > 1) {
          f.moved += e;
        }
        f.still = f.v < 0.4 ? f.still + e : 0;
      } else {
        f.rode = f.moved = f.still = 0;
      }
      if (!world.graph.nearest(rider2.at.x, rider2.at.z, 30, yaw)) {
        yaw.edge = -1;
      }
      for (const walker of seen) {
        if (!walker.here) {
          seen.delete(walker);
        }
      }
    },
  };
  return f;
}
