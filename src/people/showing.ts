// @ts-nocheck
import { castTable } from './cast.ts';
import './dye.ts';
import { posesOf } from './poses.ts';

const showingNumber = 0.3;
const showingNumber2 = 0.03;
const showingNumber3 = 0.97;
const showingNumber4 = 1.9;
const showingOf = (second) => second.startsWith('walk.');
const ease = (share) => share * share * (3 - 2 * share);
const armsOf = (arms, arms2, now) => arms + Math.max(-now, Math.min(now, arms2 - arms));
const byKey = new WeakMap();
export class Showing {
  clip = '';
  second = '';
  other = 0;
  arms = 0;
  legs = 0;
  steps = 0;
  clock = 0;
  walked = 0;
  now = 0;
  reset(steps, clock) {
    this.clip = this.second = '';
    this.steps = steps;
    this.clock = clock;
  }
  share(e, t) {
    const ease2 = ease(this[t]);
    return (this.clip === e ? 1 - ease2 : 0) + (this.second === e ? ease2 : 0);
  }
  row(stage, second, n) {
    return stage.row(
      second,
      n ??
        (showingOf(second)
          ? this.steps + showingOf2(stage, second)
          : (this.now + this.clock) / stage.clip(second).seconds),
    );
  }
  swap(stage) {
    const clip = this.second;
    const clip2 = stage.clip(clip);
    if (!showingOf(clip)) {
      this.clock = ((this.other - clip2.row) / clip2.rows) * clip2.seconds - this.now;
    }
    this.second = this.clip;
    this.clip = clip;
    this.arms = 1 - this.arms;
    this.legs = 1 - this.legs;
  }
  show(actor, stage, actor2, now, walked, a) {
    const now2 = Math.max(0, now - this.now);
    const now3 = now2 / showingNumber;
    const row = actor.row;
    const clip = this.clip;
    const walked2 = walked - this.walked;
    const walked3 = walked2 < -2000 ? walked2 + 4096 : walked2;
    this.walked = walked;
    this.now = now;
    if (walked3 > 0 && walked3 < 5) {
      this.steps += Math.min(walked3 / a, now2 * showingNumber4);
    }
    if (!this.clip || now2 > 1) {
      this.clip = actor2.clip;
      this.second = actor2.second;
      this.arms = actor2.arms;
      this.legs = actor2.legs;
      this.other = Math.round(this.row(stage, actor2.second, actor2.at));
    }
    let { arms, legs } = actor2;
    for (let i = 0; i < 3 && this.clip !== actor2.clip; i++) {
      if ((this.arms > 0.5 && this.legs > 0.5) || (this.second === actor2.clip && this.arms + this.legs > 1)) {
        if (this.arms < showingNumber3 || this.legs < showingNumber3) {
          arms = legs = 1;
          break;
        }
        this.swap(stage);
      } else {
        if (this.arms > showingNumber2 || this.legs > showingNumber2) {
          arms = legs = 0;
          break;
        }
        this.other = Math.round(this.row(stage, this.clip));
        this.second = this.clip;
        this.clip = actor2.clip;
        this.arms = this.legs = 1;
      }
    }
    if (this.clip === actor2.clip && this.second !== actor2.second && (arms > 0 || legs > 0)) {
      if (this.arms > showingNumber2 || this.legs > showingNumber2) {
        arms = legs = 0;
      } else {
        this.second = actor2.second;
        this.other = Math.round(this.row(stage, actor2.second, actor2.at));
      }
    }
    this.arms = armsOf(this.arms, arms, now3);
    this.legs = armsOf(this.legs, legs, now3);
    if (showingOf(this.second)) {
      this.other = Math.round(this.row(stage, this.second));
    }
    actor.row = this.row(stage, this.clip, this.clip === actor2.clip ? actor2.once : undefined);
    actor.other = this.other;
    actor.arms = ease(this.arms);
    actor.legs = ease(this.legs);
    const clip2 = stage.clip(this.clip);
    const row2 = actor.row - row;
    const row3 = this.clip === clip ? (row2 < 0 ? row2 + clip2.rows : row2) : 0;
    actor.rate = Math.min(row3 <= 3 ? row3 : 0.2, actor.row - clip2.row);
  }
}
function showingOf2(stage, second) {
  let table = byKey.get(stage);
  if (!table) {
    byKey.set(stage, (table = new Map()));
  }
  let r = table.get(second);
  if (r === undefined) {
    const clip = stage.clip(second);
    const { poses } = stage;
    let o = Infinity;
    r = 0;
    for (let i = 0; i < clip.rows; i++) {
      const t =
        poses.data[posesOf(poses, 0, clip.row + i, castTable.FootL) + 6] -
        poses.data[posesOf(poses, 0, clip.row + i, castTable.FootR) + 6];
      if (t < o) {
        o = t;
        r = i / clip.rows;
      }
    }
    table.set(second, r);
  }
  return r;
}
