// @ts-nocheck
import { Vector3 } from 'three/webgpu';
import {
  entry,
  movesNumber,
  movesTable,
  movesTable2,
  movesTable3,
  movesTable4,
  movesTable5,
  pass,
  rider,
  shot as shot2,
  shot2 as shot2_2,
  shot3,
  shot4,
  shot5,
  who,
} from './moves.ts';
import { Line } from './line.ts';
import { shot } from './shot.ts';

const kindsValue = Math.PI;
const kindsNumber = Math.PI * 2;
const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
const spinOf = (spin, steer, ease, r) => spin + (steer - spin) * (1 - Math.exp(-r / ease));
const wrap = (value) => value - kindsNumber * Math.round(value / kindsNumber);
const kindsOf = (lasted) => Math.sin(lasted * 3.1) * 0.6 + Math.sin(lasted * 7.3 + 1.7) * 0.4;
class Kinds {
  ctx;
  body;
  mode = 'ground';
  turn = NaN;
  drag = 0;
  help = 0;
  steerShare = 1;
  upright = 1;
  drive = true;
  draft = 0;
  reach = 0;
  up = 0;
  look = shot;
  line;
  clock = 0;
  since = 0;
  load = 0;
  held = false;
  hopAsked = 0;
  late = 0;
  spin = 0;
  turned = 0;
  flipAt = -1;
  flipFor = 0;
  flipWay = 1;
  flips = 0;
  table = 0;
  landing = 0;
  least = 0;
  tricked = false;
  now = null;
  lasted = 0;
  tilt = 0;
  tired = 0;
  spent = false;
  hands = 0;
  skidding = false;
  skidded = false;
  skidLength = 0;
  side = 1;
  revert = 0;
  aims = false;
  ledge = {
    x0: 0,
    z0: 0,
    x1: 0,
    z1: 0,
    top: 0,
    radius: 0,
  };
  along = 1;
  tip = 0;
  tipSpeed = 0;
  slide = 0;
  noLedge = 0;
  wallX = 0;
  wallZ = 0;
  wallSide = 1;
  touching = 0;
  noWall = 0;
  jolt = 0;
  foot = {
    y: 0,
    surface: 'ground.asphalt',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  constructor(ctx, body) {
    this.ctx = ctx;
    this.body = body;
    this.line = new Line(ctx);
  }
  get flying() {
    return this.mode === 'air';
  }
  get live() {
    return this.mode === 'grind'
      ? 'grind'
      : this.mode === 'wall'
        ? 'wallride'
        : this.skidding
          ? 'skid'
          : (this.now ?? (this.hands > rider.hands ? 'pose' : null));
  }
  get liveFor() {
    return this.mode === 'grind' || this.mode === 'wall'
      ? this.since
      : this.skidding
        ? this.skidLength
        : this.now
          ? this.lasted
          : this.hands;
  }
  get timeInAir() {
    return this.mode === 'air' ? this.since + Math.max(0, this.landing) : 0;
  }
  get flipping() {
    return this.flipAt < 0 ? 0 : this.flipAt / this.flipFor;
  }
  reset() {
    this.stopAll(false);
    this.go('ground');
    this.turn = NaN;
    this.drag = this.help = 0;
    this.steerShare = this.upright = 1;
    this.drive = true;
    this.reach = 0;
    this.up = 0;
    this.load = this.hopAsked = this.late = 0;
    this.held = false;
    this.spin = this.turned = this.flips = this.table = 0;
    this.flipAt = -1;
    this.tilt = this.tired = this.revert = this.jolt = 0;
    this.spent = false;
    shot.clear();
    this.line.drop();
    this.tell();
  }
  launch(up, t = 0) {
    this.stopAll(true);
    this.up = up;
    this.body.speed = Math.max(this.body.speed, t);
    this.leave();
  }
  knock(e) {
    if (!(e < 0.8)) {
      this.stopAll(false);
      if (this.mode !== 'ground' && this.mode !== 'air') {
        this.leave();
      }
      this.line.drop();
      this.jolt = Math.max(this.jolt, Math.min(1, e / 8));
    }
  }
  shock() {
    const jolt = this.jolt;
    this.jolt = 0;
    return jolt;
  }
  before(e, out) {
    const body = this.body;
    const speed = Math.abs(body.speed);
    shot.keep();
    this.clock += e;
    this.since += e;
    this.late -= e;
    this.hopAsked -= e;
    this.noLedge -= e;
    this.noWall -= e;
    this.turn = NaN;
    this.drag = 0;
    this.help = this.mode === 'ground' ? this.draft * shot5.help : 0;
    this.steerShare = 1;
    this.upright = 1;
    this.drive = this.mode === 'ground';
    if (out.hop) {
      this.load = Math.min(1, this.load + e / who.load);
    } else if (this.held) {
      this.hopAsked = who.early;
    }
    this.held = out.hop;
    if (this.hopAsked > 0 && (this.mode !== 'air' || this.late > 0)) {
      this.hop();
    } else if (!out.hop && this.hopAsked <= 0) {
      this.load = 0;
    }
    if (this.mode === 'ground') {
      this.raise(e, out, speed);
      this.skid(e, out, speed);
      this.letGo(e, out, speed);
    } else if (this.mode === 'air') {
      this.fly(e, out);
    } else if (this.mode === 'grind') {
      this.grind(e, out);
    } else {
      this.ride(e);
    }
    shot.ease('crouch', this.mode === 'air' ? 0 : this.load, 0.06, e);
    shot.ease('tuck', this.flipAt >= 0 ? 1 : this.table * 0.4, 0.08, e);
    this.reach = this.mode === 'ground' ? 0 : 0.12;
    this.line.step(e, this.live !== null || this.mode !== 'ground');
    this.tell();
  }
  hop() {
    const body = this.body;
    const t = this.mode === 'wall';
    const n = this.mode === 'air';
    const r = this.load * this.load * (3 - 2 * this.load);
    const amount = (who.low + (who.high - who.low) * r) * (1 + who.flow * this.line.flow) * (n ? who.edge : 1);
    const turned = this.turned;
    let aims = false;
    this.hopAsked = 0;
    this.late = 0;
    this.load = 0;
    this.stopAll(true);
    if (t) {
      body.yaw = wrap(body.yaw - this.wallSide * movesTable5.away);
      this.up = Math.max(this.up, 0) * 0.4 + movesTable5.jump;
      this.noWall = 0.5;
    } else {
      const t = r > 0.4 && (aims = this.takeAim()) ? this.ledge.top - body.at.y + movesTable4.over : 0;
      this.up =
        Math.max(0, n ? 0 : this.mode === 'ground' ? Math.min(body.rise, 3) : 0) +
        Math.sqrt(2 * movesNumber * Math.max(amount, t));
    }
    this.ctx.bus.send('trick', {
      trick: 'hop',
      phase: 'start',
      amount,
      clean: true,
    });
    this.leave();
    this.least = 1;
    this.aims = aims;
    if (n) {
      this.turned = turned;
    }
  }
  leave() {
    this.go('air');
    this.up = Math.min(this.up, entry.mostUp);
    this.spin = 0;
    this.turned = 0;
    this.flips = 0;
    this.flipAt = -1;
    this.table = 0;
    this.tilt = 0;
    this.least = 0;
    this.tricked = false;
    this.aims = false;
    this.landing = this.airLeft();
    this.ctx.bus.send('trick', {
      trick: 'air',
      phase: 'start',
      amount: 0,
      clean: true,
    });
  }
  airLeft() {
    const body = this.body;
    const world = this.ctx.world;
    let clamp2 = 0.4;
    for (let i = 0; i < 2; i++) {
      const y = world.footing(
        body.at.x + Math.sin(body.yaw) * body.speed * clamp2,
        body.at.z - Math.cos(body.yaw) * body.speed * clamp2,
        body.at.y,
        this.foot,
      ).y;
      clamp2 = clamp(
        (this.up + Math.sqrt(Math.max(0, this.up * this.up + 2 * movesNumber * (body.at.y - y)))) / movesNumber,
        0,
        4,
      );
    }
    return clamp2;
  }
  fly(e, out) {
    const now = shot.now;
    this.upright = 0;
    this.landing -= e;
    if ((Math.round(this.since / e) & 15) == 15) {
      this.landing = this.airLeft();
    }
    const r = Math.abs(out.steer) > 0.25;
    const flipWay = out.brake > 0.4 ? 1 : out.go > 0.4 ? -1 : 0;
    if (out.skid && r && this.flipAt < 0) {
      this.spin = spinOf(this.spin, out.steer * shot2.rate, shot2.ease, e);
    } else {
      this.settle(e);
    }
    const spin = this.spin * e;
    now.slip += spin;
    this.turned += spin;
    if (out.skid && flipWay && !r && this.flipAt < 0 && this.landing > pass.least) {
      this.flipAt = 0;
      this.flipWay = flipWay;
      this.flipFor = clamp(this.landing * 0.86, pass.quickest, pass.slowest);
      this.ctx.bus.send('trick', {
        trick: 'flip',
        phase: 'start',
        amount: 0,
        clean: true,
      });
    }
    if (this.flipAt >= 0) {
      this.flipAt += e;
      const flipAt = Math.min(1, this.flipAt / this.flipFor);
      now.flip = this.flipWay * (kindsNumber * flipAt - 0.72 * Math.sin(kindsNumber * flipAt));
      if (flipAt >= 1) {
        now.flip = 0;
        shot.was.flip -= this.flipWay * kindsNumber;
        this.flipAt = -1;
        this.flips++;
      }
    }
    const skid = out.skid && !r && this.flipAt < 0 && !this.flips && this.landing > 0.16;
    this.table = spinOf(this.table, +!!skid, shot2_2.ease, e);
    const side = this.side;
    now.roll = shot2_2.roll * this.table * side;
    shot.ease('bar', shot2_2.turn * this.table * side, shot2_2.ease, e);
    shot.ease('free', out.free && this.landing > 0.2 && this.flipAt < 0 ? 1 : 0, 0.09, e);
    if (this.table > 0.7 || now.free > 0.8) {
      this.tricked = true;
    }
    if (!out.skid && Math.abs(this.spin) < 1) {
      this.turn = out.steer * entry.drift;
    }
    if (r) {
      this.side = out.steer < 0 ? -1 : 1;
    }
    const nose = this.least ? (this.up > 0.9 ? who.nose : who.level) : clamp(this.up * 0.035, -0.2, 0.16);
    shot.ease('lift', this.flipAt >= 0 ? 0 : nose, this.least ? 0.08 : 0.16, e);
    shot.ease('weight', this.up > 0 ? 0.3 : -0.1, 0.12, e);
    shot.ease('shift', 0, 0.08, e);
    shot.ease('rock', 0, 0.1, e);
    shot.ease('foot', 0, 0.08, e);
    if (this.flipAt >= 0) {
      now.roll *= 1 - this.tuckShare();
    }
  }
  tuckShare() {
    return clamp(this.flipAt * 6, 0, 1);
  }
  settle(e) {
    const slip = shot.now.slip;
    const slip2 = slip + this.spin * 0.14;
    const r = Math.round(slip2 / kindsValue) * kindsValue;
    const i = 1 / clamp(this.landing * 0.45, 0.05, shot2.settle);
    this.spin += ((r - slip) * i * i - 2 * i * this.spin) * e;
  }
  raise(e, out, n) {
    const now = shot.now;
    const i = out.brake > 0.35;
    if (!out.lift) {
      this.spent = false;
    }
    const now2 = this.now;
    let now3 = null;
    if (
      ((now2 === 'wheelie' || now2 === 'manual') &&
        n > movesTable.slowest &&
        (now.lift > movesTable.down || (out.lift && !this.spent))) ||
      (now2 === 'stoppie' && out.lift && !this.spent && n > shot3.slowest)
    ) {
      now3 = now2;
    } else if (out.lift && !this.spent && !this.skidding) {
      if (n < movesTable3.below) {
        now3 = out.go < 0.2 ? 'trackstand' : null;
      } else if (i) {
        now3 = n > shot3.fastest ? 'stoppie' : null;
      } else if (n > movesTable.slowest) {
        now3 = out.go > 0.2 ? 'wheelie' : 'manual';
      }
    }
    if (now3 !== now2) {
      this.lower(true);
      if (now3) {
        this.now = now3;
        this.lasted = 0;
        this.tired = 0;
        this.ctx.bus.send('trick', {
          trick: now3,
          phase: 'start',
          amount: 0,
          clean: true,
        });
      }
    }
    if (now3) {
      this.lasted += e;
    }
    const lasted = this.lasted;
    if (now3 === 'wheelie' || now3 === 'manual') {
      const wheelie = now3 === 'wheelie' ? movesTable.wheelie : movesTable.manual;
      const lift = out.lift && !this.spent;
      this.tired = lift ? this.tired + e : Math.max(0, this.tired - movesTable.rest * e);
      const wheelie2 = wheelie * (movesTable.hold + movesTable.creep * this.tired);
      let l =
        movesTable.topple * (now.lift - wheelie) - movesTable.damp * this.tilt + movesTable.waver * kindsOf(lasted);
      if (i) {
        l -= movesTable.brake;
      } else if (lift) {
        l += movesTable.pull * Math.max(0, 1 - now.lift / wheelie2) * 2.4;
      } else {
        l -= movesTable.sit;
      }
      this.tilt += l * e;
      now.lift += this.tilt * e;
      if (now.lift <= 0) {
        now.lift = 0;
        this.tilt = Math.max(0, this.tilt);
      }
      if (now.lift > movesTable.over) {
        this.spent = true;
        this.lower(false);
      }
      this.steerShare = movesTable.steer;
      shot.ease('weight', now3 === 'wheelie' ? 0.7 : 1, 0.15, e);
    } else {
      this.tilt = 0;
      shot.ease(
        'lift',
        now3 === 'stoppie' ? -shot3.angle * (0.75 + 0.25 * out.brake) * (1 + 0.12 * kindsOf(lasted)) : 0,
        now3 ? shot3.ease : 0.1,
        e,
      );
      shot.ease('weight', now3 === 'stoppie' ? -0.2 : 0, 0.15, e);
    }
    if (now3 === 'stoppie') {
      this.drag = shot3.drag;
      if (n < shot3.swingBelow && Math.abs(out.steer) > 0.2) {
        now.slip += out.steer * shot3.swing * (1 - n / shot3.swingBelow) * e;
      }
      this.steerShare = 0.3;
    }
    const c = now3 === 'trackstand';
    if (c) {
      this.drag = movesTable3.drag;
    }
    shot.ease('rock', c ? movesTable3.rock * kindsOf(lasted * 0.8) * 1.6 : 0, movesTable3.ease, e);
    const clamp2 = this.skidding || this.revert > 0 ? -clamp(now.slip, -0.85, 0.85) : 0;
    shot.ease(
      'bar',
      c ? movesTable3.bar + 0.1 * kindsOf(lasted * 0.8 + 0.4) : clamp2,
      clamp2 ? 0.05 : movesTable3.ease,
      e,
    );
    shot.ease('roll', 0, 0.1, e);
    shot.ease('shift', 0, 0.08, e);
  }
  lower(e) {
    const now = this.now;
    if (!now) {
      return;
    }
    this.now = null;
    if (now !== 'trackstand' && this.lasted > 0.3) {
      this.jolt = Math.max(this.jolt, e ? 0.14 : 0.5);
    }
    const slip = now === 'stoppie' ? Math.abs(shot.now.slip) : 0;
    if (now === 'stoppie') {
      this.facing();
    }
    this.done(now, this.lasted, e, rider.lift, slip > 2 ? 'swung' : '');
  }
  facing() {
    const slip = shot.now.slip;
    this.body.yaw = wrap(this.body.yaw + slip);
    shot.was.slip -= slip;
    shot.now.slip = 0;
  }
  skid(e, rider, n) {
    const body = this.body;
    const now = shot.now;
    const steer = Math.abs(rider.steer);
    if (!rider.skid) {
      this.skidded = false;
    }
    if (
      rider.skid &&
      !this.now &&
      body.speed > (this.skidding ? movesTable2.until : movesTable2.from) &&
      (this.skidding || !this.skidded)
    ) {
      if (!this.skidding) {
        this.skidding = this.skidded = true;
        this.skidLength = 0;
        this.side = body.lean < -0.03 ? -1 : body.lean > 0.03 ? 1 : this.side;
        this.ctx.bus.send('trick', {
          trick: 'skid',
          phase: 'start',
          amount: 0,
          clean: true,
        });
      }
      this.drive = false;
      this.skidLength += n * e;
      if (steer > 0.12) {
        this.side = rider.steer < 0 ? -1 : 1;
      }
      this.turn = rider.steer * Math.min(movesTable2.turn, movesTable2.grip / Math.max(1, n));
      this.drag = movesTable2.drag * (1 - 0.12 * steer);
      this.upright = 0.6;
      const o = Math.min(1, n / movesTable2.across);
      shot.ease(
        'slip',
        this.side * (movesTable2.straight + (movesTable2.turned - movesTable2.straight) * steer) * o,
        movesTable2.ease,
        e,
      );
      if (o < 1) {
        const slip = now.slip * (1 - Math.exp((-e * (1 - o)) / movesTable2.into));
        body.yaw = wrap(body.yaw + slip);
        now.slip -= slip;
      }
      shot.ease('foot', steer > 0.3 && n > 2 ? this.side : 0, 0.12, e);
    } else {
      this.endSkid(true);
      shot.ease('foot', 0, 0.14, e);
      if (this.now !== 'stoppie') {
        if (Math.abs(now.slip) > 0.0001) {
          shot.ease('slip', 0, this.revert > 0 ? 0.12 : 0.1, e);
        }
        if (this.revert > 0) {
          this.revert -= e;
          this.drag = Math.max(this.drag, 2.4);
          this.drive = false;
        }
      }
    }
    this.slide = spinOf(this.slide, this.skidding || (this.revert > 0 && Math.abs(now.slip) > 0.15) ? 1 : 0, 0.05, e);
  }
  endSkid(e) {
    if (this.skidding) {
      this.skidding = false;
      this.done('skid', this.skidLength, e, rider.skid, '');
    }
  }
  letGo(e, out, n) {
    const r = out.free && n > shot4.from && !this.now && !this.skidding && !out.hop && out.brake < 0.05;
    if (r) {
      if (this.hands === 0) {
        this.ctx.bus.send('trick', {
          trick: 'pose',
          phase: 'start',
          amount: 0,
          clean: true,
        });
      }
      this.hands += e;
    } else {
      this.takeHold(true);
    }
    shot.ease('free', +!!r, r ? shot4.ease : shot4.ease / 2, e);
    if (r) {
      shot.ease('weight', 0.35, 0.3, e);
    }
    this.steerShare *= 1 - (1 - shot4.steer) * shot.now.free;
  }
  takeHold(e) {
    if (this.hands === 0) {
      return;
    }
    const hands = this.hands;
    this.hands = 0;
    this.done('pose', hands, e, rider.hands, '');
  }
  grind(e, rider) {
    const body = this.body;
    const skid = rider.skid || Math.abs(shot.now.slip) > 0.5;
    this.turn = 0;
    this.upright = 0;
    this.drag = movesTable4.drag * (skid ? 2 : 1);
    const i = Math.min(1, Math.max(0, this.since - movesTable4.calm));
    this.tipSpeed +=
      (movesTable4.tip * this.tip * i * 4 +
        i * 0.9 * kindsOf(this.since * 0.7 + this.clock * 0.13) -
        movesTable4.hold * rider.steer -
        2.2 * this.tipSpeed) *
      e;
    this.tip += this.tipSpeed * e;
    shot.ease('rock', this.tip * 0.7, 0.05, e);
    shot.ease('slip', skid ? this.side * movesTable4.across : 0, 0.1, e);
    shot.ease('lift', 0, 0.08, e);
    shot.ease('roll', 0, 0.08, e);
    shot.ease('free', 0, 0.08, e);
    shot.ease('weight', 0.1, 0.1, e);
    if (Math.abs(this.tip) > movesTable4.falls) {
      const e = Math.sign(this.tip);
      this.endGrind(false);
      body.yaw = wrap(body.yaw + e * 0.2);
      this.up = 0.6;
      this.leave();
    }
  }
  endGrind(e) {
    if (this.mode !== 'grind') {
      return;
    }
    const since = this.since;
    this.go('air');
    this.noLedge = Math.max(this.noLedge, e ? 0.25 : 0.7);
    this.done('grind', since, e, rider.grind, Math.abs(shot.now.slip) > 0.5 ? 'across' : '');
  }
  trueTop() {
    const ledge = this.ledge;
    const world = this.ctx.world;
    const n = (ledge.x0 + ledge.x1) / 2;
    const r = (ledge.z0 + ledge.z1) / 2;
    const x1 = ledge.x1 - ledge.x0;
    const z1 = ledge.z1 - ledge.z0;
    const o = (ledge.radius + 0.25) / (Math.hypot(x1, z1) || 1);
    const y = world.footing(n - z1 * o, r + x1 * o, ledge.top, this.foot).y;
    const y2 = world.footing(n + z1 * o, r - x1 * o, ledge.top, this.foot).y;
    const top = Math.max(y, y2);
    if (top > Math.min(y, y2) + 0.12 && top < ledge.top) {
      ledge.top = top;
    }
  }
  takeAim() {
    const body = this.body;
    const ledge = this.ledge;
    const sin = Math.sin(body.yaw);
    const cos = -Math.cos(body.yaw);
    if (body.speed < movesTable4.slowest + 1) {
      return false;
    }
    for (let i = 0.2; i < 0.75; i += 0.11) {
      if (
        !this.ctx.world.ledge(
          body.at.x + sin * body.speed * i,
          body.at.z + cos * body.speed * i,
          body.at.y + 0.55,
          movesTable4.sees,
          ledge,
        )
      ) {
        continue;
      }
      this.trueTop();
      const x1 = ledge.x1 - ledge.x0;
      const z1 = ledge.z1 - ledge.z0;
      const distance = Math.hypot(x1, z1);
      const c = (x1 * sin + z1 * cos) / (distance || 1);
      if (distance > 1.2 && Math.abs(c) > Math.cos(movesTable4.angle) && ledge.top - body.at.y > 0.2) {
        return true;
      }
    }
    return false;
  }
  drawIn(e) {
    const body = this.body;
    const ledge = this.ledge;
    const x1 = ledge.x1 - ledge.x0;
    const z1 = ledge.z1 - ledge.z0;
    const distance = Math.hypot(x1, z1);
    const z1_2 = -z1 / distance;
    const x1_2 = x1 / distance;
    const c = (body.at.x - ledge.x0) * z1_2 + (body.at.z - ledge.z0) * x1_2;
    if (Math.abs(c) > 1.1) {
      this.aims = false;
      return;
    }
    const l = 1 - Math.exp(-e / 0.13);
    const u = x1 * Math.sin(body.yaw) - z1 * Math.cos(body.yaw) < 0 ? -1 : 1;
    body.at.x -= z1_2 * c * l;
    body.at.z -= x1_2 * c * l;
    const wrap2 = wrap(Math.atan2(x1 * u, -z1 * u) - body.yaw) * l;
    body.yaw = wrap(body.yaw + wrap2);
  }
  reachLedge() {
    const body = this.body;
    if (this.noLedge > 0 || this.up > 0.8 || body.speed < movesTable4.slowest || this.flipAt >= 0) {
      return false;
    }
    const ledge = this.ledge;
    if (
      (this.aims && this.up > 0.2) ||
      !this.ctx.world.ledge(body.at.x, body.at.z, body.at.y, movesTable4.reach, ledge)
    ) {
      return false;
    }
    this.trueTop();
    const y = body.at.y - ledge.top;
    if (y > movesTable4.above || y < -movesTable4.below) {
      return false;
    }
    const x1 = ledge.x1 - ledge.x0;
    const z1 = ledge.z1 - ledge.z0;
    const distance = Math.hypot(x1, z1);
    if (distance < 0.6) {
      return false;
    }
    const o = (x1 * Math.sin(body.yaw) - z1 * Math.cos(body.yaw)) / distance;
    if (Math.abs(o) < Math.cos(movesTable4.angle)) {
      return false;
    }
    this.along = o < 0 ? -1 : 1;
    if (Math.abs(shot.now.slip) > 0.3) {
      this.side = shot.now.slip < 0 ? -1 : 1;
    }
    this.landAir(true);
    this.go('grind');
    this.tip = 0;
    this.tipSpeed = 0;
    this.up = 0;
    this.jolt = Math.max(this.jolt, 0.25);
    this.ctx.bus.send('trick', {
      trick: 'grind',
      phase: 'start',
      amount: 0,
      clean: true,
    });
    return true;
  }
  follow(e) {
    const body = this.body;
    const ledge = this.ledge;
    let r = (ledge.x1 - ledge.x0) * this.along;
    let i = (ledge.z1 - ledge.z0) * this.along;
    const distance = Math.hypot(r, i);
    r /= distance;
    i /= distance;
    const x0 = this.along > 0 ? ledge.x0 : ledge.x1;
    const z0 = this.along > 0 ? ledge.z0 : ledge.z1;
    const c = (body.at.x - x0) * r + (body.at.z - z0) * i;
    if (c > distance) {
      const top = ledge.top;
      if (!this.ctx.world.ledge(body.at.x + r * 0.25, body.at.z + i * 0.25, body.at.y, 0.3, ledge)) {
        return false;
      }
      this.trueTop();
      const x1 = ledge.x1 - ledge.x0;
      const z1 = ledge.z1 - ledge.z0;
      const s = (x1 * r + z1 * i) / Math.hypot(x1, z1);
      if (Math.abs(s) < 0.8 || Math.abs(ledge.top - top) > 0.25) {
        return false;
      }
      this.along = s < 0 ? -1 : 1;
      return true;
    }
    const angle = Math.atan2(r, -i);
    const u = 1 - Math.exp(-e / movesTable4.snap);
    const wrap2 = wrap(angle - body.yaw) * u;
    body.yaw = wrap(body.yaw + wrap2);
    shot.now.slip -= wrap2;
    body.at.x += (x0 + r * c - body.at.x) * u;
    body.at.z += (z0 + i * c - body.at.z) * u;
    const f = Math.min(1, Math.abs(shot.now.slip) / 0.9) * movesTable4.hang;
    body.at.y += (ledge.top - f - body.at.y) * u;
    return body.speed > 0.8;
  }
  met(side) {
    const body = this.body;
    if (side.mover) {
      return false;
    }
    if (
      this.mode === 'air' &&
      this.aims &&
      body.at.y + 0.4 > this.ledge.top &&
      this.ctx.world.push(vector3.copy(body.at), 0.3, kindsTable2) === null
    ) {
      return true;
    }
    const n = -(Math.sin(body.yaw) * side.nx - Math.cos(body.yaw) * side.nz);
    if (this.mode === 'grind') {
      return n < 0.6 || this.ctx.world.push(vector3.copy(body.at), 0.3, kindsTable2) === null;
    }
    if (this.mode === 'wall') {
      if (n > 0.75) {
        body.yaw = wrap(body.yaw - this.wallSide * 0.5);
        this.endWall(true);
        this.noWall = 0.6;
        this.up = Math.max(this.up, 1);
        this.leave();
        return false;
      }
      this.touching = 0.08;
      this.wallX = side.nx;
      this.wallZ = side.nz;
      const depth = Math.max(0, side.depth - 0.004);
      body.at.x += side.nx * depth;
      body.at.z += side.nz * depth;
      return true;
    }
    if (
      this.mode !== 'air' ||
      this.aims ||
      this.noWall > 0 ||
      this.flipAt >= 0 ||
      body.speed < movesTable5.slowest ||
      n < 0.02 ||
      n > Math.sin(movesTable5.angle) ||
      this.since < 0.04 ||
      !this.ctx.world.push(
        vector3.set(body.at.x - side.nx * 0.2, body.at.y, body.at.z - side.nz * 0.2),
        0.4,
        kindsTable,
      )
    ) {
      return false;
    }
    this.landAir(true);
    this.go('wall');
    this.wallX = side.nx;
    this.wallZ = side.nz;
    this.touching = 0.1;
    this.wallSide = -(Math.cos(body.yaw) * side.nx + Math.sin(body.yaw) * side.nz) > 0 ? 1 : -1;
    this.up = Math.max(this.up * 0.55 + movesTable5.lift * Math.min(1, n * 2.4 + 0.3), 0.8);
    this.ctx.bus.send('trick', {
      trick: 'wallride',
      phase: 'start',
      amount: 0,
      clean: true,
    });
    return true;
  }
  ride(e) {
    this.turn = 0;
    this.upright = 0;
    this.drag = movesTable5.drag;
    shot.ease('roll', -this.wallSide * movesTable5.roll, movesTable5.ease, e);
    shot.ease('shift', this.wallSide * 0.34, movesTable5.ease, e);
    shot.ease('slip', 0, 0.08, e);
    shot.ease('lift', clamp(this.up * 0.08, -0.15, 0.2), 0.1, e);
    shot.ease('free', 0, 0.08, e);
    shot.ease('bar', 0, 0.08, e);
    shot.ease('weight', 0, 0.1, e);
  }
  cling(e) {
    const body = this.body;
    this.touching -= e;
    this.up -= movesNumber * movesTable5.gravity * (1 + this.since) * e;
    body.at.y += this.up * e;
    let wallZ = -this.wallZ;
    let wallX = this.wallX;
    if (wallZ * Math.sin(body.yaw) - wallX * Math.cos(body.yaw) < 0) {
      wallZ = -wallZ;
      wallX = -wallX;
    }
    const wrap2 = wrap(Math.atan2(wallZ, -wallX) - body.yaw) * (1 - Math.exp(-e / 0.06));
    body.yaw = wrap(body.yaw + wrap2);
    shot.now.slip -= wrap2;
    body.at.x -= this.wallX * 0.5 * e;
    body.at.z -= this.wallZ * 0.5 * e;
    return this.touching > 0 && this.up > movesTable5.sink && this.since < movesTable5.longest && body.speed > 2.5;
  }
  endWall(e) {
    if (this.mode !== 'wall') {
      return;
    }
    const since = this.since;
    this.go('air');
    this.done('wallride', since, e, rider.wall, '');
  }
  after(e, y) {
    const body = this.body;
    if (this.mode === 'ground') {
      const y2 = body.at.y - y;
      if (y2 < 0.05 || (y2 < 0.35 && body.rise < 1)) {
        return false;
      }
      this.up = clamp(body.rise, -3, entry.mostUp);
      this.stopAll(true);
      this.leave();
      this.late = who.late;
      return true;
    }
    if (this.mode === 'grind') {
      if (!(this.follow(e) && body.at.y > y - 0.05)) {
        this.endGrind(true);
        this.up = 0.4;
        this.leave();
        this.late = who.late;
      }
      return true;
    }
    if (this.mode === 'wall') {
      if (!(body.at.y > y && this.cling(e))) {
        body.yaw = wrap(body.yaw - this.wallSide * 0.12);
        this.endWall(true);
        this.noWall = 0.6;
        this.leave();
      }
      return true;
    }
    this.up -= movesNumber * e;
    body.at.y += this.up * e;
    if (this.aims) {
      this.drawIn(e);
    }
    if (!this.reachLedge()) {
      if (body.at.y <= y && (this.up < 0.6 || body.at.y < y - 0.1)) {
        body.at.y = y;
        this.land();
      }
    }
    return true;
  }
  landAir(clean) {
    const amount = this.since;
    const n = Math.round(Math.abs(this.turned) / kindsValue);
    const bus = this.ctx.bus;
    const clean2 = clean && this.body.speed > 1.5;
    if (this.flipAt >= 0) {
      if (Math.abs(wrap(shot.now.flip)) > pass.clean) {
        clean = false;
      } else {
        this.flips++;
      }
      shot.now.flip = wrap(shot.now.flip);
      shot.was.flip = shot.now.flip;
      bus.send('trick', {
        trick: 'flip',
        phase: 'end',
        amount: this.flips,
        clean,
      });
      this.flipAt = -1;
      if (clean && clean2) {
        this.line.add('flip', this.flips, this.flipWay < 0 ? 'front' : 'back');
      }
    } else if (this.flips) {
      bus.send('trick', {
        trick: 'flip',
        phase: 'end',
        amount: this.flips,
        clean,
      });
      if (clean2) {
        this.line.add('flip', this.flips, this.flipWay < 0 ? 'front' : 'back');
      }
    }
    if (n) {
      bus.send('trick', {
        trick: 'spin',
        phase: 'end',
        amount: n * 180,
        clean,
      });
      if (clean2) {
        this.line.add('spin', n * 180, '');
      }
    }
    if (this.tricked && clean) {
      bus.send('trick', {
        trick: 'pose',
        phase: 'end',
        amount,
        clean,
      });
      if (clean2) {
        this.line.add('pose', 0, shot.now.free > this.table ? 'hands' : 'table');
      }
    }
    bus.send('trick', {
      trick: 'air',
      phase: 'end',
      amount,
      clean,
    });
    if (clean2 && !n && !this.flips && !this.tricked) {
      if (amount > entry.counts) {
        this.line.add('air', amount, '');
      } else if (this.least) {
        this.line.add('hop', amount, '');
      }
    }
    this.turned = 0;
    this.flips = 0;
    this.tricked = false;
  }
  land() {
    const body = this.body;
    const now = shot.now;
    const up = -this.up;
    const r = Math.round(now.slip / kindsNumber) * kindsNumber;
    now.slip -= r;
    shot.was.slip -= r;
    const slip = Math.abs(now.slip);
    const slip2 = Math.abs(slip - kindsValue);
    const slip3 = Math.min(slip, slip2);
    const s = slip3 < shot2.rough && Math.abs(wrap(now.flip)) < pass.clean;
    this.jolt = Math.max(this.jolt, clamp(up / 6.5, 0.1, 1) + (s ? 0 : 0.3));
    this.landAir(s);
    if (s) {
      if (slip3 > shot2.clean) {
        body.speed *= 0.86;
      }
    } else {
      body.speed *= 0.55;
      this.line.drop();
    }
    this.revert = slip > 1 ? 0.5 : 0;
    this.up = 0;
    this.go('ground');
  }
  stopAll(e) {
    this.lower(e);
    this.endSkid(e);
    this.takeHold(e);
    this.endGrind(e);
    this.endWall(e);
  }
  go(mode) {
    this.mode = mode;
    this.since = 0;
  }
  done(trick, amount, clean, r, i) {
    this.ctx.bus.send('trick', {
      trick,
      phase: 'end',
      amount,
      clean,
    });
    if (clean && amount > r) {
      this.line.add(trick, amount, i);
    }
  }
  tell() {
    const rider = this.ctx.rider;
    const mode = this.mode;
    rider.airborne = mode === 'air' || mode === 'wall';
    rider.wheelie = mode === 'air' ? 0 : shot.now.lift;
    rider.skid = mode === 'ground' ? this.slide : 0;
    rider.grind = +(mode === 'grind');
  }
}
const vector3 = new Vector3();
const kindsTable = {
  reach: 1.1,
};
const kindsTable2 = {
  reach: 0.75,
};
let kindsValue2 = null;
export const kindsOf2 = () => kindsValue2;
export function kindsOf3(ctx, body) {
  return (kindsValue2 = new Kinds(ctx, body));
}
