// @ts-nocheck
import { gainOf } from './maths.ts';
import { Voice } from './voice.ts';

const shotsNumber = -62;
export class Shots {
  seats = [];
  ac;
  bank;
  ears;
  world;
  constructor(ac, bank, to, ears, world, a, o) {
    this.ac = ac;
    this.bank = bank;
    this.ears = ears;
    this.world = world;
    for (let i = 0; i < a; i++) {
      this.seats.push({
        voice: new Voice(ac, to, o),
        until: 0,
        vx: 0,
        vz: 0,
        gain: 1,
        loud: 0,
        looked: 0,
        node: null,
        rate: 1,
        open: false,
        live: false,
      });
    }
  }
  play(e, x, y, z, i) {
    const name = this.bank.name(e);
    const ears = this.ears;
    const currentTime = this.ac.currentTime;
    const near = Math.max(i.near ?? 2, Math.hypot(x - ears.x, y - ears.y, z - ears.z));
    const level = i.level + 20 * Math.log10(10 / near);
    if (!this.bank.has(name) || (level < shotsNumber && !i.first)) {
      return false;
    }
    let seat = null;
    for (const seat2 of this.seats) {
      if (!seat2.live) {
        seat = seat2;
        break;
      }
      if (!seat || seat2.loud < seat.loud) {
        seat = seat2;
      }
    }
    if (!seat || (seat.live && !i.first && seat.loud > level - 6)) {
      return false;
    }
    const seat2 = seat;
    if (seat2.live) {
      seat2.node?.stop();
      seat2.node = null;
    }
    seat2.live = true;
    seat2.loud = i.first ? level + 30 : level;
    seat2.until = currentTime + 2;
    seat2.looked = 0;
    this.bank.soon(name, 0.6, (buffer) => {
      if (seat2.loud !== (i.first ? level + 30 : level)) {
        return;
      }
      const voice = seat2.voice;
      const clip = this.bank.clip(name);
      const bufferSource = this.ac.createBufferSource();
      const currentTime = this.ac.currentTime;
      voice.x = x;
      voice.y = y;
      voice.z = z;
      voice.level = i.level;
      voice.near = i.near ?? 2;
      voice.wake = i.wake ?? 1;
      if (i.hidden === undefined) {
        voice.peek(this.world(), ears);
        seat2.open = true;
      } else {
        voice.hidden = i.hidden;
        seat2.open = false;
      }
      seat2.vx = i.vx ?? 0;
      seat2.vz = i.vz ?? 0;
      seat2.gain = gainOf(-(clip?.lufs ?? -20));
      seat2.rate = i.rate ?? 1;
      voice.aim(ears, seat2.vx, seat2.vz, seat2.gain, true);
      bufferSource.buffer = buffer;
      bufferSource.playbackRate.value = seat2.rate * voice.shift;
      const duration = buffer.duration / seat2.rate;
      if (clip?.loop) {
        bufferSource.loop = true;
        bufferSource.loopStart = this.bank.slack;
        bufferSource.loopEnd = this.bank.slack + clip.s;
      }
      const for2 = i.for ?? duration;
      bufferSource.connect(voice.input);
      bufferSource.start(currentTime + (i.after ?? 0), clip?.loop ? this.bank.slack : 0);
      if (clip?.loop || for2 < duration) {
        bufferSource.stop(currentTime + (i.after ?? 0) + for2);
      }
      seat2.node = bufferSource;
      seat2.until = currentTime + (i.after ?? 0) + for2 + 0.15;
      bufferSource.onended = () => {
        bufferSource.disconnect();
        if (seat2.node === bufferSource) {
          seat2.node = null;
        }
      };
    });
    return true;
  }
  update(e) {
    const currentTime = this.ac.currentTime;
    for (const seat of this.seats) {
      if (!seat.live) {
        continue;
      }
      if (currentTime > seat.until) {
        seat.live = false;
        seat.loud = 0;
        seat.voice.hush(0.02);
        continue;
      }
      if (!seat.node) {
        continue;
      }
      const voice = seat.voice;
      voice.x += seat.vx * e;
      voice.z += seat.vz * e;
      seat.looked += e;
      if (seat.open && seat.looked > 0.3) {
        seat.looked = 0;
        voice.peek(this.world(), this.ears);
      }
      voice.aim(this.ears, seat.vx, seat.vz, seat.gain);
      seat.node.playbackRate.setTargetAtTime(seat.rate * voice.shift, currentTime, 0.08);
    }
  }
  get busy() {
    let e = 0;
    for (const seat of this.seats) {
      if (seat.live) {
        e++;
      }
    }
    return e;
  }
}
