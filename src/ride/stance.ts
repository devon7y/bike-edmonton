// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { clamp, mix, vector3 as vector3_3 } from './springs.ts';

const makeStance = () => ({
  at: new Vector3(),
  turn: new Quaternion(),
  pole: new Vector3(),
  open: 0,
  two: 0,
  thumb: 0,
  toes: 0,
  give: 1,
  soft: 0,
});
export class Stance {
  hips = new Vector3();
  trunk = Array.from(
    {
      length: 6,
    },
    () => new Quaternion(),
  );
  collar = [new Quaternion(), new Quaternion()];
  hands = [makeStance(), makeStance()];
  feet = [makeStance(), makeStance()];
  copy(stance) {
    this.hips.copy(stance.hips);
    for (let i = 0; i < 6; i++) {
      this.trunk[i].copy(stance.trunk[i]);
    }
    for (let i = 0; i < 2; i++) {
      this.collar[i].copy(stance.collar[i]);
    }
    for (let i = 0; i < 2; i++) {
      doStance2(this.hands[i], stance.hands[i]);
      doStance2(this.feet[i], stance.feet[i]);
    }
    return this;
  }
  mix(stance, t, share = t, share2 = t, share3 = t, share4 = t) {
    this.hips.lerp(stance.hips, t);
    for (let i = 0; i < 6; i++) {
      this.trunk[i].slerp(stance.trunk[i], t);
    }
    for (let i = 0; i < 2; i++) {
      this.collar[i].slerp(stance.collar[i], t);
    }
    stanceOf2(this.hands[0], stance.hands[0], share);
    stanceOf2(this.hands[1], stance.hands[1], share2);
    stanceOf2(this.feet[0], stance.feet[0], share3);
    stanceOf2(this.feet[1], stance.feet[1], share4);
    return this;
  }
  mirror() {
    this.hips.x *= -1;
    for (const turn of this.trunk) {
      stanceOf(turn);
    }
    doStance(this.collar[0], this.collar[1]);
    for (const point of [this.hands, this.feet]) {
      doStance2(hand, point[0]);
      doStance2(point[0], point[1]);
      doStance2(point[1], hand);
      for (const hand of point) {
        hand.at.x *= -1;
        hand.pole.x *= -1;
        stanceOf(hand.turn);
      }
    }
    return this;
  }
  carry(e, t) {
    this.hips.applyQuaternion(e).add(t);
    for (const quaternion of this.trunk) {
      quaternion.premultiply(e);
    }
    for (const quaternion of this.collar) {
      quaternion.premultiply(e);
    }
    for (const hand of [this.hands[0], this.hands[1], this.feet[0], this.feet[1]]) {
      hand.at.applyQuaternion(e).add(t);
      hand.turn.premultiply(e);
      hand.pole.applyQuaternion(e);
    }
    return this;
  }
}
const hand = makeStance();
const stanceOf = (turn) => turn.set(turn.x, -turn.y, -turn.z, turn.w);
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const quaternion = new Quaternion();
const quaternion2 = new Quaternion();
const quaternion3 = new Quaternion();
function doStance(collar, collar2) {
  const x = collar.x;
  const y = collar.y;
  const z = collar.z;
  const w = collar.w;
  stanceOf(collar.copy(collar2));
  collar2.set(x, -y, -z, w);
}
function doStance2(hand, hand2) {
  hand.at.copy(hand2.at);
  hand.turn.copy(hand2.turn);
  hand.pole.copy(hand2.pole);
  hand.open = hand2.open;
  hand.two = hand2.two;
  hand.thumb = hand2.thumb;
  hand.toes = hand2.toes;
  hand.give = hand2.give;
  hand.soft = hand2.soft;
}
function stanceOf2(hand, hand2, share) {
  if (!(share <= 0)) {
    if (share >= 1) {
      return doStance2(hand, hand2);
    }
    hand.at.lerp(hand2.at, share);
    hand.turn.slerp(hand2.turn, share);
    hand.pole.lerp(hand2.pole, share);
    hand.open = mix(hand.open, hand2.open, share);
    hand.two = mix(hand.two, hand2.two, share);
    hand.thumb = mix(hand.thumb, hand2.thumb, share);
    hand.toes = mix(hand.toes, hand2.toes, share);
    hand.give = mix(hand.give, hand2.give, share);
    hand.soft = mix(hand.soft, hand2.soft, share);
  }
}
export function stanceOf3(thing, stance, n, vector3) {
  return vector3
    .copy(thing.body.rest[thing.legs[n].a])
    .sub(thing.body.rest[thing.trunk[0]])
    .applyQuaternion(stance.trunk[0])
    .add(stance.hips);
}
export function doStance3(stance, t) {
  const parent = t.body.parent[t.trunk[0]];
  if (parent >= 0) {
    t.turn[parent].identity();
    t.at[parent].copy(t.body.rest[parent]);
  }
  t.at[t.trunk[0]].copy(stance.hips);
  t.turn[t.trunk[0]].copy(stance.trunk[0]);
  for (let i = 1; i < 6; i++) {
    t.set(t.trunk[i], stance.trunk[i]);
  }
  for (let i = 0; i < 2; i++) {
    const hand = stance.hands[i];
    const collar = t.collar[i];
    const arm = t.arms[i];
    t.set(collar, stance.collar[i]);
    t.follow(arm.a);
    const clamp2 = clamp((t.stretch(arm, hand.at) - 0.84) * 2.6);
    const s = clamp2 * clamp2 * (3 - 2 * clamp2) * hand.give;
    if (s > 0) {
      vector3.copy(t.at[arm.a]).sub(t.at[collar]).normalize();
      vector3_2.copy(hand.at).sub(t.at[collar]).normalize();
      t.turn[collar].premultiply(
        quaternion.copy(quaternion3).slerp(quaternion2.setFromUnitVectors(vector3, vector3_2), s * 0.4),
      );
      t.follow(arm.a);
    }
    t.reach(arm, hand.at, hand.pole, hand.soft);
    t.turn[arm.c].copy(hand.turn);
    t.twists(i);
    t.close(i, hand.open, hand.two, hand.thumb);
  }
  for (let i = 0; i < 2; i++) {
    const foot = stance.feet[i];
    const leg = t.legs[i];
    t.follow(leg.a);
    t.reach(leg, foot.at, foot.pole, foot.soft);
    t.turn[leg.c].copy(foot.turn);
    t.follow(t.toes[i]);
    t.turn[t.toes[i]].copy(foot.turn).multiply(quaternion.setFromAxisAngle(vector3_3, foot.toes));
  }
  t.settle();
}
