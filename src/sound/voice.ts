// @ts-nocheck
import { clamp, gainOf } from './maths.ts';

export class Voice {
  input;
  air;
  pan;
  send;
  ac;
  x = 0;
  y = 0;
  z = 0;
  level = 0;
  near = 2;
  wake = 1;
  hidden = 0;
  away = 0;
  shift = 1;
  was = 0;
  constructor(ac, to, n) {
    this.ac = ac;
    this.input = ac.createGain();
    this.input.gain.value = 0;
    this.air = ac.createBiquadFilter();
    this.air.type = 'lowpass';
    this.air.Q.value = 0.4;
    this.air.frequency.value = 16000;
    this.pan = ac.createPanner();
    this.pan.panningModel = n ? 'HRTF' : 'equalpower';
    this.pan.rolloffFactor = 0;
    this.send = ac.createGain();
    this.send.gain.value = 0;
    this.input.connect(this.air).connect(this.pan).connect(to.dry);
    this.air.connect(this.send).connect(to.echo);
  }
  peek(out, t) {
    const distance = Math.hypot(this.x - t.x, this.z - t.z);
    if (distance < 6) {
      this.hidden = 0;
      return;
    }
    const r = Math.max(this.y, t.y) + 0.8;
    this.hidden = +(out.sweep(t.x, t.z, this.x, this.z, r) < 1 - 1.5 / distance);
  }
  aim(seat, t, n, r, i = false) {
    const currentTime = this.ac.currentTime;
    const x = this.x - seat.x;
    const y = this.y - seat.y;
    const z = this.z - seat.z;
    const away = Math.max(0.3, Math.hypot(x, y, z));
    const u = i ? 0 : 0.06;
    this.away = away;
    const d = ((seat.vx - t) * x + (seat.vz - n) * z) / away;
    this.shift = clamp((343 + clamp(d, -40, 40)) / 343, 0.85, 1.15);
    this.was += (this.hidden - this.was) * (i ? 1 : 0.12);
    const f = (10 / Math.max(away, this.near)) * (1 - 0.55 * this.was) * r * gainOf(this.level);
    const clamp2 = clamp((19000 / (1 + away / 55)) * (1 - 0.82 * this.was), 260, 19000);
    const cos = Math.cos(seat.yaw);
    const sin = Math.sin(seat.yaw);
    const g = (x * cos + z * sin) / away;
    const _ = (x * sin - z * cos) / away;
    const clamp3 = clamp(away / 2.5, 0.35, 1);
    const pan = this.pan;
    if (i) {
      this.input.gain.cancelScheduledValues(currentTime);
      this.input.gain.setValueAtTime(f, currentTime);
      this.air.frequency.setValueAtTime(clamp2, currentTime);
      this.send.gain.setValueAtTime(this.echoes(seat, away), currentTime);
    } else {
      this.input.gain.setTargetAtTime(f, currentTime, u);
      this.air.frequency.setTargetAtTime(clamp2, currentTime, 0.1);
      this.send.gain.setTargetAtTime(this.echoes(seat, away), currentTime, 0.2);
    }
    pan.positionX.value = g * clamp3;
    pan.positionY.value = y / away;
    pan.positionZ.value = -_ - (1 - clamp3) * 0.5;
  }
  echoes(ears, t) {
    return (
      this.wake *
      clamp(0.1 + t / 90, 0.1, 1.1) *
      (0.25 + 0.75 * Math.max(ears.walls, ears.under)) *
      (1 + 0.8 * this.was)
    );
  }
  hush(e = 0.08) {
    this.input.gain.setTargetAtTime(0, this.ac.currentTime, e);
  }
  drop() {
    this.pan.disconnect();
    this.send.disconnect();
  }
}
