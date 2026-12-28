// @ts-nocheck
import { clamp, gainOf } from './maths.ts';
import { Voice } from './voice.ts';

const car = {
  idle: 'car.idle',
  drive: 'car.drive',
  still: -49,
  pull: -41,
  roll: -33,
  pitch: 1,
  heavy: false,
};
const van = {
  idle: 'truck.idle',
  drive: 'car.drive',
  still: -45,
  pull: -37,
  roll: -32,
  pitch: 0.86,
  heavy: false,
};
const truck = {
  idle: 'truck.idle',
  drive: 'bus.drive',
  still: -39,
  pull: -31,
  roll: -30,
  pitch: 0.92,
  heavy: true,
};
const bus = {
  idle: 'bus.idle',
  drive: 'bus.drive',
  still: -38,
  pull: -31,
  roll: -30,
  pitch: 1.05,
  heavy: true,
};
const trafficTable = {
  car,
  taxi: {
    ...car,
    still: -48,
    pull: -40,
  },
  van,
  truck,
  bus,
  emergency: truck,
};
const trafficText = 'horse';
export class Traffic {
  slots = [];
  held = new Set();
  ac;
  bank;
  shots;
  random;
  quiet = 0;
  constructor(ac, bank, to, shots, random, a, o) {
    this.ac = ac;
    this.bank = bank;
    this.shots = shots;
    this.random = random;
    for (let i = 0; i < a; i++) {
      const voice = new Voice(ac, to, o);
      const fn = () => {
        const gain = ac.createGain();
        gain.gain.value = 0;
        gain.connect(voice.input);
        return {
          node: null,
          gain,
          name: '',
        };
      };
      voice.wake = 0.5;
      voice.near = 2.2;
      this.slots.push({
        mover: null,
        voice,
        make: car,
        idle: fn(),
        drive: fn(),
        roll: fn(),
        was: 0,
        force: 0,
        stood: 0,
        rolled: 0,
        looked: 0,
        age: 0,
        next: 0,
      });
    }
  }
  worth(mover, t) {
    const make = trafficTable[mover.kind];
    return mover.kind !== trafficText && (!make || (!mover.engine && mover.speed < 0.5))
      ? 0
      : ((make?.heavy ? 2.4 : 1) * (1 + 0.25 * Math.min(12, Math.abs(mover.speed)))) /
          Math.max(3, Math.hypot(mover.x - t.x, mover.z - t.z));
  }
  choose(e, t, n) {
    for (const slot of this.slots) {
      if (
        slot.mover &&
        (Math.hypot(slot.mover.x - n.x, slot.mover.z - n.z) > 90 ||
          this.worth(slot.mover, n) <= 0 ||
          !e.includes(slot.mover))
      ) {
        this.free(slot);
      }
    }
    for (let i = 0; i < t; i++) {
      const t = e[i];
      const worth = this.held.has(t) ? 0 : this.worth(t, n);
      if (worth <= 0) {
        continue;
      }
      let slot = null;
      let worth2 = worth;
      for (const slot2 of this.slots) {
        if (!slot2.mover) {
          slot = slot2;
          break;
        }
        const worth = this.worth(slot2.mover, n) * 1.5;
        if (worth < worth2) {
          worth2 = worth;
          slot = slot2;
        }
      }
      if (slot) {
        if (slot.mover) {
          this.free(slot);
        }
        this.take(slot, t);
      }
    }
  }
  take(slot, mover) {
    slot.mover = mover;
    slot.make = trafficTable[mover.kind] ?? car;
    slot.was = mover.speed;
    slot.force = 0;
    slot.stood = 0;
    slot.looked = 9;
    slot.age = 0;
    slot.next = 3 + 12 * this.random();
    this.held.add(mover);
  }
  free(e) {
    if (e.mover) {
      this.held.delete(e.mover);
    }
    e.mover = null;
    e.voice.hush(0.12);
    for (const t of [e.idle, e.drive, e.roll]) {
      const node = t.node;
      if (node) {
        node.stop(this.ac.currentTime + 0.5);
        node.onended = () => node.disconnect();
        t.node = null;
        t.name = '';
        t.gain.gain.setTargetAtTime(0, this.ac.currentTime, 0.1);
      }
    }
  }
  layer(e, name, n, r) {
    if (e.name !== name || !e.node) {
      if (
        n < -66 ||
        (e.node?.stop(), e.node?.disconnect(), (e.node = this.bank.round(name, this.random)), (e.name = name), !e.node)
      ) {
        return;
      }
      e.node.connect(e.gain);
    }
    const currentTime = this.ac.currentTime;
    const lufs = this.bank.clip(name)?.lufs ?? -26;
    this.bank.touch(name);
    e.gain.gain.setTargetAtTime(gainOf(n - lufs), currentTime, 0.08);
    e.node.playbackRate.setTargetAtTime(r, currentTime, 0.1);
  }
  update(e, ears, n) {
    this.quiet -= e;
    for (const slot of this.slots) {
      const mover = slot.mover;
      if (!mover) {
        continue;
      }
      const voice = slot.voice;
      const make = slot.make;
      const was = Math.abs(mover.speed);
      slot.force += ((was - slot.was) / e - slot.force) * Math.min(1, e * 4);
      slot.was = was;
      voice.x = mover.x;
      voice.y = mover.y + 0.7;
      voice.z = mover.z;
      slot.looked += e;
      slot.age += e;
      if (slot.looked > 0.4) {
        slot.looked = 0;
        voice.peek(n, ears);
      }
      voice.aim(ears, Math.sin(mover.yaw) * mover.speed, -Math.cos(mover.yaw) * mover.speed, 1, slot.age <= e * 1.5);
      const shift = voice.shift;
      if (mover.kind === trafficText) {
        this.layer(slot.roll, 'hooves', was > 0.3 ? -34 : -90, clamp(was / 2.6, 0.7, 1.7) * shift);
        continue;
      }
      const clamp2 = clamp(0.25 + slot.force * 0.5, 0.1, 1);
      const engine = mover.engine || was > 0.5;
      const d = make.heavy ? 4.2 : 5.5;
      const f = 0.72 + 0.5 * ((was % d) / d) * clamp(was / d, 0.3, 1) + 0.05 * Math.min(4, was / d);
      this.layer(
        slot.idle,
        make.idle,
        engine ? make.still - 14 * clamp(was / 4) : -90,
        make.pitch * (1 + 0.12 * clamp(was / 4)) * shift,
      );
      this.layer(
        slot.drive,
        make.drive,
        was > 0.4 ? make.pull + 9 * Math.log10(0.15 + clamp2) + 5 * clamp(was / 8) - 3 : -90,
        make.pitch * f * shift,
      );
      this.layer(
        slot.roll,
        ears.wet > 0.4 ? 'tyres.wet' : 'tyres',
        was > 0.4 ? make.roll + 27 * Math.log10(Math.max(0.1, was / 10)) + (ears.wet > 0.4 ? 3 : 0) : -90,
        clamp(0.72 + was / 40, 0.7, 1.2) * shift,
      );
      this.events(slot, mover, was, e);
    }
  }
  events(e, t, n, r) {
    const y = t.y + 0.6;
    const away = e.voice.away;
    if (n < 0.25) {
      if (e.stood === 0 && e.age > 1) {
        if (e.make.heavy) {
          this.shots.play('airbrake', t.x, y, t.z, {
            level: -27,
            rate: 0.92 + 0.16 * this.random(),
          });
        } else if (this.random() < 0.16) {
          this.shots.play('car.squeal', t.x, y, t.z, {
            level: -37,
            rate: 0.9 + 0.2 * this.random(),
          });
        }
      }
      const stood = e.stood;
      e.stood += r;
      if (t.kind === 'bus' && stood < 1.6 && e.stood >= 1.6 && away < 45) {
        this.shots.play(
          this.random() < 0.5 ? 'bus.kneel' : 'bus.door',
          t.x + Math.cos(t.yaw) * 1.2,
          y,
          t.z + Math.sin(t.yaw) * 1.2,
          {
            level: -31,
          },
        );
      }
      if (t.kind === 'taxi' && stood < 2 && e.stood >= 2 && away < 30 && this.random() < 0.2) {
        this.shots.play('car.door', t.x, y, t.z, {
          level: -32,
        });
      }
      return;
    }
    e.stood = 0;
    e.next -= (r * n) / 8;
    if (e.next > 0 || n < 3.5 || ((e.next = 14 + 40 * this.random()), away > 40 || this.quiet > 0)) {
      return;
    }
    this.quiet = 5;
    const o = this.random() < 0.4;
    const s = Math.floor(this.random() * 3);
    this.shots.play((o ? 'plate.' : 'manhole.') + s, t.x, t.y, t.z, {
      level: o ? -27 : -31,
      rate: (e.make.heavy ? 0.85 : 1) * (0.94 + 0.12 * this.random()),
    });
  }
  get voices() {
    return this.held.size;
  }
}
