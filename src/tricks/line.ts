// @ts-nocheck
import { pass2 } from './moves.ts';

const lineNumber = 24;
export class Line {
  ctx;
  moves = [];
  length = 0;
  different = 0;
  told = 0;
  last = null;
  ended = 0;
  finished = 0;
  left = 0;
  kinds = new Set();
  constructor(ctx) {
    this.ctx = ctx;
    for (let i = 0; i < lineNumber; i++) {
      this.moves.push({
        trick: 'hop',
        amount: 0,
        how: '',
      });
    }
  }
  get flow() {
    return Math.min(1, Math.max(0, this.different - 1) / (pass2.full - 1));
  }
  add(trick, amount, how) {
    const trick2 = trick + how;
    const i = this.length > 0 && this.moves[this.length - 1].trick === trick && this.moves[this.length - 1].how === how;
    if (!(i && trick === 'hop')) {
      this.left = pass2.gap;
    }
    if (i || this.length === lineNumber) {
      this.length--;
    }
    const last = this.moves[this.length++];
    last.trick = trick;
    last.amount = amount;
    last.how = how;
    this.kinds.add(trick2);
    this.different = this.kinds.size;
    this.last = last;
    this.told++;
  }
  step(e, t) {
    if (this.length && !t) {
      this.left -= e;
      if (!(this.left > 0)) {
        if (this.different >= pass2.least) {
          this.finished = this.different;
          this.ended++;
          this.ctx.bus.send('trick', {
            trick: 'line',
            phase: 'end',
            amount: this.different,
            clean: true,
          });
        }
        this.clear();
      }
    }
  }
  drop() {
    if (this.different >= pass2.least) {
      this.ctx.bus.send('trick', {
        trick: 'line',
        phase: 'end',
        amount: this.different,
        clean: false,
      });
    }
    this.clear();
  }
  clear() {
    this.length = 0;
    this.different = 0;
    this.left = 0;
    this.kinds.clear();
  }
}
