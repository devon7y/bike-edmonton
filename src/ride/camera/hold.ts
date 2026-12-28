// @ts-nocheck
import { leanOf, smoothNoise } from './maths.ts';
import { makeView, viewOf } from './view.ts';

const holdNumber = 1.63;
const fov = 66;
const holdNumber2 = 0.74;
export class Stream {
  view = makeView();
  y = NaN;
  gone = 0;
  reset() {
    this.y = NaN;
  }
  update(ctx, out, n, r) {
    const rider = ctx.rider;
    const now = ctx.clock.now;
    const o = Math.min(1, Math.abs(rider.speed) / 1.2);
    this.gone += Math.abs(rider.speed) * r;
    this.y = Number.isFinite(this.y) ? leanOf(this.y, out.at.y, 0.09, r) : out.at.y;
    const s = (this.gone / holdNumber2) * Math.PI;
    const c = 0.012 * o * Math.sin(s);
    const yaw = out.yaw + n.yaw;
    this.view.at.set(
      out.at.x + c * Math.cos(yaw),
      this.y + holdNumber + o * 0.02 * Math.abs(Math.cos(s)),
      out.at.z + c * Math.sin(yaw),
    );
    viewOf(
      this.view.turn,
      yaw + 0.006 * smoothNoise(now, 0.4, 41),
      -0.09 + n.pitch + 0.005 * smoothNoise(now, 0.5, 42),
      0.004 * smoothNoise(now, 0.4, 43),
    );
    this.view.fov = fov;
  }
}
