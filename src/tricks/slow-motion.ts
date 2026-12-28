// @ts-nocheck
import { userData } from './moves.ts';

export class SlowMotion {
  ctx;
  left = 0;
  rested = 0;
  rate = 1;
  off;
  constructor(ctx) {
    this.ctx = ctx;
    this.off = ctx.options.get('slow') === '0' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  ask(left) {
    if (this.off || this.rested > 0 || this.left > 0) {
      return false;
    }
    this.left = left;
    this.rested = userData.rest;
    return true;
  }
  frame(e) {
    const t = e / Math.max(0.05, this.rate);
    this.left -= t;
    if (this.left <= 0) {
      this.rested -= t;
    }
    const rate = this.left > 0 ? userData.rate : 1;
    if (this.rate !== rate) {
      this.rate += (rate - this.rate) * (1 - Math.exp(-t / (rate < 1 ? userData.into : userData.out)));
      if (Math.abs(this.rate - rate) < 0.01) {
        this.rate = rate;
      }
      this.ctx.clock.rate = this.rate;
    }
  }
  stop() {
    this.left = 0;
  }
}
