// @ts-nocheck
import { STEP } from '../core/lift.ts';
import { movesTable6, shot5 } from './moves.ts';

const promise = new Set(['car', 'taxi', 'van', 'truck', 'bus', 'emergency', 'cyclist']);
const knocksTable = {
  car: 0.55,
  taxi: 0.55,
  van: 0.85,
  truck: 1,
  bus: 1,
  emergency: 0.9,
};
const knocksNumber = 0.33;
export class Knocks {
  ctx;
  moves;
  near = [];
  passes = Array.from(
    {
      length: 8,
    },
    () => ({
      mover: null,
      least: 9,
      speed: 0,
      hit: false,
      over: 0,
    }),
  );
  behind = 0;
  drafting = false;
  close = 0;
  constructor(ctx, moves) {
    this.ctx = ctx;
    this.moves = moves;
    ctx.bus.on('bump', ({ mover }) => {
      if (mover) {
        for (const pass of this.passes) {
          if (pass.mover === mover) {
            pass.hit = true;
          }
        }
      }
    });
  }
  step() {
    const { rider, movers } = this.ctx;
    const n = STEP;
    const r = rider.state === 'riding';
    const sin = Math.sin(rider.yaw);
    const cos = Math.cos(rider.yaw);
    const x = rider.at.x;
    const z = rider.at.z;
    for (const pass of this.passes) {
      if ((pass.over -= n) <= 0) {
        pass.mover = null;
      }
    }
    let c = 0;
    const l = r ? movers.near(x, z, 16, this.near) : 0;
    for (let i = 0; i < l; i++) {
      const near = this.near[i];
      if (!promise.has(near.kind) || Math.abs(near.y - rider.at.y) > 2.5) {
        continue;
      }
      const x2 = near.x - x;
      const z2 = near.z - z;
      const sin2 = Math.sin(near.yaw);
      const cos2 = -Math.cos(near.yaw);
      const f = -(x2 * sin2 + z2 * cos2);
      const p = -(z2 * sin2 - x2 * cos2);
      const distance =
        Math.hypot(Math.max(0, Math.abs(f) - near.halfLength), Math.max(0, Math.abs(p) - near.halfWidth)) -
        knocksNumber;
      const distance2 = Math.hypot(rider.velocity.x - sin2 * near.speed, rider.velocity.z - cos2 * near.speed);
      if (distance < movesTable6.clear + 0.4) {
        this.pass(near, distance, distance2);
      }
      const g = knocksTable[near.kind];
      if (g === undefined || rider.speed < shot5.speed || near.speed < shot5.speed * 0.8) {
        continue;
      }
      const _ = x2 * sin - z2 * cos - near.halfLength;
      const v = Math.abs(z2 * sin + x2 * cos);
      if (!(
        _ < shot5.from ||
        _ > shot5.to ||
        v > shot5.aside ||
        Math.cos(near.yaw - rider.yaw) < Math.cos(shot5.angle)
      )) {
        c = Math.max(c, g * (1 - ((_ - shot5.from) / (shot5.to - shot5.from)) * 0.5));
      }
    }
    this.draft(c, n);
  }
  pass(mover, least, speed) {
    let pass = this.passes.find((pass) => pass.mover === mover);
    if (!pass) {
      if (least > movesTable6.near || ((pass = this.passes.find((pass) => pass.over <= 0)), !pass)) {
        return;
      }
      pass.mover = mover;
      pass.least = 9;
      pass.speed = 0;
      pass.hit = false;
      pass.over = movesTable6.again;
    }
    if (!(pass.least < 0)) {
      if (least < pass.least) {
        pass.least = least;
        pass.speed = speed;
        pass.over = movesTable6.again;
      } else if (least > pass.least + 0.45 || least > movesTable6.clear) {
        if (!pass.hit && pass.least > 0.02 && pass.least < movesTable6.near && pass.speed > movesTable6.speed) {
          this.ctx.bus.send('trick', {
            trick: 'nearmiss',
            phase: 'end',
            amount: pass.least,
            clean: true,
          });
          this.moves.line.add('nearmiss', pass.least, '');
          if (pass.least < movesTable6.close && pass.speed > 9) {
            this.close++;
          }
        }
        pass.least = -1;
      }
    }
  }
  draft(e, t) {
    const moves = this.moves;
    moves.draft += (e - moves.draft) * (1 - Math.exp(-t / shot5.ease));
    if (moves.draft > 0.3) {
      if (!this.drafting) {
        this.drafting = true;
        this.behind = 0;
        this.ctx.bus.send('trick', {
          trick: 'draft',
          phase: 'start',
          amount: 0,
          clean: true,
        });
      }
      this.behind += t;
    } else if (this.drafting) {
      this.drafting = false;
      const clean = this.behind > shot5.counts;
      this.ctx.bus.send('trick', {
        trick: 'draft',
        phase: 'end',
        amount: this.behind,
        clean,
      });
      if (clean) {
        moves.line.add('draft', this.behind, '');
      }
    }
  }
  get lee() {
    return this.drafting ? this.behind : 0;
  }
}
