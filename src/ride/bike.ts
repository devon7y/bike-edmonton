// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import { partsList, partsList2, partsNumber3, wheel } from '../bike/parts.ts';
import { groundOf, groundsNumber, groundsTable, groundsTable2, help } from './grounds.ts';
import { clamp, easeShare, smoothstep, wrapAngle } from '../core/maths.ts';
import { Front } from './wheel.ts';

const bikeValue = partsList2[2];
const bikeNumber = -partsList[2];
const bikeNumber2 = bikeValue + bikeNumber;
const high = 6.3;
const low = 1.5;
export class Bike {
  world;
  moves;
  mover;
  posts;
  at = new Vector3();
  yaw = 0;
  speed = 0;
  lean = 0;
  leaning = 0;
  yawRate = 0;
  pitch = 0;
  bars = 0;
  steer = 0;
  effort = 0;
  standing = 0;
  braking = 0;
  skid = 0;
  crank = 1.2;
  turned = {
    front: 0,
    rear: 0,
  };
  rise = 0;
  slope = 0;
  accel = 0;
  give = 0;
  giving = 0;
  away = false;
  ground = groundOf('ground.asphalt');
  front;
  rear;
  stuck = 0;
  touched = 9;
  bumped = () => {};
  age = 0;
  led = 0;
  spun = 0;
  hauling = 0;
  upward = 0;
  knockAt = 0;
  knockN = 1;
  rolled = 0;
  standstill = 0;
  since = 1;
  probe = new Vector3();
  safe = {
    x: 0,
    z: 0,
    yaw: 0,
  };
  reach = {
    reach: 0,
    except: undefined,
  };
  constructor(world, moves, mover, posts = () => false) {
    this.world = world;
    this.moves = moves;
    this.mover = mover;
    this.posts = posts;
    this.front = new Front(world);
    this.rear = new Front(world);
    this.reach.except = mover;
  }
  place(e, t, yaw, r = this.world.groundY(e, t) + 0.3) {
    this.yaw = wrapAngle(yaw);
    this.speed = this.lean = this.leaning = this.yawRate = this.bars = this.steer = 0;
    this.effort =
      this.standing =
      this.braking =
      this.skid =
      this.rise =
      this.slope =
      this.accel =
      this.give =
      this.giving =
      this.stuck =
      this.led =
      this.spun =
        0;
    this.away = false;
    this.at.set(e, r, t);
    this.moves.reset();
    this.settle(r);
  }
  settle(z = this.at.y + 0.1) {
    const sin = Math.sin(this.yaw);
    const yaw = -Math.cos(this.yaw);
    const { at } = this;
    this.rear.stand(at.x - sin * bikeValue, at.z - yaw * bikeValue, z, sin, yaw);
    this.front.stand(at.x + sin * bikeNumber, at.z + yaw * bikeNumber, z, sin, yaw);
    this.hang();
  }
  hang() {
    this.at.y = (this.rear.y * bikeNumber + this.front.y * bikeValue) / bikeNumber2;
    this.pitch = Math.atan2(this.front.y - this.rear.y, bikeNumber2);
  }
  get airborne() {
    return this.away || (this.front.clear > 0.04 && this.rear.clear > 0.04);
  }
  step(e, t, n) {
    const { moves, at } = this;
    const speed = this.speed;
    moves.before(e, t);
    this.ground = groundOf(this.rear.under.surface);
    const o = !this.away && this.rear.clear < 0.04;
    this.push(e, t, n, o);
    this.turn(e, t, n, o);
    const sin = Math.sin(this.yaw);
    const cos = -Math.cos(this.yaw);
    const speed2 = this.speed * e;
    this.safe.x = at.x;
    this.safe.z = at.z;
    this.safe.yaw = this.yaw;
    const u = at.x - sin * bikeValue + sin * speed2;
    const d = at.z - cos * bikeValue + cos * speed2;
    this.yaw = wrapAngle(this.yaw + this.yawRate * e);
    const sin2 = Math.sin(this.yaw);
    const cos2 = -Math.cos(this.yaw);
    at.x = u + sin2 * bikeValue;
    at.z = d + cos2 * bikeValue;
    this.since += e;
    this.meet(e, t.go > 0.1);
    this.height(e);
    const distance = Math.hypot(at.x - this.safe.x, at.z - this.safe.z) * (this.speed < 0 ? -1 : 1);
    this.stuck =
      t.go > 0.1 && Math.abs(this.speed) < 0.35 && Math.abs(distance) < 0.25 * e
        ? this.stuck + e
        : Math.max(0, this.stuck - 3 * e);
    this.turned.front += distance / wheel;
    this.turned.rear += (distance * (1 - this.skid)) / wheel;
    if (this.effort > 0.03 && o) {
      this.crank += ((clamp(Math.abs(this.speed), low, high) * e) / wheel) * partsNumber3 * this.effort;
    } else if (Math.abs(this.speed) > 0.7) {
      this.level(e);
    }
    this.accel += ((this.speed - speed) / e - this.accel) * easeShare(0.09, e);
  }
  level(e) {
    const t = Math.ceil(this.crank / Math.PI - 0.15) * Math.PI;
    this.crank += (t - this.crank) * easeShare(0.22, e);
  }
  push(e, out, help, r) {
    const { moves } = this;
    const go = moves.drive && out.brake < 0.05 ? out.go : 0;
    const o = go > 0 && this.speed > help.top;
    this.effort +=
      ((o ? 0 : go) - this.effort) * easeShare(go > this.effort ? groundsTable.push : groundsTable.ease, e);
    this.standing += ((out.stand && go > 0 && !o ? 1 : 0) - this.standing) * easeShare(0.22, e);
    const speed = Math.abs(this.speed);
    const c = this.speed < 0 ? -1 : 1;
    this.standstill =
      speed < 0.12 && out.brake > 0.3 ? this.standstill + e : out.brake > 0.3 && this.speed < 0 ? this.standstill : 0;
    if (help.takes) {
      this.hauling = 0;
    } else if (this.stuck > 0.45 && Math.abs(out.steer) > 0.2 && this.hauling <= 0) {
      this.hauling = 0.75;
      this.stuck = 0;
    }
    this.hauling = out.go > 0 && Math.abs(out.steer) > 0.2 && r && !help.takes ? this.hauling - e : 0;
    const l = this.hauling > 0 || help.back === true;
    const u = l || (this.standstill > groundsTable.backAfter && !out.stand && !out.hop && !out.lift);
    this.braking += ((u ? 0 : out.brake) - this.braking) * easeShare(groundsTable.lever, e);
    if (!r) {
      this.speed -= this.speed * 0.02 * e;
      return;
    }
    const grip = this.ground.grip;
    const f = (groundsTable.hub + this.ground.drag) * Math.min(1, speed / 0.35) + groundsTable.air * speed * speed;
    let p =
      -groundsNumber *
      Math.sin(clamp(this.slope, -0.3, 0.3)) *
      (this.slope * c > 0 ? groundsTable.uphill : groundsTable.downhill);
    if (this.effort > 0.01 && !u) {
      const effort = this.effort;
      const t = (0.4 + 0.6 * effort) * (1 + groundsTable.standing * this.standing);
      const n = groundsTable.top * (0.3 + 0.7 * effort) * (1 - groundsTable.hill * clamp(this.slope - 0.025, 0, 0.25));
      const shove = Math.min(groundsTable.shove, groundsTable.power / Math.max(speed, 1)) * t;
      const i = Math.max(0, (n - this.speed) / groundsTable.governor + f - p);
      p +=
        Math.min(shove, i) *
        Math.min(1, effort * 4) *
        (1 - 0.2 * (1 - smoothstep(5, 10, speed)) * Math.cos(2 * this.crank));
    }
    let m = f + moves.drag;
    if (this.braking > 0.01) {
      m += this.braking * groundsTable.brake * Math.min(1, grip + 0.12);
    }
    if (this.speed > help.top) {
      m += Math.min(4, 1 + 2.2 * (this.speed - help.top)) * help.share;
    }
    if (this.speed > groundsTable.most) {
      m += 3 * (this.speed - groundsTable.most);
    }
    if (speed < 0.5 && this.effort < 0.05 && !u) {
      m += 1.2 + Math.abs(p);
    }
    if (u) {
      this.speed += ((help.back ? -1.3 : l ? -0.6 : -groundsTable.back) - this.speed) * easeShare(l ? 0.12 : 0.28, e);
    } else if (this.speed < 0) {
      this.speed = Math.min(0, this.speed + (2 + this.effort * 3) * e);
    } else {
      this.speed += p * e;
      this.speed = this.speed > 0 ? Math.max(0, this.speed - m * e) : Math.min(0, this.speed + m * e);
    }
  }
  turn(e, t, help2, r) {
    const { moves } = this;
    const speed = Math.abs(this.speed);
    const o = this.speed < -0.02 ? -1 : 1;
    const steer = help2.takes ? 0 : t.steer * moves.steerShare;
    const high =
      (Math.abs(steer) < Math.abs(this.steer) || steer * this.steer < 0 ? groundsTable2.back : groundsTable2.over) * e;
    this.steer += clamp(steer - this.steer, -high, high);
    const side = groundsTable2.side * this.ground.grip;
    const u = smoothstep(groundsTable2.bars, groundsTable2.leans, speed);
    const side2 = Math.min(side / Math.max(speed, 0.4), groundsTable2.spin * smoothstep(0, 1.6, speed));
    let turn = this.steer * side2 * o;
    if (speed < 1.2) {
      turn += this.steer * help.pivot * this.effort * (1 - smoothstep(0.2, 1.2, speed));
    }
    if (this.hauling > 0) {
      turn = this.steer * 1.5;
    }
    this.led += ((help2.share > 0 ? help2.bend : 0) - this.led) * easeShare(0.11, e);
    this.spun += ((help2.share > 0 ? help2.pivot : 0) - this.spun) * easeShare(0.14, e);
    if (help2.share > 0) {
      turn += help2.share * (clamp(this.led * speed, -groundsTable2.spin, groundsTable2.spin) * o + this.spun);
    }
    this.age += e;
    if (r && speed > 1.5) {
      turn +=
        (0.075 *
          smoothstep(1.5, 4, speed) *
          (1 - Math.min(1, 3 * Math.abs(this.steer))) *
          (Math.sin(1.7 * this.age) + 0.7 * Math.sin(2.9 * this.age + 1.1))) /
        speed;
    }
    const p = !Number.isNaN(moves.turn);
    if (p) {
      turn = moves.turn;
    }
    const lean = r
      ? clamp(Math.atan((speed * turn) / groundsNumber), -groundsTable2.most, groundsTable2.most) * moves.upright
      : this.lean * 0.4;
    const lean2 = groundsTable2.lean;
    this.leaning += ((lean - this.lean) * lean2 * lean2 - 2 * groundsTable2.damp * lean2 * this.leaning) * e;
    this.lean += this.leaning * e;
    const turn2 = speed > 0.5 ? ((Math.tan(this.lean) * groundsNumber) / speed) * o : turn;
    if (!r && !p) {
      this.yawRate *= 1 - easeShare(0.5, e);
    } else {
      this.yawRate = p ? turn : turn + (turn2 - turn) * u * groundsTable2.weight;
    }
    const yawRate = speed > 0.6 ? this.yawRate / (this.speed || 1) : this.steer * 0.5;
    const v = Math.sin(this.crank) * this.effort * 0.03 * (1 - smoothstep(0.6, 4, speed));
    const y = clamp(Math.atan(bikeNumber2 * yawRate) - groundsTable2.counter * this.leaning * u + v, -0.8, 0.8);
    this.bars += clamp((y - this.bars) * easeShare(0.03, e), -4 * e, 4 * e);
  }
  pushed(e, t) {
    const set = this.probe.set(e, this.at.y, t);
    const out = this.out;
    this.reach.reach = this.moves.reach;
    const c = this.world.push(set, help.radius, this.reach);
    if (c !== null && this.moves.met(c)) {
      out.dx = out.dz = 0;
      out.c = null;
      return out;
    }
    const posts = this.posts(set, help.radius);
    out.dx = set.x - e;
    out.dz = set.z - t;
    out.c = c ?? (posts ? this.post : null);
    return out;
  }
  out = {
    dx: 0,
    dz: 0,
    c: null,
  };
  post = {
    nx: 0,
    nz: 0,
    depth: 0,
    mover: null,
  };
  meet(e, t) {
    const { at } = this;
    const speed = Math.abs(this.speed);
    let i = 0;
    let a = 0;
    let o = null;
    let s = false;
    for (let i2 = 0; i2 < 3; i2++) {
      const sin = Math.sin(this.yaw);
      const cos = -Math.cos(this.yaw);
      const ends = help.ends;
      const pushed = this.pushed(at.x + sin * ends, at.z + cos * ends);
      const dx = pushed.dx;
      const dz = pushed.dz;
      const mover = pushed.c?.mover ?? null;
      const pushed2 = this.pushed(at.x - sin * ends, at.z - cos * ends);
      const dx2 = pushed2.dx;
      const dz2 = pushed2.dz;
      const mover2 = pushed2.c?.mover ?? null;
      if (!dx && !dz && !dx2 && !dz2) {
        break;
      }
      s = true;
      o ??= mover ?? mover2;
      i += dx + dx2;
      a += dz + dz2;
      const g = dx * sin + dz * cos;
      const _ = dx2 * sin + dz2 * cos;
      const v = -dx * cos + dz * sin;
      const y = -dx2 * cos + dz2 * sin;
      const b = g * _ < 0 ? g + _ : Math.abs(g) > Math.abs(_) ? g : _;
      const x = (v + y) / 2;
      at.x += sin * b - cos * x;
      at.z += cos * b + sin * x;
      this.yaw = wrapAngle(this.yaw + clamp((v - y) / (2 * ends), -0.2, 0.2));
    }
    const c = this.speed >= 0 ? this.front.shut > 0 : this.rear.shut < 0;
    if (!s && (!c || this.away)) {
      this.touched += e;
      return;
    }
    this.touched = 0;
    const sin = Math.sin(this.yaw);
    const cos = -Math.cos(this.yaw);
    let d;
    if (c && !this.away) {
      d = 1;
      at.x = this.safe.x;
      at.z = this.safe.z;
    } else {
      const distance = Math.hypot(i, a) || 1;
      i /= distance;
      a /= distance;
      d = -(i * sin + a * cos) * (this.speed < 0 ? -1 : 1);
      if (this.tight()) {
        at.x = this.safe.x;
        at.z = this.safe.z;
        this.yaw = this.safe.yaw;
        d = Math.max(d, 0.9);
      }
    }
    if (d <= 0) {
      return;
    }
    const f = o
      ? Math.max(0, d * speed + Math.max(0, o.speed * (Math.sin(o.yaw) * i - Math.cos(o.yaw) * a)))
      : d * speed;
    if (this.since > 0.35 && f > 0.9) {
      this.since = 0;
      this.giving -= Math.min(0.5, f * 0.07);
      this.bumped(f, o);
    }
    if (d > 0.72) {
      if (speed > 4.5) {
        this.moves.knock(speed);
      }
      this.speed = speed > 1.2 ? -Math.sign(this.speed) * Math.min(0.7, speed * 0.1) : 0;
      if (t && speed <= 1.2) {
        this.speed = 0;
      }
    } else {
      this.speed *= 1 - Math.min(0.5, 0.55 * d * d);
      const t = Math.sign(sin * a - cos * i);
      this.yaw = wrapAngle(this.yaw + t * Math.min(2.2 * d, 1.3) * Math.min(1, speed) * e * 2);
    }
  }
  tight() {
    const { at } = this;
    const sin = Math.sin(this.yaw) * help.ends;
    const n = -Math.cos(this.yaw) * help.ends;
    for (let r = -1; r <= 1; r += 2) {
      const pushed = this.pushed(at.x + sin * r, at.z + n * r);
      if (Math.hypot(pushed.dx, pushed.dz) > 0.03) {
        return true;
      }
    }
    return false;
  }
  fits(e, t, n, y = this.at.y) {
    const sin = Math.sin(n) * help.ends;
    const a = -Math.cos(n) * help.ends;
    const y2 = this.at.y;
    this.at.y = y;
    let s = true;
    for (let n = -1; n <= 1 && s; n += 2) {
      const pushed = this.pushed(e + sin * n, t + a * n);
      s = Math.hypot(pushed.dx, pushed.dz) < 0.02;
    }
    this.at.y = y2;
    return s;
  }
  height(e) {
    const { at, front, rear, moves } = this;
    const sin = Math.sin(this.yaw);
    const yaw = -Math.cos(this.yaw);
    const speed = this.speed;
    const thing = at.x - sin * bikeValue;
    const x = at.z - yaw * bikeValue;
    const thing2 = at.x + sin * bikeNumber;
    const x2 = at.z + yaw * bikeNumber;
    const away = this.away;
    const y = at.y;
    let roll = 0;
    let y2;
    if (away) {
      this.world.footing(thing, x, at.y, rear.under);
      this.world.footing(thing2, x2, at.y, front.under);
      y2 = Math.max(
        (rear.under.y * bikeNumber + front.under.y * bikeValue) / bikeNumber2,
        Math.min(rear.under.y, front.under.y),
      );
    } else {
      const y = rear.y + front.y;
      roll = Math.max(rear.roll(thing, x, sin, yaw, speed, e), front.roll(thing2, x2, sin, yaw, speed, e));
      const f = rear.y + front.y - y;
      if (f > 1.2 * Math.abs(speed) * e && speed > 1) {
        this.speed = Math.max(1, speed - 1.1 * f);
      }
      this.hang();
      y2 = at.y - Math.min(rear.clear, front.clear);
    }
    this.rise = (rear.rise + front.rise) / 2;
    const g = moves.after(e, y2);
    if (g) {
      const i = clamp((at.y - y) / e, -9, 9);
      this.away = true;
      this.pitch +=
        (clamp(Math.atan2(i, Math.max(2.5, Math.abs(speed))) * 0.4, -0.4, 0.5) - this.pitch) * easeShare(0.22, e);
      rear.carried(at.y - Math.tan(this.pitch) * bikeValue, i, thing, x);
      front.carried(at.y + Math.tan(this.pitch) * bikeNumber, i, thing2, x2);
    } else if (away) {
      this.away = false;
      rear.stand(thing, x, at.y + 0.25, sin, yaw);
      front.stand(thing2, x2, at.y + 0.25, sin, yaw);
      this.hang();
    }
    const _ = g ? 0 : (front.y - rear.y) / bikeNumber2;
    this.slope += (_ - this.slope) * easeShare(0.25, e);
    const shock = moves.shock();
    if (shock > 0) {
      this.giving -= 0.25 + 1.5 * shock;
    }
    if (roll > 0.5) {
      this.giving -= Math.min(1.3, 0.32 * roll);
    }
    if (!g && ((this.rolled += Math.abs(speed) * e), this.rolled > this.knockAt)) {
      this.knockN = (Math.imul(this.knockN, 1103515245) + 12345) | 0;
      const e = ((this.knockN >>> 8) & 1023) / 1023;
      this.knockAt = this.rolled + this.ground.pitch * (0.75 + 0.5 * e);
      this.giving +=
        this.ground.rough * (this.knockN & 262144 ? 1 : -1) * (10 + 16 * e) * Math.min(1, Math.abs(speed) / 3.5);
    }
    const upward = (at.y - y) / e;
    if (!g && !away) {
      this.giving -= clamp(upward - this.upward, -1.5, 1.5) * 0.5;
    }
    this.upward = upward;
    this.giving += (-this.give * 460 - this.giving * 27) * e;
    this.give = clamp(this.give + this.giving * e, -0.12, 0.08);
  }
}
