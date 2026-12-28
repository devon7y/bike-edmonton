// @ts-nocheck
const thumbsNumber = 60;
const thumbsNumber2 = 0.09;
const thumbsNumber3 = 1.12;
const thumbsNumber4 = 24;
const thumbsNumber5 = 54;
const thumbsNumber6 = 46;
const thumbsNumber7 = 26;
const thumbsNumber8 = 90;
const thumbsNumber9 = 120;
const thumbsNumber10 = 280;
const thumbsNumber11 = 190;
const thumbsNumber12 = 10;
const thumbsNumber13 = 650;
const thumbsNumber14 = 20;
const thumbsNumber15 = 90;
const thumbsNumber16 = 230;
const thumbsNumber17 = 30;
const thumbsNumber18 = 0.2;
const clamp = (value, low, high) => (value < low ? low : value > high ? high : value);
export class Driver {
  out;
  tapped;
  midX = 0;
  midY = 0;
  first = null;
  second = null;
  does = 'waits';
  hopFrom = -1;
  hopUntil = 0;
  flicked = false;
  pushUntil = 0;
  time = 0;
  wayY = new Float64Array(16);
  wayX = new Float64Array(16);
  wayT = new Float64Array(16).fill(-1000000000);
  way = 0;
  flew = false;
  airX = 0;
  airY = 0;
  foot = false;
  air = false;
  constructor(out, tapped) {
    this.out = out;
    this.tapped = tapped;
  }
  get riding() {
    return this.first !== null;
  }
  get x() {
    return this.first?.x ?? 0;
  }
  down(id, fromX, fromY, at) {
    const second = {
      id,
      x: fromX,
      y: fromY,
      fromX,
      fromY,
      at,
      farthest: 0,
    };
    if (this.first) {
      if (!this.second) {
        this.second = second;
        this.does = 'waits';
      }
    } else {
      this.lead(second, at);
    }
    this.tell(at);
  }
  move(e, x, y, r) {
    const first = this.first?.id === e ? this.first : this.second?.id === e ? this.second : null;
    if (!first) {
      return;
    }
    const x2 = x - first.x;
    const y2 = y - first.y;
    first.x = x;
    first.y = y;
    first.farthest = Math.max(first.farthest, Math.hypot(x - first.fromX, y - first.fromY));
    if (first === this.first) {
      this.slid(first, r);
    } else {
      this.aside(first, x2, y2);
    }
    this.tell(r);
  }
  up(e, t, n = false) {
    const { first, second } = this;
    const first2 = first?.id === e ? first : second?.id === e ? second : null;
    if (!first2) {
      return;
    }
    const o = !n && t - first2.at < thumbsNumber11 && first2.farthest < thumbsNumber12;
    if (first2 === second) {
      if (this.does === 'up' && !n && t - first2.at < 290) {
        this.hop(t);
      }
      this.second = null;
    } else {
      this.first = null;
      this.flicked = false;
      if (o) {
        this.pushUntil = t + thumbsNumber13;
      }
      if (second) {
        this.second = null;
        this.lead(
          {
            ...second,
            fromX: second.x,
            fromY: second.y,
          },
          t,
        );
      }
    }
    if (o && !this.foot) {
      this.tapped();
    }
    this.tell(t);
  }
  clear() {
    if (!this.first && !this.second && this.hopFrom < 0 && !this.pushUntil) {
      return;
    }
    this.first = this.second = null;
    this.hopFrom = -1;
    this.pushUntil = 0;
    const out = this.out;
    out.steer = out.pedal = out.brake = 0;
    out.hop = out.skid = out.lift = out.sprint = out.looking = false;
  }
  now(time, rider) {
    const n = Math.min(100, Math.max(0, time - this.time)) / 1000;
    const first = this.first;
    this.time = time;
    if (rider.onFoot !== this.foot) {
      this.foot = rider.onFoot;
      if (first) {
        this.middle(first);
      }
    }
    if (rider.airborne !== this.air) {
      this.air = rider.airborne;
      if (first && rider.airborne) {
        this.airX = first.x;
        this.airY = first.y;
        this.flew = false;
      }
      if (first && !rider.airborne && this.flew) {
        this.middle(first);
      }
    }
    this.lands = rider.left;
    if (first && !this.foot && !this.air) {
      const x = first.x - this.midX;
      if (Math.abs(x) < thumbsNumber * 0.26) {
        this.midX += x * (1 - Math.exp(-n / 0.55));
      }
    }
    this.tell(time);
  }
  lands = 0;
  middle(e) {
    this.midX = e.x;
    this.midY = e.y;
    this.wayT.fill(-1000000000);
  }
  lead(first, t) {
    this.first = first;
    this.flicked = false;
    this.middle(first);
    if (this.air) {
      this.airX = first.x;
      this.airY = first.y;
      this.flew = false;
    }
    this.note(first, t);
  }
  note(e, t) {
    const way = (this.way = (this.way + 1) & 15);
    this.wayX[way] = e.x;
    this.wayY[way] = e.y;
    this.wayT[way] = t;
  }
  slid(e, t) {
    this.note(e, t);
    if (this.foot) {
      this.comeAlong(e, 1);
      return;
    }
    let n = 0;
    let r = 0;
    let i = 0;
    for (let i2 = 0; i2 < 16; i2++) {
      if (t - this.wayT[i2] <= thumbsNumber8) {
        if (this.wayY[i2] - e.y > n) {
          n = this.wayY[i2] - e.y;
          r = Math.abs(this.wayX[i2] - e.x);
        }
        i = Math.max(i, e.y - this.wayY[i2]);
      }
    }
    if (n > thumbsNumber7 && n > r * 1.3) {
      if (!this.flicked && !this.air) {
        this.flicked = true;
        this.hop(t);
      }
    } else if (n < 5 && this.flicked) {
      this.flicked = false;
      this.midY = e.y;
      this.wayT.fill(-1000000000);
    }
    if (i > thumbsNumber7) {
      this.midY = Math.min(this.midY, e.y - i);
    }
    this.comeAlong(e, thumbsNumber3);
    if (this.midY - e.y > 56) {
      this.midY = e.y + thumbsNumber6 + 10;
    }
    if (e.y - this.midY > 92) {
      this.midY = e.y - thumbsNumber4 - thumbsNumber5 - 14;
    }
  }
  comeAlong(e, t) {
    const n = thumbsNumber * t;
    const x = e.x - this.midX;
    if (Math.abs(x) > n) {
      this.midX = e.x - Math.sign(x) * n;
    }
  }
  aside(first, x, y) {
    const x2 = first.x - first.fromX;
    const y2 = first.y - first.fromY;
    if (this.does === 'waits' || this.does === 'holds') {
      if (Math.abs(x2) > thumbsNumber14 && Math.abs(x2) > Math.abs(y2) * 1.2) {
        this.does = 'looks';
        x = x2;
        y = y2;
      } else if (!this.foot && y2 < -20) {
        this.does = 'up';
      } else if (!this.foot && y2 > thumbsNumber14) {
        this.does = 'down';
      } else if (this.foot && Math.abs(y2) > thumbsNumber14) {
        this.does = 'looks';
      }
    }
    if (this.does === 'looks') {
      this.out.lookX += x;
      this.out.lookY += y;
    }
  }
  hop(hopFrom) {
    if (!this.foot) {
      this.hopFrom = hopFrom;
      this.hopUntil = hopFrom + thumbsNumber9;
    }
  }
  tell(e) {
    const out = this.out;
    const first = this.first;
    const second = this.second;
    const i = first ? (first.x - this.midX) / thumbsNumber : 0;
    const a = Math.min(1, Math.max(0, Math.abs(i) - thumbsNumber2) / 0.91);
    out.steer = Math.sign(i) * a * (0.42 + 0.58 * a);
    const o = first ? first.y - this.midY : 0;
    out.skid = out.sprint = out.lift = false;
    out.looking = this.does === 'looks' && second !== null;
    if (this.foot) {
      out.pedal = clamp((-o - 8) / 34, 0, 1);
      out.brake = clamp((o - 8) / 34, 0, 1);
      out.hop = false;
    } else {
      out.brake = o > thumbsNumber4 ? clamp(0.3 + (0.7 * (o - thumbsNumber4)) / thumbsNumber5, 0, 1) : 0;
      out.pedal = out.brake ? 0 : first || e < this.pushUntil ? 1 : 0;
      out.sprint = first !== null && !this.flicked && o < -46;
      if (second) {
        if (this.does === 'waits' && e - second.at > thumbsNumber15 && second.farthest < thumbsNumber14) {
          this.does = 'holds';
        }
        if (this.does === 'holds') {
          out.brake = 1;
          out.pedal = 0;
        } else if (this.does === 'up') {
          out.lift = e - second.at > thumbsNumber16;
        } else if (this.does === 'down') {
          out.skid = true;
        }
      }
      if (this.hopFrom >= 0) {
        if (this.flicked && e - this.hopFrom < thumbsNumber10) {
          this.hopUntil = Math.max(this.hopUntil, e + 1);
        }
        if (e >= this.hopUntil) {
          this.hopFrom = -1;
        }
      }
      out.hop = this.hopFrom >= 0;
      if (this.air && first) {
        const x = first.x - this.airX;
        const y = first.y - this.airY;
        out.steer = 0;
        out.brake = 0;
        if (Math.abs(x) > thumbsNumber17 && Math.abs(x) > Math.abs(y)) {
          this.flew = true;
          out.steer = Math.sign(x);
          out.skid = this.lands > thumbsNumber18;
          if (!out.skid) {
            out.steer = 0;
          }
        } else if (y > thumbsNumber17) {
          this.flew = true;
          out.brake = 1;
          out.pedal = 0;
          out.skid = true;
        } else if (Math.abs(x) > 8) {
          out.steer = clamp(x / thumbsNumber, -0.24, 0.24);
        }
      }
    }
  }
}
