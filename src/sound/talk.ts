// @ts-nocheck
import { gainOf } from './maths.ts';

const talkNumber = 9;
const talkNumber2 = 2.2;
const talkNumber3 = 0.0006;
export class Talk {
  out;
  sides = [];
  level = 0;
  name;
  ac;
  bank;
  random;
  constructor(ac, bank, name, dry, random, a = 0.85) {
    this.ac = ac;
    this.bank = bank;
    this.name = name;
    this.random = random;
    this.out = ac.createGain();
    this.out.gain.value = 0;
    this.out.connect(dry);
    for (const value of [-a, a]) {
      const stereoPanner = ac.createStereoPanner();
      stereoPanner.pan.value = value;
      stereoPanner.connect(this.out);
      this.sides.push({
        pan: stereoPanner,
        next: 0,
        from: -1,
      });
    }
  }
  set(e, t = 1.2) {
    const clip = this.bank.clip(this.name);
    const level = e < -70 || !clip ? 0 : gainOf(e - clip.lufs);
    if (!(level > 0 && !this.bank.ready(this.name))) {
      if (Math.abs(level - this.level) > 0.02 * Math.max(level, this.level) || (level === 0 && this.level !== 0)) {
        this.level = level;
        this.out.gain.setTargetAtTime(level, this.ac.currentTime, t);
      }
      if (level > talkNumber3) {
        this.run();
      }
    }
  }
  run() {
    const currentTime = this.ac.currentTime;
    const buffer = this.bank.get(this.name);
    if (!buffer) {
      return;
    }
    const duration = Math.min(talkNumber, buffer.duration * 0.6);
    for (let i = 0; i < 2; i++) {
      const side = this.sides[i];
      const side2 = this.sides[1 - i];
      if (side.next > currentTime + 0.5) {
        continue;
      }
      const o = side.next < currentTime;
      const currentTime2 = o ? currentTime + 0.02 : side.next;
      const duration2 = duration * (0.75 + 0.5 * this.random());
      const l = Math.max(0, buffer.duration - duration2 - 0.1);
      let from = 0;
      for (
        let i = 0;
        i < 6 &&
        ((from = this.random() * l), !(Math.abs(from - side.from) > l * 0.2 && Math.abs(from - side2.from) > l * 0.15));
        i++
      ) {}
      side.from = from;
      const bufferSource = this.ac.createBufferSource();
      const gain = this.ac.createGain();
      const value = 0.97 + 0.06 * this.random();
      bufferSource.buffer = buffer;
      bufferSource.playbackRate.value = value;
      const m = o ? 0.4 : Math.min(talkNumber2, duration2 / 3);
      const currentTime3 = currentTime2 + duration2 / value;
      doTalk(gain.gain, currentTime2, m, true);
      doTalk(
        gain.gain,
        currentTime3 - Math.min(talkNumber2, duration2 / 3),
        Math.min(talkNumber2, duration2 / 3),
        false,
      );
      bufferSource.connect(gain).connect(side.pan);
      bufferSource.start(currentTime2, from, duration2);
      bufferSource.onended = () => {
        bufferSource.disconnect();
        gain.disconnect();
      };
      side.next = currentTime3 - Math.min(talkNumber2, duration2 / 3);
    }
  }
}
const from = Float32Array.from(
  {
    length: 33,
  },
  (e, t) => Math.sin(((t / 32) * Math.PI) / 2),
);
const from2 = from.slice().reverse();
function doTalk(gain, currentTime, n, r) {
  gain.setValueCurveAtTime(r ? from : from2, currentTime, n);
}
