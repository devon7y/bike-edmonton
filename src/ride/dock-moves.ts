// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { partsList, partsList2, partsList6, partsOf2, partsTable, tipOf, wheel } from '../bike/parts.ts';
import { drawNumbers } from './numbers.ts';
import {
  clamp,
  mix,
  shareOf,
  smoothstep,
  springsOf3,
  vector3 as vector3_5,
  vector3_2 as vector3_2_2,
} from './springs.ts';
import { bodyNumber4, bodyNumber5 } from './body.ts';
import { Stance, stanceOf3 } from './stance.ts';
import { Walking } from './walking.ts';

export const dockMovesNumber = 6.2;
const dockMovesNumber2 = 1.22;
const crank = -0.42;
const out = [
  [0, 0, 0, 0],
  [1.96, 0, 0, 0],
  [2.12, 0.12, 0, -0.02],
  [2.5, 0.5, -0.02, -0.05],
  [2.95, 0.78, -0.16, -0.05],
  [3.5, 0.82, -0.72, -0.05],
  [4.1, 0.76, -0.84, -0.07],
  [4.6, 0.22, -0.55, -0.1],
  [4.85, 0, -0.34, -0.12],
  [5.3, 0, -0.08, -0.145],
  [5.8, 0, 0, -0.135],
  [dockMovesNumber, 0, 0, -0.13],
];
const dockMovesList = [
  [1.3, -0.4, 0.34, 0.16],
  [1.75, -0.39, 0.3, 0.2],
  [2.05, -0.4, 0.37, 0.2],
  [2.4, -0.41, 0.36, 0.18],
  [2.95, -0.42, 0.34, 0.12],
  [3.7, -0.42, 0.32, 0.16],
  [4.35, -0.39, 0.28, 0.1],
  [4.8, -0.35, 0.25, 0.02],
  [5.35, -0.2, 0.26, 0],
  [dockMovesNumber, 0, 0.36, 0],
];
const dockMovesList2 = [
  [0, 0, 0, 0.12, -0.28],
  [0.7, 0.05, 0.02, 0.32, -0.42],
  [1.3, 0.16, 0.1, 0.5, -0.6],
  [1.78, 0.2, 0.14, 0.42, -0.42],
  [2.1, 0.12, 0.02, 0.1, -0.2],
  [2.5, -0.05, 0.03, -0.95, -0.05],
  [3.2, -0.06, 0.06, -1.05, -0.06],
  [3.65, 0.08, 0.1, 0.2, -0.15],
  [4.15, 0.1, 0.12, 0.45, -0.22],
  [4.7, 0.06, 0.14, 0.3, -0.62],
  [5.15, 0.02, 0.1, 0.2, -0.4],
  [5.5, 0, 0.04, -0.55, -0.02],
  [5.9, 0, 0, -0.5, 0.02],
  [dockMovesNumber, 0, 0, 0, 0],
];
const list = [0, 14.08, 1.044];
const list2 = [2.1, 46.7, 1.2];
const list3 = [4.68, 27.4, 1];
const dockMovesList3 = [
  [1, 13.9, 14.54],
  [0, 14.45, 15.09],
  [1, 15, 15.64],
  [0, 15.61, 16.07],
];
const dockMovesList4 = [
  [1, 46.7, 47.42, 3.05, -0.25, 0.25, 0.06],
  [0, 47.52, 48.17, 3.68, -0.53, 0.24, 0],
  [1, 48.26, 48.94, 4.3, -0.22, 0.2, 0.06],
  [0, 48.99, 49.76, dockMovesNumber, -0.276, 0.1, 0.1],
];
const dockMovesList5 = [4.68, 5.52];
const dockMovesNumber3 = 0.1;
const byKey = new WeakMap();
const fromOf = (list, off) => list[0] + (off - list[1]) / list[2];
const offOf = (list, yaw) => list[1] + (yaw - list[0]) * list[2];
const dockMovesList6 = [
  [0, 0, 0, 0.1, -0.2],
  [1.3, 0.1, 0.05, 0.25, -0.35],
  [1.9, 0.16, 0.1, 0.4, -0.5],
  [2.6, 0.1, 0.08, 0.25, -0.35],
  [3.4, 0.08, 0.1, -0.1, -0.2],
  [4.1, 0.06, 0.14, 0.25, -0.55],
  [4.7, 0.02, 0.06, 0.15, -0.35],
  [dockMovesNumber, 0, 0, 0, 0],
];
const dockMovesNumber4 = 0.6;
const dockMovesList7 = [0, 0.02, 0.08, 0.2, 0.55, 1];
const dockMovesList8 = [0.35, 0.7, 1, 1.2, 0.9, 0.55];
const dockMovesList9 = [0.1, 0.35, 0.7, 1, 0.9, 0.8];
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const vector3_3 = new Vector3();
const quaternion = new Quaternion();
const quaternion2 = new Quaternion();
const dockMovesNumber5 = 120;
const dockMovesNumber6 = Math.round(dockMovesNumber * dockMovesNumber5) + 1;
const dockMovesValue = (() => {
  const list = new Float32Array(dockMovesNumber6 * 3);
  const row = [];
  let n = partsList2[0];
  let r = partsList2[2];
  let i = 0;
  for (let i2 = 0; i2 < dockMovesNumber6; i2++) {
    list[i2 * 3] = n + Math.sin(i) * partsList2[2];
    list[i2 * 3 + 1] = r - Math.cos(i) * partsList2[2];
    list[i2 * 3 + 2] = i;
    drawNumbers(out, i2 / dockMovesNumber5, row);
    const o = row[0] / dockMovesNumber5;
    i -= (o * Math.tan(row[1])) / (partsList2[2] - partsList[2]);
    n -= Math.sin(i) * o;
    r += Math.cos(i) * o;
  }
  return list;
})();
dockMovesValue[2234];
export class Stream {
  back;
  t = 0;
  was = 0;
  side = 1;
  rate = 1;
  bx = 0;
  bz = 0;
  byaw = 0;
  bay = {
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
  };
  bike = {
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
    pitch: 0,
    lean: 0,
    steer: 0,
    crank,
  };
  done = true;
  ground = () => 0;
  constructor(back = false) {
    this.back = back;
  }
  row = [];
  pair = [0, 0];
  s1 = new Stance();
  s2 = new Stance();
  level = new Float32Array(2 + dockMovesList3.length + dockMovesList4.length + 1);
  begin(e, side, ground) {
    Object.assign(this.bay, {
      x: e.x,
      y: e.y,
      z: e.z,
      yaw: e.yaw,
    });
    this.side = side;
    this.ground = ground;
    this.t = this.was = this.back ? dockMovesNumber : 0;
    this.done = false;
    this.rate = this.back ? 1.15 : 1;
    this.level.fill(NaN);
    this.put(this.t);
  }
  step(e) {
    this.done ||=
      ((this.was = this.t),
      (this.t = this.back
        ? Math.max(dockMovesNumber2, this.t - e * this.rate)
        : Math.min(dockMovesNumber, this.t + e * this.rate)),
      this.put(this.t),
      this.back ? this.t <= dockMovesNumber2 : this.t >= dockMovesNumber);
  }
  height(e, t) {
    const side = this.side * e;
    const { bay } = this;
    const cos = Math.cos(bay.yaw);
    const sin = Math.sin(bay.yaw);
    return clamp(this.ground(bay.x + side * cos - t * sin, bay.z + side * sin + t * cos) - bay.y, -0.4, 0.4);
  }
  ends(list) {
    const sin = Math.sin(this.byaw);
    const cos = Math.cos(this.byaw);
    for (let i = 0; i < 2; i++) {
      const i2 = i ? partsList2[2] : partsList[2];
      let a = -1;
      for (let e = -0.3; e < 0.31; e += 0.025) {
        a = Math.max(
          a,
          this.height(this.bx - sin * (i2 + e), this.bz + cos * (i2 + e)) - wheel + Math.sqrt(wheel * wheel - e * e),
        );
      }
      list[i] = a;
    }
    return list;
  }
  track(e) {
    const clamp2 = clamp(e * dockMovesNumber5, 0, 743.999);
    const clamp3 = Math.floor(clamp2) * 3;
    const share = clamp2 - Math.floor(clamp2);
    const list = dockMovesValue;
    this.bx = mix(list[clamp3], list[clamp3 + 3], share);
    this.bz = mix(list[clamp3 + 1], list[clamp3 + 4], share);
    this.byaw = mix(list[clamp3 + 2], list[clamp3 + 5], share);
  }
  put(yaw) {
    this.track(yaw);
    drawNumbers(out, yaw, this.row);
    const { bike, bay, side } = this;
    const [i, a] = this.ends(this.pair);
    const cos = Math.cos(bay.yaw);
    const sin = Math.sin(bay.yaw);
    const side2 = side * this.bx;
    bike.x = bay.x + side2 * cos - this.bz * sin;
    bike.z = bay.z + side2 * sin + this.bz * cos;
    bike.y = bay.y + (i + a) / 2;
    bike.yaw = bay.yaw + side * this.byaw;
    bike.steer = side * this.row[1];
    bike.lean = side * this.row[2];
    bike.pitch = Math.atan2(i - a, partsList2[2] - partsList[2]);
    bike.crank = side > 0 ? crank : crank + Math.PI;
  }
  gaze(yaw, t) {
    drawNumbers(this.back ? dockMovesList6 : dockMovesList2, yaw, this.row);
    t.look = this.side * this.row[2];
    t.up = this.row[3];
  }
  beside(e, t, n, table) {
    this.track(e);
    const cos = Math.cos(this.byaw);
    const sin = Math.sin(this.byaw);
    return table.set(this.bx + t * cos - n * sin, 0, this.bz + t * sin + n * cos);
  }
  prepare(thing, make) {
    const n = byKey.get(thing);
    if (n) {
      return n;
    }
    const rest = thing.body.rest;
    const quaternion = new Quaternion();
    const vector3_4 = new Vector3(dockMovesList[0][1] + 0.01, 0, dockMovesList[0][2] + 0.02);
    const stance = new Stance();
    const row = [];
    const fn = (n, r) => {
      make.arrive.at(r).stance(thing, stance).carry(quaternion.setFromAxisAngle(vector3_2_2, -0.1), vector3_4);
      const foot = stance.feet[n];
      vector3_2.copy(thing.sole[n]).applyQuaternion(foot.turn).add(foot.at);
      vector3_3.set(0, 0, -1).applyQuaternion(foot.turn);
      return {
        x: vector3_2.x,
        z: vector3_2.z,
        yaw: Math.atan2(vector3_3.x, -vector3_3.z),
      };
    };
    const steps = dockMovesList3.map(([foot, off, on], index) => ({
      foot,
      from: fromOf(list, off),
      to: fromOf(list, on),
      take: make.arrive,
      off,
      on,
      ...fn(foot, Math.max(on + 0.05, dockMovesList3[index + 2]?.[1] ?? on + 0.3)),
    }));
    for (const [foot, off, on, i, a, o, s] of dockMovesList4) {
      this.beside(i, a, o, vector3);
      steps.push({
        foot,
        from: fromOf(list2, off),
        to: fromOf(list2, on),
        take: make.pull,
        off,
        on,
        x: vector3.x,
        z: vector3.z,
        yaw: this.byaw + s,
      });
    }
    partsOf2(1, crank, vector3_3);
    const u = out.at(-1)[3];
    const d = vector3_3.y + partsTable.up - 0.005;
    this.beside(dockMovesNumber, (vector3_3.x - 0.006) * Math.cos(u) + d * Math.sin(u), vector3_3.z - 0.004, vector3);
    const yaw = this.byaw + 0.1 - thing.splay[1];
    this.beside(dockMovesList5[0] + 0.45, -0.03, -0.1, vector3_2);
    steps.push({
      foot: 1,
      from: dockMovesList5[0],
      to: dockMovesList5[1],
      take: make.over,
      off: offOf(list3, dockMovesList5[0]),
      on: offOf(list3, dockMovesList5[0]) + 0.82,
      x: vector3.x,
      z: vector3.z,
      yaw,
      y: d * Math.cos(u) - (vector3_3.x - 0.006) * Math.sin(u),
      tip: tipOf(1, crank, 0),
      over: {
        x: vector3_2.x,
        y: 0.55,
        z: vector3_2.z,
      },
    });
    const from = rest[thing.trunk[0]].y - 0.018;
    const to = partsList6[1] + bodyNumber4 - bodyNumber5 + rest[thing.trunk[0]].y - rest[thing.legs[0].a].y;
    const h = new Walking(
      thing,
      dockMovesNumber,
      steps,
      [fn(0, 14.2), fn(1, 13.85)],
      (yaw, r) => {
        drawNumbers(dockMovesList, yaw, row);
        this.beside(yaw, row[0], row[1], r);
        r.y = mix(from, to, shareOf(5, 5.95, yaw));
        const smoothstep2 = smoothstep(1.3, 2.05, yaw);
        if (smoothstep2 < 1) {
          make.arrive.at(offOf(list, yaw)).place(thing, vector3_3).applyAxisAngle(vector3_2_2, -0.1).add(vector3_4);
          r.lerp(vector3_3, 1 - smoothstep2);
        }
        return mix(0.006, 0.05, smoothstep2) * (1 - 0.8 * smoothstep(5.3, 5.9, yaw));
      },
      (yaw, n) => {
        const r = yaw < 1.9 ? 0 : yaw < dockMovesList5[0] ? 1 : 2;
        const list4 = [list, list2, list3][r];
        n.take = [make.arrive, make.pull, make.over][r];
        n.at = offOf(list4, yaw);
        n.rate = list4[2];
        this.track(yaw);
        drawNumbers(dockMovesList, yaw, row);
        n.yaw = r === 0 ? dockMovesNumber3 : this.byaw + row[2];
        n.long = [1, 1.3, 0.2][r];
        n.wide = 1;
        n.share = r === 0 ? 1 : r === 1 ? smoothstep(1.9, 2.1, yaw) : 0.7 * (1 - smoothstep(5.1, 5.7, yaw));
      },
    );
    byKey.set(thing, h);
    return h;
  }
  ground_ = (e, t) => {
    const n = e < 0 ? t : 2 + e;
    const plan = this.plan;
    if (!Number.isNaN(this.level[n])) {
      return this.level[n];
    }
    if (e === plan.steps.length - 1) {
      this.track(dockMovesNumber);
      this.ends(this.pair);
      this.level[n] = (this.pair[0] + this.pair[1]) / 2;
    } else {
      const start = e < 0 ? plan.starts[t] : plan.steps[e];
      this.level[n] = this.height(start.x, start.z);
    }
    return this.level[n];
  };
  plan = null;
  stance(yaw, thing, make, r, i, a, stance) {
    const { row, s1, s2 } = this;
    const plan = (this.plan = this.prepare(thing, make));
    make.arrive
      .at(offOf(list, yaw))
      .stance(thing, s1)
      .carry(
        quaternion.setFromAxisAngle(vector3_2_2, -0.1),
        vector3_2.set(dockMovesList[0][1] + 0.01, 0, dockMovesList[0][2] + 0.02),
      );
    stance.copy(s1);
    make.pull.at(offOf(list2, yaw)).stance(thing, s2);
    const smoothstep2 = smoothstep(4.5, 4.85, yaw);
    if (smoothstep2 > 0) {
      make.over.at(offOf(list3, yaw)).stance(thing, s1);
      for (let i = 0; i < 6; i++) {
        s2.trunk[i].slerp(s1.trunk[i], smoothstep2);
      }
      for (let i = 0; i < 2; i++) {
        s2.collar[i].slerp(s1.collar[i], smoothstep2 * 0.6);
      }
    }
    const smoothstep3 = smoothstep(1.35, 1.95, yaw);
    drawNumbers(dockMovesList, yaw, row);
    this.track(yaw);
    const byaw = this.byaw + row[2];
    quaternion.setFromAxisAngle(vector3_2_2, -byaw);
    for (let i = 0; i < 6; i++) {
      stance.trunk[i].slerp(s2.trunk[i].premultiply(quaternion), smoothstep3);
    }
    for (let i = 0; i < 2; i++) {
      stance.collar[i].slerp(s2.collar[i].premultiply(quaternion), smoothstep3);
    }
    plan.hipsAt(yaw, stance.hips);
    drawNumbers(this.back ? dockMovesList6 : dockMovesList2, yaw, row);
    const row2 = row[0];
    const row3 = row[1];
    const row4 = row[2];
    const row5 = row[3];
    quaternion2.setFromAxisAngle(vector3_2_2, -byaw * smoothstep3);
    for (let i = 0; i < 6; i++) {
      springsOf3(
        quaternion,
        row2 * dockMovesList9[i] + row4 * dockMovesList7[i],
        row3 * dockMovesList8[i] - row5 * dockMovesList7[i],
      );
      stance.trunk[i]
        .premultiply(quaternion3.copy(quaternion2).invert())
        .premultiply(quaternion)
        .premultiply(quaternion2);
    }
    quaternion
      .copy(quaternion2)
      .multiply(quaternion3.setFromAxisAngle(vector3_2_2, -row2))
      .multiply(springsOf3(quaternion4, 0, row3 * 1.2));
    for (let i = 0; i < 2; i++) {
      stance.collar[i].premultiply(quaternion3.copy(quaternion2).invert()).premultiply(quaternion);
    }
    for (const t of [0, 1]) {
      stance.hips.y += plan.footAt(yaw, t, stance, this.ground_) / 2;
    }
    if (this.side < 0) {
      stance.mirror();
    }
    quaternion.copy(a).invert().multiply(quaternion2.setFromAxisAngle(vector3_2_2, -this.bay.yaw));
    vector3.set(this.bay.x, this.bay.y, this.bay.z).sub(i).applyQuaternion(quaternion3.copy(a).invert());
    stance.carry(quaternion, vector3);
    this.hold(yaw, thing, r, stance);
    const v = shareOf(5.15, 6.05, yaw);
    const z = this.side > 0 ? 0 : 1;
    const smoothstep4 = smoothstep(5.3, 6.1, yaw);
    const smoothstep5 = smoothstep(dockMovesList5[1] - 0.2, dockMovesList5[1] + 0.1, yaw);
    stance.mix(r, v, 0, 0, z ? smoothstep5 : smoothstep4, z ? smoothstep4 : smoothstep5);
    this.stand(thing, stance, z, 1 - v, yaw);
    return stance;
  }
  hold(off, t, n, r) {
    const side = this.side;
    const a = side > 0 ? 0 : 1;
    const o = 1 - a;
    const share = shareOf(1.24, 1.82, off);
    const share2 = shareOf(1.32, 1.92, off);
    const share3 = shareOf(4.75, 5.45, off);
    const hand = r.hands[a];
    const hand2 = r.hands[o];
    const hand3 = n.hands[a];
    const hand4 = n.hands[o];
    doDockMoves(hand, hand3, share, side * -0.05, 0.07, 0.03);
    hand.open += 0.55 * Math.sin(Math.PI * share);
    if (share2 > 0) {
      const hand = this.s2.hands[o];
      quaternion
        .setFromAxisAngle(vector3_2_2, side * 0.42)
        .multiply(quaternion2.setFromAxisAngle(vector3_4, side * -0.3));
      hand.turn.copy(quaternion);
      hand.at
        .copy(t.gripArm[o])
        .setY(-0.035)
        .applyQuaternion(quaternion)
        .negate()
        .add(vector3.set(side * 0.015, partsList6[1] + 0.012, partsList6[2] + 0.03));
      hand.pole.set(side * 0.75, -0.2, 0.65);
      hand.open = 0.9;
      hand.two = 0;
      hand.thumb = 1;
      hand.give = 0.5;
      hand.toes = 0;
      doDockMoves(hand2, hand, share2, 0, 0.06, 0);
      hand2.open += 0.25 * Math.sin(Math.PI * share2);
    }
    if (share3 > 0) {
      doDockMoves(hand2, hand4, share3, side * 0.03, 0.1, 0.02);
      hand2.open += 0.5 * Math.sin(Math.PI * share3);
    }
  }
  stand(thing, x, z, y, yaw) {
    for (let i = 0; i < 2; i++) {
      if (i !== z && yaw > dockMovesList5[0]) {
        continue;
      }
      const foot = x.feet[i];
      const leg = thing.legs[i];
      const c = (leg.upper + leg.lower) * 0.988;
      stanceOf3(thing, x, i, vector3);
      const distance = Math.min(c * 0.98, Math.hypot(vector3.x - foot.at.x, vector3.z - foot.at.z));
      const u = vector3.y - Math.sqrt(c * c - distance * distance) - foot.at.y;
      if (u > 0) {
        const sole = thing.sole[i];
        const n = Math.min(dockMovesNumber4, Math.asin(Math.min(1, u / Math.hypot(sole.y, sole.z))) * 1.12);
        vector3_2.copy(sole).applyQuaternion(foot.turn).add(foot.at);
        foot.turn.multiply(quaternion2.setFromAxisAngle(vector3_5, -n));
        foot.at.copy(vector3_2).sub(vector3_3.copy(sole).applyQuaternion(foot.turn));
        foot.toes += n;
      }
      const distanceTo = vector3.distanceTo(foot.at) - c;
      x.hips.y -= (distanceTo + Math.sqrt(distanceTo * distanceTo + 0.00009)) * 0.5 * y;
    }
  }
}
const vector3_4 = new Vector3(0, 0, 1);
const quaternion3 = new Quaternion();
const quaternion4 = new Quaternion();
function doDockMoves(hand, hand2, share, side, i, a) {
  if (share <= 0) {
    return;
  }
  const sin = Math.sin(Math.PI * share);
  hand.at.lerp(hand2.at, share).add(vector3.set(side, i, a).multiplyScalar(sin));
  hand.turn.slerp(hand2.turn, share);
  hand.pole.lerp(hand2.pole, share);
  hand.open = mix(hand.open, hand2.open, share);
  hand.two = mix(hand.two, hand2.two, share);
  hand.thumb = mix(hand.thumb, hand2.thumb, share);
  hand.give = mix(hand.give, hand2.give, share);
}
