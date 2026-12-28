// @ts-nocheck
import { clamp, gainOf } from './maths.ts';
import { Voice } from './voice.ts';

const level = -13;
export class Sirens {
  units = [];
  ghost;
  wait;
  ac;
  bank;
  shots;
  random;
  constructor(ac, bank, to, shots, random, a) {
    this.ac = ac;
    this.bank = bank;
    this.shots = shots;
    this.random = random;
    for (let i = 0; i < 2; i++) {
      const voice = new Voice(ac, to, a);
      const gain = ac.createGain();
      gain.gain.value = 0;
      gain.connect(voice.input);
      voice.level = 0;
      voice.near = 7;
      voice.wake = 1.5;
      this.units.push({
        mover: null,
        voice,
        node: null,
        gain,
        tune: '',
        since: 0,
        hold: 0,
        looked: 9,
        seen: false,
      });
    }
    this.ghost = {
      voice: new Voice(ac, to, false),
      node: null,
      t: 0,
      long: 0,
      vx: 0,
      vz: 0,
      loud: 0,
    };
    this.ghost.voice.wake = 2.2;
    this.ghost.voice.near = 40;
    this.ghost.voice.hidden = 1;
    this.wait = 12 + 20 * random();
  }
  scan(list, t, n) {
    for (const unit of this.units) {
      unit.seen =
        unit.mover !== null && unit.mover.siren && Math.hypot(unit.mover.x - n.x, unit.mover.z - n.z) < 650 * 1.1;
    }
    for (let i = 0; i < t; i++) {
      const mover = list[i];
      if (!mover.siren || this.units.some((unit) => unit.mover === mover)) {
        continue;
      }
      const unit = this.units.find((unit) => !unit.seen);
      if (unit) {
        this.stop(unit);
        unit.mover = mover;
        unit.seen = true;
        unit.since = 0;
        unit.hold = 5;
        unit.looked = 9;
      }
    }
    for (const unit of this.units) {
      if (!unit.seen && unit.mover) {
        this.stop(unit);
      }
    }
  }
  stop(unit) {
    unit.mover = null;
    unit.tune = '';
    const node = unit.node;
    unit.node = null;
    unit.gain.gain.setTargetAtTime(0, this.ac.currentTime, 0.15);
    if (node) {
      node.stop(this.ac.currentTime + 0.9);
      node.onended = () => node.disconnect();
    }
  }
  tune(unit, tune) {
    if (unit.tune === tune && unit.node) {
      return;
    }
    const node = this.bank.round(tune, this.random);
    const currentTime = this.ac.currentTime;
    if (node) {
      unit.node?.stop(currentTime);
      unit.node?.disconnect();
      node.connect(unit.gain);
      unit.node = node;
      unit.tune = tune;
      unit.gain.gain.setTargetAtTime(gainOf(level - (this.bank.clip(tune)?.lufs ?? -26)), currentTime, 0.03);
    }
  }
  update(e, t, n, r) {
    for (const unit of this.units) {
      const mover = unit.mover;
      if (!mover) {
        continue;
      }
      const voice = unit.voice;
      const o = unit.since === 0;
      voice.x = mover.x;
      voice.y = mover.y + 2;
      voice.z = mover.z;
      unit.since += e;
      unit.hold -= e;
      unit.looked += e;
      if (unit.looked > 0.35) {
        unit.looked = 0;
        voice.peek(n, t);
      }
      voice.aim(t, Math.sin(mover.yaw) * mover.speed, -Math.cos(mover.yaw) * mover.speed, 1, o);
      unit.node?.playbackRate.setTargetAtTime(voice.shift, this.ac.currentTime, 0.06);
      this.bank.touch(unit.tune);
      if (unit.hold <= 0 || !unit.node) {
        const e = mover.speed < 6 || voice.away < 50;
        const random = this.random();
        this.tune(unit, e ? (random < 0.6 ? 'siren.yelp' : 'siren.fast') : random < 0.75 ? 'siren.wail' : 'siren.yelp');
        unit.hold = e ? 2.5 + 3 * random : 6 + 6 * random;
        if (e && random > 0.55 && voice.away < 160) {
          this.shots.play('siren.honk', mover.x, mover.y + 1.5, mover.z, {
            level: -13,
            near: 7,
            wake: 1.4,
            vx: Math.sin(mover.yaw) * mover.speed,
            vz: -Math.cos(mover.yaw) * mover.speed,
          });
        }
      }
    }
    this.far(e, t, r);
  }
  far(e, t, n) {
    const ghost = this.ghost;
    const voice = ghost.voice;
    if (ghost.node) {
      ghost.t += e;
      voice.x += ghost.vx * e;
      voice.z += ghost.vz * e;
      const a = Math.min(1, ghost.t / 6, (ghost.long - ghost.t) / 7);
      voice.level = level;
      voice.aim(t, ghost.vx, ghost.vz, ghost.loud * clamp(a));
      ghost.node.playbackRate.setTargetAtTime(voice.shift, this.ac.currentTime, 0.1);
      this.bank.touch('siren.wail');
      if (ghost.t >= ghost.long) {
        const node = ghost.node;
        ghost.node = null;
        node.stop();
        node.disconnect();
        voice.hush();
        this.wait = (45 + 90 * this.random()) / (0.6 + n);
      }
      return;
    }
    this.wait -= e;
    if (this.wait > 0 || this.units.some((unit) => unit.mover)) {
      return;
    }
    const node = this.bank.round(this.random() < 0.8 ? 'siren.wail' : 'siren.yelp', this.random);
    if (!node) {
      this.wait = 1;
      return;
    }
    const o = this.random() * Math.PI * 2;
    const s = 260 + 330 * this.random();
    const c = o + (this.random() < 0.5 ? 1 : -1) * (1.2 + 0.7 * this.random());
    voice.x = t.x + Math.sin(o) * s;
    voice.z = t.z - Math.cos(o) * s;
    voice.y = t.y - Math.min(t.height, 150);
    ghost.vx = Math.sin(c) * 13;
    ghost.vz = -Math.cos(c) * 13;
    ghost.t = 0;
    ghost.long = 18 + 16 * this.random();
    ghost.loud = gainOf(26) * (0.8 + 0.5 * this.random());
    ghost.node = node;
    node.connect(voice.input);
    voice.aim(t, 0, 0, 0, true);
  }
}
