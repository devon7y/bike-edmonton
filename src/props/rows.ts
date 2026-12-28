// @ts-nocheck
export enum SignalPhase {
  Cars = 0,
  Walk = 1,
  Across = 2,
}
export class Rows {
  list = [];
  add(e, t, n, r, i, a, o) {
    this.list.push(e, t, n, r, i, a, o);
  }
  done() {
    return this.list.length ? new Float64Array(this.list) : null;
  }
}
