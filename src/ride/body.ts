// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { partsList6, partsOf, partsOf2, partsTable, partsTable3, tipOf } from '../bike/parts.ts';
import {
  Spring,
  Thrown,
  clamp,
  mix,
  shareOf,
  smoothstep,
  springsOf,
  springsOf2,
  springsOf3,
  vector3 as vector3_8,
  vector3_2 as vector3_2_2,
} from './springs.ts';
import { Stance, stanceOf3 } from './stance.ts';

const bodyList = [0.13, 0.2, 0.3, 0.34, 0.16, 0.02];
const bodyList2 = [0.55, 0.8, 1.05, 1.15, 0.7, 0];
const bodyList3 = [0, 0.02, 0.07, 0.16, 0.55, 1];
const ball = 0.1;
const high = 0.14;
const bodyNumber = 0.34;
const vector3 = new Vector3(0, 1.34, 0.36);
const bodyNumber2 = 0.12;
const bodyNumber3 = 1.4;
export const bodyNumber4 = 0.08;
export const bodyNumber5 = 0.055;
const vector3_2 = new Vector3();
const vector3_3 = new Vector3();
const vector3_4 = new Vector3();
const vector3_5 = new Vector3();
const vector3_6 = new Vector3();
const quaternion = new Quaternion();
const quaternion2 = new Quaternion();
export class Ride {
  stance = new Stance();
  goal = 0;
  high = 0;
  thrown = new Thrown(1.9, 0.5, 0.12);
  reared = new Thrown(1.25, 0.6, 0.13);
  tipped = new Thrown(2, 0.7, 0.1);
  nod = new Spring(1.7, 0.5);
  sway = new Spring(1.5, 0.55);
  effort = 0;
  up = 0;
  brake = 0;
  down = 0;
  look = 0;
  lookUp = 0;
  cover = 0;
  off = 0;
  still = 0;
  kick = 0;
  own = 0;
  calm = 0;
  behind = 0;
  time = 0;
  aloft = 0;
  low = 0;
  let = new Spring(1.7, 1);
  ball = ball;
  step = 1;
  stepFrom = 0;
  stepTo = 0;
  wait = 0;
  head = new Spring(1.15, 1);
  chin = new Spring(1.3, 1);
  cut = true;
  forget() {
    this.cut = true;
    this.ball = ball;
    this.step = 1;
    this.wait = this.off = this.still = this.aloft = this.kick = 0;
    this.let.rest();
  }
  frame(e, given, extra, thing) {
    const stance = this.stance;
    const rest = thing.body.rest;
    const time = (this.time = extra.now);
    const fn = (t, n, r) => t + (n - t) * springsOf(e, r);
    this.effort = fn(this.effort, given.effort, 0.18);
    this.up = fn(this.up, extra.own ? 0 : given.standing, 0.22);
    this.brake = fn(this.brake, extra.braking, 0.07);
    this.cover = fn(this.cover, given.speed > 3 && extra.braking < 0.05 ? 0 : 1, 0.3);
    this.down = given.footDown;
    this.still = given.footDown > 0.98 && given.speed < 0.1 && extra.braking < 0.9 && !extra.busy ? this.still + e : 0;
    this.off = clamp(this.off + (this.still > 1.6 && !extra.own ? e / 1.2 : -e / 0.45));
    const c = shareOf(0, 1, this.off);
    this.tread(e, given.speed);
    this.kick = fn(this.kick, extra.foot, 0.09);
    this.own = this.cut ? +extra.own : fn(this.own, +extra.own, 0.12);
    this.cut = false;
    this.aloft = fn(this.aloft, given.air, given.air > this.aloft ? 0.08 : 0.2);
    const clamp2 = clamp(this.let.to(given.free, e));
    const u = extra.own ? 0.25 : 1;
    const up = this.up;
    const down = this.down;
    const effort = this.effort * (1 - down);
    const low = (this.low = clamp(extra.crouch + extra.tuck * 0.5));
    this.calm = fn(
      this.calm,
      +(
        !extra.busy &&
        !extra.own &&
        down < 0.1 &&
        given.speed > 2.5 &&
        given.air + clamp2 + low + up + Math.abs(given.balance) + Math.abs(extra.slip) < 0.05 &&
        Math.abs(given.yawRate) < 0.25
      ),
      0.4,
    );
    const time2 = time / 6.3;
    const time3 = Math.floor(time2);
    const _ = (time2 - time3) / 0.4;
    const calm = _ < 1 ? this.calm * Math.sin(Math.PI * _) ** 2 : 0;
    const hash2 = hash(time3, 11);
    const b = hash(time3, 12) > 0.5 ? 1 : -1;
    const calm2 = hash2 < 0.3 ? calm : 0;
    const calm3 = hash2 >= 0.3 && hash2 < 0.55 ? calm * (1 - effort) : 0;
    const calm4 = hash2 >= 0.55 && hash2 < 0.78 ? calm : 0;
    this.behind = hash2 >= 0.78 && given.speed < 9 ? calm * b : 0;
    const to = this.thrown.to(extra.height, e);
    const to2 = this.reared.to(-1.4 * Math.sin(given.pitch), e);
    const to3 = this.tipped.to(bodyNumber3 * Math.sin(given.lean), e);
    const to4 = this.nod.to(clamp(-given.accel * 0.014, -0.07, 0.09), e);
    const to5 = this.sway.to(clamp(given.yawRate * given.speed * 0.006, -0.06, 0.06), e);
    const crank = given.crank;
    const A = effort * (1 + 0.18 * springsOf2(time * 0.9, 2)) * u;
    const sin = Math.sin(crank - 0.25);
    const cos = Math.cos(crank - 0.25);
    const from = 0.07 * calm2 * b + A * mix(0.042, 0.06, up) * sin;
    const from2 = -A * mix(0.04, 0.06, up) * cos;
    const ee = A * mix(0.009, 0.03, up) * Math.sin(crank + 0.35);
    const F = A * mix(0.003, 0.02, up) * Math.cos(2 * crank - 0.9);
    const sin2 = Math.sin(time * mix(1.5, 2.6, effort));
    const te = 0.01 * sin2;
    const L =
      (1 - 0.8 * clamp2) *
        (0.05 +
          0.05 * clamp((given.speed - 3) / 8) +
          0.05 * effort +
          0.34 * up +
          0.6 * low +
          0.3 * extra.tuck +
          0.35 * Math.max(0, -extra.weight)) -
      0.2 * clamp(given.balance, 0, 1) +
      0.1 * Math.max(0, extra.weight) +
      to4 +
      to2 * 2.2 +
      0.12 * calm3 -
      0.13 * calm4 -
      0.13 * clamp2 -
      0.04 * down -
      0.07 * c +
      0.018 * springsOf2(time * 0.4, 5) * u;
    const ne = L < 0.45 ? L : 0.45 + 0.35 * (1 - Math.exp((0.45 - L) / 0.35));
    const rest2 = rest[thing.legs[0].a];
    const rest3 = rest[thing.trunk[0]];
    stance.hips.set(
      ee + 0.022 * calm2 * b - 0.055 * down * given.side + 0.25 * to5,
      partsList6[1] +
        bodyNumber4 +
        rest3.y -
        rest2.y +
        F +
        0.012 * calm2 +
        0.075 * calm3 +
        Math.max(
          up * 0.015 +
            low * 0.035 * (1 - given.air) +
            this.aloft * 0.13 * (1 - 0.6 * extra.tuck) +
            Math.min(to, 0.045) * 0.9,
          -0.012,
        ) -
        down * bodyNumber5 -
        given.give * 0.6,
      partsList6[2] -
        0.005 -
        up * 0.2 -
        down * 0.07 +
        low * 0.1 +
        0.13 * Math.max(0, extra.weight) -
        0.2 * Math.max(0, -extra.weight) * (0.4 + up) -
        0.02 * Math.sin(ne) -
        0.07 * calm3,
    );
    const clamp3 = clamp(extra.slip, -1.4, 1.4);
    const oe = -0.35 * given.lean * clamp(given.speed / 4);
    for (let i = 0; i < 6; i++) {
      const n = i / 5;
      const r =
        mix(from2, -from2 * 0.9, n * 1.3) * (i === 5 ? 0 : 1) +
        bodyList3[i] * this.look -
        clamp3 * 0.3 * n * (i < 5) +
        clamp(given.steer, -0.6, 0.6) * 0.22 * clamp(n * 1.6) * (i < 5 ? 1 : 0.3);
      const a =
        mix(from, -from * 0.55, clamp(n * 1.5)) * (i === 5 ? 0 : 1) +
        oe * n * (i === 5 ? 1.7 : 1) -
        0.14 * down * given.side * (1 - n * 1.5) +
        to5 * n * 0.6 +
        to3 * n * 2;
      let s = bodyList[i] + bodyList2[i] * ne + (i === 3 ? te : 0) + (i > 0 && i < 5 ? (to > 0 ? 0.5 : -1.3) * to : 0);
      if (i >= 4) {
        s +=
          (i === 5 ? 1 : 0.5) * (clamp(given.pitch + given.balance - 0.1, -0.1, 0.7) * 0.8 - this.lookUp) +
          (i === 5 ? 0.03 * springsOf2(time * 0.5, 9) : 0);
      }
      springsOf3(stance.trunk[i], r, s, a);
    }
    if (this.own > 0.001) {
      const clamp2 = clamp(Math.abs(given.steer) * 1.6 - 0.2);
      vector3_2.copy(stance.hips);
      for (let i = 1; i < 4; i++) {
        vector3_2.add(
          vector3_3
            .copy(rest[thing.trunk[i]])
            .sub(rest[thing.trunk[i - 1]])
            .applyQuaternion(stance.trunk[i - 1]),
        );
      }
      vector3_3
        .copy(rest[thing.arms[0].a])
        .add(rest[thing.arms[1].a])
        .multiplyScalar(0.5)
        .sub(rest[thing.trunk[3]])
        .applyQuaternion(stance.trunk[3])
        .add(vector3_2);
      vector3_4.copy(vector3);
      vector3_4.y -= 0.14 * clamp2;
      vector3_4.x -= 0.1 * clamp2 * Math.sign(given.steer);
      stance.hips.addScaledVector(vector3_4.sub(vector3_3), this.own * (1 - bodyNumber2 * (1 - down)));
    }
    this.gaze(time, given, extra, down);
    this.look = this.head.to(this.goal, e);
    this.lookUp = this.chin.to(this.high, e);
    for (let i = 0; i < 2; i++) {
      const a = i ? 1 : -1;
      const o = a;
      stance.collar[i]
        .copy(stance.trunk[3])
        .multiply(quaternion.setFromAxisAngle(vector3_2_2, a * 0.1 * (1 - clamp2)))
        .multiply(
          quaternion2.setFromAxisAngle(vector3_7, a * (0.01 * sin2 + 0.03 + 0.13 * calm4 + 0.08 * up + 0.12 * low)),
        );
      this.hand(i, a, given, clamp2, thing);
      this.foot(i, o, given, extra, thing);
    }
    for (let i = 0; i < 2; i++) {
      const leg = thing.legs[i];
      const distanceTo =
        stanceOf3(thing, stance, i, vector3_5).distanceTo(stance.feet[i].at) - (leg.upper + leg.lower) * 0.982;
      stance.hips.y -= (distanceTo + Math.sqrt(distanceTo * distanceTo + 0.00002)) * 0.5;
    }
    return stance;
  }
  gaze(e, t, n, r) {
    const i = e / 1.7;
    const x = Math.floor(i);
    const hash2 = hash(x, 1);
    const x2 = hash(x, 2) > 0.45 ? x : x - 1;
    const clamp2 = clamp(1 - Math.abs(t.yawRate) * 2);
    let l = 0;
    let u = 0;
    if (!n.busy && !n.own) {
      const e = hash(x2, 3) * 2 - 1;
      const hash3 = hash(x2, 4);
      if (r > 0.5) {
        l = e * (0.25 + 0.75 * hash3);
        u = hash(x2, 5) * 0.3 - 0.08;
      } else if (hash2 > 0.55 && t.speed < 11) {
        l = e * (0.2 + 0.45 * hash3);
        u = hash3 > 0.7 ? 0.16 : 0;
      }
    }
    this.goal = clamp(
      (n.look || l * clamp2) -
        0.8 * clamp(n.slip, -1.4, 1.4) +
        1.15 * this.behind +
        clamp(t.yawRate * 0.42 + t.steer * 0.35 * (1 - r), -0.6, 0.6),
      -1.4,
      1.4,
    );
    this.high = (n.up || u * clamp2) - 0.05 * clamp(t.speed / 4) * (1 - r);
  }
  tread(e, t) {
    if (this.down < 0.02) {
      this.ball = ball - clamp(t * 0.2, -0.14, high);
      this.step = 1;
      this.wait = 0;
      return;
    }
    this.stepFrom += t * e;
    const ball2 = this.ball - ball;
    if (this.step < 1) {
      this.step = Math.min(1, this.step + (e / bodyNumber) * (1 + 0.5 * clamp(Math.abs(t) - 0.6)));
      this.stepTo += t * e * smoothstep(0.6, 1, this.step);
      this.ball = mix(this.stepFrom, this.stepTo, shareOf(0, 1, this.step));
    } else {
      this.ball += t * e;
      this.wait = Math.abs(t) < 0.06 && Math.abs(ball2) > 0.05 ? this.wait + e : 0;
      if ((Math.abs(ball2) > high && ball2 * t > 0 && this.down > 0.9) || this.wait > 0.35) {
        this.step = 0;
        this.stepFrom = this.ball;
        this.wait = 0;
        this.stepTo = ball - (Math.abs(t) < 0.06 ? 0 : Math.sign(t) * high * clamp(Math.abs(t) * 2));
      }
    }
  }
  hand(e, t, n, r, actor) {
    const hand = this.stance.hands[e];
    const arm = actor.arms[e];
    const steer = n.steer;
    const c = partsOf(vector3_2.set(partsTable3.at[0] * t, partsTable3.at[1], partsTable3.at[2]), steer);
    vector3_6.set(
      (partsTable3.at[0] + partsTable3.out[0]) * t,
      partsTable3.at[1] + partsTable3.out[1],
      partsTable3.at[2] + partsTable3.out[2],
    );
    partsOf(vector3_6, steer).sub(c);
    vector3_3.copy(c).sub(actor.at[arm.b]);
    vector3_3.y += 0.05 - 0.05 * this.brake;
    vector3_4
      .set(-0.12 * t, -0.16, -1)
      .normalize()
      .multiplyScalar(0.55)
      .addScaledVector(vector3_3.normalize(), 0.45);
    actor.holding(e, vector3_4, vector3_6, hand.turn);
    hand.at.copy(c).sub(vector3_3.copy(actor.gripArm[e]).applyQuaternion(hand.turn));
    hand.pole.set(
      t * mix(0.42 + 0.35 * this.low + 0.25 * this.up, 0.9 - 0.5 * clamp(Math.abs(steer) * 1.6 - 0.2), this.own),
      -1,
      mix(0.45, 0.85, this.own),
    );
    hand.open = -0.2 + 0.035 * springsOf2(this.time * 0.7, 20 + e) - 0.08 * this.brake;
    hand.thumb = -0.1 + 0.06 * springsOf2(this.time * 0.5, 30 + e);
    hand.give = 1;
    hand.soft = 0;
    hand.two = 0.62 * this.cover * (1 - 0.55 * this.brake) * (1 - this.down * 0.7);
    const share = Math.max(r, e === +(n.side > 0) ? shareOf(0, 1, this.off) : 0);
    if (share > 0.001) {
      const leg = actor.legs[e];
      vector3_3
        .copy(actor.at[leg.a])
        .lerp(actor.at[leg.b], 0.47)
        .add(vector3_4.set(t * 0.035, 0.105, 0.045));
      const sin = Math.sin(Math.PI * share);
      hand.at.lerp(vector3_3, share);
      hand.at.y += 0.05 * sin;
      hand.at.x += t * 0.02 * sin;
      hand.turn.slerp(
        quaternion.setFromAxisAngle(vector3_2_2, t * 1.25).multiply(quaternion2.setFromAxisAngle(vector3_7, t * -0.35)),
        share,
      );
      hand.open = mix(hand.open, 0.72, share) + 0.15 * sin;
      hand.two = mix(hand.two, 0, share);
      hand.thumb = 0.6 * share;
      hand.pole.lerp(vector3_3.set(t * 0.75, -0.7, 0.7), share);
      hand.give = 1 - share;
    }
  }
  foot(e, t, given, r, thing) {
    const foot = this.stance.feet[e];
    const rest = thing.body.rest;
    const sole = thing.sole[e];
    const down = (e ? -1 : 1) === given.side ? this.down : 0;
    const tip = tipOf(t, given.crank, given.effort) * (1 - down);
    partsOf2(t, given.crank, vector3_2);
    vector3_2.y += partsTable.up + rest[thing.toes[e]].y - 0.005;
    vector3_2.z -= 0.004;
    foot.turn
      .setFromAxisAngle(vector3_2_2, t * (thing.splay[e] - 0.1))
      .multiply(quaternion.setFromAxisAngle(vector3_8, -tip));
    vector3_2.x -= t * 0.006;
    foot.at.copy(vector3_2).sub(vector3_3.copy(sole).applyQuaternion(foot.turn));
    foot.toes = Math.max(0, tip) * 0.8;
    foot.soft = 0;
    const u =
      t *
      (0.1 +
        0.12 * smoothstep(0, 1, Math.sin(given.crank + (e ? 0 : Math.PI)) * -0.5 + 0.2) -
        0.35 * given.lean * t * clamp(given.speed / 5) * (given.effort > 0.05 ? 0.2 : 1));
    foot.pole.set(u, 0.15, -1);
    const clamp2 = clamp(t * this.kick);
    if (clamp2 > 0.001) {
      vector3_3.set(t * 0.4, 0.2 + Math.tan(given.lean) * t * 0.4, -0.2);
      quaternion.setFromAxisAngle(vector3_2_2, -t * 0.35).multiply(quaternion2.setFromAxisAngle(vector3_8, 0.12));
      foot.at.lerp(vector3_3, clamp2);
      foot.turn.slerp(quaternion, clamp2);
      foot.toes *= 1 - clamp2;
      foot.pole.lerp(vector3_3.set(t * 0.8, 0.5, -1), clamp2);
    }
    if (down > 0) {
      const r = Math.sin(Math.PI * this.step) ** 2;
      const leg = thing.legs[e];
      const u = (leg.upper + leg.lower) * 0.975;
      const d = t * (0.275 + 0.035 * Math.sin(Math.PI * down));
      let to = 0.42 + 0.22 * r;
      stanceOf3(thing, this.stance, e, vector3_5);
      vector3_4.set(
        d,
        rest[thing.toes[e]].y - 0.005 + Math.tan(given.lean) * d + Math.sin(Math.PI * down) * 0.07 + 0.05 * r,
        clamp(this.ball, -0.19999999999999998, 0.4),
      );
      for (let i = 0; i < 3; i++) {
        vector3_3
          .copy(sole)
          .applyQuaternion(
            quaternion.setFromAxisAngle(vector3_2_2, t * 0.1).multiply(quaternion2.setFromAxisAngle(vector3_8, -to)),
          );
        vector3_3.subVectors(vector3_4, vector3_3);
        const e =
          vector3_5.y -
          vector3_3.y -
          Math.sqrt(Math.max(0.01, u * u - (vector3_5.x - vector3_3.x) ** 2 - (vector3_5.z - vector3_3.z) ** 2));
        to = clamp(to + (e + Math.sqrt(e * e + 0.00004)) * 4.5, 0.3, 0.95);
      }
      vector3_4.copy(vector3_3);
      foot.at.lerp(vector3_4, down);
      foot.turn.slerp(quaternion, down);
      foot.toes = mix(foot.toes, to, down);
      foot.pole.lerp(vector3_3.set(t * 0.25, 0.1, -1), down);
    }
  }
}
const hash = (x, z) => {
  const noise = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return noise - Math.floor(noise);
};
const vector3_7 = new Vector3(0, 0, 1);
