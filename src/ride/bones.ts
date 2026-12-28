// @ts-nocheck
import { Matrix4, Quaternion, Vector3 } from 'three/webgpu';
import { clamp } from './springs.ts';

const bonesList = ['l', 'r'];
const bonesList2 = ['pelvis', 'spine_01', 'spine_02', 'spine_03', 'neck_01', 'head'];
const bonesList3 = ['index', 'middle', 'ring', 'pinky'];
const bonesList4 = [0.02, -0.02, 0.01, 0.05];
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const vector3_3 = new Vector3();
const vector3_4 = new Vector3();
const axis = new Vector3();
const vector3_5 = new Vector3();
const vector3_6 = new Vector3();
const quaternion = new Quaternion();
const quaternion2 = new Quaternion();
const matrix4 = new Matrix4();
export class J {
  body;
  turn;
  at;
  trunk;
  collar;
  hand;
  foot;
  toes;
  arms;
  legs;
  gripFrame;
  gripArm;
  sole;
  splay;
  twist;
  fingers;
  thumbs;
  loose;
  constructor(body) {
    this.body = body;
    const { rest, id } = body;
    const count = rest.length;
    this.turn = rest.map(() => new Quaternion());
    this.at = rest.map((attribute) => attribute.clone());
    this.trunk = bonesList2.map((e) => id[e]);
    const fn = (e) => bonesList.map((t) => id[e + '_' + t]);
    this.collar = fn('clavicle');
    this.hand = fn('hand');
    this.foot = fn('foot');
    this.toes = fn('ball');
    const fn2 = (a, b, c, axis) => ({
      a,
      b,
      c,
      upper: rest[a].distanceTo(rest[b]),
      lower: rest[b].distanceTo(rest[c]),
      restUpper: bonesOf(vector3_4.copy(rest[b]).sub(rest[a]), axis, new Quaternion()).invert(),
      restLower: bonesOf(vector3_4.copy(rest[c]).sub(rest[b]), axis, new Quaternion()).invert(),
      last: axis.clone(),
    });
    this.arms = bonesList.map((e, index) =>
      fn2(id['upperarm_' + e], id['lowerarm_' + e], this.hand[index], new Vector3(0, 0, 1)),
    );
    this.legs = bonesList.map((e, index) =>
      fn2(id['thigh_' + e], id['calf_' + e], this.foot[index], new Vector3(0, 0, -1)),
    );
    this.gripFrame = body.grips.map((grip) => bonesOf(grip.fwd, grip.axis, new Quaternion()).invert());
    this.gripArm = body.grips.map((grip, index) => grip.point.clone().sub(rest[this.hand[index]]));
    this.sole = bonesList.map((e, index) => rest[this.toes[index]].clone().sub(rest[this.foot[index]]));
    this.splay = this.sole.map((e) => Math.atan2(Math.abs(e.x), -e.z));
    this.twist = bonesList.map((e) => ({
      top: id['uppertwist_' + e] ?? -1,
      mid: id['foretwist_' + e] ?? -1,
      low: id['wristtwist_' + e] ?? -1,
    }));
    const fn3 = (e, t) => [1, 2, 3].map((r) => id[`${e}_0${r}_${t}`] ?? -1);
    this.fingers = bonesList.map((e) => bonesList3.map((t) => fn3(t, e)));
    this.thumbs = bonesList.map((e) => fn3('thumb', e));
    const promise = new Set([
      ...this.trunk,
      ...this.collar,
      ...this.hand,
      ...this.foot,
      ...this.toes,
      ...this.fingers.flat(2),
      ...this.thumbs.flat(),
      ...this.twist.flatMap((e) => [e.top, e.mid, e.low]),
      ...[...this.arms, ...this.legs].flatMap((side) => [side.a, side.b]),
    ]);
    this.loose = Array.from(
      {
        length: count,
      },
      (_, index) => index,
    ).filter((e) => !promise.has(e));
  }
  follow(e) {
    const parent = this.body.parent[e];
    return this.at[e]
      .copy(this.body.rest[e])
      .sub(this.body.rest[parent])
      .applyQuaternion(this.turn[parent])
      .add(this.at[parent]);
  }
  set(e, t) {
    this.follow(e);
    this.turn[e].copy(t);
  }
  settle() {
    for (const e of this.loose) {
      const parent = this.body.parent[e];
      if (parent < 0) {
        this.turn[e].identity();
      } else {
        this.follow(e);
        this.turn[e].copy(this.turn[parent]);
      }
    }
  }
  stretch(leg, t) {
    return this.at[leg.a].distanceTo(t) / (leg.upper + leg.lower);
  }
  reach(leg, t, n, r = 0) {
    const i = this.at[leg.a];
    const upper = leg.upper + leg.lower;
    vector3_4.copy(t).sub(i);
    const upper2 = upper * (0.002 + 0.06 * r);
    const s = upper * 0.9985 - upper2 * 2;
    const c = vector3_4.length();
    const l = Math.max(
      Math.abs(leg.upper - leg.lower) + 0.02,
      c <= s ? c : s + 2 * upper2 * (1 - Math.exp((s - c) / (2 * upper2))),
    );
    vector3_4.normalize();
    axis.copy(n).normalize();
    axis.addScaledVector(vector3_4, -axis.dot(vector3_4));
    const u = 0.65 - axis.length();
    if (u > 0) {
      axis.addScaledVector(leg.last, u).addScaledVector(vector3_4, -u * leg.last.dot(vector3_4));
    }
    leg.last.copy(axis.normalize());
    const clamp2 = clamp((leg.upper * leg.upper + l * l - leg.lower * leg.lower) / (2 * leg.upper * l), -1, 1);
    vector3_5
      .copy(i)
      .addScaledVector(vector3_4, leg.upper * clamp2)
      .addScaledVector(axis, leg.upper * Math.sqrt(1 - clamp2 * clamp2));
    bonesOf(vector3_6.copy(vector3_5).sub(i), axis, this.turn[leg.a]).multiply(leg.restUpper);
    this.follow(leg.b);
    bonesOf(vector3_6.copy(i).addScaledVector(vector3_4, l).sub(this.at[leg.b]), axis, this.turn[leg.b]).multiply(
      leg.restLower,
    );
    this.follow(leg.c);
  }
  holding(e, t, n, quaternion) {
    vector3_4.copy(n).normalize();
    vector3_6.copy(t).addScaledVector(vector3_4, -t.dot(vector3_4));
    return bonesOf(vector3_6, vector3_4, quaternion).multiply(this.gripFrame[e]);
  }
  round(e, t, n) {
    quaternion2.copy(e).invert().multiply(t);
    const r = quaternion2.x * n.x + quaternion2.y * n.y + quaternion2.z * n.z;
    const i = quaternion2.w < 0 ? -1 : 1;
    return quaternion.set(n.x * r * i, n.y * r * i, n.z * r * i, quaternion2.w * i).normalize();
  }
  twists(e) {
    const twist = this.twist[e];
    const arm = this.arms[e];
    const rest = this.body.rest;
    vector3_6.copy(rest[arm.c]).sub(rest[arm.b]).normalize();
    const i = this.round(this.turn[arm.b], this.turn[arm.c], vector3_6);
    if (twist.low >= 0) {
      this.follow(twist.low);
      this.turn[twist.low].copy(this.turn[arm.b]).multiply(i);
    }
    if (twist.mid >= 0) {
      this.follow(twist.mid);
      this.turn[twist.mid].copy(this.turn[arm.b]).multiply(quaternion2.identity().slerp(i, 0.5));
    }
    if (twist.top < 0) {
      return;
    }
    vector3_6.copy(rest[arm.b]).sub(rest[arm.a]).normalize();
    const a = this.round(this.turn[this.collar[e]], this.turn[arm.a], vector3_6);
    this.follow(twist.top);
    this.turn[twist.top].copy(this.turn[arm.a]).multiply(quaternion2.identity().slerp(a, 0.5).invert());
  }
  close(e, t, n, r) {
    const axis = this.body.grips[e].axis;
    const a = e ? 1 : -1;
    for (let i = 0; i < 4; i++) {
      const o = t + bonesList4[i] + (i < 2 ? n * (i ? 0.9 : 1) : 0);
      this.curl(this.fingers[e][i], axis, a * o * 0.95, a * o, a * o * 0.6);
    }
    this.curl(this.thumbs[e], axis, -a * r * 0.3, -a * r * 0.3, 0);
  }
  curl(list, t, n, r, i) {
    for (let i2 = 0; i2 < 3; i2++) {
      const o = list[i2];
      if (o < 0) {
        return;
      }
      this.follow(o);
      this.turn[o]
        .copy(this.turn[this.body.parent[o]])
        .multiply(quaternion.setFromAxisAngle(t, i2 === 0 ? n : i2 === 1 ? r : i));
    }
  }
}
function bonesOf(fwd, vector3_4, quaternion) {
  vector3_3.copy(fwd).normalize();
  vector3.crossVectors(vector3_4, vector3_3).normalize();
  vector3_2.crossVectors(vector3_3, vector3);
  return quaternion.setFromRotationMatrix(matrix4.makeBasis(vector3, vector3_2, vector3_3));
}
