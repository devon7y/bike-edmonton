// @ts-nocheck
import { wheel } from '../bike/parts.ts';
import { groundsNumber, help } from './grounds.ts';
import { clamp, easeShare } from '../core/maths.ts';

const wheelList = [0, 0.1, 0.18, 0.25, 0.3];
const wheelValue = wheelList.map((e) => wheel - Math.sqrt(wheel * wheel - e * e));
const wheelNumber = 1.1;
const wheelNumber2 = 0.5;
const wheelTable = {
  y: 0,
  surface: '',
  kind: 'road',
  nx: 0,
  ny: 1,
  nz: 0,
};
export class Front {
  world;
  y = 0;
  rise = 0;
  lift = 0;
  clear = 0;
  under = {
    y: 0,
    surface: 'ground.asphalt',
    kind: 'road',
    nx: 0,
    ny: 1,
    nz: 0,
  };
  shut = 0;
  high = 0;
  constructor(world) {
    this.world = world;
  }
  rest(e, t, n, r) {
    const { world } = this;
    const y = this.y + help.climb;
    world.footing(e, t, this.y, this.under);
    let y2 = this.under.y;
    this.shut = 0;
    this.high = y2 > y ? y2 : 0;
    for (let i = 1; i < wheelList.length; i++) {
      for (let shut = 1; shut >= -1; shut -= 2) {
        const y = world.footing(e + n * wheelList[i] * shut, t + r * wheelList[i] * shut, this.y, wheelTable).y;
        const climb = wheelTable.kind === 'road' || wheelTable.kind === 'bike' ? wheelNumber2 : help.climb;
        if (y > this.y + climb && y > this.under.y + climb) {
          this.shut = shut;
        } else if (y - wheelValue[i] > y2) {
          y2 = y - wheelValue[i];
        }
      }
    }
    return y2;
  }
  stand(thing, x, z, y = 0, yaw = -1) {
    this.y = z;
    this.rise = this.lift = this.clear = 0;
    this.y = this.rest(thing, x, y, yaw);
    this.high = 0;
  }
  roll(e, t, n, r, i, a) {
    const rest = this.rest(e, t, n, r);
    const s = Math.abs(i);
    const y = this.y + (this.rise - groundsNumber * a) * a;
    if (y > rest + 0.002 && this.y >= rest) {
      this.rise -= groundsNumber * a;
      this.y = y;
      this.clear = y - rest;
      this.lift *= 1 - easeShare(0.5, a);
      return 0;
    }
    const l = Math.max(0, -this.rise + this.lift);
    const y2 = this.y;
    this.y += (rest - this.y) * easeShare(this.high ? 0.12 : 1 / (34 + 9 * s), a);
    if (this.y < rest - 0.14) {
      this.y = rest - 0.14;
    }
    const d = clamp((this.y - y2) / a, -9, 9);
    this.lift += (d - this.lift) * (1 - Math.exp((-s * a) / wheelNumber));
    if (s < 0.3) {
      this.lift *= 1 - easeShare(0.1, a);
    }
    this.rise = Math.min(this.lift, 7);
    this.clear = 0;
    return l;
  }
  carried(y, rise, n, r) {
    this.y = y;
    this.rise = rise;
    this.lift = rise > 0 ? rise : 0;
    this.world.footing(n, r, y, this.under);
    this.clear = Math.max(0, y - this.under.y);
    this.shut = 0;
  }
}
