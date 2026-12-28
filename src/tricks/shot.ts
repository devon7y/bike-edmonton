// @ts-nocheck
import { Quaternion, Vector3 } from 'three/webgpu';
import { runner } from './moves.ts';

const shotList = ['slip', 'flip', 'roll', 'lift', 'shift', 'bar', 'rock', 'crouch', 'free', 'foot', 'weight', 'tuck'];
const makeNow = () => ({
  slip: 0,
  flip: 0,
  roll: 0,
  lift: 0,
  shift: 0,
  bar: 0,
  rock: 0,
  crouch: 0,
  free: 0,
  foot: 0,
  weight: 0,
  tuck: 0,
});
class Shot {
  now = makeNow();
  was = makeNow();
  keep() {
    for (const e of shotList) {
      this.was[e] = this.now[e];
    }
  }
  clear() {
    for (const e of shotList) {
      this.now[e] = this.was[e] = 0;
    }
  }
  at(e, t) {
    return this.was[e] + (this.now[e] - this.was[e]) * t;
  }
  ease(e, t, n, r) {
    this.now[e] += (t - this.now[e]) * (1 - Math.exp(-r / n));
  }
  tip(e, t, n) {
    const r = this.at('slip', n);
    const i = this.at('lift', n);
    const a = this.at('flip', n);
    const o = this.at('roll', n);
    const s = this.at('shift', n);
    if (s) {
      e.add(vector3.set(s, 0, 0).applyQuaternion(t));
    }
    if (o) {
      t.multiply(quaternion.setFromAxisAngle(vector3_4, o));
    }
    if (r) {
      t.multiply(quaternion.setFromAxisAngle(vector3_3, -r));
    }
    if (a) {
      doShot(e, t, runner.middle, 0, a);
    }
    if (i) {
      doShot(e, t, runner.wheel, i > 0 ? runner.rear : -runner.front, i);
    }
  }
}
export const shot = new Shot();
const vector3 = new Vector3();
const quaternion = new Quaternion();
const vector3_2 = new Vector3(1, 0, 0);
const vector3_3 = new Vector3(0, 1, 0);
const vector3_4 = new Vector3(0, 0, -1);
function doShot(e, t, middle, rear, i) {
  e.add(vector3.set(0, middle, rear).applyQuaternion(t));
  t.multiply(quaternion.setFromAxisAngle(vector3_2, i));
  e.sub(vector3.set(0, middle, rear).applyQuaternion(t));
}
