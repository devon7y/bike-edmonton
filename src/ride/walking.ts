// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { clamp, mix, smoothstep, vector3 as vector3_4, vector3_2 as vector3_2_2 } from './springs.ts';
import { Stance } from './stance.ts';

const walkingNumber = 60;
const walkingNumber2 = 9;
const vector3 = new Vector3();
const vector3_2 = new Vector3();
const vector3_3 = new Vector3();
const quaternion = new Quaternion();
const stance = new Stance();
export class Walking {
  J;
  steps;
  starts;
  feet;
  hips;
  count;
  constructor(J, t, steps, starts, i, a) {
    this.J = J;
    this.steps = steps;
    this.starts = starts;
    this.count = Math.round(t * walkingNumber) + 1;
    this.feet = [0, 1].map((e) =>
      this.walk(
        e,
        steps.filter((step) => step.foot === e),
        starts[e],
      ),
    );
    this.hips = this.carry(i, a);
  }
  walk(e, list, n) {
    const table = new Float32Array(this.count * walkingNumber2);
    const { J, steps } = this;
    const vector3 = new Vector3();
    const vector3_2 = new Vector3();
    const vector3_3 = new Vector3();
    const runner = {
      x: n.x,
      y: 0,
      z: n.z,
      yaw: n.yaw,
      tip: 0,
      step: -1,
    };
    let u = 0;
    for (let i = 0; i < this.count; i++) {
      const value = i / walkingNumber;
      const f = i * walkingNumber2;
      while (u < list.length && value >= list[u].to) {
        const runner2 = list[u++];
        runner.x = runner2.x;
        runner.z = runner2.z;
        runner.y = runner2.y ?? 0;
        runner.yaw = runner2.yaw;
        runner.tip = runner2.tip ?? 0;
        runner.step = steps.indexOf(runner2);
      }
      const runner2 = list[u];
      let tip = runner.tip;
      if (runner2 && value > runner2.from - 0.3 && value < runner2.from) {
        const runner = makeRunner(
          runner2.take,
          runner2.off - (runner2.from - value) * ((runner2.on - runner2.off) / (runner2.to - runner2.from)),
          e,
          J,
          vector3_3,
        );
        tip = mix(tip, Math.max(0, runner.tip), smoothstep(runner2.from - 0.3, runner2.from - 0.1, value));
      }
      const runner3 = list[u - 1];
      if (runner3 && value < runner3.to + 0.25 && runner3.tip === undefined) {
        const runner = makeRunner(
          runner3.take,
          runner3.on + (value - runner3.to) * ((runner3.on - runner3.off) / (runner3.to - runner3.from)),
          e,
          J,
          vector3_3,
        );
        tip = Math.max(tip, mix(runner.tip, 0, smoothstep(runner3.to, runner3.to + 0.25, value)));
      }
      if (!runner2 || value < runner2.from) {
        table.set([runner.x, runner.y, runner.z, tip, runner.yaw, runner.step, runner.step, 0, 0], f);
        continue;
      }
      const share = (value - runner2.from) / (runner2.to - runner2.from);
      const _ = makeRunner(runner2.take, runner2.off, e, J, vector3);
      const v = makeRunner(runner2.take, runner2.on, e, J, vector3_2);
      const runner4 = makeRunner(runner2.take, mix(runner2.off, runner2.on, share), e, J, vector3_3);
      const x = vector3_2.x - vector3.x;
      const z = vector3_2.z - vector3.z;
      const distance = Math.hypot(x, z);
      const clamp2 = clamp(
        ((vector3_3.x - vector3.x) * x + (vector3_3.z - vector3.z) * z) / (distance * distance),
        -0.05,
        1.05,
      );
      const share2 = smoothstep(0, 1, share);
      const clamp3 = distance > 0.15 ? clamp2 : share2;
      const E = vector3_3.x - vector3.x - x * clamp3;
      const D = vector3_3.z - vector3.z - z * clamp3;
      const x2 = runner2.x - runner.x;
      const z2 = runner2.z - runner.z;
      const angle = Math.atan2(x2, z2) - Math.atan2(x, z);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      let N = runner.x + x2 * clamp3 + E * cos + D * sin;
      let P = runner.z + z2 * clamp3 - E * sin + D * cos;
      let ee =
        mix(runner.y, runner2.y ?? 0, smoothstep(0.1, 0.9, share)) +
        Math.max(0, vector3_3.y - mix(vector3.y, vector3_2.y, share)) +
        walkingNumber3 * Math.sin(Math.PI * share) ** 2;
      const mix2 = mix(runner.yaw, runner2.yaw, share2) + mix(runner4.yaw - mix(_.yaw, v.yaw, share2), 0, 0.3);
      tip = mix(runner4.tip, runner2.tip ?? runner4.tip, runner2.tip === undefined ? 0 : smoothstep(0.55, 1, share));
      if (runner2.over) {
        const share2 = Math.sin(Math.PI * share) ** 2;
        const share3 = 0.5;
        N += share2 * (runner2.over.x - mix(runner.x, runner2.x, share3));
        P += share2 * (runner2.over.z - mix(runner.z, runner2.z, share3));
        ee = Math.max(0, ee * (1 - share2)) + share2 * runner2.over.y;
        tip = mix(tip, 0.3, share2);
      }
      table.set([N, ee, P, tip, mix2, runner.step, steps.indexOf(runner2), share, 0], f);
    }
    return walkingOf(table, this.count, walkingNumber2, 5, 0.025);
  }
  carry(fn, fn2) {
    const count = this.count;
    const list = new Float32Array(count * 3);
    const j = this.J;
    const table = new Float64Array(count * 3);
    const list2 = new Float64Array(count);
    const table2 = new Float64Array(count * 3);
    const c = {};
    const l = 0.05;
    const fn3 = (faces, t, n) => {
      faces.at(t);
      return faces.place(j, n);
    };
    for (let i = 0; i < count; i++) {
      const n = i / walkingNumber;
      const i2 = fn(n, vector3_2);
      table.set([vector3_2.x, vector3_2.y, vector3_2.z], i * 3);
      list2[i] = 1 / (i2 * i2);
      fn2(n, c);
      fn3(c.take, c.at - l, vector3);
      fn3(c.take, c.at, vector3_2);
      fn3(c.take, c.at + l, vector3_3);
      vector3
        .add(vector3_3)
        .addScaledVector(vector3_2, -2)
        .multiplyScalar((c.share * c.rate * c.rate) / (l * l));
      vector3.x *= c.wide;
      vector3.z *= c.long;
      vector3.applyAxisAngle(vector3_2_2, -c.yaw);
      table2.set([vector3.x, vector3.y, vector3.z], i * 3);
    }
    for (let i = 0; i < 3; i++) {
      const list3 = new Float64Array(count);
      const list4 = new Float64Array(count);
      const list5 = new Float64Array(count);
      const list6 = new Float64Array(count);
      const u = walkingNumber ** 4 / walkingNumber4 ** 2;
      for (let i2 = 0; i2 < count; i2++) {
        list3[i2] = list2[i2];
        list6[i2] = list2[i2] * table[i2 * 3 + i];
      }
      for (let i2 = 1; i2 < count - 1; i2++) {
        const n = table2[i2 * 3 + i] / walkingNumber ** 2;
        list3[i2 - 1] += u;
        list3[i2] += 4 * u;
        list3[i2 + 1] += u;
        list4[i2 - 1] -= 2 * u;
        list4[i2] -= 2 * u;
        list5[i2 - 1] += u;
        list6[i2 - 1] += u * n;
        list6[i2] -= 2 * u * n;
        list6[i2 + 1] += u * n;
      }
      for (let i = 0; i < count; i++) {
        const r = list3[i];
        const a = list4[i] / r;
        const o = list5[i] / r;
        if (i + 1 < count) {
          list3[i + 1] -= a * list4[i];
          list4[i + 1] -= a * list5[i];
          list6[i + 1] -= a * list6[i];
        }
        if (i + 2 < count) {
          list3[i + 2] -= o * list5[i];
          list6[i + 2] -= o * list6[i];
        }
        list4[i] = a;
        list5[i] = o;
        list6[i] /= r;
      }
      for (let count2 = count - 1; count2 >= 0; count2--) {
        list6[count2] -=
          (count2 + 1 < count ? list4[count2] * list6[count2 + 1] : 0) +
          (count2 + 2 < count ? list5[count2] * list6[count2 + 2] : 0);
        list[count2 * 3 + i] = list6[count2];
      }
    }
    return list;
  }
  hipsAt(e, table) {
    const clamp2 = clamp(e * walkingNumber, 0, this.count - 1.001);
    const clamp3 = Math.floor(clamp2);
    const share = clamp2 - clamp3;
    const hips = this.hips;
    const clamp4 = clamp3 * 3;
    return table.set(
      mix(hips[clamp4], hips[clamp4 + 3], share),
      mix(hips[clamp4 + 1], hips[clamp4 + 4], share),
      mix(hips[clamp4 + 2], hips[clamp4 + 5], share),
    );
  }
  footAt(e, t, stance, fn) {
    const clamp2 = clamp(e * walkingNumber, 0, this.count - 1.001);
    const clamp3 = Math.floor(clamp2);
    const share = clamp2 - clamp3;
    const foot = this.feet[t];
    const clamp4 = clamp3 * walkingNumber2;
    const foot2 = stance.feet[t];
    const thing = this.J;
    const fn2 = (e) => mix(foot[clamp4 + e], foot[clamp4 + walkingNumber2 + e], share);
    const foot3 = foot[clamp4 + 5];
    const foot4 = foot[clamp4 + 6];
    const foot5 = foot4 === foot3 ? 0 : foot[clamp4 + 7];
    const h = fn2(3);
    const g = fn2(4);
    const sole = thing.sole[t];
    const mix2 = mix(fn(foot3, t), fn(foot4, t), smoothstep(0.05, 0.85, foot5));
    foot2.turn.setFromAxisAngle(vector3_2_2, -g).multiply(quaternion.setFromAxisAngle(vector3_4, -h));
    foot2.at
      .set(fn2(0), fn2(1) + thing.body.rest[thing.toes[t]].y + mix2, fn2(2))
      .sub(vector3.copy(sole).applyQuaternion(foot2.turn));
    vector3.set(0, -thing.body.rest[thing.foot[t]].y, 0.05).applyQuaternion(foot2.turn);
    const y = mix2 - vector3.y - foot2.at.y;
    foot2.at.y += ((y + Math.sqrt(y * y + 0.0001)) / 2) * smoothstep(-0.035, -0.005, y);
    foot2.toes = Math.max(0, h) * 0.85;
    foot2.soft = 0.5;
    foot2.pole.set(Math.sin(g) + (t ? 0.1 : -0.1), 0.04, -Math.cos(g));
    return mix2;
  }
}
const walkingNumber3 = 0.022;
const walkingNumber4 = 1;
function makeRunner(take, off, n, thing, vector3) {
  take.at(off).stance(thing, stance);
  const foot = stance.feet[n];
  vector3.copy(thing.sole[n]).applyQuaternion(foot.turn).add(foot.at);
  vector3.y -= thing.body.rest[thing.toes[n]].y;
  vector3_3.set(0, 0, -1).applyQuaternion(foot.turn);
  return {
    tip: -Math.asin(clamp(vector3_3.y, -1, 1)),
    yaw: Math.atan2(vector3_3.x, -vector3_3.z),
  };
}
function walkingOf(list, count, n, r, i) {
  const list2 = list.slice();
  const o = Math.ceil(i * 2 * walkingNumber);
  for (let i2 = 0; i2 < count; i2++) {
    for (let i3 = 0; i3 < r; i3++) {
      let r = 0;
      let l = 0;
      for (let a = -o; a <= o; a++) {
        const clamp2 = clamp(i2 + a, 0, count - 1);
        const u = Math.exp(-0.5 * (a / (i * walkingNumber)) ** 2);
        r += u * list[clamp2 * n + i3];
        l += u;
      }
      list2[i2 * n + i3] = r / l;
    }
  }
  return list2;
}
